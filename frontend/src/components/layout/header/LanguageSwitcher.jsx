import { useEffect, useRef, useState } from "react";
import ReactCountryFlag from "react-country-flag";
import { useTranslation } from "react-i18next";
import { assetUrl, localeMetadata, supportedLocales } from "../../../config/site";
import { localizedPath } from "../../../lib/localizedPath";
import Button from "../../ui/Button";

export default function LanguageSwitcher({ locale, slug, onNavigate }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [alignEnd, setAlignEnd] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  function updateAlignment() {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 192;
    const viewportPadding = 16;
    const isRtl = document.documentElement.dir === "rtl";
    const startWouldOverflow = isRtl
      ? rect.right - menuWidth < viewportPadding
      : rect.left + menuWidth > window.innerWidth - viewportPadding;

    setAlignEnd(startWouldOverflow);
  }

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    window.addEventListener("resize", updateAlignment);
    return () => window.removeEventListener("resize", updateAlignment);
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative">
      <Button
        aria-label={t("languageMenu")}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => {
          if (!isOpen) updateAlignment();
          setIsOpen((open) => !open);
        }}
        ref={triggerRef}
        className="block bg-transparent p-0 text-[#353535] transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary"
        size="none"
        variant="unstyled"
      >
        <span aria-hidden="true" className="block size-6 bg-current" style={{ mask: `url("${assetUrl("svg/global.svg")}") center / contain no-repeat`, WebkitMask: `url("${assetUrl("svg/global.svg")}") center / contain no-repeat` }} />
      </Button>

      <div
        role="menu"
        aria-label={t("languageMenu")}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`ui-popover absolute top-[calc(100%+0.65rem)] z-50 flex w-48 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-2xl border border-brand-primary/10 bg-white p-2 shadow-card ${alignEnd ? "start-auto end-0" : "start-0 end-auto"} xl:start-auto xl:end-0 ${
          isOpen ? "ui-popover--open" : "ui-popover--closed"
        }`}
      >
        {supportedLocales.map((language) => {
          const isCurrent = language === locale;
          return (
            <Button
              key={language}
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onNavigate(localizedPath(language, slug));
              }}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-start text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand-secondary ${
                isCurrent
                  ? "bg-brand-primary/10 text-brand-primary"
                  : "text-ink hover:bg-brand-primary/5 hover:text-brand-primary"
              }`}
              size="none"
              variant="unstyled"
            >
              <ReactCountryFlag
                countryCode={localeMetadata[language].flag}
                svg
                aria-label=""
                className="!size-5 shrink-0 rounded-full object-cover sm:!size-[1.375rem]"
              />
              <span className="flex-1">{t(`languages.${language}`)}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
