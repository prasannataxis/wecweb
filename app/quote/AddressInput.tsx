"use client";
import { useEffect, useRef, useState } from "react";

const fieldClass =
  "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60 transition-colors";

// Google Places API (New) autocomplete via /api/places (key stays server-side). With no key it is a normal text box.

export default function AddressInput({ value, onChange, placeholder, required, autoComplete }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const [items, setItems] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const skip = useRef(false); // don't search again for a value that was just picked
  const session = useRef("");

  useEffect(() => {
    if (skip.current || value.trim().length < 3) {
      skip.current = false;
      if (value.trim().length < 3) setItems([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        session.current ||= Math.random().toString(36).slice(2) + Date.now().toString(36);
        const res = await fetch("/api/places", {
          method: "POST",
          signal: ctl.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: value,
            sessionToken: session.current,
            languageCode: "en-GB",
            locationBias: { circle: { center: { latitude: 51.5072, longitude: -0.1276 }, radius: 50000 } },
          }),
        });
        if (!res.ok) return setItems([]);
        const data = await res.json();
        const list: string[] = (data.suggestions ?? [])
          .map((s: { placePrediction?: { text?: { text?: string } } }) => s.placePrediction?.text?.text)
          .filter(Boolean);
        setItems(list.slice(0, 6));
        setActive(-1);
        setOpen(true);
      } catch {
        // aborted or offline — keep typing as plain text
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [value]);

  const pick = (v: string) => {
    skip.current = true;
    onChange(v);
    setOpen(false);
    setItems([]);
    session.current = ""; // a pick ends the billing session
  };

  return (
    <div className="relative" onBlur={() => setTimeout(() => setOpen(false), 120)}>
      <input
        required={required}
        value={value}
        placeholder={placeholder}
        autoComplete={items.length ? "off" : autoComplete}
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-autocomplete="list"
        onChange={(e) => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => items.length && setOpen(true)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % items.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? items.length - 1 : a - 1)); }
          else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(items[active]); }
          else if (e.key === "Escape") setOpen(false);
        }}
        className={fieldClass}
      />
      {open && items.length > 0 && (
        <ul role="listbox" className="absolute z-20 left-0 right-0 top-full mt-px bg-luxury-card border border-gold/30 shadow-2xl max-h-72 overflow-auto">
          {items.map((it, i) => (
            <li key={it} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(it)}
                className={`w-full text-left px-4 py-3 text-sm font-sans transition-colors ${i === active ? "bg-gold/15 text-gold" : "text-luxury-text hover:bg-gold/10"}`}
              >
                {it}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
