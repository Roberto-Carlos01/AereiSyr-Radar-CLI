import type { LookupResult } from "../shared/types.js";

export interface LookupCache<T> {
  get(key: string): LookupResult<T> | undefined;
  set(key: string, value: LookupResult<T>): void;
  getPending(key: string): Promise<LookupResult<T>> | undefined;
  setPending(key: string, value: Promise<LookupResult<T>>): void;
  clearPending(key: string): void;
}

export class MemoryLookupCache<T> implements LookupCache<T> {
  private readonly values = new Map<string, LookupResult<T>>();
  private readonly pending = new Map<string, Promise<LookupResult<T>>>();

  get(key: string): LookupResult<T> | undefined {
    return this.values.get(key);
  }
  set(key: string, value: LookupResult<T>): void {
    this.values.set(key, value);
  }
  getPending(key: string): Promise<LookupResult<T>> | undefined {
    return this.pending.get(key);
  }
  setPending(key: string, value: Promise<LookupResult<T>>): void {
    this.pending.set(key, value);
  }
  clearPending(key: string): void {
    this.pending.delete(key);
  }
}

export async function withCache<T>(
  cache: LookupCache<T>,
  key: string,
  load: () => Promise<LookupResult<T>>,
): Promise<LookupResult<T>> {
  const previous = cache.get(key);
  if (previous !== undefined) return { ...previous, cached: true };
  const inFlight = cache.getPending(key);
  if (inFlight !== undefined)
    return inFlight.then((result) => ({ ...result, cached: true }));
  const request = load()
    .then((result) => {
      // Cache definitive answers, but never cache a transient outage.
      if (result.kind !== "network_error") cache.set(key, result);
      return result;
    })
    .finally(() => cache.clearPending(key));
  cache.setPending(key, request);
  return request;
}
