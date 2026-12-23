import { describe, it, expect } from "vitest";
import { calculateCountryStats } from "./calculateCountryStats";

const testFilm = {
  originalFilm: {
    name: "Film test",
    year: 2020,
    letterboxdUri: "https://letterboxd.com/film-test/",
    loggedDate: null,
    watchedDate: null,
    rating: null,
    rewatch: null,
    sourceRow: 1,
  },
  result: {
    status: "automatic" as const,
    bestMatch: null,
    candidates: [],
    reason: "",
  },
  productionCountries: [
    { code: "FR", name: "France" },
    { code: "GB", name: "United Kingdom" },
    { code: "US", name: "United States" },
  ],
};

describe("calculateCountryStats", () => {
  it("répartit équitablement les films en mode pondéré", () => {
    const result = calculateCountryStats([testFilm], "weighted");

    expect(result).toHaveLength(3);
    expect(result.every((country) => country.count === 0.3333)).toBe(true);
  });

  it("attribue un point entier à chaque pays en mode complet", () => {
    const result = calculateCountryStats([testFilm], "complete");

    expect(result.every((country) => country.count === 1)).toBe(true);
  });

  it("ne compte que le premier pays en mode principal", () => {
    const result = calculateCountryStats([testFilm], "main");

    expect(result).toHaveLength(1);
    expect(result[0].code).toBe("FR");
    expect(result[0].count).toBe(1);
  });
});