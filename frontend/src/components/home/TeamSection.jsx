import { useEffect, useState } from "react";
import { Mail, Phone, UserRound } from "lucide-react";
import { FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import Button from "../ui/Button";
import Skeleton from "../ui/Skeleton";
import Pagination from "../ui/Pagination";
import SectionEmptyState from "../ui/SectionEmptyState";
import { listPublicTeamMembersPage } from "../../content/teamApi";
import { teamMessages, teamText } from "../../content/teamMessages";
import { studyCountryMessages } from "../../content/studyCountryMessages";
import { assetUrl, localeMetadata } from "../../config/site";

export default function TeamSection({ locale }) {
  const m = teamMessages[locale] ?? teamMessages.en;
  const common = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const [state, setState] = useState({ loading: true, items: [], error: false, meta: null });
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);
  useEffect(() => {
    const controller = new AbortController();
    listPublicTeamMembersPage(page, controller.signal).then(({ data, meta }) => {
      if (!controller.signal.aborted) {
        if (page > meta.last_page) { setPage(meta.last_page); return; }
        setState({ loading: false, items: data, error: false, meta });
      }
    }).catch(() => { if (!controller.signal.aborted) setState((current) => ({ ...current, loading: false, items: [], error: true })); });
    return () => controller.abort();
  }, [attempt, page]);
  function changePage(index) {
    setState((current) => ({ ...current, loading: true, error: false }));
    setPage(index + 1);
    document.getElementById("team")?.scrollIntoView({ behavior: "auto" });
  }
  return <section id="team" aria-labelledby="team-title" className="scroll-mt-28 mt-12 px-5 sm:mt-16 sm:px-8 lg:mt-20 lg:px-12 xl:mt-[var(--section-gap-xl)] xl:px-24">
    <div className="rounded-2xl bg-surface-about px-5 py-12 sm:px-8 sm:py-16">
    <div className="mb-10 text-center"><h2 id="team-title" className="relative inline-block font-heading text-2xl font-bold text-ink sm:text-3xl">{m.journey}<img src={assetUrl("media/title-lines.png")} alt="" className="absolute start-0 top-full mt-1 h-auto w-full opacity-60" /></h2></div>
    {state.error ? <div role="alert" className="text-center text-muted">{m.failed} <Button onClick={() => { setState((value) => ({ ...value, loading: true, error: false })); setAttempt((value) => value + 1); }}>{common.retry}</Button></div> : !state.loading && !state.items.length ? <SectionEmptyState>{m.empty}</SectionEmptyState> : <>
      <div aria-busy={state.loading} aria-label={state.loading ? m.loading : undefined} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6">
        {(state.loading ? Array.from({ length: 8 }, () => null) : state.items).map((item, index) => item ? <article key={item.id} className="group relative overflow-hidden rounded-2xl bg-white text-center shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          <div className="relative h-64 w-full overflow-hidden bg-surface-muted transition-colors duration-500 sm:h-80 md:h-72 group-hover:bg-brand-primary/10 group-focus-within:bg-brand-primary/10 motion-reduce:transition-none"><div className="absolute inset-3 flex items-center justify-center overflow-hidden rounded-lg sm:inset-4">{item.image ? <img src={item.image} alt={teamText(item.translations, locale, "name")} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-center" /> : <UserRound aria-hidden="true" className="size-16 text-muted/40" />}</div><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 -skew-x-12 bg-white/25 opacity-0 transition-[inset-inline-start,opacity] duration-700 group-hover:start-[125%] group-hover:opacity-100 group-focus-within:start-[125%] group-focus-within:opacity-100 motion-reduce:hidden" /></div>
          <div className="relative px-2 py-5 sm:px-4 sm:py-6"><span aria-hidden="true" className="absolute start-1/2 top-0 h-1 w-0 -translate-x-1/2 bg-brand-primary transition-[width] duration-500 rtl:translate-x-1/2 group-hover:w-full group-focus-within:w-full motion-reduce:transition-none" /><h3 dir="auto" className="font-heading text-base font-bold text-ink sm:text-lg">{teamText(item.translations, locale, "name")}</h3><p dir="auto" className="mt-1 text-sm text-brand-primary">{teamText(item.translations, locale, "role")}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-3" dir="ltr">{[["phone", Phone, m.phone], ["instagram", FaInstagram, "Instagram"], ["linkedin", FaLinkedinIn, "LinkedIn"], ["email", Mail, m.email]].map(([key, Icon, label]) => item[key] && <a key={key} href={key === "email" ? `mailto:${item[key]}` : key === "phone" ? `tel:${item[key].replace(/[ ()-]/g, "")}` : item[key]} target={["email", "phone"].includes(key) ? undefined : "_blank"} rel={["email", "phone"].includes(key) ? undefined : "noopener noreferrer"} aria-label={`${label} — ${teamText(item.translations, locale, "name")}`} className="grid size-9 place-items-center rounded-full border border-brand-primary bg-brand-primary text-white ring-0 ring-brand-primary/20 transition-[color,background-color,box-shadow] duration-200 hover:bg-white hover:text-brand-primary hover:ring-4 focus-visible:bg-white focus-visible:text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary motion-reduce:transition-none"><Icon className="size-4" aria-hidden="true" /></a>)}</div>
          </div></article> : <div key={index} className="overflow-hidden rounded-2xl bg-white text-center shadow-[0_8px_30px_rgba(0,0,0,0.12)]"><div className="h-64 bg-surface-muted p-3 sm:h-80 sm:p-4 md:h-72"><Skeleton className="h-full w-full rounded-lg" /></div><div className="px-2 py-5 sm:px-4 sm:py-6"><Skeleton className="mx-auto h-6 w-3/4" /><Skeleton className="mx-auto mt-1 h-5 w-1/2" /><div className="mt-5 flex justify-center gap-2 sm:gap-3">{[0, 1, 2, 3].map((key) => <Skeleton key={key} className="size-9 rounded-full" />)}</div></div></div>)}
      </div>
      {!state.loading && state.meta?.last_page > 1 && <Pagination className="mt-8" dir={localeMetadata[locale]?.direction} previousLabel={common.previous} nextLabel={common.next} paginationLabel={common.page} pageIndex={page - 1} pageCount={state.meta.last_page} onPageChange={changePage} summary={`${common.page} ${new Intl.NumberFormat(locale).format(page)} ${common.of} ${new Intl.NumberFormat(locale).format(state.meta.last_page)}`} />}
    </>}
    </div>
  </section>;
}
