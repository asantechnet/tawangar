import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../../../lib/localizedPath";
import Button from "../../ui/Button";

export default function NavigationDropdown({ item, locale, slug, activePageKey, mobile = false, active = false, triggerClassName = "", onNavigate, icons = {} }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { hash } = useLocation();
  const contentId = useId();
  const Icon = icons[item.key];

  function closeOnBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      event.currentTarget.querySelector("button")?.focus();
    }
  }

  return (
    <div
      className={mobile ? "min-w-0" : "relative"}
      onMouseEnter={mobile ? undefined : () => setOpen(true)}
      onMouseLeave={mobile ? undefined : () => setOpen(false)}
      onBlur={closeOnBlur}
      onKeyDown={handleKeyDown}
    >
      <Button
        aria-controls={contentId}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={triggerClassName}
        size="none"
        variant="unstyled"
      >
        {mobile && Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-brand-primary" />}
        <span className="nav-label">{t(`navigation.${item.key}`)}</span>
        <ChevronDown aria-hidden="true" className={`${mobile ? "ms-auto" : ""} size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </Button>
      <div
        id={contentId}
        aria-hidden={!open}
        inert={!open}
        className={mobile
          ? `grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`
          : `ui-popover absolute start-0 top-full z-50 w-64 pt-2 ${open ? "ui-popover--open" : "ui-popover--closed"}`}
      >
        <div className={mobile
          ? "min-h-0 overflow-hidden"
          : "overflow-hidden rounded-2xl border border-brand-primary/10 bg-white p-2 text-ink"}>
          <div className={mobile ? "ms-2 my-3 space-y-1 border-s border-brand-primary/15 ps-4" : "space-y-1"}>
            {item.children.map((child) => { const ChildIcon = icons[child.key]; const childActive = child.hash ? slug === child.slug && hash === child.hash : child.key === activePageKey && !(child.key === "about" && hash === "#team"); return (
              <Link
                key={child.key}
                to={`${localizedPath(locale, child.slug)}${child.hash ?? ""}`}
                aria-current={childActive ? (slug === child.slug ? "page" : "location") : undefined}
                onClick={() => { setOpen(false); onNavigate?.(); }}
                className={`nav-highlight flex min-h-11 items-center gap-3 px-4 py-2.5 text-start text-[15px] ${mobile ? "border-b border-[#d4d4d4]/40 last:border-b-0" : ""} ${locale === "fa" ? "font-bold" : "font-semibold"} transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary ${active && childActive ? "is-active text-brand-primary" : "text-ink"}`}
              >
                {mobile && ChildIcon && <ChildIcon aria-hidden="true" className="size-4 shrink-0 text-brand-primary" />}
                <span className="nav-label">{t(`navigation.${child.key}`)}</span>
              </Link>
            ); })}
          </div>
        </div>
      </div>
    </div>
  );
}
