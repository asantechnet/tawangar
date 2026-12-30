import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";
import { toast } from "sonner";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import {
  getAboutSettingsForEdit,
  saveAboutSettings,
} from "../../content/aboutApi";
import { homeAboutDefaults } from "../../content/homeAboutDefaults";
import { aboutIntroDefaults } from "../../content/aboutIntroDefaults";
import { getApiError } from "../../api/httpClient";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import FileField from "../components/editor/FileField";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { brandingMessages } from "../branding/brandingMessages";
import { contentLength } from "../components/editor/contentLength";
import { heroMessages } from "../../content/homeHeroMessages";
import { aboutSettingsMessages } from "../../content/aboutSettingsMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import {
  countryCounterKeys,
  countryDetailsMessages,
} from "../../content/countryDetailsMessages";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";

const languages = ["en", "fa", "ps", "tr", "de"];
const locales = [
  { code: "en", direction: "ltr", label: "English", language: "en" },
  { code: "fa", direction: "rtl", label: "Dari", language: "fa" },
  { code: "ps", direction: "rtl", label: "Pashto", language: "ps" },
  { code: "tr", direction: "ltr", label: "Türkçe", language: "tr" },
  { code: "de", direction: "ltr", label: "Deutsch", language: "de" },
];
const sections = ["home", "intro", "overview", "approach"];
const limits = { subtitle: 80, title: 80, homeParagraph: 1000, paragraph: 500 };
const fileFieldTranslations = {
  tr: {
    existingFile: "Mevcut dosya",
    existingFileMarkedForRemoval: "Mevcut görsel kayıt sırasında kaldırılacak.",
    fileTooLarge: "Dosya çok büyük.",
    fileTypeNotAllowed: "Bu dosya türüne izin verilmiyor.",
    newFile: "Yeni dosya seçildi",
    removeExistingFile: "Mevcut görseli kaldır",
    removeSelectedFile: "Seçili görseli kaldır",
    replaceFile: "Görseli değiştir",
    restoreExistingFile: "Mevcut görseli koru",
    undoRemoval: "Kaldırmayı geri al",
    selectedImagePreview: "Seçili görsel önizlemesi",
    selectFile: "Dosya seç",
    chooseMedia: "Medya kitaplığından seç",
  },
  de: {
    existingFile: "Vorhandene Datei",
    existingFileMarkedForRemoval:
      "Das vorhandene Bild wird beim Speichern entfernt.",
    fileTooLarge: "Die Datei ist zu groß.",
    fileTypeNotAllowed: "Dieser Dateityp ist nicht zulässig.",
    newFile: "Neue Datei ausgewählt",
    removeExistingFile: "Vorhandenes Bild entfernen",
    removeSelectedFile: "Ausgewähltes Bild entfernen",
    replaceFile: "Bild ersetzen",
    restoreExistingFile: "Vorhandenes Bild behalten",
    undoRemoval: "Entfernen rückgängig machen",
    selectedImagePreview: "Vorschau des ausgewählten Bildes",
    selectFile: "Datei auswählen",
    chooseMedia: "Aus der Mediathek auswählen",
  },
};

function defaults() {
  return {
    translations: Object.fromEntries(
      languages.map((language) => [
        language,
        {
          home: homeAboutDefaults[language],
          intro: aboutIntroDefaults[language],
          overview: { title: "", paragraph: "" },
          approach: { title: "", paragraph: "" },
        },
      ]),
    ),
    home_media_id: null,
    intro_media_id: null,
    overview_media_id: null,
    approach_media_id: null,
    counters: Object.fromEntries(countryCounterKeys.map((key) => [key, ""])),
  };
}

function mergeContent(data) {
  const initial = defaults();
  return {
    ...initial,
    translations: Object.fromEntries(
      languages.map((language) => [
        language,
        Object.fromEntries(
          sections.map((section) => [
            section,
            {
              ...initial.translations[language][section],
              ...data.translations?.[language]?.[section],
            },
          ]),
        ),
      ]),
    ),
    ...Object.fromEntries(
      sections.map((section) => [
        `${section}_media_id`,
        data.media_ids?.[section] ?? null,
      ]),
    ),
    counters: Object.fromEntries(
      countryCounterKeys.map((key) => [key, data.counters?.[key] ?? ""]),
    ),
  };
}

