import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpLeft,
  BarChart3,
  BriefcaseBusiness,
  Clock3,
  FilePenLine,
  ListChecks,
  Newspaper,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { httpClient } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import { catalogMessages } from "../../content/catalogMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { localizedPath } from "../../lib/localizedPath";

const messages = {
  en: {
    overview: "Dashboard",
    website: "View website",
    publishedBlogs: "Published media posts",
    openJobs: "Open jobs",
    drafts: "Draft content",
    activeServices: "Active services",
    analytics: "Content overview",
    attention: "Needs attention",
    shown: "Recent items shown",
    attentionEmpty: "No items need attention",
    draftContent: "Drafts to review",
    jobDeadline: "Closing soon",
    missingTranslation: "Missing translations",
    quick: "Quick links",
    recent: "Recent activity",
    recentEmpty: "No recent activity",
    blog: "Media",
    jobs: "Careers",
    services: "Services",
    loading: "Loading overview",
    error: "The overview could not be loaded.",
    retry: "Try again",
    chartEmpty: "No content to display",
  },
  fa: {
    overview: "داشبورد",
    website: "مشاهده وب‌سایت",
    publishedBlogs: "نوشته‌های منتشرشده",
    openJobs: "فرصت‌های کاری باز",
    drafts: "پیش‌نویس‌ها",
    activeServices: "خدمات فعال",
    analytics: "نمای کلی محتوا",
    attention: "نیازمند توجه",
    shown: "\u0645\u0648\u0627\u0631\u062f \u0627\u062e\u06cc\u0631",
    attentionEmpty: "موردی نیاز به توجه ندارد",
    draftContent: "پیش‌نویس برای بررسی",
    jobDeadline: "مهلت نزدیک",
    missingTranslation: "ترجمه‌های موجود نیست",
    quick: "دسترسی سریع",
    recent: "فعالیت‌های اخیر",
    recentEmpty: "فعالیتی وجود ندارد",
    blog: "رسانه",
    jobs: "فرصت‌های کاری",
    services: "خدمات",
    loading: "در حال بارگذاری",
    error: "نمای کلی بارگذاری نشد.",
    retry: "تلاش دوباره",
    chartEmpty: "محتوایی برای نمایش وجود ندارد",
  },
  ps: {
    overview: "ډشبورډ",
    website: "وېبپاڼه وګورئ",
    publishedBlogs: "خپرې شوې لیکنې",
    openJobs: "خلاصې دندې",
    drafts: "مسودې",
    activeServices: "فعال خدمتونه",
    analytics: "د منځپانګې عمومي کتنه",
    attention: "پاملرنې ته اړتیا لري",
    shown: "\u0648\u0631\u0648\u0633\u062a\u064a \u062a\u0648\u06a9\u064a",
    attentionEmpty: "د پاملرنې وړ توکي نشته",
    draftContent: "د بیاکتنې مسودې",
    jobDeadline: "ژر تړل کېږي",
    missingTranslation: "ورکې ژباړې",
    quick: "چټک لینکونه",
    recent: "وروستي فعالیتونه",
    recentEmpty: "وروستي فعالیتونه نشته",
    blog: "رسنۍ",
    jobs: "دندې",
    services: "خدمتونه",
    loading: "د معلوماتو پورته کول",
    error: "عمومي کتنه پورته نه شوه.",
    retry: "بیا هڅه وکړئ",
    chartEmpty: "د ښودلو لپاره منځپانګه نشته",
  },
  tr: {
    overview: "Kontrol paneli",
    website: "Web sitesini görüntüle",
    publishedBlogs: "Yayımlanan yazılar",
    openJobs: "Açık iş ilanları",
    drafts: "Taslaklar",
    activeServices: "Aktif hizmetler",
    analytics: "İçeriğe genel bakış",
    attention: "Dikkat gerektirenler",
    shown: "Son \u00f6\u011feler g\u00f6steriliyor",
    attentionEmpty: "Dikkat gerektiren öğe yok",
    draftContent: "İncelenecek taslak",
    jobDeadline: "Yakında kapanıyor",
    missingTranslation: "Eksik çeviriler",
    quick: "Hızlı bağlantılar",
    recent: "Son etkinlikler",
    recentEmpty: "Henüz etkinlik yok",
    blog: "Medya",
    jobs: "İş ilanları",
    services: "Hizmetler",
    loading: "Yükleniyor",
    error: "Genel bakış yüklenemedi.",
    retry: "Tekrar dene",
    chartEmpty: "Gösterilecek içerik yok",
  },
  de: {
    overview: "Übersicht",
    website: "Website ansehen",
    publishedBlogs: "Veröffentlichte Beiträge",
    openJobs: "Offene Stellen",
    drafts: "Entwürfe",
    activeServices: "Aktive Leistungen",
    analytics: "Inhaltsübersicht",
    attention: "Handlungsbedarf",
    shown: "Aktuelle Hinweise",
    attentionEmpty: "Keine offenen Hinweise",
    draftContent: "Entwurf prüfen",
    jobDeadline: "Frist endet bald",
    missingTranslation: "Fehlende Übersetzungen",
    quick: "Schnellzugriff",
    recent: "Letzte Aktivitäten",
    recentEmpty: "Keine aktuellen Aktivitäten",
    blog: "Medien",
    jobs: "Stellen",
    services: "Leistungen",
    loading: "Übersicht wird geladen",
    error: "Die Übersicht konnte nicht geladen werden.",
    retry: "Erneut versuchen",
    chartEmpty: "Keine Inhalte vorhanden",
  },
};
const icons = {
  publishedBlogs: Newspaper,
  openJobs: BriefcaseBusiness,
  drafts: FilePenLine,
  activeServices: Wrench,
};
const panel =
  "overflow-hidden rounded-md border border-border bg-white p-4 shadow-[0_1px_4px_rgba(15,23,42,.04)] sm:rounded-lg sm:p-[1.4rem]";
