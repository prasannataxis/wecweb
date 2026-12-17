"use client";
import Link from "next/link";
import Slideshow from "../fleet/Slideshow";
import { VehiclePhoto } from "../fleet/VehicleProvider";
import { useEvents } from "./EventProvider";
import { formatWhen, quoteHref, startOfToday } from "./events";

export default function EventDetail({ slug }: { slug: string }) {
  const { get, loaded } = useEvents();
  const e = get(slug);
  if (!e) {
    return loaded ? (
      <div className="bg-luxury-black pt-40 pb-20 text-center px-4">
        <h1 className="font-serif text-4xl text-luxury-text font-bold">Event not found</h1>
        <Link href="/events" className="inline-block mt-6 text-xs tracking-[0.25em] uppercase text-gold font-sans font-semibold hover:underline">← Back to events</Link>
      </div>
    ) : null;
  }
  const photos = e.photos;

  const specs = [
    { label: "When", value: formatWhen(e) },
    e.venue ? { label: "Venue", value: e.venue } : null,
    e.location ? { label: "Location", value: e.location } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className={`bg-luxury-black pt-[68px] sm:pt-[80px] pb-20 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}>
      {photos.length > 0 && <Slideshow photos={photos} alt={e.name} seconds={6} fade={2} className="h-[30vh] min-h-[220px]" />}

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className={`text-center ${photos.length > 0 ? "mt-10" : "pt-16"}`}>
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-3">{e.tag}</p>
          <h1 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">{e.name}</h1>
          <Link
            href={quoteHref(e, startOfToday())}
            className="shine-btn neon-pulse inline-block mt-8 px-12 py-4 bg-gold-gradient text-on-accent text-sm tracking-[0.25em] uppercase font-sans font-bold"
          >
            Get Quote
          </Link>
        </div>

        <div className="luxury-card border-run mt-12 p-6 sm:p-8">
          <div className={`grid gap-6 text-center ${specs.length > 2 ? "sm:grid-cols-3" : specs.length === 2 ? "sm:grid-cols-2" : ""}`}>
            {specs.map((s) => (
              <div key={s.label}>
                <div className="font-serif text-2xl sm:text-3xl gold-text font-bold">{s.value}</div>
                <div className="text-xs tracking-[0.2em] uppercase text-luxury-muted font-sans mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {e.description && (
          <p className="mt-12 text-center text-luxury-muted text-lg font-sans font-light leading-relaxed max-w-3xl mx-auto whitespace-pre-line">{e.description}</p>
        )}
        <p className="mt-4 text-center text-xs text-luxury-subtle font-sans">Dates are confirmed with your quote.</p>

        <div className="mt-16 flex flex-col gap-14">
          {photos.map((p, i) => (
            <div key={p.src} className={`grid md:grid-cols-2 gap-6 md:gap-10 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <VehiclePhoto src={p.src} alt={`${e.name}: ${p.caption}`} className="w-full aspect-[4/3] object-cover" />
              <p className="text-luxury-muted text-base font-sans leading-relaxed whitespace-pre-line">{p.caption}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <Link href="/events" className="text-xs tracking-[0.25em] uppercase text-gold font-sans font-semibold hover:underline">← Back to events</Link>
        </div>
      </div>
    </div>
  );
}
