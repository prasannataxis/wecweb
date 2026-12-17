"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { backendEnabled, supabase } from "../lib/supabase";
import { animationVars, DEFAULT_SETTINGS, mergeSettings, Settings, SETTINGS_KEY } from "./config";

type Patch = {
  [K in keyof Settings]?: Settings[K] extends object ? Partial<Settings[K]> : Settings[K];
};

type SettingsContextValue = {
  settings: Settings;
  loaded: boolean;
  updatedAt: string | null; // when the shared (database) settings were last saved
  syncError: string | null; // set when the last save could not reach the database
  update: (patch: Patch) => void;
  reset: (section?: "look" | "business") => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function apply(s: Settings) {
  const root = document.documentElement;
  root.dataset.mode = s.mode;
  root.dataset.accent = s.accent;
  root.dataset.brandFont = s.brand.font;
  const vars = animationVars(s);
  for (const k in vars) root.style.setProperty(k, vars[k]);
}

// Business data lives in its own row; everything else (look, motion, slides) in "theme".
function splitRows(s: Settings) {
  const { business, ...theme } = s;
  return [
    { key: "theme", value: theme, is_public: true },
    { key: "business", value: business, is_public: true },
  ];
}

// Writes to the database only when an admin is signed in; visitors never write.
async function pushRemote(s: Settings): Promise<{ updatedAt: string | null; error: string | null }> {
  if (!backendEnabled) return { updatedAt: null, error: null };
  try {
    const { data: sess } = await supabase.auth.getSession();
    if (!sess.session) return { updatedAt: null, error: null };
    const { data, error } = await supabase.from("site_settings").upsert(splitRows(s)).select("updated_at");
    if (error) return { updatedAt: null, error: error.message };
    return { updatedAt: (data ?? []).map((r) => r.updated_at as string).sort().pop() ?? null, error: null };
  } catch (e) {
    return { updatedAt: null, error: e instanceof Error ? e.message : "Save failed" };
  }
}

function save(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  apply(s);
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const latest = useRef<Settings>(DEFAULT_SETTINGS);

  const commit = useCallback((next: Settings) => {
    latest.current = next;
    save(next);
    setSettings(next);
    pushRemote(next).then((r) => {
      setSyncError(r.error);
      if (r.updatedAt) setUpdatedAt(r.updatedAt);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      const loadedSettings = mergeSettings(DEFAULT_SETTINGS, raw ? JSON.parse(raw) : null);
      latest.current = loadedSettings;
      setSettings(loadedSettings);
      // Re-apply in case React re-rendered <html> and dropped what the head script set
      apply(loadedSettings);
    } catch {}
    setLoaded(true);

    // The cache above paints first; the database is the source of truth once it answers.
    if (backendEnabled) {
      supabase
        .from("site_settings")
        .select("key,value,updated_at")
        .in("key", ["theme", "business"])
        .then(({ data, error }) => {
          if (cancelled || error || !data || !data.length) return;
          const remote: Record<string, unknown> = {};
          let newest = "";
          for (const row of data) {
            if (row.key === "theme" && row.value && typeof row.value === "object") Object.assign(remote, row.value);
            if (row.key === "business") remote.business = row.value;
            if (row.updated_at > newest) newest = row.updated_at;
          }
          const merged = mergeSettings(DEFAULT_SETTINGS, remote);
          latest.current = merged;
          save(merged);
          setSettings(merged);
          setUpdatedAt(newest || null);
        }, () => {});
    }
    return () => { cancelled = true; };
  }, []);

  const update = useCallback((patch: Patch) => {
    const next = { ...latest.current } as Record<string, unknown>;
    const p = patch as Record<string, unknown>;
    for (const k in p) {
      const cur = next[k];
      next[k] = cur && typeof cur === "object" && !Array.isArray(cur) ? { ...(cur as object), ...(p[k] as object) } : p[k];
    }
    commit(next as unknown as Settings);
  }, [commit]);

  const reset = useCallback((section?: "look" | "business") => {
    const prev = latest.current;
    commit(
      section === "business" ? { ...prev, business: DEFAULT_SETTINGS.business }
      : section === "look" ? { ...DEFAULT_SETTINGS, business: prev.business }
      : DEFAULT_SETTINGS,
    );
  }, [commit]);

  return (
    <SettingsContext.Provider value={{ settings, loaded, updatedAt, syncError, update, reset }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

export function useBusiness() {
  const b = useSettings().settings.business;
  return {
    ...b,
    phoneHref: `tel:${b.phone.replace(/[^\d+]/g, "").replace(/^\+440/, "+44")}`,
    whatsappHref: `https://wa.me/${b.whatsapp.replace(/\D/g, "")}`,
    areaList: b.areas.split(",").map((a) => a.trim()).filter(Boolean),
  };
}
