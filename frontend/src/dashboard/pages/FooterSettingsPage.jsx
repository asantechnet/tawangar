import { contentLength } from "../components/editor/contentLength";
import { useEffect, useRef, useState } from "react";
import { heroMessages } from "../../content/homeHeroMessages";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { getApiError } from "../../api/httpClient";
import { saveFooterSettings } from "../../content/footerSettingsApi";
import { cleanGoogleMapsEmbed } from "../../content/googleMapsEmbed";
import { mapMessages } from "../../content/mapMessages";
import { phoneDigits, socialNetworks, useFooterSettings } from "../../content/footerSettingsContext";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Textarea from "../../components/ui/Textarea";
import Skeleton from "../../components/ui/Skeleton";
import LocationMap from "../../components/contact/LocationMap";
import EditorPage from "../components/editor/EditorPage";
import EditorSection from "../components/editor/EditorSection";
import LocalizedEditorFields from "../components/editor/LocalizedEditorFields";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import { editorLocales } from "../components/editor/editorLocales";

const copy = {
 en: { title: "Footer", intro: "Manage the shared contact details and footer content shown on the website.", localized: "Footer and contact details", language: "Content language", help: "Edit all three languages. The description is limited to 200 characters.", description: "Footer description", address: "Address", contact: "Contact details", phone: "Phone number", phoneHelp: "Include the country code, for example +93.", whatsappPhone: "WhatsApp phone number", email: "Email address", social: "Social links", socialHelp: "Optional. Enter a full http:// or https:// URL.", logo: "Logo", logoHelp: "The logo is managed in Branding settings.", save: "Save changes", saving: "Saving", saved: "Footer settings saved", failed: "Could not save footer settings", loadFailed: "Could not load footer settings", retry: "Retry", required: "This field is required", length: "Maximum length exceeded", invalidPhone: "Enter an international number with 8 to 15 digits and a leading +.", invalidEmail: "Enter a valid email address.", invalidUrl: "Enter a valid http:// or https:// URL.", discard: "You have unsaved changes. Leave this page?", loading: "Loading", errors: "Please correct the highlighted fields in each language." },
 fa: { title: "پاورقی", intro: "محتوای پاورقی و اطلاعات تماس مشترک سایت را ویرایش کنید.", localized: "پاورقی و اطلاعات تماس", language: "زبان محتوا", help: "هر سه زبان را ویرایش کنید. توضیحات حداکثر ۲۰۰ نویسه است.", description: "توضیحات پاورقی", address: "آدرس", contact: "اطلاعات تماس", phone: "شماره تلفن", phoneHelp: "کد کشور، مانند +93، را وارد کنید.", whatsappPhone: "شماره واتساپ", email: "آدرس ایمیل", social: "پیوندهای اجتماعی", socialHelp: "اختیاری؛ آدرس کامل http:// یا https:// را وارد کنید.", logo: "لوگو", logoHelp: "لوگو در تنظیمات برند مدیریت می‌شود.", save: "ذخیره تغییرات", saving: "در حال ذخیره", saved: "تنظیمات پاورقی ذخیره شد", failed: "ذخیره تنظیمات انجام نشد", loadFailed: "بارگذاری تنظیمات انجام نشد", retry: "تلاش دوباره", required: "این قسمت ضروری است", length: "طول مجاز بیشتر شده است", invalidPhone: "شماره بین‌المللی با + و ۸ تا ۱۵ رقم وارد کنید.", invalidEmail: "آدرس ایمیل معتبر وارد کنید.", invalidUrl: "یک آدرس معتبر http:// یا https:// وارد کنید.", discard: "تغییرات ذخیره نشده دارید. صفحه را ترک می‌کنید؟", loading: "در حال بارگذاری", errors: "لطفاً قسمت‌های مشخص‌شده را در هر زبان اصلاح کنید." },
 ps: { title: "پاورقی", intro: "د وېبپاڼې د پاورقۍ منځپانګه او د اړیکې ګډ معلومات سم کړئ.", localized: "پاورقی او د اړیکې معلومات", language: "د منځپانګې ژبه", help: "ټولې درې ژبې سمې کړئ. تشریح تر ۲۰۰ تورو محدوده ده.", description: "د پاورقۍ تشریح", address: "پته", contact: "د اړیکې معلومات", phone: "د ټیلیفون شمېره", phoneHelp: "د هېواد کوډ لکه +93 شامل کړئ.", whatsappPhone: "د واټساپ شمېره", email: "برېښنالیک پته", social: "د ټولنیزو رسنیو لینکونه", socialHelp: "اختیاري؛ بشپړ http:// یا https:// لینک ولیکئ.", logo: "لوګو", logoHelp: "لوګو د نښې په تنظیماتو کې اداره کېږي.", save: "بدلونونه خوندي کړئ", saving: "خوندي کېږي", saved: "د پاورقۍ تنظیمات خوندي شول", failed: "تنظیمات خوندي نه شول", loadFailed: "تنظیمات پورته نه شول", retry: "بیا هڅه", required: "دا برخه اړینه ده", length: "له ټاکلې اوږدوالي زیاته ده", invalidPhone: "نړیواله شمېره له + او ۸ تر ۱۵ شمېرو سره ولیکئ.", invalidEmail: "باوري برېښنالیک پته ولیکئ.", invalidUrl: "باوري http:// یا https:// لینک ولیکئ.", discard: "ناخوندي بدلونونه لرئ. پاڼه پرېږدئ؟", loading: "پورته کېږي", errors: "مهرباني وکړئ په هره ژبه کې نښه شوې برخې سمې کړئ." },
 tr: { title: "Alt bilgi", intro: "Web sitesinin alt bilgi içeriğini ve iletişim bilgilerini yönetin.", localized: "Alt bilgi ve iletişim", language: "İçerik dili", help: "Beş dili düzenleyin. Açıklama 200 karakterle sınırlıdır.", description: "Alt bilgi açıklaması", address: "Adres", contact: "İletişim bilgileri", phone: "Telefon numarası", whatsappPhone: "WhatsApp numarası", email: "E-posta adresi", social: "Sosyal medya bağlantıları", socialHelp: "İsteğe bağlı. Tam bir http:// veya https:// adresi girin.", save: "Değişiklikleri kaydet", saving: "Kaydediliyor", saved: "Alt bilgi kaydedildi", failed: "Alt bilgi kaydedilemedi", loadFailed: "Alt bilgi yüklenemedi", retry: "Tekrar dene", required: "Bu alan zorunludur", length: "Karakter sınırı aşıldı", invalidPhone: "+ ile başlayan 8–15 haneli uluslararası numara girin.", invalidEmail: "Geçerli bir e-posta adresi girin.", invalidUrl: "Geçerli bir http:// veya https:// adresi girin.", discard: "Kaydedilmemiş değişiklikleriniz var. Sayfadan ayrılsın mı?", loading: "Yükleniyor", errors: "Lütfen her dilde işaretli alanları düzeltin." },
 de: { title: "Fußzeile", intro: "Verwalten Sie die Fußzeile und die gemeinsamen Kontaktdaten.", localized: "Fußzeile und Kontakt", language: "Inhaltssprache", help: "Bearbeiten Sie alle fünf Sprachen. Die Beschreibung ist auf 200 Zeichen begrenzt.", description: "Beschreibung der Fußzeile", address: "Adresse", contact: "Kontaktdaten", phone: "Telefonnummer", whatsappPhone: "WhatsApp-Nummer", email: "E-Mail-Adresse", social: "Social-Media-Links", socialHelp: "Optional. Geben Sie eine vollständige http://- oder https://-Adresse ein.", save: "Änderungen speichern", saving: "Wird gespeichert", saved: "Fußzeile gespeichert", failed: "Fußzeile konnte nicht gespeichert werden", loadFailed: "Fußzeile konnte nicht geladen werden", retry: "Erneut versuchen", required: "Dieses Feld ist erforderlich", length: "Zeichenlimit überschritten", invalidPhone: "Geben Sie eine internationale Nummer mit + und 8 bis 15 Ziffern ein.", invalidEmail: "Geben Sie eine gültige E-Mail-Adresse ein.", invalidUrl: "Geben Sie eine gültige http://- oder https://-Adresse ein.", discard: "Sie haben ungespeicherte Änderungen. Seite verlassen?", loading: "Wird geladen", errors: "Bitte korrigieren Sie die markierten Felder in allen Sprachen." },
};
const languages = ["en", "fa", "ps", "tr", "de"];
const languageNames = { en: ["English", "Dari", "Pashto", "Turkish", "German"], fa: ["انگلیسی", "دری", "پشتو", "ترکی", "آلمانی"], ps: ["انګلیسي", "دري", "پښتو", "ترکي", "الماني"], tr: ["İngilizce", "Darice", "Peştuca", "Türkçe", "Almanca"], de: ["Englisch", "Dari", "Paschtu", "Türkisch", "Deutsch"] };
const footerLocales = [...editorLocales, { code: "tr", direction: "ltr", language: "tr" }, { code: "de", direction: "ltr", language: "de" }];
function validUrl(value) { if (!value) return true; try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname); } catch { return false; } }
export function FooterSettingsLoading({ locale }) {
 const m = copy[locale] ?? copy.en;
 return <EditorPage title={m.title} description={m.intro} actions={<Skeleton className="h-10 w-36" />}>
  <div aria-busy="true" role="status" className="space-y-6">
   <span className="sr-only">{m.loading}</span>
   <div className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6">
    <div className="border-b border-border pb-4"><Skeleton className="h-5 w-48" /><Skeleton className="mt-2 h-4 w-full max-w-md" /><div className="mt-4 grid grid-cols-2 gap-2 rounded-md border border-border bg-surface-muted p-1 sm:grid-cols-5">{languages.map((language) => <Skeleton key={language} className="h-10 w-full" />)}</div></div>
    <div className="space-y-4 pt-5"><div className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-24 w-full" /></div><div className="grid gap-4 md:grid-cols-12"><div className="space-y-2 md:col-span-6"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div><div className="space-y-2 md:col-span-6"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div></div><div className="grid gap-4 md:grid-cols-12"><div className="space-y-2 md:col-span-6"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div><div className="space-y-2 md:col-span-6"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div></div></div>
   </div>
   <div className="rounded-lg border border-border bg-white p-4 shadow-card sm:p-6"><div className="border-b border-border pb-4"><Skeleton className="h-5 w-32" /><Skeleton className="mt-2 h-4 w-full max-w-md" /></div><div className="grid gap-5 pt-5 sm:grid-cols-2">{socialNetworks.map(({ key }) => <div className="space-y-2" key={key}><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-full" /></div>)}</div></div>
   <EditorSection><Skeleton className="h-5 w-40" /><Skeleton className="mt-2 h-4 w-full max-w-md" /><Skeleton className="mt-5 h-4 w-32" /><Skeleton className="mt-2 h-20 w-full" /><Skeleton className="mt-5 h-64 w-full" /></EditorSection>
  </div>
 </EditorPage>;
}
export default function FooterSettingsPage({ locale }) {
 const m = copy[locale] ?? copy.en;
 const map = mapMessages[locale] ?? mapMessages.en;
 const { settings, status, refresh, update } = useFooterSettings();
 const [serverErrors, setServerErrors] = useState({});
 const [message, setMessage] = useState("");
 const initialized = useRef(false);
 const { register, handleSubmit, reset, setValue, control, formState: { errors, isDirty, isSubmitting } } = useForm({ shouldFocusError: false });
 const values = useWatch({ control });
 const lengthMessages = heroMessages[locale] ?? heroMessages.en;
 useUnsavedChangesWarning({ isDirty, message: m.discard });
 useEffect(() => { if (settings && !initialized.current) { reset(settings); initialized.current = true; } }, [settings, reset]);
 async function save(values) {
   setServerErrors({}); setMessage("");
   try { const data = await saveFooterSettings({ ...values, map_embed_url: cleanGoogleMapsEmbed(values.map_embed_url) }); update(data); reset(data); toast.success(m.saved); }
   catch (error) { const result = getApiError(error); setServerErrors(result.errors); setMessage(m.failed); toast.error(m.failed); }
 }
 if (status === "loading" || (status === "ready" && !settings)) return <FooterSettingsLoading locale={locale} />;
 if (status === "error" && !settings) return <EditorPage title={m.title} description={m.intro}><div role="alert">{m.loadFailed} <Button onClick={() => void refresh()}>{m.retry}</Button></div></EditorPage>;
 const fieldError = (name) => serverErrors[name]?.[0];
 return <EditorPage title={m.title} description={m.intro} actions={<Button form="footer-settings-form" type="submit" isLoading={isSubmitting} disabled={isSubmitting} loadingLabel={m.saving} startIcon={<Save className="size-4" />}>{m.save}</Button>}>
  <form id="footer-settings-form" noValidate className="space-y-6" onSubmit={handleSubmit(save, () => setMessage(m.errors))}>
   {message && <div aria-live="polite" className="text-sm text-muted">{message}</div>}
   <LocalizedEditorFields title={m.localized} showTabLabel={false} tabLabel={m.language} description={locale === "en" ? "Edit all five languages. The description is limited to 200 characters." : locale === "fa" ? "هر پنج زبان را ویرایش کنید. توضیحات حداکثر ۲۰۰ نویسه است." : locale === "ps" ? "ټولې پنځه ژبې سمې کړئ. تشریح تر ۲۰۰ تورو محدوده ده." : m.help} locales={footerLocales.map((item, index) => ({ ...item, label: (languageNames[locale] ?? languageNames.en)[index] }))} dir={locale === "fa" || locale === "ps" ? "rtl" : "ltr"} errorLabel={m.errors} errorLocales={languages.filter((lang) => errors.translations?.[lang] || Object.keys(serverErrors).some((key) => key.startsWith(`translations.${lang}.`)))}>
    {({ locale: lang, isActive }) => <div className="space-y-4">
     <Field label={m.description} required helpTextSize="counter" helpText={`${contentLength(values?.translations?.[lang]?.description)} / 200 ${lengthMessages.count}`} error={errors.translations?.[lang]?.description?.message || (fieldError(`translations.${lang}.description`) && lengthMessages.tooLong)}><Textarea rows={3} {...register(`translations.${lang}.description`, { validate: (v) => !!v?.trim() && (contentLength(v) <= 200 || m.length) || m.required })} /></Field>
     <div className="grid gap-4 md:grid-cols-12">
      <div className="md:col-span-6"><Field label={m.address} required error={errors.translations?.[lang]?.address?.message || fieldError(`translations.${lang}.address`)}><Input {...register(`translations.${lang}.address`, { validate: (v) => !!v?.trim() && (Array.from(v).length <= 255 || m.length) || m.required })} /></Field></div>
      {isActive && <div className="md:col-span-6"><Field label={m.email} required error={errors.email?.message || fieldError("email")}><Input dir="ltr" type="email" autoComplete="email" {...register("email", { required: m.required, maxLength: { value: 255, message: m.length }, pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: m.invalidEmail } })} /></Field></div>}
     </div>
     {isActive && <div className="grid gap-4 md:grid-cols-12">
      <div className="md:col-span-6"><Field label={m.phone} required error={errors.phone?.message || fieldError("phone")}><Input dir="ltr" type="tel" autoComplete="tel" {...register("phone", { required: m.required, validate: (v) => /^\+[1-9][0-9 ()-]{7,28}$/.test(v) && phoneDigits(v).length >= 8 && phoneDigits(v).length <= 15 || m.invalidPhone })} /></Field></div>
      <div className="md:col-span-6"><Field label={m.whatsappPhone} error={errors.whatsapp_phone?.message || fieldError("whatsapp_phone")}><Input dir="ltr" type="tel" autoComplete="tel" {...register("whatsapp_phone", { validate: (v) => !v || (/^\+[1-9][0-9 ()-]{7,28}$/.test(v) && phoneDigits(v).length >= 8 && phoneDigits(v).length <= 15) || m.invalidPhone })} /></Field></div>
     </div>}
    </div>}
   </LocalizedEditorFields>
   <EditorSection title={m.social} description={m.socialHelp}><div className="grid gap-5 sm:grid-cols-2">{socialNetworks.map(({ key, label }) => <Field key={key} label={label} error={errors[key]?.message || fieldError(key)}><Input dir="ltr" type="url" {...register(key, { validate: (v) => validUrl(v) && (!v || v.length <= 2048) || m.invalidUrl })} /></Field>)}</div></EditorSection>
   <EditorSection title={map.field} description={map.help}><Field label={map.field} error={errors.map_embed_url?.message || (fieldError("map_embed_url") && map.invalid)}><Textarea dir="ltr" rows={3} {...register("map_embed_url", { validate: (value) => !value?.trim() || Boolean(cleanGoogleMapsEmbed(value)) || map.invalid, onBlur: (event) => { const clean = cleanGoogleMapsEmbed(event.target.value); if (clean) setValue("map_embed_url", clean, { shouldDirty: true, shouldValidate: true }); } })} /></Field><div className="mt-5"><h3 className="mb-3 text-sm font-bold text-ink">{map.preview}</h3>{cleanGoogleMapsEmbed(values?.map_embed_url) ? <LocationMap url={cleanGoogleMapsEmbed(values.map_embed_url)} title={map.preview} className="!h-64" /> : <div className="grid h-64 place-items-center rounded-lg bg-surface-muted px-5 text-center text-sm text-muted">{map.empty}</div>}</div></EditorSection>
  </form>
 </EditorPage>;
}
