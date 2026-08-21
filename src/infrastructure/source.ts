import type {
  Aircraft,
  Airline,
  AviationSource,
  FlightRoute,
  LookupResult,
} from "../shared/types.js";
import { withCache, type LookupCache } from "./cache.js";

const unknown = "desconocido";

const text = (value: unknown): string =>
  typeof value === "string" && value.trim() !== "" ? value : unknown;

const object = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;

function airline(value: unknown): Airline {
  const v = object(value) ?? {};
  return {
    name: text(v.name),
    icao: text(v.icao),
    iata: text(v.iata),
    country: text(v.country),
    countryIso: text(v.country_iso),
    callsign: text(v.callsign),
  };
}
function airport(value: unknown) {
  const v = object(value) ?? {};
  return {
    iata: text(v.iata_code),
    name: text(v.name),
    municipality: text(v.municipality),
    countryIso: text(v.country_iso_name),
  };
}

export class AdsbDbSource implements AviationSource {
  constructor(private readonly baseUrl = "https://api.adsbdb.com/v0") {}

  async findFlight(callsign: string): Promise<LookupResult<FlightRoute>> {
    const result = await this.get(`/callsign/${encodeURIComponent(callsign)}`);
    if (result.kind !== "found") return result;
    const route = object(object(result.value.response)?.flightroute);
    if (!route) return { kind: "not_found", cached: false };
    return {
      kind: "found",
      cached: false,
      value: {
        callsign: text(route.callsign),
        callsignIata: text(route.callsign_iata),
        airline: airline(route.airline),
        origin: airport(route.origin),
        destination: airport(route.destination),
      },
    };
  }
  async findAircraft(identifier: string): Promise<LookupResult<Aircraft>> {
    const result = await this.get(
      `/aircraft/${encodeURIComponent(identifier)}`,
    );
    if (result.kind !== "found") return result;
    const plane = object(object(result.value.response)?.aircraft);
    if (!plane) return { kind: "not_found", cached: false };
    return {
      kind: "found",
      cached: false,
      value: {
        registration: text(plane.registration),
        modeS: text(plane.mode_s),
        manufacturer: text(plane.manufacturer),
        model: text(plane.type),
        operator: text(plane.registered_owner),
      },
    };
  }
  async findAirline(identifier: string): Promise<LookupResult<Airline>> {
    const result = await this.get(`/airline/${encodeURIComponent(identifier)}`);
    if (result.kind !== "found") return result;
    const response = object(result.value.response);
    const raw = Array.isArray(result.value.response)
      ? result.value.response[0]
      : response;
    if (!raw) return { kind: "not_found", cached: false };
    return { kind: "found", cached: false, value: airline(raw) };
  }
  private async get(
    path: string,
  ): Promise<LookupResult<Record<string, unknown>>> {
    try {
      const response = await fetch(`${this.baseUrl}${path}`);
      if (response.status === 404) return { kind: "not_found", cached: false };
      if (!response.ok)
        return {
          kind: "network_error",
          cached: false,
          message: `HTTP ${response.status}`,
        };
      const body: unknown = await response.json();
      const parsed = object(body);
      return parsed
        ? { kind: "found", cached: false, value: parsed }
        : {
            kind: "network_error",
            cached: false,
            message: "respuesta JSON invalida",
          };
    } catch (error: unknown) {
      return {
        kind: "network_error",
        cached: false,
        message:
          error instanceof Error ? error.message : "fallo de red desconocido",
      };
    }
  }
}

export class CachedSource implements AviationSource {
  constructor(
    private readonly source: AviationSource,
    private readonly flights: LookupCache<FlightRoute>,
    private readonly aircraft: LookupCache<Aircraft>,
    private readonly airlines: LookupCache<Airline>,
  ) {}
  findFlight(key: string) {
    return withCache(this.flights, key, () => this.source.findFlight(key));
  }
  findAircraft(key: string) {
    return withCache(this.aircraft, key, () => this.source.findAircraft(key));
  }
  findAirline(key: string) {
    return withCache(this.airlines, key, () => this.source.findAirline(key));
  }
}
