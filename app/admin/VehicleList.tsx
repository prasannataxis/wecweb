"use client";
import Link from "next/link";
import { useVehicles } from "../fleet/VehicleProvider";

const check = "w-5 h-5 accent-[rgb(var(--accent))] cursor-pointer";

export default function VehicleList() {
  const { vehicles, update, reset } = useVehicles();
  const shown = vehicles.filter((v) => v.selected).length;

  return (
    <div>
      <p className="text-sm text-luxury-muted font-sans mb-4">
        {shown} of {vehicles.length} vehicles shown on the Fleet page.
      </p>
      <div className="hidden sm:grid grid-cols-[48px_1fr_90px_110px_100px] gap-3 px-3 pb-2 text-xs tracking-[0.15em] uppercase text-gold font-sans font-semibold">
        <span>Show</span><span>Vehicle</span><span>Most used</span><span>£ / hour</span><span />
      </div>
      <ul className="flex flex-col gap-2">
        {vehicles.map((v) => (
          <li
            key={v.slug}
            className={`grid grid-cols-[48px_1fr] sm:grid-cols-[48px_1fr_90px_110px_100px] items-center gap-3 p-3 border transition-colors ${
              v.selected ? "border-luxury-border" : "border-luxury-border opacity-60"
            }`}
          >
            <input type="checkbox" className={check} checked={v.selected} onChange={(e) => update(v.slug, { selected: e.target.checked })} aria-label={`Show ${v.name}`} />
            <span>
              <span className="block text-base text-luxury-text font-sans font-semibold">{v.name}</span>
              <span className="block text-xs text-luxury-muted font-sans">{v.category}</span>
            </span>
            <label className="flex items-center gap-2 text-sm text-luxury-muted font-sans col-start-2 sm:col-start-auto">
              <input type="checkbox" className={check} checked={v.favourite} onChange={(e) => update(v.slug, { favourite: e.target.checked })} />
              <span className="sm:sr-only">Most used</span>
            </label>
            <label className="flex items-center gap-1 col-start-2 sm:col-start-auto">
              <span className="text-luxury-text font-sans">£</span>
              <input
                type="number"
                min={0}
                value={v.rate}
                onChange={(e) => update(v.slug, { rate: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full bg-luxury-black/60 border border-luxury-border text-luxury-text font-sans px-2 py-1.5 outline-none focus:border-gold/60"
                aria-label={`${v.name} rate per hour`}
              />
            </label>
            <Link
              href={`/admin/vehicles/${v.slug}`}
              className="col-start-2 sm:col-start-auto text-center px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
            >
              Details
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => { if (confirm("Reset every vehicle to its defaults? Your edits and uploaded photo links will be lost.")) vehicles.forEach((v) => reset(v.slug)); }}
        className="mt-6 px-4 py-2 border border-gold/40 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
      >
        Reset all vehicles
      </button>
    </div>
  );
}
