import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { httpClient } from "../../../api/httpClient";
import { assetUrl, navigationItems } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";
import Input from "../../ui/Input";

const messages = {
  en: {
    placeholder: "Search the website",
    hint: "Search pages, services, destinations, media, careers and scholarships.",
    loading: "Searching…",
    empty: "No results found. Try a different word.",
    partial: "Some results could not be loaded.",
  },
  fa: {
    placeholder: "جستجو در وب‌سایت",
    hint: "صفحه‌ها، خدمات، مقصدها، رسانه، فرصت‌های کاری و بورسیه‌ها را جستجو کنید.",
    loading: "در حال جستجو…",
    empty: "نتیجه‌ای یافت نشد. واژه دیگری را امتحان کنید.",
    partial: "برخی نتایج بارگذاری نشدند.",
  },
  ps: {
    placeholder: "په وېبپاڼه کې لټون",
    hint: "پاڼې، خدمتونه، هېوادونه، رسنۍ، دندې او بورسونه ولټوئ.",
    loading: "لټون روان دی…",
    empty: "پایله ونه موندل شوه. بله کلمه وازمویئ.",
    partial: "ځینې پایلې پورته نه شوې.",
  },
  tr: {
    placeholder: "Web sitesinde ara",
    hint: "Sayfaları, hizmetleri, ülkeleri, medyayı, iş ilanlarını ve bursları arayın.",
    loading: "Aranıyor…",
    empty: "Sonuç bulunamadı. Başka bir sözcük deneyin.",
    partial: "Bazı sonuçlar yüklenemedi.",
  },
  de: {
    placeholder: "Website durchsuchen",
    hint: "Seiten, Leistungen, Studienländer, Medien, Stellen und Stipendien durchsuchen.",
    loading: "Suche läuft…",
    empty: "Keine Ergebnisse gefunden. Versuchen Sie einen anderen Begriff.",
    partial: "Einige Ergebnisse konnten nicht geladen werden.",
  },
};

function normalized(value, locale) {
  return (value || "")
    .normalize("NFKC")
    .toLocaleLowerCase(locale)
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک");
}

