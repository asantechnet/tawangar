import { CalendarDays, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatBlogDate } from "../../content/blogsContent";
import { localizedPath } from "../../lib/localizedPath";
import Skeleton from "../ui/Skeleton";

export default function MediaCard({ blog, locale, className = "" }) {
  if (!blog)
    return (
      <div
        className={`relative min-h-52 overflow-hidden rounded-lg border border-black/5 bg-surface-muted sm:rounded-xl ${className}`}
      >
        <Skeleton className="absolute inset-0 size-full" />
      </div>
    );
  const content = blog.content[locale];
  const minutes = content.readMinutes;
  const minuteLabel =
    {
      en: minutes === 1 ? "minute" : "minutes",
      fa: "دقیقه",
      ps: "دقیقې",
      tr: "dakika",
      de: minutes === 1 ? "Minute" : "Minuten",
    }[locale] ?? "minutes";
  return (
    <article
      className={`group relative min-h-52 overflow-hidden rounded-lg border border-black/5 bg-white sm:rounded-xl ${className}`}
    >
      <Link
        to={localizedPath(locale, `blog/${blog.slug}`)}
        className="absolute inset-0 block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
      >
        {blog.image && (
          <img
            src={blog.image}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/60 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-5 text-white sm:px-6 sm:pb-5 sm:pt-6">
          <h2 className="truncate font-heading text-sm font-bold leading-snug transition-transform duration-300 ease-out group-hover:translate-x-1 rtl:group-hover:-translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:text-base">
            {content.title}
          </h2>
          <span
            aria-hidden="true"
            className="mt-3 block h-px w-full bg-white/25 transition-colors duration-300 group-hover:bg-white/45 motion-reduce:transition-none"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-white/85">
            <time
              dateTime={blog.publishedAt}
              className="inline-flex items-center gap-2"
            >
              <CalendarDays aria-hidden="true" className="size-4" />
              {formatBlogDate(blog.publishedAt, locale)}
            </time>
            {minutes != null && (
              <span className="inline-flex items-center gap-1.5">
                <Clock3 aria-hidden="true" className="size-4" />
                {new Intl.NumberFormat(locale).format(minutes)} {minuteLabel}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
