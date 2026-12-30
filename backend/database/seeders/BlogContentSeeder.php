<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Database\Seeder;

class BlogContentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(bool $refreshExisting = false): void
    {
        $category = BlogCategory::query()->firstOrCreate(['slug' => 'study-guidance']);
        foreach (['en' => 'Study Guidance', 'fa' => 'رهنمای تحصیل', 'ps' => 'د زده کړو لارښود', 'tr' => 'Eğitim Rehberi', 'de' => 'Studienberatung'] as $locale => $name) {
            $category->translations()->firstOrCreate(['locale' => $locale], ['name' => $name]);
        }

        $articles = [
            'planning-your-study-abroad-journey' => [
                'en' => ['Planning Your Study Abroad Journey', 'Begin by defining your academic goals, preferred subjects and budget. Compare universities, entry requirements and application dates before selecting a program. Prepare a realistic timeline for documents, admission and travel, and verify current requirements with each institution.'],
                'fa' => ['برنامه‌ریزی برای تحصیل در خارج', 'ابتدا هدف‌های تحصیلی، رشته مورد علاقه و بودجه خود را مشخص کنید. دانشگاه‌ها، شرایط پذیرش و تاریخ‌های درخواست را پیش از انتخاب رشته مقایسه کنید. برای آماده‌سازی اسناد، پذیرش و سفر برنامه زمانی واقع‌بینانه بسازید و شرایط تازه را از هر دانشگاه بررسی کنید.'],
                'ps' => ['په بهر کې د زده کړو لپاره پلان جوړول', 'لومړی خپلې تحصیلي موخې، خوښې رشتې او بودجه مشخصه کړئ. له ټاکلو مخکې پوهنتونونه، د داخلې شرایط او وروستۍ نېټې پرتله کړئ. د اسنادو، داخلې او سفر لپاره عملي مهالویش جوړ کړئ او تازه شرایط له اړوند پوهنتون څخه تایید کړئ.'],
                'tr' => ['Yurt Dışı Eğitiminizi Planlamak', 'Önce akademik hedeflerinizi, ilgi alanlarınızı ve bütçenizi belirleyin. Program seçmeden önce üniversiteleri, kabul koşullarını ve başvuru tarihlerini karşılaştırın. Belgeler, kabul ve yolculuk için gerçekçi bir takvim hazırlayın ve güncel koşulları kurumdan doğrulayın.'],
                'de' => ['Das Auslandsstudium planen', 'Definieren Sie zunächst Ihre Studienziele, Interessen und Ihr Budget. Vergleichen Sie Hochschulen, Zugangsvoraussetzungen und Bewerbungsfristen. Erstellen Sie einen realistischen Zeitplan für Unterlagen, Zulassung und Reise und prüfen Sie aktuelle Anforderungen direkt bei der Hochschule.'],
            ],
            'choosing-a-university-and-program' => [
                'en' => ['Choosing a University and Program', 'Look beyond the university name: review course content, teaching language, entry criteria and the qualification awarded. Consider living costs, support services and your long-term goals. Ask institutions for current program information and compare options carefully before applying.'],
                'fa' => ['انتخاب دانشگاه و رشته تحصیلی', 'تنها به نام دانشگاه توجه نکنید؛ محتوای رشته، زبان تدریس، شرایط پذیرش و مدرک را بررسی کنید. هزینه زندگی، خدمات حمایتی و هدف‌های آینده خود را نیز در نظر بگیرید. اطلاعات تازه را از دانشگاه‌ها بخواهید و گزینه‌ها را با دقت مقایسه کنید.'],
                'ps' => ['د پوهنتون او رشتې ټاکل', 'یوازې د پوهنتون نوم مه ګورئ؛ د رشتې مضمونونه، د تدریس ژبه، د داخلې شرایط او سند وڅېړئ. د ژوند لګښت، د زده کوونکو ملاتړ او خپلې راتلونکې موخې هم په پام کې ونیسئ. تازه معلومات له پوهنتونونو ترلاسه او انتخابونه پرتله کړئ.'],
                'tr' => ['Üniversite ve Program Seçimi', 'Yalnızca üniversitenin adına bakmayın; ders içeriğini, eğitim dilini, kabul koşullarını ve diplomayı inceleyin. Yaşam maliyetlerini, öğrenci desteğini ve uzun vadeli hedeflerinizi değerlendirin. Güncel bilgileri kurumlardan alarak seçenekleri karşılaştırın.'],
                'de' => ['Hochschule und Studiengang wählen', 'Achten Sie nicht nur auf den Namen der Hochschule, sondern auch auf Studieninhalte, Unterrichtssprache, Zulassung und Abschluss. Berücksichtigen Sie Lebenshaltungskosten, Unterstützungsangebote und langfristige Ziele. Vergleichen Sie aktuelle Informationen direkt bei den Einrichtungen.'],
            ],
            'preparing-your-application-documents' => [
                'en' => ['Preparing Your Application Documents', 'Make a checklist for each university, including academic records, identification and any requested language evidence. Check whether translations, certified copies or additional statements are needed. Keep clear digital copies and submit only accurate, complete information before the deadline.'],
                'fa' => ['آماده‌سازی اسناد درخواست تحصیلی', 'برای هر دانشگاه فهرستی از اسناد مانند مدارک تحصیلی، سند هویت و مدرک زبان مورد نیاز تهیه کنید. بررسی کنید که ترجمه، کاپی تصدیق‌شده یا اسناد اضافی لازم است یا نه. نسخه‌های دیجیتال روشن نگه دارید و اطلاعات درست و کامل را پیش از موعد بفرستید.'],
                'ps' => ['د تحصیلي غوښتنلیک اسناد چمتو کول', 'د هر پوهنتون لپاره د تحصیلي اسنادو، پېژندپاڼې او غوښتل شوي ژبې سند لېست جوړ کړئ. وګورئ چې ژباړې، تصدیق شوې کاپۍ یا نور اسناد اړین دي که نه. روښانه برېښنايي کاپۍ وساتئ او بشپړ او سم معلومات پر وخت وسپارئ.'],
                'tr' => ['Başvuru Belgelerinizi Hazırlamak', 'Her üniversite için akademik belgeler, kimlik ve istenen dil belgesini içeren bir kontrol listesi hazırlayın. Tercüme, onaylı kopya veya ek belge gerekip gerekmediğini kontrol edin. Belgelerin okunaklı dijital kopyalarını saklayın ve doğru bilgileri zamanında gönderin.'],
                'de' => ['Bewerbungsunterlagen vorbereiten', 'Erstellen Sie für jede Hochschule eine Liste der benötigten Zeugnisse, Ausweisdokumente und gegebenenfalls Sprachnachweise. Prüfen Sie, ob Übersetzungen, beglaubigte Kopien oder weitere Unterlagen erforderlich sind. Bewahren Sie lesbare digitale Kopien auf und reichen Sie vollständige Angaben fristgerecht ein.'],
            ],
            'understanding-admission-and-next-steps' => [
                'en' => ['Understanding Admission and Next Steps', 'After applying, monitor your email and application portal for updates or requests for additional documents. Read an offer carefully, including any conditions, deadlines and fees. Contact the institution when something is unclear and keep copies of all important correspondence.'],
                'fa' => ['پذیرش دانشگاه و مراحل بعدی', 'پس از ارسال درخواست، ایمیل و حساب درخواست خود را برای دریافت پیام یا درخواست اسناد تازه بررسی کنید. نامه پذیرش را همراه با شرایط، مهلت‌ها و هزینه‌ها به دقت بخوانید. در صورت ابهام با دانشگاه تماس بگیرید و نسخه پیام‌های مهم را نگه دارید.'],
                'ps' => ['د داخلې او راتلونکو پړاوونو پېژندنه', 'له غوښتنلیک وروسته خپل برېښنالیک او د غوښتنلیک حساب د تازه معلوماتو او نورو اسنادو لپاره وګورئ. د داخلې لیک، شرایط، نېټې او فیسونه په دقت ولولئ. که څه روښانه نه وي له پوهنتون سره اړیکه ونیسئ او مهم پیغامونه وساتئ.'],
                'tr' => ['Kabul ve Sonraki Adımları Anlamak', 'Başvurudan sonra e-postanızı ve başvuru portalınızı güncellemeler için takip edin. Kabul mektubundaki koşulları, tarihleri ve ücretleri dikkatle okuyun. Anlamadığınız konularda kurumla iletişime geçin ve önemli yazışmaları saklayın.'],
                'de' => ['Zulassung und nächste Schritte', 'Prüfen Sie nach der Bewerbung regelmäßig Ihre E-Mails und das Bewerbungsportal. Lesen Sie ein Zulassungsangebot einschließlich Bedingungen, Fristen und Gebühren sorgfältig. Fragen Sie bei Unklarheiten direkt bei der Hochschule nach und bewahren Sie wichtige Mitteilungen auf.'],
            ],
            'preparing-for-your-student-visa' => [
                'en' => ['Preparing for Your Student Visa', 'Visa requirements depend on your destination and personal circumstances. Consult the relevant embassy or official immigration authority for current forms, fees and evidence. Plan sufficient time for appointments and processing, and avoid relying on unverified promises or outdated checklists.'],
                'fa' => ['آمادگی برای ویزای تحصیلی', 'شرایط ویزا به کشور مقصد و وضعیت شخصی شما بستگی دارد. برای فرم‌ها، هزینه‌ها و اسناد تازه به سفارت یا اداره رسمی مهاجرت مراجعه کنید. زمان کافی برای وقت ملاقات و بررسی درخواست در نظر بگیرید و به وعده‌ها یا فهرست‌های تأییدنشده اعتماد نکنید.'],
                'ps' => ['د محصل ویزې لپاره چمتووالی', 'د ویزې شرایط د مقصد هېواد او ستاسو شخصي وضعیت پورې اړه لري. د تازه فورمو، فیسونو او اسنادو لپاره اړوند سفارت یا د کډوالۍ رسمي ادارې ته مراجعه وکړئ. د ملاقات او ارزونې لپاره کافي وخت په پام کې ونیسئ او پر ناتایید شویو ژمنو باور مه کوئ.'],
                'tr' => ['Öğrenci Vizesine Hazırlık', 'Vize koşulları gidilecek ülkeye ve kişisel durumunuza bağlıdır. Güncel formlar, ücretler ve belgeler için ilgili büyükelçiliğe veya resmî göç kurumuna başvurun. Randevu ve işlem süresi için yeterli zaman ayırın; doğrulanmamış vaatlere güvenmeyin.'],
                'de' => ['Vorbereitung auf das Studentenvisum', 'Visabestimmungen hängen vom Zielland und Ihren persönlichen Umständen ab. Informieren Sie sich bei der zuständigen Botschaft oder Einwanderungsbehörde über aktuelle Formulare, Gebühren und Nachweise. Planen Sie ausreichend Zeit für Termine und Bearbeitung ein und verlassen Sie sich nicht auf ungeprüfte Zusagen.'],
            ],
            'getting-ready-for-student-life-abroad' => [
                'en' => ['Getting Ready for Student Life Abroad', 'Before departure, research accommodation, transport, health coverage and your institution’s orientation resources. Prepare a budget and keep important documents and emergency contacts accessible. Once you arrive, connect with student services and ask for help whenever you need it.'],
                'fa' => ['آمادگی برای زندگی دانشجویی در خارج', 'پیش از سفر درباره اقامت، رفت‌وآمد، پوشش صحی و برنامه‌های آشنایی دانشگاه تحقیق کنید. بودجه تهیه کنید و اسناد مهم و شماره‌های اضطراری را در دسترس داشته باشید. پس از رسیدن با خدمات دانشجویی ارتباط بگیرید و در صورت نیاز کمک بخواهید.'],
                'ps' => ['په بهر کې د محصل ژوند ته چمتووالی', 'له سفر مخکې د اوسېدو ځای، ترانسپورټ، روغتیايي پوښښ او د پوهنتون د پېژندنې پروګرامونه وڅېړئ. بودجه جوړه کړئ او مهم اسناد او بېړنۍ اړیکې له ځان سره وساتئ. تر رسېدو وروسته د محصلانو له خدماتو سره اړیکه ونیسئ او د اړتیا پر وخت مرسته وغواړئ.'],
                'tr' => ['Yurt Dışında Öğrenci Yaşamına Hazırlık', 'Yola çıkmadan önce konaklama, ulaşım, sağlık güvencesi ve üniversitenin uyum programlarını araştırın. Bir bütçe hazırlayın; önemli belgeleri ve acil durum numaralarını erişilebilir tutun. Varışınızdan sonra öğrenci hizmetleriyle iletişim kurun ve gerektiğinde destek isteyin.'],
                'de' => ['Auf das Studentenleben im Ausland vorbereiten', 'Informieren Sie sich vor der Abreise über Unterkunft, Verkehr, Krankenversicherung und Einführungsangebote Ihrer Hochschule. Erstellen Sie ein Budget und halten Sie wichtige Unterlagen sowie Notfallkontakte bereit. Nutzen Sie nach Ihrer Ankunft die Beratungsangebote für Studierende.'],
            ],
        ];

        $expansions = json_decode(file_get_contents(database_path('seeders/data/blog-article-expansions.json')), true, 512, JSON_THROW_ON_ERROR);

        foreach ($articles as $slug => $translations) {
            if (! $refreshExisting && BlogPost::query()->where('slug', $slug)->exists()) {
                continue;
            }
            $post = BlogPost::query()->firstOrCreate(['slug' => $slug], ['status' => 'published', 'published_at' => now('Asia/Kabul')->toDateString(), 'blog_category_id' => $category->id, 'featured_media_id' => null]);
            foreach ($translations as $locale => [$title, $body]) {
                $translation = $post->translations()->firstOrNew(['locale' => $locale]);
                if (! $translation->exists) {
                    $translation->title = $title;
                }
                $paragraphs = [$body, ...$expansions[$slug][$locale]];
                $translation->body = ['type' => 'doc', 'content' => array_map(
                    fn (string $paragraph): array => ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $paragraph]]],
                    $paragraphs,
                )];
                $translation->reading_minutes = 3;
                $translation->save();
            }
        }
    }
}
