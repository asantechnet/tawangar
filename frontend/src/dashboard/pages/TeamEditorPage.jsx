import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import { getTeamMember, listTeamMembers, saveTeamMember } from "../../content/teamApi";
import { teamMessages } from "../../content/teamMessages";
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
const blank = () => ({ media_id: null, image: null, phone: "", instagram: "", linkedin: "", email: "", position: 1, translations: Object.fromEntries(languages.map((code) => [code, { name: "", role: "" }])) });

export function TeamMemberEditorSkeleton({ locale, isNew }) {
  const m = teamMessages[locale] ?? teamMessages.en;
  return <EditorPage title={isNew ? m.create : m.edit} description={m.description}><div role="status" aria-busy="true" className="space-y-5"><span className="sr-only">{m.loading}</span><div className="grid items-start gap-4 lg:grid-cols-12"><div className="rounded-lg border border-border bg-white p-4 shadow-[0_4px_20px_rgba(0,0,0,0.08)] sm:p-6 lg:col-span-8 xl:col-span-9"><Skeleton className="h-5 w-32" /><Skeleton className="mt-2 h-4 w-64 max-w-full" /><div className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-5">{languages.map((lang) => <Skeleton key={lang} className="h-10" />)}</div><div className="mt-5 grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((key) => <div className="space-y-2" key={key}><Skeleton className="h-4 w-28" /><Skeleton className="h-10 w-full" /></div>)}</div></div><EditorSection className="lg:col-span-4 xl:col-span-3 !shadow-[0_4px_20px_rgba(0,0,0,0.08)]"><div className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-44 w-full" /></div></EditorSection></div><EditorSection className="!shadow-[0_4px_20px_rgba(0,0,0,0.08)]"><div className="grid gap-4 sm:grid-cols-2">{[0, 1, 2, 3].map((key) => <div className="space-y-2" key={key}><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div>)}</div></EditorSection><div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-24" /></div></div></EditorPage>;
}

