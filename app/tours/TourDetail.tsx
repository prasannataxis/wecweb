"use client";
import Link from "next/link";
import Slideshow from "../fleet/Slideshow";
import { VehiclePhoto } from "../fleet/VehicleProvider";
import { useTours } from "./TourProvider";

export default function TourDetail({ slug }: { slug: string }) {
  const { get, loaded } = useTours();
  const t = get(slug);
  if (!t) return null;

  const specs = [
    t.duration ? { label: "Duration", value: t.duration } : null,
    t.price > 0 ? { label: "Starting from", value: `£${t.price}` } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className={`bg-luxury-black pt-[68px] sm:pt-[80px] pb-20 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}>
      {/* Top 30%: photo slideshow */}
      <Slideshow photos={t.photos} alt={t.name} seconds={6} fade={2} className="h-[30vh] min-h-[220px]" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mt-10">
          {t.group && <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-3">{t.group}</p>}
          <h1 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">{t.name}</h1>
          <Link
            href={`/quote?tour=${t.slug}`}
            className="shine-btn neon-pulse inline-block mt-8 px-12 py-4 bg-gold-gradient text-on-accent text-sm tracking-[0.25em] uppercase font-sans font-bold"
          >
            Get Quote
          </Link>
        </div>

        {/* Duration, price and inclusions */}
        <div className="luxury-card border-run mt-12 p-6 sm:p-8">
          {specs.length > 0 && (
            <div className={`grid gap-4 text-center ${specs.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {specs.map((s) => (
                <div key={s.label}>
                  <div className="font-serif text-3xl gold-text font-bold">{s.value}</div>
                  <div className="text-xs tracking-[0.2em] uppercase text-luxury-muted font-sans mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          )}
          {t.included.length > 0 && (
            <div className={specs.length > 0 ? "mt-8 pt-6 border-t border-luxury-border" : ""}>
              <h2 className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold mb-3 text-center">What&apos;s included</h2>
              <div className="flex flex-wrap justify-center gap-2">
                {t.included.map((a) => (
                  <span key={a} className="text-xs tracking-[0.12em] uppercase px-3 py-1.5 border border-luxury-border text-luxury-text font-sans">{a}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <p className="mt-12 text-center text-luxury-muted text-lg font-sans font-light leading-relaxed max-w-3xl mx-auto whitespace-pre-line">
          {t.description}
        </p>

        {/* Photo + matching description, alternating sides */}
        <div className="mt-16 flex flex-col gap-14">
          {t.photos.map((p, i) => (
            <div key={p.src} className={`grid md:grid-cols-2 gap-6 md:gap-10 items-center ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <VehiclePhoto src={p.src} alt={`${t.name}: ${p.caption}`} className="w-full aspect-[4/3] object-cover" />
              <p className="text-luxury-muted text-base font-sans leading-relaxed whitespace-pre-line">{p.caption}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <Link href="/tours" className="text-xs tracking-[0.25em] uppercase text-gold font-sans font-semibold hover:underline">
            ← Back to our tours
          </Link>
        </div>
      </div>
    </div>
  );
}
