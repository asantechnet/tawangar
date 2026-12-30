import {
  ArrowRight,
  CalendarDays,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { localizedPath } from "../../lib/localizedPath";
import Skeleton from "../ui/Skeleton";
import { catalogMessages } from "../../content/catalogMessages";

export function JobCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col rounded-lg border border-border bg-white p-6 sm:p-7">
      <div className="flex items-center justify-between gap-4"><Skeleton className="h-5 w-28" /><Skeleton className="size-10 rounded-full" /></div>
      <Skeleton className="mt-7 h-7 w-4/5" /><Skeleton className="mt-3 h-5 w-2/5" />
      <div className="mt-6 space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /></div>
      <div className="mt-8 flex gap-3 border-t border-brand-primary/10 pt-5"><Skeleton className="h-8 w-28 rounded-md" /><Skeleton className="h-8 w-28 rounded-md" /></div>
    </div>
  );
}

export default function JobCard({ job, locale, labels, Icon }) {
  const content = job.content[locale] ?? job.content.en;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white p-6 transition-colors duration-300 hover:border-slate-400 sm:p-7">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-primary transition-transform duration-500 group-hover:scale-x-100 rtl:origin-right motion-reduce:transition-none" />
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-primary"><Icon aria-hidden="true" className="size-4" />{content.department}</span>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-about-surface text-ink transition-colors group-hover:bg-ink group-hover:text-white"><ArrowRight aria-hidden="true" className="size-5 -rotate-45 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:rotate-[-135deg] rtl:group-hover:-translate-x-0.5 motion-reduce:transform-none" /></span>
      </div>
      <h2 className="mt-7 font-heading text-xl font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-brand-primary">
        {content.title}
      </h2>
      {job.isClosed && <span className="mt-3 w-fit rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-muted">{(catalogMessages[locale] ?? catalogMessages.en).ended}</span>}
      <p className="mt-3 text-sm font-semibold text-brand-primary">{content.type}</p>
      <p className="mb-8 mt-5 text-sm leading-7 text-muted">{content.summary}</p>
      <dl className="mt-auto flex flex-wrap gap-x-5 gap-y-3 border-t border-brand-primary/10 pt-5 text-sm">
        <div className="flex items-center gap-2 text-muted">
          <MapPin
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-primary"
          />
          <dt className="sr-only">{labels.location}</dt>
          <dd>{content.location}</dd>
        </div>
        <div className="flex items-center gap-2 text-muted">
          <CalendarDays
            aria-hidden="true"
            className="size-4 shrink-0 text-brand-primary"
          />
          <dt className="sr-only">{labels.deadline}</dt>
          <dd>{content.deadline}</dd>
        </div>
      </dl>
      <Link
        aria-label={`${labels.viewDetails}: ${content.title}`}
        className="absolute inset-0 z-10 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-[-0.25rem] focus-visible:outline-brand-primary"
        to={localizedPath(locale, `jobs/${job.slug}`)}
      />
    </article>
  );
}
