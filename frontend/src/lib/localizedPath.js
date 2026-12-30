import { pageBySlug, supportedLocales } from "../config/site";

export function parseLocalizedPath(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  const locale = supportedLocales.includes(segments[0]) ? segments.shift() : "en";
  const slug = segments.join("/");
  const dashboardPath = segments[0] === "dashboard" ? segments.slice(1).join("/") : null;
  const blogSegments = slug.split("/");
  const jobSegments = slug.split("/");
  const studyCountrySlug = /^study-abroad\/[a-z0-9-]+$/i.test(slug) ? slug.split("/")[1].toLowerCase() : null;
  const serviceSlug = /^services\/[a-z0-9-]+$/i.test(slug) ? slug.split("/")[1].toLowerCase() : null;
  const scholarshipSlug = /^scholarships\/[a-z0-9-]+$/i.test(slug) ? slug.split("/")[1].toLowerCase() : null;
  const blogSlug = blogSegments[0] === "blog" && blogSegments.length === 2
    ? blogSegments[1]
    : null;
  const jobSlug = jobSegments[0] === "jobs" && jobSegments.length === 2
    ? jobSegments[1]
    : null;

  return {
    locale,
    slug,
    dashboardPath,
    page: scholarshipSlug ? pageBySlug.scholarships : serviceSlug ? pageBySlug.services : studyCountrySlug ? pageBySlug["study-abroad"] : blogSlug ? pageBySlug.blog : jobSlug ? pageBySlug.jobs : pageBySlug[slug] ?? null,
    blogSlug,
    jobSlug,
    studyCountrySlug,
    serviceSlug,
    scholarshipSlug,
  };
}

export function localizedPath(locale, slug = "") {
  const suffix = slug ? `/${slug}` : "";

  return locale === "en" ? suffix || "/" : `/${locale}${suffix || "/"}`;
}
