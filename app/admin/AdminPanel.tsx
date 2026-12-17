"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSettings } from "../theme/SettingsProvider";
import { useVehicles } from "../fleet/VehicleProvider";
import { useServices } from "../services/ServiceProvider";
import { useTours } from "../tours/TourProvider";
import { useEvents } from "../events/EventProvider";
import EventList from "./EventList";
import { clearDeletes, flushDeletes, queueDelete, savePhoto } from "../fleet/photoStore";
import { useSlideUrls } from "../theme/useSlideUrls";
import { useUnsavedGuard } from "./unsaved";
import { ACCENTS, animationVars, AUTO_REVEAL_MS, BRAND_FONTS, Business, DEFAULT_SETTINGS as D, IDLE_RETURN_MS, INTRO_SEEN_KEY, Legibility, Motion, Settings, Slide, SLOGAN_PRESETS } from "../theme/config";
import BrandEmblem from "../components/BrandEmblem";
import { useAdminSession } from "./AdminGate";
import { importLocalData } from "./importLocal";
import VehicleList from "./VehicleList";
import ServiceList from "./ServiceList";
import TourList from "./TourList";

type Option<V> = { value: V; label: string; description: string };

const modeOptions: Option<Settings["mode"]>[] = [
  { value: "dark", label: "Dark", description: "Black background with metallic accents." },
  { value: "light", label: "Light", description: "Warm ivory background with navy text." },
];

const motionOptions: Option<Motion>[] = [
  { value: "static", label: "Static", description: "Light stays still" },
  { value: "slow", label: "Slow", description: "Gentle drift" },
  { value: "fast", label: "Fast", description: "Quick sweep" },
];

const legibilityOptions: Option<Legibility>[] = [
  { value: "auto", label: "Auto", description: "Measures each photo and picks light or dark text" },
  { value: "light", label: "Light text", description: "Always cream text" },
  { value: "dark", label: "Dark text", description: "Always navy text" },
];

const onOffOptions: Option<"on" | "off">[] = [
  { value: "on", label: "On", description: "Enabled" },
  { value: "off", label: "Off", description: "Disabled" },
];

const touchOptions: Option<Settings["touchReveal"]>[] = [
  { value: "tap", label: "Tap or swipe anywhere", description: "The first touch on the screen reveals the booking view." },
  { value: "auto", label: "Automatically", description: `The intro plays for ${AUTO_REVEAL_MS / 1000} seconds, then the booking view appears. A tap skips the wait.` },
];

const returnOptions: Option<Settings["introReturn"]>[] = [
  { value: "once", label: "Once per visit", description: "The intro plays the first time Home is opened; after that Home goes straight to booking until the browser tab is closed." },
  { value: "idle", label: "After being idle", description: `If there's no activity for ${IDLE_RETURN_MS / 1000} seconds on Home, it fades back to the logo intro (never while typing in the form).` },
  { value: "every", label: "Every time Home opens", description: "The intro plays on every visit to Home, but doesn't come back while the visitor is on it." },
];

const businessFields: { key: keyof Business; label: string; hint?: string; wide?: boolean }[] = [
  { key: "companyName", label: "Company name", wide: true },
  { key: "companyNumber", label: "Company registration number" },
  { key: "vatNumber", label: "VAT number" },
  { key: "pcoLicense", label: "PCO operator licence number", hint: "Shown in the footer, on the Contact, About and Quote pages — e.g. PCO Operator Licence No. 12345", wide: true },
  { key: "registeredAddress", label: "Registered office address", wide: true },
  { key: "phone", label: "Phone (as displayed)" },
  { key: "email", label: "Email" },
  { key: "whatsapp", label: "WhatsApp number", hint: "International format, digits only — e.g. 447700000000" },
  { key: "base", label: "Base location" },
  { key: "areas", label: "Coverage areas", hint: "Comma separated", wide: true },
];

const sectionLabel = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold mb-3";

