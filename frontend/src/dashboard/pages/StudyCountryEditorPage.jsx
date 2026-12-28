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
import { studyCountryArticleMessages, studyToolbarMessages } from "../../content/studyCountryArticleMessages";
import { countryCounterKeys, countryDetailsMessages } from "../../content/countryDetailsMessages";
import { localizedPath } from "../../lib/localizedPath";
import EditorPage from "../components/editor/EditorPage";
import EditorActions from "../components/editor/EditorActions";
import EditorSection from "../components/editor/EditorSection";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import { editorLocales } from "../components/editor/editorLocales";
import FileField from "../components/editor/FileField";
import RichTextField from "../components/editor/RichTextField";
import { emptyRichTextDocument } from "../components/editor/richTextValue";
import { blogEditorToolbar } from "../blog/blogMessages";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { brandingMessages } from "../branding/brandingMessages";
import { contentLength } from "../components/editor/contentLength";
import { heroMessages } from "../../content/homeHeroMessages";

const languages = ["en", "fa", "ps", "tr", "de"];
const locales = [...editorLocales, { code: "tr", language: "tr", direction: "ltr" }, { code: "de", language: "de", direction: "ltr" }];
const empty = () => ({ country_code: "", position: 1, reading_minutes: 5, media_id: null, image: null, ...Object.fromEntries(countryCounterKeys.map((key) => [key, ""])), translations: Object.fromEntries(languages.map((lang) => [lang, { title: "", description: "", short_description: "", body: structuredClone(emptyRichTextDocument) }])) });
function documentText(node) { return node?.type === "text" ? node.text ?? "" : (node?.content ?? []).map(documentText).join(node?.type === "doc" ? "\n\n" : ""); }
const fileMessages = {
  tr: { existingFile: "Kayıtlı görsel", existingFileMarkedForRemoval: "Görsel kaydederken kaldırılacak.", fileTooLarge: "Dosya çok büyük.", fileTypeNotAllowed: "Desteklenen bir dosya seçin.", newFile: "Yeni görsel seçildi", removeExistingFile: "Kayıtlı görseli kaldır", removeSelectedFile: "Seçili görseli kaldır", replaceFile: "Görseli değiştir", restoreExistingFile: "Kayıtlı görseli koru", undoRemoval: "Kaldırmayı geri al", selectedImagePreview: "Görsel önizlemesi", selectFile: "Görsel seç" },
  de: { existingFile: "Gespeichertes Bild", existingFileMarkedForRemoval: "Das Bild wird beim Speichern entfernt.", fileTooLarge: "Die Datei ist zu groß.", fileTypeNotAllowed: "Wählen Sie ein unterstütztes Format.", newFile: "Neues Bild ausgewählt", removeExistingFile: "Gespeichertes Bild entfernen", removeSelectedFile: "Ausgewähltes Bild entfernen", replaceFile: "Bild ersetzen", restoreExistingFile: "Gespeichertes Bild behalten", undoRemoval: "Entfernen rückgängig machen", selectedImagePreview: "Bildvorschau", selectFile: "Bild auswählen" },
};
const countryTaken = { en: "This country has already been added.", fa: "این کشور قبلاً اضافه شده است.", ps: "دا هېواد مخکې اضافه شوی دی.", tr: "Bu ülke zaten eklenmiş.", de: "Dieses Land wurde bereits hinzugefügt." };

