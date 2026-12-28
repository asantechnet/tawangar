export default function SectionEmptyState({ children }) {
  return <p role="status" className="mt-7 rounded-lg bg-brand-primary/[0.04] px-5 py-12 text-center text-sm font-medium text-muted sm:py-16">{children}</p>;
}
