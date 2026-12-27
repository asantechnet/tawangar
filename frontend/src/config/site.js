export const supportedLocales = ["en", "fa", "ps", "tr", "de"];

export const assetUrl = (path) => `${import.meta.env.BASE_URL}assets/${path}`;

export const localeMetadata = {
  en: { direction: "ltr", htmlLanguage: "en", flag: "US" },
  fa: { direction: "rtl", htmlLanguage: "fa", flag: "AF" },
  ps: { direction: "rtl", htmlLanguage: "ps", flag: "AF" },
  tr: { direction: "ltr", htmlLanguage: "tr", flag: "TR" },
  de: { direction: "ltr", htmlLanguage: "de", flag: "DE" },
};

export const navigationItems = [
  { key: "home", slug: "" },
  { key: "studyAbroad", slug: "study-abroad" },
  { key: "services", slug: "services" },
  { key: "achievements", slug: "achievements" },
  { key: "scholarships", slug: "scholarships" },
  { key: "blog", slug: "media" },
  { key: "more", children: [{ key: "about", slug: "about-us" }, { key: "partners", slug: "partners" }, { key: "jobs", slug: "careers" }] },
];

// Preserve existing direct links while the inherited sections are replaced.
const legacyPages = [
  { key: "products", slug: "products" }, { key: "ongoingProjects", slug: "projects/ongoing" },
  { key: "completedProjects", slug: "projects/completed" }, { key: "blog", slug: "blog" },
  { key: "jobs", slug: "jobs" }, { key: "contact", slug: "contact-us" },
];

export const pageBySlug = Object.fromEntries([...navigationItems.flatMap((item) => item.children ?? [item]), ...legacyPages].map((item) => [item.slug, item]));
