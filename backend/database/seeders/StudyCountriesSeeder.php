<?php

namespace Database\Seeders;

use App\Models\StudyCountry;
use App\StudyCountryContent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StudyCountriesSeeder extends Seeder
{
    public function run(): void
    {
        // Summaries adapted from Tawangar's study pages, reviewed 28 December 2026.
        // https://tawangar.com/study/ and /service/study-in-{malaysia,ireland,finland,new-zealand,turkey,china}/
        $countries = json_decode(file_get_contents(database_path('seeders/data/study-countries.json')), true, 512, JSON_THROW_ON_ERROR);
        DB::transaction(function () use ($countries): void {
            $position = (int) StudyCountry::query()->max('position');
            foreach ($countries as $country) {
                if (StudyCountry::query()->where('country_code', $country['country_code'])->exists()) continue;
                StudyCountry::query()->create([
                    'country_code' => $country['country_code'],
                    'translations' => StudyCountryContent::upgrade($country['translations']),
                    'reading_minutes' => 5,
                    'media_id' => null,
                    'position' => ++$position,
                ]);
            }
        });
    }
}
