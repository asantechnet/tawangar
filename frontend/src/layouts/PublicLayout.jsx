import { useEffect } from "react";
import Footer from "../components/layout/Footer";
import Header from "../components/layout/header/Header";
import { localeMetadata } from "../config/site";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function PublicLayout({ locale, slug, children, hideChrome = false }) {
  const { i18n } = useTranslation();
  const { hash } = useLocation();
  const awaitingTranslation = (locale === "tr" || locale === "de") && slug !== "services" && !slug.startsWith("services/");

  useEffect(() => {
    const metadata = localeMetadata[locale];
    i18n.changeLanguage(locale);
    document.documentElement.lang = metadata.htmlLanguage;
    document.documentElement.dir = metadata.direction;
    document.documentElement.className = `locale-${locale}`;
  }, [i18n, locale]);

  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [locale, slug, hash]);

  return (
    <div className={`public-site locale-${locale} min-h-screen bg-[#fcfcfc]`} dir={localeMetadata[locale].direction}>
      {!hideChrome && <Header locale={locale} slug={slug} />}
      <div className="public-content" lang={awaitingTranslation ? "en" : undefined}>
        {awaitingTranslation && !hideChrome && slug !== "" && slug !== "study-abroad" && !slug.startsWith("study-abroad/") && <p lang={locale} role="status" className="bg-brand-primary/5 px-5 pb-3 pt-24 text-center text-sm text-muted lg:pt-28">{locale === "tr" ? "Çeviriler hazırlanıyor. Bazı içerikler ve arayüz öğeleri şimdilik İngilizce gösteriliyor." : "Die Übersetzungen werden vorbereitet. Einige Inhalte und Bedienelemente werden vorerst auf Englisch angezeigt."}</p>}
        {children}
      </div>
      {!hideChrome && <Footer locale={locale} />}
    </div>
  );
}
