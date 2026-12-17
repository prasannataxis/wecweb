import { backendEnabled, supabase } from "./supabase";

export type ContentTable = "vehicles" | "services" | "tours" | "events";
export type Row<T> = { slug: string; name: string | null; data: T; sort_order: number };

export function readCache<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") as T | null;
  } catch {
    return null;
  }
}

export function writeCache(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/** Rows saved in the database, or null when the backend is off or unreachable. */
export async function fetchRows<T>(table: ContentTable): Promise<Row<T>[] | null> {
  if (!backendEnabled) return null;
  try {
    const { data, error } = await supabase.from(table).select("slug,name,data,sort_order").order("sort_order");
    return error ? null : (data as Row<T>[]);
  } catch {
    return null;
  }
}

export async function fetchSetting<T>(key: string): Promise<T | null> {
  if (!backendEnabled) return null;
  try {
    const { data, error } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
    return error || !data ? null : (data.value as T);
  } catch {
    return null;
  }
}

/** Layers saved rows over the defaults already in `base`. */
export function mergeRows<T>(base: Record<string, T>, rows: Row<T>[]) {
  const next = { ...base };
  for (const r of rows) if (next[r.slug]) next[r.slug] = { ...next[r.slug], ...r.data };
  return next;
}

/** Rows whose data differs from the saved baseline. */
export function changedRows<T>(store: Record<string, T>, base: Record<string, T>, nameOf: (slug: string) => string): Row<T>[] {
  return Object.keys(store)
    .filter((slug) => JSON.stringify(store[slug]) !== JSON.stringify(base[slug]))
    .map((slug) => ({ slug, name: nameOf(slug), data: store[slug], sort_order: 0 }));
}

/** Writes edits to the database. Throws a readable Error when not signed in or the write fails. */
export async function saveContent(table: ContentTable, rows: Row<unknown>[], removed: string[] = [], settings: Record<string, unknown> = {}) {
  if (!backendEnabled) return;
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Sign in to save changes.");
  if (rows.length) {
    const { error } = await supabase.from(table).upsert(rows);
    if (error) throw new Error(error.message);
  }
  if (removed.length) {
    const { error } = await supabase.from(table).delete().in("slug", removed);
    if (error) throw new Error(error.message);
  }
  for (const key in settings) {
    const { error } = await supabase.from("site_settings").upsert({ key, value: settings[key] as never });
    if (error) throw new Error(error.message);
  }
}

export function reportSaveError(e: unknown) {
  window.alert(`Could not save: ${e instanceof Error ? e.message : "unknown error"}`);
}
