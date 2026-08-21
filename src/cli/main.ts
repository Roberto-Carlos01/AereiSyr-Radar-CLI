import { aircraftReport } from "../features/aircraft/aircraft-report.js";
import { airlineFrequency } from "../features/batch/airline-frequency.js";
import { flightReport } from "../features/flights/flight-report.js";
import { MemoryLookupCache } from "../infrastructure/cache.js";
import { DemoSource } from "../infrastructure/demo-source.js";
import { readFile, writeFile } from "fs/promises";
import {
  JSONHistoryStore,
  MemoryHistoryStore,
  ReadOnlyHistoryStore,
} from "../infrastructure/history.js";
import { AdsbDbSource, CachedSource } from "../infrastructure/source.js";
import { normalizeIdentifier } from "../shared/normalization.js";
import type {
  Aircraft,
  Airline,
  AviationSource,
  FlightRoute,
  HistoryItem,
  HistoryItemWithDate,
} from "../shared/types.js";

class CountingSource implements AviationSource {
  flightCalls = 0;
  aircraftCalls = 0;
  airlineCalls = 0;
  constructor(private readonly source: AviationSource) { }
  findFlight(value: string) {
    this.flightCalls++;
    return this.source.findFlight(value);
  }
  findAircraft(value: string) {
    this.aircraftCalls++;
    return this.source.findAircraft(value);
  }
  findAirline(value: string) {
    this.airlineCalls++;
    return this.source.findAirline(value);
  }
}

const help = `Uso:
  npx tsx radar/main.ts vuelo <callsign> [--demo] [--solo-lectura]
      Ejemplo: npm run radar -- vuelo AAL123
      Ejemplo: npm run radar -- vuelo AAL123 --demo
      Ejemplo: npm run radar -- vuelo AAL123 --solo-lectura
      
  npx tsx radar/main.ts aeronave <matricula|hex> [--demo] [--solo-lectura]
      Ejemplo: npm run radar -- aeronave N42898
      Ejemplo: npm run radar -- aeronave N42898 --demo
      Ejemplo: npm run radar -- aeronave N42898 --solo-lectura
      
  npx tsx radar/main.ts lote <callsign...> [--demo] [--solo-lectura]
      Ejemplo: npm run radar -- lote AAL123 IBE3421 DAL47
      Ejemplo: npm run radar -- lote AAL123 IBE3421 DAL47 --demo
      Ejemplo: npm run radar -- lote AAL123 IBE3421 DAL47 --solo-lectura

  npx tsx radar/main.ts historial

--demo usa datos locales; --solo-lectura no escribe el historial de esta corrida.`;

