import { assetUrl } from "../config/site";

export const DEFAULT_PRIMARY_COLOR = "#ec1f27";
export const DEFAULT_SECONDARY_COLOR = "#f59b20";

export const defaultBranding = Object.freeze({
  primaryColor: DEFAULT_PRIMARY_COLOR,
  secondaryColor: DEFAULT_SECONDARY_COLOR,
  darkLogoUrl: assetUrl("media/logo.png"),
  whiteLogoUrl: assetUrl("media/logo.png"),
  faviconUrl: assetUrl("media/favicon.png"),
  hasDarkLogo: false,
  hasWhiteLogo: false,
  hasFavicon: false,
  darkLogoMediaId: null,
  whiteLogoMediaId: null,
  faviconMediaId: null,
});

export function isHexColor(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value ?? "");
}

export function toBrandingSettings(data = {}) {
  return {
    primaryColor: isHexColor(data.primary_color)
      ? data.primary_color.toLowerCase()
      : defaultBranding.primaryColor,
    secondaryColor: isHexColor(data.secondary_color)
      ? data.secondary_color.toLowerCase()
      : defaultBranding.secondaryColor,
    darkLogoUrl: data.dark_logo_url || defaultBranding.darkLogoUrl,
    whiteLogoUrl: data.white_logo_url || defaultBranding.whiteLogoUrl,
    faviconUrl: data.favicon_url || defaultBranding.faviconUrl,
    hasDarkLogo: Boolean(data.dark_logo_url),
    hasWhiteLogo: Boolean(data.white_logo_url),
    hasFavicon: Boolean(data.favicon_url),
    darkLogoMediaId: data.dark_logo_media_id ?? null,
    whiteLogoMediaId: data.white_logo_media_id ?? null,
    faviconMediaId: data.favicon_media_id ?? null,
  };
}
