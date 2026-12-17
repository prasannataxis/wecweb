"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useTours } from "../tours/TourProvider";
import { VehiclePhoto } from "../fleet/VehicleProvider";
import { TOUR_INCLUDED_OPTIONS } from "../tours/tours";
import { savePhoto, queueDelete } from "../fleet/photoStore";
import SaveBar from "./SaveBar";
import { useUnsavedGuard } from "./unsaved";

const field = "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60";
const label = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";

export default function TourEditor({ slug }: { slug: string }) {
  const { get, update, reset, loaded, dirty, save, discard, groups } = useTours();
  useUnsavedGuard(dirty, discard);
  const t = get(slug);
  const fileRef = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<number | null>(null); // photo index being replaced, or -1 for add
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [newItem, setNewItem] = useState("");
  if (!t || !loaded) return null;

  const setPhoto = (i: number, patch: Partial<(typeof t.photos)[number]>) =>
    update(slug, { photos: t.photos.map((p, n) => (n === i ? { ...p, ...patch } : p)) });

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || target === null) return;
    setBusy(true);
    setError("");
    try {
      const src = await savePhoto(file);
      if (target === -1) {
        update(slug, { photos: [...t.photos, { src, caption: "Describe this photo." }] });
      } else {
        queueDelete("tours", t.photos[target].src);
        setPhoto(target, { src });
      }
    } catch {
      setError("That image couldn't be read. Try a JPG or PNG.");
    }
    setBusy(false);
  };

  const pick = (i: number) => { setTarget(i); fileRef.current?.click(); };

  const toggle = (a: string) =>
    update(slug, { included: t.included.includes(a) ? t.included.filter((x) => x !== a) : [...t.included, a] });

  const custom = t.included.filter((a) => !TOUR_INCLUDED_OPTIONS.includes(a));

  return (
    <div className="bg-luxury-dark min-h-screen pt-32 sm:pt-36 pb-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-8">
        <div>
          <Link href="/admin" className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold hover:underline">← Back to admin</Link>
          <h1 className="font-serif text-4xl text-luxury-text font-bold mt-3">{t.name}</h1>
          <p className="text-sm text-luxury-muted font-sans mt-2">
            Edit, then press Save in a box to keep your changes (saved in this browser only).{" "}
            <Link href={`/tours/${slug}`} className="text-gold hover:underline">View public page</Link>
          </p>
        </div>

        <section className="relative border-run luxury-card p-6 sm:p-8 grid gap-6">
          <div className="grid sm:grid-cols-3 gap-5">
            <label className="flex flex-col gap-2"><span className={label}>Group</span>
              <select className={field} value={t.group} onChange={(e) => update(slug, { group: e.target.value })}>
                <option value="">No group</option>
                {groups.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <span className="text-xs text-luxury-muted font-sans">Add new groups in the Tour Data list.</span></label>
            <label className="flex flex-col gap-2"><span className={label}>Duration</span>
              <input className={field} value={t.duration} placeholder="e.g. Full day, 3 days" onChange={(e) => update(slug, { duration: e.target.value })} /></label>
            <label className="flex flex-col gap-2"><span className={label}>Starting price £ (0 hides it)</span>
              <input type="number" min={0} className={field} value={t.price} onChange={(e) => update(slug, { price: Math.max(0, Number(e.target.value) || 0) })} /></label>
          </div>

          <div>
            <h2 className={`${label} mb-3`}>What&apos;s included</h2>
            <div className="flex flex-wrap gap-2">
              {[...TOUR_INCLUDED_OPTIONS, ...custom].map((a) => {
                const on = t.included.includes(a);
                return (
                  <button key={a} type="button" aria-pressed={on} onClick={() => toggle(a)}
                    className={`px-3 py-1.5 border text-xs tracking-[0.12em] uppercase font-sans transition-colors ${on ? "border-gold bg-gold/15 text-gold font-semibold" : "border-luxury-border text-luxury-muted hover:border-gold/50"}`}>
                    {on ? "✓ " : ""}{a}
                  </button>
                );
              })}
            </div>
            <form className="flex gap-2 mt-3 max-w-md" onSubmit={(e) => { e.preventDefault(); const a = newItem.trim(); if (a && !t.included.includes(a)) update(slug, { included: [...t.included, a] }); setNewItem(""); }}>
              <input className={field} placeholder="Add your own item…" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
              <button className="px-4 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-semibold hover:bg-gold/10">Add</button>
            </form>
          </div>

          <label className="flex flex-col gap-2"><span className={label}>Overall description</span>
            <textarea rows={4} className={field} value={t.description} onChange={(e) => update(slug, { description: e.target.value })} /></label>
        <SaveBar dirty={dirty} onSave={save} />
        </section>

        <section className="relative border-run luxury-card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h2 className="font-serif text-2xl text-luxury-text font-semibold">Photos &amp; descriptions</h2>
            <div className="flex items-center gap-2"><SaveBar inline dirty={dirty} onSave={save} /><button type="button" disabled={busy} onClick={() => pick(-1)} className="px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-semibold hover:bg-gold/10 disabled:opacity-50">+ Add photo</button></div>
          </div>
          <p className="text-sm text-luxury-muted font-sans mb-6">Hover a photo and click Replace to upload your own. The text beside each photo is shown next to it on the public page.</p>
          {error && <p role="alert" className="text-sm text-red-400 font-sans mb-4">{error}</p>}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <div className="flex flex-col gap-6">
            {t.photos.map((p, i) => (
              <div key={p.src} className="grid md:grid-cols-2 gap-4 items-start">
                <div className="relative group aspect-[4/3] overflow-hidden bg-luxury-black">
                  <VehiclePhoto src={p.src} alt={p.caption} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <button type="button" disabled={busy} onClick={() => pick(i)} className="px-4 py-2 bg-gold-gradient text-on-accent text-xs tracking-[0.15em] uppercase font-bold">{busy && target === i ? "Uploading…" : "Replace"}</button>
                    <button type="button" onClick={() => { queueDelete("tours", p.src); update(slug, { photos: t.photos.filter((_, n) => n !== i) }); }} className="px-4 py-2 border border-white/70 text-white text-xs tracking-[0.15em] uppercase font-semibold">Remove</button>
                  </div>
                </div>
                <textarea rows={6} className={field} value={p.caption} onChange={(e) => setPhoto(i, { caption: e.target.value })} aria-label={`Description for photo ${i + 1}`} />
              </div>
            ))}
            {t.photos.length === 0 && <p className="text-luxury-muted font-sans">No photos yet.</p>}
          </div>
                </section>

        <button type="button" onClick={() => { if (confirm(`Reset ${t.name} to its defaults?`)) reset(slug); }}
          className="py-4 border border-gold/50 text-gold text-sm tracking-[0.25em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors">
          Reset this tour to defaults
        </button>
      </div>
    </div>
  );
}