export default function TeamMemberEditorPage({ locale, id }) {
  const m = teamMessages[locale] ?? teamMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [values, setValues] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty });
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([listTeamMembers({ page: 1 }, controller.signal), id ? getTeamMember(id, controller.signal) : Promise.resolve(null)]).then(([list, item]) => {
      if (!controller.signal.aborted) { setValues(item ? { media_id: item.media_id, image: item.image, phone: item.phone ?? "", instagram: item.instagram ?? "", linkedin: item.linkedin ?? "", email: item.email ?? "", position: item.position, translations: Object.fromEntries(languages.map((lang) => [lang, { name: "", role: "", ...item.translations?.[lang] }])) } : { ...blank(), position: list.meta.total + 1 }); setLoading(false); setLoadError(false); }
    }).catch(() => { if (!controller.signal.aborted) { setLoading(false); setLoadError(true); } });
    return () => controller.abort();
  }, [id, attempt]);
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); setDirty(true); }
  function updateTranslation(lang, key, value) { setValues((current) => ({ ...current, translations: { ...current.translations, [lang]: { ...current.translations[lang], [key]: value } } })); setDirty(true); }
  async function submit(event) {
    event.preventDefault();
    const invalid = {};
    if (!Number.isInteger(Number(values.position)) || Number(values.position) < 1 || Number(values.position) > 10000) invalid.position = m.required;
    for (const lang of languages) for (const field of ["name", "role"]) if (Array.from(values.translations[lang][field] ?? "").length > 100) invalid[`translations.${lang}.${field}`] = m.required;
    setErrors(invalid);
    if (Object.keys(invalid).length) { toast.error(m.required); return; }
    setSaving(true);
    try { await saveTeamMember(id, { media_id: values.media_id, phone: values.phone || null, instagram: values.instagram || null, linkedin: values.linkedin || null, email: values.email || null, position: Number(values.position), translations: values.translations }); setDirty(false); allowSavedNavigation(); toast.success(m.saved); navigate(localizedPath(locale, "dashboard/team-members")); }
    catch (error) { const api = getApiError(error); setErrors(Object.fromEntries(Object.entries(api.errors ?? {}).map(([key, messages]) => [key, messages[0]]))); toast.error(m.saveFailed); } finally { setSaving(false); }
  }
  if (loading) return <TeamMemberEditorSkeleton locale={locale} isNew={!id} />;
  if (loadError) return <EditorPage title={id ? m.edit : m.create}><div role="alert">{m.failed} <Button onClick={() => { setLoading(true); setAttempt((value) => value + 1); }}>{common.retry}</Button></div></EditorPage>;
  const locales = languages.map((code, index) => ({ code, direction: ["fa", "ps"].includes(code) ? "rtl" : "ltr", label: common.languages[index] }));
  return <EditorPage title={id ? m.edit : m.create} description={m.description}><form className="space-y-5" onSubmit={submit} noValidate>
    <div className="grid items-start gap-4 lg:grid-cols-12"><LocalizedEditorFields className="lg:col-span-8 xl:col-span-9 !shadow-[0_4px_20px_rgba(0,0,0,0.08)]" dir={dir} locales={locales} tabLabel={common.translations} description={m.description} errorLabel={m.required} errorLocales={languages.filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))}>
      {({ locale: lang, direction }) => <div className="grid gap-4 sm:grid-cols-3"><Field label={m.name} helpText={`${Array.from(values.translations[lang].name ?? "").length} / 100`} error={errors[`translations.${lang}.name`]}><Input dir={direction} value={values.translations[lang].name ?? ""} onChange={(event) => updateTranslation(lang, "name", event.target.value)} /></Field><Field label={m.role} helpText={`${Array.from(values.translations[lang].role ?? "").length} / 100`} error={errors[`translations.${lang}.role`]}><Input dir={direction} value={values.translations[lang].role ?? ""} onChange={(event) => updateTranslation(lang, "role", event.target.value)} /></Field><Field label={m.order} required error={errors.position}><Input type="number" min="1" max="10000" value={values.position} onChange={(event) => update("position", event.target.value)} /></Field></div>}
    </LocalizedEditorFields><EditorSection className="lg:col-span-4 xl:col-span-3 !shadow-[0_4px_20px_rgba(0,0,0,0.08)]"><FileField label={m.image} previewAreaClassName="h-44" messages={(brandingMessages[locale] ?? brandingMessages.en).fileField} chooseMediaLabel={common.choose} existingImageUrl={values.image} allowRemoveExisting={Boolean(values.media_id)} error={errors.media_id} onChooseMedia={() => setPicker(true)} value={{ file: null, media: null, removeExisting: false }} onChange={(value) => { if (value.removeExisting) { setValues((current) => ({ ...current, media_id: null, image: null })); setDirty(true); } }} /></EditorSection></div>
    <EditorSection className="!shadow-[0_4px_20px_rgba(0,0,0,0.08)]"><div className="grid gap-4 sm:grid-cols-2">{["phone", "instagram", "linkedin", "email"].map((key) => <Field key={key} label={{ phone: m.phone, instagram: "Instagram", linkedin: "LinkedIn", email: m.email }[key]} error={errors[key]}><Input dir="ltr" type={key === "email" ? "email" : key === "phone" ? "tel" : "url"} maxLength={key === "email" ? 254 : key === "phone" ? 30 : 2048} value={values[key]} onChange={(event) => update(key, event.target.value)} /></Field>)}</div></EditorSection>
    <EditorActions onCancel={() => navigate(localizedPath(locale, "dashboard/team-members"))} cancelLabel={common.cancel} isSaving={saving} saveLabel={common.save} savingLabel={common.saving} />
  </form><MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={picker} onOpenChange={setPicker} locale={locale} dir={dir} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { setValues((current) => ({ ...current, media_id: item.id, image: item.url })); setDirty(true); setPicker(false); setErrors((current) => ({ ...current, media_id: undefined })); }} /></EditorPage>;
}
