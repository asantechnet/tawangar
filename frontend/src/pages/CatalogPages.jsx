import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, GraduationCap, MapPin, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import BlogBody from "../components/blog/BlogBody";
import Button from "../components/ui/Button";
import DropdownSelect from "../components/ui/DropdownSelect";
import Field from "../components/ui/Field";
import FilterPopover from "../components/ui/FilterPopover";
import Pagination from "../components/ui/Pagination";
import SearchField from "../components/ui/SearchField";
import SectionEmptyState from "../components/ui/SectionEmptyState";
import Skeleton from "../components/ui/Skeleton";
import { catalogGet, catalogList } from "../content/catalogApi";
import { catalogMessages } from "../content/catalogMessages";
import { catalogValue } from "../content/catalogValues";
import { localizedPath } from "../lib/localizedPath";

const translated = (item, locale) => ({ ...item.translations?.en, ...Object.fromEntries(Object.entries(item.translations?.[locale] || {}).filter(([, value]) => value)) });
const direction = (locale) => ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
const spacing = "px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10";

function Paging({ meta, page, setPage, m, locale }) {
  return meta?.last_page > 1 && <Pagination dir={direction(locale)} pageIndex={page - 1} pageCount={meta.last_page} onPageChange={(index) => setPage(index + 1)} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} summary={`${m.page} ${page} / ${meta.last_page}`} />;
}

function ScholarshipCard({ item, locale }) {
  const t = translated(item, locale);
  return <article className="group relative overflow-hidden rounded-lg border border-border bg-white transition-colors duration-300 hover:border-slate-400">
    <Link to={localizedPath(locale, `scholarships/${item.slug}`)} className="block h-full focus-visible:outline-2 focus-visible:outline-offset-[-0.25rem] focus-visible:outline-brand-primary">
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-primary/10">{item.image ? <img src={item.image} alt="" loading="lazy" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-slate-400"><GraduationCap className="size-14" /></div>}<div aria-hidden="true" className="absolute inset-0 bg-slate-950/0 transition-colors duration-500 group-hover:bg-slate-950/15 motion-reduce:transition-none" /><span aria-hidden="true" className="absolute bottom-4 end-4 grid size-10 translate-y-3 place-items-center rounded-full bg-white text-slate-800 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none"><ArrowUpRight className="size-5 rtl:scale-x-[-1]" /></span></div>
      <div className="space-y-4 p-5 sm:p-6"><h2 className="truncate font-heading text-xl font-bold leading-snug text-ink">{t.title}</h2><div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm text-muted"><span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-slate-500" />{catalogValue("country", item.country, locale)}</span>{t.field && <span className="inline-flex items-center gap-2"><BookOpen aria-hidden="true" className="size-4 text-slate-500" />{t.field}</span>}{item.degree && <span className="inline-flex items-center gap-2"><GraduationCap aria-hidden="true" className="size-4 text-slate-500" />{catalogValue("degree", item.degree, locale)}</span>}</div></div>
    </Link>
  </article>;
}

function ScholarshipCardSkeleton() {
  return <div aria-hidden="true" className="overflow-hidden rounded-lg border border-border bg-white"><Skeleton className="aspect-[16/10] w-full rounded-none" /><div className="space-y-4 p-5 sm:p-6"><Skeleton className="h-7 w-4/5" /><div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4"><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-28" /><Skeleton className="h-5 w-24" /></div></div></div>;
}

