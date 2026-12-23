
"use client";

import { useState } from "react";
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Search,
} from "lucide-react";

import MatchReview from "@/components/matching/MatchReview";
import WorldMap from "@/components/statistics/WorldMap";
import ViewingChart from "@/components/statistics/ViewingChart";
import CountryCorrection from "@/components/statistics/CountryCorrection";

import { parseLetterboxdCsv } from "@/lib/csv/parseLetterboxdCsv";
import { identifyFilms } from "@/lib/matching/identifyFilms";
import { getMoviesCountries } from "@/lib/tmdb/getMoviesCountries";

import { calculateCountryStats } from "@/lib/statistics/calculateCountryStats";
import { calculateCountryRatings } from "@/lib/statistics/calculateCountryRatings";
import { calculateViewingStats } from "@/lib/statistics/calculateViewingStats";
import { getEffectiveCountries } from "@/lib/statistics/getEffectiveCountries";

import type { CsvImportResult } from "@/types/letterboxd";
import type {
  IdentifiedFilm,
  IdentificationProgress,
} from "@/lib/matching/identifyFilms";
import type { FilmWithCountries } from "@/lib/tmdb/getMoviesCountries";
import type { CountryCountingMode } from "@/types/countryCounting";
import type { ProductionCountry } from "@/types/productionCountry";
export default function CsvImporter() {
  const [watchedFile, setWatchedFile] = useState<File | null>(null);
  const [diaryFile, setDiaryFile] = useState<File | null>(null);

  const [results, setResults] = useState<CsvImportResult[]>([]);
  const [identificationResults, setIdentificationResults] =
    useState<IdentifiedFilm[]>([]);

  const [progress, setProgress] = useState<IdentificationProgress>({
    current: 0,
    total: 0,
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [identifying, setIdentifying] = useState(false);

  const [filmsWithCountries, setFilmsWithCountries] =
    useState<FilmWithCountries[]>([]);

  const [countingMode, setCountingMode] =
    useState<CountryCountingMode>("weighted");

  const [countryProgress, setCountryProgress] = useState({
    current: 0,
    total: 0,
  });

  const [loadingCountries, setLoadingCountries] = useState(false);

  const countryStats = calculateCountryStats(
    filmsWithCountries,
    countingMode
  );
const countryRatings = calculateCountryRatings(
  filmsWithCountries,
  countingMode
);
  // Toutes les entrÃƒÂ©es du diary sont conservÃƒÂ©es,
  // y compris les revisionnages.
  const diaryFilms = results
    .filter((result) => result.source === "diary")
    .flatMap((result) => result.films);

  const viewingStats = calculateViewingStats(diaryFilms);

  async function handleImport() {
    setError("");
    setResults([]);
    setIdentificationResults([]);
    setFilmsWithCountries([]);
    setProgress({ current: 0, total: 0 });

    if (!watchedFile && !diaryFile) {
      setError("SÃƒÂ©lectionne au moins un fichier CSV.");
      return;
    }

    setLoading(true);

    try {
      const imports: CsvImportResult[] = [];

      if (watchedFile) {
        const result = await parseLetterboxdCsv(
          watchedFile,
          "watched"
        );
        imports.push(result);
      }

      if (diaryFile) {
        const result = await parseLetterboxdCsv(
          diaryFile,
          "diary"
        );
        imports.push(result);
      }

      setResults(imports);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant l'import."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleIdentification() {
    setError("");
    setIdentificationResults([]);
    setFilmsWithCountries([]);
    setIdentifying(true);

    try {
      const allFilms = results.flatMap(
        (result) => result.films
      );

      // On identifie chaque film une seule fois.
      const uniqueFilms = Array.from(
        new Map(
          allFilms.map((film) => [
            film.letterboxdUri,
            film,
          ])
        ).values()
      );

      setProgress({
        current: 0,
        total: uniqueFilms.length,
      });

      const identified = await identifyFilms(
        uniqueFilms,
        (newProgress) => setProgress(newProgress)
      );

      setIdentificationResults(identified);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant l'identification."
      );
    } finally {
      setIdentifying(false);
    }
  }

  async function handleLoadCountries() {
    setError("");
    setFilmsWithCountries([]);
    setLoadingCountries(true);

    try {
      const validatedFilms = identificationResults.filter(
        (item) =>
          item.result.status === "automatic" ||
          item.result.status === "validated"
      );

      setCountryProgress({
        current: 0,
        total: validatedFilms.length,
      });

      const films = await getMoviesCountries(
        validatedFilms,
        (current, total) => {
          setCountryProgress({ current, total });
        }
      );

      setFilmsWithCountries(films);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant la rÃƒÂ©cupÃƒÂ©ration des pays."
      );
    } finally {
      setLoadingCountries(false);
    }
  }

  // Correction manuelle d'une correspondance TMDB.
  function handleCorrection(
    letterboxdUri: string,
    selectedTmdbId: number | null
  ) {
    setIdentificationResults((previous) =>
      previous.map((item) => {
        if (item.originalFilm.letterboxdUri !== letterboxdUri) {
          return item;
        }

        if (selectedTmdbId === null) {
          return {
            ...item,
            result: {
              ...item.result,
              status: "unmatched",
              bestMatch: null,
              reason: "Aucune correspondance validÃƒÂ©e par l'utilisateur.",
            },
          };
        }

        const selectedCandidate = item.result.candidates.find(
          (candidate) => candidate.film.id === selectedTmdbId
        );

        if (!selectedCandidate) {
          return item;
        }

        return {
          ...item,
          result: {
            ...item.result,
            status: "validated",
            bestMatch: selectedCandidate,
            reason: "Correspondance confirmÃƒÂ©e par l'utilisateur.",
          },
        };
      })
    );

    // Les pays doivent ÃƒÂªtre recalculÃƒÂ©s aprÃƒÂ¨s une correction.
    setFilmsWithCountries([]);
  }

  // Correction manuelle des pays de production.
  function handleCountryCorrection(
    letterboxdUri: string,
    countries: ProductionCountry[]
  ) {
    setFilmsWithCountries((previous) =>
      previous.map((film) =>
        film.originalFilm.letterboxdUri === letterboxdUri
          ? {
              ...film,
              correctedProductionCountries: countries,
            }
          : film
      )
    );
  }

  const automaticCount = identificationResults.filter(
    (item) => item.result.status === "automatic"
  ).length;

  const manualCount = identificationResults.filter(
    (item) => item.result.status === "manual"
  ).length;

  const unmatchedCount = identificationResults.filter(
    (item) => item.result.status === "unmatched"
  ).length;

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#191919] p-6 sm:p-8">

      {/* En-tÃƒÂªte */}
      <div className="mb-6">
        <div className="mb-3 flex items-center gap-2 text-red-400">
          <FileSpreadsheet size={22} />
          <span className="text-sm font-semibold uppercase tracking-wider">
            Importation
          </span>
        </div>

        <h2 className="text-2xl font-bold">
          Importez votre historique Letterboxd
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-400">
          SÃƒÂ©lectionnez les fichiers CSV exportÃƒÂ©s depuis
          Letterboxd. Vos fichiers sont analysÃƒÂ©s localement
          dans votre navigateur.
        </p>
      </div>

      {/* SÃƒÂ©lection des fichiers */}
      <div className="space-y-4">
        <label className="block rounded-xl border border-white/10 bg-[#222222] p-4">
          <span className="mb-2 block text-sm font-medium">
            watched.csv
          </span>

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              setWatchedFile(event.target.files?.[0] ?? null);
              setResults([]);
              setIdentificationResults([]);
              setFilmsWithCountries([]);
              setError("");
            }}
            className="block w-full text-sm text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:text-white hover:file:bg-white/20"
          />

          {watchedFile && (
            <span className="mt-2 block text-xs text-gray-400">
              {watchedFile.name}
            </span>
          )}
        </label>

        <label className="block rounded-xl border border-white/10 bg-[#222222] p-4">
          <span className="mb-2 block text-sm font-medium">
            diary.csv
          </span>

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              setDiaryFile(event.target.files?.[0] ?? null);
              setResults([]);
              setIdentificationResults([]);
              setFilmsWithCountries([]);
              setError("");
            }}
            className="block w-full text-sm text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:text-white hover:file:bg-white/20"
          />

          {diaryFile && (
            <span className="mt-2 block text-xs text-gray-400">
              {diaryFile.name}
            </span>
          )}
        </label>
      </div>

      {/* Importation */}
      <button
        type="button"
        onClick={handleImport}
        disabled={loading || identifying || (!watchedFile && !diaryFile)}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Analyse en cours...
          </>
        ) : (
          "Importer mes fichiers"
        )}
      </button>

      {/* Erreurs */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
        >
          <AlertCircle size={20} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* RÃƒÂ©sultats de l'importation */}
      {results.length > 0 && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle2 size={20} />
            <span className="font-semibold">
              Importation terminÃƒÂ©e
            </span>
          </div>

          {results.map((result) => (
            <div
              key={result.source}
              className="rounded-xl border border-white/10 bg-[#222222] p-4"
            >
              <h3 className="font-semibold">
                {result.source === "watched"
                  ? "watched.csv"
                  : "diary.csv"}
              </h3>

              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-400">Lignes lues</p>
                  <p className="mt-1 text-xl font-bold">
                    {result.totalRows}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400">Films reconnus</p>
                  <p className="mt-1 text-xl font-bold">
                    {result.films.length}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400">Lignes ignorÃƒÂ©es</p>
                  <p className="mt-1 text-xl font-bold">
                    {result.skippedRows}
                  </p>
                </div>
              </div>

              {result.errors.length > 0 && (
                <details className="mt-4 text-sm text-yellow-400">
                  <summary className="cursor-pointer">
                    Voir les avertissements ({result.errors.length})
                  </summary>

                  <ul className="mt-2 max-h-40 list-inside list-disc space-y-1 overflow-y-auto text-xs text-gray-400">
                    {result.errors.map((message, index) => (
                      <li key={index}>{message}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={handleIdentification}
            disabled={identifying || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-3 font-semibold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {identifying ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Identification en cours...
              </>
            ) : (
              <>
                <Search size={18} />
                Identifier mes films avec TMDB
              </>
            )}
          </button>
        </div>
      )}

      {/* Graphique annuel */}
      {results.some((result) => result.source === "diary") && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#222222] p-5">
          <h2 className="mb-2 text-xl font-bold">
            Ãƒâ€°volution de mes visionnages
          </h2>

          <p className="mb-4 text-sm text-gray-400">
            Nombre de visionnages par annÃƒÂ©e, revisionnages compris.
          </p>

          <ViewingChart data={viewingStats} />
        </div>
      )}

      {/* Progression de l'identification */}
      {identifying && (
        <div
          className="mt-6 rounded-xl border border-white/10 bg-[#222222] p-4"
          aria-live="polite"
        >
          <div className="mb-3 flex justify-between text-sm">
            <span className="text-gray-300">
              Identification des films
            </span>

            <span className="font-semibold tabular-nums">
              {progress.current} / {progress.total}
            </span>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.current}
          >
            <div
              className="h-full rounded-full bg-red-500 transition-all duration-300"
              style={{
                width:
                  progress.total > 0
                    ? `${(progress.current / progress.total) * 100}%`
                    : "0%",
              }}
            />
          </div>

          <p className="mt-3 text-xs text-gray-400">
            Les films sont recherchÃƒÂ©s progressivement sur TMDB.
          </p>
        </div>
      )}

      {/* RÃƒÂ©sultats de l'identification */}
      {identificationResults.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle2 size={20} />
            <span className="font-semibold">
              Identification terminÃƒÂ©e
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-green-500/10 p-3">
              <p className="text-2xl font-bold text-green-400">
                {automaticCount}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Automatiques
              </p>
            </div>

            <div className="rounded-xl bg-yellow-500/10 p-3">
              <p className="text-2xl font-bold text-yellow-400">
                {manualCount}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Ãƒâ‚¬ vÃƒÂ©rifier
              </p>
            </div>

            <div className="rounded-xl bg-red-500/10 p-3">
              <p className="text-2xl font-bold text-red-400">
                {unmatchedCount}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Non reconnus
              </p>
            </div>
          </div>

          <MatchReview
            films={identificationResults}
            onCorrection={handleCorrection}
          />

          {/* RÃƒÂ©cupÃƒÂ©ration des pays */}
          <button
            type="button"
            onClick={handleLoadCountries}
            disabled={loadingCountries || identifying}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/40 bg-blue-500/10 px-5 py-3 font-semibold text-blue-300 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loadingCountries ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                RÃƒÂ©cupÃƒÂ©ration des pays en cours...
              </>
            ) : (
              <>
                <Search size={18} />
                RÃƒÂ©cupÃƒÂ©rer les pays de production
              </>
            )}
          </button>

          {loadingCountries && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-400">
                <span>RÃƒÂ©cupÃƒÂ©ration des pays de production...</span>
                <span>
                  {countryProgress.current}/{countryProgress.total}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{
                    width: `${
                      countryProgress.total > 0
                        ? (countryProgress.current / countryProgress.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Statistiques des pays de production */}
      {filmsWithCountries.length > 0 && (
        <div className="mt-8 space-y-4">
          <div className="rounded-xl border border-white/10 bg-[#222222] p-5">
            <h2 className="mb-4 text-xl font-bold">
              RÃƒÂ©partition par pays de production
            </h2>

            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-sm text-gray-400">Films traitÃƒÂ©s</p>
                <p className="mt-1 text-2xl font-bold">
                  {filmsWithCountries.length}
                </p>
              </div>

              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-sm text-gray-400">Pays reprÃƒÂ©sentÃƒÂ©s</p>
                <p className="mt-1 text-2xl font-bold">
                  {countryStats.length}
                </p>
              </div>
            </div>

            <label className="mb-2 block text-sm text-gray-400">
              Mode de comptabilisation
            </label>

            <select
              value={countingMode}
              onChange={(event) =>
                setCountingMode(
                  event.target.value as CountryCountingMode
                )
              }
              className="mb-5 w-full rounded-lg border border-white/10 bg-[#333333] p-3 text-white"
            >
              <option value="weighted">PondÃƒÂ©rÃƒÂ© Ã¢â‚¬â€ parts ÃƒÂ©gales</option>
              <option value="complete">Complet Ã¢â‚¬â€ un film par pays</option>
              <option value="main">Principal Ã¢â‚¬â€ premier pays uniquement</option>
            </select>

            {countryStats.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-3 text-sm font-medium text-gray-400">
                  Carte de mes pays de production
                </h3>

                <WorldMap
                  countryStats={countryStats}
                  filmsWithCountries={filmsWithCountries}
                />
              </div>
            )}

            {countryStats.length > 0 ? (
              <div className="space-y-4">
                {countryStats.map((country) => {
                  const maxCount = countryStats[0]?.count || 1;
                  const percentage = (country.count / maxCount) * 100;

                  return (
                    <div key={country.code}>
                      <div className="mb-1 flex items-center justify-between gap-3">
                        <span className="font-medium">
                          {country.name}
                        </span>

                        <span className="font-semibold text-blue-300">
                          {country.count.toLocaleString("fr-FR", {
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                Aucune statistique disponible pour le moment.
              </p>
            )}
          </div>

{/* Notes moyennes par pays */}
<div className="rounded-xl border border-white/10 bg-[#222222] p-5">
  <h2 className="mb-2 text-xl font-bold">
    Mes notes moyennes par pays
  </h2>

  <p className="mb-4 text-sm text-gray-400">
    Moyenne des notes Letterboxd des films associÃƒÂ©s ÃƒÂ  chaque pays.
  </p>

  {countryRatings.length > 0 ? (
    <div className="space-y-3">
      {countryRatings.map((country) => (
        <div
          key={country.code}
          className="flex items-center justify-between gap-3 rounded-lg bg-white/5 p-3"
        >
          <div>
            <p className="font-medium">{country.name}</p>
            <p className="text-xs text-gray-400">
              {country.ratedFilms} film(s) notÃƒÂ©(s)
            </p>
          </div>

          <span className="font-bold text-yellow-400">
            {country.averageRating.toLocaleString("fr-FR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} / 5
          </span>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-sm text-gray-400">
      Aucune note disponible pour le moment.
    </p>
  )}
</div>
          {/* Films dont la récupération TMDB a échoué */}
          {filmsWithCountries.some((film) => film.countryFetchError) && (
            <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
              <h3 className="font-semibold text-yellow-300">
                Certains films n'ont pas pu ÃƒÂªtre traitÃƒÂ©s
              </h3>

              <ul className="mt-2 space-y-2 text-sm text-gray-300">
                {filmsWithCountries
                  .filter((film) => film.countryFetchError)
                  .map((film) => (
                    <li key={film.originalFilm.letterboxdUri}>
                      {film.originalFilm.name} : {film.countryFetchError}
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {/* DÃƒÂ©tail et correction des pays */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold">
              Pays de production rÃƒÂ©cupÃƒÂ©rÃƒÂ©s
            </h2>

            {filmsWithCountries.map((item) => (
              <div
                key={item.originalFilm.letterboxdUri}
                className="rounded-xl border border-white/10 bg-[#222222] p-4"
              >
                <h3 className="font-semibold">
                  {item.originalFilm.name} ({item.originalFilm.year})
                </h3>

                {getEffectiveCountries(item).length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {getEffectiveCountries(item).map((country) => (
                      <span
                        key={country.code}
                        className="rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-300"
                      >
                        {country.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-400">
                    Aucun pays de production renseignÃƒÂ© par TMDB.
                  </p>
                )}

                <CountryCorrection
                  originalCountries={item.productionCountries}
                  correctedCountries={item.correctedProductionCountries}
                  onSave={(countries) =>
                    handleCountryCorrection(
                      item.originalFilm.letterboxdUri,
                      countries
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}



