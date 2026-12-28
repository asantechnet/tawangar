// Circular flags by HatScripts, MIT licensed; rectangular flags remain separate.
const flags = import.meta.glob("../../../node_modules/circle-flags/flags/*.svg", { eager: true, query: "?url&no-inline", import: "default" });

export default function CircleCountryFlag({ code, className = "size-5" }) {
  const src = flags[`../../../node_modules/circle-flags/flags/${code?.toLowerCase()}.svg`];
  return src ? <img src={src} alt="" aria-hidden="true" className={`shrink-0 ${className}`} /> : null;
}
