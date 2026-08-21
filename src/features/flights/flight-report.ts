import type { FlightRoute, LookupResult } from "../../shared/types.js";
const reset = "\x1b[0m";
const invertido = "\x1b[7m";
const parpadeo = "\x1b[5m";
export function flightReport(
  query: string,
  result: LookupResult<FlightRoute>,
): string {
  if (result.kind === "not_found") return `\x1b[33m ${query}: no encontrado\x1b[0m`;
  if (result.kind === "network_error")
    return `\x1b[31m${query}: fallo de red (${result.message})\x1b[0m`;
  const flight = result.value;
  const international =
    flight.origin.countryIso !== flight.destination.countryIso ? "si" : "no";
  return (
    `\x1b[32m${flight.callsign} (${flight.callsignIata}) - ${flight.airline.name} [${flight.airline.icao} / ${flight.airline.countryIso}]\n` +
    `  Origen:  ${flight.origin.iata} - ${flight.origin.name} (${flight.origin.municipality}, ${flight.origin.countryIso})\n` +
    `  Destino: ${flight.destination.iata} - ${flight.destination.name} (${flight.destination.municipality}, ${flight.destination.countryIso})\n` +
    `  Ruta: ${flight.origin.iata} -> ${flight.destination.iata}   Internacional: ${international}${result.cached ? " (cache)" : ""}\x1b[0m\n` +
    `  ${international == 'si' ? "\x1b[1m \x1b[35m El vuelo es Internacional, de " + flight.origin.countryIso + " a " + flight.destination.countryIso + reset : ""}`

  );
}
