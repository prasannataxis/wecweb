"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useBusiness } from "../theme/SettingsProvider";
import { useVehicles } from "../fleet/VehicleProvider";
import { useServices } from "../services/ServiceProvider";
import { useTours } from "../tours/TourProvider";
import LicenceNote from "../components/LicenceNote";
import CommsConsent, { BLANK_CONSENT, consentError, consentText } from "../components/CommsConsent";
import AddressInput from "./AddressInput";

const fieldClass =
  "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60 transition-colors";
const labelClass = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";

const blank = {
  service: "", tour: "", vehicle: "", event: "",
  pickup: "", destination: "", date: "", time: "",
  passengers: "1", luggage: "0", returnTrip: false, returnDate: "", returnTime: "", flight: "",
  name: "", email: "", phone: "", notes: "",
};

export default function QuoteForm() {
  const b = useBusiness();
  const params = useSearchParams();
  const { vehicles, loaded: vLoaded } = useVehicles();
  const { services } = useServices();
  const { tours } = useTours();
  const [form, setForm] = useState(blank);
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(BLANK_CONSENT);
  const [consentMsg, setConsentMsg] = useState<string | null>(null);

  // Pre-fill from the button that brought the visitor here (?vehicle=, ?service=, ?tour=, ?event=, ?pickup=, ?destination=)
  const query = params.toString();
  useEffect(() => {
    const q = new URLSearchParams(query);
    const tourSlug = q.get("tour") ?? "";
    const tour = tours.find((t) => t.slug === tourSlug);
    setForm((f) => ({
      ...f,
      vehicle: q.get("vehicle") ?? f.vehicle,
      service: q.get("service") ?? f.service,
      tour: tourSlug || f.tour,
      event: q.get("event") ?? f.event,
      pickup: q.get("pickup") ?? f.pickup,
      destination: q.get("destination") ?? (tour ? tour.name : f.destination),
      date: q.get("date") ?? f.date,
      passengers: q.get("passengers") ?? f.passengers,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, vLoaded]);

  const set = <K extends keyof typeof blank>(k: K, v: (typeof blank)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const text = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    set(k, e.target.value as never);

  const shownVehicles = vehicles.filter((v) => v.selected || v.slug === form.vehicle);
  const shownServices = services.filter((s) => s.selected || s.slug === form.service);
  const shownTours = tours.filter((t) => t.selected || t.slug === form.tour);

  // No backend yet (Phase 2): hand the request to the visitor's mail app.
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = consentError(consent);
    setConsentMsg(err);
    if (err) return;
    const name = (list: { slug: string; name: string }[], slug: string) => list.find((x) => x.slug === slug)?.name;
    const lines = [
      ["Name", form.name], ["Email", form.email], ["Phone", form.phone], ["", consentText(consent)], ["", ""],
      ["Service", name(services, form.service)], ["Tour", name(tours, form.tour)], ["Event", form.event],
      ["Vehicle", name(vehicles, form.vehicle) ?? "No preference"],
      ["Pick-up", form.pickup], ["Destination", form.destination],
      ["Date", form.date], ["Time", form.time],
      ["Passengers", form.passengers], ["Luggage", form.luggage],
      ["Flight / train", form.flight],
      ["Return journey", form.returnTrip ? `${form.returnDate} ${form.returnTime}`.trim() || "Yes" : ""],
      ["", ""], ["Notes", form.notes],
    ];
    const body = lines.filter(([k, v]) => k === "" || v).map(([k, v]) => (k ? `${k}: ${v}` : v)).join("\n");
    window.location.href = `mailto:${b.email}?subject=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const field = (label: string, children: React.ReactNode, className = "") => (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );

  return (
    <section className="bg-luxury-dark pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10 sm:mb-14">
          <div className="gold-divider mb-6" />
          <p className="text-xs tracking-[0.4em] uppercase text-gold font-sans font-medium mb-4">Request a Quote</p>
          <h1 className="font-serif text-4xl md:text-5xl text-luxury-text font-bold">Get Quote</h1>
          <p className="mt-4 text-luxury-muted text-base font-sans font-light max-w-xl mx-auto leading-relaxed">
            Tell us about your journey and we&apos;ll send a fixed quote, usually within the hour.
          </p>
        </div>

        <form onSubmit={submit} className="border-run luxury-card p-6 sm:p-10 flex flex-col gap-8">
          <fieldset className="grid gap-4">
            <legend className="font-serif text-2xl text-luxury-text font-semibold mb-2">Your journey</legend>
            <div className="grid sm:grid-cols-2 gap-4">
              {field("Service", (
                <select value={form.service} onChange={text("service")} className={fieldClass}>
                  <option value="">Not sure / other</option>
                  {shownServices.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                </select>
              ))}
              {field("Vehicle", (
                <select value={form.vehicle} onChange={text("vehicle")} className={fieldClass}>
                  <option value="">No preference</option>
                  {shownVehicles.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
                </select>
              ))}
            </div>
            {(form.tour || form.event) && (
              <div className="grid sm:grid-cols-2 gap-4">
                {form.tour && field("Tour", (
                  <select value={form.tour} onChange={text("tour")} className={fieldClass}>
                    <option value="">None</option>
                    {shownTours.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                  </select>
                ))}
                {form.event && field("Event", <input value={form.event} onChange={text("event")} className={fieldClass} />)}
              </div>
            )}
            {field("Pick-up address", <AddressInput required value={form.pickup} onChange={(v) => set("pickup", v)} placeholder="Start typing an address, hotel or airport" />)}
            {field("Destination", <AddressInput required value={form.destination} onChange={(v) => set("destination", v)} placeholder="Start typing an address, hotel or airport" />)}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {field("Date", <input type="date" required value={form.date} onChange={text("date")} className={fieldClass} />, "col-span-1")}
              {field("Time", <input type="time" required value={form.time} onChange={text("time")} className={fieldClass} />, "col-span-1")}
              {field("Passengers", <input type="number" min={1} max={60} value={form.passengers} onChange={text("passengers")} className={fieldClass} />)}
              {field("Luggage", <input type="number" min={0} max={60} value={form.luggage} onChange={text("luggage")} className={fieldClass} />)}
            </div>
            {field("Flight or train number (optional)", <input value={form.flight} onChange={text("flight")} className={fieldClass} placeholder="e.g. BA117" />)}
            <label className="flex items-center gap-3 text-sm text-luxury-text font-sans cursor-pointer">
              <input type="checkbox" checked={form.returnTrip} onChange={(e) => set("returnTrip", e.target.checked)} className="w-5 h-5 accent-[rgb(var(--accent))]" />
              I also need a return journey
            </label>
            {form.returnTrip && (
              <div className="grid grid-cols-2 gap-4">
                {field("Return date", <input type="date" value={form.returnDate} onChange={text("returnDate")} className={fieldClass} />)}
                {field("Return time", <input type="time" value={form.returnTime} onChange={text("returnTime")} className={fieldClass} />)}
              </div>
            )}
          </fieldset>

          <fieldset className="grid gap-4">
            <legend className="font-serif text-2xl text-luxury-text font-semibold mb-2">Your details</legend>
            <div className="grid sm:grid-cols-2 gap-4">
              {field("Name", <input required value={form.name} onChange={text("name")} className={fieldClass} autoComplete="name" />)}
              {field("Phone", <input type="tel" required value={form.phone} onChange={text("phone")} className={fieldClass} autoComplete="tel" />)}
            </div>
            {field("Email", <input type="email" required value={form.email} onChange={text("email")} className={fieldClass} autoComplete="email" />)}
            {field("Anything else we should know?", <textarea rows={4} value={form.notes} onChange={text("notes")} className={`${fieldClass} resize-y`} placeholder="Child seats, extra stops, special requests…" />)}
            <CommsConsent value={consent} onChange={(c) => { setConsent(c); setConsentMsg(null); }} error={consentMsg} />
          </fieldset>

          <button type="submit" className="shine-btn neon-pulse py-4 bg-gold-gradient text-on-accent text-sm tracking-[0.25em] uppercase font-sans font-bold">
            Get Quote
          </button>
          {sent && (
            <p role="status" className="text-sm text-luxury-muted font-sans text-center">
              Your email app should now open with the request filled in — press send there. Prefer to talk? Call {b.phone}.
            </p>
          )}
          <LicenceNote className="text-center" />
        </form>
      </div>
    </section>
  );
}
