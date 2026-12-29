import { useEffect, useRef, useState } from "react";
import { ArrowRight, Binoculars, Handshake, Route } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { aboutSettingsMessages } from "../content/aboutSettingsMessages";
import {
  countryCounterKeys,
  countryDetailsMessages,
} from "../content/countryDetailsMessages";
import { aboutIntroDefaults } from "../content/aboutIntroDefaults";
import useAboutContent from "../content/useAboutContent";
import { localizedPath } from "../lib/localizedPath";
import Button from "../components/ui/Button";
import Skeleton from "../components/ui/Skeleton";
import TeamSection from "../components/home/TeamSection";

function Statistic({ value, label, locale, floating = false }) {
  const target = Number(value);
  const [display, setDisplay] = useState(0);
  const element = useRef(null);
  useEffect(() => {
    const node = element.current;
    if (!node) return undefined;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setDisplay(target);
          return;
        }
        let start;
        const tick = (time) => {
          start ??= time;
          const progress = Math.min((time - start) / 1400, 1);
          setDisplay(Math.round(target * (1 - (1 - progress) ** 3)));
          if (progress < 1) frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [target]);
  return (
    <div
      ref={element}
      className={
        floating
          ? "rounded-lg bg-white px-5 py-4 shadow-[0_1rem_2.5rem_rgba(0,0,0,0.12)]"
          : "min-w-0"
      }
    >
      {floating && (
        <Handshake
          aria-hidden="true"
          className="mb-3 size-6 text-brand-primary"
          strokeWidth={1.8}
        />
      )}
      <p
        aria-label={`${new Intl.NumberFormat(locale).format(target)}+`}
        className="font-heading text-2xl font-extrabold leading-none text-brand-primary sm:text-3xl xl:text-4xl"
      >
        <bdi aria-hidden="true">
          {new Intl.NumberFormat(locale).format(display)}+
        </bdi>
      </p>
      <p className="mt-2 text-sm font-bold leading-5 text-muted sm:text-base">
        {label}
      </p>
    </div>
  );
}

function PurposeColumn({
  id,
  content,
  image,
  icon: Icon,
  imageFirst,
  loading,
}) {
  const picture = (
    <div className={`order-2 h-48 overflow-hidden rounded-md bg-brand-primary/5 sm:h-56 sm:rounded-lg ${imageFirst ? "md:order-1" : ""}`}>
      {loading ? (
        <Skeleton className="size-full" />
      ) : (
        image && (
          <img
            src={image}
            alt=""
            className="size-full object-cover"
            loading="lazy"
          />
        )
      )}
    </div>
  );
  const text = (
    <div className={`order-1 flex flex-1 flex-col items-center justify-center rounded-md bg-white px-6 py-10 text-center shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:rounded-lg sm:px-10 sm:py-12 ${imageFirst ? "md:order-2" : ""}`}>
      {loading ? (
        <>
          <Skeleton className="size-16" />
          <Skeleton className="mt-6 h-8 w-40 max-w-full" />
          <div className="mt-5 w-full space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="mx-auto h-5 w-4/5" />
          </div>
        </>
      ) : (
        <>
          <Icon
            aria-hidden="true"
            strokeWidth={1.8}
            className="size-14 text-brand-primary sm:size-16"
          />
          <h2 className="mt-6 font-heading text-2xl font-bold text-ink sm:text-3xl">
            {content?.title}
          </h2>
          <p className="mt-4 whitespace-pre-line text-base leading-8 text-gray-10 sm:text-lg">
            {content?.paragraph}
          </p>
        </>
      )}
    </div>
  );
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-5">
      {text}
      {picture}
    </section>
  );
}

