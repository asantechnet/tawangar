<?php

namespace Database\Seeders;

use App\Models\TeamMember;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TeamMemberSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            'Co.Founder' => ['fa' => 'هم‌بنیان‌گذار', 'ps' => 'ګډ بنسټګر', 'tr' => 'Kurucu ortak', 'de' => 'Mitgründer'],
            'Graphic Designer' => ['fa' => 'طراح گرافیک', 'ps' => 'ګرافیک ډیزاینر', 'tr' => 'Grafik tasarımcı', 'de' => 'Grafikdesigner'],
            'Admin Finance' => ['fa' => 'اداری و مالی', 'ps' => 'اداري او مالي', 'tr' => 'İdari ve mali işler', 'de' => 'Verwaltung und Finanzen'],
            'Senior Edu. Counselor' => ['fa' => 'مشاور ارشد تحصیلی', 'ps' => 'د زده کړو لوړپوړی سلاکار', 'tr' => 'Kıdemli eğitim danışmanı', 'de' => 'Leitende Bildungsberatung'],
            'Edu. Counselor' => ['fa' => 'مشاور تحصیلی', 'ps' => 'د زده کړو سلاکار', 'tr' => 'Eğitim danışmanı', 'de' => 'Bildungsberatung'],
            'Admission Officer' => ['fa' => 'مسئول پذیرش', 'ps' => 'د داخلې مسئول', 'tr' => 'Kabul görevlisi', 'de' => 'Zulassungsbeauftragte'],
            'General Manager' => ['fa' => 'مدیر عمومی', 'ps' => 'عمومي مدیر', 'tr' => 'Genel müdür', 'de' => 'Geschäftsführung'],
        ];
        $people = [
            ['Sayed Zia Ashna', 'Co.Founder'],
            ['Ahmad Qais Mehrabi', 'Graphic Designer'],
            ['Sayed Mustafa Sroosh', 'Admin Finance'],
            ['Elham Farooqi', 'Senior Edu. Counselor'],
            ['Diba Mansoory', 'Edu. Counselor'],
            ['Zala Amanat', 'Edu. Counselor'],
            ['Mir Akbar Danish', 'Admission Officer'],
            ['Saba Wahedy', 'Edu. Counselor'],
            ['Farhad Musadiq', 'Admission Officer'],
            ['Kamila Naimi', 'Edu. Counselor'],
            ['Aqib Dunyadar', 'General Manager'],
            ['Walid Bais', 'Admission Officer'],
        ];

        DB::transaction(function () use ($people, $roles): void {
            $existing = TeamMember::query()->lockForUpdate()->get();
            $position = (int) $existing->max('position');
            $placeholders = ['instagram' => 'https://instagram.com', 'linkedin' => 'https://linkedin.com', 'email' => 'info@example.com'];
            foreach ($people as $index => [$name, $role]) {
                $contacts = $placeholders;
                if ($name !== 'Kamila Naimi') {
                    $contacts['phone'] = '+1 202 555 '.str_pad((string) (100 + $index), 4, '0', STR_PAD_LEFT);
                }
                $member = $existing->first(fn (TeamMember $member): bool => mb_strtolower(trim($member->translations['en']['name'] ?? '')) === mb_strtolower($name));
                if ($member) {
                    foreach ($contacts as $field => $value) {
                        if (blank($member->{$field})) {
                            $member->{$field} = $value;
                        }
                    }
                    $member->save();

                    continue;
                }
                $translations = ['en' => ['name' => $name, 'role' => $role]];
                foreach ($roles[$role] as $locale => $translatedRole) {
                    $translations[$locale] = ['name' => '', 'role' => $translatedRole];
                }
                TeamMember::query()->create(['position' => ++$position, 'translations' => $translations, ...$contacts]);
            }
        });
    }
}
