
import type { LetterboxdFilm } from "@/types/letterboxd";

export interface TmdbCandidate {
  id: number;
  title: string;
  originalTitle: string;
  releaseDate: string;
  posterPath: string | null;
}


export type MatchStatus =
  | "automatic"
  | "manual"
  | "validated"
  | "unmatched";

export interface ScoredCandidate {
  film: TmdbCandidate;
  score: number;
  titleScore: number;
  yearScore: number;
}

export interface MatchResult {
  status: MatchStatus;
  bestMatch: ScoredCandidate | null;
  candidates: ScoredCandidate[];
  reason: string;
}

// Normalise les titres pour faciliter leur comparaison.
function normalizeTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// Calcule la similarité entre deux chaînes.
function calculateSimilarity(
  first: string,
  second: string
): number {
  const a = normalizeTitle(first);
  const b = normalizeTitle(second);

  if (!a || !b) return 0;
  if (a === b) return 1;

  const matrix = Array.from(
    { length: a.length + 1 },
    () => Array<number>(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) {
    matrix[i][0] = i;
  }

  for (let j = 0; j <= b.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;

      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  const distance = matrix[a.length][b.length];

  return 1 - distance / Math.max(a.length, b.length);
}

// Compare le titre Letterboxd avec les titres TMDB.
function calculateTitleScore(
  letterboxdTitle: string,
  candidate: TmdbCandidate
): number {
  const similarities = [
    calculateSimilarity(letterboxdTitle, candidate.title),
    calculateSimilarity(letterboxdTitle, candidate.originalTitle),
  ];

  const bestSimilarity = Math.max(...similarities);

  if (bestSimilarity === 1) return 60;
  if (bestSimilarity >= 0.9) return 55;
  if (bestSimilarity >= 0.8) return 48;
  if (bestSimilarity >= 0.7) return 40;

  return 0;
}

// Compare les années de sortie.
function calculateYearScore(
  letterboxdYear: number,
  releaseDate: string
): number {
  if (!releaseDate) return 0;

  const releaseYear = Number(releaseDate.slice(0, 4));

  if (!Number.isInteger(releaseYear)) return 0;

  const difference = Math.abs(
    letterboxdYear - releaseYear
  );

  if (difference === 0) return 40;
  if (difference === 1) return 20;
  if (difference === 2) return 10;

  return 0;
}

// Attribue un score à chaque candidat TMDB.
function scoreCandidate(
  film: LetterboxdFilm,
  candidate: TmdbCandidate
): ScoredCandidate {
  const titleScore = calculateTitleScore(
    film.name,
    candidate
  );

  const yearScore = calculateYearScore(
    film.year,
    candidate.releaseDate
  );

  return {
    film: candidate,
    titleScore,
    yearScore,
    score: titleScore + yearScore,
  };
}

// Identifie la meilleure correspondance.
export function matchFilm(
  film: LetterboxdFilm,
  candidates: TmdbCandidate[]
): MatchResult {
  if (candidates.length === 0) {
    return {
      status: "unmatched",
      bestMatch: null,
      candidates: [],
      reason: "Aucun résultat trouvé sur TMDB.",
    };
  }

  const scoredCandidates = candidates
    .map((candidate) => scoreCandidate(film, candidate))
    .sort((a, b) => b.score - a.score);

  const bestMatch = scoredCandidates[0];
  const secondMatch = scoredCandidates[1];

  if (!bestMatch || bestMatch.score < 70) {
    return {
      status: "unmatched",
      bestMatch: bestMatch ?? null,
      candidates: scoredCandidates,
      reason: "Aucune correspondance suffisamment fiable.",
    };
  }

  const scoreDifference = secondMatch
    ? bestMatch.score - secondMatch.score
    : Infinity;

  if (
    bestMatch.score >= 95 &&
    scoreDifference >= 10
  ) {
    return {
      status: "automatic",
      bestMatch,
      candidates: scoredCandidates,
      reason: "Correspondance très fiable.",
    };
  }

  return {
    status: "manual",
    bestMatch,
    candidates: scoredCandidates,
    reason: "Une validation manuelle est nécessaire.",
  };
}
