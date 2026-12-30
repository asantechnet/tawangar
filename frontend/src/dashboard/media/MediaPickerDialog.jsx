import { ImagePlus, Upload } from "lucide-react";
import { useRef, useState } from "react";
import Button from "../../components/ui/Button";
import Dialog from "../../components/ui/Dialog";
import SearchField from "../../components/ui/SearchField";
import { getApiError } from "../../api/httpClient";
import MediaGrid, { MediaGridLoadMore, MediaGridSkeleton } from "./MediaGrid";
import { mediaMessages } from "./mediaMessages";
import useMediaLibrary from "./useMediaLibrary";

const pickerTranslations = {
  tr: {
    unsupported: "Bu görsel desteklenmiyor.",
    fileTooLarge: "Görsel çok büyük.",
    uploadFailed: "Görsel yüklenemedi.",
    close: "Medya seçiciyi kapat",
    pickerDescription: "Bir görsel seçin veya yükleyin.",
    pickerTitle: "Görsel seçin",
    clearSearch: "Aramayı temizle",
    search: "Görsellerde ara",
    searchPlaceholder: "Dosya adı ara",
    upload: "Görsel yükle",
    uploading: "Yükleniyor",
    retry: "Tekrar dene",
    noResultsTitle: "Eşleşen görsel yok",
    emptyTitle: "Henüz görsel yok",
    noResultsDescription: "Başka bir arama deneyin.",
    emptyDescription: "Başlamak için bir görsel yükleyin.",
    cancel: "İptal",
    useSelected: "Seçili görseli kullan",
    select: "Görsel seç",
    selected: "Seçildi",
    loadMoreFailed: "Diğer görseller yüklenemedi.",
  },
  de: {
    unsupported: "Dieses Bild wird nicht unterstützt.",
    fileTooLarge: "Das Bild ist zu groß.",
    uploadFailed: "Das Bild konnte nicht hochgeladen werden.",
    close: "Medienauswahl schließen",
    pickerDescription: "Wählen Sie ein Bild aus oder laden Sie eines hoch.",
    pickerTitle: "Bild auswählen",
    clearSearch: "Suche löschen",
    search: "Bilder suchen",
    searchPlaceholder: "Dateinamen suchen",
    upload: "Bild hochladen",
    uploading: "Wird hochgeladen",
    retry: "Erneut versuchen",
    noResultsTitle: "Keine passenden Bilder",
    emptyTitle: "Noch keine Bilder",
    noResultsDescription: "Versuchen Sie einen anderen Suchbegriff.",
    emptyDescription: "Laden Sie ein Bild hoch, um zu beginnen.",
    cancel: "Abbrechen",
    useSelected: "Ausgewähltes Bild verwenden",
    select: "Bild auswählen",
    selected: "Ausgewählt",
    loadMoreFailed: "Weitere Bilder konnten nicht geladen werden.",
  },
};

function isAcceptedFile(file, accept) {
  if (!accept) return true;
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  return accept
    .split(",")
    .some((rule) => rule.trim().toLowerCase() === extension);
}

export default function MediaPickerDialog({
  accept,
  dir,
  locale,
  maxSizeBytes,
  onOpenChange,
  onSelect,
  open,
  usable = () => true,
}) {
  const messages = mediaMessages[locale] ?? {
    ...mediaMessages.en,
    ...pickerTranslations[locale],
  };
  const inputRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const library = useMediaLibrary({ enabled: open, perPage: 12 });

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!isAcceptedFile(file, accept)) {
      setError(messages.unsupported);
      return;
    }
    if (maxSizeBytes && file.size > maxSizeBytes) {
      setError(messages.fileTooLarge ?? messages.unsupported);
      return;
    }
    setError("");
    try {
      const item = await library.upload(file);
      if (usable(item)) setSelected(item);
      else setError(messages.unsupported);
    } catch (uploadError) {
      setError(getApiError(uploadError).message || messages.uploadFailed);
    }
  }

  return (
    <Dialog
      closeLabel={messages.close}
      description={messages.pickerDescription}
      dir={dir}
      onOpenChange={onOpenChange}
      open={open}
      size="wide"
      title={messages.pickerTitle}
    >
      <div className="space-y-4">
        <div className="flex flex-row items-center gap-3">
          <SearchField
            className="min-w-0 flex-1"
            clearLabel={messages.clearSearch}
            dir={dir}
            label={messages.search}
            onChange={(event) => library.updateSearch(event.target.value)}
            onClear={() => library.updateSearch("")}
            placeholder={messages.searchPlaceholder}
            value={library.search}
          />
          <input
            accept={accept}
            className="sr-only"
            onChange={handleUpload}
            ref={inputRef}
            type="file"
          />
          <Button
            aria-label={messages.upload}
            className="shrink-0"
            disabled={library.isUploading}
            isLoading={library.isUploading}
            loadingLabel={messages.uploading}
            onClick={() => inputRef.current?.click()}
            startIcon={<Upload className="size-4" />}
            type="button"
          >
            <span className="hidden md:inline">{messages.upload}</span>
          </Button>
        </div>
        {error && (
          <p
            className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
        {library.status === "loading" ? (
          <MediaGridSkeleton />
        ) : library.status === "error" ? (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
            <p>{messages.uploadFailed}</p>
            <Button
              className="mt-3"
              onClick={() => {
                void library.load();
              }}
              size="sm"
              type="button"
              variant="outline"
            >
              {messages.retry}
            </Button>
          </div>
        ) : library.items.length > 0 ? (
          <MediaGrid
            items={library.items}
            messages={messages}
            onSelect={setSelected}
            selectedId={selected?.id}
            usable={usable}
          />
        ) : (
          <div className="grid min-h-48 place-items-center rounded-md border border-dashed border-border bg-surface-muted p-6 text-center">
            <div className="space-y-1.5">
              <ImagePlus
                aria-hidden="true"
                className="mx-auto size-8 text-brand-primary"
              />
              <p className="font-bold text-ink">
                {library.search ? messages.noResultsTitle : messages.emptyTitle}
              </p>
              <p className="text-sm text-muted">
                {library.search
                  ? messages.noResultsDescription
                  : messages.emptyDescription}
              </p>
            </div>
          </div>
        )}
        <MediaGridLoadMore
          error={library.loadMoreError}
          hasMore={library.hasMore}
          isLoading={library.isLoadingMore}
          messages={messages}
          onLoadMore={library.loadMore}
        />
        <div className="sticky -bottom-4 z-10 -mx-4 flex flex-wrap justify-end gap-2 border-t border-border bg-white px-4 pb-4 pt-4 sm:-bottom-6 sm:-mx-6 sm:px-6 sm:pb-6">
          <Button
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            {messages.cancel}
          </Button>
          <Button
            disabled={!selected}
            onClick={() => {
              onSelect(selected);
              onOpenChange(false);
            }}
            type="button"
          >
            {messages.useSelected}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
