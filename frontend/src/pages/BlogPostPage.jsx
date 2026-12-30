import { CalendarDays, Clock3, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { blogPageContent, formatBlogDate } from "../content/blogsContent";
import { blogRepository } from "../content/blogRepository";
import BlogBody from "../components/blog/BlogBody";
import { BlogDetailSkeleton } from "../components/blog/BlogLoading";
import { blogPublicMessages } from "../components/blog/blogPublicMessages";
import Button from "../components/ui/Button";
import Breadcrumb from "../components/layout/Breadcrumb";

export default function BlogPostPage({ slug, locale, breadcrumbLocale = locale, page: routePage }) {
  const page = blogPageContent[locale] ?? blogPageContent.en;
  const m = blogPublicMessages[locale] ?? blogPublicMessages.en;
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { let active = true; queueMicrotask(() => { if (active) setState({ loading: true }); }); blogRepository.getBySlug(slug, locale).then((blog) => {
    if (active) setState({ blog });
  }).catch((error) => { if (active) setState({ error: error.response?.status === 404 ? "missing" : "error" }); }); return () => { active = false; }; }, [slug, locale, attempt]);
  if (state.loading) return <><Breadcrumb locale={breadcrumbLocale} page={routePage} /><BlogDetailSkeleton label={m.loading} /></>;
  if (state.error) return <><Breadcrumb locale={breadcrumbLocale} page={routePage} /><main className="bg-white px-5 pb-10 pt-6 text-center sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10" role={state.error === "error" ? "alert" : "status"}><div className="py-16"><p>{m[state.error]}</p>{state.error === "error" && <Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button>}</div></main></>;
  const { blog } = state;
  const content = blog.content[locale];
  return (
    <><Breadcrumb locale={breadcrumbLocale} page={routePage} detailTitle={content.title} /><main className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
      <article>
        <div className="grid items-center gap-6 rounded-2xl border border-border bg-white p-5 sm:p-7 lg:grid-cols-12 lg:gap-10">
          <div className="overflow-hidden rounded-xl bg-brand-primary/10 lg:col-span-4">{blog.image ? <img alt={content.imageAlt} className="aspect-[4/3] w-full object-cover" src={blog.image} /> : <div aria-hidden="true" className="aspect-[4/3] w-full" />}</div>
          <div className="min-w-0 lg:col-span-8">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary">{content.category}</p>
            <h1 className="mt-3 font-heading text-h3 font-extrabold leading-[1.18] tracking-tight text-ink">{content.title}</h1>
            <dl className="mt-6 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
              <div><dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-muted"><UserRound aria-hidden="true" className="size-3.5 text-brand-secondary" />{page.by}</dt><dd className="mt-1 font-bold text-ink">{content.author}</dd></div>
              <div><dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-muted"><CalendarDays aria-hidden="true" className="size-3.5 text-brand-secondary" />{page.published}</dt><dd className="mt-1 font-bold text-ink"><time dateTime={blog.publishedAt}>{formatBlogDate(blog.publishedAt, locale)}</time></dd></div>
              <div><dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-muted"><Clock3 aria-hidden="true" className="size-3.5 text-brand-secondary" />{page.readingTime}</dt><dd className="mt-1 font-bold text-ink">{content.readMinutes} {page.minutes}</dd></div>
            </dl>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-white p-5 text-justify text-base leading-8 text-ink sm:p-8 sm:text-body-lg sm:leading-9">
            <BlogBody document={content.body} />
        </div>
      </article>
    </main></>
  );
}
