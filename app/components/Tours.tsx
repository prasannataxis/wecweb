"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Slideshow from "../fleet/Slideshow";
import { useTours } from "../tours/TourProvider";
import type { TourDef } from "../tours/tours";

const ALL = "__all__";
const OTHER = "__other__";

function TourCard({ t, index, showGroup, style }: { t: TourDef; index: number; showGroup: boolean; style?: React.CSSProperties }) {
  return (
    <Link href={`/tours/${t.slug}`} style={style} className="luxury-card lift-glow border-run group flex flex-col">
      <div className="relative border-b border-gold/25">
        <Slideshow photos={t.photos} alt={t.name} seconds={9} fade={2.5} zoom={false} offset={index * 1500} className="h-36" />
        <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-gold/40" />
        <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-gold/40" />
      </div>
      <div className="p-4 flex flex-col flex-1">
        {showGroup && t.group && <p className="text-[11px] tracking-[0.18em] uppercase text-gold font-sans font-medium mb-1">{t.group}</p>}
        <h3 className="font-serif text-lg text-luxury-text font-semibold leading-tight">{t.name}</h3>
        {t.duration && <p className="text-xs tracking-[0.15em] uppercase text-luxury-muted font-sans mt-1">{t.duration}</p>}
        <p className="mt-2 text-sm text-luxury-muted font-sans font-light leading-relaxed line-clamp-3">{t.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {t.included.slice(0, 3).map((a) => (
            <span key={a} className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border border-luxury-border text-luxury-subtle font-sans">{a}</span>
          ))}
          {t.included.length > 3 && <span className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 text-gold font-sans">+{t.included.length - 3}</span>}
        </div>
        {t.price > 0 && (
          <p className="mt-auto pt-3 font-serif text-lg gold-text font-semibold">
            <span className="text-xs text-luxury-muted font-sans font-normal mr-1">From</span>£{t.price}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function Tours() {
  const { tours, groups, loaded } = useTours();
  const [filter, setFilter] = useState(ALL);
  const [showAll, setShowAll] = useState(false);

  const selected = tours.filter((t) => t.selected);

  // Pills: "All", then each group that has a ticked tour, then "Other" for any ungrouped ones
  const pills = useMemo(() => {
    if (groups.length === 0) return [];
    const list = groups
      .map((g) => ({ id: g, label: g, count: selected.filter((t) => t.group === g).length }))
      .filter((p) => p.count > 0);
    const loose = selected.filter((t) => t.group === "").length;
    if (loose) list.push({ id: OTHER, label: "Other tours", count: loose });
    return [{ id: ALL, label: "All", count: selected.length }, ...list];
  }, [groups, selected]);

  const active = pills.some((p) => p.id === filter) ? filter : ALL;

  let shown: TourDef[];
  let hasMore = false;
  let hidden = 0;
  if (active === ALL) {
    const popular = selected.filter((t) => t.favourite);
    const base = popular.length && pills.length ? popular : selected;
    hasMore = pills.length > 0 && selected.length > base.length;
    hidden = selected.length - base.length;
    shown = showAll ? selected : base;
  } else {
    shown = selected.filter((t) => (active === OTHER ? t.group === "" : t.group === active));
  }

  return (
    <section id="tours" className="bg-luxury-black pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Section header */}
        <div className="text-center mb-12">
          <div className="gold-divider mb-6" />
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-4">Journeys &amp; Escapes</p>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">Our Tours</h2>
          <p className="mt-4 text-luxury-muted text-base font-sans font-light max-w-md mx-auto leading-relaxed tracking-wide">
            From a day among Oxford&apos;s spires to a week in the Highlands, with your chauffeur at the wheel.
          </p>
        </div>

        {/* Filter pills */}
        {pills.length > 1 && (
          <div role="tablist" aria-label="Filter tours" className="flex md:flex-wrap md:justify-center gap-3 mb-12 overflow-x-auto md:overflow-visible [scrollbar-width:none] -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            {pills.map((p) => {
              const on = p.id === active;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setFilter(p.id)}
                  className={`flex-shrink-0 px-5 py-2.5 border text-xs sm:text-[13px] tracking-[0.18em] uppercase font-sans font-semibold whitespace-nowrap transition-all duration-300 ${
                    on
                      ? "border-gold bg-gold/15 text-gold shadow-[0_0_18px_rgb(var(--accent)/0.25)]"
                      : "border-luxury-border text-luxury-muted hover:border-gold/50 hover:text-luxury-text"
                  }`}
                >
                  {p.label}
                  <span className={`ml-2 font-normal tracking-normal ${on ? "text-gold/80" : "text-luxury-subtle"}`}>{p.count}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Cards: re-keyed on filter so they animate in each time */}
        <div
          key={`${active}-${showAll}`}
          className={`stagger-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        >
          {shown.map((t, n) => (
            <TourCard key={t.slug} t={t} index={n} showGroup={active === ALL} style={{ ["--i" as string]: Math.min(n, 12) }} />
          ))}

          {active === ALL && hasMore && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              style={{ ["--i" as string]: Math.min(shown.length, 12) }}
              className="luxury-card border-run lift-glow flex flex-col items-center justify-center p-10 text-center gap-4 min-h-[280px] group"
            >
              <div className="w-12 h-12 border border-gold/20 group-hover:border-gold/50 flex items-center justify-center transition-colors duration-300">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-5 h-5 text-gold/50 group-hover:text-gold transition-colors duration-300">
                  {!showAll && <line x1="12" y1="5" x2="12" y2="19" />}
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </div>
              <div>
                <p className="font-serif text-lg text-luxury-muted font-medium">{showAll ? "Fewer Tours" : "More Tours"}</p>
                <p className="text-xs text-luxury-subtle font-sans mt-1 tracking-wide">{showAll ? "Show only our most popular" : `${hidden} more to explore`}</p>
              </div>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
