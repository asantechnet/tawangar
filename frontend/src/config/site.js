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
  { key: "more", children: [{ key: "about", slug: "about-us" }, { key: "team", slug: "about-us", hash: "#team" }, { key: "partners", slug: "partners" }, { key: "jobs", slug: "careers" }, { key: "contact", slug: "contact-us" }] },
];

const legacyPages = [
  { key: "blog", slug: "blog" },
  { key: "jobs", slug: "jobs" },
];

export const pageBySlug = Object.fromEntries([...navigationItems.flatMap((item) => item.children ? item.children.filter((child) => !child.hash) : [item]), ...legacyPages].map((item) => [item.slug, item]));