export function ScholarshipsPage({ locale }) {
  const m = catalogMessages[locale] ?? catalogMessages.en;
  const [search, setSearch] = useState(""); const [filters, setFilters] = useState({}); const [pending, setPending] = useState({});
  const [open, setOpen] = useState(false); const [page, setPage] = useState(1); const [result, setResult] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(false); const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => { setError(false); setLoading(true); catalogList("scholarships", { search: search || undefined, ...filters, page }, controller.signal, true).then((data) => { if (!controller.signal.aborted) setResult(data); }).catch(() => { if (!controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); }, 250);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [search, filters, page, retry]);
  return <main lang={locale} dir={direction(locale)} className={spacing}>
    <h1 className="sr-only">{m.scholarships}</h1>
    <div className="flex items-center justify-between gap-4 border-y border-border py-4">
      <SearchField className="min-w-0 flex-1 sm:max-w-xs" label={m.search} placeholder={m.search} clearLabel={m.clear} maxLength={100} value={search} dir={direction(locale)} onChange={(event) => { setSearch(event.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
      <FilterPopover hideTitle dir={direction(locale)} title={m.filter} open={open} onOpenChange={(value) => { if (value) setPending(filters); setOpen(value); }} activeFilterCount={Object.keys(filters).length} activeFiltersLabel={m.filter} clearLabel={m.reset} applyLabel={m.apply} onClear={() => { setFilters({}); setPending({}); setPage(1); setOpen(false); }} onApply={() => { setFilters(pending); setPage(1); }} trigger={<Button aria-label={m.filter} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{m.filter}</span></Button>}>
        {["country", "degree", "funding", "deadline"].map((field) => <Field key={field} label={m[field]}><DropdownSelect dir={direction(locale)} value={pending[field] || "all"} onValueChange={(value) => setPending((current) => { const next = { ...current }; if (value === "all") delete next[field]; else next[field] = value; return next; })} options={[{ value: "all", label: m.all }, ...(field === "deadline" ? ["today", "three_days", "week", "month"] : result?.filters?.[field] || []).map((value) => ({ value, label: field === "deadline" ? m[value] : catalogValue(field, value, locale) }))]} /></Field>)}
      </FilterPopover>
    </div>
    {error ? <div role="alert" className="py-16 text-center">{m.error} <Button variant="outline" onClick={() => setRetry((n) => n + 1)}>{m.retry}</Button></div> : <>
      {(loading || result?.data.length > 0) && <div className="mt-8 grid gap-5 lg:grid-cols-2 xl:grid-cols-3" aria-busy={loading}>{loading ? Array.from({ length: 6 }, (_, index) => <ScholarshipCardSkeleton key={index} />) : result.data.map((item) => <ScholarshipCard key={item.id} item={item} locale={locale} />)}</div>}
      {!loading && result && !result.data.length && <SectionEmptyState>{search || Object.keys(filters).length ? m.noResults : m.scholarshipsEmpty}</SectionEmptyState>}
      {!loading && <Paging meta={result?.meta} page={page} setPage={setPage} m={m} locale={locale} />}
    </>}
  </main>;
}

export function ScholarshipDetailPage({ locale, slug }) {
  const m = catalogMessages[locale] ?? catalogMessages.en; const [state, setState] = useState({ loading: true }); const [attempt, setAttempt] = useState(0);
  useEffect(() => { const controller = new AbortController(); catalogGet("scholarships", slug, controller.signal, true).then((item) => setState({ item })).catch(() => { if (!controller.signal.aborted) setState({ error: true }); }); return () => controller.abort(); }, [slug, attempt]);
  useEffect(() => { if (!state.item) return undefined; const t = translated(state.item, locale); const originalTitle = document.title; document.title = t.title || originalTitle; return () => { document.title = originalTitle; }; }, [state.item, locale]);
  if (state.loading) return <main className={spacing} aria-busy="true" role="status"><span className="sr-only">{m.loading}</span><div className="grid items-start gap-8 lg:grid-cols-12"><Skeleton className="aspect-[4/3] w-full rounded-lg lg:col-span-4" /><div className="space-y-5 lg:col-span-8"><Skeleton className="h-10 w-4/5" /><Skeleton className="h-20 w-full" /><Skeleton className="h-32 w-full" /><Skeleton className="h-48 w-full" /></div></div></main>;
  if (state.error) return <main role="alert" className={`${spacing} text-center`}><p>{m.error}</p><Button className="mt-4" onClick={() => { setState({ loading: true }); setAttempt((value) => value + 1); }}>{m.retry}</Button></main>;
  const item = state.item; const t = translated(item, locale);
  return <main lang={locale} dir={direction(locale)} className={spacing}><div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12"><div className="lg:sticky lg:top-28 lg:col-span-4"><div className="aspect-[4/3] overflow-hidden rounded-lg bg-brand-primary/10">{item.image ? <img src={item.image} alt="" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-slate-400"><GraduationCap className="size-16" /></div>}</div></div><article className="min-w-0 lg:col-span-8"><h1 className=" font-heading text-3xl font-bold leading-tight text-ink sm:text-4xl">{t.title}</h1>{t.summary && <p className="mt-5 text-base leading-8 text-muted">{t.summary}</p>}<dl className="mt-7 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">{["country", "field", "degree", "funding", "deadline"].map((field) => { const value = field === "field" ? t.field : item[field]; return value && <div key={field} className="bg-about-surface/70 p-4"><dt className="text-xs font-bold text-muted">{m[field]}</dt><dd className="mt-1 text-sm font-bold text-ink">{field === "field" ? value : catalogValue(field, value, locale)}</dd></div>; })}</dl>{t.overview && <section className="mt-8 border-t border-border pt-6"><h2 className="font-heading text-xl font-bold text-ink">{m.overview}</h2><div className="mt-4 leading-8 text-muted">{typeof t.overview === "object" ? <BlogBody document={t.overview} /> : <p className="whitespace-pre-line">{t.overview}</p>}</div></section>}{item.official_url && <a className="mt-8 inline-flex items-center gap-2 font-bold text-brand-primary underline underline-offset-4" href={item.official_url} target="_blank" rel="noopener noreferrer">{m.official_url}<ArrowUpRight className="size-4 rtl:scale-x-[-1]" /></a>}</article></div></main>;
}

export function PartnersPage({ locale }) {
  const m = catalogMessages[locale] ?? catalogMessages.en; const [page, setPage] = useState(1); const [state, setState] = useState({ loading: true });
  useEffect(() => { const controller = new AbortController(); catalogList("partners", { page }, controller.signal, true).then((result) => setState({ result })).catch(() => { if (!controller.signal.aborted) setState({ error: true }); }); return () => controller.abort(); }, [page]);
  return <main lang={locale} dir={direction(locale)} className={spacing}><h1 className="sr-only">{m.partners}</h1>{state.error ? <p role="alert">{m.error}</p> : <>{(state.loading || state.result?.data.length > 0) && <div className="grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6" aria-busy={state.loading}>{state.loading ? Array.from({ length: 12 }, (_, index) => <Skeleton className="h-24 rounded-lg sm:h-28 md:h-32 lg:h-36" key={index} />) : state.result.data.map((item) => <div key={item.id} className="group flex h-24 min-w-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-3 transition-colors duration-300 hover:border-brand-primary hover:bg-about-surface sm:h-28 md:h-32 lg:h-36">{item.image && <img src={item.image} alt={m.partners} className="h-full w-full min-w-0 object-contain transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transform-none" />}</div>)}</div>}{state.result && !state.result.data.length && <SectionEmptyState>{m.partnersEmpty}</SectionEmptyState>}<Paging meta={state.result?.meta} page={page} setPage={(value) => { setState({ loading: true }); setPage(value); }} m={m} locale={locale} /></>}</main>;
}
