import ContactForm from "../components/contact/ContactForm";
import LocationSection from "../components/contact/LocationSection";
import { useTranslation } from "react-i18next";

export default function ContactPage() {
  const { i18n } = useTranslation();
  return <main><ContactForm /><LocationSection locale={i18n.resolvedLanguage ?? "en"} /></main>;
}