function Choice<V extends string>({ name, options, value, onChange, compact }: {
  name: string; options: Option<V>[]; value: V; onChange: (v: V) => void; compact?: boolean;
}) {
  return (
    <div className={compact ? "grid grid-cols-3 gap-2" : "grid gap-3"} role="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <label
            key={o.value}
            className={`flex items-start gap-3 border cursor-pointer transition-colors ${compact ? "p-3" : "p-4"} ${
              active ? "border-gold bg-gold/10" : "border-luxury-border hover:border-gold/50"
            }`}
          >
            <input type="radio" name={name} value={o.value} checked={active} onChange={() => onChange(o.value)} className="sr-only" />
            <span className={`mt-1 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${active ? "border-gold" : "border-luxury-subtle"}`}>
              {active && <span className="w-2 h-2 rounded-full bg-gold" />}
            </span>
            <span>
              <span className="block text-base text-luxury-text font-sans font-semibold">{o.label}</span>
              <span className="block text-sm text-luxury-muted font-sans mt-1 leading-relaxed">{o.description}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

function Slider({ label, value, min, max, step, format, onChange }: {
  label: string; value: number; min: number; max: number; step: number; format: (v: number) => string; onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between mb-2">
        <span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">{label}</span>
        <span className="text-sm text-luxury-text font-sans tabular-nums">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[rgb(var(--accent))] cursor-pointer"
      />
    </label>
  );
}

function Panel({ title, subtitle, onReset, dirty, onSave, children }: {
  title: string; subtitle: string; onReset?: () => void; dirty?: boolean; onSave?: () => void; children: React.ReactNode;
}) {
  return (
    <section id={panelId(title)} className="border-run luxury-card p-6 sm:p-8 scroll-mt-[200px] lg:scroll-mt-[156px]">
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-serif text-2xl text-luxury-text font-semibold">{title}</h2>
        <div className="flex-shrink-0 flex items-center gap-2">
          {dirty && <span className="hidden sm:inline text-xs text-luxury-muted font-sans mr-1">Unsaved</span>}
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              disabled={!dirty}
              title={dirty ? `Save ${title}` : "Nothing to save"}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs tracking-[0.15em] uppercase font-sans font-semibold transition-colors ${
                dirty ? "border-gold bg-gold/20 text-gold hover:bg-gold/30" : "border-gold/40 text-gold opacity-40 cursor-default"
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5" aria-hidden>
                <path d="M5 4h11l3 3v13H5z" strokeLinejoin="round" /><path d="M8 4v5h7V4M8 20v-6h8v6" strokeLinejoin="round" />
              </svg>
              {dirty ? "Save" : "Saved"}
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              title={`Reset ${title} to defaults`}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 border border-gold/40 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5" aria-hidden>
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Reset
            </button>
          )}
        </div>
      </div>
      <p className="text-sm text-luxury-muted font-sans mt-1 mb-6">{subtitle}</p>
      {children}
    </section>
  );
}

const panelId = (title: string) => "panel-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

type IconName = "palette" | "spark" | "drop" | "type" | "crown" | "line" | "image" | "photo" | "hand" | "loop" | "quote" | "building" | "car" | "star" | "map";

const shortcuts: Record<"look" | "business" | "vehicles" | "services" | "tours" | "events", { title: string; label: string; icon: IconName }[]> = {
  tours: [{ title: "Tour List", label: "Tours", icon: "map" }],
  events: [{ title: "Event List", label: "Events", icon: "star" }],
  vehicles: [{ title: "Vehicle List", label: "Vehicles", icon: "car" }],
  services: [{ title: "Service List", label: "Services", icon: "star" }],
  look: [
    { title: "Appearance", label: "Appearance", icon: "palette" },
    { title: "Brand Typography", label: "Brand Font", icon: "crown" },
    { title: "Card Edge Light", label: "Edge Light", icon: "spark" },
    { title: "Card Colours", label: "Card Colours", icon: "drop" },
    { title: "Home Headline", label: "Headline", icon: "type" },
    { title: "Header Edge", label: "Header Edge", icon: "line" },
    { title: "Home Page Images", label: "Home Images", icon: "photo" },
    { title: "Home Intro Background", label: "Intro Background", icon: "image" },
    { title: "Home Page Background", label: "Home Background", icon: "photo" },
    { title: "Home Intro — Touch Devices", label: "Touch Reveal", icon: "hand" },
    { title: "Home Intro — When It Returns", label: "Intro Return", icon: "loop" },
  ],
  business: [
    { title: "Slogan", label: "Slogan", icon: "quote" },
    { title: "Business Details", label: "Business Details", icon: "building" },
  ],
};

const iconPaths: Record<IconName, string> = {
  palette: "M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3zM7.5 12a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm4.5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z",
  spark: "M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  type: "M4 7V5h16v2M9 19h6M12 5v14",
  crown: "M3 18h18M4 16l2-9 4 4 2-6 2 6 4-4 2 9H4z",
  line: "M3 12h18M3 8h4M17 16h4",
  image: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9h.01",
  photo: "M3 7h4l2-2h6l2 2h4v12H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  hand: "M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 16.5L4 14a1.5 1.5 0 0 1 2.6-1.4L8 14.5",
  loop: "M4 12a8 8 0 0 1 13.7-5.7L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.7L4 15M4 20v-5h5",
  quote: "M7 17h3l2-4V7H6v6h3l-2 4zm8 0h3l2-4V7h-6v6h3l-2 4z",
  building: "M4 21V5l8-3 8 3v16M9 21v-4h6v4M8 8h1M8 12h1M15 8h1M15 12h1",
  map: "M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4zM9 4v13M15 6.5v13",
  star: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z",
  car: "M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16M3 16h18v3H3zM7 19v1.5M17 19v1.5M7.5 13h.01M16.5 13h.01",
};

function Icon({ name, className = "w-4 h-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={iconPaths[name]} />
    </svg>
  );
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    setActive(ids[0]);
    const update = () => {
      // the panel whose top has passed under the pinned header area
      const line = window.innerWidth >= 1024 ? 176 : 240;
      // by on-page position, so it stays right even if the list order changes
      let current = ids[0];
      let best = -Infinity;
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top - line <= 0 && top > best) {
          best = top;
          current = id;
        }
      }
      // at the very bottom, the last panel may never reach the line
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids[ids.length - 1] ?? current;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join("|")]);
  return [active, setActive] as const;
}

type Patch = { [K in keyof Settings]?: Settings[K] extends unknown[] ? Settings[K] : Settings[K] extends object ? Partial<Settings[K]> : Settings[K] };

