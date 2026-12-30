import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../../config/site";
import { getHomeHero } from "../../content/homeHeroApi";
import { heroMessages } from "../../content/homeHeroMessages";
import { localizedPath } from "../../lib/localizedPath";
import Skeleton from "../ui/Skeleton";
import Button from "../ui/Button";

const copy = {
  en: {
    consult: "Free Consulting",
    more: "Learn More",
    visas: "Successful Visas",
  },
  fa: { consult: "مشاوره رایگان", more: "بیشتر بدانید", visas: "ویزای موفق" },
  ps: { consult: "وړیا مشوره", more: "نور معلومات", visas: "بریالۍ ویزې" },
  tr: {
    consult: "Ücretsiz Danışmanlık",
    more: "Daha Fazla",
    visas: "Başarılı Vize",
  },
  de: {
    consult: "Kostenlose Beratung",
    more: "Mehr erfahren",
    visas: "Erfolgreiche Visa",
  },
};

function HeroLoading({ label }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-20"
    >
      <span className="sr-only">{label}</span>
      <div className="min-w-0">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="mt-4 h-10 w-11/12 sm:h-12 xl:h-14" />
        <div className="mt-6 space-y-2">
          <Skeleton className="h-6 w-full max-w-2xl" />
          <Skeleton className="h-6 w-4/5" />
        </div>
        <div className="mt-7 flex gap-3">
          <Skeleton className="h-9 w-36 md:h-10" />
          <Skeleton className="h-9 w-32 md:h-10" />
        </div>
        <Skeleton className="mt-14 h-11 w-52 sm:mt-20 sm:h-14" />
      </div>
      <div className="mx-auto w-full max-w-[440px] pb-10 lg:ms-auto lg:me-0 xl:max-w-[540px]">
        <Skeleton className="aspect-[440/320] w-full rounded-2xl md:aspect-[440/482] xl:aspect-[540/500]" />
      </div>
    </div>
  );
}