export default function StudyCountryEditorPage({ locale, id }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const article = studyCountryArticleMessages[locale] ?? studyCountryArticleMessages.en;
  const details = countryDetailsMessages[locale] ?? countryDetailsMessages.en;
  const lengthMessages = heroMessages[locale] ?? heroMessages.en;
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
    if (!Number.isInteger(Number(values.position)) || Number(values.position) < 1) problems.position = m.required;
    if (!Number.isInteger(Number(values.reading_minutes)) || Number(values.reading_minutes) < 1 || Number(values.reading_minutes) > 999) problems.reading_minutes = m.required;
    for (const key of countryCounterKeys) if (values[key] !== "" && values[key] != null && (!Number.isInteger(Number(values[key])) || Number(values[key]) < 0 || Number(values[key]) > 1000000000)) problems[key] = m.required;
    for (const lang of languages) {
      const entry = values.translations?.[lang];
      if (!entry?.title?.trim()) problems[`translations.${lang}.title`] = m.required;
      else if (contentLength(entry.title) > 100) problems[`translations.${lang}.title`] = lengthMessages.tooLong;
      if (!entry?.short_description?.trim()) problems[`translations.${lang}.short_description`] = m.required;
      else if (contentLength(entry.short_description) > 500) problems[`translations.${lang}.short_description`] = lengthMessages.tooLong;
      const bodyText = documentText(entry?.body).trim();
      if (!bodyText) problems[`translations.${lang}.body`] = m.required;
    }
    setErrors(problems); setError("");
    if (Object.keys(problems).length) { setError(m.required); return; }
    setSaving(true);
    try { const translations = Object.fromEntries(languages.map((lang) => [lang, { ...values.translations[lang], description: documentText(values.translations[lang].body).trim() }])); const counters = Object.fromEntries(countryCounterKeys.map((key) => [key, values[key] === "" || values[key] == null ? null : Number(values[key])])); await saveStudyCountry(id, { country_code: values.country_code, media_id: values.media_id, position: Number(values.position), reading_minutes: Number(values.reading_minutes), ...counters, translations }); setDirty(false); allowSavedNavigation(); toast.success(m.saved); navigate(localizedPath(locale, "dashboard/study-abroad")); }
    catch (e) { const server = e.response?.data?.errors ?? {}; setErrors(Object.fromEntries(Object.keys(server).map((key) => [key, key === "country_code" ? countryTaken[locale] ?? countryTaken.en : key.endsWith(".title") || key.endsWith(".short_description") ? lengthMessages.tooLong : m.failed]))); setError(m.failed); }
    finally { setSaving(false); }
  }
  if (loading) return <StudyCountryEditorSkeleton locale={locale} isNew={!id} />;
  if (loadError) return <EditorPage title={m.edit}><p role="alert">{m.loadFailed}</p><Button onClick={() => { setLoading(true); setAttempt((n) => n + 1); }}>{m.retry}</Button></EditorPage>;
  return <EditorPage title={id ? m.edit : m.create} description={m.description}>
    <form onSubmit={submit} noValidate className="space-y-5">
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <EditorSection><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Field label={m.country} required error={errors.country_code}><CountrySelect locale={locale} dir={dir} label={m.country} searchLabel={m.searchCountry} emptyLabel={m.noCountries} value={values.country_code} onChange={(value) => update("country_code", value)} error={errors.country_code} /></Field><Field label={m.order} required error={errors.position}><Input type="number" min="1" max="10000" value={values.position} onChange={(event) => update("position", event.target.value)} /></Field><Field label={article.reading} required error={errors.reading_minutes}><Input type="number" min="1" max="999" value={values.reading_minutes} onChange={(event) => update("reading_minutes", event.target.value)} /></Field></div></EditorSection>
      <div className="grid items-start gap-4 lg:grid-cols-12">
      <LocalizedEditorFields className="lg:col-span-8 xl:col-span-9" dir={dir} tabLabel={m.translations} description={m.translationHelp} locales={locales.map((item, index) => ({ ...item, label: m.languages[index] }))} errorLocales={languages.filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))} errorLabel={m.required}>
        {({ locale: lang, direction }) => { const title = values.translations[lang]?.title ?? ""; const shortDescription = values.translations[lang]?.short_description ?? ""; return <div className="space-y-4"><Field label={m.heading} required helpTextSize="counter" helpText={`${contentLength(title)} / 100 ${lengthMessages.count}`} error={errors[`translations.${lang}.title`]}><Input dir={direction} maxLength={100} value={title} onChange={(event) => changeTranslation(lang, "title", event.target.value)} /></Field><Field label={article.short} required helpTextSize="counter" helpText={`${contentLength(shortDescription)} / 500 ${lengthMessages.count}`} error={errors[`translations.${lang}.short_description`]}><Textarea dir={direction} rows={3} maxLength={500} value={shortDescription} onChange={(event) => changeTranslation(lang, "short_description", event.target.value)} /></Field><RichTextField label={article.long} required error={errors[`translations.${lang}.body`]} dir={direction} ariaLabel={article.long} placeholder={article.placeholder} labels={blogEditorToolbar[locale] ?? studyToolbarMessages[locale]} value={values.translations[lang]?.body} onChange={(value) => changeTranslation(lang, "body", value)} /></div>}}
      </LocalizedEditorFields>
      <EditorSection className="lg:col-span-4 xl:col-span-3"><FileField label={m.image} messages={fileMessages[locale] ?? brandingMessages[locale]?.fileField} chooseMediaLabel={m.choose} existingImageUrl={values.image} allowRemoveExisting={Boolean(values.image)} error={errors.media_id} onChooseMedia={() => setPicker(true)} value={{ file: null, media: null, removeExisting: false }} onChange={(value) => { if (value.removeExisting) { update("media_id", null); update("image", null); } }} /></EditorSection>
      </div>
      <EditorSection title={details.counters}><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{countryCounterKeys.map((key) => <Field key={key} label={details[key]} error={errors[key]}><Input type="number" min="0" max="1000000000" step="1" value={values[key] ?? ""} onChange={(event) => update(key, event.target.value)} /></Field>)}</div></EditorSection>
      <EditorActions onCancel={() => navigate(localizedPath(locale, "dashboard/study-abroad"))} cancelLabel={m.cancel} isSaving={saving} saveLabel={m.save} savingLabel={m.saving} />
    </form>
    <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker} onOpenChange={setPicker} locale={locale} dir={dir} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { setValues((current) => ({ ...current, media_id: item.id, image: item.url })); setDirty(true); }} />
  </EditorPage>;
}

export function StudyCountryEditorSkeleton({ locale, isNew = false }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  return <EditorPage title={isNew ? m.create : m.edit} description={m.description}><div role="status" aria-label={m.loading} className="space-y-5"><div className="grid gap-4 rounded-lg border border-border bg-white p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div>)}</div><div className="grid items-start gap-4 lg:grid-cols-12"><div className="space-y-5 rounded-lg border border-border bg-white p-4 sm:p-6 lg:col-span-8 xl:col-span-9"><Skeleton className="h-5 w-40" /><div className="grid grid-cols-2 gap-1 sm:grid-cols-5">{languages.map((language) => <Skeleton key={language} className="h-10 w-full" />)}</div><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-48 w-full" /></div><div className="space-y-2 rounded-lg border border-border bg-white p-4 sm:p-6 lg:col-span-4 xl:col-span-3"><Skeleton className="h-4 w-24" /><Skeleton className="h-32 w-full" /></div></div><div className="rounded-lg border border-border bg-white p-4 sm:p-6"><Skeleton className="h-5 w-40" /><div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{countryCounterKeys.map((key) => <div key={key} className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div>)}</div></div><div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-24" /></div></div></EditorPage>;
}
