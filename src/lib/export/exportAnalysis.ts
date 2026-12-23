import type { CountryStat } from "@/lib/statistics/calculateCountryStats";
import type { CountryRatingStat } from "@/lib/statistics/calculateCountryRatings";
import type { ViewingStat } from "@/lib/statistics/calculateViewingStats";
import type { CountryCountingMode } from "@/types/countryCounting";

interface ExportAnalysisParams {
  countryStats: CountryStat[];
  countryRatings: CountryRatingStat[];
  viewingStats: ViewingStat[];
  countingMode: CountryCountingMode;
  rewatchMode: "all" | "unique";
}

function escapeCsv(value: string | number): string {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function exportAnalysisCsv({
  countryStats,
  countryRatings,
  viewingStats,
  countingMode,
  rewatchMode,
}: ExportAnalysisParams): void {

  const rows: string[][] = [];

  rows.push(["PARAMÈTRES DE L'ANALYSE"]);
  rows.push(["Mode de comptage", countingMode]);
  rows.push([
  "Gestion des revisionnages",
  rewatchMode === "all" ? "Tous les visionnages" : "Films uniques",
]);
  rows.push([]);
  rows.push(["CLASSEMENT DES PAYS"]);
  rows.push(["Code", "Pays", "Nombre de films"]);

  for (const country of countryStats) {
    rows.push([
      country.code,
      country.name,
      String(country.count),
    ]);
  }

  rows.push([]);

  rows.push(["NOTES MOYENNES PAR PAYS"]);
  rows.push(["Code", "Pays", "Note moyenne", "Films notés"]);

  for (const country of countryRatings) {
    rows.push([
      country.code,
      country.name,
      String(country.averageRating),
      String(country.ratedFilms),
    ]);
  }

  rows.push([]);

  rows.push(["ÉVOLUTION DES VISIONNAGES"]);
  rows.push(["Année", "Nombre de visionnages"]);

  for (const stat of viewingStats) {
    rows.push([
      String(stat.year),
      String(stat.count),
    ]);
  }

  const csvContent = rows
    .map((row) => row.map(escapeCsv).join(";"))
    .join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "analyse-cinepays.csv";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}