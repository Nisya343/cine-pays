import type { FilmWithCountries } from "@/lib/tmdb/getMoviesCountries";
import type { CountryCountingMode } from "@/types/countryCounting";
import { getEffectiveCountries } from "@/lib/statistics/getEffectiveCountries";
export interface CountryStat {
  code: string;
  name: string;
  count: number;
}

export function calculateCountryStats(
  films: FilmWithCountries[],
  mode: CountryCountingMode = "weighted"
): CountryStat[] {
  const countryTotals = new Map<
    string,
    { name: string; count: number }
  >();

  for (const film of films) {
    const countries = getEffectiveCountries(film);

    if (countries.length === 0) continue;

    const uniqueCountries = Array.from(
      new Map(countries.map((country) => [country.code, country])).values()
    );

    let weight = 1;

    if (mode === "weighted") {
      weight = 1 / uniqueCountries.length;
    }

    const countriesToCount =
      mode === "main" ? uniqueCountries.slice(0, 1) : uniqueCountries;

    for (const country of countriesToCount) {
      const existing = countryTotals.get(country.code);

      countryTotals.set(country.code, {
        name: country.name,
        count: (existing?.count ?? 0) + weight,
      });
    }
  }

  return Array.from(countryTotals.entries())
    .map(([code, value]) => ({
      code,
      name: value.name,
      count: Number(value.count.toFixed(4)),
    }))
    .sort((a, b) => b.count - a.count);
}