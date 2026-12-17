"use client";

export type Preferred = "email" | "whatsapp" | "phone";
export type Consent = { email: boolean; whatsapp: boolean; preferred: Preferred };
export const BLANK_CONSENT: Consent = { email: false, whatsapp: false, preferred: "email" };

/** Returns a message if the choices don't work together, otherwise null. */
export function consentError(c: Consent): string | null {
  if (!c.email && !c.whatsapp) return "Please tick at least one box so we're allowed to reply by email or WhatsApp.";
  if (c.preferred === "email" && !c.email) return "You chose email for confirmation, so please tick the email box (or pick another way).";
  if (c.preferred === "whatsapp" && !c.whatsapp) return "You chose WhatsApp for confirmation, so please tick the WhatsApp box (or pick another way).";
  return null;
}

export function consentText(c: Consent) {
  const yes = [c.email && "email", c.whatsapp && "WhatsApp"].filter(Boolean).join(" and ") || "none";
  const label = { email: "Email", whatsapp: "WhatsApp", phone: "Phone call" }[c.preferred];
  return `Contact consent: ${yes}\nPreferred way to confirm: ${label}`;
}

const labelClass = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";

export default function CommsConsent({ value, onChange, error }: { value: Consent; onChange: (c: Consent) => void; error?: string | null }) {
  const box = "w-5 h-5 mt-0.5 flex-shrink-0 accent-[rgb(var(--accent))] cursor-pointer";
  const options: { id: Preferred; label: string }[] = [
    { id: "email", label: "Email" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "phone", label: "Phone call" },
  ];
  return (
    <fieldset className="grid gap-4 border border-luxury-border p-4 sm:p-5">
      <legend className={`${labelClass} px-2`}>How we may contact you</legend>
      <label className="flex items-start gap-3 text-sm text-luxury-text font-sans leading-relaxed cursor-pointer">
        <input type="checkbox" className={box} checked={value.email} onChange={(e) => onChange({ ...value, email: e.target.checked })} />
        I agree that you may contact me by <strong>email</strong> about this request.
      </label>
      <label className="flex items-start gap-3 text-sm text-luxury-text font-sans leading-relaxed cursor-pointer">
        <input type="checkbox" className={box} checked={value.whatsapp} onChange={(e) => onChange({ ...value, whatsapp: e.target.checked })} />
        I agree that you may contact me by <strong>WhatsApp</strong> about this request.
      </label>
      <div>
        <p className={`${labelClass} mb-2`}>Confirm my booking details by</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Preferred way to receive confirmation">
          {options.map((o) => {
            const on = value.preferred === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange({ ...value, preferred: o.id })}
                className={`px-4 py-2 border text-sm font-sans transition-colors ${on ? "border-gold bg-gold/15 text-gold font-semibold" : "border-luxury-border text-luxury-muted hover:border-gold/50"}`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-400 font-sans">{error}</p>}
    </fieldset>
  );
}
