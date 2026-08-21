export type LookupResult<T> =
  | {
      readonly kind: "found";
      readonly value: T;
      readonly cached: boolean;
    }
  | {
      readonly kind: "not_found";
      readonly cached: boolean;
    }
  | {
      readonly kind: "network_error";
      readonly cached: boolean;
      readonly message: string;
    };

export interface Airline {
  readonly name: string;
  readonly icao: string;
  readonly iata: string;
  readonly country: string;
  readonly countryIso: string;
  readonly callsign: string;
}

export interface Airport {
  readonly iata: string;
  readonly name: string;
  readonly municipality: string;
  readonly countryIso: string;
}

export interface FlightRoute {
  readonly callsign: string;
  readonly callsignIata: string;
  readonly airline: Airline;
  readonly origin: Airport;
  readonly destination: Airport;
}

export interface Aircraft {
  readonly registration: string;
  readonly modeS: string;
  readonly manufacturer: string;
  readonly model: string;
  readonly operator: string;
}

export interface AviationSource {
  findFlight(callsign: string): Promise<LookupResult<FlightRoute>>;
  findAircraft(identifier: string): Promise<LookupResult<Aircraft>>;
  findAirline(identifier: string): Promise<LookupResult<Airline>>;
}

export type HistoryItem =
  | {
      readonly type: "flight";
      readonly query: string;
      readonly result: LookupResult<FlightRoute>;
    }
  | {
      readonly type: "aircraft";
      readonly query: string;
      readonly result: LookupResult<Aircraft>;
    };
export type HistoryItemWithDate = HistoryItem & { timestamp: string | Date };


export interface HistoryStore<T> {
  append(item: T): void | Promise<void>;
  list(): readonly T[] | Promise<readonly T[]>;
}
