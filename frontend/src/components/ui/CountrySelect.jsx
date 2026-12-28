import { useId, useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Popover } from "radix-ui";
import "flag-icons/css/flag-icons.min.css";
import { getCountries } from "../../lib/countries";
import Input from "./Input";

const normalize = (text) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();

export default function CountrySelect({ locale = "en", value, onChange, label, searchLabel, emptyLabel, error, dir, id: controlId, required, showFlags = true, allowClear = false, clearLabel, "aria-describedby": describedBy }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const countries = useMemo(() => getCountries(locale), [locale]);
  const selected = countries.find((country) => country.code === value);
  const filtered = countries.filter((country) => [country.name, country.english, country.code].some((item) => normalize(item).includes(normalize(query.trim()))));

  return <Popover.Root open={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery(""); }}>
    <div dir={dir} className="relative">
      {selected && showFlags && <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3 z-10 flex items-center"><span className={`fi fi-${selected.code.toLowerCase()}`} /></span>}
      <Popover.Trigger asChild><Input type="text" id={controlId} aria-label={label} aria-describedby={describedBy} aria-required={required || undefined} error={Boolean(error)} readOnly value={selected?.name ?? ""} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setOpen(true); } }} placeholder={label} className={`cursor-pointer pe-10 ${selected && showFlags ? "ps-10" : ""}`} /></Popover.Trigger>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
    <Popover.Portal><Popover.Content dir={dir} sideOffset={6} collisionPadding={12} className="z-50 w-[var(--radix-popover-trigger-width)] min-w-56 overflow-hidden rounded-lg border border-border bg-white p-2 shadow-lg">
      <div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input autoFocus aria-label={searchLabel} aria-controls={id} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); document.getElementById(id)?.querySelector('[role="option"]')?.focus(); } }} placeholder={searchLabel} className="ps-9" /></div>
      <div id={id} className="ui-popover-scroll mt-1 max-h-64 overflow-y-auto" role="listbox" aria-label={label} onKeyDown={(event) => { if (!["ArrowDown", "ArrowUp"].includes(event.key)) return; event.preventDefault(); const options = Array.from(event.currentTarget.querySelectorAll('[role="option"]')); const current = options.indexOf(document.activeElement); options[Math.max(0, Math.min(options.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)))]?.focus(); }}>
        {allowClear && value && <button type="button" role="option" aria-selected="false" onClick={() => { onChange(null); setOpen(false); setQuery(""); }} className="flex min-h-10 w-full items-center rounded-md px-2 text-start text-sm hover:bg-brand-primary/10 focus:bg-brand-primary/10 focus:outline-none">{clearLabel}</button>}
        {filtered.length ? filtered.map((country) => <button key={country.code} type="button" role="option" aria-selected={country.code === value} onClick={() => { onChange(country.code); setOpen(false); setQuery(""); }} className="flex min-h-10 w-full items-center gap-3 rounded-md px-2 text-start text-sm hover:bg-brand-primary/10 focus:bg-brand-primary/10 focus:outline-none">{showFlags && <span aria-hidden="true" className={`fi fi-${country.code.toLowerCase()} shrink-0`} />}<span className="flex-1">{country.name}</span>{country.code === value && <Check aria-hidden="true" className="size-4 text-brand-primary" />}</button>) : <p className="px-2 py-4 text-sm text-muted">{emptyLabel}</p>}
      </div>
    </Popover.Content></Popover.Portal>
  </Popover.Root>;
}
