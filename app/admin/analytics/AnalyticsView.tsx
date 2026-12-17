"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { useAdminSession } from "../AdminGate";
import MapsUsage from "./MapsUsage";

type Summary = {
  views: number;
  visitors: number;
  daily: { day: string; views: number; visitors: number }[];
  pages: { path: string; views: number }[];
  sections: { section: string; views: number }[];
  locations: { country: string | null; region: string | null; city: string | null; views: number; visitors: number }[];
  referrers: { referrer: string; views: number }[];
  devices: { device: string; browser: string; views: number }[];
  recent: { ts: string; path: string; country: string | null; region: string | null; city: string | null; ip_anon: string | null }[];
};

const RANGES = [7, 30, 90];
const label = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";
const card = "border-run luxury-card p-6 sm:p-8";

function place(r: { country: string | null; region: string | null; city: string | null }) {
  return [r.city, r.region, r.country].filter(Boolean).join(", ") || "Unknown";
}

function Bars({ rows }: { rows: { name: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-luxury-muted font-sans">No data yet.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.name} title={`${r.name}: ${r.value}`}>
          <div className="flex justify-between gap-4 text-sm font-sans">
            <span className="text-luxury-text truncate">{r.name}</span>
            <span className="text-luxury-muted tabular-nums">{r.value}</span>
          </div>
          <div className="mt-1 h-1.5 bg-luxury-border/50">
            <div className="h-full bg-gold rounded-r-[4px]" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function DailyChart({ daily }: { daily: Summary["daily"] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (!daily.length) return <p className="text-sm text-luxury-muted font-sans">No data yet.</p>;
  const max = Math.max(1, ...daily.map((d) => d.views));
  const W = 600, H = 160, gap = 2;
  const bw = Math.max(2, W / daily.length - gap);
  const h = hover !== null ? daily[hover] : null;
  return (
    <div>
      <p className="text-sm text-luxury-muted font-sans h-5 mb-2 tabular-nums">
        {h ? `${h.day}: ${h.views} views, ${h.visitors} visitors` : `Peak ${max} views/day`}
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40 text-gold" role="img" aria-label="Daily page views" onMouseLeave={() => setHover(null)}>
        <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} className="stroke-luxury-border" strokeWidth="1" />
        {daily.map((d, i) => {
          const bh = Math.max(1, (d.views / max) * (H - 4));
          const x = i * (W / daily.length);
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)}>
              <rect x={x} y="0" width={W / daily.length} height={H} fill="transparent" />
              <rect x={x + gap / 2} y={H - bh} width={bw} height={bh} rx="2" fill="currentColor" opacity={hover === null || hover === i ? 1 : 0.5} />
            </g>
          );
        })}
      </svg>
      <div className="flex justify-between text-xs text-luxury-muted font-sans mt-1">
        <span>{daily[0].day}</span>
        <span>{daily[daily.length - 1].day}</span>
      </div>
    </div>
  );
}

export default function AnalyticsView() {
  const session = useAdminSession();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let live = true;
    setLoading(true);
    supabase.rpc("analytics_summary", { days }).then(({ data, error }) => {
      if (!live) return;
      setLoading(false);
      if (error) setError(error.message);
      else {
        setError("");
        setData(data as Summary);
      }
    });
    return () => {
      live = false;
    };
  }, [days]);

  return (
    <div className="max-w-6xl mx-auto px-6 pt-32 pb-20 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin" className="text-xs tracking-[0.15em] uppercase text-gold font-sans font-semibold hover:underline">
            Back to admin
          </Link>
          <h1 className="font-serif text-3xl text-luxury-text font-semibold mt-2">Analytics</h1>
        </div>
        <div className="flex gap-2" role="group" aria-label="Date range">
          {RANGES.map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 border text-xs tracking-[0.15em] uppercase font-sans font-semibold transition-colors ${
                days === d ? "border-gold bg-gold/10 text-gold" : "border-luxury-border text-luxury-muted hover:border-gold/50"
              }`}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-luxury-muted font-sans">Could not load analytics: {error}</p>}
      {loading && !data && <p className="text-sm text-luxury-muted font-sans">Loading...</p>}

      {data && (
        <div className={`flex flex-col gap-6 ${loading ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-2 gap-6">
            <div className={card}>
              <p className={label}>Total views</p>
              <p className="font-serif text-4xl text-luxury-text mt-2 tabular-nums">{data.views}</p>
            </div>
            <div className={card}>
              <p className={label}>Unique visitors</p>
              <p className="font-serif text-4xl text-luxury-text mt-2 tabular-nums">{data.visitors}</p>
            </div>
          </div>

          <section className={card}>
            <h2 className={`${label} mb-3`}>Views per day</h2>
            <DailyChart daily={data.daily} />
          </section>

          <div className="grid md:grid-cols-2 gap-6">
            <section className={card}>
              <h2 className={`${label} mb-4`}>Top pages</h2>
              <Bars rows={data.pages.map((p) => ({ name: p.path, value: p.views }))} />
            </section>
            <section className={card}>
              <h2 className={`${label} mb-4`}>Sections</h2>
              <Bars rows={data.sections.map((s) => ({ name: s.section, value: s.views }))} />
            </section>
            <section className={card}>
              <h2 className={`${label} mb-4`}>Locations</h2>
              <Bars rows={data.locations.map((l) => ({ name: place(l), value: l.views }))} />
            </section>
            <section className={card}>
              <h2 className={`${label} mb-4`}>Referrers</h2>
              <Bars rows={data.referrers.map((r) => ({ name: r.referrer, value: r.views }))} />
            </section>
            <section className={`${card} md:col-span-2`}>
              <h2 className={`${label} mb-4`}>Devices and browsers</h2>
              <Bars rows={data.devices.map((d) => ({ name: `${d.device} / ${d.browser}`, value: d.views }))} />
            </section>
          </div>

          <section className={`${card} overflow-x-auto`}>
            <h2 className={`${label} mb-4`}>Recent visits</h2>
            <table className="w-full text-sm font-sans text-left">
              <thead className="text-luxury-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Time</th>
                  <th className="py-2 pr-4 font-medium">Page</th>
                  <th className="py-2 pr-4 font-medium">Location</th>
                  <th className="py-2 font-medium">IP</th>
                </tr>
              </thead>
              <tbody className="text-luxury-text">
                {data.recent.map((r, i) => (
                  <tr key={i} className="border-t border-luxury-border">
                    <td className="py-2 pr-4 whitespace-nowrap tabular-nums">{new Date(r.ts).toLocaleString("en-GB")}</td>
                    <td className="py-2 pr-4">{r.path}</td>
                    <td className="py-2 pr-4">{place(r)}</td>
                    <td className="py-2 tabular-nums">{r.ip_anon || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.recent.length && <p className="text-sm text-luxury-muted font-sans mt-2">No visits yet.</p>}
          </section>
        </div>
      )}
      {session?.user.role === "owner" && <MapsUsage />}
    </div>
  );
}