function HeroVisual({ images }) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState([]);
  const usable = useMemo(
    () => images.filter((image) => !failed.includes(image)),
    [images, failed],
  );
  const slides = usable.length ? usable : [assetUrl("media/hero-image.webp")];
  const cards = [
    ...slides,
    ...Array(Math.max(0, 3 - slides.length)).fill(null),
  ];

  useEffect(() => {
    if (
      slides.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return undefined;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      3000,
    );
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="relative mx-auto w-full max-w-[440px] pb-10 lg:ms-auto lg:me-0 xl:max-w-[540px]">
      <img
        src={assetUrl("media/cloud.webp")}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute end-0 -top-12 z-0 w-36 max-w-none object-contain sm:w-44 md:-end-24 md:top-[19%] md:w-52 md:end-0 lg:w-64 xl:w-72 md:-start-32 xl:-start-52 rtl:scale-x-[-1]"
      />
      <img
        src={assetUrl("media/countries-balloon.png")}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute end-0 -top-12 z-20 w-24 max-w-none sm:w-28 md:top-[23%] md:end-0 md:-start-24 xl:w-32 rtl:scale-x-[-1]"
      />
      <div className="relative z-10 aspect-[440/320] md:aspect-[440/482] xl:aspect-[540/500]">
        {cards.map((image, index) => {
          const position =
            (index - (active % slides.length) + cards.length) % cards.length;
          const cardStyles = [
            "inset-x-0 z-30 translate-y-0 bg-brand-primary/10",
            "inset-x-[5%] z-20 translate-y-5 bg-brand-primary/45",
            "inset-x-[10%] z-10 translate-y-10 bg-brand-primary/20",
          ];
          return (
            <div
              key={`${index}-${image ?? "placeholder"}`}
              aria-hidden="true"
              className={`absolute inset-y-0 overflow-hidden rounded-2xl transition-[inset,translate,background-color] duration-700 ease-in-out motion-reduce:transition-none ${cardStyles[position]}`}
            >
              {image && (
                <img
                  src={image}
                  alt=""
                  fetchPriority={index === 0 ? "high" : "auto"}
                  onError={() =>
                    setFailed((previous) =>
                      previous.includes(image)
                        ? previous
                        : [...previous, image],
                    )
                  }
                  className={`size-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${position === 0 ? "opacity-100" : "opacity-0"}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Hero({ locale }) {
  const m = heroMessages[locale] ?? heroMessages.en;
  const labels = copy[locale] ?? copy.en;
  const [initialHero] = useState(() => window.__INITIAL_DATA__?.hero ?? null);
  const [state, setState] = useState(() => initialHero ? { status: "ready", data: initialHero } : { status: "loading", data: null });
  const load = useCallback(() => {
    setState({ status: "loading", data: null });
    getHomeHero()
      .then((data) => setState({ status: "ready", data }))
      .catch(() => setState({ status: "error", data: null }));
  }, []);
  useEffect(() => {
    if (initialHero) {
      delete window.__INITIAL_DATA__.hero;
      return undefined;
    }
    let active = true;
    getHomeHero()
      .then((data) => {
        if (active) setState({ status: "ready", data });
      })
      .catch(() => {
        if (active) setState({ status: "error", data: null });
      });
    return () => {
      active = false;
    };
  }, [initialHero]);

  const content = state.data?.translations?.[locale];
  const complete =
    content &&
    [content.subtitle, content.title, content.description].every(
      (value) => typeof value === "string" && value.trim(),
    );
  const slides = useMemo(() => {
    const images = state.data?.images ?? [];
    return [
      images[0] || assetUrl("media/hero-image.webp"),
      ...images.slice(1).filter(Boolean),
    ];
  }, [state.data]);

  return (
    <section
      lang={locale}
      aria-labelledby={complete ? "hero-title" : undefined}
      aria-busy={state.status === "loading"}
      className={`${state.status === "ready" ? "hero-intro " : ""}relative isolate overflow-hidden px-5 pb-12 pt-32 sm:px-8 sm:pb-10 lg:px-12 lg:pb-12 lg:pt-36`}
    >
      {state.status === "loading" ? (
        <HeroLoading label={m.loading} />
      ) : state.status === "error" ? (
        <div role="alert" className="py-20 text-center">
          <p>{m.publicError}</p>
          <Button variant="outline" onClick={load} className="mt-4">
            {m.retry}
          </Button>
        </div>
      ) : (
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-20">
          <div className="relative z-10 min-w-0">
            {complete ? (
              <>
                <p className="text-sm font-semibold text-gray-10 sm:text-base">
                  {content.subtitle}
                </p>
                <h1
                  id="hero-title"
                  className="mt-4 font-heading text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-[#161616] sm:text-5xl xl:text-[3.4rem]"
                >
                  {content.title}
                </h1>
                <p className="mt-6 max-w-xl text-base leading-7 text-[#353535] sm:text-lg sm:leading-8 lg:text-base">
                  {content.description}
                </p>
              </>
            ) : (
              <p role="status" className="text-muted">
                {m.missingTranslation}
              </p>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                as={Link}
                to={localizedPath(locale, "contact-us")}
                size="sm"
                className="gap-2 px-5 md:min-h-10 md:text-sm"
                endIcon={<Phone aria-hidden="true" className="size-4" />}
              >
                {labels.consult}
              </Button>
              <Button
                as={Link}
                to={localizedPath(locale, "study-abroad")}
                variant="outline"
                size="sm"
                className="gap-2 border-brand-primary text-brand-primary md:min-h-10 md:text-sm"
                endIcon={
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 rtl:rotate-180"
                  />
                }
              >
                {labels.more}
              </Button>
            </div>
            <div className="relative mt-14 flex items-center gap-4 sm:mt-20">
              <img
                src={assetUrl("media/students-images.png")}
                alt=""
                className="h-11 w-auto sm:h-14"
              />
              <div className="relative">
                <p className="font-heading text-lg font-extrabold text-ink">
                  1000+
                </p>
                <p className="text-xs text-muted sm:text-sm">{labels.visas}</p>
                <img
                  src={assetUrl("media/arrow-airplane.png")}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 start-[100%] w-28 max-w-none sm:-top-16 sm:start-[calc(100%+1rem)] lg:-top-24 sm:w-40 lg:w-52 xl:w-64 xl:-top-32 rtl:scale-x-[-1]"
                />
              </div>
            </div>
          </div>
          <HeroVisual images={slides} />
        </div>
      )}
    </section>
  );
}
