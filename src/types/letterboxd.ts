
export type LetterboxdSource = "watched" | "diary";

export interface LetterboxdFilm {
  name: string;
  year: number;
  letterboxdUri: string;

  // Date associée à l'entrée dans Letterboxd
  loggedDate: string | null;

  // Date effective du visionnage
  watchedDate: string | null;

  // Informations facultatives
  rating: number | null;
  rewatch: boolean | null;

  // Numéro de ligne dans le fichier original
  sourceRow: number;
}

export interface CsvImportResult {
  source: LetterboxdSource;
  films: LetterboxdFilm[];
  totalRows: number;
  skippedRows: number;
  errors: string[];
}
