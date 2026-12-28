import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Skeleton from "../ui/Skeleton";
import CircleCountryFlag from "../ui/CircleCountryFlag";
import useAboutContent from "../../content/useAboutContent";
import { listPublicCountries } from "../../content/studyCountriesApi";
import { homeAboutDefaults } from "../../content/homeAboutDefaults";
import { localizedPath } from "../../lib/localizedPath";
import Button from "../ui/Button";

function CountryFlags({ locale, loading = false }) {
  const [state, setState] = useState({ loading: true, items: [] });
  useEffect(() => {
    const controller = new AbortController();
    listPublicCountries(controller.signal, false, 3)
      .then((items) => setState({ loading: false, items }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ loading: false, items: [] });
      });
    return () => controller.abort();
  }, []);
  if (state.loading || loading)
    return (
      <div className="flex shrink-0" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <Skeleton
            key={item}
            className="size-7 rounded-full border-2 border-surface-about not-first:-ms-2 sm:size-9"
          />
        ))}
      </div>
    );
  if (!state.items.length) return null;
  return (
    <div
      role="img"
      className="flex shrink-0"
      aria-label={state.items
        .map((item) => item.translations?.[locale]?.title)
        .filter(Boolean)
        .join(", ")}
    >
      {state.items.map((item) => (
        <span
          key={item.id}
          className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-surface-about bg-white not-first:-ms-2 sm:size-9"
        >
          <CircleCountryFlag code={item.country_code} className="size-full" />
        </span>
      ))}
    </div>
  );
}

export default function AboutSection({ locale }) {
  const { t } = useTranslation();
  const { status, data } = useAboutContent();
  const saved = data?.translations?.[locale]?.home;
  const content = {
    ...(homeAboutDefaults[locale] ?? homeAboutDefaults.en),
    ...saved,
  };
  const image = data?.images?.home;
  return (
    <section
      id="about"
      lang={locale}
      aria-labelledby="about-title"
      aria-busy={status === "loading"}
      className="bg-white !px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <div className="grid overflow-hidden rounded-md bg-surface-about sm:rounded-[1.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="relative order-2 h-60 overflow-hidden bg-brand-primary/10 sm:h-72 lg:order-1 lg:h-auto lg:min-h-[29rem]">
            {status === "loading" ? (
              <Skeleton className="absolute inset-0 size-full rounded-none" />
            ) : image ? (
              <img
                src={image}
                alt={t("aboutSection.imageAlt")}
                className="absolute inset-0 size-full object-cover rtl:scale-x-[-1]"
              />
            ) : (
              <div
                className="absolute inset-0 bg-brand-primary/10"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="order-1 flex flex-col justify-center px-7 py-12 sm:px-12 sm:py-16 lg:order-2 lg:px-16">
            <div className="flex items-center gap-4">
              <CountryFlags locale={locale} loading={status === "loading"} />
              <p className="font-heading text-sm font-semibold text-ink sm:text-lg">
                {status === "loading" ? (
                  <Skeleton className="h-5 w-44" />
                ) : (
                  content.subtitle
                )}
              </p>
            </div>
            <h2
              id="about-title"
              className="mt-2 font-heading text-2xl font-bold leading-tight tracking-tight text-ink sm:text-4xl"
            >
              {status === "loading" ? (
                <Skeleton className="h-7 w-3/4 sm:h-10" />
              ) : (
                content.title
              )}
            </h2>
            <div className="mt-7 text-justify text-base leading-7 text-gray-10 sm:text-lg sm:leading-8">
              {status === "loading" ? (
                <div className="space-y-3" aria-hidden="true">
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-4/5" />
                </div>
              ) : (
                <p className="whitespace-pre-line">{content.paragraph}</p>
              )}
            </div>
            <div className="mt-8">
              {status === "loading" ? (
                <Skeleton className="h-12 w-32" />
              ) : (
                <Button
                  as={Link}
                  to={localizedPath(locale, "about-us")}
                  size="lg"
                  endIcon={<ArrowUpRight className="size-4 rtl:rotate-270" />}
                >
                  {t("navigation.about")}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
