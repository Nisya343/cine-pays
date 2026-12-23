
import type { IdentifiedFilm } from "@/lib/matching/identifyFilms";
import { getMovieDetails } from "@/lib/tmdb/getMovieDetails";

export interface FilmWithCountries extends IdentifiedFilm {
  // Données originales récupérées depuis TMDB
  productionCountries: Awaited<
    ReturnType<typeof getMovieDetails>
  >["productionCountries"];

  // Corrections effectuées par l'utilisateur
  correctedProductionCountries?: Awaited<
    ReturnType<typeof getMovieDetails>
  >["productionCountries"];

  // Erreur éventuelle de récupération
  countryFetchError?: string;
}

export async function getMoviesCountries(
  films: IdentifiedFilm[],
  onProgress?: (current: number, total: number) => void
): Promise<FilmWithCountries[]> {
  const results: FilmWithCountries[] = [];

  const validatedFilms = films.filter(
    (item) =>
      item.result.status === "automatic" ||
      item.result.status === "validated"
  );

  for (let index = 0; index < validatedFilms.length; index++) {
    const item = validatedFilms[index];
    const tmdbId = item.result.bestMatch?.film.id;

    if (!tmdbId) {
      results.push({
        ...item,
        productionCountries: [],
        countryFetchError: "Identifiant TMDB manquant.",
      });
      onProgress?.(index + 1, validatedFilms.length);
      continue;
    }

    try {
      const details = await getMovieDetails(tmdbId);

      results.push({
        ...item,
        productionCountries: details.productionCountries,
      });
    } catch (error) {
      console.error(
        `Erreur pour ${item.originalFilm.name}:`,
        error
      );

      results.push({
        ...item,
        productionCountries: [],
        countryFetchError:
          error instanceof Error
            ? error.message
            : "Erreur inconnue lors de la récupération.",
      });
    }

    onProgress?.(index + 1, validatedFilms.length);

    if (index < validatedFilms.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  return results;
}
