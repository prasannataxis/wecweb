// Pages Function: POST /api/track. Records an anonymised page view in Supabase.
interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
}

type Ctx = {
  request: Request & { cf?: { country?: string; region?: string; city?: string } };
  env: Env;
  waitUntil?: (p: Promise<unknown>) => void;
};

const SECTIONS = ["fleet", "services", "tours", "events", "corporate", "about", "contact", "quote", "booking"];
const DETAIL_KINDS: Record<string, string> = { fleet: "vehicles", services: "services", tours: "tours", events: "events" };

export function anonymiseIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const v = ip.trim();
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(v)) return v.replace(/\.\d{1,3}$/, ".0");
  if (v.includes(":")) {
    let head = v.split("%")[0];
    const m = head.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
    if (m) return m[1].replace(/\.\d{1,3}$/, ".0");
    if (head.includes("::")) {
      const [a, b] = head.split("::");
      const left = a ? a.split(":") : [];
      const right = b ? b.split(":") : [];
      head = [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right].join(":");
    }
    const parts = head.split(":");
    if (parts.length !== 8 || !parts.every((p) => /^[0-9a-f]{1,4}$/i.test(p))) return null;
    return parts.slice(0, 3).join(":") + "::";
  }
  return null;
}

export function sectionOf(path: string): string {
  const seg = path.split("/").filter(Boolean)[0];
  if (!seg) return "home";
  return SECTIONS.includes(seg) ? seg : "other";
}

export function isBot(ua: string): boolean {
  return /bot|crawler|spider/i.test(ua);
}

export function deviceOf(ua: string): string {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(ua)) return "mobile";
  return "desktop";
}

export function browserOf(ua: string): string {
  if (/edg(e|a|ios)?\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/safari/i.test(ua)) return "Safari";
  return "Other";
}

const cap = (s: unknown, n: number): string | null => (typeof s === "string" && s ? s.slice(0, n) : null);

export const onRequestPost = async ({ request, env, waitUntil }: Ctx): Promise<Response> => {
  const done = () => new Response(null, { status: 204 });
  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return done();
    const ua = request.headers.get("User-Agent") || "";
    if (!ua || isBot(ua)) return done();

    const body = (await request.json()) as { path?: unknown; referrer?: unknown; sessionId?: unknown };
    const path = cap(body.path, 300);
    const sessionId = cap(body.sessionId, 64);
    if (!path || !path.startsWith("/") || !sessionId || /^\/admin(\/|$)/.test(path)) return done();

    let referrer = cap(body.referrer, 300);
    if (referrer) {
      try {
        referrer = new URL(referrer).hostname.slice(0, 200);
      } catch {
        referrer = null;
      }
    }

    const cf = request.cf || {};
    const row = {
      path: path.split(/[?#]/)[0],
      section: sectionOf(path),
      referrer,
      country: cap(cf.country, 8),
      region: cap(cf.region, 100),
      city: cap(cf.city, 100),
      ip_anon: anonymiseIp(request.headers.get("CF-Connecting-IP")),
      device: deviceOf(ua),
      browser: browserOf(ua),
      session_id: sessionId,
    };

    const headers = {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    };
    const base = env.SUPABASE_URL.replace(/\/$/, "");
    const jobs: Promise<unknown>[] = [
      fetch(`${base}/rest/v1/page_views`, { method: "POST", headers: { ...headers, Prefer: "return=minimal" }, body: JSON.stringify(row) }),
    ];

    const m = row.path.match(/^\/(fleet|services|tours|events)\/([^/]+)\/?$/);
    if (m) {
      jobs.push(
        fetch(`${base}/rest/v1/rpc/touch_content`, {
          method: "POST",
          headers,
          body: JSON.stringify({ kind: DETAIL_KINDS[m[1]], item: decodeURIComponent(m[2]).slice(0, 100) }),
        }),
      );
    }
    await Promise.allSettled(jobs);
  } catch {
    // never throw
  }
  return done();
};
