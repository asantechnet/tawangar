import { SlidersHorizontal } from "lucide-react";
import MediaCard from "../components/blog/MediaCard";
import { blogRepository } from "../content/blogRepository";
import { useEffect, useState } from "react";
import { blogPublicMessages } from "../components/blog/blogPublicMessages";
import Pagination from "../components/ui/Pagination";
import Button from "../components/ui/Button";
import SearchField from "../components/ui/SearchField";
import FilterPopover from "../components/ui/FilterPopover";
import Checkbox from "../components/ui/Checkbox";
import { blogMessages } from "../dashboard/blog/blogMessages";

export default function BlogPage({ locale }) {
  const m = blogPublicMessages[locale] ?? blogPublicMessages.en;
  const labels = blogMessages[locale] ?? blogMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState([]);
  const [pending, setPending] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [state, setState] = useState({ loading: true, items: [], lastPage: 1 });
  useEffect(() => { let active = true; const timer = setTimeout(() => { setState((current) => ({ ...current, loading: true, error: false })); blogRepository.list(locale, { page, search: search.trim() || undefined, categories: filters, includeFilters: true }).then((data) => { if (active) setState({ ...data, loading: false }); }).catch(() => { if (active) setState((current) => ({ ...current, items: [], loading: false, error: true })); }); }, 250); return () => { active = false; clearTimeout(timer); }; }, [locale, page, attempt, search, filters]);
  return (
    <main lang={locale} dir={dir} className="bg-white px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
      <div className="mx-auto ">
        <div className="flex items-center justify-between gap-4 border-y border-border py-4">
          <SearchField className="min-w-0 flex-1 sm:max-w-xs" id="blog-search" label={m.search} clearLabel={labels.clearSearch} placeholder={m.searchPlaceholder} maxLength={100} value={search} dir={dir} onChange={(e) => { setSearch(e.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} />
          <FilterPopover hideTitle dir={dir} title={m.filters} open={filterOpen} onOpenChange={(open) => { if (open) setPending(filters); setFilterOpen(open); }} activeFilterCount={filters.length} activeFiltersLabel={labels.activeFilters} clearLabel={labels.resetFilters} applyLabel={labels.applyFilters} onClear={() => { setPending([]); setFilters([]); setPage(1); setFilterOpen(false); }} onApply={() => { setFilters(pending); setPage(1); }} trigger={<Button aria-label={m.filters} variant="outline" startIcon={<SlidersHorizontal className="size-4" />}><span className="hidden md:inline">{m.filters}</span></Button>}>
            <fieldset><legend className="text-sm font-extrabold text-ink">{m.category}</legend><div className="mt-2.5 grid gap-2">{state.categories?.length ? state.categories.map((category) => <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-muted transition hover:bg-surface-muted" key={category.id}><Checkbox checked={pending.includes(category.id)} onChange={() => setPending((current) => current.includes(category.id) ? current.filter((id) => id !== category.id) : [...current, category.id])} />{category.name}</label>) : <p className="text-sm text-muted">{m.noCategories}</p>}</div></fieldset>
          </FilterPopover>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {state.loading ? Array.from({ length: 6 }, (_, i) => <MediaCard className="h-72 md:h-80 xl:h-96" key={i} />) : state.items.map((blog) => <MediaCard blog={blog} key={blog.id} locale={locale} className="h-72 md:h-80 xl:h-96" />)}
        </div>
        {state.loading && <p className="sr-only" role="status">{m.loading}</p>}
        {!state.loading && (state.error ? <div role="alert" className="mt-8 text-center"><p>{m.error}</p><Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button></div> : state.items.length === 0 ? <p role="status" className="mt-8 text-center text-muted">{search.trim() || filters.length ? m.noResults : m.empty}</p> : state.lastPage > 1 && <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={state.lastPage} onPageChange={(n) => setPage(n + 1)} summary={`${m.page} ${page} / ${state.lastPage}`} />)}
      </div>
    </main>
  );
}
