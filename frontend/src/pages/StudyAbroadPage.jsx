import { useEffect, useState } from "react";
import Button from "../components/ui/Button";
import StudyCountryCard from "../components/study/StudyCountryCard";
import { listPublicCountries } from "../content/studyCountriesApi";
import { studyCountryMessages } from "../content/studyCountryMessages";

export default function StudyAbroadPage({ locale }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const [state, setState] = useState({ loading: true, items: [], error: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    listPublicCountries(controller.signal, true).then((items) => setState({ loading: false, items, error: false })).catch(() => { if (!controller.signal.aborted) setState({ loading: false, items: [], error: true }); });
    return () => controller.abort();
  }, [attempt]);
  return <main lang={locale}><section className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
    <h1 className="sr-only">{m.title}</h1>
    {state.error ? <div role="alert" className="py-12 text-center"><p>{m.publicError}</p><Button variant="outline" className="mt-4" onClick={() => { setState((current) => ({ ...current, loading: true, error: false })); setAttempt((n) => n + 1); }}>{m.retry}</Button></div> : !state.loading && !state.items.length ? <p role="status" className="py-16 text-center text-muted">{m.empty}</p> : <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-busy={state.loading}>{state.loading ? Array.from({ length: 10 }, (_, index) => <StudyCountryCard key={index} />) : state.items.map((item) => <StudyCountryCard key={item.id} item={item} locale={locale} missing={m.missing} />)}</div>}
  </section></main>;
}
