import { BriefcaseBusiness, CalendarDays, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jobsPageContent } from "../content/jobsContent";
import { getPublicVacancy, listPublicVacancies, mapVacancy } from "../content/vacancyApi";
import { localizedPath } from "../lib/localizedPath";
import { catalogMessages } from "../content/catalogMessages";
import Breadcrumb from "../components/layout/Breadcrumb";
import BlogBody from "../components/blog/BlogBody";
import Skeleton from "../components/ui/Skeleton";
import Button from "../components/ui/Button";

const messages = {
  en: { loading: "Loading opportunity", error: "The opportunity could not be loaded.", missing: "This opportunity is unavailable in this language or no longer exists.", retry: "Try again" },
  tr: { loading: "İlan yükleniyor", error: "İlan yüklenemedi.", missing: "Bu ilan bu dilde mevcut değil veya artık bulunmuyor.", retry: "Tekrar dene" },
  de: { loading: "Stelle wird geladen", error: "Die Stelle konnte nicht geladen werden.", missing: "Diese Stelle ist in dieser Sprache nicht verfügbar oder existiert nicht mehr.", retry: "Erneut versuchen" },
  fa: { loading: "در حال بارگذاری فرصت", error: "بارگذاری فرصت ممکن نشد.", missing: "این فرصت به این زبان موجود نیست، بسته شده یا دیگر وجود ندارد.", retry: "تلاش دوباره" },
  ps: { loading: "د فرصت بارول", error: "فرصت بار نه شو.", missing: "دا فرصت په دې ژبه نشته، تړل شوی یا نور شتون نه لري.", retry: "بیا هڅه وکړئ" },
};

export default function JobDetailPage({ slug, locale, breadcrumbLocale = locale, page: routePage }) {
  const page = jobsPageContent[locale] ?? jobsPageContent.en;
  const m = messages[locale] ?? messages.en;
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getPublicVacancy(slug, locale).then(async (job) => {
      const related = await listPublicVacancies({ locale, exclude: job.id, per_page: 2 }).then((r) => r.data).catch(() => null);
      if (active) setState({ job, related });
    }).catch((error) => { if (active) setState({ error: error.response?.status === 404 ? "missing" : "error" }); });
    return () => { active = false; };
  }, [slug, locale, attempt]);
  if (state.loading) return <><Breadcrumb locale={breadcrumbLocale} page={routePage} /><main aria-busy="true" className="mx-auto grid gap-10 px-5 py-16 lg:grid-cols-[minmax(0,1fr)_20rem]" role="status"><span className="sr-only">{m.loading}</span><div className="space-y-5"><Skeleton className="h-4 w-32" /><Skeleton className="h-10 w-3/4" /><Skeleton className="h-20 w-full" /><Skeleton className="h-64 w-full" /></div><Skeleton className="h-56 w-full" /></main></>;
  if (state.error) return <><Breadcrumb locale={breadcrumbLocale} page={routePage} /><main className="px-5 py-24 text-center" role={state.error === "error" ? "alert" : "status"}><p>{m[state.error]}</p>{state.error === "error" && <Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button>}</main></>;
  const job = mapVacancy(state.job, locale);
  const content = job.content[locale];
  const related = state.related?.map((item) => mapVacancy(item, locale));

  return (
    <><Breadcrumb locale={breadcrumbLocale} page={routePage} detailTitle={content.title} /><main className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
      <div className="mx-auto ">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <article>
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-secondary">{content.department}</p>
            <h1 className="mt-3 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{content.title}</h1>
            {job.isClosed && <p className="mt-4 inline-flex rounded-full bg-surface-muted px-3 py-1 text-sm font-bold text-muted">{(catalogMessages[locale] ?? catalogMessages.en).ended}</p>}
            <p className="mt-5 max-w-3xl text-body-lg leading-8 text-muted">{content.summary}</p>
            <section className="mt-6 border-t border-border pt-5 text-base leading-8 text-muted sm:mt-10 sm:pt-8 sm:text-lg [&_p]:mb-0"><BlogBody document={content.description} /></section>
          </article>
          <aside className="space-y-6 lg:sticky lg:top-28">
            <section className="rounded-lg border border-border bg-white p-5 shadow-card"><h2 className="font-heading text-base font-extrabold text-ink">{page.jobDetails}</h2><dl className="mt-5 space-y-4 text-sm"><Info icon={BriefcaseBusiness} label={page.employmentType} value={content.type} /><Info icon={MapPin} label={page.location} value={content.location} /><Info icon={CalendarDays} label={page.deadline} value={content.deadline} /></dl></section>
            {related?.length > 0 && <section className="overflow-hidden rounded-lg border border-border bg-white shadow-card"><h2 className="border-b border-border px-5 py-4 font-heading text-base font-extrabold text-ink">{page.related}</h2><div className="divide-y divide-border">{related.map((item) => { const relatedContent = item.content[locale]; return <Link className="block px-5 py-4 transition hover:bg-surface-muted" key={item.id} to={localizedPath(locale, `jobs/${item.slug}`)}><span className="block text-xs font-bold text-brand-secondary">{relatedContent.type}</span><span className="mt-1 block text-sm font-extrabold leading-6 text-ink">{relatedContent.title}</span></Link>; })}</div></section>}
            {related === null && <p role="alert">{m.error} <Button onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button></p>}
          </aside>
        </div>
      </div>
    </main></>
  );
}

function Info({ icon: Icon, label, value }) {
  return <div className="flex gap-3"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-secondary" /><div><dt className="text-xs font-bold text-muted">{label}</dt><dd className="mt-0.5 font-bold leading-6 text-ink">{value}</dd></div></div>;
}
