import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";
import { toast } from "sonner";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import { getApiError } from "../../api/httpClient";
import { getHomeHeroForEdit, saveHomeHero } from "../../content/homeHeroApi";
import { heroLimits, heroMessages } from "../../content/homeHeroMessages";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import FileField from "../components/editor/FileField";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { brandingMessages } from "../branding/brandingMessages";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { editorLocales } from "../components/editor/editorLocales";

const languages = ["en", "fa", "ps", "tr", "de"];
const homeLocales = [...editorLocales, { code: "tr", direction: "ltr", label: "Türkçe", language: "tr" }, { code: "de", direction: "ltr", label: "Deutsch", language: "de" }];
const homeLanguageNames = {
  en: ["English", "Dari", "Pashto", "Turkish", "German"],
  fa: ["انگلیسی", "دری", "پشتو", "ترکی", "آلمانی"],
  ps: ["انګلیسي", "دري", "پښتو", "ترکي", "الماني"],
  tr: ["İngilizce", "Darice", "Peştuca", "Türkçe", "Almanca"],
  de: ["Englisch", "Dari", "Paschtu", "Türkisch", "Deutsch"],
};
const imageFields = ["media_id", "media_id_2", "media_id_3"];
const fields = ["subtitle", "title", "description"];
const homeFileMessages = {
  tr: { existingFile: "Kayıtlı görsel", existingFileMarkedForRemoval: "Görsel kaydederken kaldırılacak.", fileTooLarge: "Dosya çok büyük.", fileTypeNotAllowed: "Desteklenen bir dosya seçin.", newFile: "Yeni görsel seçildi", removeExistingFile: "Kayıtlı görseli kaldır", removeSelectedFile: "Seçili görseli kaldır", replaceFile: "Görseli değiştir", restoreExistingFile: "Kayıtlı görseli koru", undoRemoval: "Kaldırmayı geri al", selectedImagePreview: "Görsel önizlemesi", selectFile: "Görsel seç" },
  de: { existingFile: "Gespeichertes Bild", existingFileMarkedForRemoval: "Das Bild wird beim Speichern entfernt.", fileTooLarge: "Die Datei ist zu groß.", fileTypeNotAllowed: "Wählen Sie ein unterstütztes Format.", newFile: "Neues Bild ausgewählt", removeExistingFile: "Gespeichertes Bild entfernen", removeSelectedFile: "Ausgewähltes Bild entfernen", replaceFile: "Bild ersetzen", restoreExistingFile: "Gespeichertes Bild behalten", undoRemoval: "Entfernen rückgängig machen", selectedImagePreview: "Bildvorschau", selectFile: "Bild auswählen" },
};

