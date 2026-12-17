"use client";

/** Sits in the top-right corner of a box (the box must be `relative`), styled like the Reset buttons. */
export default function SaveBar({ dirty, onSave, inline }: { dirty: boolean; onSave: () => void; inline?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${inline ? "" : "absolute top-4 right-4 sm:top-6 sm:right-6 z-10"}`}>
      {dirty && <span className="hidden sm:inline text-xs text-luxury-muted font-sans">Unsaved</span>}
      <button
        type="button"
        onClick={onSave}
        disabled={!dirty}
        title={dirty ? "Save changes" : "Nothing to save"}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs tracking-[0.15em] uppercase font-sans font-semibold transition-colors ${
          dirty ? "border-gold bg-gold/20 text-gold hover:bg-gold/30" : "border-gold/40 text-gold opacity-40 cursor-default"
        }`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5" aria-hidden>
          <path d="M5 4h11l3 3v13H5z" strokeLinejoin="round" /><path d="M8 4v5h7V4M8 20v-6h8v6" strokeLinejoin="round" />
        </svg>
        {dirty ? "Save" : "Saved"}
      </button>
    </div>
  );
}
