<?php

namespace Database\Seeders;

use App\Models\AboutSetting;
use Illuminate\Database\Seeder;

class AboutSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $content = [
            'en' => [
                'home' => ['subtitle' => 'Your Future Starts Here', 'title' => 'Guiding Global Education', 'paragraph' => 'Tawangar is an educational consultancy dedicated to helping students pursue international education and achieve their academic ambitions. We provide personalized guidance throughout the study abroad journey, from selecting the right country and university to preparing applications and navigating visa processes. Through consulting, professional training and continuous support, we help students understand their options, make informed decisions and move confidently toward a brighter future.'],
                'overview' => ['title' => 'Our Mission', 'paragraph' => 'Our mission is to help students pursue international education with clarity and confidence. We listen to their goals, help them explore suitable study options and guide them through applications and visa preparation. By offering practical information and personal support, we aim to make each step of the journey easier to understand.'],
                'approach' => ['title' => 'Our Vision', 'paragraph' => 'We envision a future where students can access educational opportunities beyond borders and make choices that reflect their ambitions. Tawangar aims to be a trusted guide throughout that journey, encouraging informed decisions, continued learning and the confidence to build a brighter future.'],
            ],
            'fa' => [
                'home' => ['subtitle' => 'آینده شما از اینجا آغاز می‌شود', 'title' => 'راهنمای آموزش جهانی', 'paragraph' => 'توانگر یک مشاوره آموزشی است که به دانشجویان کمک می‌کند آموزش بین‌المللی را دنبال کنند و به هدف‌های تحصیلی خود برسند. ما در سراسر مسیر تحصیل در خارج، از انتخاب کشور و دانشگاه مناسب تا آماده‌سازی درخواست‌ها و طی مراحل ویزا، راهنمایی متناسب با نیاز هر دانشجو ارائه می‌کنیم. با مشاوره، آموزش حرفه‌ای و پشتیبانی پیوسته، به دانشجویان کمک می‌کنیم گزینه‌های خود را بشناسند، آگاهانه تصمیم بگیرند و با اطمینان به سوی آینده‌ای روشن‌تر گام بردارند.'],
                'overview' => ['title' => 'ماموریت ما', 'paragraph' => 'ماموریت ما کمک به دانشجویان است تا با آگاهی و اطمینان آموزش بین‌المللی را دنبال کنند. به هدف‌های آنان گوش می‌دهیم، در شناخت گزینه‌های مناسب تحصیلی کمک می‌کنیم و در آماده‌سازی درخواست و ویزا همراهشان هستیم. با اطلاعات کاربردی و پشتیبانی شخصی، می‌کوشیم هر مرحله از این مسیر روشن‌تر شود.'],
                'approach' => ['title' => 'چشم‌انداز ما', 'paragraph' => 'ما آینده‌ای را تصور می‌کنیم که دانشجویان به فرصت‌های آموزشی فراتر از مرزها دسترسی داشته باشند و متناسب با آرزوهای خود انتخاب کنند. توانگر می‌خواهد در این مسیر راهنمایی قابل اعتماد باشد و تصمیم‌گیری آگاهانه، یادگیری مداوم و اعتماد به ساختن آینده‌ای روشن‌تر را تقویت کند.'],
            ],
            'ps' => [
                'home' => ['subtitle' => 'ستاسو راتلونکی له دې ځایه پیلېږي', 'title' => 'د نړیوالې زده‌کړې لارښود', 'paragraph' => 'توانګر یوه تعلیمي مشورتي اداره ده چې له زده‌کوونکو سره د نړیوالې زده‌کړې او علمي موخو په ترلاسه کولو کې مرسته کوي. موږ په بهر کې د زده‌کړې په ټول سفر کې، د مناسب هېواد او پوهنتون له ټاکلو څخه د غوښتنلیکونو تر چمتو کولو او د ویزې تر بهیر پورې، د هر زده‌کوونکي له اړتیاوو سره سم لارښوونه برابروو. د مشورې، مسلکي روزنې او دوامداره ملاتړ له لارې زده‌کوونکو سره مرسته کوو چې خپل انتخابونه وپېژني، باخبره پرېکړې وکړي او د روښانه راتلونکي پر لور په ډاډ ګام واخلي.'],
                'overview' => ['title' => 'زموږ ماموریت', 'paragraph' => 'زموږ ماموریت دا دی چې له زده‌کوونکو سره د نړیوالې زده‌کړې په لاره کې په پوهه او ډاډ مرسته وکړو. موږ د هغوی موخو ته غوږ نیسو، د مناسبو زده‌کړیزو فرصتونو په موندلو کې مرسته کوو او د غوښتنلیک او ویزې په چمتو کولو کې لارښوونه ورکوو. زموږ موخه دا ده چې د عملي معلوماتو او شخصي ملاتړ له لارې د سفر هر پړاو روښانه کړو.'],
                'approach' => ['title' => 'زموږ لیدلوری', 'paragraph' => 'موږ داسې راتلونکی غواړو چې زده‌کوونکي له پولو هاخوا تعلیمي فرصتونو ته لاسرسی ولري او د خپلو هیلو سره سم انتخاب وکړي. توانګر غواړي په دې سفر کې د باور وړ لارښود وي او باخبره پرېکړې، دوامداره زده‌کړه او د روښانه راتلونکي جوړولو باور وهڅوي.'],
            ],
            'tr' => [
                'home' => ['subtitle' => 'Geleceğiniz Burada Başlıyor', 'title' => 'Küresel Eğitime Rehberlik', 'paragraph' => 'Tawangar, öğrencilerin uluslararası eğitim görmelerine ve akademik hedeflerine ulaşmalarına yardımcı olan bir eğitim danışmanlığıdır. Doğru ülke ve üniversiteyi seçmekten başvuruları hazırlamaya ve vize süreçlerinde ilerlemeye kadar yurt dışı eğitim yolculuğunun her aşamasında kişiye özel rehberlik sunuyoruz. Danışmanlık, mesleki eğitim ve sürekli destekle öğrencilerin seçeneklerini anlamalarına, bilinçli kararlar vermelerine ve daha parlak bir geleceğe güvenle ilerlemelerine yardımcı oluyoruz.'],
                'overview' => ['title' => 'Misyonumuz', 'paragraph' => 'Misyonumuz, öğrencilerin uluslararası eğitim hedeflerine bilinçle ve güvenle ilerlemelerine yardımcı olmaktır. Hedeflerini dinliyor, uygun eğitim seçeneklerini araştırmalarına yardımcı oluyor ve başvuru ile vize hazırlığında rehberlik ediyoruz. Pratik bilgiler ve kişisel destekle yolculuğun her aşamasını daha anlaşılır kılmayı amaçlıyoruz.'],
                'approach' => ['title' => 'Vizyonumuz', 'paragraph' => 'Öğrencilerin sınırların ötesindeki eğitim fırsatlarına ulaşabildiği ve hedeflerine uygun seçimler yapabildiği bir gelecek hayal ediyoruz. Tawangar, bu yolculukta güvenilir bir rehber olmayı; bilinçli kararları, sürekli öğrenmeyi ve daha parlak bir gelecek kurma cesaretini desteklemeyi amaçlar.'],
            ],
            'de' => [
                'home' => ['subtitle' => 'Ihre Zukunft beginnt hier', 'title' => 'Wegweiser für globale Bildung', 'paragraph' => 'Tawangar ist eine Bildungsberatung, die Studierende auf ihrem Weg zu internationaler Bildung und ihren akademischen Zielen unterstützt. Wir begleiten sie persönlich durch den gesamten Auslandsstudienprozess: von der Wahl des passenden Landes und der Hochschule über die Vorbereitung der Bewerbung bis zum Visaverfahren. Mit Beratung, professioneller Weiterbildung und kontinuierlicher Unterstützung helfen wir Studierenden, ihre Möglichkeiten zu verstehen, fundierte Entscheidungen zu treffen und zuversichtlich in ihre Zukunft zu gehen.'],
                'overview' => ['title' => 'Unsere Mission', 'paragraph' => 'Unsere Mission ist es, Studierende auf ihrem Weg zu internationaler Bildung klar und zuverlässig zu begleiten. Wir hören ihren Zielen zu, helfen bei der Suche nach passenden Studienmöglichkeiten und unterstützen bei Bewerbung und Visavorbereitung. Mit praktischen Informationen und persönlicher Beratung möchten wir jeden Schritt verständlicher machen.'],
                'approach' => ['title' => 'Unsere Vision', 'paragraph' => 'Wir wünschen uns eine Zukunft, in der Studierende Zugang zu Bildungsangeboten über Grenzen hinweg haben und Entscheidungen passend zu ihren Zielen treffen können. Tawangar möchte auf diesem Weg ein vertrauenswürdiger Begleiter sein und fundierte Entscheidungen, lebenslanges Lernen und Zuversicht für eine bessere Zukunft unterstützen.'],
            ],
        ];
        $homeParagraphs = json_decode(file_get_contents(database_path('seeders/data/home-about-paragraphs.json')), true, 512, JSON_THROW_ON_ERROR);
        foreach ($homeParagraphs as $locale => $paragraph) $content[$locale]['home']['paragraph'] = $paragraph;
        $setting = AboutSetting::query()->firstOrNew(['site_key' => 'site']);
        $translations = $setting->translations ?? [];
        foreach ($content as $locale => $sections) {
            foreach ($sections as $section => $fields) $translations[$locale][$section] = $fields;
        }
        $setting->translations = $translations;
        $setting->save();
    }
}
