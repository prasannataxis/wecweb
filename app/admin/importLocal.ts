import { loadPhoto, uploadBlob } from "../fleet/photoStore";
import { defaultData, DEFAULT_VEHICLES } from "../fleet/vehicles";
import { defaultServiceData, DEFAULT_SERVICES } from "../services/services";
import { defaultTourData, DEFAULT_TOURS } from "../tours/tours";
import { defaultEventData, DEFAULT_EVENTS } from "../events/events";
import { reportSaveError, saveContent, type ContentTable, type Row } from "../lib/contentDb";

export const IMPORTED_KEY = "wl-imported-v1";

type Photo = { src: string; [k: string]: unknown };
type Item = { photos?: Photo[]; [k: string]: unknown };

const read = <T,>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") as T | null;
  } catch {
    return null;
  }
};

async function moveIdbPhotos(item: Item) {
  if (!Array.isArray(item.photos)) return item;
  const photos = await Promise.all(
    item.photos.map(async (p) => {
      if (!p.src?.startsWith("idb:")) return p;
      const blob = await loadPhoto(p.src).catch(() => undefined);
      return blob ? { ...p, src: await uploadBlob(blob) } : p;
    })
  );
  return { ...item, photos };
}

async function rowsFor(store: Record<string, Item> | null | undefined, defaults: (slug: string) => unknown, names: Record<string, string>) {
  const rows: Row<unknown>[] = [];
  for (const slug in store || {}) {
    if (!(slug in names)) continue;
    if (JSON.stringify(store![slug]) === JSON.stringify(defaults(slug))) continue;
    rows.push({ slug, name: names[slug], data: await moveIdbPhotos(store![slug]), sort_order: 0 });
  }
  return rows;
}

/** One-time: copies this browser's old saved edits (localStorage + IndexedDB photos) into Supabase. Needs a signed-in session. */
export async function importLocalData(): Promise<{ imported: number }> {
  const names = (list: { slug: string; name: string }[]) => Object.fromEntries(list.map((d) => [d.slug, d.name]));

  const ev = read<{ store?: Record<string, Item>; customs?: (Item & { slug: string; name: string })[] }>("wl-events-v1");
  const eventRows = await rowsFor(ev?.store, defaultEventData as (s: string) => unknown, names(DEFAULT_EVENTS));
  const customs = ev?.customs || [];
  for (let i = 0; i < customs.length; i++) {
    const c = customs[i];
    eventRows.push({ slug: c.slug, name: c.name, data: await moveIdbPhotos({ ...c, custom: true }), sort_order: i });
  }

  const jobs: [ContentTable, Row<unknown>[], Record<string, unknown>][] = [
    ["vehicles", await rowsFor(read("wl-vehicles-v1"), defaultData as (s: string) => unknown, names(DEFAULT_VEHICLES)), {}],
    ["services", await rowsFor(read("wl-services-v1"), defaultServiceData as (s: string) => unknown, names(DEFAULT_SERVICES)), groupSetting("service_groups", "wl-service-groups-v2", "wl-service-groups-v1")],
    ["tours", await rowsFor(read("wl-tours-v1"), defaultTourData as (s: string) => unknown, names(DEFAULT_TOURS)), groupSetting("tour_groups", "wl-tour-groups-v1")],
    ["events", eventRows, {}],
  ];

  let imported = 0;
  try {
    for (const [table, rows, settings] of jobs) {
      await saveContent(table, rows, [], settings);
      imported += rows.length;
    }
  } catch (e) {
    reportSaveError(e);
    throw e;
  }
  localStorage.setItem(IMPORTED_KEY, "1");
  return { imported };
}

function groupSetting(setting: string, ...keys: string[]): Record<string, unknown> {
  for (const k of keys) {
    const g = read<(string | { name?: string })[]>(k);
    if (Array.isArray(g)) return { [setting]: g.map((x) => (typeof x === "string" ? x : x?.name)).filter(Boolean) };
  }
  return {};
}
