
"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, X, Search } from "lucide-react";

import type { IdentifiedFilm } from "@/lib/matching/identifyFilms";
import { getTmdbPosterUrl } from "@/lib/tmdb/getTmdbPosterUrl";

interface MatchReviewProps {
  films: IdentifiedFilm[];
  onCorrection: (
    letterboxdUri: string,
    selectedTmdbId: number | null
  ) => void;
}

export default function MatchReview({
  films,
  onCorrection,
}: MatchReviewProps) {
const [filter, setFilter] = useState<
  "all" | "automatic" | "manual" | "validated" | "unmatched"
>("all");

const [expandedFilm, setExpandedFilm] = useState<string | null>(null);

  const filteredFilms = films.filter((item) => {
    if (filter === "all") return true;
    return item.result.status === filter;
  });

  return (
    <section className="mt-8 space-y-5">
      <div>
        <h2 className="text-xl font-bold">
          Vérification des correspondances
        </h2>
        <p className="mt-1 text-sm text-gray-400">
          Vérifiez les films identifiés et corrigez les erreurs éventuelles.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
  {[
    { value: "all", label: "Tous" },
    { value: "automatic", label: "Automatiques" },
    { value: "manual", label: "À vérifier" },
    { value: "validated", label: "Validés manuellement" },
    { value: "unmatched", label: "Non reconnus" },
  ].map((item) => (
    <button
      key={item.value}
      type="button"
      onClick={() => setFilter(item.value as typeof filter)}
      className={`rounded-lg px-3 py-2 text-sm transition ${
        filter === item.value
          ? "bg-red-600 text-white"
          : "bg-white/10 text-gray-300 hover:bg-white/20"
      }`}
    >
      {item.label}
    </button>
  ))}
</div>


      <div className="space-y-3">
        {filteredFilms.map((item) => {
          const selected = item.result.bestMatch;

          return (
            <article
              key={item.originalFilm.letterboxdUri}
              className="rounded-xl border border-white/10 bg-[#222222] p-4"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-wide text-gray-500">
                    Film Letterboxd
                  </p>
                  <h3 className="mt-1 font-semibold">
                    {item.originalFilm.name}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {item.originalFilm.year}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {item.result.status === "automatic"
  ? "Correspondance automatique"
  : item.result.status === "manual"
    ? "Validation nécessaire"
    : item.result.status === "validated"
      ? "Validé manuellement"
      : "Aucune correspondance fiable"}
                  </p>
                </div>

                <div className="flex min-w-0 flex-1 gap-3">
                  {selected?.film.posterPath ? (
                    <Image
                      src={
                        getTmdbPosterUrl(
                          selected.film.posterPath,
                          "w185"
                        ) ?? ""
                      }
                      alt={`Affiche de ${selected.film.title}`}
                      width={80}
                      height={112}
                      unoptimized
                      className="h-28 w-20 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-20 items-center justify-center rounded-lg bg-white/5 text-gray-500">
                      <Search size={22} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-gray-500">
                      Proposition TMDB
                    </p>

                    {selected ? (
                      <>
                        <p className="mt-1 font-semibold">
                          {selected.film.title}
                        </p>
                        <p className="text-sm text-gray-400">
                          {selected.film.releaseDate}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Score : {selected.score}/100
                        </p>
                      </>
                    ) : (
                      <p className="mt-1 text-sm text-gray-400">
                        Aucune proposition sélectionnée.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
  type="button"
  onClick={() =>
    setExpandedFilm(
      expandedFilm === item.originalFilm.letterboxdUri
        ? null
        : item.originalFilm.letterboxdUri
    )
  }
  className="rounded-lg bg-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/20"
>
  {expandedFilm === item.originalFilm.letterboxdUri
    ? "Masquer les autres films"
    : "Choisir un autre film"}
</button>
                {selected && (
                  <button
                    type="button"
                    onClick={() =>
                      onCorrection(
                        item.originalFilm.letterboxdUri,
                        selected.film.id
                      )
                    }
                    className="flex items-center gap-2 rounded-lg bg-green-600/20 px-3 py-2 text-sm text-green-300 hover:bg-green-600/30"
                  >
                    <Check size={16} />
                    Confirmer ce film
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onCorrection(
                      item.originalFilm.letterboxdUri,
                      null
                    )
                  }
                  className="flex items-center gap-2 rounded-lg bg-red-600/10 px-3 py-2 text-sm text-red-300 hover:bg-red-600/20"
                >
                  <X size={16} />
                  Aucune correspondance
                </button>
              </div>
              {expandedFilm === item.originalFilm.letterboxdUri && (
  <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
    <p className="mb-3 text-sm font-semibold">
      Autres propositions TMDB
    </p>

    {item.result.candidates.length > 0 ? (
      <div className="space-y-2">
        {item.result.candidates
          .filter(
            (candidate) => candidate.film.id !== selected?.film.id
          )
          .map((candidate) => (
            <div
              key={candidate.film.id}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-medium">
                  {candidate.film.title}
                </p>
                <p className="text-xs text-gray-400">
                  {candidate.film.releaseDate} — Score : {candidate.score}/100
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onCorrection(
                    item.originalFilm.letterboxdUri,
                    candidate.film.id
                  )
                }
                className="rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 hover:bg-blue-600/30"
              >
                Sélectionner
              </button>
            </div>
          ))}
      </div>
    ) : (
      <p className="text-sm text-gray-400">
        Aucune autre proposition disponible.
      </p>
    )}
  </div>
)}
            </article>
          );
        })}
      </div>
    </section>
  );
}
