"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { defaultData, DEFAULT_VEHICLES, VehicleData, VehicleDef } from "./vehicles";
import { clearDeletes, flushDeletes, loadPhoto } from "./photoStore";
import { changedRows, fetchRows, mergeRows, readCache, reportSaveError, saveContent, writeCache } from "../lib/contentDb";

const CACHE = "wl-cache-vehicles-v2";

type Store = Record<string, VehicleData>;
export type Vehicle = VehicleDef;

type Ctx = {
  vehicles: Vehicle[]; // defaults merged with saved edits
  loaded: boolean;
  dirty: boolean; // edits not yet saved
  save: () => Promise<void>;
  discard: () => void;
  get: (slug: string) => Vehicle | undefined;
  update: (slug: string, patch: Partial<VehicleData>) => void;
  reset: (slug: string) => void;
};

const VehicleContext = createContext<Ctx | null>(null);

const initial = (): Store => Object.fromEntries(DEFAULT_VEHICLES.map((v) => [v.slug, defaultData(v.slug)]));

export function VehicleProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store>(initial);
  const [loaded, setLoaded] = useState(false);
  const [savedJson, setSavedJson] = useState<string | null>(null); // snapshot of what is saved

  useEffect(() => {
    const cached = readCache<Store>(CACHE);
    if (cached) setStore(mergeRows(initial(), Object.entries(cached).map(([slug, data]) => ({ slug, name: null, data, sort_order: 0 }))));
    setLoaded(true);
    fetchRows<VehicleData>("vehicles").then((rows) => {
      if (!rows) return;
      const next = mergeRows(initial(), rows);
      setStore(next);
      setSavedJson(JSON.stringify(next));
      writeCache(CACHE, next);
    });
  }, []);

  // Snapshot once loaded, so edits are compared against what is saved
  useEffect(() => {
    if (loaded && savedJson === null) setSavedJson(JSON.stringify(store));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const update = useCallback((slug: string, patch: Partial<VehicleData>) => {
    setStore((prev) => {
      const next = { ...prev, [slug]: { ...prev[slug], ...patch } };
      return next;
    });
  }, []);

  const reset = useCallback((slug: string) => {
    setStore((prev) => {
      const next = { ...prev, [slug]: defaultData(slug) };
      return next;
    });
  }, []);

  const vehicles = DEFAULT_VEHICLES.map((d) => ({ ...d, ...store[d.slug] }));
  const dirty = savedJson !== null && JSON.stringify(store) !== savedJson;
  const save = async () => {
    if (savedJson === null) return;
    const rows = changedRows(store, JSON.parse(savedJson) as Store, (slug) => DEFAULT_VEHICLES.find((d) => d.slug === slug)?.name ?? slug);
    try {
      await saveContent("vehicles", rows);
    } catch (e) {
      return reportSaveError(e);
    }
    writeCache(CACHE, store);
    setSavedJson(JSON.stringify(store));
    flushDeletes("vehicles");
  };
  const discard = () => {
    if (savedJson === null) return;
    const snap = JSON.parse(savedJson);
    setStore(snap);
    clearDeletes("vehicles");
  };

  const get = (slug: string) => vehicles.find((v) => v.slug === slug);

  return <VehicleContext.Provider value={{ vehicles, loaded, dirty, save, discard, get, update, reset }}>{children}</VehicleContext.Provider>;
}

export function useVehicles() {
  const ctx = useContext(VehicleContext);
  if (!ctx) throw new Error("useVehicles must be used inside VehicleProvider");
  return ctx;
}

/** Resolves a photo reference ("/fleet/..." path or "idb:<id>" upload) to a usable URL. */
export function usePhotoUrl(src: string | undefined) {
  const [url, setUrl] = useState<string | undefined>(src && !src.startsWith("idb:") ? src : undefined);
  useEffect(() => {
    if (!src) return setUrl(undefined);
    if (!src.startsWith("idb:")) return setUrl(src);
    let obj: string | undefined;
    let dead = false;
    loadPhoto(src).then((b) => {
      if (b && !dead) setUrl((obj = URL.createObjectURL(b)));
    });
    return () => {
      dead = true;
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [src]);
  return url;
}

export function VehiclePhoto({ src, alt, className, style }: { src: string; alt: string; className?: string; style?: React.CSSProperties }) {
  const url = usePhotoUrl(src);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} className={className} style={style} /> : <div className={className} style={style} />;
}
