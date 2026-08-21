import type { Airline } from "../../shared/types.js";

export function airlineFrequency(airlines: readonly Airline[]): string {
  const unique = new Map(airlines.map((entry) => [entry.icao, entry]));
  return [...unique.values()]
    .map((entry) => `${entry.name} "${entry.callsign}" (${entry.icao})`)
    .join(" | ");
}
