import { useEffect, useState } from "react";
import Button from "../components/ui/Button";
import { SlidersHorizontal } from "lucide-react";
import FilterPopover from "../components/ui/FilterPopover";
import Checkbox from "../components/ui/Checkbox";
import { continentCountries, continentLabels } from "../lib/continents";
import SearchField from "../components/ui/SearchField";
import StudyCountryCard from "../components/study/StudyCountryCard";
import { listPublicCountries } from "../content/studyCountriesApi";
import { studyCountryMessages } from "../content/studyCountryMessages";
import { catalogMessages } from "../content/catalogMessages";

export default function StudyAbroadPage({ locale }) {
  const m = studyCountryMessages[locale] ?? studyCountryMessages.en;
  const c = catalogMessages[locale] ?? catalogMessages.en;
  const dir = ["fa", "ps"].includes(locale) ? "rtl" : "ltr";
  const [search, setSearch] = useState("");
  const [continents, setContinents] = useState([]);
  const [pending, setPending] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [state, setState] = useState({
    loading: true,
    items: [],
    error: false,
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    listPublicCountries(controller.signal, true)
      .then((items) => setState({ loading: false, items, error: false }))
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ loading: false, items: [], error: true });
      });
    return () => controller.abort();
  }, [attempt]);
  const visible = state.items.filter(
    (item) =>
      (!continents.length ||
        continents.some((key) =>
          continentCountries[key].has(item.country_code?.toUpperCase()),
        )) &&
      (item.translations?.[locale]?.title || "")
        .toLocaleLowerCase(locale)
        .includes(search.trim().toLocaleLowerCase(locale)),
  );
  return (
    <main lang={locale} dir={dir}>
      <section className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
        <h1 className="sr-only">{m.title}</h1>
        <div className="mb-8 flex items-center justify-between gap-4 border-y border-border py-4">
          <SearchField
            className="min-w-0 flex-1 sm:max-w-xs"
            label={c.searchCountry}
            placeholder={c.searchCountry}
            clearLabel={c.clear}
            maxLength={100}
            dir={dir}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onClear={() => setSearch("")}
          />
          <FilterPopover
            hideTitle
            dir={dir}
            title={c.filter}
            open={filterOpen}
            onOpenChange={(open) => {
              if (open) setPending(continents);
              setFilterOpen(open);
            }}
            activeFilterCount={continents.length}
            activeFiltersLabel={c.filter}
            clearLabel={c.reset}
            applyLabel={c.apply}
            onClear={() => {
              setPending([]);
              setContinents([]);
              setFilterOpen(false);
            }}
            onApply={() => setContinents(pending)}
            trigger={
              <Button
                aria-label={c.filter}
                variant="outline"
                startIcon={<SlidersHorizontal className="size-4" />}
              >
                <span className="hidden md:inline">{c.filter}</span>
              </Button>
            }
          >
            <div className="grid gap-2">
              {Object.entries(
                continentLabels[locale] ?? continentLabels.en,
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm text-muted transition hover:bg-surface-muted"
                >
                  <Checkbox
                    checked={pending.includes(key)}
                    onChange={() =>
                      setPending((current) =>
                        current.includes(key)
                          ? current.filter((value) => value !== key)
                          : [...current, key],
                      )
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </FilterPopover>
        </div>
        {state.error ? (
          <div role="alert" className="py-12 text-center">
            <p>{m.publicError}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setState((current) => ({
                  ...current,
                  loading: true,
                  error: false,
                }));
                setAttempt((n) => n + 1);
              }}
            >
              {m.retry}
            </Button>
          </div>
        ) : !state.loading && !visible.length ? (
          <p role="status" className="py-16 text-center text-muted">
            {state.items.length ? c.noResults : m.empty}
          </p>
        ) : (
          <div
            className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
            aria-busy={state.loading}
          >
            {state.loading
              ? Array.from({ length: 8 }, (_, index) => (
                  <StudyCountryCard key={index} />
                ))
              : visible.map((item) => (
                  <StudyCountryCard
                    key={item.id}
                    item={item}
                    locale={locale}
                    missing={m.missing}
                  />
                ))}
          </div>
        )}
      </section>
    </main>
  );
}