export default function HeaderSearch({ locale, enabled = true, onNavigate }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [state, setState] = useState({
    term: "",
    locale: "",
    results: {},
    completed: 0,
    failed: 0,
  });
  const term = query.trim();
  const m = messages[locale] ?? messages.en;

  useEffect(() => {
    if (!enabled || !term) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setState({ term, locale, results: {}, completed: 0, failed: 0 });
      const options = { signal: controller.signal, timeout: 10000 };
      const sources = [
        ["services", "/public/services", { locale }],
        ["countries", "/public/study-countries", { all: 1 }],
        ["blogs", "/public/blog-posts", { locale, search: term, per_page: 5 }],
        ["jobs", "/public/vacancies", { locale, search: term, per_page: 5 }],
        ["scholarships", "/public/scholarships", { search: term }],
      ];
      sources.forEach(([key, url, params]) => {
        httpClient
          .get(url, { ...options, params })
          .then((response) => {
            if (controller.signal.aborted) return;
            const items = response.data?.data;
            setState((current) =>
              current.term === term && current.locale === locale
                ? {
                    ...current,
                    results: {
                      ...current.results,
                      [key]: Array.isArray(items) ? items : [],
                    },
                    completed: current.completed + 1,
                    failed: current.failed + Number(!Array.isArray(items)),
                  }
                : current,
            );
          })
          .catch(() => {
            if (controller.signal.aborted) return;
            setState((current) =>
              current.term === term && current.locale === locale
                ? {
                    ...current,
                    completed: current.completed + 1,
                    failed: current.failed + 1,
                  }
                : current,
            );
          });
      });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, term, locale]);

  const matches = (value) =>
    normalized(value, locale).includes(normalized(term, locale));
  const data =
    state.term === term && state.locale === locale ? state.results : {};
  const loading =
    Boolean(term) &&
    (state.term !== term || state.locale !== locale || state.completed < 5);
  const pages = term
    ? navigationItems
        .flatMap((item) => item.children || [item])
        .filter(
          (item) => item.key !== "home" && matches(t(`navigation.${item.key}`)),
        )
        .map((item) => ({
          key: `page-${item.key}`,
          title: t(`navigation.${item.key}`),
          path: localizedPath(locale, item.slug) + (item.hash ?? ""),
        }))
    : [];
  const items = [
    ...pages,
    ...(data.services || [])
      .filter(
        (item) =>
          matches(item.translation?.title) ||
          matches(item.translation?.description),
      )
      .slice(0, 4)
      .map((item) => ({
        key: `service-${item.id}`,
        title: item.translation?.title,
        type: "services",
        path: localizedPath(locale, `services/${item.slug}`),
      })),
    ...(data.countries || [])
      .filter((item) => matches(item.translations?.[locale]?.title))
      .slice(0, 4)
      .map((item) => ({
        key: `country-${item.id}`,
        title: item.translations?.[locale]?.title,
        type: "studyAbroad",
        path: localizedPath(locale, `study-abroad/${item.slug}`),
      })),
    ...(data.blogs || []).map((item) => ({
      key: `blog-${item.id}`,
      title: item.title,
      type: "blog",
      path: localizedPath(locale, `blog/${item.slug}`),
    })),
    ...(data.jobs || []).map((item) => ({
      key: `job-${item.id}`,
      title: item.title,
      type: "jobs",
      path: localizedPath(locale, `jobs/${item.slug}`),
    })),
    ...(data.scholarships || [])
      .slice(0, 5)
      .map((item) => ({
        key: `scholarship-${item.id}`,
        title:
          item.translations?.[locale]?.title || item.translations?.en?.title,
        type: "scholarships",
        path: localizedPath(locale, `scholarships/${item.slug}`),
      })),
  ].filter((item) => item.title);

  function select(path) {
    setQuery("");
    setFocused(false);
    onNavigate?.();
    navigate(path);
  }

  return (
    <div
      className="relative"
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div className="relative">
        <img
          src={assetUrl("svg/search-status.svg")}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2"
        />
        <Input
          type="search"
          aria-label={m.placeholder}
          placeholder={m.placeholder}
          maxLength={100}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && items.length) {
              event.preventDefault();
              select(items[0].path);
            }
          }}
          className="ps-11 [&::-webkit-search-cancel-button]:cursor-pointer"
        />
      </div>
      {enabled && focused && (
        <div
          className="ui-popover-scroll absolute inset-x-0 top-full z-50 mt-2 max-h-[min(28rem,50dvh)] overflow-y-auto rounded-sm border border-border bg-white p-2 shadow-lg"
          aria-live="polite"
        >
          {!term ? (
            <p className="p-3 text-sm text-muted">{m.hint}</p>
          ) : (
            <>
              {items.length > 0 && (
                <ul>
                  {items.map((item) => (
                    <li key={item.key}>
                      <Link
                        to={item.path}
                        onClick={() => {
                          setQuery("");
                          setFocused(false);
                          onNavigate?.();
                        }}
                        className="block rounded-md px-3 py-2 text-start transition-colors hover:bg-about-surface focus-visible:outline-2 focus-visible:outline-brand-primary"
                      >
                        <span className="block font-semibold text-ink">
                          {item.title}
                        </span>
                        {item.type && (
                          <span className="text-xs text-muted">
                            {t(`navigation.${item.type}`)}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {loading ? (
                <p role="status" className="p-3 text-sm text-muted">
                  {m.loading}
                </p>
              ) : !items.length ? (
                <p className="p-3 text-sm text-muted">{m.empty}</p>
              ) : null}
              {state.term === term &&
                state.locale === locale &&
                state.failed > 0 && (
                  <p className="p-3 text-xs text-muted">{m.partial}</p>
                )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
