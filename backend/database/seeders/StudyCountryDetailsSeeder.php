<?php

namespace Database\Seeders;

use App\StudyCountryContent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StudyCountryDetailsSeeder extends Seeder
{
    public function run(): void
    {
        $details = json_decode(file_get_contents(database_path('seeders/data/study-country-details.json')), true, 512, JSON_THROW_ON_ERROR);
        $statistics = [
            'MY' => [84, 125, 160, 12],
            'IE' => [47, 72, 96, 8],
            'FI' => [39, 61, 82, 7],
            'NZ' => [32, 54, 76, 6],
            'TR' => [110, 180, 225, 15],
            'CN' => [76, 115, 150, 11],
        ];

        DB::transaction(function () use ($details, $statistics): void {
            foreach ($details as $code => $languages) {
                $country = DB::table('study_countries')->where('country_code', $code)->first();
                if (! $country) {
                    continue;
                }

                $translations = StudyCountryContent::upgrade(json_decode($country->translations, true, 512, JSON_THROW_ON_ERROR));
                foreach ($languages as $language => $text) {
                    if (! isset($translations[$language])) {
                        continue;
                    }
                    $body = $translations[$language]['body'];
                    foreach (explode("\n\n", $text) as $paragraph) {
                        $node = ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $paragraph]]];
                        if (! in_array($node, $body['content'] ?? [], true)) {
                            $body['content'][] = $node;
                        }
                    }
                    $translations[$language]['body'] = $body;
                }

                [$students, $visas, $admissions, $partners] = $statistics[$code];
                DB::table('study_countries')->where('id', $country->id)->update([
                    'translations' => json_encode($translations, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
                    'students_in_process' => $students,
                    'visas_approved' => $visas,
                    'admissions' => $admissions,
                    'partner_universities' => $partners,
                ]);
            }
        });
    }
}
