
import type { LetterboxdFilm } from "@/types/letterboxd";

export interface ViewingStat {
  year: number;
  count: number;
}

export function calculateViewingStats(
  films: LetterboxdFilm[]
): ViewingStat[] {
  const yearlyTotals = new Map<number, number>();

  for (const film of films) {
    if (!film.watchedDate) continue;

    const year = Number(film.watchedDate.slice(0, 4));

    if (!Number.isInteger(year) || year < 1870 || year > 2100) {
      continue;
    }

    yearlyTotals.set(
      year,
      (yearlyTotals.get(year) ?? 0) + 1
    );
  }

  return Array.from(yearlyTotals.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year - b.year);
}
