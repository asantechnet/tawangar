import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import DataTable from "../../components/ui/DataTable";
import FilterBar from "../../components/ui/FilterBar";
import Pagination from "../../components/ui/Pagination";
import SearchField from "../../components/ui/SearchField";
import { formatCalendarValue, valueToCalendarParts } from "../../components/ui/dateUtils";
import { deleteStudyCountry, listStudyCountries } from "../../content/studyCountriesApi";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";

const createdLabels = { en: "Created at", fa: "تاریخ ایجاد", ps: "د جوړېدو نېټه", tr: "Oluşturulma tarihi", de: "Erstellt am" };

function formatCreatedAt(value, locale) {
  if (!value) return "—";
  const date = value.slice(0, 10);
  if (locale === "fa" || locale === "ps") {
    const parts = valueToCalendarParts(date, locale, "date");
    return parts ? formatCalendarValue(parts, locale, "date") : "—";
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? "—" : new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(parsed);
}

export default function StudyCountryListPage({ locale }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], meta: { total: 0, last_page: 1 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const load = useCallback(async (signal) => {
    setLoading(true); setError("");
    try { const data = await listStudyCountries({ search, page }, signal); if (!signal?.aborted) setResult(data); }
    catch { if (!signal?.aborted) setError(m.loadFailed); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [search, page, m.loadFailed]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  async function remove() {
    setDeleting(true);
    try { await deleteStudyCountry(selected.id); setSelected(null); toast.success(m.deleted); if (result.data.length === 1 && page > 1) setPage(page - 1); else await load(); }
    catch { toast.error(m.deleteFailed); } finally { setDeleting(false); }
  }
  const columns = [
    { id: "title", header: m.heading, meta: { loadingVariant: "imageTitle" }, enableSorting: false, cell: ({ row }) => <Link className="flex items-center gap-3 font-bold text-brand-primary hover:underline" to={localizedPath(locale, `dashboard/study-abroad/${row.original.id}/edit`)}><span aria-hidden="true" className={`fi fi-${row.original.country_code.toLowerCase()} shrink-0`} />{row.original.translations?.[locale]?.title || m.missing}</Link> },
    { accessorKey: "position", header: m.order, enableSorting: false },
    { accessorKey: "created_at", header: createdLabels[locale] ?? createdLabels.en, enableSorting: false, cell: ({ row }) => row.original.created_at ? <time dateTime={row.original.created_at}>{formatCreatedAt(row.original.created_at, locale)}</time> : "—" },
    { id: "actions", header: m.actions, meta: { align: "end", loadingVariant: "actions" }, enableSorting: false, cell: ({ row }) => <div className="flex justify-end gap-2"><Link aria-label={m.edit} className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-brand-primary hover:bg-brand-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" to={localizedPath(locale, `dashboard/study-abroad/${row.original.id}/edit`)}><Pencil aria-hidden="true" className="size-4" /></Link><Button aria-label={m.delete} variant="unstyled" size="none" className="inline-flex size-9 items-center justify-center rounded-md border border-gray-200 text-red-700 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" onClick={() => setSelected(row.original)}><Trash2 aria-hidden="true" className="size-4" /></Button></div> },
  ];
  return <EditorPage title={m.title} description={m.description} actions={<Button onClick={() => navigate(localizedPath(locale, "dashboard/study-abroad/new"))}>{m.create}</Button>}>
    <FilterBar dir={dir} label={m.search}><SearchField className="min-w-0 flex-1" label={m.search} placeholder={m.search} clearLabel={m.clear} dir={dir} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} onClear={() => { setSearch(""); setPage(1); }} /></FilterBar>
    <DataTable columns={columns} data={result.data} dir={dir} isLoading={loading} loadingLabel={m.loading} error={error} errorTitle={m.loadFailed} errorMessage={error} onRetry={() => void load()} retryLabel={m.retry} emptyTitle={search ? m.noResults : m.empty} emptyMessage={search ? "" : m.emptyDescription} emptyAction={search ? undefined : <Button onClick={() => navigate(localizedPath(locale, "dashboard/study-abroad/new"))}>{m.create}</Button>} tableLabel={m.title} manualPagination />
    <Pagination dir={dir} previousLabel={m.previous} nextLabel={m.next} paginationLabel={m.page} pageIndex={page - 1} pageCount={result.meta.last_page || 1} onPageChange={(index) => setPage(index + 1)} summary={`${m.page} ${page} ${m.of} ${result.meta.last_page || 1} · ${result.meta.total}`} />
    <ConfirmationDialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={m.cancel} confirmLabel={m.delete} confirmVariant="destructive" isPending={deleting} pendingLabel={m.deleting} onConfirm={() => void remove()} dir={dir} />
  </EditorPage>;
}
