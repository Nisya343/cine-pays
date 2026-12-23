
"use client";

import { useState } from "react";
import type { ProductionCountry } from "@/types/productionCountry";
import { getAvailableCountries } from "@/lib/statistics/getAvailableCountries";

interface CountryCorrectionProps {
  originalCountries: ProductionCountry[];
  correctedCountries?: ProductionCountry[];
  onSave: (countries: ProductionCountry[]) => void;
}

export default function CountryCorrection({
  originalCountries,
  correctedCountries,
  onSave,
}: CountryCorrectionProps) {
  const availableCountries = getAvailableCountries();

  const [selectedCountries, setSelectedCountries] = useState<
    ProductionCountry[]
  >(correctedCountries ?? originalCountries);

  const [selectedCode, setSelectedCode] = useState("");

  function handleAddCountry() {
    const country = availableCountries.find(
      (item) => item.code === selectedCode
    );

    if (!country) return;

    if (selectedCountries.some((item) => item.code === country.code)) {
      return;
    }

    setSelectedCountries((previous) => [...previous, country]);
    setSelectedCode("");
  }

  function handleRemoveCountry(code: string) {
    setSelectedCountries((previous) =>
      previous.filter((country) => country.code !== code)
    );
  }

  return (
    <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
      <h4 className="font-medium text-white">
        Corriger les pays de production
      </h4>

      <p className="mt-1 text-xs text-gray-400">
        Les modifications seront enregistrées sans modifier les données originales de TMDB.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {selectedCountries.map((country) => (
          <span
            key={country.code}
            className="flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-300"
          >
            {country.name}

            <button
              type="button"
              onClick={() => handleRemoveCountry(country.code)}
              className="font-bold hover:text-white"
              aria-label={`Retirer ${country.name}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <select
          value={selectedCode}
          onChange={(event) => setSelectedCode(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#333333] p-2 text-sm text-white"
        >
          <option value="">Ajouter un pays...</option>

          {availableCountries
            .filter(
              (country) =>
                !selectedCountries.some(
                  (selected) => selected.code === country.code
                )
            )
            .map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
        </select>

        <button
          type="button"
          onClick={handleAddCountry}
          disabled={!selectedCode}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Ajouter
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSave(selectedCountries)}
        className="mt-3 w-full rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-500"
      >
        Enregistrer les corrections
      </button>
    </div>
  );
}
