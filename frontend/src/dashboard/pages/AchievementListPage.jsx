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
import Skeleton from "../../components/ui/Skeleton";
import {
  formatCalendarValue,
  valueToCalendarParts,
} from "../../components/ui/dateUtils";
import {
  listAchievements,
  deleteAchievement,
} from "../../content/achievementsApi";
import {
  achievementMessages,
  achievementText,
  achievementCountry,
} from "../../content/achievementMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";

function dateLabel(value, locale) {
  if (!value) return "—";
  const date = value.slice(0, 10);
  if (["fa", "ps"].includes(locale)) {
    const parts = valueToCalendarParts(date, locale, "date");
    return parts ? formatCalendarValue(parts, locale, "date") : "—";
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(parsed);
}

export default function AchievementListPage({ locale, skeleton = false }) {
  const m = achievementMessages[locale] ?? achievementMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({
    data: [],
    meta: { total: 0, last_page: 1 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const load = useCallback(
    async (signal) => {
      setLoading(true);
      setError(false);
      try {
        const data = await listAchievements({ search, page }, signal);
        if (!signal?.aborted) setResult(data);
      } catch {
        if (!signal?.aborted) setError(true);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [search, page],
  );
  useEffect(() => {
    if (skeleton) return undefined;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void load(controller.signal);
    });
    return () => controller.abort();
  }, [load, skeleton]);
  async function remove() {
    setDeleting(true);
    try {
      await deleteAchievement(selected.id);
      setSelected(null);
      toast.success(m.deleted);
      if (result.data.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch {
      toast.error(m.deleteFailed);
    } finally {
      setDeleting(false);
    }
  }
  const columns = [
    {
      id: "name",
      header: m.name,
      enableSorting: false,
      meta: { loadingVariant: "imageTitle" },
      cell: ({ row }) => {
        const item = row.original;
        return (
          <Link
            className="flex items-center gap-3 font-bold text-brand-primary hover:underline"
            to={localizedPath(locale, `dashboard/achievements/${item.id}/edit`)}
          >
            {item.image ? (
              <img
                src={item.image}
                alt=""
                className="size-10 shrink-0 rounded object-cover"
              />
            ) : (
              <span className="size-10 shrink-0 rounded bg-surface-muted" />
            )}
            <span dir="auto">
              {achievementText(item.translations, locale, "name") || m.missing}
            </span>
          </Link>
        );
      },
    },
    {
      id: "country",
      header: m.country,
      enableSorting: false,
      cell: ({ row }) => (
        <span dir="auto">
          {achievementCountry(row.original, locale) || m.missing}
        </span>
      ),
    },
    { accessorKey: "position", header: m.order, enableSorting: false },
    {
      accessorKey: "created_at",
      header: m.created,
      enableSorting: false,
      cell: ({ row }) => (
        <time dateTime={row.original.created_at}>
          {dateLabel(row.original.created_at, locale)}
        </time>
      ),
    },
    {
      id: "actions",
      header: common.actions,
      enableSorting: false,
      meta: { align: "end", loadingVariant: "actions" },
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Link
            aria-label={m.edit}
            className="inline-flex size-9 items-center justify-center rounded-md border border-border text-brand-primary hover:bg-brand-secondary/10 focus-visible:outline focus-visible:outline-2"
            to={localizedPath(
              locale,
              `dashboard/achievements/${row.original.id}/edit`,
            )}
          >
            <Pencil aria-hidden="true" className="size-4" />
          </Link>
          <Button
            aria-label={common.delete}
            variant="unstyled"
            size="none"
            className="inline-flex size-9 items-center justify-center rounded-md border border-border text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2"
            onClick={() => setSelected(row.original)}
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </Button>
        </div>
      ),
    },
  ];
  return (
    <EditorPage
      title={m.title}
      description={m.description}
      actions={
        skeleton ? (
          <Skeleton className="h-10 w-28" />
        ) : (
          <Button
            onClick={() =>
              navigate(localizedPath(locale, "dashboard/achievements/new"))
            }
          >
            {m.create}
          </Button>
        )
      }
    >
      <FilterBar dir={dir} label={m.search}>
        {skeleton ? (
          <Skeleton className="h-10 min-w-0 flex-1" />
        ) : (
          <SearchField
            className="min-w-0 flex-1"
            label={m.search}
            placeholder={m.search}
            clearLabel={common.clear}
            dir={dir}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            onClear={() => {
              setSearch("");
              setPage(1);
            }}
          />
        )}
      </FilterBar>
      <DataTable
        columns={columns}
        data={result.data}
        dir={dir}
        isLoading={loading || skeleton}
        loadingLabel={m.loading}
        error={error}
        errorTitle={m.failed}
        errorMessage={m.failed}
        onRetry={() => void load()}
        retryLabel={common.retry}
        emptyTitle={search ? common.noResults : m.empty}
        emptyMessage={search ? "" : m.emptyDescription}
        emptyAction={
          search ? undefined : (
            <Button
              onClick={() =>
                navigate(localizedPath(locale, "dashboard/achievements/new"))
              }
            >
              {m.create}
            </Button>
          )
        }
        tableLabel={m.title}
        manualPagination
      />
      {skeleton ? (
        <div className="mt-5 flex justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-20" />
        </div>
      ) : (
        <Pagination
          dir={dir}
          previousLabel={common.previous}
          nextLabel={common.next}
          paginationLabel={common.page}
          pageIndex={page - 1}
          pageCount={result.meta.last_page || 1}
          onPageChange={(index) => setPage(index + 1)}
          summary={`${common.page} ${page} ${common.of} ${result.meta.last_page || 1} · ${result.meta.total}`}
        />
      )}
      <ConfirmationDialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={m.deleteTitle}
        description={m.deleteDescription}
        cancelLabel={common.cancel}
        confirmLabel={common.delete}
        confirmVariant="destructive"
        isPending={deleting}
        pendingLabel={common.deleting}
        onConfirm={() => void remove()}
        dir={dir}
      />
    </EditorPage>
  );
}
