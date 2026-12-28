<?php

namespace Database\Seeders;

use App\Models\ProcessStep;
use Illuminate\Database\Seeder;

class ProcessStepSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (ProcessStep::query()->exists()) {
            return;
        }

        $steps = [
            ['consulting', [
                'en' => ['title' => 'Consultation and Planning', 'description' => 'Discuss your goals and explore suitable study destinations and programs.'],
                'fa' => ['title' => 'مشاوره و برنامه‌ریزی', 'description' => 'درباره هدف‌های خود گفتگو کنید و مقصدها و رشته‌های مناسب را بررسی کنید.'],
                'ps' => ['title' => 'مشوره او پلان جوړونه', 'description' => 'د خپلو موخو په اړه خبرې وکړئ او د زده کړو مناسب هېوادونه او رشتې وڅېړئ.'],
                'tr' => ['title' => 'Danışmanlık ve Planlama', 'description' => 'Hedeflerinizi görüşün, size uygun eğitim ülkelerini ve programları keşfedin.'],
                'de' => ['title' => 'Beratung und Planung', 'description' => 'Besprechen Sie Ihre Ziele und erkunden Sie passende Studienländer und Programme.'],
            ]],
            ['documentation', [
                'en' => ['title' => 'Application and Admission', 'description' => 'Prepare your documents and apply to your chosen institution.'],
                'fa' => ['title' => 'درخواست و پذیرش', 'description' => 'اسناد خود را آماده کنید و به مؤسسه انتخابی خود درخواست بدهید.'],
                'ps' => ['title' => 'غوښتنلیک او داخله', 'description' => 'خپل اسناد چمتو کړئ او خپلې ټاکلې ادارې ته غوښتنلیک ولېږئ.'],
                'tr' => ['title' => 'Başvuru ve Kabul', 'description' => 'Belgelerinizi hazırlayın ve seçtiğiniz kuruma başvurun.'],
                'de' => ['title' => 'Bewerbung und Zulassung', 'description' => 'Bereiten Sie Ihre Unterlagen vor und bewerben Sie sich bei Ihrer gewählten Einrichtung.'],
            ]],
            ['visa', [
                'en' => ['title' => 'Visa and Departure', 'description' => 'Get guidance with your visa preparations and plan your journey abroad.'],
                'fa' => ['title' => 'ویزا و آمادگی سفر', 'description' => 'برای آمادگی ویزا راهنمایی بگیرید و سفر خود به خارج را برنامه‌ریزی کنید.'],
                'ps' => ['title' => 'ویزه او د سفر چمتووالی', 'description' => 'د ویزې په چمتو کولو کې لارښوونه ترلاسه کړئ او خپل بهرنی سفر پلان کړئ.'],
                'tr' => ['title' => 'Vize ve Yolculuk', 'description' => 'Vize hazırlığınız için rehberlik alın ve yurt dışı yolculuğunuzu planlayın.'],
                'de' => ['title' => 'Visum und Abreise', 'description' => 'Erhalten Sie Unterstützung bei der Visumsvorbereitung und planen Sie Ihre Reise.'],
            ]],
        ];
        foreach ($steps as $index => [$icon, $translations]) {
            ProcessStep::query()->create(['icon' => $icon, 'position' => $index + 1, 'translations' => $translations]);
        }
    }
}
