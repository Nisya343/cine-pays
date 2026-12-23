import * as countries from "i18n-iso-countries";
import fr from "i18n-iso-countries/langs/fr.json";
import type { ProductionCountry } from "@/types/productionCountry";

countries.registerLocale(fr);

export function getAvailableCountries(): ProductionCountry[] {
  return Object.entries(
    countries.getNames("fr", { select: "official" })
  )
    .map(([code, name]) => ({
      code,
      name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}