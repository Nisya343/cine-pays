
"use client";

import {
  ComposableMap,
  Geographies,
  Geography,
} from "react-simple-maps";

import * as countries from "i18n-iso-countries";
import { useState } from "react";
import type { FilmWithCountries } from "@/lib/tmdb/getMoviesCountries";
import Image from "next/image";
import { getTmdbPosterUrl } from "@/lib/tmdb/getTmdbPosterUrl";
import { getEffectiveCountries } from "@/lib/statistics/getEffectiveCountries";
interface CountryStat {
  code: string;
  name: string;
  count: number;
}
function getCountryColor(count: number): string {
  if (count >= 20) return "#1E3A8A";
  if (count >= 10) return "#1D4ED8";
  if (count >= 5) return "#3B82F6";
  if (count >= 2) return "#60A5FA";
  return "#93C5FD";
}
interface WorldMapProps {
  countryStats: CountryStat[];
  filmsWithCountries: FilmWithCountries[];
}

export default function WorldMap({
  countryStats,
  filmsWithCountries,
}: WorldMapProps) {
  const [hoveredCountry, setHoveredCountry] =
    useState<CountryStat | null>(null);

  const [selectedCountry, setSelectedCountry] =
    useState<CountryStat | null>(null);

  const selectedFilms = selectedCountry
    ? filmsWithCountries.filter((film) =>
        getEffectiveCountries(film).some(
  (country) => country.code === selectedCountry.code
)
      )
    : [];

  return (
    <div className="w-full overflow-hidden rounded-xl bg-[#222222] p-3">
      <ComposableMap
        projection="geoEqualEarth"
        projectionConfig={{ scale: 150 }}
        style={{ width: "100%", height: "auto" }}
      >
        <Geographies geography="https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json">
          {({ geographies }) =>
            geographies.map((geo) => {
              const countryCode = countries.numericToAlpha2(
                String(geo.id)
              );

              const country = countryStats.find(
                (item) => item.code === countryCode
              );

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                 fill={country ? getCountryColor(country.count) : "#444444"}
                  stroke="#191919"
                  strokeWidth={0.5}
                  onMouseEnter={() =>
                    setHoveredCountry(country ?? null)
                  }
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={() => {
                    if (country) {
                      setSelectedCountry((previous) =>
                        previous?.code === country.code
                          ? null
                          : country
                      );
                    }
                  }}
                  style={{ outline: "none" }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>
<div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-300">
  {[
    { color: "#93C5FD", label: "1 film" },
    { color: "#60A5FA", label: "2 à 4 films" },
    { color: "#3B82F6", label: "5 à 9 films" },
    { color: "#1D4ED8", label: "10 à 19 films" },
    { color: "#1E3A8A", label: "20 films et +" },
  ].map((item) => (
    <div key={item.label} className="flex items-center gap-2">
      <span
        className="h-3 w-3 rounded-sm"
        style={{ backgroundColor: item.color }}
      />
      <span>{item.label}</span>
    </div>
  ))}
  <div className="flex items-center gap-2">
    <span className="h-3 w-3 rounded-sm bg-[#444444]" />
    <span>Aucun film</span>
  </div>
</div>
      {hoveredCountry && (
        <div className="mt-3 rounded-lg border border-white/10 bg-[#333333] p-3">
          <p className="font-semibold text-white">
            {hoveredCountry.name}
          </p>
          <p className="mt-1 text-sm text-blue-300">
            {hoveredCountry.count.toLocaleString("fr-FR", {
              maximumFractionDigits: 2,
            })} films
          </p>
        </div>
      )}

      {selectedCountry && (
        <div className="mt-3 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">
              Films produits en {selectedCountry.name}
            </h3>

            <button
              type="button"
              onClick={() => setSelectedCountry(null)}
              className="text-sm text-gray-400 hover:text-white"
            >
              Fermer
            </button>
          </div>

          <p className="mt-2 text-sm text-blue-300">
            {selectedFilms.length} film(s) dans ton historique
          </p>

          {selectedFilms.length > 0 ? (
            <div className="mt-4 space-y-2">
              {selectedFilms.map((film) => {
                const posterUrl = getTmdbPosterUrl(
                  film.result.bestMatch?.film.posterPath ?? null,
                  "w92"
                );

                return (
                  <div
                    key={film.originalFilm.letterboxdUri}
                    className="rounded-lg bg-white/5 p-3"
                  >
                    <div className="flex items-center gap-3">
                      {posterUrl && (
                        <Image
                          src={posterUrl}
                          alt={`Affiche de ${film.originalFilm.name}`}
                          width={46}
                          height={69}
                          className="rounded object-cover"
                        />
                      )}

                      <div>
                        <p className="font-medium text-white">
                          {film.originalFilm.name}
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          {film.originalFilm.year}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-3 text-sm text-gray-400">
              Aucun film trouvé pour ce pays.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
