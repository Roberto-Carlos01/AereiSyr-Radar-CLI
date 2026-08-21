import type {
  Aircraft,
  Airline,
  AviationSource,
  FlightRoute,
  LookupResult,
} from "../shared/types.js";

const aal: Airline = {
  name: "American Airlines",
  icao: "AAL",
  iata: "AA",
  country: "United States",
  countryIso: "US",
  callsign: "AMERICAN",
};
const ibe: Airline = {
  name: "Iberia Airlines",
  icao: "IBE",
  iata: "IB",
  country: "Spain",
  countryIso: "ES",
  callsign: "IBERIA",
};
const dal: Airline = {
  name: "Delta Air Lines",
  icao: "DAL",
  iata: "DL",
  country: "United States",
  countryIso: "US",
  callsign: "DELTA",
};
const flights: Record<string, FlightRoute> = {
  AAL123: {
    callsign: "AAL123",
    callsignIata: "AA123",
    airline: aal,
    origin: {
      iata: "DFW",
      name: "Dallas Fort Worth International Airport",
      municipality: "Dallas-Fort Worth",
      countryIso: "US",
    },
    destination: {
      iata: "OGG",
      name: "Kahului Airport",
      municipality: "Kahului",
      countryIso: "US",
    },
  },
  IBE3421: {
    callsign: "IBE3421",
    callsignIata: "IB3421",
    airline: ibe,
    origin: {
      iata: "MAD",
      name: "Adolfo Suárez Madrid-Barajas Airport",
      municipality: "Madrid",
      countryIso: "ES",
    },
    destination: {
      iata: "LHR",
      name: "Heathrow Airport",
      municipality: "London",
      countryIso: "GB",
    },
  },
  DAL47: {
    callsign: "DAL47",
    callsignIata: "DL47",
    airline: dal,
    origin: {
      iata: "JFK",
      name: "John F. Kennedy International Airport",
      municipality: "New York",
      countryIso: "US",
    },
    destination: {
      iata: "LAX",
      name: "Los Angeles International Airport",
      municipality: "Los Angeles",
      countryIso: "US",
    },
  },
  AAL124: {
    callsign: "AAL124",
    callsignIata: "AA124",
    airline: aal,
    origin: {
      iata: "OGG",
      name: "Kahului Airport",
      municipality: "Kahului",
      countryIso: "US",
    },
    destination: {
      iata: "DFW",
      name: "Dallas Fort Worth International Airport",
      municipality: "Dallas-Fort Worth",
      countryIso: "US",
    },
  },
  IBE3422: {
    callsign: "IBE3422",
    callsignIata: "IB3422",
    airline: ibe,
    origin: {
      iata: "LHR",
      name: "Heathrow Airport",
      municipality: "London",
      countryIso: "GB",
    },
    destination: {
      iata: "MAD",
      name: "Adolfo Suárez Madrid-Barajas Airport",
      municipality: "Madrid",
      countryIso: "ES",
    },
  },
};

const planes: Record<string, Aircraft> = {
  N42898: {
    registration: "N42898",
    modeS: "A51D0B",
    manufacturer: "Cessna",
    model: "182L",
    operator: "desconocido",
  },
  N428AA: {
    registration: "N428AA",
    modeS: "A1120B",
    manufacturer: "Boegin",
    model: "182L",
    operator: "AAB",
  },
  'N4-8AA': {
    registration: "N4-8AA",
    modeS: "A11-B",
    manufacturer: "Boeing",
    model: "747-8",
    operator: "AAL",
  },
  'N4-128AA': {
    registration: "N4-128AA",
    modeS: "A1-B",
    manufacturer: "Boeinging",
    model: "747-89",
    operator: "ABL",
  },

}
const delay = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 120));

export class DemoSource implements AviationSource {
  async findFlight(key: string): Promise<LookupResult<FlightRoute>> {
    await delay();
    const value = flights[key];
    return value
      ? { kind: "found", value, cached: false }
      : { kind: "not_found", cached: false };
  }
  async findAircraft(key: string): Promise<LookupResult<Aircraft>> {
    await delay();
    const valuePlane = planes[key];
    return valuePlane
      ? { kind: "found", value: valuePlane, cached: false }
      : { kind: "not_found", cached: false };
  }
  async findAirline(key: string): Promise<LookupResult<Airline>> {
    await delay();
    const value = [aal, ibe, dal].find(
      (entry) => entry.icao === key || entry.iata === key,
    );
    return value
      ? { kind: "found", value, cached: false }
      : { kind: "not_found", cached: false };
  }
}
