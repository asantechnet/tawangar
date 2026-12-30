import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { localizedPath } from "../../lib/localizedPath";
import CircleCountryFlag from "../ui/CircleCountryFlag";
import Skeleton from "../ui/Skeleton";

export default function StudyCountryCard({ item, locale, missing }) {
  if (!item) return <Skeleton className="aspect-[4/5] w-full rounded-2xl" />;
  const title = item.translations?.[locale]?.title || missing;
  return <Link to={localizedPath(locale, `study-abroad/${item.slug}`)} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-brand-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary">
    {item.image && <img src={item.image} alt="" className="absolute inset-0 size-full object-cover" />}
    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent transition-opacity duration-300 group-hover:opacity-90" /><span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left bg-brand-primary transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none rtl:origin-right scale-x-0" />
    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-white sm:p-4">
      <span className="flex min-w-0 items-center gap-1.5 md:gap-2"><CircleCountryFlag code={item.country_code} className="size-5 md:size-7" /><span className="truncate font-heading text-xs font-bold md:text-base lg:text-lg">{title}</span></span>
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full border border-white/60 bg-white/10 transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-brand-primary group-hover:border-brand-primary rtl:scale-x-[-1] motion-reduce:transition-none md:size-8"><ArrowUpRight className="size-3.5 md:size-4" /></span>
    </span>
  </Link>;
}
