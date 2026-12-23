import type { FilmWithCountries } from "@/lib/tmdb/getMoviesCountries";

export function getEffectiveCountries(film: FilmWithCountries) {
  return film.correctedProductionCountries ??
    film.productionCountries;
}