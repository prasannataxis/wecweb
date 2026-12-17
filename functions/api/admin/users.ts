// Owner-only user management. POST JSON { action, ... } with `Authorization: Bearer <supabase access token>`.
type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string };
type Ctx = { request: Request; env: Env };
type Profile = { id: string; email: string; display_name: string | null; role: "owner" | "editor"; active: boolean };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isStr = (v: unknown): v is string => typeof v === "string";

export const onRequest = async ({ request, env }: Ctx): Promise<Response> => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: "Server not configured" }, 500);
  const base = env.SUPABASE_URL.replace(/\/$/, "");
  const svc = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` };

  const call = async (path: string, init: RequestInit = {}) => {
    const res = await fetch(base + path, { ...init, headers: { ...svc, "Content-Type": "application/json", ...(init.headers as object) } });
    const text = await res.text();
    let data: unknown = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      const d = data as { msg?: string; message?: string; error_description?: string } | null;
      throw new HttpError(res.status === 422 || res.status === 400 ? 400 : 502, d?.msg || d?.message || d?.error_description || "Upstream error");
    }
    return data;
  };
  const getProfile = async (id: string) =>
    ((await call(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}&select=id,email,display_name,role,active`)) as Profile[])[0];
  const activeOwners = async () =>
    (await call(`/rest/v1/profiles?role=eq.owner&active=eq.true&select=id`)) as { id: string }[];
  const patchProfile = (id: string, patch: object) =>
    call(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(patch), headers: { Prefer: "return=minimal" } });

  try {
    const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) throw new HttpError(401, "Not signed in");
    const who = await fetch(`${base}/auth/v1/user`, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${token}` } });
    if (!who.ok) throw new HttpError(401, "Invalid session");
    const caller = await getProfile(((await who.json()) as { id: string }).id);
    if (!caller || !caller.active || caller.role !== "owner") throw new HttpError(403, "Owners only");

    let body: Record<string, unknown>;
    try { body = (await request.json()) as Record<string, unknown>; } catch { throw new HttpError(400, "Invalid JSON"); }
    if (!body || typeof body !== "object") throw new HttpError(400, "Invalid JSON");

    const password = () => {
      if (!isStr(body.password) || body.password.length < 10 || body.password.length > 128) throw new HttpError(400, "Password must be 10 to 128 characters");
      return body.password;
    };
    const target = async () => {
      if (!isStr(body.id) || !/^[0-9a-f-]{36}$/i.test(body.id)) throw new HttpError(400, "Invalid user id");
      const p = await getProfile(body.id);
      if (!p) throw new HttpError(404, "User not found");
      return p;
    };

    switch (body.action) {
      case "list": {
        const users = (await call(`/rest/v1/profiles?select=id,email,display_name,role,active,last_login_at,created_at,updated_at,updated_by&order=created_at.asc`)) as Array<{ updated_by: string | null; email: string }>;
        const byId = new Map((users as unknown as Profile[]).map((u) => [u.id, u.email]));
        return json({ users: users.map((u) => ({ ...u, updated_by_email: u.updated_by ? byId.get(u.updated_by) ?? null : null })) });
      }
      case "create": {
        const email = isStr(body.email) ? body.email.trim().toLowerCase() : "";
        if (!EMAIL.test(email) || email.length > 254) throw new HttpError(400, "Invalid email");
        const pw = password();
        if (body.role !== "owner" && body.role !== "editor") throw new HttpError(400, "Role must be owner or editor");
        const name = isStr(body.display_name) ? body.display_name.trim().slice(0, 100) : "";
        const created = (await call(`/auth/v1/admin/users`, {
          method: "POST",
          body: JSON.stringify({ email, password: pw, email_confirm: true }),
        })) as { id: string };
        await patchProfile(created.id, { role: body.role, display_name: name || null });
        return json({ ok: true, id: created.id });
      }
      case "setRole": {
        const p = await target();
        if (body.role !== "owner" && body.role !== "editor") throw new HttpError(400, "Role must be owner or editor");
        if (p.role === "owner" && body.role !== "owner") {
          if (p.id === caller.id) throw new HttpError(409, "You cannot demote yourself");
          if (p.active && (await activeOwners()).length <= 1) throw new HttpError(409, "The last active owner cannot be demoted");
        }
        await patchProfile(p.id, { role: body.role });
        return json({ ok: true });
      }
      case "setActive": {
        const p = await target();
        if (typeof body.active !== "boolean") throw new HttpError(400, "active must be true or false");
        if (!body.active) {
          if (p.id === caller.id) throw new HttpError(409, "You cannot disable yourself");
          if (p.role === "owner" && p.active && (await activeOwners()).length <= 1) throw new HttpError(409, "The last active owner cannot be disabled");
        }
        await patchProfile(p.id, { active: body.active });
        await call(`/auth/v1/admin/users/${p.id}`, { method: "PUT", body: JSON.stringify({ ban_duration: body.active ? "none" : "876000h" }) });
        return json({ ok: true });
      }
      case "resetPassword": {
        const p = await target();
        await call(`/auth/v1/admin/users/${p.id}`, { method: "PUT", body: JSON.stringify({ password: password() }) });
        return json({ ok: true });
      }
      default:
        throw new HttpError(400, "Unknown action");
    }
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    return json({ error: "Server error" }, 500);
  }
};
