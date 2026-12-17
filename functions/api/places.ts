// Proxies Google Places API (New) autocomplete so the key stays server-side (app_secrets.google_maps_key).
type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

let cached: { key: string; at: number } | null = null;

async function getKey(env: Env): Promise<string> {
  if (cached && Date.now() - cached.at < 60_000) return cached.key;
  let key = "";
  try {
    const res = await fetch(`${env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/app_secrets?key=eq.google_maps_key&select=value`, {
      headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` },
    });
    if (res.ok) key = (((await res.json()) as { value?: string }[])[0]?.value || "").trim();
  } catch {
    // treat as no key
  }
  cached = { key, at: Date.now() };
  return key;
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
  const key = await getKey(env);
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