export default function AboutPage({ locale }) {
  const { t } = useTranslation();
  const m = aboutSettingsMessages[locale] ?? aboutSettingsMessages.en;
  const labels = countryDetailsMessages[locale] ?? countryDetailsMessages.en;
  const { status, data } = useAboutContent();
  const { hash, key } = useLocation();
  useEffect(() => {
    if (
      (["#our-mission", "#our-vision", "#team"].includes(hash)) &&
      status !== "loading"
    )
      document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key, status, locale]);
  const loading = status === "loading";
  const saved = data?.translations?.[locale];
  const fallback = aboutIntroDefaults[locale] ?? aboutIntroDefaults.en;
  const intro = {
    title: saved?.intro?.title || fallback.title,
    paragraph: saved?.intro?.paragraph || fallback.paragraph,
  };
  const available = [countryCounterKeys[1], countryCounterKeys[0], ...countryCounterKeys.slice(2)].filter(
    (counter) =>
      data?.counters?.[counter] !== null &&
      data?.counters?.[counter] !== undefined,
  );
  const fourth = countryCounterKeys[3];
  const action =
    {
      en: "Our Services",
      fa: "خدمات ما",
      ps: "زموږ خدمتونه",
      tr: "Hizmetlerimiz",
      de: "Unsere Leistungen",
    }[locale] ?? "Our Services";
  return (
    <main
      lang={locale}
      className="pb-10 pt-6 sm:pb-14 sm:pt-8 lg:pb-16 lg:pt-10"
    >
      {status === "error" && (
        <p role="alert" className="mb-4 px-5 text-sm text-muted sm:px-8 lg:px-12">
          {m.loadFailed}
        </p>
      )}
      <section
        aria-labelledby="about-page-title"
        aria-busy={loading}
        className="grid items-center gap-6 px-5 sm:px-8 md:gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:px-12 xl:gap-24"
      >
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand-primary sm:text-base">
            {t("navigation.about")}
          </p>
          <h1
            id="about-page-title"
            className="mt-3 font-heading text-3xl font-bold leading-tight text-ink sm:mt-5 sm:text-4xl xl:text-5xl"
          >
            {loading ? <Skeleton className="h-10 w-3/4" /> : intro.title}
          </h1>
          <div className="mt-4 text-justify text-base leading-8 text-muted sm:mt-6 sm:text-lg">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-4/5" />
              </div>
            ) : (
              <p className="whitespace-pre-line">{intro.paragraph}</p>
            )}
          </div>
          <Button
            as={Link}
            to={localizedPath(locale, "services")}
            variant="unstyled"
            size="none"
            className="mt-4 inline-flex items-center gap-2 font-bold text-brand-primary hover:text-[var(--brand-primary-hover)] focus-visible:outline focus-visible:outline-2"
            endIcon={<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />}
          >
            {action}
          </Button>
          {loading ? (
            <div className="mt-8 grid grid-cols-2 gap-4 border-t-2 border-border pt-6 md:grid-cols-4 lg:grid-cols-3">
              {[0, 1, 2, 3].map((item) => (
                <Skeleton
                  key={item}
                  className={`h-20 ${item === 3 ? "lg:hidden" : ""}`}
                />
              ))}
            </div>
          ) : (
            available.length > 0 && (
              <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 border-t-2 border-border pt-6 md:grid-cols-4 lg:grid-cols-3">
                {available.map((counter) => (
                  <div
                    key={counter}
                    className={counter === fourth ? "lg:hidden" : ""}
                  >
                    <Statistic
                      value={data.counters[counter]}
                      label={labels[counter]}
                      locale={locale}
                    />
                  </div>
                ))}
              </div>
            )
          )}
        </div>
        <div className="relative w-full pt-4 md:pt-8 lg:pt-10">
          {loading ? (
            <Skeleton className="h-64 w-full rounded-md sm:h-72 md:h-80 lg:h-[400px] xl:h-[460px]" />
          ) : (
            <div className="h-64 overflow-hidden rounded-md bg-brand-primary/5 sm:h-72 md:h-80 lg:h-[400px] xl:h-[460px]">
              {data?.images?.intro && (
                <img
                  src={data.images.intro}
                  alt=""
                  className="size-full object-cover"
                />
              )}
            </div>
          )}
          {!loading && available.includes(fourth) && (
            <div className="absolute end-3 top-3 z-10 hidden lg:block">
              <Statistic
                floating
                value={data.counters[fourth]}
                label={labels[fourth]}
                locale={locale}
              />
            </div>
          )}
        </div>
      </section>
      <div
        aria-busy={loading}
        className="mt-12 px-5 sm:mt-16 sm:px-8 lg:mt-20 lg:px-12 xl:mt-[var(--section-gap-xl)] xl:px-24"
      >
        <div className="grid items-stretch gap-5 md:grid-cols-2">
          <PurposeColumn
            id="our-mission"
            content={saved?.overview}
            image={data?.images?.overview}
            icon={Route}
            imageFirst
            loading={loading}
          />
          <PurposeColumn
            id="our-vision"
            content={saved?.approach}
            image={data?.images?.approach}
            icon={Binoculars}
            loading={loading}
          />
        </div>
        {!loading && !saved && (
          <p role="status" className="mt-5 text-center text-sm text-muted">
            {m.missing}
          </p>
        )}
      </div>
      <TeamSection locale={locale} />
    </main>
  );
}
