import { useEffect, useState } from "react";
import { CircleHelp, MapPin } from "lucide-react";
import { assetUrl, localeMetadata } from "../../config/site";
import { listProcessSteps } from "../../content/processApi";
import { processMessages } from "../../content/processMessages";
import { serviceIcons } from "../services/serviceIcons";
import Skeleton from "../ui/Skeleton";
import Button from "../ui/Button";
import SectionEmptyState from "../ui/SectionEmptyState";

export default function OurProcess({ locale }) {
  const m = processMessages[locale] ?? processMessages.en;
  const [state, setState] = useState({
    loading: true,
    items: [],
    error: false,
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    listProcessSteps(controller.signal, true)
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
  const cards = state.loading
    ? Array.from({ length: 4 }, () => null)
    : [
        ...state.items,
        {
          id: "arrival",
          icon: "arrival",
          translations: { [locale]: { title: `${m.arrival}!` } },
        },
      ];
  return (
    <section
      lang={locale}
      dir={localeMetadata[locale]?.direction ?? "ltr"}
      aria-labelledby="our-process-title"
      className="!px-0 pb-12 sm:pb-16 lg:pb-20 xl:pb-[var(--section-gap-xl)]"
    >
      <div className="px-5 sm:px-8 lg:px-12 xl:px-24">
        <div className="rounded-2xl bg-surface-about px-5 py-12 sm:px-8 sm:py-16">
          <div className="text-center">
            <h2
              id="our-process-title"
              className="relative inline-block font-heading text-2xl font-bold text-ink sm:text-3xl"
            >
              {m.title}
              <img
                src={assetUrl("media/title-lines.png")}
                alt=""
                className="absolute start-0 top-full mt-1 h-auto w-full opacity-60"
              />
            </h2>
          </div>
          {state.error ? (
            <div className="mt-8 text-center" role="alert">
              <p>{m.publicError}</p>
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
                {{
                  en: "Retry",
                  fa: "تلاش دوباره",
                  ps: "بیا هڅه",
                  tr: "Tekrar dene",
                  de: "Erneut versuchen",
                }[locale] ?? "Retry"}
              </Button>
            </div>
          ) : !state.loading && !state.items.length ? (
            <SectionEmptyState>{m.empty}</SectionEmptyState>
          ) : (
            <ol
              aria-busy={state.loading}
              className="relative mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {cards.map((item, index) => {
                const Icon =
                  item?.icon === "arrival"
                    ? MapPin
                    : (serviceIcons[item?.icon] ?? CircleHelp);
                const content = item?.translations?.[locale];
                return (
                  <li
                    key={item?.id ?? index}
                    className="group relative flex min-h-64 flex-col items-center overflow-hidden rounded-xl bg-white px-6 pb-9 pt-16 text-center shadow-[0_8px_28px_rgba(0,0,0,0.12)]"
                  >
                    {!state.loading && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-1/2 h-1 w-0 -translate-x-1/2 bg-brand-primary transition-[width] duration-300 group-hover:w-full motion-reduce:transition-none"
                      />
                    )}
                    {state.loading ? (
                      <>
                        <Skeleton className="absolute start-5 top-4 size-9 rounded-full" />
                        <Skeleton className="size-16 rounded-full" />
                        <Skeleton className="mt-5 h-5 w-40 max-w-full" />
                        <Skeleton className="mt-4 h-12 w-full" />
                      </>
                    ) : (
                      <>
                        <span className="absolute start-5 top-4 grid size-9 place-items-center rounded-full bg-neutral-100 font-bold text-ink">
                          {new Intl.NumberFormat(locale).format(index + 1)}
                        </span>
                        <span className="grid size-16 place-items-center rounded-full bg-brand-primary/10 text-brand-primary transition-colors duration-300 group-hover:bg-brand-primary group-hover:text-white motion-reduce:transition-none">
                          <Icon aria-hidden="true" className="size-8" />
                        </span>
                        <h3 className="mt-5 font-heading text-lg font-bold text-ink">
                          {content?.title}
                        </h3>
                        {content?.description && (
                          <p className="mt-3 text-sm leading-6 text-ink/80">
                            {content.description}
                          </p>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
