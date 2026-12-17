"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearDeletes, flushDeletes } from "../fleet/photoStore";
import { changedRows, fetchRows, fetchSetting, mergeRows, readCache, reportSaveError, saveContent, writeCache } from "../lib/contentDb";
import { DEFAULT_GROUPS, defaultServiceData, DEFAULT_SERVICES, ServiceData, ServiceDef } from "./services";

const CACHE = "wl-cache-services-v2";
const GROUPS_SETTING = "service_groups";

type Store = Record<string, ServiceData>;

type Ctx = {
  services: ServiceDef[]; // defaults merged with saved edits
  groups: string[]; // in display order; empty means the page shows everything ungrouped
  loaded: boolean;
  dirty: boolean; // edits not yet saved
  save: () => Promise<void>;
  discard: () => void;
  get: (slug: string) => ServiceDef | undefined;
  update: (slug: string, patch: Partial<ServiceData>) => void;
  reset: (slug: string) => void;
  addGroup: (name: string) => string | null; // each returns an error message, or null on success
  renameGroup: (from: string, to: string) => string | null;
  removeGroup: (name: string) => void;
};

const ServiceContext = createContext<Ctx | null>(null);

const initial = (): Store => Object.fromEntries(DEFAULT_SERVICES.map((s) => [s.slug, defaultServiceData(s.slug)]));

export const groupSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "group";

export function ServiceProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(initial);
  const [groups, setGroups] = useState<string[]>(DEFAULT_GROUPS);
  const [loaded, setLoaded] = useState(false);
  const [savedJson, setSavedJson] = useState<string | null>(null); // snapshot of what is saved

  useEffect(() => {
    const cached = readCache<{ store: Store; groups: string[] }>(CACHE);
    if (cached) {
      setStore(mergeRows(initial(), Object.entries(cached.store || {}).map(([slug, data]) => ({ slug, name: null, data, sort_order: 0 }))));
      if (Array.isArray(cached.groups)) setGroups(cached.groups);
    }
    setLoaded(true);
    Promise.all([fetchRows<ServiceData>("services"), fetchSetting<string[]>(GROUPS_SETTING)]).then(([rows, g]) => {
      if (!rows) return;
      const next = mergeRows(initial(), rows);
      const nextGroups = Array.isArray(g) ? g.filter((x) => typeof x === "string") : cached?.groups ?? DEFAULT_GROUPS;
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

  const update = useCallback((slug: string, patch: Partial<ServiceData>) => {
    setStore((prev) => {
      const next = { ...prev, [slug]: { ...prev[slug], ...patch } };
      return next;
    });
  }, []);

  const reset = useCallback((slug: string) => {
    setStore((prev) => {
      // keep the service in whichever group it is in now
      const next = { ...prev, [slug]: { ...defaultServiceData(slug), group: prev[slug].group } };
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
    // its services become ungrouped
    setStore((prev) => {
      const moved: Store = {};
      for (const slug in prev) moved[slug] = prev[slug].group === name ? { ...prev[slug], group: "" } : prev[slug];
      return moved;
    });
  }, [groups]);

  // A service pointing at a group that no longer exists counts as ungrouped
  const services = DEFAULT_SERVICES.map((d) => {
    const s = { ...d, ...store[d.slug] };
    return groups.includes(s.group) ? s : { ...s, group: "" };
  });
  const dirty = savedJson !== null && JSON.stringify({ store, groups }) !== savedJson;
  const save = async () => {
    if (savedJson === null) return;
    const base = JSON.parse(savedJson) as { store: Store; groups: string[] };
    const rows = changedRows(store, base.store, (slug) => DEFAULT_SERVICES.find((d) => d.slug === slug)?.name ?? slug);
    try {
      await saveContent("services", rows, [], JSON.stringify(groups) !== JSON.stringify(base.groups) ? { [GROUPS_SETTING]: groups } : {});
    } catch (e) {
      return reportSaveError(e);
    }
    writeCache(CACHE, { store, groups });
    setSavedJson(JSON.stringify({ store, groups }));
    flushDeletes("services");
  };
  const discard = () => {
    if (savedJson === null) return;
    const snap = JSON.parse(savedJson);
    setStore(snap.store);
    setGroups(snap.groups);
    clearDeletes("services");
  };

  const get = (slug: string) => services.find((s) => s.slug === slug);

  return (
    <ServiceContext.Provider value={{ services, groups, loaded, dirty, save, discard, get, update, reset, addGroup, renameGroup, removeGroup }}>
      {children}
    </ServiceContext.Provider>
  );
}

export function useServices() {
  const ctx = useContext(ServiceContext);
  if (!ctx) throw new Error("useServices must be used inside ServiceProvider");
  return ctx;
}
