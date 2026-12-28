<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Throwable;

class CountryDetailsService
{
    private function http(): \Illuminate\Http\Client\PendingRequest
    {
        return Http::withOptions(['verify' => config('services.country_data.ca_bundle') ?: true]);
    }
    // Cache failures briefly too, so an unavailable upstream is not hammered.
    private function cached(string $key, int $seconds, callable $fetch): mixed
    {
        $value = Cache::get($key);
        if (is_array($value) && array_key_exists('value', $value)) return $value['value'];
        $lock = Cache::lock($key.':lock', 30);
        try { $lock->block(10); } catch (LockTimeoutException) { return null; }
        try {
            $value = Cache::get($key);
            if (is_array($value) && array_key_exists('value', $value)) return $value['value'];
            try { $result = $fetch(); } catch (Throwable) { $result = null; }
            Cache::put($key, ['value' => $result], $result === null ? 60 : $seconds);
            return $result;
        } finally { $lock->release(); }
    }

    private function worldBank(string $url): ?array
    {
        $response = $this->http()->timeout(8)->acceptJson()->get($url, ['format' => 'json', 'per_page' => 30]);
        return $response->successful() && is_array($response->json()) ? $response->json() : null;
    }

    private function metadata(): ?array
    {
        return $this->cached('country-metadata-v1', 86400 * 7, function () {
            $response = $this->http()->timeout(6)->get('https://raw.githubusercontent.com/datasets/country-codes/main/data/country-codes.csv');
            if (! $response->successful()) return null;
            $file = fopen('php://temp', 'r+');
            fwrite($file, $response->body()); rewind($file);
            $header = fgetcsv($file, 0, ',', '"', '\\');
            if (! $header) { fclose($file); return null; }
            $rows = [];
            while (($row = fgetcsv($file, 0, ',', '"', '\\')) !== false) {
                if (count($row) !== count($header)) continue;
                $item = array_combine($header, $row);
                $code = $item['ISO3166-1-Alpha-2'] ?? '';
                if (preg_match('/^[A-Z]{2}$/', $code)) $rows[$code] = ['currency' => $item['ISO4217-currency_alphabetic_code'] ?? '', 'region' => $item['Region Name'] ?? '', 'wikidata' => $item['wikidata_id'] ?? ''];
            }
            fclose($file);
            return $rows ?: null;
        });
    }

    private function capitalTranslations(?string $entity): ?array
    {
        if (! $entity || ! preg_match('#(?:^|/)(Q[1-9][0-9]*)$#', $entity, $matches)) return null;
        $entity = $matches[1];
        return $this->cached('country-capital-labels-'.$entity, 86400 * 30, function () use ($entity) {
            $response = $this->http()->timeout(4)->withHeaders(['User-Agent' => 'TawangarCountryDetails/1.0 (educational consultancy website)'])->get('https://www.wikidata.org/w/api.php', ['action' => 'wbgetentities', 'ids' => $entity, 'props' => 'claims', 'format' => 'json']);
            $capital = $response->json("entities.$entity.claims.P36.0.mainsnak.datavalue.value.id");
            if (! $response->successful() || ! is_string($capital) || ! preg_match('/^Q[1-9][0-9]*$/', $capital)) return null;
            $labels = $this->http()->timeout(4)->withHeaders(['User-Agent' => 'TawangarCountryDetails/1.0 (educational consultancy website)'])->get('https://www.wikidata.org/w/api.php', ['action' => 'wbgetentities', 'ids' => $capital, 'props' => 'labels', 'languages' => 'en|fa|ps|tr|de', 'format' => 'json']);
            if (! $labels->successful()) return null;
            $result = [];
            foreach (['en', 'fa', 'ps', 'tr', 'de'] as $lang) {
                $label = $labels->json("entities.$capital.labels.$lang.value");
                if (is_string($label) && $label !== '') $result[$lang] = $label;
            }
            return $result ?: null;
        });
    }

    public function get(string $code): array
    {
        $code = strtoupper($code);
        $country = $this->cached('country-worldbank-'.$code, 86400 * 7, function () use ($code) {
            $response = $this->worldBank('https://api.worldbank.org/v2/country/'.$code);
            $data = $response[1][0] ?? null;
            return is_array($data) && ($data['iso2Code'] ?? null) === $code ? $data : null;
        });
        $population = $this->cached('country-population-'.$code, 86400 * 7, function () use ($code) {
            $response = $this->worldBank('https://api.worldbank.org/v2/country/'.$code.'/indicator/SP.POP.TOTL');
            foreach (($response[1] ?? []) as $row) if (isset($row['value']) && is_numeric($row['value'])) return ['value' => (int) $row['value'], 'year' => $row['date'] ?? null];
            return null;
        });
        $metadata = ($this->metadata() ?? [])[$code] ?? [];
        $capital = $country['capitalCity'] ?? null;
        $labels = $this->capitalTranslations($metadata['wikidata'] ?? null) ?? [];
        if ($capital && empty($labels['en'])) $labels['en'] = $capital;
        $latitude = $country['latitude'] ?? null;
        $longitude = $country['longitude'] ?? null;
        $temperature = null;
        if ($capital && is_numeric($latitude) && is_numeric($longitude) && config('services.weather.key')) {
            $temperature = $this->cached('country-weather-'.$code, 1800, function () use ($latitude, $longitude) {
                $response = $this->http()->timeout(8)->get('https://api.weatherapi.com/v1/current.json', ['key' => config('services.weather.key'), 'q' => $latitude.','.$longitude, 'aqi' => 'no']);
                $value = $response->json('current.temp_c');
                return $response->successful() && is_numeric($value) ? (float) $value : null;
            });
        }
        $currencies = array_values(array_filter(array_map('trim', explode(',', $metadata['currency'] ?? '')), fn ($currency) => preg_match('/^[A-Z]{3}$/', $currency)));
        return ['capital' => $labels ?: null, 'population' => $population, 'region' => ($metadata['region'] ?? '') ?: null, 'currencies' => $currencies, 'temperature_c' => $temperature];
    }
}
