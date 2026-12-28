import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CircleHelp, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { serviceIcons } from "../../components/services/serviceIcons";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import DataTable from "../../components/ui/DataTable";
import Skeleton from "../../components/ui/Skeleton";
import { formatCalendarValue, valueToCalendarParts } from "../../components/ui/dateUtils";
import { deleteProcessStep, listProcessSteps } from "../../content/processApi";
import { processMessages } from "../../content/processMessages";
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

export function ProcessListPage({ locale, skeleton = false }) {
  const m = processMessages[locale] ?? processMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const load = useCallback(async (signal) => {
    setLoading(true); setError(false);
    try { const data = await listProcessSteps(signal); if (!signal?.aborted) setItems(data); }
    catch { if (!signal?.aborted) setError(true); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, []);
  useEffect(() => { if (skeleton) return undefined; const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load, skeleton]);
  async function remove() { setDeleting(true); try { await deleteProcessStep(selected.id); setSelected(null); toast.success(m.deleted); await load(); } catch { toast.error(m.deleteFailed); } finally { setDeleting(false); } }
  const columns = [
    { id: "title", header: m.name, enableSorting: false, meta: { loadingVariant: "imageTitle" }, cell: ({ row }) => { const item = row.original; const Icon = serviceIcons[item.icon] ?? CircleHelp; return <Link className="flex items-center gap-3 font-bold text-brand-primary hover:underline" to={localizedPath(locale, `dashboard/process/${item.id}/edit`)}><Icon className="size-5 shrink-0" aria-hidden="true" /><span>{item.translations?.[locale]?.title}</span></Link>; } },
    { accessorKey: "position", header: m.order, enableSorting: false },
    { accessorKey: "created_at", header: createdLabels[locale] ?? createdLabels.en, enableSorting: false, cell: ({ row }) => row.original.created_at ? <time dateTime={row.original.created_at}>{formatCreatedAt(row.original.created_at, locale)}</time> : "—" },
    { id: "actions", header: common.actions, enableSorting: false, meta: { align: "end", loadingVariant: "actions" }, cell: ({ row }) => <div className="flex justify-end gap-2"><Link aria-label={m.edit} className="inline-flex size-9 items-center justify-center rounded-md border border-border text-brand-primary hover:bg-brand-secondary/10" to={localizedPath(locale, `dashboard/process/${row.original.id}/edit`)}><Pencil className="size-4" /></Link><Button aria-label={common.delete} variant="unstyled" size="none" className="inline-flex size-9 items-center justify-center rounded-md border border-border text-red-700 hover:bg-red-50" onClick={() => setSelected(row.original)}><Trash2 className="size-4" /></Button></div> },
  ];
  return <EditorPage title={m.title} description={m.description} actions={skeleton ? <Skeleton className="h-10 w-28" /> : <Button onClick={() => navigate(localizedPath(locale, "dashboard/process/new"))}>{m.create}</Button>}>
    <DataTable columns={columns} data={items} dir={dir} isLoading={loading || skeleton} loadingLabel={common.loading} error={error} errorTitle={m.failed} onRetry={() => void load()} retryLabel={common.retry} emptyTitle={m.empty} emptyMessage={m.emptyDescription} emptyAction={<Button onClick={() => navigate(localizedPath(locale, "dashboard/process/new"))}>{m.create}</Button>} tableLabel={m.title} manualPagination />
    <ConfirmationDialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }} title={m.deleteTitle} description={m.deleteDescription} cancelLabel={common.cancel} confirmLabel={common.delete} confirmVariant="destructive" isPending={deleting} pendingLabel={common.deleting} onConfirm={() => void remove()} dir={dir} />
  </EditorPage>;
}
