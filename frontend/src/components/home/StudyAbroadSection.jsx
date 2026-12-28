import { useEffect, useMemo, useState } from "react";
import { listPublicCountries } from "../../content/studyCountriesApi";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import { getCountries } from "../../lib/countries";
import SectionHeader from "../ui/SectionHeader";
import Skeleton from "../ui/Skeleton";

const positions = ["md:col-start-1 md:row-span-2", "md:col-span-2 md:col-start-2 md:row-start-1", "md:col-span-2 md:col-start-2 md:row-start-2", "md:col-start-4 md:row-span-2 md:row-start-1", "md:col-start-5 md:row-span-2 md:row-start-1"];
export default function StudyAbroadSection({ locale }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const [state, setState] = useState({ loading: true, error: false, items: [] });
  const countries = useMemo(() => new Map(getCountries(locale).map((item) => [item.code, item.name])), [locale]);
  useEffect(() => {
    const controller = new AbortController();
    listPublicCountries(controller.signal).then((items) => setState({ loading: false, error: false, items })).catch(() => { if (!controller.signal.aborted) setState({ loading: false, error: true, items: [] }); });
    return () => controller.abort();
  }, []);
  return <section lang={locale} aria-labelledby="study-abroad-section-title" className="bg-white px-5 pb-16 pt-4 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24">
    <SectionHeader id="study-abroad-section-title" title={m.title} moreLabel={m.more} to={localizedPath(locale, "study-abroad")} />
    {state.error ? <p role="status" className="mt-6 text-center text-sm text-muted">{m.publicError}</p> : !state.loading && !state.items.length ? <p role="status" className="mt-7 rounded-lg bg-brand-primary/[0.04] px-5 py-12 text-center text-sm font-medium text-muted sm:py-16">{m.empty}</p> : <div aria-busy={state.loading} className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[minmax(0,1fr)] md:grid-cols-[1fr_1fr_1fr_1fr_1fr] md:grid-rows-2 md:gap-4 lg:h-[400px] xl:h-[450px]">
      {(state.loading ? [null, null, null, null, null] : state.items).map((item, index) => <div key={item?.id ?? index} className={`relative min-h-52 overflow-hidden rounded-2xl md:min-h-44 ${positions[index]}`}>
        {item ? <><img src={item.image} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out hover:scale-105 motion-reduce:transition-none" /><span className="pointer-events-none absolute end-3 top-3 flex max-w-[90%] items-center gap-2 rounded-lg bg-white/90 px-2.5 py-2 text-sm font-bold text-ink"><span className="min-w-0"><span className="block truncate">{item.translations?.[locale]?.title || m.missing}</span>{countries.get(item.country_code) && countries.get(item.country_code) !== item.translations?.[locale]?.title && <span className="block truncate text-xs font-medium text-muted">{countries.get(item.country_code)}</span>}</span><span aria-hidden="true" className={`fi fi-${item.country_code.toLowerCase()} shrink-0 rounded-sm`} /></span></> : <Skeleton className="absolute inset-0 size-full" />}
      </div>)}
    </div>}
  </section>;
}
