
import type { LetterboxdFilm } from "@/types/letterboxd";
import { searchMovies } from "@/lib/tmdb/searchMovies";
import { matchFilm } from "@/lib/matching/matchFilm";

export async function identifyFilm(film: LetterboxdFilm) {
  try {
    const candidates = await searchMovies(film.name, film.year);

    return matchFilm(film, candidates);
  } catch (error) {
    return {
      status: "unmatched" as const,
      bestMatch: null,
      candidates: [],
      reason:
        error instanceof Error
          ? error.message
          : "Une erreur inconnue est survenue.",
    };
  }
}
