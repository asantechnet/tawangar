import { countryCounterKeys, countryDetailsMessages } from "../../content/countryDetailsMessages";

export default function CountryCounters({ item, locale }) {
  const m = countryDetailsMessages[locale] ?? countryDetailsMessages.en;
  const counters = countryCounterKeys.filter((key) => item[key] !== null && item[key] !== undefined);
  if (!counters.length) return null;
  const format = new Intl.NumberFormat(locale);
  return <section aria-label={m.counters} className="mt-8 grid grid-cols-2 gap-3 border-t border-black/[0.06] pt-6 sm:grid-cols-4">{counters.map((key) => <div key={key} className="rounded-md bg-brand-primary/[0.05] p-3 text-center"><p className="font-heading text-xl font-bold text-brand-primary sm:text-2xl"><bdi>{format.format(item[key])}+</bdi></p><p className="mt-1 text-xs font-medium leading-5 text-gray-10 sm:text-sm">{m[key]}</p></div>)}</section>;
}
