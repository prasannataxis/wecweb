"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useEvents } from "../events/EventProvider";
import Slideshow from "../fleet/Slideshow";
import { bucket, daysUntil, eventHref, EventDef, EventTab, formatWhen, isYearRound, parseDay, quoteHref, startOfToday } from "../events/events";

const TABS: { id: EventTab; label: string; hint: string }[] = [
  { id: "today", label: "Today", hint: "Events taking place today." },
  { id: "tomorrow", label: "Tomorrow", hint: "Events starting tomorrow." },
  { id: "week", label: "Next Week", hint: "Events starting in the next 7 days." },
  { id: "upcoming", label: "Upcoming", hint: "Events starting more than a week from now." },
  { id: "all", label: "All Time", hint: "Events and venues that run all year round, with no fixed dates." },
];

function EventCard({ ev, today, index }: { ev: EventDef; today: Date; index: number }) {
  const days = daysUntil(ev, today);
  const b = bucket(ev, today);
  const status = b === "today" ? "Happening now" : b === "tomorrow" ? "Tomorrow" : days !== null && days > 0 && days < 60 ? `In ${days} days` : null;
  const hasPhotos = ev.photos.length > 0;
  return (
    <div className={`luxury-card lift-glow border-run group grid min-w-0 ${hasPhotos ? "grid-cols-[38%_1fr]" : ""}`}>
      {hasPhotos && (
        <div className="relative border-r border-gold/25 min-h-[190px]">
          <div className="absolute inset-0"><Slideshow photos={ev.photos} alt={ev.name} seconds={9} fade={2.5} zoom={false} offset={index * 1500} className="h-full" /></div>
          <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-gold/40" />
        </div>
      )}
      <div className="p-4 flex flex-col min-w-0">
        <p className="text-[11px] tracking-[0.18em] uppercase text-gold font-sans font-medium mb-1">{ev.tag}</p>
        <h3 className="font-serif text-lg text-luxury-text font-semibold leading-tight break-words">{ev.name}</h3>
        <p className="text-xs tracking-[0.12em] uppercase text-luxury-muted font-sans mt-1">
          {formatWhen(ev)}{status && <span className="text-gold font-semibold"> · {status}</span>}
        </p>
        <p className="text-xs text-luxury-subtle font-sans mt-1 break-words">{[ev.venue, ev.location].filter(Boolean).join(", ")}</p>
        {ev.description && <p className="mt-2 text-sm text-luxury-muted font-sans font-light leading-relaxed line-clamp-5">{ev.description}</p>}
        <div className="mt-auto pt-3 flex gap-2">
          <Link href={eventHref(ev)} className="flex-1 text-center py-2 border border-gold/30 text-gold text-[11px] tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 hover:border-gold/60 transition-colors">
            More Info
          </Link>
          <Link href={quoteHref(ev, today)} className="shine-btn neon-pulse flex-1 text-center py-2 bg-gold-gradient text-on-accent text-[11px] tracking-[0.15em] uppercase font-sans font-bold">
            Get Quote
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LondonEvents() {
  const { events, loaded } = useEvents();
  const [today, setToday] = useState<Date | null>(null);
  const [tab, setTab] = useState<EventTab>("all");
  const picked = useRef(false);

  useEffect(() => setToday(startOfToday()), []);

  const shown = useMemo(
    () => events.filter((e) => e.selected).sort((a, b) => (parseDay(a.start)?.getTime() ?? Infinity) - (parseDay(b.start)?.getTime() ?? Infinity)),
    [events],
  );
  const forTab = (id: EventTab) => (!today ? [] : id === "all" ? shown.filter(isYearRound) : shown.filter((e) => bucket(e, today) === id));
  // A tab with nothing in it is hidden (All Time always stays)
  const visibleTabs = today ? TABS.filter((t) => t.id === "all" || forTab(t.id).length > 0) : TABS.filter((t) => t.id === "all");
  const active = visibleTabs.some((t) => t.id === tab) ? tab : "all";

  // Open on the first tab that has something in it, unless the visitor has already chosen
  useEffect(() => {
    if (!today || !loaded || picked.current) return;
    setTab(visibleTabs[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, loaded]);

  const choose = (id: EventTab) => { picked.current = true; setTab(id); };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = visibleTabs.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    choose(visibleTabs[next].id);
    document.getElementById(`events-tab-${visibleTabs[next].id}`)?.focus();
  };

  const list = forTab(active);
  const current = TABS.find((t) => t.id === active)!;

  return (
    <section id="events" className="bg-luxury-dark pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <div className="gold-divider mb-6" />
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-4">Event Transfers</p>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">Events</h2>
          <p className="mt-4 text-luxury-muted text-base font-sans font-light max-w-lg mx-auto leading-relaxed tracking-wide">
            Request a quote for a dedicated chauffeur at the UK&apos;s finest events. We handle the traffic — you enjoy the occasion.
          </p>
        </div>

        {/* Folder tabs: Services group-bar look; the open tab joins the panel below */}
        <div className="relative z-10 -mb-px flex md:flex-wrap gap-1.5 overflow-x-auto md:overflow-visible [scrollbar-width:none] -mx-4 px-4 sm:mx-0 sm:px-0 pt-3" role="tablist" aria-label="Events by date">
          {visibleTabs.map((t, i) => {
            const on = t.id === active;
            const count = today ? forTab(t.id).length : null;
            return (
              <button
                key={t.id}
                id={`events-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="events-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => choose(t.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`luxury-card lift-glow flex-shrink-0 px-5 sm:px-7 py-3 text-xs sm:text-[13px] tracking-[0.18em] uppercase font-sans font-semibold whitespace-nowrap ${on ? "tab-open text-gold py-3.5" : "border-run text-luxury-muted hover:text-gold"}`}
              >
                {t.label}
                {count !== null && <span className="ml-2 font-normal tracking-normal text-gold/80">{count}</span>}
              </button>
            );
          })}
        </div>

        <div id="events-panel" role="tabpanel" aria-labelledby={`events-tab-${active}`} className="luxury-card p-5 sm:p-8">
          <p className="text-sm text-luxury-muted font-sans mb-6 text-center">
            {current.hint} Dates are confirmed with your quote.
          </p>
          {today && list.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-serif text-2xl text-luxury-text">No events yet</p>
              <p className="mt-2 text-luxury-muted font-sans">
                <Link href="/quote?service=special-events" className="text-gold underline underline-offset-2">Request a quote</Link> for any event you&apos;re planning to attend.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {list.map((ev, n) => <EventCard key={ev.slug} ev={ev} today={today!} index={n} />)}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
