import type { HistoryItem, HistoryStore } from "../shared/types.js";
import { readFile, writeFile } from "node:fs/promises";
import test from "node:test";
import path from "path";

export class MemoryHistoryStore<T> implements HistoryStore<T> {
  private readonly items: T[] = [];
  // el history item , o es bien un vuelo o es una aereonave , pero el item es cualquiera de los 2
  append(item: T): void {
    this.items.push(item);
  }
  list(): readonly T[] {
    return this.items;
  }
}

export class JSONHistoryStore<T> implements HistoryStore<T> {
  //private readonly items: T[] = [];
  async append(item: T): Promise<void> {
    const historyPath = "src/data/historial.json";
    let querysJSON: T[];
    let texto: string = await readFile(historyPath, "utf-8");
    querysJSON = texto.trim() === "" ? [] : JSON.parse(texto);
    querysJSON.push(item);
    await writeFile(historyPath, JSON.stringify(querysJSON, null, 2), "utf-8");
  }

  async list(): Promise<readonly T[]> {
    const historyPath = "src/data/historial.json";
    let querysJSON: T[];
    let texto: string = await readFile(historyPath, "utf-8");
    querysJSON = texto.trim() === "" ? [] : JSON.parse(texto);
    return querysJSON;
  }
}

export class ReadOnlyHistoryStore<T> implements HistoryStore<T> {
  constructor(private readonly delegate: HistoryStore<T>) { }
  append(_item: T): void | Promise<void> { }
  list(): readonly T[] | Promise<readonly T[]> {
    return this.delegate.list();
  }
}
