export default function LocationMap({ url, title, className = "" }) {
  return <iframe title={title} src={url} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className={`block h-64 w-full rounded-lg border-0 bg-surface-muted sm:h-80 lg:h-96 ${className}`} />;
}
