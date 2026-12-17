"use client";
import { useState } from "react";
import Link from "next/link";
import { useEvents } from "../events/EventProvider";
import { bucket, startOfToday } from "../events/events";

const input = "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text font-sans px-2 py-1.5 outline-none focus:border-gold/60";
const check = "w-5 h-5 accent-[rgb(var(--accent))] cursor-pointer";
const BUCKET_LABEL = { today: "Today", tomorrow: "Tomorrow", week: "Next Week", upcoming: "Upcoming" } as const;

export default function EventList() {
  const { events, update, add, remove } = useEvents();
  const today = startOfToday();
  const shown = events.filter((e) => e.selected).length;
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Enter the event name.");
    if (start && end && end < start) return setError("The end date can't be before the start date.");
    setError("");
    add(name, start, end || start);
    setName(""); setStart(""); setEnd("");
  };

  return (
    <div>
      <form onSubmit={submit} className="mb-8 p-4 border border-luxury-border grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_160px_160px_auto] items-end">
        <label className="flex flex-col gap-1 min-w-0 sm:col-span-2 lg:col-span-1"><span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">New event name</span>
          <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Chelsea Football Club home match" /></label>
        <label className="flex flex-col gap-1"><span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">Start</span>
          <input type="date" className={input} value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label className="flex flex-col gap-1"><span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">End</span>
          <input type="date" className={input} value={end} min={start} onChange={(e) => setEnd(e.target.value)} /></label>
        <button className="px-5 py-2 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10">+ Add event</button>
        {error && <p role="alert" className="col-span-full text-sm text-red-400 font-sans">{error}</p>}
        <p className="col-span-full text-xs text-luxury-muted font-sans">Add the venue, description and photos afterwards with Details, then press Save.</p>
      </form>

      <p className="text-sm text-luxury-muted font-sans mb-4">{shown} of {events.length} events shown on the Events page.</p>
      <ul className="flex flex-col gap-3">
        {events.map((ev) => {
          const b = bucket(ev, today);
          return (
            <li key={ev.slug} className={`p-3 sm:p-4 border border-luxury-border transition-colors min-w-0 ${ev.selected ? "" : "opacity-60"}`}>
              {/* Row 1: show tick + name */}
              <div className="flex items-start gap-3 min-w-0">
                <input type="checkbox" className={`${check} mt-0.5 flex-shrink-0`} checked={ev.selected} onChange={(e) => update(ev.slug, { selected: e.target.checked })} aria-label={`Show ${ev.name}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-base text-luxury-text font-sans font-semibold break-words">{ev.name}</span>
                  <span className="block text-xs text-luxury-muted font-sans break-words">{ev.tag}{ev.custom ? " · added by you" : ""}</span>
                </span>
              </div>
              {/* Row 2: dates, tab and actions */}
              <div className="mt-3 pl-8 flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 w-full sm:w-40">
                  <span className="text-[11px] tracking-[0.15em] uppercase text-gold font-sans font-semibold">Start</span>
                  <input type="date" className={input} value={ev.start} onChange={(e) => update(ev.slug, { start: e.target.value, ...(ev.end && e.target.value > ev.end ? { end: e.target.value } : {}) })} />
                </label>
                <label className="flex flex-col gap-1 w-full sm:w-40">
                  <span className="text-[11px] tracking-[0.15em] uppercase text-gold font-sans font-semibold">End</span>
                  <input type="date" className={input} value={ev.end} min={ev.start} onChange={(e) => update(ev.slug, { end: e.target.value })} />
                </label>
                <span className="flex flex-col gap-1 min-w-0">
                  <span className="text-[11px] tracking-[0.15em] uppercase text-gold font-sans font-semibold">Shown under</span>
                  <span className="text-sm text-luxury-muted font-sans py-1.5">{b ? BUCKET_LABEL[b] : ev.start ? "Not shown (event has passed)" : "All Time (year-round)"}</span>
                </span>
                <span className="flex gap-2 ml-auto">
                  <Link href={`/admin/events/edit?e=${ev.slug}`} className="text-center px-4 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors">Details</Link>
                  {ev.custom && (
                    <button type="button" onClick={() => { if (confirm(`Remove "${ev.name}"?`)) remove(ev.slug); }} aria-label={`Remove ${ev.name}`} title="Remove" className="px-2.5 border border-luxury-border text-luxury-muted hover:text-red-400 hover:border-red-400/60">✕</button>
                  )}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-luxury-muted font-sans mt-3">
        Events are sorted into the Today, Tomorrow, Next Week and Upcoming tabs automatically from their dates. Leave both dates blank for an event or venue that runs all year; those appear under All Time.
        An event whose end date has passed is no longer shown. A tab with no events is hidden on the public page.
      </p>
    </div>
  );
}
