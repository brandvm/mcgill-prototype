import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

/**
 * Community profiles for the prototype, shared between devices.
 *
 *   GET  /api/profiles  → { profiles: [...] }   latest save per community
 *   POST /api/profiles  ← one profile (JSON)     stored as a new row; nothing is overwritten
 *
 * The page on GitHub Pages calls this cross-origin, so that origin is allowed.
 * This is a prototype: the public profile page has no login, so neither does this route.
 */
export const prerender = false;

const ALLOWED_ORIGINS = ["https://brandvm.github.io", "https://mcgill-prototype.webflow.io"];
const MAX_BYTES = 32_000;
const SLUG = /^[a-z0-9_-]{1,64}$/;

function cors(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin") ?? "";
  return ALLOWED_ORIGINS.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" }
    : { Vary: "Origin" };
}
const json = (request: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(request) } });

export const OPTIONS: APIRoute = ({ request }) => new Response(null, { status: 204, headers: cors(request) });

export const GET: APIRoute = async ({ request }) => {
  const { results } = await env.DB.prepare(
    "SELECT data FROM profile_submissions WHERE id IN (SELECT MAX(id) FROM profile_submissions GROUP BY community)",
  ).all<{ data: string }>();
  const profiles = results.flatMap((r) => { try { return [JSON.parse(r.data)]; } catch { return []; } });
  return json(request, { profiles });
};

export const POST: APIRoute = async ({ request }) => {
  const origin = request.headers.get("Origin");
  if (origin && !ALLOWED_ORIGINS.includes(origin)) return json(request, { error: "Not allowed" }, 403);
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return json(request, { error: "Too large" }, 413);
  let p: Record<string, unknown>;
  try { p = JSON.parse(raw); } catch { return json(request, { error: "Not JSON" }, 400); }
  if (!p || typeof p !== "object" || Array.isArray(p)) return json(request, { error: "Expected a profile" }, 400);
  const community = p.community;
  if (typeof community !== "string" || !SLUG.test(community)) return json(request, { error: "Unknown community" }, 400);
  for (const k of ["sports", "facilities", "equipment"]) if (!Array.isArray(p[k])) return json(request, { error: `Missing ${k}` }, 400);
  const updatedAt = typeof p.updatedAt === "string" ? p.updatedAt.slice(0, 40) : null;
  const updatedBy = typeof p.updatedBy === "string" ? p.updatedBy.slice(0, 200) : null;

  // The same save sent twice (a retry after a dropped reply) is stored once.
  const dupe = await env.DB.prepare(
    "SELECT id FROM profile_submissions WHERE community = ? AND client_updated_at IS ? ORDER BY id DESC LIMIT 1",
  ).bind(community, updatedAt).first();
  if (!dupe) {
    await env.DB.prepare(
      "INSERT INTO profile_submissions (community, data, updated_by, client_updated_at, received_at) VALUES (?, ?, ?, ?, ?)",
    ).bind(community, raw, updatedBy, updatedAt, new Date().toISOString()).run();
  }
  return json(request, { ok: true }, dupe ? 200 : 201);
};
