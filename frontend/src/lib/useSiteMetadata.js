import { useEffect } from "react";
import seo from "../../../backend/resources/site-seo.json";
import { parseLocalizedPath } from "./localizedPath";

function setMeta(attribute, key, value) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = value;
}

export default function useSiteMetadata(pathname) {
  useEffect(() => {
    if (window.__SEO_PATH__ === pathname) return;
    delete window.__SEO_PATH__;
    const { locale, slug, page, dashboardPath } = parseLocalizedPath(pathname);
    const content = seo[locale];
    const normalized = ({ blog: "media", jobs: "careers" })[slug] ?? slug;
    const staticPage = Object.hasOwn(content.pages, normalized);
    const indexable = Boolean(page && dashboardPath === null);
    const base = (window.__SITE_URL__ || window.location.origin).replace(/\/$/, "");
    const pathFor = (language) => `${base}${language === "en" ? "" : `/${language}`}${normalized ? `/${normalized}` : language === "en" ? "/" : ""}`;
    const title = normalized
      ? `${content.pages[normalized] ?? page?.key ?? content.name} | ${content.name}`
      : content.name;

    document.title = title;
    setMeta("name", "description", content.description);
    setMeta("name", "robots", indexable ? "index, follow" : "noindex, nofollow");
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((element) => element.remove());

    if (!indexable) return;
    const canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.href = pathFor(locale);
    document.head.appendChild(canonical);
    if (staticPage) {
      [...Object.keys(seo), "x-default"].forEach((language) => {
        const alternate = document.createElement("link");
        alternate.rel = "alternate";
        alternate.hreflang = language;
        alternate.href = pathFor(language === "x-default" ? "en" : language);
        document.head.appendChild(alternate);
      });
    }
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", "Tawangar Educational Consultancy");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", content.description);
    setMeta("property", "og:url", canonical.href);
  }, [pathname]);
}
