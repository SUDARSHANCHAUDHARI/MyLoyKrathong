// Cloudflare Pages Function: the visit counter at /api/visits.
// GET returns the count; POST adds one visit and returns the new count. The page posts at most once per
// browser per day. The count lives in a D1 database bound to the Pages project as `DB`; the table is
// created on first use. The update is a single SQL statement, so two visits at once both count.

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });

const CREATE = 'CREATE TABLE IF NOT EXISTS counters (name TEXT PRIMARY KEY, value INTEGER NOT NULL)';
const READ = "SELECT value FROM counters WHERE name = 'visits'";
const ADD = "INSERT INTO counters (name, value) VALUES ('visits', 1) ON CONFLICT(name) DO UPDATE SET value = value + 1 RETURNING value";

export async function onRequest({ request, env }) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { allow: 'GET, POST' } });
  }
  if (!env.DB) return json({ error: 'The visit counter database is not connected.' }, 503);
  try {
    await env.DB.prepare(CREATE).run();
    const row = request.method === 'POST' ? await env.DB.prepare(ADD).first() : await env.DB.prepare(READ).first();
    return json({ count: row ? Number(row.value) : 0 });
  } catch (e) {
    return json({ error: 'The visit counter could not be read.' }, 500);
  }
}
