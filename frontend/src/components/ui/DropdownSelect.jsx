import { forwardRef, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { fieldControlClassName } from "./fieldStyles";

const DropdownSelect = forwardRef(function DropdownSelect({ "aria-invalid": ariaInvalid, className, disabled = false, dir, error = false, id, onKeyDown, onValueChange, options = [], placeholder, required = false, value, ...props }, ref) {
  const generatedId = useId();
  const triggerId = id ?? `dropdown-select-${generatedId}`;
  const listId = `${triggerId}-options`;
  const [open, setOpen] = useState(false);
  const listRef = useRef(null);
  const selected = options.find((option) => option.value === value);
  const hasError = error || ariaInvalid === true || ariaInvalid === "true";

  function handleKeys(event) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(listRef.current?.querySelectorAll('[role="option"]:not([disabled])') ?? []);
    const current = items.indexOf(document.activeElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : Math.max(0, Math.min(items.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)));
    items[next]?.focus();
  }

  return <Popover.Root open={open} onOpenChange={setOpen} modal={false}>
    <Popover.Trigger asChild><button {...props} ref={ref} type="button" id={triggerId} disabled={disabled} onKeyDown={(event) => { onKeyDown?.(event); if (!event.defaultPrevented && ["ArrowDown", "ArrowUp"].includes(event.key)) { event.preventDefault(); setOpen(true); } }} aria-invalid={hasError || undefined} aria-required={required || undefined} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined} className={fieldControlClassName({ className, error: hasError, extra: "inline-flex min-h-10 w-full items-center justify-between gap-3 px-3 py-2 text-start !text-base sm:!text-sm" })} dir={dir}><span className={selected ? "" : "text-muted/75"}>{selected?.label ?? placeholder}</span><ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} /></button></Popover.Trigger>
    <Popover.Portal><Popover.Content dir={dir} sideOffset={6} collisionPadding={8} onOpenAutoFocus={(event) => { event.preventDefault(); const selectedItem = listRef.current?.querySelector('[role="option"][aria-selected="true"]:not([disabled])'); (selectedItem ?? listRef.current?.querySelector('[role="option"]:not([disabled])'))?.focus(); }} className="ui-floating-content z-50 max-h-[min(18rem,var(--radix-popover-content-available-height))] min-w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-md border border-border bg-white p-1.5 text-start shadow-card">
      <div id={listId} ref={listRef} role="listbox" aria-labelledby={triggerId} onKeyDown={handleKeys} className="ui-popover-scroll max-h-[min(17rem,var(--radix-popover-content-available-height))] overflow-y-auto p-0.5">{options.map((option) => <button type="button" role="option" aria-selected={value === option.value} disabled={option.disabled} key={option.value} onClick={() => { onValueChange?.(option.value); setOpen(false); }} className="relative flex min-h-9 w-full items-center rounded px-3 py-2 ps-8 text-start text-sm text-ink outline-none transition hover:bg-brand-secondary/10 focus:bg-brand-secondary/10 focus:text-brand-primary disabled:pointer-events-none disabled:opacity-45">{value === option.value && <Check aria-hidden="true" className="absolute start-2 size-3.5 text-brand-primary" />}{option.label}</button>)}</div>
    </Popover.Content></Popover.Portal>
  </Popover.Root>;
});

export default DropdownSelect;
