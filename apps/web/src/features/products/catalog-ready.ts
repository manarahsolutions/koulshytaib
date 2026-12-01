/**
 * Whether the in-memory catalog (categories, products, offers) holds real data.
 *
 * With a database the caches start empty and are filled by DbHydrateClient —
 * seed/demo data is never shown to customers. Without one (local demo) the
 * seed catalog is used right away.
 */

// Client bundles get the public flag; the server can read DATABASE_URL itself.
const CATALOG_FROM_DB =
  process.env.NEXT_PUBLIC_CATALOG_FROM_DB === "1" ||
  Boolean(process.env.DATABASE_URL);

/** Seed/demo catalog is only for running without a database. */
export function shouldUseSeedCatalog(): boolean {
  return !CATALOG_FROM_DB;
}

let ready = !CATALOG_FROM_DB;
const listeners = new Set<() => void>();

/** Called once the database catalog has been loaded (or failed to load). */
export function markCatalogReady(): void {
  if (ready) return;
  ready = true;
  listeners.forEach((l) => l());
}

export function isCatalogReady(): boolean {
  return ready;
}

/** Ready state before any client hydration (server render). */
export function isCatalogReadyOnServer(): boolean {
  return !CATALOG_FROM_DB;
}

export function subscribeCatalogReady(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}
