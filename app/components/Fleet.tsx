"use client";
import { useState } from "react";
import Link from "next/link";
import Slideshow from "../fleet/Slideshow";
import { useVehicles } from "../fleet/VehicleProvider";

function PassengerIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <circle cx="8" cy="4" r="2.5" />
      <path d="M3 13c0-2.76 2.24-5 5-5s5 2.24 5 5" strokeLinecap="round" />
    </svg>
  );
}

function BaggageIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-3.5 h-3.5">
      <rect x="4" y="5" width="8" height="9" rx="1" />
      <path d="M6 5V4a2 2 0 0 1 4 0v1" />
      <line x1="8" y1="8" x2="8" y2="11" />
    </svg>
  );
}

export default function Fleet() {
  const { vehicles, loaded } = useVehicles();
  const [showAll, setShowAll] = useState(false);

  const selected = vehicles.filter((v) => v.selected);
  const favourites = selected.filter((v) => v.favourite);
  // With no favourites chosen, fall back to everything selected
  const base = favourites.length ? favourites : selected;
  const shown = showAll ? selected : base;
  const hasMore = selected.length > base.length;

  return (
    <section id="fleet" className="bg-luxury-black pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Section header */}
        <div className="text-center mb-14">
          <div className="gold-divider mb-6" />
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-4">
            Our Vehicles
          </p>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">
            The Fleet
          </h2>
          <p className="mt-4 text-luxury-muted text-base font-sans font-light max-w-md mx-auto leading-relaxed tracking-wide">
            A carefully curated collection of the finest luxury vehicles, maintained to the highest standard.
          </p>
        </div>

        {/* Vehicle cards */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}>
          {shown.map((v, n) => (
            <Link
              key={v.slug}
              href={`/fleet/${v.slug}`}
              className="luxury-card lift-glow border-run group flex flex-col"
            >
              <div className="relative border-b border-gold/25">
                <Slideshow photos={v.photos} alt={v.name} seconds={9} fade={2.5} zoom={false} offset={n * 1500} className="h-40" />
                <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-gold/40" />
                <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-gold/40" />
              </div>

              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-serif text-lg text-luxury-text font-semibold leading-tight">{v.name}</h3>
                <p className="text-[11px] tracking-[0.18em] uppercase text-gold font-sans font-medium mt-0.5">{v.category}</p>

                <div className="flex items-center gap-4 mt-3 text-luxury-muted">
                  <span className="flex items-center gap-1.5 text-sm font-sans"><PassengerIcon />{v.passengers}</span>
                  <span className="flex items-center gap-1.5 text-sm font-sans"><BaggageIcon />{v.luggage}</span>
                  <span className="ml-auto font-serif text-lg gold-text font-semibold">£{v.rate}<span className="text-xs text-luxury-muted font-sans font-normal">/hr</span></span>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {v.accessories.slice(0, 4).map((a) => (
                    <span key={a} className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border border-luxury-border text-luxury-subtle font-sans">
                      {a}
                    </span>
                  ))}
                  {v.accessories.length > 4 && (
                    <span className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 text-gold font-sans">+{v.accessories.length - 4}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}

          {/* Expand / collapse card */}
          {hasMore && (
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="luxury-card border-run lift-glow flex flex-col items-center justify-center p-10 text-center gap-4 min-h-[300px] group"
            >
              <div className="w-12 h-12 border border-gold/20 group-hover:border-gold/50 flex items-center justify-center transition-colors duration-300">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-5 h-5 text-gold/50 group-hover:text-gold transition-colors duration-300">
                  {!showAll && <line x1="12" y1="5" x2="12" y2="19" />}
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </div>
              <div>
                <p className="font-serif text-lg text-luxury-muted font-medium">{showAll ? "Fewer Vehicles" : "More Vehicles"}</p>
                <p className="text-xs text-luxury-subtle font-sans mt-1 tracking-wide">
                  {showAll ? "Show only our most popular" : `View all ${selected.length} vehicles`}
                </p>
              </div>
            </button>
          )}
        </div>

      </div>
    </section>
  );
}
