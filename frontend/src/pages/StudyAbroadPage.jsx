import { useEffect, useState } from "react";
import Button from "../components/ui/Button";
import DropdownSelect from "../components/ui/DropdownSelect";
import SearchField from "../components/ui/SearchField";
import StudyCountryCard from "../components/study/StudyCountryCard";
import { listPublicCountries } from "../content/studyCountriesApi";
import { studyCountryMessages } from "../content/studyCountryMessages";
import { catalogMessages } from "../content/catalogMessages";

export default function StudyAbroadPage({ locale }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const c = catalogMessages[locale] ?? catalogMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("all");
  const [state, setState] = useState({ loading: true, items: [], error: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    listPublicCountries(controller.signal, true).then((items) => setState({ loading: false, items, error: false })).catch(() => { if (!controller.signal.aborted) setState({ loading: false, items: [], error: true }); });
    return () => controller.abort();
  }, [attempt]);
  const visible = state.items.filter((item) => (country === "all" || item.country_code === country) && (item.translations?.[locale]?.title || "").toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale)));
  return <main lang={locale} dir={dir}><section className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
    <h1 className="sr-only">{m.title}</h1>
    <div className="mb-8 flex flex-wrap gap-3 rounded-2xl bg-about-surface/70 p-3 sm:p-4"><SearchField className="min-w-0 flex-1" label={c.searchCountry} placeholder={c.searchCountry} clearLabel={c.clear} dir={dir} value={search} onChange={(event) => setSearch(event.target.value)} onClear={() => setSearch("")} /><div className="w-44 max-w-full"><DropdownSelect aria-label={c.filterCountry} dir={dir} value={country} onValueChange={setCountry} options={[{ value: "all", label: c.all }, ...state.items.map((item) => ({ value: item.country_code, label: item.translations?.[locale]?.title || item.country_code }))]} /></div></div>
    {state.error ? <div role="alert" className="py-12 text-center"><p>{m.publicError}</p><Button variant="outline" className="mt-4" onClick={() => { setState((current) => ({ ...current, loading: true, error: false })); setAttempt((n) => n + 1); }}>{m.retry}</Button></div> : !state.loading && !visible.length ? <p role="status" className="py-16 text-center text-muted">{state.items.length ? c.noResults : m.empty}</p> : <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-busy={state.loading}>{state.loading ? Array.from({ length: 10 }, (_, index) => <StudyCountryCard key={index} />) : visible.map((item) => <StudyCountryCard key={item.id} item={item} locale={locale} missing={m.missing} />)}</div>}
  </section></main>;
}
