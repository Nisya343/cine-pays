import type { ProductionCountry } from "@/types/productionCountry";

export interface TmdbMovieDetails {
  id: number;
  title: string;
  originalTitle: string;
  releaseDate: string;
  productionCountries: ProductionCountry[];
}

export async function getMovieDetails(
  tmdbId: number
): Promise<TmdbMovieDetails> {
  const response = await fetch(
    `/api/tmdb/details?id=${tmdbId}`
  );

  if (!response.ok) {
    throw new Error(
      "Impossible de récupérer les informations du film."
    );
  }

  return response.json();
}