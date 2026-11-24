// Checks the visit counter function (functions/api/visits.js) against a real SQLite database, the engine
// Cloudflare D1 runs, through a small adapter with D1's prepare().run() / prepare().first() calls.
//  1. A new database reads 0; three POSTs return 1, 2, 3; a GET then reads 3 and does not count.
//  2. 50 visits sent at once all count: the total goes from 3 to 53.
//  3. No database bound: 503 with a message. PUT: 405 with an Allow header. A database error: 500.
//  4. Every answer is JSON and not cached (cache-control: no-store).
// --control swaps the counting SQL for one that does not add, which must fail check 1.
// Needs Node 22.5 or newer (node:sqlite).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

let src = readFileSync(new URL('../functions/api/visits.js', import.meta.url), 'utf8');
if (process.argv.includes('--control')) src = src.replace('SET value = value + 1', 'SET value = value');
const { onRequest } = await import(`data:text/javascript,${encodeURIComponent(src)}`);

function d1() {
  const db = new DatabaseSync(':memory:');
  return {
    prepare: (sql) => ({
      run: async () => { db.exec(sql); return { success: true }; },
      first: async () => db.prepare(sql).get() ?? null,
    }),
  };
}
const call = async (method, env) => {
  const res = await onRequest({ request: new Request('https://example.test/api/visits', { method }), env });
  const body = res.status === 405 ? null : await res.json();
  return { res, body };
};

// 1
const env = { DB: d1() };
let r = await call('GET', env);
assert.equal(r.body.count, 0, 'a new counter reads 0');
for (const want of [1, 2, 3]) { r = await call('POST', env); assert.equal(r.body.count, want, `POST should give ${want}`); }
r = await call('GET', env);
assert.equal(r.body.count, 3, 'GET reads 3');
r = await call('GET', env);
assert.equal(r.body.count, 3, 'GET does not count a visit');
// 4
assert.equal(r.res.headers.get('cache-control'), 'no-store');
assert.match(r.res.headers.get('content-type'), /application\/json/);
// 2
await Promise.all(Array.from({ length: 50 }, () => call('POST', env)));
r = await call('GET', env);
assert.equal(r.body.count, 53, '50 visits at once should all count');
// 3
r = await call('GET', {});
assert.equal(r.res.status, 503); assert.ok(r.body.error);
r = await call('PUT', env);
assert.equal(r.res.status, 405); assert.equal(r.res.headers.get('allow'), 'GET, POST');
r = await call('POST', { DB: { prepare: () => ({ run: async () => { throw new Error('down'); }, first: async () => null }) } });
assert.equal(r.res.status, 500); assert.ok(r.body.error);
console.log('visits-check: all passed (0 → 1, 2, 3 → 53 after 50 at once; 503, 405, 500 handled)');
