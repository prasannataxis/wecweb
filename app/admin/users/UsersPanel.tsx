"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { accessToken } from "../auth";
import { useAdminSession } from "../AdminGate";

type U = {
  id: string; email: string; display_name: string | null; role: "owner" | "editor"; active: boolean;
  last_login_at: string | null; created_at: string; updated_at: string; updated_by_email: string | null;
};

const fieldClass = "w-full bg-luxury-black/60 border border-luxury-border text-luxury-text text-base font-sans px-4 py-3 outline-none focus:border-gold/60";
const labelClass = "text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold";
const btnClass = "px-3 py-2 border border-gold/50 text-gold text-xs tracking-[0.15em] uppercase font-sans font-semibold hover:bg-gold/10 transition-colors disabled:opacity-50";
const fmt = (s: string | null) => (s ? new Date(s).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "Never");

async function api(body: object) {
  const res = await fetch("/api/admin/users", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await accessToken()}` },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function Users() {
  const me = useAdminSession()!.user;
  const [users, setUsers] = useState<U[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: "", display_name: "", password: "", role: "editor" });

  const load = useCallback(async () => {
    try { setUsers((await api({ action: "list" })).users); } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (body: object, done: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await api(body);
      setMsg({ ok: true, text: done });
      await load();
      return true;
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await run({ action: "create", ...form }, "User added.")) setForm({ email: "", display_name: "", password: "", role: "editor" });
  };
  const reset = (u: U) => {
    const password = window.prompt(`New password for ${u.email} (at least 10 characters)`);
    if (password) run({ action: "resetPassword", id: u.id, password }, "Password reset.");
  };

  return (
    <div className="flex flex-col gap-8">
      {msg && (
        <p role="alert" className={`text-sm font-sans px-3 py-2 border ${msg.ok ? "text-gold border-gold/40 bg-gold/10" : "text-red-400 border-red-400/40 bg-red-500/10"}`}>{msg.text}</p>
      )}
      <section className="luxury-card p-6 sm:p-8 flex flex-col gap-4 overflow-x-auto">
        <h2 className="font-serif text-2xl text-luxury-text font-bold">Users</h2>
        <table className="w-full text-sm font-sans text-luxury-text">
          <thead>
            <tr className="text-left text-xs tracking-[0.15em] uppercase text-gold">
              {["Email", "Name", "Role", "Active", "Last login", "Created", "Last modified", ""].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-luxury-border align-top">
                <td className="py-3 pr-4">{u.email}</td>
                <td className="py-3 pr-4">{u.display_name || "-"}</td>
                <td className="py-3 pr-4">
                  <select
                    value={u.role}
                    disabled={busy || u.id === me.id}
                    onChange={(e) => run({ action: "setRole", id: u.id, role: e.target.value }, "Role updated.")}
                    className="bg-luxury-black/60 border border-luxury-border text-luxury-text px-2 py-1"
                  >
                    <option value="owner">Owner</option>
                    <option value="editor">Editor</option>
                  </select>
                </td>
                <td className="py-3 pr-4">{u.active ? "Yes" : "No"}</td>
                <td className="py-3 pr-4">{fmt(u.last_login_at)}</td>
                <td className="py-3 pr-4">{fmt(u.created_at)}</td>
                <td className="py-3 pr-4">{fmt(u.updated_at)}{u.updated_by_email ? <span className="block text-xs text-luxury-muted">by {u.updated_by_email}</span> : null}</td>
                <td className="py-3 flex gap-2 flex-wrap">
                  <button type="button" disabled={busy || (u.id === me.id && u.active)} onClick={() => run({ action: "setActive", id: u.id, active: !u.active }, u.active ? "User disabled." : "User enabled.")} className={btnClass}>
                    {u.active ? "Disable" : "Enable"}
                  </button>
                  <button type="button" disabled={busy} onClick={() => reset(u)} className={btnClass}>Reset password</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <form onSubmit={add} className="luxury-card p-6 sm:p-8 flex flex-col gap-5">
        <h2 className="font-serif text-2xl text-luxury-text font-bold">Add User</h2>
        <div className="grid sm:grid-cols-2 gap-5">
          <label className="flex flex-col gap-2"><span className={labelClass}>Email</span>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={fieldClass} /></label>
          <label className="flex flex-col gap-2"><span className={labelClass}>Name</span>
            <input value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} className={fieldClass} /></label>
          <label className="flex flex-col gap-2"><span className={labelClass}>Password (min 10 characters)</span>
            <input type="password" required minLength={10} autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={fieldClass} /></label>
          <label className="flex flex-col gap-2"><span className={labelClass}>Role</span>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={fieldClass}>
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </select></label>
        </div>
        <button type="submit" disabled={busy} className="shine-btn py-4 bg-gold-gradient text-on-accent text-sm tracking-[0.25em] uppercase font-sans font-bold disabled:opacity-50">Add User</button>
      </form>

      <MapsKey />
    </div>
  );
}

function MapsKey() {
  const [saved, setSaved] = useState("");
  const [value, setValue] = useState("");
  const [reveal, setReveal] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    supabase.from("app_secrets").select("value").eq("key", "google_maps_key").maybeSingle().then(({ data }) => {
      setSaved(data?.value ?? "");
      setValue(data?.value ?? "");
    });
  }, []);

  const save = async () => {
    const v = value.trim();
    const { error } = v
      ? await supabase.from("app_secrets").upsert({ key: "google_maps_key", value: v })
      : await supabase.from("app_secrets").delete().eq("key", "google_maps_key");
    if (error) return setMsg({ ok: false, text: error.message });
    setSaved(v);
    setValue(v);
    setMsg({ ok: true, text: v ? "Key saved." : "Key removed." });
  };

  return (
    <section className="luxury-card p-6 sm:p-8 flex flex-col gap-4">
      <h2 className="font-serif text-2xl text-luxury-text font-bold">Google Places API key</h2>
      <p className="text-sm text-luxury-muted font-sans">Turns on address suggestions as visitors type on the Get Quote page. Leave blank to use plain address boxes.</p>
      <label className="flex flex-col gap-2">
        <span className={labelClass}>Google API key</span>
        <span className="flex gap-2">
          <input
            type={reveal ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            placeholder="AIza…"
            className={fieldClass}
          />
          <button type="button" onClick={() => setReveal((r) => !r)} className={btnClass}>{reveal ? "Hide" : "Reveal"}</button>
        </span>
        <span className="text-xs text-luxury-muted font-sans leading-relaxed">
          In Google Cloud, enable <strong>Places API (New)</strong> and create an API key. Restrict it to the Places API (New) only. Don&apos;t use a website (HTTP referrer) restriction: requests come from our server, not visitors&apos; browsers.
        </span>
      </label>
      {msg && <p role="alert" className={`text-sm font-sans ${msg.ok ? "text-gold" : "text-red-400"}`}>{msg.text}</p>}
      <div>
        <button type="button" onClick={save} disabled={value.trim() === saved} className={btnClass}>Save key</button>
      </div>
    </section>
  );
}

export default function UsersPanel() {
  const session = useAdminSession();
  return (
    <div className="bg-luxury-dark min-h-screen px-4 pt-28 pb-16">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <Link href="/admin" className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold">&larr; Back to admin</Link>
        {session?.user.role === "owner" ? <Users /> : <p className="text-luxury-muted font-sans">This page is for owners only.</p>}
      </div>
    </div>
  );
}
