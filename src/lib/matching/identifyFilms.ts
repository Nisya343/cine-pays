
import type { LetterboxdFilm } from "@/types/letterboxd";
import { identifyFilm } from "@/lib/matching/identifyFilm";

export interface IdentifiedFilm {
  originalFilm: LetterboxdFilm;
  result: Awaited<ReturnType<typeof identifyFilm>>;
}

export interface IdentificationProgress {
  current: number;
  total: number;
}

export async function identifyFilms(
  films: LetterboxdFilm[],
  onProgress?: (progress: IdentificationProgress) => void
): Promise<IdentifiedFilm[]> {
  const results: IdentifiedFilm[] = [];

  for (let index = 0; index < films.length; index++) {
    const film = films[index];

    const result = await identifyFilm(film);

    results.push({
      originalFilm: film,
      result,
    });

    onProgress?.({
      current: index + 1,
      total: films.length,
    });

    // Petite pause entre les requêtes pour éviter de solliciter
    // trop rapidement l'API TMDB.
    if (index < films.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  return results;
}
