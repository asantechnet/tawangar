import { useState } from "react";
import { useBranding } from "../../branding/brandingContext";
import { defaultBranding } from "../../branding/brandingDefaults";

/**
 * Presentation-only logo that reads an already-loaded shared branding value.
 * A caller may still provide `src` for a one-off context.
 */
export default function TawangarLogo({
  alt = "Tawangar Educational Consultancy logo",
  className = "",
  imageClassName = "",
  src,
  variant = "default",
}) {
  const { branding } = useBranding();
  const [failedSources, setFailedSources] = useState([]);
  const brandingSource = variant === "inverse" ? branding.whiteLogoUrl : branding.darkLogoUrl;
  const fallbackSource = variant === "inverse" ? defaultBranding.whiteLogoUrl : defaultBranding.darkLogoUrl;
  const preferredSource = src ?? brandingSource;
  const source = failedSources.includes(preferredSource) ? fallbackSource : preferredSource;
  const hasImageError = !source || failedSources.includes(source);

  if (hasImageError) {
    return (
      <span
        aria-label={alt}
        className={`inline-flex items-center font-heading text-lg font-extrabold tracking-tight ${
          variant === "inverse" ? "text-white" : "text-brand-primary"
        } ${className}`}
        role="img"
      >
        Tawangar
      </span>
    );
  }

  return (
    <img
      alt={alt}
      className={`block object-contain ${className} ${imageClassName}`}
      onError={() => {
        setFailedSources((sources) => (
          sources.includes(source) ? sources : [...sources, source]
        ));
      }}
      src={source}
    />
  );
}
