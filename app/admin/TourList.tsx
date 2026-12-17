"use client";
import { useState } from "react";
import Link from "next/link";
import { useTours } from "../tours/TourProvider";

const check = "w-5 h-5 accent-[rgb(var(--accent))] cursor-pointer";
const input = "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text font-sans px-3 py-2 outline-none focus:border-gold/60";
const heading = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";

function GroupRow({ name, count }: { name: string; count: number }) {
  const { renameGroup, removeGroup } = useTours();
  const [draft, setDraft] = useState(name);
  const [error, setError] = useState("");

  // Rename when you leave the box or press Enter
  const commit = () => {
    const err = renameGroup(name, draft);
    setError(err ?? "");
    if (err) setDraft(name);
  };

  return (
    <li>
      <div className="grid grid-cols-[1fr_auto_auto] gap-3 items-center">
        <input
          className={input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
          aria-label={`Rename ${name}`}
        />
        <span className="text-xs text-luxury-muted font-sans w-20 text-right">{count} {count === 1 ? "tour" : "tours"}</span>
        <button
          type="button"
          onClick={() => {
            if (count === 0 || confirm(`Delete "${name}"? Its ${count} ${count === 1 ? "tour" : "tours"} will no longer be in a group.`)) removeGroup(name);
          }}
          className="px-3 py-2 border border-luxury-border text-luxury-muted text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:border-red-400 hover:text-red-400 transition-colors"
        >
          Delete
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-red-400 font-sans mt-1">{error}</p>}
    </li>
  );
}

function GroupManager() {
  const { tours, groups, addGroup } = useTours();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="mb-8 p-4 sm:p-5 border border-luxury-border">
      <h3 className={`${heading} mb-1`}>Groups</h3>
      <p className="text-sm text-luxury-muted font-sans mb-4">
        These are the filter buttons on the Tours page, in this order. Edit a name to rename a group. Move a tour with the Group menu in the list below. Delete every group to show all tours together, with no filter buttons.
      </p>
      {groups.length > 0 ? (
        <ul className="flex flex-col gap-2 mb-4 max-w-2xl">
          {groups.map((g) => <GroupRow key={g} name={g} count={tours.filter((t) => t.group === g).length} />)}
        </ul>
      ) : (
        <p className="text-sm text-luxury-text font-sans mb-4">No groups, so the Tours page shows every tour together.</p>
      )}
      <form
        className="flex gap-3 max-w-2xl"
        onSubmit={(e) => {
          e.preventDefault();
          const err = addGroup(name);
          setError(err ?? "");
          if (!err) setName("");
        }}
      >
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="New group name" aria-label="New group name" />
        <button className="px-4 py-2 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors whitespace-nowrap">Add group</button>
      </form>
      {error && <p role="alert" className="text-sm text-red-400 font-sans mt-2">{error}</p>}
    </div>
  );
}

export default function TourList() {
  const { tours, groups, update, reset } = useTours();
  const shown = tours.filter((t) => t.selected).length;

  return (
    <div>
      <GroupManager />

      <p className="text-sm text-luxury-muted font-sans mb-4">
        {shown} of {tours.length} tours shown on the Tours page.
      </p>
      <div className="hidden lg:grid grid-cols-[48px_1fr_190px_80px_100px_90px] gap-3 px-3 pb-2 text-xs tracking-[0.15em] uppercase text-gold font-sans font-semibold">
        <span>Show</span><span>Tour</span><span>Group</span><span>Popular</span><span>From £</span><span />
      </div>
      <ul className="flex flex-col gap-2">
        {tours.map((t) => (
          <li
            key={t.slug}
            className={`grid grid-cols-[48px_1fr] lg:grid-cols-[48px_1fr_190px_80px_100px_90px] items-center gap-3 p-3 border border-luxury-border transition-colors ${t.selected ? "" : "opacity-60"}`}
          >
            <input type="checkbox" className={check} checked={t.selected} onChange={(e) => update(t.slug, { selected: e.target.checked })} aria-label={`Show ${t.name}`} />
            <span className="text-base text-luxury-text font-sans font-semibold">{t.name}</span>
            <select
              value={t.group}
              onChange={(e) => update(t.slug, { group: e.target.value })}
              className={`${input} col-start-2 lg:col-start-auto`}
              aria-label={`${t.name} group`}
            >
              <option value="">No group</option>
              {groups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm text-luxury-muted font-sans col-start-2 lg:col-start-auto">
              <input type="checkbox" className={check} checked={t.favourite} onChange={(e) => update(t.slug, { favourite: e.target.checked })} />
              <span className="lg:sr-only">Most popular</span>
            </label>
            <label className="flex items-center gap-1 col-start-2 lg:col-start-auto">
              <span className="text-luxury-text font-sans">£</span>
              <input
                type="number"
                min={0}
                value={t.price}
                onChange={(e) => update(t.slug, { price: Math.max(0, Number(e.target.value) || 0) })}
                className={input}
                aria-label={`${t.name} starting price`}
              />
            </label>
            <Link
              href={`/admin/tours/${t.slug}`}
              className="col-start-2 lg:col-start-auto text-center px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
            >
              Details
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-luxury-muted font-sans mt-3">&quot;Popular&quot; tours are the ones shown on the Tours page under All. A price of 0 hides the &quot;From £&quot; price on the public pages.</p>
      <button
        type="button"
        onClick={() => { if (confirm("Reset every tour to its defaults? Your edits and uploaded photo links will be lost.")) tours.forEach((t) => reset(t.slug)); }}
        className="mt-6 px-4 py-2 border border-gold/40 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
      >
        Reset all tours
      </button>
    </div>
  );
}
