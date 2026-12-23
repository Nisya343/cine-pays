
import Papa from "papaparse";

import type {
  CsvImportResult,
  LetterboxdFilm,
  LetterboxdSource,
} from "@/types/letterboxd";

export function parseLetterboxdCsv(
  file: File,
  source: LetterboxdSource
): Promise<CsvImportResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",

      transformHeader: (header) =>
        header.replace(/^\uFEFF/, "").trim(),

      complete: (results) => {
        const errors: string[] = [];
        const headers = results.meta.fields ?? [];

        const headerMap = new Map(
          headers.map((header) => [
            header.trim().toLowerCase(),
            header,
          ])
        );

        const requiredColumns = [
          "name",
          "year",
          "letterboxd uri",
        ];

        const missingColumns = requiredColumns.filter(
          (column) => !headerMap.has(column)
        );

        if (missingColumns.length > 0) {
          reject(
            new Error(
              `Colonnes manquantes : ${missingColumns.join(", ")}`
            )
          );
          return;
        }

        const getValue = (
          row: Record<string, string>,
          column: string
        ): string => {
          const originalHeader = headerMap.get(column);

          if (!originalHeader) {
            return "";
          }

          return String(row[originalHeader] ?? "").trim();
        };

        const films: LetterboxdFilm[] = [];
        let skippedRows = 0;

        results.data.forEach((row, index) => {
          const rowNumber = index + 2;

          const name = getValue(row, "name");
          const yearValue = getValue(row, "year");
          const letterboxdUri = getValue(
            row,
            "letterboxd uri"
          );

          const year = Number(yearValue);

          if (
            !name ||
            !yearValue ||
            !Number.isInteger(year) ||
            year < 1870 ||
            year > 2100 ||
            !letterboxdUri
          ) {
            skippedRows++;
            errors.push(
              `Ligne ${rowNumber} : informations manquantes ou invalides.`
            );
            return;
          }

          const dateValue = getValue(row, "date") || null;

const loggedDate =
  source === "watched" ? dateValue : null;

const watchedDate =
  source === "diary" ? dateValue : null;

          const ratingValue = getValue(row, "rating");
          let rating: number | null = null;

          if (ratingValue) {
            const parsedRating = Number(ratingValue);

            if (
              Number.isFinite(parsedRating) &&
              parsedRating >= 0.5 &&
              parsedRating <= 5
            ) {
              rating = parsedRating;
            } else {
              errors.push(
                `Ligne ${rowNumber} : note invalide ignorée.`
              );
            }
          }

          const rewatchValue = getValue(row, "rewatch")
            .toLowerCase();

          let rewatch: boolean | null = null;

          if (["yes", "true", "1"].includes(rewatchValue)) {
            rewatch = true;
          } else if (
            ["no", "false", "0"].includes(rewatchValue)
          ) {
            rewatch = false;
          } else if (rewatchValue) {
            errors.push(
              `Ligne ${rowNumber} : valeur de revisionnage inconnue.`
            );
          }

          films.push({
            name,
            year,
            letterboxdUri,
            loggedDate,
            watchedDate,
            rating,
            rewatch,
            sourceRow: rowNumber,
          });
        });

        results.errors.forEach((error) => {
          errors.push(`Erreur CSV : ${error.message}`);
        });

        resolve({
          source,
          films,
          totalRows: results.data.length,
          skippedRows,
          errors,
        });
      },

      error: (error) => {
        reject(
          new Error(
            `Impossible de lire le fichier CSV : ${error.message}`
          )
        );
      },
    });
  });
}
