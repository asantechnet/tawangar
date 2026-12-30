import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Award, BriefcaseBusiness, GraduationCap, Handshake, House, Images, Info, MoreHorizontal, Phone, Plane, Users, Wrench, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { assetUrl, navigationItems } from "../../../config/site";
import { localizedPath, parseLocalizedPath } from "../../../lib/localizedPath";
import LanguageSwitcher from "./LanguageSwitcher";
import NavigationDropdown from "./NavigationDropdown";
import IconButton from "../../ui/IconButton";
import HeaderSearch from "./HeaderSearch";
import TawangarLogo from "../../brand/TawangarLogo";
import Button from "../../ui/Button";

const navigationIcons = { home: House, studyAbroad: Plane, services: Wrench, achievements: Award, scholarships: GraduationCap, blog: Images, more: MoreHorizontal, about: Info, team: Users, partners: Handshake, jobs: BriefcaseBusiness, contact: Phone };

export default function Header({ locale, slug }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY >= 100);
  const hasSolidHeader = true;
  const navTextSize = "text-[17px]";
  const navWeight = locale === "fa" ? "font-bold" : "font-semibold";

  useEffect(() => {
    const updateScroll = () => setIsScrolled(window.scrollY >= 100);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    if (isMenuOpen) document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const close = (event) => { if (event.key === "Escape" || (event.type === "pointerdown" && !searchRef.current?.contains(event.target))) setSearchOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    searchRef.current?.querySelector("input")?.focus();
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [searchOpen]);

  const linkClass = (active) =>
    `nav-highlight px-3 py-2.5 ${navTextSize} ${navWeight} transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${active ? "is-active text-brand-primary" : "text-ink hover:text-brand-primary"}`;

  const mobileLinkClass = (active) =>
    `nav-highlight group flex min-h-14 w-full items-center gap-3 px-2 text-start ${navTextSize} ${navWeight} transition-colors focus-visible:outline-2 focus-visible:outline-brand-secondary ${active ? "is-active text-brand-primary" : "text-ink hover:text-brand-primary"}`;

  const activePageKey = parseLocalizedPath(`/${slug}`).page?.key;
  const isActiveSection = (item) =>
    item.key === "home" ? false : item.children ? item.children.some((child) => child.key === activePageKey) : item.key === activePageKey;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none xl:px-12 ${isScrolled ? "bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)]" : "bg-transparent shadow-none"}`}
    >
      <div className="px-5 sm:px-8 lg:px-12"><div className={`relative mx-auto flex h-[4.75rem] items-center justify-between gap-6 border-b-2 transition-colors duration-300 motion-reduce:transition-none lg:h-[5.5rem] ${slug === "" && !isScrolled ? "border-[#D4D4D4]" : "border-transparent"}`}>
        <Link
          to={localizedPath(locale)}
          aria-label="Tawangar Educational Consultancy home"
          className="shrink-0"
        >
          <TawangarLogo
            className="h-7 w-auto transition-opacity duration-300 sm:h-8 xl:h-10"
            variant={hasSolidHeader ? "default" : "inverse"}
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {navigationItems.map((item) => item.children ? (
            <NavigationDropdown key={item.key} item={item} locale={locale} slug={slug} activePageKey={activePageKey} active={isActiveSection(item)} triggerClassName={`${linkClass(isActiveSection(item))} inline-flex items-center gap-1`} />
          ) : <Link key={item.key} to={localizedPath(locale, item.slug)} aria-current={isActiveSection(item) ? (slug === item.slug ? "page" : "location") : undefined} className={linkClass(isActiveSection(item))}><span className="nav-label">{t(`navigation.${item.key}`)}</span></Link>)}

        </nav>

        <div className="flex shrink-0 items-center gap-4 sm:gap-5">
          <div ref={searchRef} className="relative hidden lg:block"><button type="button" aria-label={t("menu.search")} aria-expanded={searchOpen} onClick={() => setSearchOpen((value) => !value)} className="block rounded text-[#353535] transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary"><span aria-hidden="true" className="block size-6 bg-current" style={{ mask: `url("${assetUrl("svg/search-status.svg")}") center / contain no-repeat`, WebkitMask: `url("${assetUrl("svg/search-status.svg")}") center / contain no-repeat` }} /></button><div inert={!searchOpen} className={`absolute end-0 top-full z-50 mt-4 w-[min(22rem,calc(100vw-2rem))] transition-[opacity,transform] duration-200 motion-reduce:transition-none ${searchOpen ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}><HeaderSearch locale={locale} enabled={searchOpen} onNavigate={() => setSearchOpen(false)} /></div></div>
          <LanguageSwitcher
            locale={locale}
            slug={slug}
            onNavigate={navigate}
          />
          <IconButton
            aria-label={t("menu.open")}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
            className="block bg-transparent p-0 text-[#353535] transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary xl:hidden"
            size="none"
            variant="unstyled"
          >
            <span aria-hidden="true" className="block size-6 bg-current" style={{ mask: `url("${assetUrl("svg/menu.svg")}") center / contain no-repeat`, WebkitMask: `url("${assetUrl("svg/menu.svg")}") center / contain no-repeat` }} />
          </IconButton>
        </div>
      </div></div>

      <div
        className={`fixed inset-0 z-40 bg-black/55 backdrop-blur-sm transition-opacity motion-reduce:transition-none xl:hidden ${
          isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setIsMenuOpen(false)}
      />
      <aside
        inert={!isMenuOpen}
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 start-0 z-50 flex h-[100dvh] max-h-[100dvh] w-[min(27rem,80vw)] flex-col bg-white px-6 shadow-2xl transition-transform duration-300 motion-reduce:transition-none sm:px-8 xl:hidden ${
          isMenuOpen
            ? "translate-x-0"
            : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        <div className="flex h-20 shrink-0 items-center justify-start">
          <TawangarLogo className="h-7 w-auto sm:h-8" />
          {isMenuOpen && <IconButton
            aria-label={t("menu.close")}
            onClick={() => setIsMenuOpen(false)}
            className="absolute -end-5 top-6 grid size-10 place-items-center rounded-full bg-white text-brand-primary shadow-lg transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-secondary"
            size="none"
            variant="unstyled"
          >
            <X className="size-6" />
          </IconButton>}
        </div>
        <div className="relative mt-2"><HeaderSearch locale={locale} enabled={isMenuOpen} onNavigate={() => setIsMenuOpen(false)} /></div>
        <nav
          className="ui-popover-scroll min-h-0 flex-1 overflow-y-auto py-6"
          aria-label="Mobile primary navigation"
        >
          {navigationItems.map((item) => <div key={`${item.key}-${isMenuOpen}`} className="border-b border-[#d4d4d4]/50 last:border-b-0">{item.children ? (
            <NavigationDropdown item={item} locale={locale} slug={slug} activePageKey={activePageKey} mobile active={isActiveSection(item)} onNavigate={() => setIsMenuOpen(false)} triggerClassName={mobileLinkClass(isActiveSection(item))} icons={navigationIcons} />
          ) : (() => { const Icon = navigationIcons[item.key]; return <Link to={localizedPath(locale, item.slug)} aria-current={isActiveSection(item) ? (slug === item.slug ? "page" : "location") : undefined} onClick={() => setIsMenuOpen(false)} className={mobileLinkClass(isActiveSection(item))}><Icon aria-hidden="true" className="size-5 shrink-0 text-brand-primary" /><span className="nav-label">{t(`navigation.${item.key}`)}</span></Link>; })()}</div>)}

        </nav>
        <div className="border-t border-brand-primary/10 py-5">
          <Button as={Link} to={localizedPath(locale, "contact-us")} onClick={() => setIsMenuOpen(false)} size="sm" className="w-full justify-center rounded-full md:text-sm" startIcon={<Phone aria-hidden="true" className="size-4" />}>{t("contact.title")}</Button>
        </div>
      </aside>
    </header>
  );
}
