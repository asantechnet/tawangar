import { Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { localeMetadata } from "../../config/site";
import { localizedPath } from "../../lib/localizedPath";
import useSectionSettings from "../../content/useSectionSettings";
import { homeBannerContent } from "../../content/homeBannerContent";
import Button from "../ui/Button";
import Skeleton from "../ui/Skeleton";

export default function CommunityBanner({
  locale,
  banner = homeBannerContent,
}) {
  const { t } = useTranslation();
  const { status, data } = useSectionSettings("banner");
  const content = {
    ...(banner.content[locale] ?? banner.content.en),
    ...(data?.translations?.[locale] ?? {}),
  };
  const direction = localeMetadata[locale]?.direction ?? "ltr";

  if (status === "loading")
    return (
      <section
        aria-busy="true"
        aria-label={
          {
            en: "Loading",
            fa: "در حال بارگذاری",
            ps: "پورته کېږي",
            tr: "Yükleniyor",
            de: "Wird geladen",
          }[locale] ?? "Loading"
        }
        className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
      >
        <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
          <Skeleton className="mx-auto h-56 w-full rounded-2xl" />
        </div>
      </section>
    );
  if (!content.title || !content.description) return null;

  return (
    <section
      aria-labelledby={`banner-${banner.id}-title`}
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
      dir={direction}
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <div
          className={`grid overflow-hidden rounded-2xl bg-brand-primary/[0.08] ${data?.image ? "lg:min-h-64 lg:grid-cols-[0.72fr_1fr]" : ""}`}
        >
          {data?.image && (
            <div className="flex h-52 items-end justify-center overflow-hidden px-4 pt-4 sm:h-64 sm:px-8 md:h-72 lg:h-auto lg:min-h-64 lg:px-10">
              <img
                src={data.image}
                alt=""
                className={`h-full max-w-full object-contain object-bottom ${direction === "rtl" ? "-scale-x-100" : ""}`}
                loading="lazy"
              />
            </div>
          )}
          <div className="flex items-center px-6 py-7 sm:px-10 sm:py-9 lg:px-12">
            <div className="max-w-2xl">
              <h2
                id={`banner-${banner.id}-title`}
                className="font-heading text-2xl font-extrabold leading-[1.25] tracking-tight text-ink sm:text-[1.75rem] lg:text-[2.125rem] xl:text-4xl"
              >
                {content.title}
              </h2>
              <p className="mt-4 text-sm leading-6 text-ink/80 sm:text-base sm:leading-7">
                {content.description}
              </p>
              <Button
                as={Link}
                to={localizedPath(locale, "contact-us")}
                className="mt-6 rounded-md"
                endIcon={<Phone className="size-4" />}
              >
                {t("contact.title", { lng: locale })}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
