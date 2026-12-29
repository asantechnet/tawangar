<?php

namespace App\Http\Controllers\Api;

use App\GoogleMapsEmbed;
use App\Http\Controllers\Controller;
use App\Models\FooterSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FooterSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        $setting = FooterSetting::query()->where('site_key', 'site')->first();

        $data = $setting ? $setting->only(['translations', 'phone', 'whatsapp_phone', 'email', 'instagram', 'facebook', 'twitter', 'youtube', 'map_embed_url']) : $this->defaults();
        $data['translations'] = array_replace($this->defaults()['translations'], $data['translations'] ?? []);

        return response()->json(['data' => $data + ['is_configured' => $setting !== null]]);
    }

    public function update(Request $request): JsonResponse
    {
        $rules = [
            'translations' => ['required', 'array:en,fa,ps,tr,de', 'required_array_keys:en,fa,ps'],
            'phone' => ['bail', 'required', 'string', 'max:30', 'regex:/^\+[1-9][0-9 ()-]{7,28}$/', function (string $attribute, mixed $value, \Closure $fail): void {
                $digits = preg_replace('/\D/', '', $value);
                if (strlen($digits) < 8 || strlen($digits) > 15) {
                    $fail('The phone number must contain 8 to 15 digits.');
                }
            }],
            'whatsapp_phone' => ['bail', 'nullable', 'string', 'max:30', 'regex:/^\+[1-9][0-9 ()-]{7,28}$/', function (string $attribute, mixed $value, \Closure $fail): void {
                $digits = preg_replace('/\D/', '', $value);
                if (strlen($digits) < 8 || strlen($digits) > 15) {
                    $fail('The WhatsApp phone number must contain 8 to 15 digits.');
                }
            }],
            'email' => ['required', 'email', 'max:255'],
            'map_embed_url' => ['nullable', 'string', 'max:12000', function (string $attribute, mixed $value, \Closure $fail): void {
                if (trim($value) !== '' && GoogleMapsEmbed::clean($value) === null) {
                    $fail('Enter a valid Google Maps link or embed code.');
                }
            }],
        ];
        foreach (['en', 'fa', 'ps'] as $locale) {
            $rules["translations.$locale"] = ['required', 'array:description,address'];
            $rules["translations.$locale.description"] = ['required', 'string', 'max:200'];
            $rules["translations.$locale.address"] = ['required', 'string', 'max:255'];
        }
        foreach (['tr', 'de'] as $locale) {
            $rules["translations.$locale"] = ['sometimes', 'required', 'array:description,address'];
            $rules["translations.$locale.description"] = ['required_with:translations.'.$locale, 'string', 'max:200'];
            $rules["translations.$locale.address"] = ['required_with:translations.'.$locale, 'string', 'max:255'];
        }
        foreach (['instagram', 'facebook', 'twitter', 'youtube'] as $field) {
            $rules[$field] = ['nullable', 'string', 'max:2048', 'url:http,https'];
        }
        $validated = $request->validate($rules);
        foreach (['whatsapp_phone', 'instagram', 'facebook', 'twitter', 'youtube'] as $field) {
            $validated[$field] = $validated[$field] ?? null;
        }
        $existing = FooterSetting::query()->where('site_key', 'site')->first();
        if (array_key_exists('map_embed_url', $validated)) {
            $validated['map_embed_url'] = filled($validated['map_embed_url']) ? GoogleMapsEmbed::clean($validated['map_embed_url']) : null;
        }
        $validated['translations'] = array_replace($this->defaults()['translations'], $existing?->translations ?? [], $validated['translations']);
        FooterSetting::query()->updateOrCreate(['site_key' => 'site'], $validated);

        return $this->show();
    }

    private function defaults(): array
    {
        return [
            'translations' => [
                'en' => ['description' => 'We guide Afghan students towards international education, from choosing a country and program to preparing documents, applying to universities, obtaining visas and planning their journey.', 'address' => '4th Floor, Faryab Market, Shar-e-Naw, Kabul'],
                'fa' => ['description' => 'دانشجویان افغان را برای تحصیل در خارج، از انتخاب کشور، رشته و دانشگاه تا آماده‌سازی اسناد، درخواست پذیرش، مراحل ویزا و آمادگی سفر، گام‌به‌گام راهنمایی می‌کنیم.', 'address' => 'طبقه چهارم، مارکیت فاریاب، شهر نو، کابل'],
                'ps' => ['description' => 'افغان زده‌کوونکو ته د بهرنیو زده‌کړو لپاره د هېواد، رشتې او پوهنتون له ټاکلو تر اسنادو، داخلې غوښتنلیک، ویزې او سفر چمتووالي پورې ګام پر ګام لارښوونه کوو.', 'address' => 'څلورم پوړ، فاریاب مارکېټ، شهر نو، کابل'],
                'tr' => ['description' => 'Afgan öğrencileri yurt dışı eğitim yolculuğunda ülke ve program seçiminden belge hazırlığı, üniversite başvurusu, vize işlemleri ve seyahat hazırlığına kadar destekliyoruz.', 'address' => '4. Kat, Faryab Market, Shar-e-Naw, Kabil'],
                'de' => ['description' => 'Wir begleiten afghanische Studierende beim Auslandsstudium: von der Länder- und Programmwahl über Unterlagen und Hochschulbewerbung bis zur Vorbereitung von Visum und Reise.', 'address' => '4. Stock, Faryab Market, Shar-e-Naw, Kabul'],
            ],
            'phone' => '+93 774 38 5000', 'whatsapp_phone' => null, 'email' => 'info@tawangar.com',
            'instagram' => null, 'facebook' => null, 'twitter' => null, 'youtube' => null, 'map_embed_url' => null,
        ];
    }
}
