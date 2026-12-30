import { ChevronRight, Mail, MapPin, PhoneCall } from "lucide-react";
import {
  FaSquareFacebook,
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { footerContent } from "../../content/footerContent";
import { pageBySlug } from "../../config/site";
import { localizedPath } from "../../lib/localizedPath";
import {
  phoneDigits,
  useFooterSettings,
} from "../../content/footerSettingsContext";
import Skeleton from "../ui/Skeleton";
import TawangarLogo from "../brand/TawangarLogo";

const accessLinks = ["", "about-us", "scholarships", "study-abroad"];
const usefulLinks = ["careers", "achievements", "media", "partners"];
const socialIcons = [
  { key: "instagram", label: "Instagram", Icon: FaInstagram },
  { key: "facebook", label: "Facebook", Icon: FaSquareFacebook },
  { key: "youtube", label: "YouTube", Icon: FaYoutube },
  { key: "twitter", label: "X", Icon: FaXTwitter },
];

const labels = {
  en: {
    access: "Quick Access",
    useful: "Useful Links",
    contact: "Contact Info",
    home: "Tawangar Educational Consultancy home",
    unavailable: "Footer information could not be loaded.",
  },
  fa: {
    access: "دسترسی سریع",
    useful: "پیوندهای مفید",
    contact: "اطلاعات تماس",
    home: "صفحه اصلی مشاوره تحصیلی توانگر",
    unavailable: "اطلاعات پاورقی بارگذاری نشد.",
  },
  ps: {
    access: "چټک لاسرسی",
    useful: "ګټورې اړیکې",
    contact: "د اړیکې معلومات",
    home: "د توانګر تعلیمي مشورې کورپاڼه",
    unavailable: "د پاورقۍ معلومات پورته نه شول.",
  },
  tr: {
    access: "Hızlı Erişim",
    useful: "Faydalı Bağlantılar",
    contact: "İletişim Bilgileri",
    home: "Tawangar Eğitim Danışmanlığı ana sayfası",
    unavailable: "Alt bilgi yüklenemedi.",
  },
  de: {
    access: "Schnellzugriff",
    useful: "Nützliche Links",
    contact: "Kontaktinformationen",
    home: "Startseite der Tawangar Bildungsberatung",
    unavailable: "Die Fußzeileninformationen konnten nicht geladen werden.",
  },
};

function FooterLinks({ title, slugs, locale }) {
  const { t } = useTranslation();
  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-ink sm:text-2xl">
        {title}
      </h2>
      <ul className="mt-6 space-y-3 sm:mt-7">
        {slugs.map((slug) => {
          const page = pageBySlug[slug];
          return (
            <li key={slug}>
              <Link
                className="nav-highlight group inline-flex min-h-6 items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-brand-primary sm:text-base"
                to={localizedPath(locale, slug)}
              >
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-brand-primary rtl:rotate-180"
                />
                <span className="nav-label">{t(`navigation.${page.key}`)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Footer({ locale }) {
  const content = footerContent[locale] ?? footerContent.en;
  const m = labels[locale] ?? labels.en;
  const { settings, status } = useFooterSettings();
  const translation = settings?.translations?.[locale];
  const whatsapp = phoneDigits(settings?.whatsapp_phone);
  const socials = [
    ...(whatsapp
      ? [
          {
            key: "whatsapp",
            label: "WhatsApp",
            Icon: FaWhatsapp,
            href: `https://wa.me/${whatsapp}`,
          },
        ]
      : []),
    ...socialIcons
      .filter(({ key }) => settings?.[key])
      .map((item) => ({ ...item, href: settings[item.key] })),
  ];

  return (
    <footer lang={locale} className="px-5 text-ink sm:px-8 lg:px-12">
      <div className="overflow-hidden rounded-t-2xl bg-brand-primary/[0.08]">
        <div className="grid gap-10 px-4 py-8 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1.25fr)] lg:gap-8 lg:px-8 lg:py-12">
          <div className="min-w-0">
            <Link
              aria-label={m.home}
              to={localizedPath(locale)}
              className="inline-block"
            >
              <TawangarLogo className="h-9 w-auto max-w-40" />
            </Link>
            <div className="mt-6 max-w-sm lg:max-w-xs text-justify text-sm leading-6 text-ink sm:text-base sm:leading-7">
              {status === "loading" ? (
                <Skeleton className="h-20 w-full" />
              ) : status === "error" && !settings ? (
                <p role="status">{m.unavailable}</p>
              ) : (
                <p>{translation?.description}</p>
              )}
            </div>
            <ul
              aria-busy={status === "loading"}
              className="mt-6 flex flex-wrap items-center gap-2"
            >
              {status === "loading" && (
                <li>
                  <Skeleton className="h-9 w-32" />
                </li>
              )}
              {socials.map(({ key, label, Icon, href }) => (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded border border-ink/45 text-ink transition-colors hover:border-brand-primary hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <FooterLinks title={m.access} slugs={accessLinks} locale={locale} />
          <FooterLinks title={m.useful} slugs={usefulLinks} locale={locale} />
          <div>
            <h2 className="font-heading text-xl font-bold text-ink sm:text-2xl">
              {m.contact}
            </h2>
            {status === "loading" ? (
              <Skeleton className="mt-7 h-24 w-full" />
            ) : (
              <ul className="mt-6 space-y-4 text-sm font-medium leading-6 sm:mt-7 sm:text-base">
                {translation?.address && (
                  <li className="flex items-start gap-3">
                    <MapPin
                      aria-hidden="true"
                      className="mt-1 size-5 shrink-0 text-brand-primary"
                    />
                    <span>{translation.address}</span>
                  </li>
                )}
                {settings?.email && (
                  <li className="flex items-start gap-3">
                    <Mail
                      aria-hidden="true"
                      className="mt-1 size-5 shrink-0 text-brand-primary"
                    />
                    <a
                      className="nav-highlight break-all transition-colors hover:text-brand-primary"
                      dir="ltr"
                      href={`mailto:${settings.email}`}
                    >
                      <span className="nav-label">{settings.email}</span>
                    </a>
                  </li>
                )}
                {settings?.phone && (
                  <li className="flex items-start gap-3">
                    <PhoneCall
                      aria-hidden="true"
                      className="mt-1 size-5 shrink-0 text-brand-primary"
                    />
                    <a
                      className="nav-highlight transition-colors hover:text-brand-primary"
                      dir="ltr"
                      href={`tel:+${phoneDigits(settings.phone)}`}
                    >
                      <span className="nav-label">{settings.phone}</span>
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
        <div className="border-t border-ink/35 px-4 py-4 text-center text-sm sm:px-6 md:flex md:items-center md:justify-between md:text-start lg:px-8">
          <p>
            © {new Date().getFullYear()} Tawangar. {content.copyright}
          </p>
          <p>
            {content.developedBy}{" "}
            <a
              className="nav-highlight font-bold text-brand-primary"
              href="https://asantech.net"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="nav-label">Asan Tech</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
