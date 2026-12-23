
import type { TmdbCandidate } from "@/lib/matching/matchFilm";

interface TmdbSearchResponse {
  totalResults: number;
  films: TmdbCandidate[];
}

export async function searchMovies(
  title: string,
  year: number
): Promise<TmdbCandidate[]> {
  const params = new URLSearchParams({
    query: title,
    year: String(year),
  });

  const response = await fetch(`/api/tmdb/search?${params.toString()}`);

  if (!response.ok) {
    throw new Error("La recherche du film sur TMDB a échoué.");
  }

  const data: TmdbSearchResponse = await response.json();

  return data.films;
}
