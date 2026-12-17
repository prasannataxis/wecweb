"use client";
import { useState } from "react";
import Link from "next/link";
import { useServices } from "../services/ServiceProvider";

const check = "w-5 h-5 accent-[rgb(var(--accent))] cursor-pointer";
const input = "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text font-sans px-3 py-2 outline-none focus:border-gold/60";
const heading = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";

function GroupRow({ name, count }: { name: string; count: number }) {
  const { renameGroup, removeGroup } = useServices();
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
        <span className="text-xs text-luxury-muted font-sans w-20 text-right">{count} {count === 1 ? "service" : "services"}</span>
        <button
          type="button"
          onClick={() => {
            if (count === 0 || confirm(`Delete "${name}"? Its ${count} ${count === 1 ? "service" : "services"} will no longer be in a group.`)) removeGroup(name);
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
  const { services, groups, addGroup } = useServices();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="mb-8 p-4 sm:p-5 border border-luxury-border">
      <h3 className={`${heading} mb-1`}>Groups</h3>
      <p className="text-sm text-luxury-muted font-sans mb-4">
        Edit a name to rename a group. Move a service with the Group menu in the list below. Delete every group to show all services together, with no headings.
      </p>
      {groups.length > 0 ? (
        <ul className="flex flex-col gap-2 mb-4 max-w-2xl">
          {groups.map((g) => <GroupRow key={g} name={g} count={services.filter((s) => s.group === g).length} />)}
        </ul>
      ) : (
        <p className="text-sm text-luxury-text font-sans mb-4">No groups, so the Services page shows every service together.</p>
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

export default function ServiceList() {
  const { services, groups, update, reset } = useServices();
  const shown = services.filter((s) => s.selected).length;

  return (
    <div>
      <GroupManager />

      <p className="text-sm text-luxury-muted font-sans mb-4">
        {shown} of {services.length} services shown on the Services page.
      </p>
      <div className="hidden lg:grid grid-cols-[48px_1fr_170px_80px_100px_90px] gap-3 px-3 pb-2 text-xs tracking-[0.15em] uppercase text-gold font-sans font-semibold">
        <span>Show</span><span>Service</span><span>Group</span><span>Popular</span><span>From £</span><span />
      </div>
      <ul className="flex flex-col gap-2">
        {services.map((s) => (
          <li
            key={s.slug}
            className={`grid grid-cols-[48px_1fr] lg:grid-cols-[48px_1fr_170px_80px_100px_90px] items-center gap-3 p-3 border border-luxury-border transition-colors ${s.selected ? "" : "opacity-60"}`}
          >
            <input type="checkbox" className={check} checked={s.selected} onChange={(e) => update(s.slug, { selected: e.target.checked })} aria-label={`Show ${s.name}`} />
            <span className="text-base text-luxury-text font-sans font-semibold">{s.name}</span>
            <select
              value={s.group}
              onChange={(e) => update(s.slug, { group: e.target.value })}
              className={`${input} col-start-2 lg:col-start-auto`}
              aria-label={`${s.name} group`}
            >
              <option value="">No group</option>
              {groups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm text-luxury-muted font-sans col-start-2 lg:col-start-auto">
              <input type="checkbox" className={check} checked={s.favourite} onChange={(e) => update(s.slug, { favourite: e.target.checked })} />
              <span className="lg:sr-only">Most popular</span>
            </label>
            <label className="flex items-center gap-1 col-start-2 lg:col-start-auto">
              <span className="text-luxury-text font-sans">£</span>
              <input
                type="number"
                min={0}
                value={s.price}
                onChange={(e) => update(s.slug, { price: Math.max(0, Number(e.target.value) || 0) })}
                className={input}
                aria-label={`${s.name} starting price`}
              />
            </label>
            <Link
              href={`/admin/services/${s.slug}`}
              className="col-start-2 lg:col-start-auto text-center px-3 py-1.5 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
            >
              Details
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-luxury-muted font-sans mt-3">A price of 0 hides the &quot;From £&quot; price on the public pages.</p>
      <button
        type="button"
        onClick={() => { if (confirm("Reset every service to its defaults? Your edits and uploaded photo links will be lost.")) services.forEach((s) => reset(s.slug)); }}
        className="mt-6 px-4 py-2 border border-gold/40 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors"
      >
        Reset all services
      </button>
    </div>
  );
}
