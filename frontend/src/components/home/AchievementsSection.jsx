import { useEffect, useState } from "react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { localeMetadata } from "../../config/site";
import { listPublicAchievements } from "../../content/achievementsApi";
import {
  achievementMessages,
  achievementText,
  achievementCountry,
} from "../../content/achievementMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import Button from "../ui/Button";
import SectionHeader from "../ui/SectionHeader";
import Skeleton from "../ui/Skeleton";
import SectionEmptyState from "../ui/SectionEmptyState";

export function AchievementCard({ item, locale }) {
  const name = achievementText(item?.translations, locale, "name");
  const country = achievementCountry(item, locale);
  return (
    <article className={`relative mx-auto h-full w-full max-w-[17.5rem] px-4 py-5 ${item ? "group" : ""}`}>
      <span
        aria-hidden="true"
        className="absolute end-0 top-10 h-28 w-12 rounded-2xl bg-gradient-to-b from-rose-300 to-brand-primary transition-transform duration-500 ease-out group-hover:-translate-y-4 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-9 start-0 h-28 w-12 rounded-2xl bg-gradient-to-b from-rose-300 to-brand-primary transition-transform duration-500 ease-out group-hover:translate-y-4 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
      />
      <div className="relative flex h-full flex-col rounded-lg bg-white p-4 text-center shadow-[0_6px_20px_rgba(0,0,0,0.10)] sm:rounded-2xl">
        {!item ? (
          <>
            <Skeleton className="aspect-[1.04] w-full rounded-md sm:rounded-lg" />
            <Skeleton className="mx-auto mt-5 h-5 w-32" />
            <Skeleton className="mx-auto mt-4 h-4 w-20" />
          </>
        ) : (
          <>
            <div className="relative aspect-[1.04] overflow-hidden rounded-md bg-surface-muted sm:rounded-lg">
              {item.image && (
                <img
                  src={item.image}
                  alt={name}
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  loading="lazy"
                />
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-primary/70 to-transparent"
              />
            </div>
            {name && (
              <h3
                className="mt-5 font-heading text-base font-bold text-ink"
                dir="auto"
              >
                {name}
              </h3>
            )}
            {country && (
              <p
                className="mx-auto mt-2 w-full max-w-40 border-t border-neutral-300 pt-2 text-sm font-semibold text-brand-primary transition-colors duration-300 group-hover:border-brand-primary/60 motion-reduce:transition-none"
                dir="auto"
              >
                {country}
              </p>
            )}
          </>
        )}
      </div>
    </article>
  );
}

function JourneyPanel({ title }) {
  return (
    <div
      className="relative mb-5 h-60 w-full sm:h-64 lg:h-72 xl:h-72"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 170 300"
        preserveAspectRatio="none"
        className="absolute inset-y-0 start-0 h-full w-full rtl:-scale-x-100"
      >
        <path
          d="M 19 2 L 159 59 Q 170 63 170 75 V 284 Q 170 300 154 300 H 16 Q 0 300 0 284 V 17 Q 0 -5 19 2 Z"
          fill="var(--brand-primary-hover)"
        />
      </svg>
      <p className="absolute inset-0 flex items-center px-3 text-start font-heading text-sm font-bold leading-snug text-white sm:px-4 sm:text-lg lg:px-6">
        {title}
      </p>
    </div>
  );
}

export default function AchievementsSection({ locale }) {
  const m = achievementMessages[locale] ?? achievementMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const direction = localeMetadata[locale]?.direction ?? "ltr";
  const [state, setState] = useState({
    loading: true,
    items: [],
    error: false,
  });
  const [attempt, setAttempt] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    listPublicAchievements(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted)
          setState({ loading: false, items, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ loading: false, items: [], error: true });
      });
    return () => controller.abort();
  }, [attempt]);
  const slides = state.loading ? [null, null, null] : state.items;
  return (
    <section
      lang={locale}
      dir={direction}
      aria-labelledby="home-achievements-title"
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <SectionHeader
          id="home-achievements-title"
          title={m.title}
          moreLabel={common.more}
          to={localizedPath(locale, "achievements")}
        />
        {state.error ? (
          <div role="alert" className="mt-7">
            <p>{m.failed}</p>
            <Button
              className="mt-3"
              onClick={() => {
                setState((current) => ({
                  ...current,
                  loading: true,
                  error: false,
                }));
                setAttempt((value) => value + 1);
              }}
            >
              {common.retry}
            </Button>
          </div>
        ) : !state.loading && !state.items.length ? (
          <SectionEmptyState>{m.empty}</SectionEmptyState>
        ) : (
          <div className="mt-7 grid grid-cols-[minmax(5.5rem,0.5fr)_minmax(0,1fr)] items-end gap-3 sm:grid-cols-[minmax(7rem,0.36fr)_minmax(0,1fr)] lg:grid-cols-[minmax(9rem,12rem)_minmax(0,1fr)] xl:grid-cols-[minmax(9rem,13rem)_minmax(0,1fr)]">
            <JourneyPanel title={m.journey} />
            <div className="min-w-0">
              <Swiper
                key={`${locale}-${state.loading ? "loading" : state.items.map((item) => item.id).join("-")}`}
                dir={direction}
                tabIndex={0}
                modules={[A11y, Autoplay, Keyboard]}
                a11y={{ containerMessage: m.title }}
                keyboard={{ enabled: true, onlyInViewport: true }}
                autoplay={
                  !state.loading && !reducedMotion && state.items.length > 1
                    ? {
                        delay: 3000,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true,
                      }
                    : false
                }
                loop={!state.loading && state.items.length > 3}
                rewind={
                  !state.loading &&
                  state.items.length > 1 &&
                  state.items.length <= 3
                }
                slidesPerView={1}
                spaceBetween={4}
                breakpoints={{
                  768: { slidesPerView: 2, spaceBetween: 8 },
                  1024: { slidesPerView: 3, spaceBetween: 12 },
                }}
                watchOverflow
                className="!px-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary"
                aria-busy={state.loading}
              >
                {slides.map((item, index) => (
                  <SwiperSlide key={item?.id ?? index} className="!h-auto">
                    <AchievementCard item={item} locale={locale} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
