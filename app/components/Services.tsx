"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Slideshow from "../fleet/Slideshow";
import { VehiclePhoto } from "../fleet/VehicleProvider";
import { groupSlug, useServices } from "../services/ServiceProvider";
import type { ServiceDef } from "../services/services";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function ServiceCard({ s, index, style }: { s: ServiceDef; index: number; style?: React.CSSProperties }) {
  return (
    <Link href={`/services/${s.slug}`} style={style} className="luxury-card lift-glow border-run group flex flex-col">
      <div className="relative border-b border-gold/25">
        <Slideshow photos={s.photos} alt={s.name} seconds={9} fade={2.5} zoom={false} offset={index * 1500} className="h-36" />
        <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-gold/40" />
        <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-gold/40" />
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-serif text-lg text-luxury-text font-semibold leading-tight">{s.name}</h3>
        <p className="mt-2 text-sm text-luxury-muted font-sans font-light leading-relaxed line-clamp-3">{s.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {s.included.slice(0, 3).map((a) => (
            <span key={a} className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border border-luxury-border text-luxury-subtle font-sans">{a}</span>
          ))}
          {s.included.length > 3 && <span className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 text-gold font-sans">+{s.included.length - 3}</span>}
        </div>
        {s.price > 0 && (
          <p className="mt-auto pt-3 font-serif text-lg gold-text font-semibold">
            <span className="text-xs text-luxury-muted font-sans font-normal mr-1">From</span>£{s.price}
          </p>
        )}
      </div>
    </Link>
  );
}

function MoreCard({ open, onClick, hiddenCount, style }: { open: boolean; onClick: () => void; hiddenCount: number; style?: React.CSSProperties }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className="luxury-card border-run lift-glow flex flex-col items-center justify-center p-10 text-center gap-4 min-h-[280px] group"
    >
      <div className="w-12 h-12 border border-gold/20 group-hover:border-gold/50 flex items-center justify-center transition-colors duration-300">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-5 h-5 text-gold/50 group-hover:text-gold transition-colors duration-300">
          {!open && <line x1="12" y1="5" x2="12" y2="19" />}
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </div>
      <div>
        <p className="font-serif text-lg text-luxury-muted font-medium">{open ? "Fewer Services" : "More Services"}</p>
        <p className="text-xs text-luxury-subtle font-sans mt-1 tracking-wide">{open ? "Show only our most popular" : `${hiddenCount} more in this group`}</p>
      </div>
    </button>
  );
}

export default function Services() {
  const { services, groups, loaded } = useServices();
  // undefined = nothing chosen yet (first group open); null = the visitor closed everything
  const [open, setOpen] = useState<string | null | undefined>(undefined);
  const [opens, setOpens] = useState(0); // bumps on every open so the cards animate in each time
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});

  // With no groups at all, everything is shown together. Otherwise: only groups with at least one
  // ticked service, then any ungrouped services last.
  const flat = groups.length === 0;
  const allSelected = services.filter((s) => s.selected);
  const sections = useMemo(() => {
    if (flat) return [];
    const named = groups
      .map((name) => ({ name, slug: groupSlug(name), items: services.filter((s) => s.selected && s.group === name) }))
      .filter((g) => g.items.length > 0);
    const loose = services.filter((s) => s.selected && s.group === "");
    return loose.length ? [...named, { name: "Other services", slug: "other-services", items: loose }] : named;
  }, [flat, groups, services]);

  const current = open === undefined ? sections[0]?.slug ?? null : open;

  const toggle = (slug: string) => {
    if (current === slug) {
      setOpen(null);
      return;
    }
    setOpen(slug);
    // keep the group that is closing rendered so it can fold away smoothly
    setSeen((s) => ({ ...s, [slug]: true, ...(current ? { [current]: true } : {}) }));
    setOpens((n) => n + 1);
    // once the other groups have folded away, bring this one's header to the top
    setTimeout(() => document.getElementById(`group-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 450);
  };

  return (
    <section id="services" className="bg-luxury-dark pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">

        {/* Section header */}
        <div className="text-center mb-14">
          <div className="gold-divider mb-6" />
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-4">What We Offer</p>
          <h2 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">Our Services</h2>
          <p className="mt-4 text-luxury-muted text-base font-sans font-light max-w-md mx-auto leading-relaxed tracking-wide">
            Every journey is tailored to your requirements — professionally driven, impeccably presented.
          </p>
        </div>

        {/* No groups: every service together */}
        {flat && (
          <div className={`stagger-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}>
            {allSelected.map((s, n) => (
              <ServiceCard key={s.slug} s={s} index={n} style={{ ["--i" as string]: n }} />
            ))}
          </div>
        )}

        {/* Accordion: one group open at a time */}
        <div className={`flex flex-col gap-4 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}>
          {sections.map((sec, gi) => {
            const isOpen = current === sec.slug;
            const popular = sec.items.filter((s) => s.favourite);
            const base = popular.length ? popular : sec.items;
            const expanded = showAll[sec.slug];
            const shown = expanded ? sec.items : base;
            const hasMore = sec.items.length > base.length;
            const panelId = `panel-${sec.slug}`;
            return (
              <div key={sec.slug} id={`group-${sec.slug}`} className={`luxury-card scroll-mt-[96px] transition-shadow duration-500 ${isOpen ? "shadow-[0_0_40px_rgb(var(--accent)/0.12)]" : ""}`}>
                <button
                  type="button"
                  onClick={() => toggle(sec.slug)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center gap-4 sm:gap-6 px-5 sm:px-8 py-5 sm:py-6 text-left group"
                >
                  <span className="font-serif text-2xl sm:text-3xl gold-text font-semibold w-10 sm:w-14 flex-shrink-0">{ROMAN[gi] ?? gi + 1}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-serif text-2xl sm:text-3xl text-luxury-text font-bold leading-tight truncate">{sec.name}</span>
                    <span className="block text-xs tracking-[0.2em] uppercase text-luxury-muted font-sans mt-1">
                      {sec.items.length} {sec.items.length === 1 ? "service" : "services"}
                    </span>
                  </span>

                  {/* a glimpse of what's inside while the group is closed */}
                  <span className={`hidden md:flex items-center -space-x-3 transition-opacity duration-300 ${isOpen ? "opacity-0" : "opacity-100"}`} aria-hidden>
                    {sec.items.slice(0, 3).map((s) => s.photos[0] && (
                      <VehiclePhoto key={s.slug} src={s.photos[0].src} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-luxury-card" />
                    ))}
                  </span>

                  <span className={`w-11 h-11 border flex items-center justify-center flex-shrink-0 transition-colors duration-300 ${isOpen ? "border-gold" : "border-gold/25 group-hover:border-gold/60"}`} aria-hidden>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-5 h-5 text-gold">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <line x1="12" y1="5" x2="12" y2="19" className={`origin-center transition-transform duration-500 ${isOpen ? "scale-y-0" : "scale-y-100"}`} />
                    </svg>
                  </span>
                </button>

                {/* Panel: grid-rows trick animates height from 0 to content */}
                <div
                  id={panelId}
                  role="region"
                  aria-label={sec.name}
                  className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  style={{ visibility: isOpen ? "visible" : "hidden", transitionProperty: "grid-template-rows, visibility", transitionDelay: isOpen ? "0s" : "0s, .5s" }}
                >
                  <div className="overflow-hidden">
                    {seen[sec.slug] || (isOpen && current === sec.slug) ? (
                      <div className="px-4 sm:px-8 pb-8 pt-2">
                        <div className="h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent mb-6" />
                        <div
                          key={`${sec.slug}-${opens}`}
                          className="stagger-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                        >
                          {shown.map((s, n) => (
                            <ServiceCard key={s.slug} s={s} index={gi * 4 + n} style={{ ["--i" as string]: n }} />
                          ))}
                          {hasMore && (
                            <MoreCard
                              open={!!expanded}
                              hiddenCount={sec.items.length - base.length}
                              onClick={() => setShowAll((a) => ({ ...a, [sec.slug]: !a[sec.slug] }))}
                              style={{ ["--i" as string]: shown.length }}
                            />
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
