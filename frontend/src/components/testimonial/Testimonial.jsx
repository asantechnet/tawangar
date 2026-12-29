import { useEffect, useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { A11y, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { assetUrl, localeMetadata } from "../../config/site";
import { listPublicTestimonials } from "../../content/testimonialsApi";
import {
  testimonialMessages,
  testimonialText,
} from "../../content/testimonialMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import Button from "../ui/Button";
import SectionEmptyState from "../ui/SectionEmptyState";
import Skeleton from "../ui/Skeleton";

function StoryCard({ item, locale, clipId }) {
  const name = testimonialText(item?.translations, locale, "name");
  const description = testimonialText(
    item?.translations,
    locale,
    "description",
  );
  const date = item?.created_at ? new Date(item.created_at) : null;
  const formattedDate =
    date && !Number.isNaN(date.getTime())
      ? new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: "long",
        }).format(date)
      : "";
  return (
    <article className="group h-full px-2 py-3 [filter:drop-shadow(0_4px_9px_rgba(0,0,0,0.08))]">
      <div
        style={{ clipPath: `url(#${clipId})` }}
        className="relative flex min-h-60 h-full flex-col items-center bg-white px-6 py-6 text-center sm:min-h-64 sm:px-8 sm:py-8"
      >
        {item && (
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 h-1 w-0 -translate-x-1/2 bg-brand-primary transition-[width] duration-500 ease-out group-hover:w-3/5 motion-reduce:transition-none"
          />
        )}
        {!item ? (
          <>
            <Skeleton className="size-14 rounded-full" />
            <Skeleton className="mt-6 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-2 h-4 w-3/4" />
            <Skeleton className="mt-auto h-3 w-32" />
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="font-serif text-4xl leading-none text-brand-primary"
              >
                “
              </span>
              <div className="size-14 overflow-hidden rounded-full border-2 border-brand-primary bg-surface-muted">
                {item.image && (
                  <img
                    className="size-full object-cover"
                    src={item.image}
                    alt=""
                    loading="lazy"
                  />
                )}
              </div>
              <span
                aria-hidden="true"
                className="font-serif text-4xl leading-none text-brand-primary"
              >
                ”
              </span>
            </div>
            <p
              dir="auto"
              className="mt-5 line-clamp-3 text-sm leading-6 text-ink sm:text-base"
            >
              {description}
            </p>
            <p className="mt-auto pt-6 text-xs text-muted" dir="auto">
              {name}
              {formattedDate && (
                <>
                  {" "}
                  <span aria-hidden="true">|</span>{" "}
                  <time dateTime={item.created_at}>{formattedDate}</time>
                </>
              )}
            </p>
          </>
        )}
      </div>
    </article>
  );
}

export default function Testimonial({ locale }) {
  const m = testimonialMessages[locale] ?? testimonialMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = localeMetadata[locale]?.direction ?? "ltr";
  const clipId = `testimonial-card-${useId().replace(/:/g, "")}`;
  const [state, setState] = useState({
    loading: true,
    items: [],
    error: false,
  });
  const [attempt, setAttempt] = useState(0);
  const [swiper, setSwiper] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    listPublicTestimonials(controller.signal)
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
      dir={dir}
      aria-labelledby="testimonial-title"
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <div className="rounded-2xl bg-surface-about px-5 py-12 sm:px-8 sm:py-16">
          <div className="text-center">
            <h2
              id="testimonial-title"
              className="relative inline-block font-heading text-2xl font-bold text-ink sm:text-3xl"
            >
              {m.heading}
              <img
                src={assetUrl("media/title-lines.png")}
                alt=""
                className="absolute start-0 top-full mt-1 h-auto w-full opacity-60"
              />
            </h2>
          </div>
          {state.error ? (
            <div role="alert" className="mt-10 text-center">
              <p>{m.failed}</p>
              <Button
                className="mt-4"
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
            <div className="relative mt-10">
              <svg aria-hidden="true" className="absolute size-0">
                <defs>
                  <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                    <path
                      d={
                        dir === "rtl"
                          ? "M .04 0 H .96 Q 1 0 1 .06 V .94 Q 1 1 .96 1 H .04 Q 0 1 0 .94 V .59 C 0 .54 .06 .52 .06 .43 C .06 .34 0 .32 0 .27 V .06 Q 0 0 .04 0 Z"
                          : "M .04 0 H .96 Q 1 0 1 .06 V .27 C 1 .32 .94 .34 .94 .43 C .94 .52 1 .54 1 .59 V .94 Q 1 1 .96 1 H .04 Q 0 1 0 .94 V .06 Q 0 0 .04 0 Z"
                      }
                    />
                  </clipPath>
                </defs>
              </svg>
              <Swiper
                key={`${locale}-${state.loading ? "loading" : state.items.map((item) => item.id).join("-")}`}
                onSwiper={setSwiper}
                dir={dir}
                modules={[A11y, Keyboard]}
                a11y={{ containerMessage: m.heading }}
                keyboard={{ enabled: true, onlyInViewport: true }}
                loop={!state.loading && state.items.length > 3}
                rewind={
                  !state.loading &&
                  state.items.length > 1 &&
                  state.items.length <= 3
                }
                slidesPerView={1}
                spaceBetween={8}
                breakpoints={{
                  768: { slidesPerView: 2, spaceBetween: 12 },
                  1024: { slidesPerView: 3, spaceBetween: 16 },
                }}
                watchOverflow
                className="!px-1"
                aria-busy={state.loading}
              >
                {slides.map((item, index) => (
                  <SwiperSlide
                    key={item?.id ?? index}
                    className="!h-auto lg:odd:pb-6 lg:even:pt-6"
                  >
                    <StoryCard item={item} locale={locale} clipId={clipId} />
                  </SwiperSlide>
                ))}
              </Swiper>
              {!state.loading && state.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => swiper?.slidePrev()}
                    aria-label={m.previous}
                    className="absolute start-0 top-1/2 z-10 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded bg-brand-primary text-white transition-colors hover:bg-[var(--brand-primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary rtl:translate-x-1/2"
                  >
                    <ChevronLeft
                      aria-hidden="true"
                      className="size-5 rtl:rotate-180"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => swiper?.slideNext()}
                    aria-label={m.next}
                    className="absolute end-0 top-1/2 z-10 grid size-9 translate-x-1/2 -translate-y-1/2 place-items-center rounded bg-brand-primary text-white transition-colors hover:bg-[var(--brand-primary-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary rtl:-translate-x-1/2"
                  >
                    <ChevronRight
                      aria-hidden="true"
                      className="size-5 rtl:rotate-180"
                    />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
