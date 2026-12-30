import { useState } from "react";
import { ChevronDown, Info, Settings, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { localizedPath } from "../../lib/localizedPath";
import IconButton from "../../components/ui/IconButton";
import Tooltip from "../../components/ui/Tooltip";
import BrandFavicon from "../../components/brand/BrandFavicon";
import { dashboardNavigation } from "../dashboardNavigation";
import TawangarLogo from "../../components/brand/TawangarLogo";

function navPath(locale, path = "") {
  return localizedPath(locale, `dashboard${path ? `/${path}` : ""}`);
}

function NavLink({ activePath, collapsed, item, locale, onNavigate }) {
  const { t } = useTranslation();
  const Icon = item.icon;
  const active = item.path === activePath || (item.path !== "" && activePath.startsWith(`${item.path}/`));

  const link = (
    <Link
      aria-current={active ? "page" : undefined}
      className={`group relative my-[.18rem] flex min-h-11 items-center gap-3 rounded-md px-3 text-[.8125rem] font-medium transition hover:bg-brand-secondary/10 hover:text-brand-primary active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 ${
        active ? "bg-brand-secondary/10 text-brand-primary hover:translate-x-0" : "text-ink rtl:hover:translate-x-0.5 ltr:hover:-translate-x-0.5"
      } ${collapsed ? "justify-center px-2" : ""}`}
      onClick={onNavigate}
      to={navPath(locale, item.path)}
    >
      <span aria-hidden="true" className={`pointer-events-none absolute start-[-.75rem] h-[55%] w-[3px] rounded-full bg-brand-secondary transition-opacity duration-200 ${active ? "opacity-100" : "opacity-0"}`} />
      <Icon aria-hidden="true" className="size-[18px] shrink-0" />
      <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{t(`dashboard.${item.key}`)}</span>
    </Link>
  );

  return collapsed ? <Tooltip content={t(`dashboard.${item.key}`)} side="end">{link}</Tooltip> : link;
}

export default function DashboardSidebar({ activePath, className = "", collapsed = false, locale, mobile = false, onNavigate, onRequestClose }) {
  const { t } = useTranslation();
  const aboutItems = dashboardNavigation.filter((item) => item.group === "about");
  const [aboutOpen, setAboutOpen] = useState(() => aboutItems.some((item) => item.path === activePath || activePath.startsWith(`${item.path}/`)));
  const setupItems = dashboardNavigation.filter((item) => item.group === "setup");
  const [setupOpen, setSetupOpen] = useState(() => setupItems.some((item) => item.path === activePath));

  return (
    <aside aria-label={t("dashboard.navigationLabel")} className={`flex h-full flex-col border-e border-border bg-white transition-[width] duration-200 motion-reduce:transition-none ${mobile ? "w-full" : collapsed ? "w-[4.875rem]" : "w-[12.375rem] xl:w-[14.875rem]"} ${className}`}>
      <div className={`flex h-[4.75rem] shrink-0 items-center border-b border-border ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
        <Link aria-label="Tawangar Educational Consultancy dashboard" className="shrink-0" onClick={onNavigate} to={navPath(locale)}>
          {collapsed ? <BrandFavicon alt="Tawangar" className="size-9 rounded-md object-contain" /> : <TawangarLogo className="h-9 w-auto" />}
        </Link>
        {mobile && (
          <IconButton aria-label={t("dashboard.closeMenu")} className="-me-2 grid size-11 place-items-center rounded-md border border-brand-primary/15 text-brand-primary transition-all duration-200 hover:border-brand-secondary hover:bg-brand-secondary/10" onClick={onRequestClose} size="none" variant="unstyled">
            <X aria-hidden="true" className="size-5" />
          </IconButton>
        )}
      </div>

      <nav className={`dashboard-sidebar-scroll min-h-0 flex-1 overflow-y-auto py-5 ${collapsed ? "px-2" : "px-3"}`} aria-label={t("dashboard.navigationLabel")}>
        <div className="space-y-1">
          {dashboardNavigation.filter((item) => item.group === "primary" || item.group === "content" || item.key === "about").map((item) => item.key === "about" ? (
            <div key="about-group">
              <button type="button" aria-expanded={aboutOpen} onClick={() => setAboutOpen((open) => !open)} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-start text-[.8125rem] font-medium text-ink transition hover:bg-brand-secondary/10 hover:text-brand-primary active:scale-[.97] rtl:hover:translate-x-0.5 ltr:hover:-translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 ${collapsed ? "justify-center px-2" : ""}`}>
                <Info aria-hidden="true" className="size-4 shrink-0 text-muted" />
                <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{t("dashboard.about")}</span>
                {!collapsed && <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${aboutOpen ? "rotate-180" : ""}`} />}
              </button>
              <div inert={!aboutOpen} className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out motion-reduce:transition-none ${aboutOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="min-h-0 overflow-hidden"><div className={`mt-1 space-y-1 ${collapsed ? "" : "ms-3 border-s border-border ps-2"}`}>
                  {aboutItems.map((child) => <NavLink activePath={activePath} collapsed={collapsed} item={child} key={child.key} locale={locale} onNavigate={onNavigate} />)}
                </div></div>
              </div>
            </div>
          ) : <NavLink activePath={activePath} collapsed={collapsed} item={item} key={item.key} locale={locale} onNavigate={onNavigate} />)}
        </div>

        <div className="mt-1">
          <button type="button" aria-expanded={setupOpen} onClick={() => setSetupOpen((open) => !open)} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-start text-[.8125rem] font-medium text-ink transition hover:bg-brand-secondary/10 hover:text-brand-primary active:scale-[.97] rtl:hover:translate-x-0.5 ltr:hover:-translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2 ${collapsed ? "justify-center px-2" : ""}`}>
            <Settings aria-hidden="true" className="size-4 shrink-0 text-muted" />
            <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{t("dashboard.setup")}</span>
            {!collapsed && <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${setupOpen ? "rotate-180" : ""}`} />}
          </button>
          <div inert={!setupOpen} className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out motion-reduce:transition-none ${setupOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="min-h-0 overflow-hidden"><div className={`mt-1 space-y-1 ${collapsed ? "" : "ms-3 border-s border-border ps-2"}`}>
              {setupItems.map((item) => <NavLink activePath={activePath} collapsed={collapsed} item={item} key={item.key} locale={locale} onNavigate={onNavigate} />)}
            </div></div>
          </div>
        </div>
      </nav>
    </aside>
  );
}
