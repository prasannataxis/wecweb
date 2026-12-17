"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearDeletes, flushDeletes } from "../fleet/photoStore";
import { changedRows, fetchRows, fetchSetting, mergeRows, readCache, reportSaveError, saveContent, writeCache } from "../lib/contentDb";
import { DEFAULT_TOUR_GROUPS, defaultTourData, DEFAULT_TOURS, TourData, TourDef } from "./tours";

const CACHE = "wl-cache-tours-v2";
const GROUPS_SETTING = "tour_groups";

type Store = Record<string, TourData>;

type Ctx = {
  tours: TourDef[]; // defaults merged with saved edits
  groups: string[]; // in display order; empty means the page shows everything ungrouped
  loaded: boolean;
  dirty: boolean; // edits not yet saved
  save: () => Promise<void>;
  discard: () => void;
  get: (slug: string) => TourDef | undefined;
  update: (slug: string, patch: Partial<TourData>) => void;
  reset: (slug: string) => void;
  addGroup: (name: string) => string | null; // each returns an error message, or null on success
  renameGroup: (from: string, to: string) => string | null;
  removeGroup: (name: string) => void;
};

const TourContext = createContext<Ctx | null>(null);

const initial = (): Store => Object.fromEntries(DEFAULT_TOURS.map((t) => [t.slug, defaultTourData(t.slug)]));

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(initial);
  const [groups, setGroups] = useState<string[]>(DEFAULT_TOUR_GROUPS);
  const [loaded, setLoaded] = useState(false);
  const [savedJson, setSavedJson] = useState<string | null>(null); // snapshot of what is saved

  useEffect(() => {
    const cached = readCache<{ store: Store; groups: string[] }>(CACHE);
    if (cached) {
      setStore(mergeRows(initial(), Object.entries(cached.store || {}).map(([slug, data]) => ({ slug, name: null, data, sort_order: 0 }))));
      if (Array.isArray(cached.groups)) setGroups(cached.groups);
    }
    setLoaded(true);
    Promise.all([fetchRows<TourData>("tours"), fetchSetting<string[]>(GROUPS_SETTING)]).then(([rows, g]) => {
      if (!rows) return;
      const next = mergeRows(initial(), rows);
      const nextGroups = Array.isArray(g) ? g.filter((x) => typeof x === "string") : cached?.groups ?? DEFAULT_TOUR_GROUPS;
      setStore(next);
      setGroups(nextGroups);
      setSavedJson(JSON.stringify({ store: next, groups: nextGroups }));
      writeCache(CACHE, { store: next, groups: nextGroups });
    });
  }, []);

  // Snapshot once loaded, so edits are compared against what is saved
  useEffect(() => {
    if (loaded && savedJson === null) setSavedJson(JSON.stringify({ store, groups }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const update = useCallback((slug: string, patch: Partial<TourData>) => {
    setStore((prev) => {
      const next = { ...prev, [slug]: { ...prev[slug], ...patch } };
      return next;
    });
  }, []);

  const reset = useCallback((slug: string) => {
    setStore((prev) => {
      // keep the tour in whichever group it is in now
      const next = { ...prev, [slug]: { ...defaultTourData(slug), group: prev[slug].group } };
      return next;
    });
  }, []);

  const valid = (name: string, except?: string) => {
    const n = name.trim();
    if (!n) return "Enter a group name.";
    if (groups.some((g) => g !== except && g.toLowerCase() === n.toLowerCase())) return "That group already exists.";
    return null;
  };

  const addGroup = useCallback((name: string) => {
    const err = valid(name);
    if (err) return err;
    const next = [...groups, name.trim()];
    setGroups(next);
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups]);

  const renameGroup = useCallback((from: string, to: string) => {
    const err = valid(to, from);
    if (err) return err;
    const n = to.trim();
    if (n === from) return null;
    const next = groups.map((g) => (g === from ? n : g));
    setGroups(next);
    setStore((prev) => {
      const moved: Store = {};
      for (const slug in prev) moved[slug] = prev[slug].group === from ? { ...prev[slug], group: n } : prev[slug];
      return moved;
    });
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups]);

  const removeGroup = useCallback((name: string) => {
    const next = groups.filter((g) => g !== name);
    setGroups(next);
    // its tours become ungrouped
    setStore((prev) => {
      const moved: Store = {};
      for (const slug in prev) moved[slug] = prev[slug].group === name ? { ...prev[slug], group: "" } : prev[slug];
      return moved;
    });
  }, [groups]);

  // A tour pointing at a group that no longer exists counts as ungrouped
  const tours = DEFAULT_TOURS.map((d) => {
    const t = { ...d, ...store[d.slug] };
    return groups.includes(t.group) ? t : { ...t, group: "" };
  });
  const dirty = savedJson !== null && JSON.stringify({ store, groups }) !== savedJson;
  const save = async () => {
    if (savedJson === null) return;
    const base = JSON.parse(savedJson) as { store: Store; groups: string[] };
    const rows = changedRows(store, base.store, (slug) => DEFAULT_TOURS.find((d) => d.slug === slug)?.name ?? slug);
    try {
      await saveContent("tours", rows, [], JSON.stringify(groups) !== JSON.stringify(base.groups) ? { [GROUPS_SETTING]: groups } : {});
    } catch (e) {
      return reportSaveError(e);
    }
    writeCache(CACHE, { store, groups });
    setSavedJson(JSON.stringify({ store, groups }));
    flushDeletes("tours");
  };
  const discard = () => {
    if (savedJson === null) return;
    const snap = JSON.parse(savedJson);
    setStore(snap.store);
    setGroups(snap.groups);
    clearDeletes("tours");
  };

  const get = (slug: string) => tours.find((t) => t.slug === slug);

  return (
    <TourContext.Provider value={{ tours, groups, loaded, dirty, save, discard, get, update, reset, addGroup, renameGroup, removeGroup }}>
      {children}
    </TourContext.Provider>
  );
}

export function useTours() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTours must be used inside TourProvider");
  return ctx;
}
