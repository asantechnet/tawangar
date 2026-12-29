import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { blogRepository } from "../../content/blogRepository";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import MediaCard from "../blog/MediaCard";
import { blogPublicMessages } from "../blog/blogPublicMessages";
import Button from "../ui/Button";
import SectionEmptyState from "../ui/SectionEmptyState";
import SectionHeader from "../ui/SectionHeader";

export default function MediaSection({ locale }) {
  const { t } = useTranslation();
  const m = blogPublicMessages[locale] ?? blogPublicMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const [state, setState] = useState({
    loading: true,
    items: [],
    error: false,
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    blogRepository
      .list(locale, { perPage: 4 })
      .then(({ items }) => {
        if (active) setState({ loading: false, items, error: false });
      })
      .catch(() => {
        if (active) setState({ loading: false, items: [], error: true });
      });
    return () => {
      active = false;
    };
  }, [locale, attempt]);
  const cards = state.loading ? [null, null, null, null] : state.items;
  return (
    <section
      lang={locale}
      aria-labelledby="home-media-title"
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <SectionHeader
          id="home-media-title"
          title={t("navigation.blog")}
          moreLabel={common.more}
          to={localizedPath(locale, "blog")}
        />
        {state.error ? (
          <div role="alert" className="mt-7 text-center">
            <p>{m.error}</p>
            <Button
              className="mt-4"
              onClick={() => {
                setState((current) => ({ ...current, loading: true }));
                setAttempt((value) => value + 1);
              }}
            >
              {m.retry}
            </Button>
          </div>
        ) : !state.loading && !cards.length ? (
          <SectionEmptyState>{m.empty}</SectionEmptyState>
        ) : (
          <div
            aria-busy={state.loading}
            aria-label={state.loading ? m.loading : undefined}
            className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:auto-rows-[13rem] lg:grid-cols-4"
          >
            {cards.map((item, index) => (
              <MediaCard
                key={item?.id ?? index}
                blog={item}
                locale={locale}
                className={`h-60 lg:h-full ${index === 0 ? "lg:col-span-2 lg:row-span-2" : index === 3 ? "lg:col-span-2" : ""}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
