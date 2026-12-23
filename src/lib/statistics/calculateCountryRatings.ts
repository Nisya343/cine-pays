
import type { FilmWithCountries } from "@/lib/tmdb/getMoviesCountries";
import type { CountryCountingMode } from "@/types/countryCounting";
import { getEffectiveCountries } from "@/lib/statistics/getEffectiveCountries";

export interface CountryRatingStat {
  code: string;
  name: string;
  averageRating: number;
  ratedFilms: number;
}

export function calculateCountryRatings(
  films: FilmWithCountries[],
  mode: CountryCountingMode = "weighted"
): CountryRatingStat[] {
  const countryTotals = new Map<
    string,
    {
      name: string;
      totalRating: number;
      totalWeight: number;
      ratedFilms: number;
    }
  >();

  for (const film of films) {
    const rating = film.originalFilm.rating;

    if (rating === null) continue;

    const countries = getEffectiveCountries(film);

    const uniqueCountries = Array.from(
      new Map(countries.map((country) => [country.code, country])).values()
    );

    if (uniqueCountries.length === 0) continue;

    const countriesToCount =
      mode === "main" ? uniqueCountries.slice(0, 1) : uniqueCountries;

    const weight =
      mode === "weighted" ? 1 / uniqueCountries.length : 1;

    for (const country of countriesToCount) {
      const existing = countryTotals.get(country.code);

      countryTotals.set(country.code, {
        name: country.name,
        totalRating:
          (existing?.totalRating ?? 0) + rating * weight,
        totalWeight:
          (existing?.totalWeight ?? 0) + weight,
        ratedFilms: (existing?.ratedFilms ?? 0) + 1,
      });
    }
  }

  return Array.from(countryTotals.entries())
    .map(([code, value]) => ({
      code,
      name: value.name,
      averageRating: Number(
        (value.totalRating / value.totalWeight).toFixed(2)
      ),
      ratedFilms: value.ratedFilms,
    }))
    .sort((a, b) => b.averageRating - a.averageRating);
}
