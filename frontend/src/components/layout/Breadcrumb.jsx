import { ChevronRight, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../../lib/localizedPath";

const labels = {
  en: "Breadcrumb",
  fa: "مسیر صفحه",
  ps: "د پاڼې لار",
  tr: "Sayfa yolu",
  de: "Brotkrumennavigation",
};

export default function Breadcrumb({ locale, page, detailTitle }) {
  const { t } = useTranslation();
  const homePath = localizedPath(locale);
  const pageTitle = t(`navigation.${page.key}`, { lng: locale });
  const pagePath = localizedPath(locale, page.slug);

  return (
    <section
      lang={locale}
      className="mt-[4.75rem] px-5 sm:px-8 lg:mt-[5.5rem] lg:px-12 xl:px-24"
    >
      <div className="w-full rounded-md bg-brand-primary/[0.08] px-4 py-4 sm:rounded-lg sm:px-6 sm:py-5 lg:px-8">
        <nav aria-label={labels[locale] ?? labels.en}>
          <ol className="flex min-w-0 items-start gap-2 text-sm font-semibold text-neutral-400">
            <li className="shrink-0">
              <Link
                to={homePath}
                aria-label={t("navigation.home", { lng: locale })}
                className="inline-flex items-start transition hover:text-brand-primary"
              >
                <Home className="size-4" aria-hidden="true" />
              </Link>
            </li>
            {detailTitle && (
              <li className="inline-flex shrink-0 items-start gap-2">
                <ChevronRight
                  className="size-4 rtl:rotate-180"
                  aria-hidden="true"
                />
                <Link
                  className="transition hover:text-brand-primary"
                  to={pagePath}
                >
                  {pageTitle}
                </Link>
              </li>
            )}
            <li
              className="inline-flex min-w-0 items-center gap-2"
              aria-current="page"
            >
              <ChevronRight
                className="size-4 shrink-0 rtl:rotate-180"
                aria-hidden="true"
              />
              <span className="truncate text-ink">
                {detailTitle ?? pageTitle}
              </span>
            </li>
          </ol>
        </nav>
      </div>
    </section>
  );
}
