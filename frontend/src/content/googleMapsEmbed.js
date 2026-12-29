export function cleanGoogleMapsEmbed(value) {
  if (!value?.trim()) return null;
  let input = value.trim().replace(/&amp;/gi, "&");
  const iframe = input.match(/<iframe\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/is);
  if (iframe) input = iframe[2];
  if (input.length > 8192 || /[\s<>"']/.test(input)) return null;
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || !["www.google.com", "google.com", "maps.google.com"].includes(url.hostname) || url.username || url.password || url.port) return null;
    if ((url.pathname === "/maps/embed" || url.pathname.startsWith("/maps/embed/v1/")) && url.search.length > 1) return `https://www.google.com${url.pathname}${url.search}`;
    let place = url.searchParams.get("q");
    const pathPlace = url.pathname.match(/^\/maps\/place\/([^/]+)/);
    if (!place && pathPlace) place = decodeURIComponent(pathPlace[1].replace(/\+/g, " "));
    if (url.pathname.startsWith("/maps") && place?.trim()) return `https://www.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;
  } catch { return null; }
  return null;
}
