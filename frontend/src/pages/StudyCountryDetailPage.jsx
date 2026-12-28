import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, CloudSun } from "lucide-react";
import { Link } from "react-router-dom";
import Breadcrumb from "../components/layout/Breadcrumb";
import ConsultationCard from "../components/study/ConsultationCard";
import CountryDetails from "../components/study/CountryDetails";
import CountryCounters from "../components/study/CountryCounters";
import BlogBody from "../components/blog/BlogBody";
import Button from "../components/ui/Button";
import SearchField from "../components/ui/SearchField";
import Skeleton from "../components/ui/Skeleton";
import {
  formatCalendarValue,
  valueToCalendarParts,
} from "../components/ui/dateUtils";
import {
  getPublicStudyCountry,
  getCountryDetails,
  listPublicCountries,
} from "../content/studyCountriesApi";
import { studyCountryArticleMessages } from "../content/studyCountryArticleMessages";
import { studyCountryMessages } from "../content/studyCountryMessages";
import { localizedPath } from "../lib/localizedPath";
import { countryDetailsMessages } from "../content/countryDetailsMessages";

function dateLabel(value, locale) {
  if (!value) return "";
  const date = value.slice(0, 10);
  if (locale === "fa" || locale === "ps") {
    const parts = valueToCalendarParts(date, locale, "date");
    return parts ? formatCalendarValue(parts, locale, "date") : "";
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? ""
    : new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(parsed);
}

function DetailSkeleton({ label }) {
  return (
    <main aria-busy="true" role="status">
      <span className="sr-only">{label}</span>
      <section className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
        <div className="grid items-start gap-6 rounded-lg border border-black/[0.06] bg-white p-4 shadow-sm sm:rounded-xl sm:p-6 lg:grid-cols-12 lg:gap-8">
          <Skeleton className="aspect-video w-full rounded-sm sm:aspect-[2/1] md:rounded-lg lg:col-span-4 lg:aspect-auto lg:self-stretch" />
          <div className="space-y-5 lg:col-span-8">
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-40 xl:h-52 w-full" />
          </div>
        </div>
        <div className="grid items-start gap-5 pt-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-lg border border-black/[0.06] bg-white p-5 shadow-sm sm:rounded-xl sm:p-7 lg:col-span-8">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-52 w-full" />
            <Skeleton className="h-40 w-full" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          </div>
          <div className="space-y-4 rounded-lg border border-black/[0.06] bg-white p-5 shadow-sm sm:rounded-xl sm:p-6 lg:col-span-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="mt-6 h-44 w-full rounded-md sm:h-48" />
            <Skeleton className="h-6 w-1/2" />
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function StudyCountryDetailPage({ locale, code, page }) {
  const m =
    studyCountryArticleMessages[locale] ?? studyCountryArticleMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const [state, setState] = useState({
    loading: true,
    item: null,
    related: [],
    error: "",
  });
  const [query, setQuery] = useState("");
  const [facts, setFacts] = useState({ code: "", loading: true, data: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getPublicStudyCountry(code, controller.signal),
      listPublicCountries(controller.signal, true).catch(() => null),
    ])
      .then(([item, related]) => {
        if (!controller.signal.aborted)
          setState({ loading: false, item, related, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({
            loading: false,
            item: null,
            related: null,
            error: error.response?.status === 404 ? "missing" : "error",
          });
      });
    return () => controller.abort();
  }, [code, attempt]);
  useEffect(() => {
    const controller = new AbortController();
    getCountryDetails(code, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setFacts({ code, loading: false, data });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setFacts({ code, loading: false, data: null });
      });
    return () => controller.abort();
  }, [code]);
  const countryFacts = facts.code === code ? facts.data : null;
  const related = useMemo(
    () =>
      (state.related ?? [])
        .filter(
          (item) =>
            item.country_code !== state.item?.country_code &&
            (item.translations?.[locale]?.title ?? "")
              .toLocaleLowerCase()
              .includes(query.trim().toLocaleLowerCase()),
        )
        .slice(0, 3),
    [state.related, state.item?.country_code, locale, query],
  );
  const content = state.item?.translations?.[locale];
  const retry = () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    setAttempt((n) => n + 1);
  };
  return (
    <>
      <Breadcrumb locale={locale} page={page} detailTitle={content?.title} />
      {state.loading ? (
        <DetailSkeleton label={m.loading} />
      ) : state.error ? (
        <main className="px-5 py-16 text-center" role="alert">
          <p>{m[state.error]}</p>
          {state.error === "error" && (
            <Button className="mt-4" onClick={retry}>
              {m.retry}
            </Button>
          )}
        </main>
      ) : (
        <main lang={locale}>
          <section className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
            <div className="grid items-start gap-6 rounded-lg border border-black/[0.06] bg-white p-4 shadow-sm sm:rounded-xl sm:p-6 lg:grid-cols-12 lg:gap-8">
              <div className="relative aspect-video overflow-hidden rounded-sm bg-brand-primary/10 sm:aspect-[2/1] md:rounded-lg lg:col-span-4 lg:aspect-auto lg:self-stretch">
                {state.item.image && (
                  <img
                    src={state.item.image}
                    alt=""
                    className="size-full object-cover lg:absolute lg:inset-0"
                  />
                )}
                {countryFacts?.temperature_c != null && (
                  <span
                    aria-label={`${(countryDetailsMessages[locale] ?? countryDetailsMessages.en).weather}: ${new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(countryFacts.temperature_c)} °C`}
                    className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1.5 text-xs font-bold text-white backdrop-blur-md sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm"
                  >
                    <CloudSun
                      aria-hidden="true"
                      className="size-3.5 sm:size-4"
                    />
                    <bdi>
                      {new Intl.NumberFormat("en", {
                        maximumFractionDigits: 1,
                      }).format(countryFacts.temperature_c)}{" "}
                      °C
                    </bdi>
                  </span>
                )}
              </div>
              <div className="min-w-0 lg:col-span-8">
                <h1 className="font-heading text-2xl font-bold leading-tight text-ink sm:text-3xl lg:text-4xl">
                  {content?.title || common.missing}
                </h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 aria-hidden="true" className="size-4" />
                    {state.item.reading_minutes} {m.minutes}
                  </span>
                  {state.item.created_at && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-4" />
                      <time dateTime={state.item.created_at}>
                        {dateLabel(state.item.created_at, locale)}
                      </time>
                    </span>
                  )}
                </div>
                <p className="mt-6 whitespace-pre-line text-base leading-7 text-gray-10">
                  {content?.short_description}
                </p>
                <CountryDetails
                  data={countryFacts}
                  locale={locale}
                  loading={facts.code !== code || facts.loading}
                />
              </div>
            </div>
            <div className="grid items-start gap-5 pt-5 lg:grid-cols-12">
              <article className="min-w-0 rounded-lg border border-black/[0.06] bg-white p-5 text-base leading-8 text-ink shadow-sm sm:rounded-xl sm:p-7 lg:col-span-8">
                <BlogBody document={content?.body} />
                <CountryCounters item={state.item} locale={locale} />
              </article>
              <aside
                aria-label={m.related}
                className="rounded-lg border border-black/[0.06] bg-white p-5 shadow-sm sm:rounded-xl sm:p-6 lg:col-span-4"
              >
                <SearchField
                  label={m.search}
                  placeholder={m.search}
                  clearLabel={m.clear}
                  dir={dir}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onClear={() => setQuery("")}
                />
                <ConsultationCard locale={locale} />
                <h2 className="mt-7 font-heading text-xl font-bold text-ink">
                  {m.related}
                </h2>
                {state.related === null ? (
                  <p className="mt-4 text-sm text-muted">{m.error}</p>
                ) : related.length ? (
                  <ul className="mt-5 space-y-4">
                    {related.map((item) => (
                      <li key={item.id}>
                        <Link
                          className="group flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-brand-primary"
                          to={localizedPath(
                            locale,
                            `study-abroad/${item.slug}`,
                          )}
                        >
                          <span className="size-16 shrink-0 overflow-hidden rounded-md bg-brand-primary/10">
                            {item.image && (
                              <img
                                src={item.image}
                                alt=""
                                className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-1.5 text-xs text-neutral-400 xl:text-[13px]">
                              <Clock3 aria-hidden="true" className="size-4" />
                              {item.reading_minutes} {m.minutes}
                            </span>
                            <span className="block font-semibold text-ink transition-colors group-hover:text-brand-primary">
                              {item.translations?.[locale]?.title ||
                                common.missing}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-muted">
                    {query ? m.noResults : m.empty}
                  </p>
                )}
              </aside>
            </div>
          </section>
        </main>
      )}
    </>
  );
}