export function AboutSettingsLoading({ locale = "en" }) {
  const m = aboutSettingsMessages[locale] ?? aboutSettingsMessages.en;
  return (
    <EditorPage
      title={m.title}
      description={m.description}
      actions={<Skeleton className="h-10 w-36" />}
    >
      <div role="status" className="space-y-8" aria-busy="true">
        <span className="sr-only">{m.loading}</span>
        {sections.map((section) => (
          <div key={section} className="grid items-start gap-4 lg:grid-cols-12">
            <div className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 lg:col-span-8 xl:col-span-9">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-2 h-4 w-64 max-w-full" />
              <div className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-5">
                {languages.map((language) => (
                  <Skeleton key={language} className="h-10" />
                ))}
              </div>
              <div className="mt-5 space-y-4">
                {section === "home" && <Skeleton className="h-10 w-full" />}
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-36 w-full" />
              </div>
            </div>
            <EditorSection className="lg:col-span-4 xl:col-span-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="mt-2 h-44 w-full" />
            </EditorSection>
            {section === "intro" && (
              <EditorSection className="lg:col-span-12">
                <Skeleton className="h-5 w-40" />
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {countryCounterKeys.map((key) => (
                    <Skeleton key={key} className="h-10 w-full" />
                  ))}
                </div>
              </EditorSection>
            )}
          </div>
        ))}
      </div>
    </EditorPage>
  );
}

