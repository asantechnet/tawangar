import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "./Button";

export default function SectionHeader({ title, moreLabel, to, id }) {
  return <div className="flex items-center gap-3 sm:gap-6">
    <h2 id={id} className="min-w-0 font-heading text-xl font-bold leading-tight text-ink sm:text-2xl lg:text-3xl">{title}</h2>
    <span aria-hidden="true" className="h-px min-w-3 flex-1 bg-[#d4d4d4]" />
    <Button as={Link} to={to} variant="outline" size="sm" className="shrink-0 border-brand-primary text-brand-primary md:text-sm" endIcon={<ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />}>{moreLabel}</Button>
  </div>;
}
