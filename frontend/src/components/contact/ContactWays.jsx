import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { phoneDigits, useFooterSettings } from "../../content/footerSettingsContext";
import Button from "../ui/Button";
import Skeleton from "../ui/Skeleton";
import { contactPageMessages } from "./contactPageMessages";

const addressLabels = { en: "Address", fa: "آدرس", ps: "پته", tr: "Adres", de: "Adresse" };

export default function ContactWays({ locale }) {
  const m = contactPageMessages[locale] ?? contactPageMessages.en;
  const { settings, status, refresh } = useFooterSettings();
  const address = settings?.translations?.[locale]?.address || settings?.translations?.en?.address;
  const phone = settings?.phone;
  const cards = [
    { key: "phone", label: m.phone, Icon: Phone, value: phone, href: phone ? `tel:${phone.startsWith("+") ? "+" : ""}${phoneDigits(phone)}` : null },
    { key: "email", label: m.email, Icon: Mail, value: settings?.email, href: settings?.email ? `mailto:${settings.email}` : null },
    { key: "address", label: addressLabels[locale] ?? addressLabels.en, Icon: MapPin, value: address },
  ];
  const loading = status === "loading";

  return <section aria-labelledby="contact-details-title" className="px-5 pb-10 sm:px-8 sm:pb-14 lg:px-12 lg:pb-16 xl:px-24">
    <h2 id="contact-details-title" className="sr-only">{m.contacts}</h2>
    {status === "error" && !settings ? <div role="alert" className="rounded-xl bg-surface-about px-5 py-8 text-center text-muted"><p>{m.unavailable}</p><Button className="mt-3" onClick={() => void refresh()}>{m.retry}</Button></div> : <div aria-busy={loading} className="grid gap-4 md:grid-cols-3 sm:gap-6">
      {cards.map(({ key, label, Icon, value, href }, index) => {
        return <article key={key} className="group relative flex min-h-44 min-w-0 flex-col overflow-hidden rounded-xl bg-surface-about/70 px-5 py-5 text-ink sm:px-6 sm:py-6">
          <div className="flex items-center justify-between border-b border-ink/15 pb-3">
            {loading ? <Skeleton className="h-4 w-8" /> : <span aria-hidden="true" className="font-heading text-xs font-bold tracking-[0.15em] text-muted">{String(index + 1).padStart(2, "0")}</span>}
            {loading ? <Skeleton className="size-7 rounded-md" /> : <Icon aria-hidden="true" strokeWidth={1.7} className="size-6 text-brand-primary" />}
          </div>
          <div className="relative z-10 mt-5 min-w-0">
            {loading ? <><Skeleton className="h-4 w-24 max-w-full" /><Skeleton className="mt-3 h-5 w-4/5" /></> : <><h3 className="font-heading text-sm font-bold text-muted">{label}</h3>{href ? <a href={href} className="mt-2 inline-flex max-w-full items-start gap-2 rounded-sm font-heading text-base font-bold leading-6 text-ink transition-colors hover:text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary motion-reduce:transition-none sm:text-lg"><bdi dir="ltr" className="min-w-0 break-all">{value}</bdi><ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 rtl:-scale-x-100" /></a> : <p className="mt-2 break-words font-heading text-base font-bold leading-6 sm:text-lg">{value || "—"}</p>}</>}
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 end-0 h-16 w-16 rounded-tl-[4rem] bg-brand-primary/[0.06] transition-[width,height] duration-300 group-hover:h-20 group-hover:w-20 motion-reduce:transition-none rtl:rounded-tl-none rtl:rounded-tr-[4rem]" />
        </article>;
      })}
    </div>}
  </section>;
}
