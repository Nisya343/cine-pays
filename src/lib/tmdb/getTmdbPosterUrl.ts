
export function getTmdbPosterUrl(
  posterPath: string | null,
  size: "w92" | "w185" | "w342" | "w500" = "w185"
): string | null {
  if (!posterPath) {
    return null;
  }

  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}