export function HomeHeroLoading({ locale }) {
  const m = heroMessages[locale] ?? heroMessages.en;
  return <EditorPage title={m.title} description={m.description} actions={<Skeleton className="h-10 w-36" />}>
    <div role="status" aria-busy="true" className="grid items-start gap-4 lg:grid-cols-12">
      <span className="sr-only">{m.loading}</span>
      <section className="w-full min-w-0 rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 lg:col-span-8 xl:col-span-9">
        <div className="border-b border-border pb-4">
          <Skeleton className="h-6 w-36" />
          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><Skeleton className="h-5 w-full max-w-80" /><Skeleton className="h-4 w-16" /></div>
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-md border border-border bg-surface-muted p-1 sm:grid-cols-5">{languages.map((language) => <Skeleton key={language} className="h-10 w-full" />)}</div>
        </div>
        <div className="space-y-5 pt-5">{fields.map((field) => <div key={field} className="space-y-2"><Skeleton className="h-4 w-20" /><Skeleton className={field === "description" ? "h-36 w-full" : "h-10 w-full"} /><Skeleton className="h-5 w-28" /></div>)}</div>
      </section>
      <EditorSection className="lg:col-span-4 xl:col-span-3"><div className="space-y-4">{imageFields.map((field) => <div key={field} className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-32 w-full" /></div>)}</div></EditorSection>
    </div>
  </EditorPage>;
}

export default function HomeHeroSettingsPage({ locale }) {
  const m = heroMessages[locale] ?? heroMessages.en;
  const [status, setStatus] = useState("loading");
  const [picker, setPicker] = useState(null);
  const [images, setImages] = useState([null, null, null]);
  const [removed, setRemoved] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [message, setMessage] = useState("");
  const { register, handleSubmit, reset, setValue, control, formState: { errors, isDirty, isSubmitting } } = useForm({ defaultValues: { translations: {}, media_id: null, media_id_2: null, media_id_3: null, use_initial_image: false } });
  const values = useWatch({ control });
  useUnsavedChangesWarning({ isDirty, message: m.discard });
  const applyData = useCallback((data) => {
    reset({ translations: Object.fromEntries(languages.map((language) => [language, Object.fromEntries(fields.map((field) => [field, data.translations?.[language]?.[field] ?? ""]))])), ...Object.fromEntries(imageFields.map((field) => [field, data[field] ?? null])), use_initial_image: Boolean(data.initial_image) });
    setImages(data.images ?? [data.image ?? null, null, null]);
    setRemoved({});
  }, [reset]);
  const load = useCallback(async () => {
    setStatus("loading");
    try { applyData(await getHomeHeroForEdit()); setStatus("ready"); }
    catch { setStatus("error"); }
  }, [applyData]);
  useEffect(() => { let active = true; getHomeHeroForEdit().then((data) => { if (active) { applyData(data); setStatus("ready"); } }).catch(() => { if (active) setStatus("error"); }); return () => { active = false; }; }, [applyData]);

  async function save(data) {
    setServerErrors({}); setMessage("");
    try { const saved = await saveHomeHero(data); applyData(saved); toast.success(m.saved); }
    catch (error) { setServerErrors(getApiError(error).errors); setMessage(m.failed); toast.error(m.failed); }
  }
  if (status === "loading") return <HomeHeroLoading locale={locale} />;
  if (status === "error") return <EditorPage title={m.title} description={m.description}><div role="alert" className="space-y-3"><p>{m.loadFailed}</p><Button type="button" onClick={() => void load()}>{m.retry}</Button></div></EditorPage>;
  const errorLocales = languages.filter((language) => Boolean(errors.translations?.[language]) || Object.keys(serverErrors).some((key) => key.startsWith(`translations.${language}`)));
  return <EditorPage title={m.title} description={m.description} actions={<Button form="home-hero-form" type="submit" isLoading={isSubmitting} disabled={isSubmitting} loadingLabel={m.saving} startIcon={<Save className="size-4" />}>{m.save}</Button>}>
    <form id="home-hero-form" onSubmit={handleSubmit(save, () => setMessage(m.invalid))} noValidate className="space-y-5">
      {message && <p role="status" aria-live="polite" className="text-sm font-medium text-ink">{message}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <LocalizedEditorFields title={m.title} showTabLabel={false} tabLabel={m.language} description={locale === "fa" ? "هر پنج زبان را ویرایش و یکجا ذخیره کنید." : locale === "ps" ? "ټولې پنځه ژبې سمې او یو ځای خوندي کړئ." : locale === "en" ? "Edit all five languages and save them together." : m.languageHelp} locales={homeLocales.map((item, index) => ({ ...item, label: (homeLanguageNames[locale] ?? homeLanguageNames.en)[index] }))} errorLocales={errorLocales} errorLabel={m.invalid} dir={locale === "fa" || locale === "ps" ? "rtl" : "ltr"} className="lg:col-span-8 xl:col-span-9">
          {({ locale: language }) => <div className="space-y-5">{fields.map((field) => {
            const path = `translations.${language}.${field}`;
            const value = values.translations?.[language]?.[field] ?? "";
            const error = errors.translations?.[language]?.[field]?.message || (serverErrors[path] ? (!value.trim() ? m.required : m.invalid) : "");
            const controlProps = register(path, { validate: (text) => !text?.trim() ? m.required : Array.from(text).length <= heroLimits[field] || m.tooLong });
            const length = Array.from(value).length;
            return <Field key={field} label={field === "title" ? m.heading : field === "description" ? m.body : m.subtitle} required helpTextSize="counter" helpText={`${length} / ${heroLimits[field]} ${m.count}`} error={error || (length > heroLimits[field] ? m.tooLong : "")}>{field === "description" ? <Textarea rows={6} {...controlProps} /> : <Input {...controlProps} />}</Field>;
          })}</div>}
        </LocalizedEditorFields>
        <EditorSection className="lg:col-span-4 xl:col-span-3"><div className="space-y-5">{imageFields.map((field, index) => <FileField key={field} label={`${locale === "fa" ? "تصویر" : locale === "ps" ? "انځور" : locale === "tr" || locale === "de" ? m.image : "Image"} ${index + 1}`} messages={homeFileMessages[locale] ?? brandingMessages[locale]?.fileField} chooseMediaLabel={m.choose} previewAreaClassName="h-36" existingImageUrl={images[index]} allowRemoveExisting={Boolean(images[index])} error={serverErrors[field] ? m.failed : ""} onChooseMedia={() => setPicker(index)} value={{ file: null, media: null, removeExisting: Boolean(removed[field]) }} onChange={(value) => { if (value.removeExisting) { setRemoved((previous) => ({ ...previous, [field]: { id: values[field], initial: values.use_initial_image } })); setValue(field, null, { shouldDirty: true }); if (index === 0) setValue("use_initial_image", false, { shouldDirty: true }); } else if (removed[field]) { setValue(field, removed[field].id, { shouldDirty: true }); if (index === 0) setValue("use_initial_image", removed[field].initial, { shouldDirty: true }); setRemoved((previous) => { const next = { ...previous }; delete next[field]; return next; }); } }} />)}</div></EditorSection>
      </div>
    </form>
    <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker !== null} onOpenChange={(open) => { if (!open) setPicker(null); }} locale={locale} dir={locale === "fa" || locale === "ps" ? "rtl" : "ltr"} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { const field = imageFields[picker]; setValue(field, item.id, { shouldDirty: true }); if (picker === 0) setValue("use_initial_image", false, { shouldDirty: true }); setImages((previous) => previous.map((image, index) => index === picker ? item.url : image)); setRemoved((previous) => { const next = { ...previous }; delete next[field]; return next; }); }} />
  </EditorPage>;
}