const card =
  "relative flex min-h-[9rem] w-[45%] min-w-36 shrink-0 flex-col overflow-hidden rounded-md border border-border bg-white p-3 shadow-[0_1px_4px_rgba(15,23,42,.04)] transition-[border-color,box-shadow] hover:border-brand-primary/40 hover:shadow-[0_2px_8px_rgba(15,23,42,.08)] sm:w-52 sm:rounded-lg xl:min-h-[11.5rem] xl:w-auto xl:flex-1 xl:p-5";
const route = (locale, path = "") =>
  localizedPath(locale, `dashboard${path ? `/${path}` : ""}`);

export function DashboardOverviewLoading() {
  return (
    <main
      aria-busy="true"
      className="mx-auto grid w-full max-w-[82rem] gap-5 p-4 sm:gap-[1.65rem] lg:p-6"
    >
      <div className="dashboard-kpi-scroll flex gap-3 overflow-x-auto pb-1">
        {[0, 1, 2, 3].map((i) => (
          <div className={card} key={i}>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="mx-auto mt-4 size-20 rounded-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
        {[0, 1].map((i) => (
          <div className={panel} key={i}>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-4 h-60 w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 min-[701px]:grid-cols-2">
        {[0, 1].map((i) => (
          <div className={panel} key={i}>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="mt-4 h-44 w-full" />
          </div>
        ))}
      </div>
    </main>
  );
}

export default function DashboardOverviewPage({ locale }) {
  const m = messages[locale] || messages.en;
  const apiLocale = ["en", "fa", "ps", "tr", "de"].includes(locale)
    ? locale
    : "en";
  const rtl = locale === "fa" || locale === "ps";
  const [snapshot, setSnapshot] = useState({ status: "loading" });
  const load = useCallback(
    async (signal) => {
      setSnapshot({ status: "loading" });
      try {
        const response = await httpClient.get("/dashboard/overview", {
          params: { locale: apiLocale },
          signal,
        });
        if (!signal?.aborted)
          setSnapshot({ status: "ready", data: response.data.data });
      } catch {
        if (!signal?.aborted) setSnapshot({ status: "error" });
      }
    },
    [apiLocale],
  );
  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void load(controller.signal);
    });
    return () => controller.abort();
  }, [load]);
  if (snapshot.status === "loading") return <DashboardOverviewLoading />;
  if (snapshot.status === "error")
    return (
      <main className="grid min-h-80 place-items-center p-5">
        <div className={`${panel} text-center`} role="alert">
          <AlertCircle className="mx-auto text-brand-primary" />
          <p className="mt-3 text-sm text-muted">{m.error}</p>
          <Button className="mt-4" onClick={() => void load()}>
            {m.retry}
          </Button>
        </div>
      </main>
    );
  const { summaries, attention, recentContent } = snapshot.data;
  const labels = {
    publishedBlogs: m.blog,
    openJobs: m.jobs,
    activeServices: m.services,
    scholarships:
      catalogMessages[locale]?.scholarships ?? catalogMessages.en.scholarships,
    studyCountries:
      studyCountryMessages[locale]?.country ?? studyCountryMessages.en.country,
  };
  const chart = [
    "publishedBlogs",
    "openJobs",
    "activeServices",
    "scholarships",
    "studyCountries",
  ].map((id, index) => ({
    name: labels[id],
    value: snapshot.data.contentCounts[id] ?? 0,
    color: ["var(--brand-primary)", "#8b5cf6", "#14b8a6", "#f59e0b", "#3b82f6"][
      index
    ],
  }));
  const quickLinks = [
    { path: "blog", label: m.blog },
    { path: "jobs", label: m.jobs },
    { path: "scholarships", label: labels.scholarships },
    {
      path: "study-abroad",
      label:
        studyCountryMessages[locale]?.title ?? studyCountryMessages.en.title,
    },
  ];
  const attentionCounts = [
    "draftContent",
    "jobDeadline",
    "missingTranslation",
  ].map((kind) => ({
    kind,
    count: attention.filter((item) => item.kind === kind).length,
  }));
  const formatNumber = (value) =>
    new Intl.NumberFormat(locale).format(value ?? 0);
  return (
    <main className="mx-auto grid w-full min-w-0 max-w-[82rem] gap-5 p-4 sm:gap-[1.65rem] lg:p-6">
      <section
        aria-label={m.overview}
        tabIndex={0}
        className="dashboard-kpi-scroll flex gap-3 overflow-x-auto pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary sm:gap-4"
      >
        {summaries.map(({ id, value }) => {
          const Icon = icons[id];
          if (!Icon) return null;
          return (
            <article className={card} key={id}>
              <div className="flex items-center gap-2 xl:gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-secondary/10 text-brand-primary xl:size-10 xl:rounded-xl">
                  <Icon className="size-4 xl:size-[19px]" aria-hidden="true" />
                </span>
                <p className="text-xs font-medium leading-snug text-muted">
                  {m[id]}
                </p>
              </div>
              <div className="flex flex-1 items-center justify-center py-2">
                <div className="grid size-[5.25rem] place-items-center rounded-full border-[7px] border-slate-200 text-[1.45rem] font-semibold tracking-tight text-ink xl:size-[5.75rem]">
                  {formatNumber(value)}
                </div>
              </div>
            </article>
          );
        })}
      </section>
      <section
        className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]"
        aria-label={m.analytics}
      >
        <article className={panel}>
          <h2 className="font-heading text-base font-semibold text-ink">
            {m.analytics}
          </h2>
          <div className="mt-4 h-60 min-h-0">
            {chart.some((item) => item.value) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chart}
                  margin={{ top: 20, right: 10, bottom: 10, left: 0 }}
                >
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    reversed={rtl}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    orientation={rtl ? "right" : "left"}
                    tickLine={false}
                    axisLine={false}
                    width={32}
                    tick={{ fontSize: 11, fill: "var(--muted)" }}
                  />
                  <Tooltip cursor={{ fill: "rgba(100,116,139,.06)" }} />
                  <Bar
                    dataKey="value"
                    name={m.analytics}
                    radius={[7, 7, 0, 0]}
                    maxBarSize={60}
                  >
                    {chart.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-center text-xs text-muted">
                <div>
                  <BarChart3 className="mx-auto mb-3 text-brand-primary" />
                  {m.chartEmpty}
                </div>
              </div>
            )}
          </div>
        </article>
        <article className={panel}>
          <h2 className="font-heading text-base font-semibold text-ink">
            {m.attention}
          </h2>
          <div className="mt-3 flex min-h-40 flex-col items-center justify-center gap-2 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-secondary/10 text-brand-primary">
              <ListChecks size={20} />
            </span>
            {attention.length ? (
              <>
                <p className="text-xs text-muted">{m.shown}</p>
                <ul className="dashboard-attention-scroll max-h-32 w-full overflow-y-auto text-start">
                  {attention.map((item) => (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link
                        className="block truncate rounded-lg px-2 py-1.5 text-xs text-ink hover:bg-surface-muted hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                        to={route(locale, item.path)}
                      >
                        <bdi dir="auto" lang={item.titleLocale || undefined}>
                          {item.title || "\u2014"}
                        </bdi>{" "}
                        {"\u00b7"} {m[item.kind]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-xs text-muted">{m.attentionEmpty}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {attentionCounts.map(({ kind, count }) => (
              <div
                key={kind}
                className="rounded-md border border-border bg-surface-muted sm:rounded-lg px-3 py-2.5"
              >
                <span className="text-[.6875rem] text-muted">{m[kind]}</span>
                <strong className="mt-1 block text-sm text-ink">
                  {formatNumber(count)}
                </strong>
              </div>
            ))}
          </div>
        </article>
      </section>
      <div className="grid gap-4 min-[701px]:grid-cols-2">
        <section className={panel}>
          <h2 className="font-heading text-base font-semibold text-ink">
            {m.quick}
          </h2>
          <div className="mt-4 grid gap-2">
            {quickLinks.map(({ path, label }, index) => (
              <Link
                className="flex min-h-14 items-center gap-3 rounded-md border border-border sm:rounded-lg bg-white p-3.5 text-[.8125rem] font-medium text-muted transition hover:-translate-y-px hover:border-brand-primary/45 hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                key={path}
                to={route(locale, path)}
              >
                <span className="grid size-8 place-items-center rounded-lg bg-brand-secondary/10 text-[.6875rem] font-semibold text-brand-primary">
                  0{index + 1}
                </span>
                <span>{label}</span>
                <ArrowUpLeft
                  className="ms-auto rtl:rotate-0 ltr:rotate-90"
                  size={17}
                />
              </Link>
            ))}
          </div>
        </section>
        <section className={panel}>
          <h2 className="font-heading text-base font-semibold text-ink">
            {m.recent}
          </h2>
          {recentContent.length ? (
            <ul className="mt-4 divide-y divide-border">
              {recentContent.map((item) => (
                <li key={item.id}>
                  <Link
                    className="flex items-center gap-3 py-3 text-sm text-ink hover:text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"
                    to={route(locale, item.path)}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-secondary/10 text-brand-primary">
                      <Clock3 size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <bdi
                        dir="auto"
                        lang={item.titleLocale || undefined}
                        className="block truncate font-medium"
                      >
                        {item.title || "—"}
                      </bdi>
                      <time className="text-xs text-muted" dateTime={item.date}>
                        {new Intl.DateTimeFormat(
                          locale === "fa" || locale === "ps"
                            ? `${locale}-AF-u-ca-persian`
                            : locale,
                          { dateStyle: "medium" },
                        ).format(new Date(`${item.date}T12:00:00`))}
                      </time>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-60 flex-col items-center justify-center text-center">
              <span className="grid size-13 place-items-center rounded-2xl bg-brand-secondary/10 text-brand-primary">
                <Clock3 size={22} />
              </span>
              <p className="mt-4 text-sm text-ink">{m.recentEmpty}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
