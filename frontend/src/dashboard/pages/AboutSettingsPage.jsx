import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";
import { toast } from "sonner";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import { getAboutSettingsForEdit, saveAboutSettings } from "../../content/aboutApi";
import { homeAboutDefaults } from "../../content/homeAboutDefaults";
import { getApiError } from "../../api/httpClient";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileField from "../components/editor/FileField";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { brandingMessages } from "../branding/brandingMessages";

const languages = ["en", "fa", "ps", "tr", "de"];
const locales = [
  { code: "en", direction: "ltr", label: "English", language: "en" }, { code: "fa", direction: "rtl", label: "Dari", language: "fa" }, { code: "ps", direction: "rtl", label: "Pashto", language: "ps" }, { code: "tr", direction: "ltr", label: "Türkçe", language: "tr" }, { code: "de", direction: "ltr", label: "Deutsch", language: "de" },
];
const sections = ["home", "overview", "approach"];
const labels = { home: "Home Page: About Preview", overview: "About Us: First Section", approach: "About Us: Second Section" };

function defaults() {
  return {
    translations: Object.fromEntries(languages.map((language) => [language, {
      home: homeAboutDefaults[language], overview: { title: "", paragraph: "" }, approach: { title: "", paragraph: "" },
    }])),
    home_media_id: null, overview_media_id: null, approach_media_id: null,
  };
}

function mergeContent(data) {
  const initial = defaults();
  return {
    ...initial,
    translations: Object.fromEntries(languages.map((language) => [language, Object.fromEntries(sections.map((section) => [section, { ...initial.translations[language][section], ...data.translations?.[language]?.[section] }]))])),
    ...Object.fromEntries(sections.map((section) => [`${section}_media_id`, data.media_ids?.[section] ?? null])),
  };
}

export function AboutSettingsLoading() {
  return <EditorPage title="About Us" description="Loading About Us content" actions={<Skeleton className="h-10 w-36" />}><div className="space-y-6" aria-busy="true">{sections.map((section) => <Skeleton key={section} className="h-72 w-full" />)}</div></EditorPage>;
}

export default function AboutSettingsPage({ locale }) {
  const [status, setStatus] = useState("loading");
  const [images, setImages] = useState({});
  const [picker, setPicker] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting } } = useForm({ defaultValues: defaults() });
  const values = useWatch({ control });
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const load = async () => {
    setStatus("loading");
    try { const data = await getAboutSettingsForEdit(); reset(mergeContent(data)); setImages(data.images ?? {}); setStatus("ready"); } catch { setStatus("error"); }
  };
  useEffect(() => {
    let active = true;
    getAboutSettingsForEdit().then((data) => {
      if (!active) return;
      reset(mergeContent(data));
      setImages(data.images ?? {});
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; };
  }, [reset]);
  const save = async (formValues) => {
    setServerErrors({});
    try { const data = await saveAboutSettings(formValues); reset(mergeContent(data)); setImages(data.images ?? {}); toast.success("About content saved"); }
    catch (error) { const apiError = getApiError(error); setServerErrors(apiError.errors); toast.error(apiError.message || "Could not save About content"); }
  };
  if (status === "loading") return <AboutSettingsLoading />;
  if (status === "error") return <EditorPage title="About Us" description="Edit the home preview and About Us page sections."><p role="alert">Could not load About content. <Button onClick={() => void load()}>Retry</Button></p></EditorPage>;
  return <EditorPage title="About Us" description="Edit the Home preview and both About Us page sections in all five languages." actions={<Button form="about-settings-form" type="submit" isLoading={isSubmitting} startIcon={<Save className="size-4" />}>Save all sections</Button>}>
    <form id="about-settings-form" className="space-y-8" onSubmit={handleSubmit(save)} noValidate>
      {sections.map((section) => <div key={section} className="grid items-start gap-4 lg:grid-cols-12">
        <LocalizedEditorFields title={labels[section]} showTabLabel={false} locales={locales} dir={dir} description={section === "home" ? "Subtitle, title and description shown on the Home page." : "Content shown on the About Us page."} errorLocales={languages.filter((language) => Boolean(errors.translations?.[language]?.[section]) || Object.keys(serverErrors).some((key) => key.startsWith(`translations.${language}.${section}.`)))} className="lg:col-span-8 xl:col-span-9">
          {({ locale: language }) => <div className="space-y-4">
            {section === "home" && <Field label="Subtitle" required error={errors.translations?.[language]?.home?.subtitle?.message || serverErrors[`translations.${language}.home.subtitle`]?.[0]}><Input {...register(`translations.${language}.home.subtitle`, { required: "This field is required", maxLength: 80 })} /></Field>}
            <Field label="Title" required error={errors.translations?.[language]?.[section]?.title?.message || serverErrors[`translations.${language}.${section}.title`]?.[0]}><Input {...register(`translations.${language}.${section}.title`, { required: "This field is required", maxLength: 80 })} /></Field>
            <Field label="Description" required error={errors.translations?.[language]?.[section]?.paragraph?.message || serverErrors[`translations.${language}.${section}.paragraph`]?.[0]}><Textarea rows={6} {...register(`translations.${language}.${section}.paragraph`, { required: "This field is required", maxLength: { value: section === "home" ? 1000 : 500, message: "Description is too long" } })} /></Field>
          </div>}
        </LocalizedEditorFields>
        <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start"><FileField label="Image" dir={dir} messages={brandingMessages[locale]?.fileField} chooseMediaLabel="Choose from Media Library" previewAreaClassName="h-44" existingImageUrl={images[section]} allowRemoveExisting={Boolean(values?.[`${section}_media_id`])} onChooseMedia={() => setPicker(section)} value={{ file: null, media: null, removeExisting: false }} onChange={(value) => { if (value.removeExisting) setValue(`${section}_media_id`, null, { shouldDirty: true }); }} /></EditorSection>
      </div>)}
    </form>
    <MediaPickerDialog accept=".jpg,.jpeg,.png,.webp" maxSizeBytes={5 * 1024 * 1024} open={Boolean(picker)} onOpenChange={(open) => { if (!open) setPicker(null); }} locale={locale} dir={dir} usable={(item) => ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)} onSelect={(item) => { if (picker) { setValue(`${picker}_media_id`, item.id, { shouldDirty: true }); setImages((current) => ({ ...current, [picker]: item.url })); } setPicker(null); }} />
  </EditorPage>;
}
