// Proxies Google Places API (New) autocomplete so the key stays server-side (app_secrets.google_maps_key).
type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

type Limit = { limit: number; period: "day" | "week" | "month"; enforce: boolean };
const DEFAULT_LIMIT: Limit = { limit: 10000, period: "month", enforce: true };
let cached: { key: string; limit: Limit; at: number } | null = null;

async function getConfig(env: Env): Promise<{ key: string; limit: Limit }> {
  if (cached && Date.now() - cached.at < 60_000) return cached;
  let key = "";
  let limit = DEFAULT_LIMIT;
  try {
    const res = await fetch(`${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/app_secrets?key=in.(google_maps_key,places_limit)&select=key,value`, {
      headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` },
    });
    if (res.ok) {
      for (const r of (await res.json()) as { key: string; value: string }[]) {
        if (r.key === "google_maps_key") key = (r.value || "").trim();
        if (r.key === "places_limit") {
          try {
            const v = JSON.parse(r.value) as Partial<Limit>;
            limit = {
              limit: Number.isFinite(v.limit) && (v.limit as number) >= 0 ? Math.floor(v.limit as number) : DEFAULT_LIMIT.limit,
              period: v.period === "day" || v.period === "week" ? v.period : "month",
              enforce: v.enforce !== false,
            };
          } catch {
            // keep default
          }
        }
      }
    }
  } catch {
    // treat as no key
  }
  cached = { key, limit, at: Date.now() };
  return cached;
}

// Calendar periods in UTC: day, week (Monday), month (1st).
function periodStart(period: Limit["period"], now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (period === "week") d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  if (period === "month") d.setUTCDate(1);
  return d.toISOString().slice(0, 10);
}

/** Counts this call; false only when the limit is reached. Fails open if the counter is unavailable. */
async function allowCall(env: Env, limit: Limit): Promise<boolean> {
  try {
    const res = await fetch(`${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/rpc/bump_api_usage`, {
      method: "POST",
      headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_api: "google_places", p_period: periodStart(limit.period), p_limit: limit.enforce ? limit.limit : null }),
    });
    if (!res.ok) return true;
    return ((await res.json()) as { allowed?: boolean }).allowed !== false;
  } catch {
    return true;
  }
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : undefined);

export const onRequest = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return json({ error: "Invalid JSON" }, 400); }
  const input = str(b?.input, 200)?.trim();
  if (!input) return json({ error: "input required" }, 400);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return json({ suggestions: [] });
  const { key, limit } = await getConfig(env);
  if (!key) return json({ suggestions: [] });

  const out: Record<string, unknown> = { input };
  const session = str(b.sessionToken, 64);
  if (session && /^[A-Za-z0-9_-]+$/.test(session)) out.sessionToken = session;
  const lang = str(b.languageCode, 12);
  if (lang && /^[A-Za-z-]+$/.test(lang)) out.languageCode = lang;
  const region = str(b.regionCode, 2);
  if (region && /^[A-Za-z]{2}$/.test(region)) out.regionCode = region;
  const c = (b.locationBias as { circle?: { center?: { latitude?: unknown; longitude?: unknown }; radius?: unknown } } | undefined)?.circle;
  const lat = num(c?.center?.latitude, -90, 90), lng = num(c?.center?.longitude, -180, 180), radius = num(c?.radius, 0, 50000);
  if (lat !== undefined && lng !== undefined && radius !== undefined) out.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius } };

  if (!(await allowCall(env, limit))) return json({ suggestions: [], limited: true });

  try {
    const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
      body: JSON.stringify(out),
    });
    if (!res.ok) return json({ suggestions: [] });
    const data = (await res.json()) as { suggestions?: unknown[] };
    return json({ suggestions: Array.isArray(data.suggestions) ? data.suggestions : [] });
  } catch {
    return json({ suggestions: [] });
  }
};
