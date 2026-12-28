import { countryDetailsMessages } from "../../content/countryDetailsMessages";
import Skeleton from "../ui/Skeleton";

export default function CountryDetails({ data, locale, loading }) {
  const m = countryDetailsMessages[locale] ?? countryDetailsMessages.en;
  if (loading)
    return (
      <div
        aria-busy="true"
        className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4"
      >
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    );
  if (!data) return null;
  const currencyNames = new Intl.DisplayNames(
    [locale === "fa" ? "fa-AF" : locale, "en"],
    { type: "currency" },
  );
  const currency = (data.currencies ?? [])
    .map((code) => {
      const name = currencyNames.of(code) ?? code;
      const localizedName =
        locale === "fa"
          ? code === "NZD"
            ? "دالر نیوزیلند"
            : name.replaceAll("دلار", "دالر")
          : name;
      return `${localizedName} (${code})`;
    })
    .join(", ");
  const population =
    data.population?.value != null
      ? new Intl.NumberFormat("en").format(data.population.value)
      : null;
  const year = data.population?.year
    ? new Intl.NumberFormat("en", { useGrouping: false }).format(
        Number(data.population.year),
      )
    : null;
  const fields = [
    [m.capital, data.capital?.[locale] || data.capital?.en],
    [m.population, population && `${population}${year ? ` (${year})` : ""}`],
    [m.region, m.regions[data.region]],
    [m.currency, currency],
  ].filter(([, value]) => value);
  if (!fields.length) return null;
  return (
    <section
      className="mt-6 border-t border-black/[0.06] pt-5"
      aria-label={m.title}
    >
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
        {fields.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-neutral-500">{label}</dt>
            <dd className="mt-1 break-words text-sm font-semibold text-ink">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
