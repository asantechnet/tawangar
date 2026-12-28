import countryCodes from "i18n-iso-countries/codes.json";
import pashtoCountries from "i18n-iso-countries/langs/ps.json";

// ISO 3166-1 codes are bundled locally; display names use the browser's CLDR data.
export function getCountries(locale = "en") {
  const language = locale === "fa" ? "fa-AF" : locale;
  const names = new Intl.DisplayNames([language, "en"], { type: "region" });
  const english = new Intl.DisplayNames(["en"], { type: "region" });
  const collator = new Intl.Collator(language);
  return countryCodes.map(([code]) => {
    const pashtoName = pashtoCountries.countries[code];
    return { code, name: locale === "ps" && pashtoName ? (Array.isArray(pashtoName) ? pashtoName[0] : pashtoName) : names.of(code), english: english.of(code) };
  })
    .sort((a, b) => collator.compare(a.name, b.name));
}
