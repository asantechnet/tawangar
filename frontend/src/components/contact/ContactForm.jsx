import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Mail, Phone, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { assetUrl } from "../../config/site";
import {
  phoneDigits,
  useFooterSettings,
} from "../../content/footerSettingsContext";
import Button from "../ui/Button";
import Field from "../ui/Field";
import Input from "../ui/Input";
import Skeleton from "../ui/Skeleton";
import { contactPageMessages } from "./contactPageMessages";

export default function ContactForm() {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? "en";
  const m = contactPageMessages[locale] ?? contactPageMessages.en;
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
    if (status !== "ready" || !settings?.is_configured || !whatsappNumber)
      return;
    const message = [
      m.greeting,
      "",
      `*${m.name}:* ${data.fullName}`,
      `*${m.phone}:* ${data.phone}`,
      ...(data.email?.trim() ? [`*${m.email}:* ${data.email.trim()}`] : []),
      ...(data.message?.trim()
        ? [`*${m.message}:* ${data.message.trim()}`]
        : []),
    ].join("\n");
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setIsSubmitted(true);
    reset();
  }

  return (
    <section
      lang={locale}
      className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10 xl:px-24"
    >
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <mask
            id="contact-panel-mask"
            maskContentUnits="objectBoundingBox"
            style={{ maskType: "luminance" }}
          >
            <rect width="1" height="1" fill="white" />
            <path
              d="M .43 0 C .465 0 .47 .11 .5 .11 C .53 .11 .535 0 .57 0 Z M .43 1 C .465 1 .47 .89 .5 .89 C .53 .89 .535 1 .57 1 Z"
              fill="black"
            />
          </mask>
        </defs>
      </svg>
      <div className="contact-panel-shape relative isolate overflow-hidden rounded-2xl lg:grid lg:grid-cols-2">
        <div className="relative flex min-h-[16rem] flex-col bg-[color-mix(in_srgb,var(--brand-primary)_60%,black)] px-5 pb-20 pt-8 text-white sm:px-8 sm:pt-9 lg:min-h-[20rem] lg:py-9 lg:ps-8 lg:pe-28 xl:ps-10 lg:pt-14 xl:pe-32">
          <div>
            <h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl xl:text-4xl">
              {m.heading}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/90 sm:text-base">
              {m.intro}
            </p>
          </div>
          {status === "loading" ? (
            <div aria-busy="true" className="mt-6 space-y-3">
              <Skeleton className="h-5 w-44 max-w-full" />
              <Skeleton className="h-5 w-52 max-w-full" />
            </div>
          ) : (
            <div className="mt-6 lg:mt-10">
              <div
                aria-label={m.contacts}
                className="flex flex-col items-start gap-2 text-sm font-medium sm:text-base"
              >
                {settings?.phone && (
                  <a
                    href={`tel:${settings.phone.startsWith("+") ? "+" : ""}${phoneDigits(settings.phone)}`}
                    dir="ltr"
                    className="inline-flex min-w-0 items-center gap-2 rounded-sm text-white transition-colors duration-200 hover:text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
                  >
                    <Phone
                      aria-hidden="true"
                      className="size-4 shrink-0"
                    />
                    <span className="break-words">{settings.phone}</span>
                  </a>
                )}
                {settings?.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    dir="ltr"
                    className="inline-flex min-w-0 items-center gap-2 rounded-sm text-white transition-colors duration-200 hover:text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
                  >
                    <Mail
                      aria-hidden="true"
                      className="size-4 shrink-0"
                    />
                    <span className="break-all">{settings.email}</span>
                  </a>
                )}
              </div>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 start-1/2 z-10 size-24 -translate-x-1/2 rtl:translate-x-1/2 lg:bottom-auto lg:start-full lg:top-1/2 lg:size-28 lg:-translate-y-1/2 xl:size-36"
          >
            <img
              src={assetUrl("media/contact-image.png")}
              alt=""
              className="size-full object-contain"
            />
          </div>
        </div>

        <div className="bg-brand-primary/10 px-5 pb-7 pt-20 sm:px-8 sm:pb-8 lg:flex lg:items-center lg:py-9 lg:ps-20 lg:pe-8 xl:ps-24 xl:pe-10">
          <form className="w-full" noValidate onSubmit={handleSubmit(onSubmit)}>
            <h2 className="mb-5 font-heading text-xl font-bold text-ink sm:text-2xl">
              {m.formTitle}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label={<span className="sr-only">{m.name}</span>}
                error={errors.fullName?.message}
              >
                <Input
                  className={errors.fullName ? undefined : "border-slate-300"}
                  aria-required="true"
                  autoComplete="name"
                  placeholder={m.name}
                  error={Boolean(errors.fullName)}
                  {...register("fullName", {
                    required: m.nameError,
                    validate: (value) => Boolean(value.trim()) || m.nameError,
                  })}
                />
              </Field>
              <Field
                label={<span className="sr-only">{m.phone}</span>}
                error={errors.phone?.message}
              >
                <Input
                  className={errors.phone ? undefined : "border-slate-300"}
                  aria-required="true"
                  type="tel"
                  autoComplete="tel"
                  placeholder={m.phone}
                  error={Boolean(errors.phone)}
                  {...register("phone", {
                    required: m.phoneError,
                    validate: (value) =>
                      phoneDigits(value).length >= 9 || m.phoneInvalid,
                  })}
                />
              </Field>
              <Field
                label={<span className="sr-only">{m.email}</span>}
                error={errors.email?.message}
              >
                <Input
                  className={errors.email ? undefined : "border-slate-300"}
                  type="email"
                  autoComplete="email"
                  placeholder={m.email}
                  error={Boolean(errors.email)}
                  {...register("email", {
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: m.emailInvalid,
                    },
                  })}
                />
              </Field>
              <Field label={<span className="sr-only">{m.message}</span>}>
                <Input
                  className="border-slate-300"
                  placeholder={m.message}
                  {...register("message")}
                />
              </Field>
            </div>
            <div className="mt-5 flex sm:justify-end">
              <Button
                disabled={
                  status !== "ready" ||
                  !settings?.is_configured ||
                  !whatsappNumber
                }
                type="submit"
                size="lg"
                className="w-full sm:w-auto sm:min-w-48"
                endIcon={<Send className="size-4 rtl:-scale-x-100" />}
              >
                {m.submit}
              </Button>
            </div>
            {status === "error" && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {m.unavailable}{" "}
                <button
                  type="button"
                  className="underline focus-visible:outline"
                  onClick={() => void refresh()}
                >
                  {m.retry}
                </button>
              </p>
            )}
            {status === "ready" &&
              (!settings?.is_configured || !whatsappNumber) && (
                <p role="status" className="mt-4 text-sm text-muted">
                  {m.unconfigured}
                </p>
              )}
            {isSubmitted && (
              <p
                className="mt-4 rounded-md bg-green-50 px-4 py-3 text-sm font-medium text-green-800"
                role="status"
              >
                {m.success}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
