import type { Aircraft, LookupResult } from "../../shared/types.js";

export function aircraftReport(
  query: string,
  result: LookupResult<Aircraft>,
): string {
  if (result.kind === "not_found") return `\x1b[33m ${query}: no encontrado \x1b[0m`;
  if (result.kind === "network_error")
    return `\x1b[31m ${query}: fallo de red (${result.message})\x1b[0m`;
  const aircraft = result.value;
  return `\x1b[32m${aircraft.registration} (${aircraft.modeS})\n  Fabricante: ${aircraft.manufacturer}\n  Modelo: ${aircraft.model}\n  Operador: ${aircraft.operator}${result.cached ? " (cache)" : ""} \x1b[0m`;
}