export default function AboutSettingsPage({ locale }) {
  const lengthMessages = heroMessages[locale] ?? heroMessages.en;
  const m = aboutSettingsMessages[locale] ?? aboutSettingsMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const counterLabels =
    countryDetailsMessages[locale] ?? countryDetailsMessages.en;
  const [status, setStatus] = useState("loading");
  const [images, setImages] = useState({});
  const [picker, setPicker] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ defaultValues: defaults() });
  const allowSavedNavigation = useUnsavedChangesWarning({ isDirty });
  const values = useWatch({ control });
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const load = async () => {
    setStatus("loading");
    try {
      const data = await getAboutSettingsForEdit();
      reset(mergeContent(data));
      setImages(data.images ?? {});
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };
  useEffect(() => {
    let active = true;
    getAboutSettingsForEdit()
      .then((data) => {
        if (!active) return;
        reset(mergeContent(data));
        setImages(data.images ?? {});
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [reset]);
  const save = async (formValues) => {
    setServerErrors({});
    try {
      const counters = Object.fromEntries(
        countryCounterKeys.map((key) => [
          key,
          formValues.counters[key] === "" || formValues.counters[key] == null
            ? null
            : Number(formValues.counters[key]),
        ]),
      );
      const data = await saveAboutSettings({ ...formValues, counters });
      reset(mergeContent(data));
      setImages(data.images ?? {});
      allowSavedNavigation();
      toast.success(m.saved);
    } catch (error) {
      const apiError = getApiError(error);
      setServerErrors(apiError.errors ?? {});
      toast.error(m.failed);
    }
  };
  if (status === "loading") return <AboutSettingsLoading locale={locale} />;
  if (status === "error")
    return (
      <EditorPage title={m.title} description={m.description}>
        <p role="alert">
          {m.loadFailed} <Button onClick={() => void load()}>{m.retry}</Button>
        </p>
      </EditorPage>
    );
  return (
    <EditorPage
      title={m.title}
      description={m.description}
      actions={
        <Button
          form="about-settings-form"
          type="submit"
          isLoading={isSubmitting}
          startIcon={<Save className="size-4" />}
        >
          {m.save}
        </Button>
      }
    >
      <form
        id="about-settings-form"
        className="space-y-8"
        onSubmit={handleSubmit(save, () => toast.error(m.invalid))}
        noValidate
      >
        {sections.map((section) => (
          <div key={section} className="grid items-start gap-4 lg:grid-cols-12">
            <LocalizedEditorFields
              title={m[section]}
              showTabLabel={false}
              locales={locales.map((item, index) => ({
                ...item,
                label: common.languages[index],
              }))}
              dir={dir}
              description={
                section === "home"
                  ? m.homeHelp
                  : section === "intro"
                    ? m.introHelp
                    : m.sectionHelp
              }
              errorLocales={languages.filter(
                (language) =>
                  Boolean(errors.translations?.[language]?.[section]) ||
                  Object.keys(serverErrors).some((key) =>
                    key.startsWith(`translations.${language}.${section}.`),
                  ),
              )}
              className="lg:col-span-8 xl:col-span-9"
            >
              {({ locale: language, direction }) => {
                const translation =
                  values.translations?.[language]?.[section] ?? {};
                const paragraphLimit =
                  section === "home" ? limits.homeParagraph : limits.paragraph;
                const fieldOptions = (limit) => ({
                  validate: (value) =>
                    !value?.trim()
                      ? section === "intro" || lengthMessages.required
                      : contentLength(value) <= limit || lengthMessages.tooLong,
                });
                const fieldError = (clientError, path, value) =>
                  clientError ||
                  (serverErrors[path]
                    ? !value?.trim()
                      ? lengthMessages.required
                      : lengthMessages.tooLong
                    : "");
                return (
                  <div className="space-y-4">
                    {section === "home" && (
                      <Field
                        label={lengthMessages.subtitle}
                        required
                        helpTextSize="counter"
                        helpText={`${contentLength(translation.subtitle)} / ${limits.subtitle} ${lengthMessages.count}`}
                        error={fieldError(
                          errors.translations?.[language]?.home?.subtitle
                            ?.message,
                          `translations.${language}.home.subtitle`,
                          translation.subtitle,
                        )}
                      >
                        <Input
                          dir={direction}
                          maxLength={limits.subtitle}
                          {...register(
                            `translations.${language}.home.subtitle`,
                            fieldOptions(limits.subtitle),
                          )}
                        />
                      </Field>
                    )}
                    <Field
                      label={lengthMessages.heading}
                      required={section !== "intro"}
                      helpTextSize="counter"
                      helpText={`${contentLength(translation.title)} / ${limits.title} ${lengthMessages.count}`}
                      error={fieldError(
                        errors.translations?.[language]?.[section]?.title
                          ?.message,
                        `translations.${language}.${section}.title`,
                        translation.title,
                      )}
                    >
                      <Input
                        dir={direction}
                        maxLength={limits.title}
                        {...register(
                          `translations.${language}.${section}.title`,
                          fieldOptions(limits.title),
                        )}
                      />
                    </Field>
                    <Field
                      label={lengthMessages.body}
                      required={section !== "intro"}
                      helpTextSize="counter"
                      helpText={`${contentLength(translation.paragraph)} / ${paragraphLimit} ${lengthMessages.count}`}
                      error={fieldError(
                        errors.translations?.[language]?.[section]?.paragraph
                          ?.message,
                        `translations.${language}.${section}.paragraph`,
                        translation.paragraph,
                      )}
                    >
                      <Textarea
                        dir={direction}
                        rows={6}
                        maxLength={paragraphLimit}
                        {...register(
                          `translations.${language}.${section}.paragraph`,
                          fieldOptions(paragraphLimit),
                        )}
                      />
                    </Field>
                  </div>
                );
              }}
            </LocalizedEditorFields>
            <EditorSection className="lg:col-span-4 xl:col-span-3 lg:self-start">
              <FileField
                label={m.image}
                dir={dir}
                messages={
                  fileFieldTranslations[locale] ??
                  (brandingMessages[locale] ?? brandingMessages.en).fileField
                }
                chooseMediaLabel={common.choose}
                previewAreaClassName="h-44"
                existingImageUrl={images[section]}
                allowRemoveExisting={Boolean(values?.[`${section}_media_id`])}
                onChooseMedia={() => setPicker(section)}
                value={{ file: null, media: null, removeExisting: false }}
                onChange={(value) => {
                  if (value.removeExisting) {
                    setValue(`${section}_media_id`, null, {
                      shouldDirty: true,
                    });
                    setImages((current) => ({ ...current, [section]: null }));
                  }
                }}
              />
            </EditorSection>
            {section === "intro" && (
              <EditorSection
                title={m.counters}
                description={m.countersHelp}
                className="lg:col-span-12"
              >
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {countryCounterKeys.map((key) => (
                    <Field
                      key={key}
                      label={counterLabels[key]}
                      error={
                        errors.counters?.[key]?.message ||
                        (serverErrors[`counters.${key}`]
                          ? lengthMessages.invalid
                          : "")
                      }
                    >
                      <Input
                        type="number"
                        min="0"
                        max="1000000000"
                        step="1"
                        {...register(`counters.${key}`, {
                          validate: (value) =>
                            value === "" ||
                            value == null ||
                            (Number.isInteger(Number(value)) &&
                              Number(value) >= 0 &&
                              Number(value) <= 1000000000) ||
                            lengthMessages.invalid,
                        })}
                      />
                    </Field>
                  ))}
                </div>
              </EditorSection>
            )}
          </div>
        ))}
      </form>
      <MediaPickerDialog
        accept=".jpg,.jpeg,.png,.webp"
        maxSizeBytes={5 * 1024 * 1024}
        open={Boolean(picker)}
        onOpenChange={(open) => {
          if (!open) setPicker(null);
        }}
        locale={locale}
        dir={dir}
        usable={(item) =>
          ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type)
        }
        onSelect={(item) => {
          if (picker) {
            setValue(`${picker}_media_id`, item.id, { shouldDirty: true });
            setImages((current) => ({ ...current, [picker]: item.url }));
          }
          setPicker(null);
        }}
      />
    </EditorPage>
  );
}
