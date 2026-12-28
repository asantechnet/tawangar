import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import { phoneDigits, useFooterSettings } from "../../content/footerSettingsContext";


export default function ContactForm() {
  const { t, i18n } = useTranslation();
  const { settings, status, refresh } = useFooterSettings();
  const whatsappNumber = phoneDigits(settings?.whatsapp_phone);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  useEffect(() => {
    if (!isSubmitted) return undefined;
    const timeoutId = window.setTimeout(() => setIsSubmitted(false), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [isSubmitted]);

  function onSubmit(data) {
    if (status !== "ready" || !settings?.is_configured || !whatsappNumber) return;
    const message = [
      t("contact.whatsappGreeting"),
      "",
      `*${t("contact.fullName")}:* ${data.fullName}`,
      `*${t("contact.phone")}:* ${data.phone}`,
      `*${t("contact.email")}:* ${data.email}`,
      `*${t("contact.message")}:* ${data.message || t("contact.notProvided")}`,
    ].join("\n");

    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    setIsSubmitted(true);
    reset();
  }


  return (
    <section className="bg-white px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="mx-auto rounded-[1.5rem] bg-brand-primary/5 p-5 sm:p-10 lg:p-14">
          <div className="mx-auto rounded-2xl bg-white p-6 sm:p-10 lg:p-12">
            <div className="mb-8 border-b border-brand-primary/10 pb-6"><h2 className="font-heading text-xl font-bold leading-tight text-brand-primary sm:text-2xl lg:text-3xl">{t("contact.imageCalloutTitle")}</h2><p className="mt-3 text-base leading-7 text-muted">{t("contact.imageCalloutText")}</p></div>
            <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("contact.fullName")} required error={errors.fullName?.message}>
                  <Input autoComplete="name" error={Boolean(errors.fullName)} {...register("fullName", { required: t("contact.nameError") })} />
                </Field>
                <Field label={t("contact.phone")} required error={errors.phone?.message}>
                  <Input type="tel" autoComplete="tel" dir="ltr" error={Boolean(errors.phone)} {...register("phone", { required: t("contact.phoneError"), minLength: { value: 9, message: t("contact.phoneInvalid") } })} />
                </Field>
                <Field label={t("contact.email")} required error={errors.email?.message}>
                  <Input type="email" autoComplete="email" dir="ltr" error={Boolean(errors.email)} {...register("email", { required: t("contact.emailError"), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t("contact.emailInvalid") } })} />
                </Field>
              </div>
              <Field label={<>{t("contact.message")}<span className="ms-1 font-normal text-muted">({t("contact.optional")})</span></>} error={errors.message?.message}>
                <Textarea rows="5" error={Boolean(errors.message)} {...register("message")} />
              </Field>
              <div className="pt-1">
                <Button disabled={status !== "ready" || !settings?.is_configured || !whatsappNumber} type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                  <span>{t("contact.submit")}</span><Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
              </div>
              {status === "error" && <p role="alert" className="text-sm text-red-700">{i18n.resolvedLanguage === "fa" ? "شماره تماس بارگذاری نشد." : i18n.resolvedLanguage === "ps" ? "د اړیکې شمېره پورته نه شوه." : "The contact number could not be loaded."} <button type="button" className="underline focus-visible:outline" onClick={() => void refresh()}>{i18n.resolvedLanguage === "fa" ? "تلاش دوباره" : i18n.resolvedLanguage === "ps" ? "بیا هڅه" : "Retry"}</button></p>}
              {isSubmitted && <p className="rounded-md bg-green-50 px-4 py-3 text-sm font-medium text-green-800" role="status">{t("contact.successMessage")}</p>}
            </form>
          </div>
      </div>
    </section>
  );
}
