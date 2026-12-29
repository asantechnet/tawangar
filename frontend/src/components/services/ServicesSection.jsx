import { useTranslation } from "react-i18next";
import useServices from "../../content/useServices";
import { localizedPath } from "../../lib/localizedPath";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import SectionHeader from "../ui/SectionHeader";
import SectionEmptyState from "../ui/SectionEmptyState";
import ServiceCard from "./ServiceCard";
import { ServiceState } from "./ServiceStates";
import { serviceStateMessages } from "./serviceStateMessages";

export default function ServicesSection({ locale, home = false }) {
  const { t } = useTranslation();
  const { data, loading, error, retry } = useServices(locale);
  const messages = serviceStateMessages[locale] ?? serviceStateMessages.en;
  const more = (studyCountryMessages[locale] ?? studyCountryMessages.en).more;
  const services = home ? data.slice(0, 6) : data;
  return (
    <section
      lang={locale}
      aria-labelledby={home ? "services-overview-title" : undefined}
      className={`!px-0 ${home ? "pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]" : "pb-10 sm:pb-14 lg:pb-16"}`}
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        {home && (
          <SectionHeader
            id="services-overview-title"
            title={t("navigation.services")}
            moreLabel={more}
            to={localizedPath(locale, "services")}
          />
        )}
        {error ? (
          <div className="mt-7">
            <ServiceState error={error} retry={retry} messages={messages} />
          </div>
        ) : !loading && !services.length ? (
          <SectionEmptyState>{messages.empty}</SectionEmptyState>
        ) : (
          <div
            role={loading ? "status" : undefined}
            aria-label={loading ? messages.loading : undefined}
            aria-busy={loading}
            className={`${home ? "mt-7" : "pt-8 lg:pt-12"} grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3`}
          >
            {loading
              ? Array.from({ length: 6 }, (_, index) => (
                  <ServiceCard key={index} locale={locale} />
                ))
              : services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    locale={locale}
                    missing={messages.missing}
                  />
                ))}
          </div>
        )}
      </div>
    </section>
  );
}
