import { useEffect, useState } from "react";
import { listPublicCountries } from "../../content/studyCountriesApi";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import SectionHeader from "../ui/SectionHeader";
import Skeleton from "../ui/Skeleton";
import SectionEmptyState from "../ui/SectionEmptyState";
import CircleCountryFlag from "../ui/CircleCountryFlag";
import { Link } from "react-router-dom";

const positions = [
  "md:col-start-1 md:row-span-2",
  "md:col-span-2 md:col-start-2 md:row-start-1",
  "md:col-span-2 md:col-start-2 md:row-start-2",
  "md:col-start-4 md:row-span-2 md:row-start-1",
  "md:col-start-5 md:row-span-2 md:row-start-1",
];
export default function StudyAbroadSection({ locale }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const [state, setState] = useState({
    loading: true,
    error: false,
    items: [],
  });
  const cards = state.loading ? [null, null, null, null, null] : state.items;
  useEffect(() => {
    const controller = new AbortController();
    listPublicCountries(controller.signal)
      .then((items) => setState({ loading: false, error: false, items }))
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ loading: false, error: true, items: [] });
      });
    return () => controller.abort();
  }, []);
  return (
    <section
      lang={locale}
      aria-labelledby="study-abroad-section-title"
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <SectionHeader
          id="study-abroad-section-title"
          title={m.title}
          moreLabel={m.more}
          to={localizedPath(locale, "study-abroad")}
        />
        {state.error ? (
          <p role="status" className="mt-6 text-center text-sm text-muted">
            {m.publicError}
          </p>
        ) : !state.loading && !state.items.length ? (
          <SectionEmptyState>{m.empty}</SectionEmptyState>
        ) : (
          <div
            aria-busy={state.loading}
            className="mt-7 grid grid-cols-2 gap-4 md:auto-rows-[minmax(0,1fr)] md:grid-cols-[1fr_1fr_1fr_1fr_1fr] md:grid-rows-2 md:gap-4 lg:h-[400px] xl:h-[450px]"
          >
            {cards.map((item, index) => (
              <div
                key={item?.id ?? index}
                className={`relative min-h-40 overflow-hidden rounded-2xl bg-brand-primary/10 md:min-h-44 ${index === cards.length - 1 && cards.length % 2 ? "max-md:col-span-2" : ""} ${positions[index]}`}
              >
                {item ? (
                  <Link
                    to={localizedPath(locale, `study-abroad/${item.slug}`)}
                    className="group absolute inset-0 focus-visible:outline-2 focus-visible:outline-brand-primary"
                    aria-label={item.translations?.[locale]?.title || m.missing}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-brand-primary/10"
                      />
                    )}
                    <span className="pointer-events-none absolute end-2 top-2 flex max-w-[90%] items-center gap-1.5 rounded-lg bg-white/90 px-2 py-1.5 text-xs font-bold text-ink md:end-3 md:top-3 md:gap-2 md:px-2.5 md:py-2 md:text-sm">
                      <span className="min-w-0 truncate">
                        {item.translations?.[locale]?.title || m.missing}
                      </span>
                      <CircleCountryFlag
                        code={item.country_code}
                        className="size-5 md:size-6"
                      />
                    </span>
                  </Link>
                ) : (
                  <Skeleton className="absolute inset-0 size-full" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
