import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Button from "../../components/ui/Button";
import CountrySelect from "../../components/ui/CountrySelect";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import Textarea from "../../components/ui/Textarea";
import { getStudyCountry, saveStudyCountry } from "../../content/studyCountriesApi";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import EditorActions from "../components/editor/EditorActions";
import EditorSection from "../components/editor/EditorSection";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import { editorLocales } from "../components/editor/editorLocales";
import FileField from "../components/editor/FileField";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { brandingMessages } from "../branding/brandingMessages";

const languages = ["en", "fa", "ps", "tr", "de"];
const locales = [...editorLocales, { code: "tr", language: "tr", direction: "ltr" }, { code: "de", language: "de", direction: "ltr" }];
const empty = () => ({ country_code: "", position: 1, media_id: null, image: null, translations: Object.fromEntries(languages.map((lang) => [lang, { title: "", description: "" }])) });
const fileMessages = {
  tr: { existingFile: "Kayıtlı görsel", existingFileMarkedForRemoval: "Görsel kaydederken kaldırılacak.", fileTooLarge: "Dosya çok büyük.", fileTypeNotAllowed: "Desteklenen bir dosya seçin.", newFile: "Yeni görsel seçildi", removeExistingFile: "Kayıtlı görseli kaldır", removeSelectedFile: "Seçili görseli kaldır", replaceFile: "Görseli değiştir", restoreExistingFile: "Kayıtlı görseli koru", undoRemoval: "Kaldırmayı geri al", selectedImagePreview: "Görsel önizlemesi", selectFile: "Görsel seç" },
  de: { existingFile: "Gespeichertes Bild", existingFileMarkedForRemoval: "Das Bild wird beim Speichern entfernt.", fileTooLarge: "Die Datei ist zu groß.", fileTypeNotAllowed: "Wählen Sie ein unterstütztes Format.", newFile: "Neues Bild ausgewählt", removeExistingFile: "Gespeichertes Bild entfernen", removeSelectedFile: "Ausgewähltes Bild entfernen", replaceFile: "Bild ersetzen", restoreExistingFile: "Gespeichertes Bild behalten", undoRemoval: "Entfernen rückgängig machen", selectedImagePreview: "Bildvorschau", selectFile: "Bild auswählen" },
};
const countryTaken = { en: "This country has already been added.", fa: "این کشور قبلاً اضافه شده است.", ps: "دا هېواد مخکې اضافه شوی دی.", tr: "Bu ülke zaten eklenmiş.", de: "Dieses Land wurde bereits hinzugefügt." };

export default function StudyCountryEditorPage({ locale, id }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [values, setValues] = useState(empty);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty, message: m.discard });
  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();
    getStudyCountry(id, controller.signal).then((item) => { if (!controller.signal.aborted) { setValues(item); setLoadError(false); } }).catch(() => { if (!controller.signal.aborted) setLoadError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, attempt]);
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); setDirty(true); }
  function changeTranslation(lang, key, value) { setValues((current) => ({ ...current, translations: { ...current.translations, [lang]: { ...current.translations[lang], [key]: value } } })); setDirty(true); }
  async function submit(event) {
    event.preventDefault();
    const problems = {};
    if (!values.country_code) problems.country_code = m.required;
    if (!values.media_id) problems.media_id = m.required;
    if (!Number.isInteger(Number(values.position)) || Number(values.position) < 1) problems.position = m.required;
    for (const lang of languages) for (const field of ["title", "description"]) if (!values.translations?.[lang]?.[field]?.trim() || Array.from(values.translations[lang][field]).length > (field === "title" ? 100 : 10000)) problems[`translations.${lang}.${field}`] = m.required;
    setErrors(problems); setError("");
    if (Object.keys(problems).length) { setError(m.required); return; }
    setSaving(true);
    try { await saveStudyCountry(id, { country_code: values.country_code, media_id: values.media_id, position: Number(values.position), translations: values.translations }); setDirty(false); allowSavedNavigation(); toast.success(m.saved); navigate(localizedPath(locale, "dashboard/study-abroad")); }
    catch (e) { const server = e.response?.data?.errors ?? {}; setErrors(Object.fromEntries(Object.keys(server).map((key) => [key, key === "country_code" ? countryTaken[locale] ?? countryTaken.en : m.failed]))); setError(m.failed); }
    finally { setSaving(false); }
  }
  if (loading) return <EditorPage title={m.edit} description={m.description}><div role="status" aria-label={m.loading} className="space-y-4"><Skeleton className="h-72 w-full" /><Skeleton className="h-48 w-full" /></div></EditorPage>;
  if (loadError) return <EditorPage title={m.edit}><p role="alert">{m.loadFailed}</p><Button onClick={() => { setLoading(true); setAttempt((n) => n + 1); }}>{m.retry}</Button></EditorPage>;
  return <EditorPage title={id ? m.edit : m.create} description={m.description}>
    <form onSubmit={submit} noValidate className="space-y-5">
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <EditorSection><div className="grid gap-4 sm:grid-cols-2"><Field label={m.country} required error={errors.country_code}><CountrySelect locale={locale} dir={dir} label={m.country} searchLabel={m.searchCountry} emptyLabel={m.noCountries} value={values.country_code} onChange={(value) => update("country_code", value)} error={errors.country_code} /></Field><Field label={m.order} required error={errors.position}><Input type="number" min="1" max="10000" value={values.position} onChange={(event) => update("position", event.target.value)} /></Field></div></EditorSection>
      <LocalizedEditorFields dir={dir} tabLabel={m.translations} description={m.translationHelp} locales={locales.map((item, index) => ({ ...item, label: m.languages[index] }))} errorLocales={languages.filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))} errorLabel={m.required}>
        {({ locale: lang, direction }) => <div className="space-y-4"><Field label={m.heading} required error={errors[`translations.${lang}.title`]}><Input dir={direction} maxLength={100} value={values.translations[lang]?.title ?? ""} onChange={(event) => changeTranslation(lang, "title", event.target.value)} /></Field><Field label={m.body} required error={errors[`translations.${lang}.description`]}><Textarea dir={direction} rows={8} maxLength={10000} value={values.translations[lang]?.description ?? ""} onChange={(event) => changeTranslation(lang, "description", event.target.value)} /></Field></div>}
      </LocalizedEditorFields>
      <EditorSection><FileField label={m.image} required messages={fileMessages[locale] ?? brandingMessages[locale]?.fileField} chooseMediaLabel={m.choose} existingImageUrl={values.image} allowRemoveExisting={Boolean(values.image)} error={errors.media_id} onChooseMedia={() => setPicker(true)} value={{ file: null, media: null, removeExisting: false }} onChange={(value) => { if (value.removeExisting) { update("media_id", null); update("image", null); } }} /></EditorSection>
      <EditorActions onCancel={() => navigate(localizedPath(locale, "dashboard/study-abroad"))} cancelLabel={m.cancel} isSaving={saving} saveLabel={m.save} savingLabel={m.saving} />
    </form>
    <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker} onOpenChange={setPicker} locale={locale} dir={dir} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { setValues((current) => ({ ...current, media_id: item.id, image: item.url })); setDirty(true); }} />
  </EditorPage>;
}
