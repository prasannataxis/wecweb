"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearDeletes, flushDeletes } from "../fleet/photoStore";
import { changedRows, fetchRows, mergeRows, readCache, reportSaveError, saveContent, writeCache } from "../lib/contentDb";
import { DEFAULT_EVENTS, defaultEventData, EventData, EventDef, slugify } from "./events";

const CACHE = "wl-cache-events-v2";

type Store = Record<string, EventData>;

type Ctx = {
  events: EventDef[]; // built-in events (with saved edits) followed by ones added in admin
  loaded: boolean;
  dirty: boolean; // edits not yet saved
  save: () => Promise<void>;
  discard: () => void;
  get: (slug: string) => EventDef | undefined;
  update: (slug: string, patch: Partial<EventDef>) => void;
  reset: (slug: string) => void; // built-in: back to defaults
  add: (name: string, start: string, end: string) => string; // returns the new slug
  remove: (slug: string) => void; // added events only
};

const EventContext = createContext<Ctx | null>(null);

const initial = (): Store => Object.fromEntries(DEFAULT_EVENTS.map((e) => [e.slug, defaultEventData(e.slug)]));

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(initial);
  const [customs, setCustoms] = useState<EventDef[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [savedJson, setSavedJson] = useState<string | null>(null);

  useEffect(() => {
    const asRows = (st: Store) => Object.entries(st).map(([slug, data]) => ({ slug, name: null, data, sort_order: 0 }));
    const cached = readCache<{ store?: Store; customs?: EventDef[] }>(CACHE);
    if (cached?.store) setStore(mergeRows(initial(), asRows(cached.store)));
    if (Array.isArray(cached?.customs)) setCustoms(cached!.customs!.map((c) => ({ ...c, custom: true })));
    setLoaded(true);
    fetchRows<EventData & Partial<EventDef>>("events").then((rows) => {
      if (!rows) return;
      const isDefault = (slug: string) => DEFAULT_EVENTS.some((d) => d.slug === slug);
      const nextStore = mergeRows(initial(), rows.filter((r) => isDefault(r.slug)));
      const nextCustoms = rows
        .filter((r) => !isDefault(r.slug))
        .map((r) => ({ ...r.data, slug: r.slug, name: r.name ?? r.data.name ?? r.slug, custom: true }) as EventDef);
      setStore(nextStore);
      setCustoms(nextCustoms);
      setSavedJson(JSON.stringify({ store: nextStore, customs: nextCustoms }));
      writeCache(CACHE, { store: nextStore, customs: nextCustoms });
    });
  }, []);

  useEffect(() => {
    if (loaded && savedJson === null) setSavedJson(JSON.stringify({ store, customs }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const update = useCallback((slug: string, patch: Partial<EventDef>) => {
    if (DEFAULT_EVENTS.some((d) => d.slug === slug)) setStore((prev) => ({ ...prev, [slug]: { ...prev[slug], ...patch } }));
    else setCustoms((prev) => prev.map((c) => (c.slug === slug ? { ...c, ...patch } : c)));
  }, []);

  const reset = useCallback((slug: string) => {
    if (DEFAULT_EVENTS.some((d) => d.slug === slug)) setStore((prev) => ({ ...prev, [slug]: defaultEventData(slug) }));
  }, []);

  const add = (name: string, start: string, end: string) => {
    const taken = new Set([...DEFAULT_EVENTS, ...customs].map((e) => e.slug));
    let slug = slugify(name);
    for (let n = 2; taken.has(slug); n++) slug = `${slugify(name)}-${n}`;
    setCustoms((prev) => [
      ...prev,
      { slug, name: name.trim(), custom: true, selected: true, start, end, tag: "Other", venue: "", location: "", description: "", photos: [] },
    ]);
    return slug;
  };

  const remove = useCallback((slug: string) => setCustoms((prev) => prev.filter((c) => c.slug !== slug)), []);

  const snap = JSON.stringify({ store, customs });
  const dirty = savedJson !== null && snap !== savedJson;
  const save = async () => {
    if (savedJson === null) return;
    const base = JSON.parse(savedJson) as { store: Store; customs: EventDef[] };
    const rows = [
      ...changedRows(store, base.store, (slug) => DEFAULT_EVENTS.find((d) => d.slug === slug)?.name ?? slug),
      ...customs.map((c, i) => ({ slug: c.slug, name: c.name, data: c, sort_order: i })),
    ];
    try {
      await saveContent("events", rows, base.customs.filter((b) => !customs.some((c) => c.slug === b.slug)).map((b) => b.slug));
    } catch (e) {
      return reportSaveError(e);
    }
    writeCache(CACHE, { store, customs });
    setSavedJson(snap);
    flushDeletes("events");
  };
  const discard = () => {
    if (savedJson === null) return;
    const s = JSON.parse(savedJson);
    setStore(s.store);
    setCustoms(s.customs);
    clearDeletes("events");
  };

  const events: EventDef[] = [...DEFAULT_EVENTS.map((d) => ({ ...d, ...store[d.slug] })), ...customs];
  const get = (slug: string) => events.find((e) => e.slug === slug);

  return (
    <EventContext.Provider value={{ events, loaded, dirty, save, discard, get, update, reset, add, remove }}>{children}</EventContext.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error("useEvents must be used inside EventProvider");
  return ctx;
}