type DraftCtx = {
  settings: Settings; // the working copy being edited
  update: (patch: Patch) => void;
  reset: (section: "look" | "business") => void;
  isDirty: (paths: string[]) => boolean;
  save: (paths: string[]) => void;
};
const DraftContext = createContext<DraftCtx | null>(null);
const useDraft = () => {
  const c = useContext(DraftContext);
  if (!c) throw new Error("useDraft outside DraftProvider");
  return c;
};

const getPath = (o: unknown, path: string) => path.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown> | undefined)?.[k], o);

function applyLive(s: Settings) {
  const root = document.documentElement;
  root.dataset.mode = s.mode;
  root.dataset.accent = s.accent;
  root.dataset.brandFont = s.brand.font;
  const vars = animationVars(s);
  for (const k in vars) root.style.setProperty(k, vars[k]);
}

function DraftProvider({ children }: { children: React.ReactNode }) {
  const { settings: saved, update: commit, loaded } = useSettings();
  const vehicles = useVehicles();
  const services = useServices();
  const tours = useTours();
  const events = useEvents();
  const [draft, setDraft] = useState<Settings | null>(null);
  const current = draft ?? saved;
  const savedRef = useRef(saved);
  savedRef.current = saved;

  useEffect(() => {
    if (loaded && !draft) setDraft(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Preview unsaved edits on this page; put the saved look back when leaving
  useEffect(() => { if (draft) applyLive(draft); }, [draft]);
  useEffect(() => () => applyLive(savedRef.current), []);

  const update = (patch: Patch) =>
    setDraft((prev) => {
      const next = { ...(prev ?? saved) } as Record<string, unknown>;
      const p = patch as Record<string, unknown>;
      for (const k in p) {
        const cur = next[k];
        next[k] = cur && typeof cur === "object" && !Array.isArray(cur) ? { ...(cur as object), ...(p[k] as object) } : p[k];
      }
      return next as unknown as Settings;
    });

  const reset = (section: "look" | "business") =>
    setDraft((prev) => {
      const base = prev ?? saved;
      return section === "business"
        ? { ...base, business: D.business }
        : { ...D, business: base.business };
    });

  const isDirty = (paths: string[]) => paths.some((p) => JSON.stringify(getPath(current, p)) !== JSON.stringify(getPath(saved, p)));

  const save = (paths: string[]) => {
    const patch: Record<string, unknown> = {};
    for (const path of paths) {
      const [top, sub] = path.split(".");
      if (sub) {
        const bucket = (patch[top] ??= {}) as Record<string, unknown>;
        bucket[sub] = getPath(current, path);
      } else patch[top] = getPath(current, path);
    }
    commit(patch as Patch);
    if (paths.includes("slides")) flushDeletes("slides");
  };

  const settingsDirty = !!draft && JSON.stringify(draft) !== JSON.stringify(saved);
  const anyDirty = settingsDirty || vehicles.dirty || services.dirty || tours.dirty || events.dirty;
  useUnsavedGuard(anyDirty, () => {
    setDraft(null);
    clearDeletes("slides");
    vehicles.discard();
    services.discard();
    tours.discard();
    events.discard();
  });

  return <DraftContext.Provider value={{ settings: current, update, reset, isDirty, save }}>{children}</DraftContext.Provider>;
}

function SettingsPanel({ paths, ...rest }: { paths: string[]; title: string; subtitle: string; onReset?: () => void; children: React.ReactNode }) {
  const d = useDraft();
  return <Panel {...rest} dirty={d.isDirty(paths)} onSave={() => d.save(paths)} />;
}

const BUSINESS_PATHS = businessFields.map((f) => `business.${f.key}`);

const times = (v: number) => `${v.toFixed(2).replace(/\.?0+$/, "")}×`;
const percent = (v: number) => `${v}%`;

function LookTab() {
  const { settings, update, reset } = useDraft();
  const { edge, intro, headline, navEdge, cards, background, homeFx } = settings;

  return (
    <div className="flex flex-col gap-8">
      <SettingsPanel paths={["mode", "accent"]} title="Appearance" subtitle="Background mode and accent colour used across the whole site." onReset={() => update({ mode: D.mode, accent: D.accent })}>
        <div className="grid gap-8">
          <div>
            <h3 className={sectionLabel}>Mode</h3>
            <Choice name="mode" options={modeOptions} value={settings.mode} onChange={(mode) => update({ mode })} />
          </div>
          <div>
            <h3 className={sectionLabel}>Accent colour</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3" role="radiogroup">
              {ACCENTS.map((a) => {
                const active = settings.accent === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => update({ accent: a.id })}
                    className={`flex flex-col items-center gap-3 p-4 border transition-colors ${
                      active ? "border-gold bg-gold/10" : "border-luxury-border hover:border-gold/50"
                    }`}
                  >
                    <span className={`w-10 h-10 rounded-full ${active ? "ring-2 ring-offset-2 ring-offset-luxury-card ring-luxury-text" : ""}`} style={{ background: a.swatch }} />
                    <span className="text-sm text-luxury-text font-sans">{a.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["brand"]} title="Brand Typography" subtitle="Typeface for the company name everywhere it appears — logo, intro and booking view." onReset={() => update({ brand: D.brand })}>
        <div className="grid sm:grid-cols-2 gap-3" role="radiogroup">
          {BRAND_FONTS.map((f) => {
            const on = settings.brand.font === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => update({ brand: { font: f.id } })}
                className={`p-4 border text-left transition-colors ${on ? "border-gold bg-gold/10" : "border-luxury-border hover:border-gold/50"}`}
              >
                <span className="flex items-center gap-3">
                  <BrandEmblem className="h-8" />
                  <span
                    className="text-luxury-text uppercase whitespace-nowrap"
                    style={{ fontFamily: `var(${f.cssVar})`, fontWeight: 600, fontSize: f.id === "michroma" ? 14 : 19, letterSpacing: f.id === "michroma" ? "0.12em" : "0.24em" }}
                  >
                    Wimbledon
                  </span>
                </span>
                <span className="block text-sm text-luxury-text font-sans font-semibold mt-3">{f.name}</span>
                <span className="block text-xs text-luxury-muted font-sans mt-0.5">{f.note}</span>
              </button>
            );
          })}
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["edge"]} title="Card Edge Light" subtitle="The running light around boxes on every page. Hover the preview to test." onReset={() => update({ edge: D.edge })}>
        <div className="grid gap-8">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className={sectionLabel}>When not hovered</h3>
              <Choice compact name="edgeIdle" options={motionOptions} value={edge.idle} onChange={(idle) => update({ edge: { idle } })} />
            </div>
            <div>
              <h3 className={sectionLabel}>On hover</h3>
              <Choice compact name="edgeHover" options={motionOptions} value={edge.hover} onChange={(hover) => update({ edge: { hover } })} />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <Slider label="Speed" value={edge.speed} min={0.25} max={2} step={0.05} format={times} onChange={(speed) => update({ edge: { speed } })} />
            <Slider label="Width" value={edge.width} min={0.5} max={5} step={0.5} format={(v) => `${v}px`} onChange={(width) => update({ edge: { width } })} />
            <Slider label="Intensity" value={edge.intensity} min={0} max={100} step={5} format={percent} onChange={(intensity) => update({ edge: { intensity } })} />
          </div>
          <div className="border-run luxury-card lift-glow p-8 text-center">
            <p className="font-serif text-xl text-luxury-text">Preview card</p>
            <p className="text-sm text-luxury-muted font-sans mt-1">Hover to see the hover behaviour</p>
          </div>
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["cards"]} title="Card Colours" subtitle="Each card starts on its own colour in page order, then slowly cycles through the set. Static keeps the fixed order." onReset={() => update({ cards: D.cards })}>
        <div className="grid gap-8">
          <div>
            <h3 className={sectionLabel}>Colour cycling</h3>
            <Choice compact name="tintCycle" options={motionOptions} value={cards.cycle} onChange={(cycle) => update({ cards: { cycle } })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <Slider label="Colour intensity" value={cards.tint} min={0} max={100} step={5} format={percent} onChange={(tint) => update({ cards: { tint } })} />
            <Slider label="Cycling speed" value={cards.speed} min={0.25} max={3} step={0.05} format={times} onChange={(speed) => update({ cards: { speed } })} />
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="luxury-card h-16" />
            ))}
          </div>
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["headline"]} title="Home Headline" subtitle={`The "${settings.business.slogan1} ${settings.business.slogan2}" headline on the booking view.`} onReset={() => update({ headline: D.headline })}>
        <div className="grid gap-8">
          <div>
            <h3 className={sectionLabel}>Text legibility over the photo</h3>
            <Choice compact name="hlLegible" options={legibilityOptions} value={headline.legibility} onChange={(legibility) => update({ headline: { legibility } })} />
            <div className="mt-5">
              <Slider label="Backdrop halo (applied only as much as needed)" value={headline.halo} min={0} max={100} step={5} format={percent} onChange={(halo) => update({ headline: { halo } })} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 items-end">
            <div>
              <h3 className={sectionLabel}>Alternate with company name</h3>
              <Choice compact name="hlAlt" options={onOffOptions} value={headline.alternate ? "on" : "off"} onChange={(v) => update({ headline: { alternate: v === "on" } })} />
            </div>
            <Slider label="Swap every" value={headline.interval} min={3} max={20} step={1} format={(v) => `${v}s`} onChange={(interval) => update({ headline: { interval } })} />
          </div>
          <div>
            <h3 className={sectionLabel}>Shimmer</h3>
            <Choice compact name="hlMotion" options={motionOptions} value={headline.motion} onChange={(motion) => update({ headline: { motion } })} />
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <Slider label="Shimmer speed" value={headline.speed} min={0.25} max={2} step={0.05} format={times} onChange={(speed) => update({ headline: { speed } })} />
            <Slider label="Shimmer strength" value={headline.intensity} min={0} max={100} step={5} format={percent} onChange={(intensity) => update({ headline: { intensity } })} />
            <Slider label="Entrance speed" value={headline.entrance} min={0.25} max={2} step={0.05} format={times} onChange={(entrance) => update({ headline: { entrance } })} />
          </div>
          <p className="font-serif text-4xl sm:text-5xl font-bold italic text-center gold-text headline-fx py-2">{settings.business.slogan2}</p>
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["navEdge"]} title="Header Edge" subtitle="The glowing line under the top menu (also used above the footer)." onReset={() => update({ navEdge: D.navEdge })}>
        <div className="grid gap-8">
          <div>
            <h3 className={sectionLabel}>Motion</h3>
            <Choice compact name="navMotion" options={motionOptions} value={navEdge.motion} onChange={(motion) => update({ navEdge: { motion } })} />
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <Slider label="Speed" value={navEdge.speed} min={0.25} max={2} step={0.05} format={times} onChange={(speed) => update({ navEdge: { speed } })} />
            <Slider label="Thickness" value={navEdge.width} min={0.5} max={5} step={0.5} format={(v) => `${v}px`} onChange={(width) => update({ navEdge: { width } })} />
            <Slider label="Intensity" value={navEdge.intensity} min={0} max={100} step={5} format={percent} onChange={(intensity) => update({ navEdge: { intensity } })} />
          </div>
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["slides"]} title="Home Page Images" subtitle="The photos that fade in turn behind the Home page, in this order. Add as many as you like." onReset={() => update({ slides: D.slides })}>
        <SlidesEditor />
      </SettingsPanel>

      <SettingsPanel
        paths={["intro", "background.introOverlay", "background.introSlide"]}
        title="Home Intro Background"
        subtitle="Behind the logo intro: photo slideshow plus zoom, light streaks, particles and glow. Higher overlay = photo more subdued."
        onReset={() => update({ intro: D.intro, background: { introOverlay: D.background.introOverlay, introSlide: D.background.introSlide } })}
      >
        <div className="grid gap-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <Slider label="Background overlay" value={background.introOverlay} min={0} max={100} step={5} format={percent} onChange={(introOverlay) => update({ background: { introOverlay } })} />
            <Slider label="Slideshow: each photo" value={background.introSlide} min={3} max={20} step={1} format={(v) => `${v}s`} onChange={(introSlide) => update({ background: { introSlide } })} />
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <Slider label="Effects speed" value={intro.speed} min={0.25} max={2} step={0.05} format={times} onChange={(speed) => update({ intro: { speed } })} />
            <Slider label="Effects size" value={intro.size} min={0.5} max={2} step={0.1} format={times} onChange={(size) => update({ intro: { size } })} />
            <Slider label="Effects intensity" value={intro.intensity} min={0} max={100} step={5} format={percent} onChange={(intensity) => update({ intro: { intensity } })} />
          </div>
        </div>
      </SettingsPanel>

      <SettingsPanel
        paths={["homeFx", "background.homeOverlay", "background.homeBlur", "background.homeSlide"]}
        title="Home Page Background"
        subtitle="Behind the booking view, after the intro. Effects are the same zoom, streaks, particles and glow — off by default."
        onReset={() => update({ homeFx: D.homeFx, background: { homeOverlay: D.background.homeOverlay, homeBlur: D.background.homeBlur, homeSlide: D.background.homeSlide } })}
      >
        <div className="grid gap-6">
          <div className="grid sm:grid-cols-3 gap-6">
            <Slider label="Background overlay" value={background.homeOverlay} min={0} max={100} step={5} format={percent} onChange={(homeOverlay) => update({ background: { homeOverlay } })} />
            <Slider label="Background blur" value={background.homeBlur} min={0} max={16} step={1} format={(v) => `${v}px`} onChange={(homeBlur) => update({ background: { homeBlur } })} />
            <Slider label="Slideshow: each photo" value={background.homeSlide} min={3} max={20} step={1} format={(v) => `${v}s`} onChange={(homeSlide) => update({ background: { homeSlide } })} />
          </div>
          <div>
            <h3 className={sectionLabel}>Background effects</h3>
            <Choice compact name="homeFx" options={onOffOptions} value={homeFx.enabled ? "on" : "off"} onChange={(v) => update({ homeFx: { enabled: v === "on" } })} />
          </div>
          {homeFx.enabled && (
            <div className="grid sm:grid-cols-3 gap-6">
              <Slider label="Effects speed" value={homeFx.speed} min={0.25} max={2} step={0.05} format={times} onChange={(speed) => update({ homeFx: { speed } })} />
              <Slider label="Effects size" value={homeFx.size} min={0.5} max={2} step={0.1} format={times} onChange={(size) => update({ homeFx: { size } })} />
              <Slider label="Effects intensity" value={homeFx.intensity} min={0} max={100} step={5} format={percent} onChange={(intensity) => update({ homeFx: { intensity } })} />
            </div>
          )}
        </div>
      </SettingsPanel>

      <SettingsPanel paths={["touchReveal"]} title="Home Intro — Touch Devices" subtitle="Phones and tablets have no mouse, so choose what reveals the booking view." onReset={() => update({ touchReveal: D.touchReveal })}>
        <Choice name="touchReveal" options={touchOptions} value={settings.touchReveal} onChange={(touchReveal) => update({ touchReveal })} />
      </SettingsPanel>

      <SettingsPanel paths={["introReturn"]} title="Home Intro — When It Returns" subtitle="Whether the logo intro plays again after the booking view has been shown." onReset={() => update({ introReturn: D.introReturn })}>
        <Choice name="introReturn" options={returnOptions} value={settings.introReturn} onChange={(introReturn) => update({ introReturn })} />
      </SettingsPanel>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/"
          onClick={() => sessionStorage.removeItem(INTRO_SEEN_KEY)}
          className="shine-btn neon-pulse flex-1 text-center py-4 bg-gold-gradient text-on-accent text-sm tracking-[0.25em] uppercase font-sans font-bold"
        >
          Preview Home Intro
        </Link>
        <button
          type="button"
          onClick={() => reset("look")}
          className="flex-1 py-4 border border-gold/50 text-gold text-sm tracking-[0.25em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
        >
          Reset Look &amp; Motion
        </button>
      </div>
    </div>
  );
}

