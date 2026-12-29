import ContactForm from "../components/contact/ContactForm";
import ContactWays from "../components/contact/ContactWays";
import LocationSection from "../components/contact/LocationSection";
import { useTranslation } from "react-i18next";

export default function ContactPage() {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? "en";
  return <main><ContactForm /><ContactWays locale={locale} /><LocationSection locale={locale} /></main>;
}
