import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { serviceIcons, serviceIconLabels } from "../../components/services/serviceIcons";
import { serviceIconNames } from "../../components/services/serviceIconNames";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import IconPicker from "../../components/ui/IconPicker";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import Textarea from "../../components/ui/Textarea";
import { getProcessStep, listProcessSteps, saveProcessStep } from "../../content/processApi";
import { processMessages } from "../../content/processMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";
import EditorActions from "../components/editor/EditorActions";
import EditorPage from "../components/editor/EditorPage";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { serviceMessages } from "./serviceMessages";

const languages = ["en", "fa", "ps", "tr", "de"];
const blank = () => ({ icon: "documentation", position: 1, translations: Object.fromEntries(languages.map((code) => [code, { title: "", description: "" }])) });

export function ProcessEditorSkeleton({ locale, id }) {
  const m = processMessages[locale] ?? processMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const field = (height = "h-10", help = false) => <div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className={`${height} w-full`} />{help && <Skeleton className="h-4 w-20" />}</div>;
  return <EditorPage title={id ? m.edit : m.create} description={m.description}><div role="status" aria-busy="true" className="space-y-5"><span className="sr-only">{(studyCountryMessages[locale] ?? studyCountryMessages.en).loading}</span><section dir={dir} className="w-full min-w-0 rounded-lg border border-border bg-white p-4 shadow-card sm:p-6"><div className="border-b border-border pb-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div className="space-y-1"><Skeleton className="h-5 w-28" /><Skeleton className="h-5 w-64 max-w-full" /></div><Skeleton className="h-4 w-16" /></div><div className="mt-4 grid grid-cols-2 rounded-md border border-border bg-surface-muted p-1 sm:grid-cols-5">{languages.map((lang) => <div className="grid min-h-10 place-items-center px-2" key={lang}><Skeleton className="h-4 w-16 max-w-full" /></div>)}</div></div><div className="grid gap-4 pt-5 sm:grid-cols-3">{field()}{field("h-10", true)}{field()}<div className="sm:col-span-3">{field("h-28", true)}</div></div></section><div className="flex justify-end gap-2"><Skeleton className="h-10 w-20" /><Skeleton className="h-10 w-28" /></div></div></EditorPage>;
}

export default function ProcessEditorPage({ locale, id }) {
  const m = processMessages[locale] ?? processMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const service = serviceMessages[locale] ?? serviceMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const navigate = useNavigate();
  const [values, setValues] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty: dirty });
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([listProcessSteps(controller.signal), id ? getProcessStep(id, controller.signal) : Promise.resolve(null)]).then(([items, item]) => {
      if (!controller.signal.aborted) { setValues(item ? { icon: item.icon, position: item.position, translations: Object.fromEntries(languages.map((lang) => [lang, { title: "", description: "", ...item.translations?.[lang] }])) } : { ...blank(), position: items.length + 1 }); setLoading(false); setLoadError(false); }
    }).catch(() => { if (!controller.signal.aborted) { setLoading(false); setLoadError(true); } });
    return () => controller.abort();
  }, [id, attempt]);
  function update(key, value) { setValues((current) => ({ ...current, [key]: value })); setDirty(true); }
  function updateTranslation(lang, key, value) { setValues((current) => ({ ...current, translations: { ...current.translations, [lang]: { ...current.translations[lang], [key]: value } } })); setDirty(true); }
  async function submit(event) {
    event.preventDefault();
    const invalid = {};
    for (const lang of languages) for (const field of ["title", "description"]) { const value = values.translations[lang][field]; if (!value.trim() || Array.from(value).length > (field === "title" ? 100 : 300)) invalid[`translations.${lang}.${field}`] = m.required; }
    if (!Number.isInteger(Number(values.position)) || Number(values.position) < 1 || Number(values.position) > 10000) invalid.position = m.required;
    setErrors(invalid);
    if (Object.keys(invalid).length) { toast.error(m.required); return; }
    setSaving(true);
    try { await saveProcessStep(id, values); setDirty(false); allowSavedNavigation(); toast.success(m.saved); navigate(localizedPath(locale, "dashboard/process")); }
    catch { toast.error(m.saveFailed); } finally { setSaving(false); }
  }
  if (loading) return <ProcessEditorSkeleton locale={locale} id={id} />;
  if (loadError) return <EditorPage title={id ? m.edit : m.create}><div role="alert">{m.failed} <Button onClick={() => { setLoading(true); setAttempt((value) => value + 1); }}>{common.retry}</Button></div></EditorPage>;
  const locales = languages.map((code, index) => ({ code, direction: ["fa", "ps"].includes(code) ? "rtl" : "ltr", label: common.languages[index] }));
  return <EditorPage title={id ? m.edit : m.create} description={m.description}><form className="space-y-5" onSubmit={submit} noValidate>
    <LocalizedEditorFields dir={dir} locales={locales} tabLabel={common.translations} description={common.translationHelp} errorLabel={m.required} errorLocales={languages.filter((lang) => Object.keys(errors).some((key) => key.startsWith(`translations.${lang}.`)))}>
      {({ locale: lang, direction }) => <div className="grid gap-4 sm:grid-cols-3">
        <Field label={m.icon} required><IconPicker value={values.icon} onChange={(value) => update("icon", value)} icons={serviceIcons} labels={serviceIconLabels} names={Object.fromEntries(Object.entries(serviceIconNames).map(([key, names]) => [key, names[locale] ?? names.en]))} searchLabel={service.iconSearch} emptyLabel={service.iconEmpty} label={m.icon} dir={dir} /></Field>
        <Field label={m.name} required error={errors[`translations.${lang}.title`]} helpText={`${Array.from(values.translations[lang].title).length} / 100`}><Input dir={direction} value={values.translations[lang].title} onChange={(event) => updateTranslation(lang, "title", event.target.value)} /></Field>
        <Field label={m.order} required error={errors.position}><Input type="number" min="1" max="10000" value={values.position} onChange={(event) => update("position", event.target.value)} /></Field>
        <div className="sm:col-span-3"><Field label={m.body} required error={errors[`translations.${lang}.description`]} helpText={`${Array.from(values.translations[lang].description).length} / 300`}><Textarea rows={4} dir={direction} value={values.translations[lang].description} onChange={(event) => updateTranslation(lang, "description", event.target.value)} /></Field></div>
      </div>}
    </LocalizedEditorFields>
    <EditorActions onCancel={() => navigate(localizedPath(locale, "dashboard/process"))} cancelLabel={common.cancel} isSaving={saving} saveLabel={common.save} savingLabel={common.saving} />
  </form></EditorPage>;
}