function SlidesEditor() {
  const { settings, update } = useDraft();
  const slides = settings.slides;
  const urls = useSlideUrls(slides.map((x) => x.src));
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (next: Slide[]) => update({ slides: next });
  const move = (i: number, d: number) => {
    const next = [...slides];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    set(next);
  };
  const remove = (i: number) => {
    queueDelete("slides", slides[i].src);
    set(slides.filter((_, n) => n !== i));
  };
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setError("");
    const added: Slide[] = [];
    try {
      for (const f of files) added.push({ name: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), src: await savePhoto(f) });
    } catch {
      setError("One of those images couldn't be read. Try JPG or PNG files.");
    }
    if (added.length) set([...slides, ...added]);
    setBusy(false);
  };
  const addUrl = () => {
    const u = url.trim();
    if (!/^https?:\/\//i.test(u) && !u.startsWith("/")) return setError("Enter a web address starting with https://");
    setError("");
    set([...slides, { name: "New photo", src: u }]);
    setUrl("");
  };
  const input = "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60";
  const small = "w-9 h-9 border border-luxury-border text-luxury-text hover:border-gold/60 disabled:opacity-30 disabled:hover:border-luxury-border";

  return (
    <div className="grid gap-5">
      <ul className="grid gap-3">
        {slides.map((x, i) => (
          <li key={x.src + i} className="grid grid-cols-[96px_1fr] sm:grid-cols-[120px_1fr_auto] items-center gap-3 p-3 border border-luxury-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {urls[i] ? <img src={urls[i]} alt="" className="w-full aspect-[16/10] object-cover bg-luxury-black" /> : <div className="w-full aspect-[16/10] bg-luxury-black" />}
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">Photo {i + 1} — car name shown on the intro</span>
              <input className={input} value={x.name} onChange={(e) => set(slides.map((s2, n) => (n === i ? { ...s2, name: e.target.value } : s2)))} />
            </label>
            <div className="col-span-2 sm:col-span-1 flex gap-2 justify-end">
              <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier">↑</button>
              <button type="button" className={small} disabled={i === slides.length - 1} onClick={() => move(i, 1)} aria-label="Move later">↓</button>
              <button type="button" className={small} disabled={slides.length <= 1} onClick={() => remove(i)} aria-label={`Remove photo ${i + 1}`} title={slides.length <= 1 ? "At least one photo is needed" : "Remove"}>✕</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col sm:flex-row gap-3">
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={onFile} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="px-5 py-3 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 disabled:opacity-50">
          {busy ? "Uploading…" : "+ Upload photos"}
        </button>
        <div className="flex flex-1 gap-2">
          <input className={input} placeholder="…or paste an image web address" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }} />
          <button type="button" onClick={addUrl} className="px-5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10">Add</button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-400 font-sans">{error}</p>}
      <p className="text-xs text-luxury-muted font-sans">Wide (landscape) photos work best. Uploaded photos are kept in this browser only until the database is connected.</p>
    </div>
  );
}

function SloganPicker() {
  const { settings, update } = useDraft();
  const { slogan1, slogan2 } = settings.business;
  const presetIndex = SLOGAN_PRESETS.findIndex((p) => p.line1 === slogan1 && p.line2 === slogan2);
  const [custom, setCustom] = useState(presetIndex === -1);
  const optionClass = (active: boolean) =>
    `p-4 border text-left transition-colors ${active ? "border-gold bg-gold/10" : "border-luxury-border hover:border-gold/50"}`;

  return (
    <div className="grid gap-5">
      <div className="grid sm:grid-cols-2 gap-3" role="radiogroup">
        {SLOGAN_PRESETS.map((p, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={!custom && presetIndex === i}
            onClick={() => { setCustom(false); update({ business: { slogan1: p.line1, slogan2: p.line2 } }); }}
            className={optionClass(!custom && presetIndex === i)}
          >
            <span className="font-serif text-lg text-luxury-text">{p.line1} </span>
            <span className="font-serif text-lg italic text-gold">{p.line2}</span>
          </button>
        ))}
        <button type="button" role="radio" aria-checked={custom} onClick={() => setCustom(true)} className={`${optionClass(custom)} sm:col-span-2`}>
          <span className="font-sans text-base font-semibold text-luxury-text">Custom slogan</span>
          <span className="block text-sm text-luxury-muted font-sans mt-1">Write your own two lines</span>
        </button>
      </div>
      {custom && (
        <div className="grid sm:grid-cols-2 gap-4">
          {([["slogan1", "First line"], ["slogan2", "Highlighted line"]] as const).map(([key, label]) => (
            <label key={key} className="flex flex-col gap-2">
              <span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">{label}</span>
              <input
                value={settings.business[key]}
                maxLength={28}
                onChange={(e) => update({ business: { [key]: e.target.value } })}
                className="w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function BusinessTab() {
  const { settings, update, reset } = useDraft();
  const b = settings.business;

  return (
    <div className="flex flex-col gap-8">
      <SettingsPanel paths={["business.slogan1", "business.slogan2"]} title="Slogan" subtitle="The two-line headline on the home page. The second line is highlighted." onReset={() => update({ business: { slogan1: D.business.slogan1, slogan2: D.business.slogan2 } })}>
        <SloganPicker />
      </SettingsPanel>

      <SettingsPanel paths={BUSINESS_PATHS} title="Business Details" subtitle="Shown in the footer and on the Contact, About and Quote pages. Press Save to apply." onReset={() => update({ business: { ...D.business, slogan1: settings.business.slogan1, slogan2: settings.business.slogan2 } })}>
        <div className="grid sm:grid-cols-2 gap-5">
          {businessFields.map((f) => (
            <label key={f.key} className={`flex flex-col gap-2 ${f.wide ? "sm:col-span-2" : ""}`}>
              <span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">{f.label}</span>
              <input
                value={b[f.key]}
                onChange={(e) => update({ business: { [f.key]: e.target.value } })}
                className="w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60"
              />
              {f.hint && <span className="text-xs text-luxury-muted font-sans">{f.hint}</span>}
            </label>
          ))}
        </div>
      </SettingsPanel>
      <button
        type="button"
        onClick={() => reset("business")}
        className="py-4 border border-gold/50 text-gold text-sm tracking-[0.25em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
      >
        Reset Business Data
      </button>
    </div>
  );
}

function VehiclesTab() {
  const { dirty, save } = useVehicles();
  return (
    <div className="flex flex-col gap-8">
      <Panel dirty={dirty} onSave={save} title="Vehicle List" subtitle="Tick the vehicles to show on the Fleet page, mark the most used ones (shown by default), and set each hourly rate. Open Details to edit capacity, accessories, description and photos.">
        <VehicleList />
      </Panel>
    </div>
  );
}

function ServicesTab() {
  const { dirty, save } = useServices();
  return (
    <div className="flex flex-col gap-8">
      <Panel dirty={dirty} onSave={save} title="Service List" subtitle="Tick the services to show on the Services page, mark the most popular ones (shown by default), and set each starting price. Open Details to edit what's included, the description and photos.">
        <ServiceList />
      </Panel>
    </div>
  );
}

function EventsTab() {
  const { dirty, save } = useEvents();
  return (
    <div className="flex flex-col gap-8">
      <Panel dirty={dirty} onSave={save} title="Event List" subtitle="Add events, set each start and end date, and choose which to show. Events are sorted into the Today, Tomorrow, Next Week and Upcoming tabs from their dates; events with no dates (always on) go under All Time. Open Details to edit the description, venue and photos.">
        <EventList />
      </Panel>
    </div>
  );
}

function ToursTab() {
  const { dirty, save } = useTours();
  return (
    <div className="flex flex-col gap-8">
      <Panel dirty={dirty} onSave={save} title="Tour List" subtitle="Tick the tours to show on the Tours page, mark the most popular ones (shown under All), set each starting price and move tours between groups. Open Details to edit the duration, what's included, the description and photos.">
        <TourList />
      </Panel>
    </div>
  );
}

const tabs = [
  { id: "look", label: "Look & Motion" },
  { id: "business", label: "Business Data" },
  { id: "vehicles", label: "Vehicle Data" },
  { id: "services", label: "Service Data" },
  { id: "tours", label: "Tour Data" },
  { id: "events", label: "Event Data" },
] as const;

function SectionNav({ sections, active, onJump }: {
  sections: { title: string; label: string; icon: IconName }[];
  active: string;
  onJump: (id: string) => void;
}) {
  const index = Math.max(0, sections.findIndex((x) => panelId(x.title) === active));
  return (
    <nav aria-label="Sections" className="relative pl-5">
      <span className="absolute left-[7px] top-2 bottom-2 w-px bg-luxury-border" aria-hidden />
      <span
        className="absolute left-[7px] top-2 w-px bg-gold transition-all duration-500"
        style={{ height: `calc(${((index + 0.5) / sections.length) * 100}% - 8px)`, boxShadow: "0 0 8px rgb(var(--accent) / 0.8)" }}
        aria-hidden
      />
      <ul className="flex flex-col gap-1">
        {sections.map((x, i) => {
          const id = panelId(x.title);
          const on = id === active;
          const done = i < index;
          return (
            <li key={id} className="relative">
              <span
                className={`absolute -left-5 top-1/2 -translate-y-1/2 w-[15px] h-[15px] rounded-full border-2 transition-colors ${
                  on ? "border-gold bg-gold shadow-[0_0_10px_rgb(var(--accent)/0.8)]" : done ? "border-gold bg-luxury-dark" : "border-luxury-border bg-luxury-dark"
                }`}
                aria-hidden
              />
              <button
                type="button"
                onClick={() => onJump(id)}
                aria-current={on ? "true" : undefined}
                className={`w-full flex items-center gap-2.5 pl-3 pr-2 py-2 text-left text-sm font-sans transition-colors ${
                  on ? "text-gold font-semibold bg-gold/10" : "text-luxury-muted hover:text-luxury-text"
                }`}
              >
                <Icon name={x.icon} />
                {x.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MobileSectionPicker({ sections, active, onJump }: {
  sections: { title: string; label: string; icon: IconName }[];
  active: string;
  onJump: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = sections.find((x) => panelId(x.title) === active) ?? sections[0];
  const index = Math.max(0, sections.indexOf(current));
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center gap-3 py-3 text-left"
      >
        <span className="w-9 h-9 flex items-center justify-center border border-gold/50 text-gold"><Icon name={current.icon} /></span>
        <span className="flex-1 min-w-0">
          <span className="block text-xs tracking-[0.2em] uppercase text-luxury-muted font-sans">Section {index + 1} of {sections.length}</span>
          <span className="block text-base text-luxury-text font-sans font-semibold truncate">{current.label}</span>
        </span>
        <span className="text-xs tracking-[0.15em] uppercase text-gold font-sans font-semibold flex items-center gap-1">
          All sections
          <svg viewBox="0 0 24 24" className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      <span className="absolute left-0 bottom-0 h-0.5 bg-gold transition-all duration-500" style={{ width: `${((index + 1) / sections.length) * 100}%` }} aria-hidden />
      {open && (
        <div className="absolute left-0 right-0 top-full mt-px z-40 grid grid-cols-2 gap-2 p-3 bg-luxury-card border border-gold/30 shadow-2xl">
          {sections.map((x) => {
            const id = panelId(x.title);
            const on = id === active;
            return (
              <button
                key={id}
                type="button"
                onClick={() => { setOpen(false); onJump(id); }}
                className={`flex items-center gap-2 p-3 border text-left text-sm font-sans transition-colors ${
                  on ? "border-gold bg-gold/15 text-gold font-semibold" : "border-luxury-border text-luxury-text hover:border-gold/50"
                }`}
              >
                <Icon name={x.icon} />
                <span className="truncate">{x.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AdminPanelInner() {
  const { loaded, updatedAt, syncError } = useSettings();
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const session = useAdminSession();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("look");
  const sections = shortcuts[tab];
  const [active, setActive] = useActiveSection(loaded ? sections.map((x) => panelId(x.title)) : []);

  const jump = (id: string) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const runImport = async () => {
    setImporting(true);
    try {
      const { imported } = await importLocalData();
      setImportMsg(imported ? `Imported ${imported} item${imported === 1 ? "" : "s"} from this browser.` : "Nothing new to import from this browser.");
    } catch {
      setImportMsg("Import failed. Please try again.");
    }
    setImporting(false);
  };

  const switchTab = (id: (typeof tabs)[number]["id"]) => {
    setTab(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const tabBar = (
    <div className="flex overflow-x-auto [scrollbar-width:none] border-b border-luxury-border" role="tablist">
      {tabs.map((t) => {
        const on = tab === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => switchTab(t.id)}
            className={`relative flex-shrink-0 px-5 sm:px-8 py-4 text-sm tracking-[0.18em] uppercase font-sans font-semibold whitespace-nowrap transition-colors ${
              on ? "text-gold" : "text-luxury-muted hover:text-luxury-text"
            }`}
          >
            {t.label}
            <span className={`absolute left-0 right-0 -bottom-px h-0.5 bg-gold transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="bg-luxury-dark min-h-screen pt-32 sm:pt-36 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-3">
            <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium">Admin</p>
            {session && (
              <div className="flex flex-wrap items-center justify-end gap-3 text-sm font-sans">
                <Link href="/admin/analytics" className="px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 transition-colors">Analytics</Link>
                {session.user.role === "owner" && (
                  <Link href="/admin/users" className="px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 transition-colors">Users</Link>
                )}
                <span className="text-luxury-muted hidden sm:inline">Signed in as <span className="text-luxury-text font-semibold">{session.username}</span></span>
                <button
                  type="button"
                  onClick={session.logout}
                  className="px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 transition-colors"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
          <h1 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">Site Settings</h1>
          <p className="mt-4 text-base text-luxury-muted font-sans leading-relaxed max-w-3xl">
            Edit freely, then press Save on each box to publish that box. Leaving with unsaved changes asks first. Until the
            database is connected, settings are saved in this browser only — visitors on other devices see the defaults.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-sans text-luxury-muted">
            {updatedAt && <span>Settings last saved {new Date(updatedAt).toLocaleString("en-GB")}</span>}
            {syncError && <span role="alert" className="text-red-400">Could not save to the database: {syncError}</span>}
            {session && (
              <>
                <button
                  type="button"
                  onClick={runImport}
                  disabled={importing}
                  className="px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 transition-colors disabled:opacity-50"
                >
                  {importing ? "Importing…" : "Import this browser's saved data"}
                </button>
                {importMsg && <span>{importMsg}</span>}
              </>
            )}
          </div>
        </div>

        {/* Pinned tabs across the top (room for more tabs); phones also get the section picker */}
        <div className="sticky top-[68px] sm:top-[80px] z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 mb-8 bg-luxury-dark/95 backdrop-blur-md border-b border-luxury-border lg:border-b-0">
          {tabBar}
          <div className="lg:hidden">{loaded && <MobileSectionPicker sections={sections} active={active} onJump={jump} />}</div>
        </div>

        <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-10">
          {/* Desktop: pinned sidebar with every section always visible */}
          <aside className="hidden lg:block">
            <div className="sticky top-[156px] max-h-[calc(100vh-176px)] overflow-y-auto pr-1">
              {loaded && <SectionNav sections={sections} active={active} onJump={jump} />}
            </div>
          </aside>
          <div className="min-w-0">{loaded && (tab === "look" ? <LookTab /> : tab === "business" ? <BusinessTab /> : tab === "vehicles" ? <VehiclesTab /> : tab === "services" ? <ServicesTab /> : tab === "events" ? <EventsTab /> : <ToursTab />)}</div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  return (
    <DraftProvider>
      <AdminPanelInner />
    </DraftProvider>
  );
}
