import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { messages } from "./messages";
import { dashboardMessages } from "../dashboard/dashboardMessages";
import { administratorProfileMessages } from "../dashboard/administratorProfileMessages";
import { authMessages } from "../auth/authMessages";
import { teamMessages } from "../content/teamMessages";
import { processMessages } from "../content/processMessages";

const headerTranslations = {
  tr: {
    navigation: { home: "Ana Sayfa", studyAbroad: "Yurt Dışında Eğitim", services: "Hizmetler", achievements: "Başarılar", scholarships: "Burslar", blog: "Medya", more: "Daha Fazla", about: "Hakkımızda", partners: "Ortaklar", jobs: "Kariyer", contact: "İletişim" },
    menu: { open: "Menüyü aç", close: "Menüyü kapat", search: "Ara" },
    contact: { title: "Bize Ulaşın" },
    dashboard: { breadcrumb: "Yönetim yolu", dashboard: "Yönetim paneli", navigationLabel: "Yönetim menüsü", overview: "Genel bakış", home: "Ana Sayfa", about: "Hakkımızda", services: "Hizmetler", studyAbroad: "Yurt Dışında Eğitim", achievements: "Başarılar", scholarships: "Burslar", partners: "Ortaklar", blog: "Medya", jobs: "Kariyer", testimonial: "Yorumlar", setup: "Ayarlar", openMenu: "Yönetim menüsünü aç", closeMenu: "Yönetim menüsünü kapat", collapseSidebar: "Kenar çubuğunu daralt", expandSidebar: "Kenar çubuğunu genişlet", viewWebsite: "Web sitesini görüntüle", website: "Web sitesi", accountMenu: "Hesap menüsü", administrator: "Yönetici" },
  },
  de: {
    navigation: { home: "Startseite", studyAbroad: "Studium im Ausland", services: "Leistungen", achievements: "Erfolge", scholarships: "Stipendien", blog: "Medien", more: "Mehr Infos", about: "Über uns", partners: "Partner", jobs: "Karriere", contact: "Kontakt" },
    menu: { open: "Menü öffnen", close: "Menü schließen", search: "Suchen" },
    contact: { title: "Kontaktieren Sie uns" },
    dashboard: { breadcrumb: "Dashboard-Navigation", dashboard: "Dashboard", navigationLabel: "Dashboard-Navigation", overview: "Übersicht", home: "Startseite", about: "Über uns", services: "Leistungen", studyAbroad: "Studium im Ausland", achievements: "Erfolge", scholarships: "Stipendien", partners: "Partner", blog: "Medien", jobs: "Karriere", testimonial: "Erfahrungsberichte", setup: "Einstellungen", openMenu: "Dashboard-Menü öffnen", closeMenu: "Dashboard-Menü schließen", collapseSidebar: "Seitenleiste einklappen", expandSidebar: "Seitenleiste ausklappen", viewWebsite: "Webseite anzeigen", website: "Webseite", accountMenu: "Kontomenü", administrator: "Administrator" },
  },
};

const localizedMessages = Object.fromEntries(
  Object.entries({ ...messages, ...headerTranslations }).map(([locale, translation]) => [locale, {
    ...translation,
    navigation: { ...translation.navigation, team: teamMessages[locale].title },
    dashboard: {
      ...dashboardMessages[locale],
      ...translation.dashboard,
      process: processMessages[locale].title,
      team: teamMessages[locale].title,
      profile: administratorProfileMessages[locale],
    },
    auth: authMessages[locale],
  }]),
);

const resources = Object.fromEntries(
  Object.entries(localizedMessages).map(([locale, translation]) => [locale, { translation }]),
);

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    fallbackLng: "en",
    lng: "en",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });
} else {
  Object.entries(localizedMessages).forEach(([locale, translation]) => {
    i18n.addResourceBundle(locale, "translation", translation, true, true);
  });
}

export default i18n;