function elapsed(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}
function removeFlags(args: readonly string[]): string[] {
  return args.filter((arg) => arg !== "--demo" && arg !== "--solo-lectura");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];
  if (!command || command === "--help" || command === "-h") {
    console.log("MOSTRANDO AYUDA")
    console.log(help);
    return;
  }
  if (command === "historial-solo-JSON") {
    const historyPath = "src/data/historial.json";
    let querysJSON: HistoryItem[];
    let texto: string = await readFile(historyPath, "utf-8");
    querysJSON = texto.trim() === "" ? [] : JSON.parse(texto);
    console.log(`\x1b[35m||||||||||||||||| HISTORIAL DE CONSULTAS (GUARDADO EN EL JSON) |||||||||||||||||\x1b[0m`)
    console.table(querysJSON);
    //for (const item of querysJSON){
    //  console.log(item);
    //}
    console.log(`\x1b[35m|||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||\x1b[0m`)
    return;
  }
  if (command === "limpiar-historial"){
    const historyPath = "src/data/historial.json";
    await writeFile(historyPath, '[]', 'utf-8' );
    console.log(`\x1b[35m Historial vaciado exitosamente!\x1b[0m`);
    return;
  }
  const values = removeFlags(args.slice(1));

  const demo = args.includes("--demo");
  const counted = new CountingSource(
    demo ? new DemoSource() : new AdsbDbSource(),
  );
  const source = new CachedSource(
    counted,
    new MemoryLookupCache<FlightRoute>(),
    new MemoryLookupCache<Aircraft>(),
    new MemoryLookupCache<Airline>(),
  );
  const memory = new MemoryHistoryStore<HistoryItem>();
  const memoryJson = new JSONHistoryStore<HistoryItemWithDate>();
  const history = args.includes("--solo-lectura")
    ? new ReadOnlyHistoryStore(memoryJson)
    : memoryJson;

  if (command === "historial"){
    const items = await history.list();
    if (items.length === 0) {
      console.log("\x1b[33mHistorial vacío.\x1b[0m");
      return;
    }
    const tableData = items.map((item) => ({
      tipo: item.type === "flight" ? "Vuelo" : "Aeronave",
      query: item.query,
      estado: item.result.kind,
      aerolinea: item.result.kind === "found" ? (item.type === "flight" ? item.result.value.airline.name : item.result.value.operator) : "-",
      origen: item.result.kind === "found" && item.type === "flight" ? item.result.value.origin.iata : "-",
      destino: item.result.kind === "found" && item.type === "flight" ? item.result.value.destination.iata : "-",
      timestamp: item.timestamp,
    }));
    console.log(`\x1b[35m||||||||||||||||| HISTORIAL DE CONSULTAS |||||||||||||||||\x1b[0m`)
    console.table(tableData);
    console.log(`\x1b[35m|||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||\x1b[0m`)
    return;
  }
    if (
    !(["vuelo", "aeronave", "lote"] as const).includes(
      command as "vuelo" | "aeronave" | "lote",
    ) ||
    values.length === 0
  ) {
    console.log(help);
    process.exitCode = 2;
    return;
  }

  if (command === "vuelo") {
    const query = normalizeIdentifier(values[0]);
    const result = await source.findFlight(query);
    await history.append({ type: "flight", query, result, timestamp: new Date()});
    console.log(flightReport(query, result));
    return;
  }
  if (command === "aeronave") {
    const query = normalizeIdentifier(values[0]);
    const result = await source.findAircraft(query);
    await history.append({ type: "aircraft", query, result, timestamp: new Date() });
    console.log(aircraftReport(query, result));
    return;
  }

  const queries = values.map(normalizeIdentifier);
  const start = performance.now();
  const timed = await Promise.all(
    queries.map(async (query) => {
      const started = performance.now();
      const result = await source.findFlight(query);
      return { query, result, duration: performance.now() - started };
    }),
  );
  const parallel = performance.now() - start;
  let textoLotes: string = '';
  for (const entry of timed) {
    await history.append({
      type: "flight",
      query: entry.query,
      result: entry.result, 
      timestamp: new Date()
    });
    textoLotes += flightReport(entry.query, entry.result); 
    console.log(flightReport(entry.query, entry.result));
  }
  const flights = timed.flatMap((entry) =>
    entry.result.kind === "found" ? [entry.result.value] : [],
  );
  const airlineResults = await Promise.all(
    [...new Set(flights.map((flight) => flight.airline.icao))].map((icao) =>
      source.findAirline(icao),
    ),
  );
  const airlines = airlineResults.flatMap((entry) =>
    entry.kind === "found" ? [entry.value] : [],
  );
  const found = timed.filter((entry) => entry.result.kind === "found").length;
  const network_error = timed.filter((entry) => entry.result.kind === "network_error").length;
  const missing = timed.filter(
    (entry) => entry.result.kind === "not_found",
  ).length;
  const cached = timed.filter((entry) => entry.result.cached).length;
  const serialEstimate = timed.reduce(
    (total, entry) => total + entry.duration,
    0,
  );
  let resume = `\nResumen del lote: ${queries.length} consultados | ${found} encontrados | ${missing} no encontrado | ${cached} desde cache |${network_error} con fallos en la red | ${elapsed(parallel)}s
    Tiempos CA-4: paralelo medido ${elapsed(parallel)} | secuencial estimado con las mismas llamadas ${elapsed(serialEstimate)} | mejora ${(serialEstimate / Math.max(parallel, 1)).toFixed(1)}x
    Llamadas reales de ruta (CA-5): ${counted.flightCalls}; registro de aerolíneas: ${counted.airlineCalls}
    Aerolineas en frecuencia: ${airlineFrequency(airlines) || "desconocido"}`;
  
  textoLotes = textoLotes + "\n" + resume + "\n-----------------------------------------------------\n";
  saveLote(textoLotes);
  console.log(resume);
  console.log(`\n\x1b[35m EL RESULTADO DEL LOTE FUE EXITOSAMENTE GUARDADO EN: src/data/lotes.txt !! \x1b[0m`);
}
async function saveLote(lote: string){
  let lotesTXT = await readFile("src/data/lotes.txt", "utf-8"); 
  lotesTXT += "\n"+lote;
  await writeFile("src/data/lotes.txt", lotesTXT, "utf-8");
}

void main();
