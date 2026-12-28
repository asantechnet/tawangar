<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (Testimonial::query()->exists()) {
            return;
        }

        $stories = [
            [
                'en' => ['name' => 'Ahmad Rahimi', 'description' => 'The team helped me understand my study options and prepare my application with confidence.'],
                'fa' => ['name' => 'احمد رحیمی', 'description' => 'تیم به من کمک کرد گزینه‌های تحصیلی‌ام را بشناسم و با اطمینان درخواست خود را آماده کنم.'],
                'ps' => ['name' => 'احمد رحیمي', 'description' => 'ټیم راسره مرسته وکړه چې د زده کړو فرصتونه وپېژنم او خپل غوښتنلیک په ډاډ چمتو کړم.'],
                'tr' => ['name' => 'Ahmad Rahimi', 'description' => 'Ekip, eğitim seçeneklerimi anlamama ve başvurumu güvenle hazırlamama yardımcı oldu.'],
                'de' => ['name' => 'Ahmad Rahimi', 'description' => 'Das Team half mir, meine Studienmöglichkeiten zu verstehen und meine Bewerbung sicher vorzubereiten.'],
            ],
            [
                'en' => ['name' => 'Maryam Noori', 'description' => 'The guidance made choosing a suitable university much clearer, and every question was answered patiently.'],
                'fa' => ['name' => 'مریم نوری', 'description' => 'این راهنمایی انتخاب دانشگاه مناسب را برایم روشن‌تر ساخت و به هر پرسشم با حوصله پاسخ داده شد.'],
                'ps' => ['name' => 'مریم نوري', 'description' => 'لارښوونو د مناسب پوهنتون ټاکل راته روښانه کړل او زما هرې پوښتنې ته په حوصله ځواب وویل شو.'],
                'tr' => ['name' => 'Maryam Noori', 'description' => 'Rehberlik sayesinde uygun üniversiteyi seçmek kolaylaştı ve her sorum sabırla yanıtlandı.'],
                'de' => ['name' => 'Maryam Noori', 'description' => 'Die Beratung erleichterte mir die Wahl einer passenden Universität, und alle Fragen wurden geduldig beantwortet.'],
            ],
            [
                'en' => ['name' => 'Farid Safi', 'description' => 'From organizing my documents to understanding the next steps, I felt supported throughout the process.'],
                'fa' => ['name' => 'فرید صافی', 'description' => 'از تنظیم اسناد تا شناخت مراحل بعدی، در تمام این مسیر احساس حمایت می‌کردم.'],
                'ps' => ['name' => 'فرید صافي', 'description' => 'د اسنادو له برابرولو تر راتلونکو پړاوونو پورې مې په ټول بهیر کې ملاتړ احساس کړ.'],
                'tr' => ['name' => 'Farid Safi', 'description' => 'Belgelerimi düzenlemekten sonraki adımları anlamaya kadar süreç boyunca destek gördüm.'],
                'de' => ['name' => 'Farid Safi', 'description' => 'Von der Organisation meiner Unterlagen bis zu den nächsten Schritten fühlte ich mich gut begleitet.'],
            ],
            [
                'en' => ['name' => 'Zahra Karimi', 'description' => 'The helpful advice gave me a clearer plan for pursuing my education abroad.'],
                'fa' => ['name' => 'زهرا کریمی', 'description' => 'مشوره‌های سودمند به من کمک کرد برای ادامه تحصیل در خارج برنامه روشن‌تری داشته باشم.'],
                'ps' => ['name' => 'زهرا کریمي', 'description' => 'ګټورو مشورو راسره مرسته وکړه چې په بهر کې د زده کړو لپاره روښانه پلان جوړ کړم.'],
                'tr' => ['name' => 'Zahra Karimi', 'description' => 'Yararlı tavsiyeler, yurt dışında eğitim için daha net bir plan yapmamı sağladı.'],
                'de' => ['name' => 'Zahra Karimi', 'description' => 'Die hilfreichen Ratschläge gaben mir einen klareren Plan für mein Studium im Ausland.'],
            ],
            [
                'en' => ['name' => 'Bilal Hamidi', 'description' => 'I appreciated the clear communication and practical guidance at each stage of my application.'],
                'fa' => ['name' => 'بلال حمیدی', 'description' => 'از ارتباط روشن و راهنمایی عملی در هر مرحله درخواست خود سپاسگزارم.'],
                'ps' => ['name' => 'بلال حمیدي', 'description' => 'زما د غوښتنلیک په هر پړاو کې روښانه اړیکو او عملي لارښوونو راته ډېر ارزښت درلود.'],
                'tr' => ['name' => 'Bilal Hamidi', 'description' => 'Başvurumun her aşamasındaki açık iletişimi ve pratik rehberliği takdir ettim.'],
                'de' => ['name' => 'Bilal Hamidi', 'description' => 'Ich schätzte die klare Kommunikation und praktische Begleitung in jeder Phase meiner Bewerbung.'],
            ],
        ];

        foreach ($stories as $translations) {
            Testimonial::query()->create(['media_id' => null, 'translations' => $translations]);
        }
    }
}
