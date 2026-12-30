import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { httpClient } from "../../../api/httpClient";
import { assetUrl, navigationItems } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";
import Input from "../../ui/Input";
import Skeleton from "../../ui/Skeleton";

const messages = {
  en: { loading: "Searching…", empty: "No results found.", partial: "Some results could not be loaded." },
  fa: { loading: "در حال جستجو…", empty: "نتیجه‌ای یافت نشد.", partial: "برخی نتایج بارگذاری نشدند." },
  ps: { loading: "لټون روان دی…", empty: "پایله ونه موندل شوه.", partial: "ځینې پایلې پورته نه شوې." },
  tr: { loading: "Aranıyor…", empty: "Sonuç bulunamadı.", partial: "Bazı sonuçlar yüklenemedi." },
  de: { loading: "Suche läuft…", empty: "Keine Ergebnisse gefunden.", partial: "Einige Ergebnisse konnten nicht geladen werden." },
};

export default function HeaderSearch({ locale, enabled = true, onNavigate }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [state, setState] = useState({ term: "", loading: false, items: [], partial: false });
  const term = query.trim();
  const m = messages[locale] ?? messages.en;
  useEffect(() => {
    if (!enabled || !term) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState({ term, loading: true, items: [], partial: false });
      const requests = [
        httpClient.get("/public/services", { params: { locale }, signal: controller.signal }),
        httpClient.get("/public/study-countries", { params: { all: 1 }, signal: controller.signal }),
        httpClient.get("/public/blog-posts", { params: { locale, search: term, per_page: 5 }, signal: controller.signal }),
        httpClient.get("/public/vacancies", { params: { locale, search: term, per_page: 5 }, signal: controller.signal }),
        httpClient.get("/public/scholarships", { params: { search: term }, signal: controller.signal }),
      ];
      const responses = await Promise.allSettled(requests);
      if (controller.signal.aborted) return;
      const data = (index) => responses[index].status === "fulfilled" ? responses[index].value.data.data ?? [] : [];
      const matches = (value) => (value || "").normalize("NFKC").toLocaleLowerCase(locale).includes(term.normalize("NFKC").toLocaleLowerCase(locale));
      const pages = navigationItems.flatMap((item) => item.children || [item]).filter((item) => item.key !== "home" && matches(t(`navigation.${item.key}`))).map((item) => ({ key: `page-${item.key}`, title: t(`navigation.${item.key}`), type: "", path: localizedPath(locale, item.slug) + (item.hash ?? "") }));
      const items = [
        ...pages,
        ...data(0).filter((item) => matches(item.translation?.title) || matches(item.translation?.description)).slice(0, 4).map((item) => ({ key: `service-${item.id}`, title: item.translation?.title, type: t("navigation.services"), path: localizedPath(locale, `services/${item.slug}`) })),
        ...data(1).filter((item) => matches(item.translations?.[locale]?.title)).slice(0, 4).map((item) => ({ key: `country-${item.id}`, title: item.translations?.[locale]?.title, type: t("navigation.studyAbroad"), path: localizedPath(locale, `study-abroad/${item.slug}`) })),
        ...data(2).map((item) => ({ key: `blog-${item.id}`, title: item.title, type: t("navigation.blog"), path: localizedPath(locale, `blog/${item.slug}`) })),
        ...data(3).map((item) => ({ key: `job-${item.id}`, title: item.title, type: t("navigation.jobs"), path: localizedPath(locale, `jobs/${item.slug}`) })),
        ...data(4).slice(0, 5).map((item) => ({ key: `scholarship-${item.id}`, title: item.translations?.[locale]?.title || item.translations?.en?.title, type: t("navigation.scholarships"), path: localizedPath(locale, `scholarships/${item.slug}`) })),
      ].filter((item) => item.title);
      setState({ term, loading: false, items, partial: responses.some((result) => result.status === "rejected") });
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [enabled, term, locale, t]);
  return <div className="relative">
    <div className="relative"><img src={assetUrl("svg/search-status.svg")} alt="" aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2" /><Input type="search" aria-label={t("menu.search")} placeholder={t("menu.search")} maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} className="ps-11" /></div>
    {enabled && term && <div className="ui-popover-scroll absolute inset-x-0 top-full z-50 mt-2 max-h-[min(28rem,50dvh)] overflow-y-auto rounded-xl border border-border bg-white p-2 shadow-lg" aria-live="polite">
      {state.loading || state.term !== term ? <div role="status" className="space-y-3 p-3"><span className="sr-only">{m.loading}</span><Skeleton className="h-5 w-3/4" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-5 w-2/3" /></div> : <>{state.items.length ? <ul>{state.items.map((item) => <li key={item.key}><Link to={item.path} onClick={() => { setQuery(""); onNavigate?.(); }} className="block rounded-lg px-3 py-2 text-start transition-colors hover:bg-about-surface focus-visible:outline-2 focus-visible:outline-brand-primary"><span className="block font-semibold text-ink">{item.title}</span>{item.type && <span className="text-xs text-muted">{item.type}</span>}</Link></li>)}</ul> : <p className="p-3 text-sm text-muted">{m.empty}</p>}{state.partial && <p className="p-3 text-xs text-muted">{m.partial}</p>}</>}
    </div>}
  </div>;
}
