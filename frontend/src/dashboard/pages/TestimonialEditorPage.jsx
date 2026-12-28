import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import { getTestimonial, saveTestimonial } from "../../content/testimonialsApi";
import { testimonialMessages } from "../../content/testimonialMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import { brandingMessages } from "../branding/brandingMessages";
import EditorActions from "../components/editor/EditorActions";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileField from "../components/editor/FileField";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import MediaPickerDialog from "../media/MediaPickerDialog";

const languages = ["en", "fa", "ps", "tr", "de"];
const blank = () => ({ media_id: null, image: null, translations: Object.fromEntries(languages.map((code) => [code, { name: "", description: "" }])) });

export function TestimonialEditorSkeleton({ locale, isNew }) {
  const m = testimonialMessages[locale] ?? testimonialMessages.en;
  return <EditorPage title={isNew ? m.create : m.edit} description={m.description}><div role="status" aria-busy="true" className="space-y-5"><span className="sr-only">{m.loading}</span><div className="grid items-start gap-4 lg:grid-cols-12"><div className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 lg:col-span-8 xl:col-span-9"><Skeleton className="h-5 w-32" /><Skeleton className="mt-2 h-4 w-64 max-w-full" /><div className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-5">{languages.map((lang) => <Skeleton key={lang} className="h-10" />)}</div><div className="mt-5 space-y-4"><div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div><div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-28 w-full" /></div></div></div><EditorSection className="lg:col-span-4 xl:col-span-3"><div className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-44 w-full" /></div></EditorSection></div><div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-24" /></div></div></EditorPage>;
}

export default function TestimonialEditorPage({ locale, id }) {
  const m = testimonialMessages[locale] ?? testimonialMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [values, setValues] = useState(blank);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty });
  useEffect(() => { if (!id) return undefined; const controller = new AbortController(); getTestimonial(id, controller.signal).then((item) => { if (!controller.signal.aborted) { setValues({ media_id: item.media_id, image: item.image, translations: Object.fromEntries(languages.map((lang) => [lang, { name: "", description: "", ...item.translations?.[lang] }])) }); setLoading(false); setLoadError(false); } }).catch(() => { if (!controller.signal.aborted) { setLoading(false); setLoadError(true); } }); return () => controller.abort(); }, [id, attempt]);
  function updateTranslation(lang, field, value) { setValues((current) => ({ ...current, translations: { ...current.translations, [lang]: { ...current.translations[lang], [field]: value } } })); setDirty(true); }
  async function submit(event) {
    event.preventDefault();
    const invalid = {};
    if (!["name", "description"].every((field) => languages.some((lang) => values.translations[lang][field]?.trim()))) invalid.translations = m.required;
    for (const lang of languages) for (const field of ["name", "description"]) if (Array.from(values.translations[lang][field] ?? "").length > (field === "name" ? 100 : 2000)) invalid[`translations.${lang}.${field}`] = m.required;
    setErrors(invalid);
    if (Object.keys(invalid).length) { toast.error(m.required); return; }
    setSaving(true);
    try { await saveTestimonial(id, { media_id: values.media_id, translations: values.translations }); setDirty(false); allowSavedNavigation(); toast.success(m.saved); navigate(localizedPath(locale, "dashboard/testimonial")); }
    catch (error) { const api = getApiError(error); setErrors(Object.fromEntries(Object.entries(api.errors ?? {}).map(([key, messages]) => [key, messages[0]]))); toast.error(m.saveFailed); } finally { setSaving(false); }
  }
  if (loading) return <TestimonialEditorSkeleton locale={locale} isNew={!id} />;
  if (loadError) return <EditorPage title={id ? m.edit : m.create}><div role="alert">{m.failed} <Button onClick={() => { setLoading(true); setAttempt((value) => value + 1); }}>{common.retry}</Button></div></EditorPage>;
  const locales = languages.map((code, index) => ({ code, direction: ["fa", "ps"].includes(code) ? "rtl" : "ltr", label: common.languages[index] }));
  return <EditorPage title={id ? m.edit : m.create} description={m.description}><form className="space-y-5" onSubmit={submit} noValidate>
    <div className="grid items-start gap-4 lg:grid-cols-12"><LocalizedEditorFields className="lg:col-span-8 xl:col-span-9" dir={dir} locales={locales} tabLabel={common.translations} description={m.help} errorLabel={m.required} errorLocales={languages.filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))}>
      {({ locale: lang, direction }) => <div className="space-y-4"><Field label={m.name} helpText={`${Array.from(values.translations[lang].name ?? "").length} / 100`} error={errors[`translations.${lang}.name`]}><Input dir={direction} value={values.translations[lang].name ?? ""} onChange={(event) => updateTranslation(lang, "name", event.target.value)} /></Field><Field label={m.body} helpText={`${Array.from(values.translations[lang].description ?? "").length} / 2000`} error={errors[`translations.${lang}.description`]}><Textarea rows={5} dir={direction} value={values.translations[lang].description ?? ""} onChange={(event) => updateTranslation(lang, "description", event.target.value)} /></Field>{errors.translations && <p role="alert" className="text-xs text-red-600">{m.required}</p>}</div>}
    </LocalizedEditorFields><EditorSection className="lg:col-span-4 xl:col-span-3"><FileField label={m.image} previewAreaClassName="h-44" messages={(brandingMessages[locale] ?? brandingMessages.en).fileField} chooseMediaLabel={common.choose} existingImageUrl={values.image} allowRemoveExisting={Boolean(values.media_id)} error={errors.media_id} onChooseMedia={() => setPicker(true)} value={{ file: null, media: null, removeExisting: false }} onChange={(value) => { if (value.removeExisting) { setValues((current) => ({ ...current, media_id: null, image: null })); setDirty(true); } }} /></EditorSection></div>
    <EditorActions onCancel={() => navigate(localizedPath(locale, "dashboard/testimonial"))} cancelLabel={common.cancel} isSaving={saving} saveLabel={common.save} savingLabel={common.saving} />
  </form><MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker} onOpenChange={setPicker} locale={locale} dir={dir} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { setValues((current) => ({ ...current, media_id: item.id, image: item.url })); setDirty(true); setPicker(false); setErrors((current) => ({ ...current, media_id: undefined })); }} /></EditorPage>;
}
