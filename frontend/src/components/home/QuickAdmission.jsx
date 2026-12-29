import { useState } from "react";
import { PhoneCall } from "lucide-react";
import {
  phoneDigits,
  useFooterSettings,
} from "../../content/footerSettingsContext";
import { getCountries } from "../../lib/countries";
import Button from "../ui/Button";
import CountrySelect from "../ui/CountrySelect";
import Input from "../ui/Input";

const messages = {
  en: {
    title: "Quick Admission Check",
    description:
      "Fill in your details to receive instant guidance on university intake options and visa requirements.",
    name: "Full Name",
    country: "Country",
    search: "Search countries",
    empty: "No countries found.",
    action: "Contact Us",
    requiredName: "Please enter your full name.",
    requiredCountry: "Please select a country.",
    unavailable: "WhatsApp is currently unavailable. Please try again later.",
    loading: "Loading contact details…",
    greeting:
      "Hello Tawangar, I would like guidance about university admission and visa requirements.",
    nameLabel: "Full name",
    countryLabel: "Country",
  },
  fa: {
    title: "بررسی سریع پذیرش",
    description:
      "برای دریافت راهنمایی در مورد گزینه‌های پذیرش دانشگاه و شرایط ویزا، معلومات خود را وارد کنید.",
    name: "نام کامل",
    country: "کشور",
    search: "جستجوی کشور",
    empty: "کشوری یافت نشد.",
    action: "تماس با ما",
    requiredName: "لطفاً نام کامل خود را وارد کنید.",
    requiredCountry: "لطفاً یک کشور انتخاب کنید.",
    unavailable: "واتساپ فعلاً در دسترس نیست. لطفاً بعداً تلاش کنید.",
    loading: "در حال بارگذاری اطلاعات تماس…",
    greeting:
      "سلام توانگر، می‌خواهم درباره پذیرش دانشگاه و شرایط ویزا راهنمایی دریافت کنم.",
    nameLabel: "نام کامل",
    countryLabel: "کشور",
  },
  ps: {
    title: "د داخلې چټکه ارزونه",
    description:
      "د پوهنتون د داخلې او ویزې د شرایطو په اړه د لارښوونې لپاره خپل معلومات ولیکئ.",
    name: "بشپړ نوم",
    country: "هېواد",
    search: "هېواد ولټوئ",
    empty: "هېواد ونه موندل شو.",
    action: "اړیکه ونیسئ",
    requiredName: "مهرباني وکړئ خپل بشپړ نوم ولیکئ.",
    requiredCountry: "مهرباني وکړئ یو هېواد وټاکئ.",
    unavailable: "واټساپ اوس شتون نه لري. مهرباني وکړئ وروسته هڅه وکړئ.",
    loading: "د اړیکې معلومات پورته کېږي…",
    greeting:
      "سلام توانګر، زه د پوهنتون د داخلې او ویزې د شرایطو په اړه لارښوونه غواړم.",
    nameLabel: "بشپړ نوم",
    countryLabel: "هېواد",
  },
  tr: {
    title: "Hızlı Başvuru Kontrolü",
    description:
      "Üniversite başvuru seçenekleri ve vize koşulları hakkında bilgi almak için bilgilerinizi girin.",
    name: "Ad Soyad",
    country: "Ülke",
    search: "Ülke ara",
    empty: "Ülke bulunamadı.",
    action: "Bize Ulaşın",
    requiredName: "Lütfen adınızı ve soyadınızı girin.",
    requiredCountry: "Lütfen bir ülke seçin.",
    unavailable:
      "WhatsApp şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.",
    loading: "İletişim bilgileri yükleniyor…",
    greeting:
      "Merhaba Tawangar, üniversite başvurusu ve vize koşulları hakkında bilgi almak istiyorum.",
    nameLabel: "Ad soyad",
    countryLabel: "Ülke",
  },
  de: {
    title: "Schnelle Zulassungsprüfung",
    description:
      "Geben Sie Ihre Daten ein, um Beratung zu Studienplatzoptionen und Visabestimmungen zu erhalten.",
    name: "Vollständiger Name",
    country: "Land",
    search: "Land suchen",
    empty: "Kein Land gefunden.",
    action: "Kontakt",
    requiredName: "Bitte geben Sie Ihren vollständigen Namen ein.",
    requiredCountry: "Bitte wählen Sie ein Land aus.",
    unavailable:
      "WhatsApp ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.",
    loading: "Kontaktdaten werden geladen…",
    greeting:
      "Hallo Tawangar, ich möchte mich über die Zulassung zum Studium und die Visabestimmungen beraten lassen.",
    nameLabel: "Vollständiger Name",
    countryLabel: "Land",
  },
};

export default function QuickAdmission({ locale }) {
  const m = messages[locale] ?? messages.en;
  const dir = locale === "fa" || locale === "ps" ? "rtl" : "ltr";
  const { settings, status } = useFooterSettings();
  const number = phoneDigits(settings?.whatsapp_phone);
  const available = status === "ready" && settings?.is_configured && number;
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const nameError = submitted && !name.trim();
  const countryError = submitted && !country;

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (!name.trim() || !country || !available) return;
    const countryName =
      getCountries(locale).find((item) => item.code === country)?.name ??
      country;
    const message = [
      m.greeting,
      "",
      `*${m.nameLabel}:* ${name.trim()}`,
      `*${m.countryLabel}:* ${countryName}`,
    ].join("\n");
    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <section
      dir={dir}
      lang={locale}
      aria-labelledby="quick-admission-title"
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="relative isolate">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-brand-primary/[0.08] lg:hidden"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full text-brand-primary/[0.08] lg:block rtl:scale-x-[-1]"
        >
          <path
            fill="currentColor"
            d="M0 0H300C330 0 325 40 355 40H1000V200H355C325 200 330 240 300 240H0Z"
          />
        </svg>
        <div className="grid px-5 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.65fr)] lg:items-center lg:px-12 xl:px-24">
          <div className="relative pb-5 pt-8 lg:py-14 lg:pe-8">
            <h2
              id="quick-admission-title"
              className="font-heading text-2xl font-bold leading-tight text-ink sm:text-3xl"
            >
              {m.title}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-gray-10 sm:text-base">
              {m.description}
            </p>
          </div>
          <form
            noValidate
            onSubmit={submit}
            className="grid items-start gap-4 pb-8 pt-3 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-start lg:gap-4 lg:py-8 lg:ps-8 xl:gap-6"
          >
            <div>
              <Input
                aria-label={m.name}
                aria-describedby={
                  nameError ? "admission-name-error" : undefined
                }
                error={nameError}
                autoComplete="name"
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={m.name}
              />
              {nameError && (
                <p
                  id="admission-name-error"
                  role="alert"
                  className="mt-1 text-xs text-red-700"
                >
                  {m.requiredName}
                </p>
              )}
            </div>
            <div>
              <CountrySelect
                locale={locale}
                dir={dir}
                value={country}
                onChange={setCountry}
                label={m.country}
                searchLabel={m.search}
                emptyLabel={m.empty}
                error={countryError}
              />
              {countryError && (
                <p role="alert" className="mt-1 text-xs text-red-700">
                  {m.requiredCountry}
                </p>
              )}
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={!available}
              className="w-full px-5 md:col-span-2 md:text-sm lg:col-span-1 lg:w-auto"
              endIcon={<PhoneCall aria-hidden="true" className="size-5" />}
            >
              {m.action}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
