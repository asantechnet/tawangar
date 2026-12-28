import { useEffect, useState } from "react";
import { listPublicAchievementsPage } from "../content/achievementsApi";
import { achievementMessages } from "../content/achievementMessages";
import { studyCountryMessages } from "../content/studyCountryMessages";
import { AchievementCard } from "../components/home/AchievementsSection";
import Button from "../components/ui/Button";
import Pagination from "../components/ui/Pagination";
import { localeMetadata } from "../config/site";

export default function AchievementsPage({ locale }) {
  const m = achievementMessages[locale] ?? achievementMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const [state, setState] = useState({ loading: true, items: [], error: false, meta: null });
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  useEffect(() => { const controller = new AbortController(); listPublicAchievementsPage(page, controller.signal).then(({ data, meta }) => { if (!controller.signal.aborted) { if (page > meta.last_page) { setPage(meta.last_page); return; } setState({ loading: false, items: data, error: false, meta }); } }).catch(() => { if (!controller.signal.aborted) setState((current) => ({ ...current, loading: false, items: [], error: true })); }); return () => controller.abort(); }, [attempt, page]);
  function changePage(index) { setState((current) => ({ ...current, loading: true, error: false })); setPage(index + 1); }
  return <main lang={locale} className="bg-white"><section className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10"><h1 className="sr-only">{m.title}</h1>{state.error ? <div role="alert" className="py-12 text-center">{m.failed} <Button onClick={() => { setState((value) => ({ ...value, loading: true, error: false })); setAttempt((value) => value + 1); }}>{common.retry}</Button></div> : !state.loading && !state.items.length ? <p role="status" className="py-16 text-center text-muted">{m.empty}</p> : <><div aria-busy={state.loading} aria-label={state.loading ? m.loading : undefined} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{(state.loading ? Array.from({ length: 8 }, () => null) : state.items).map((item, index) => <AchievementCard key={item?.id ?? index} item={item} locale={locale} />)}</div>{!state.loading && state.meta?.last_page > 1 && <Pagination className="mt-8" dir={localeMetadata[locale]?.direction} previousLabel={common.previous} nextLabel={common.next} paginationLabel={common.page} pageIndex={page - 1} pageCount={state.meta.last_page} onPageChange={changePage} summary={`${common.page} ${new Intl.NumberFormat(locale).format(page)} ${common.of} ${new Intl.NumberFormat(locale).format(state.meta.last_page)}`} />}</>}</section></main>;
}
