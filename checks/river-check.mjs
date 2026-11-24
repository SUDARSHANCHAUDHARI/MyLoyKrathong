// Known-answer checks for the page's pure section (petal outline, drift and letting go), cut out of the HTML.
//  1. Petal outline: zero width at the base (v = 0) and at the tip (v = 1), full width exactly where
//     v^0.75 = 0.5, that is v = 0.5^(4/3) = 0.3969, and narrower on both sides of it.
//  2. Drift: with no push a krathong moves CURRENT * flow * dt (towards -z); a push fades by exp(-DRAG*dt).
//  3. Letting go never brings it back: for every swipe direction (a full circle, including straight down
//     towards you), the released krathong's z only ever decreases over 60 s of drift. Known answers: a
//     straight-up swipe of one screen width gives vx 0, vz -2.8; a sideways one gives vx +-1.6, vz -1.
//  4. Thai tuning: k = 5 is exactly one octave (2 x base); k = 1 is one seven-tone step (2^(1/7) = 1.1041);
//     k = 3 is step 4 of the mode, 2^(4/7) = 1.4860.
//  5. Melody: in 5,000 random phrases every phrase has 8 notes, stays within k 0..10, starts within two
//     notes of the previous ending, never jumps more than two mode notes, and ends on the home note k = 5.
//  6. Camera angles (?camera tool): the page's wide river-bank view reads 6° down, 0° turn; the portrait one
//     4° down, 8° left; and lookFrom then viewAngles gives back the same angles for 500 random views.
//  7. A lively river, not a crowded one: 15 minutes of the page's own population rules (RIVER, shouldSpawn,
//     driftStep, Krathongs removed past farZ). After the first minute the stretch in view (z above nearZ)
//     always holds at least 10 Krathongs and on average 12 to 15, and there are never more than 30 in all.
// --control-river swaps in the old rule (place one every 2.5-5.5 s while fewer than 32 in all, remove at
//     z -130), which let the stretch in view empty out; check 7 must fail.
// --control-release lets a downward swipe push the krathong back towards you, which must fail check 3.
// --control-phrase removes the "stay where home is reachable" rule, which must fail check 5.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? new URL('../index.html', import.meta.url);
const src = readFileSync(page, 'utf8');
const a = src.indexOf('// ---------- pure'), b = src.indexOf('// ---------- end pure');
assert.ok(a > 0 && b > a, 'pure section not found in the page');
let pure = src.slice(a, b);
if (process.argv.includes('--control-release')) {
  pure = pure.replace('return { vx: side * 1.6, vz: -(1 + up * 1.8) };', 'return { vx: side * 1.6, vz: -(1 + up * 1.8) + (dy > 0 ? 2.5 : 0) };');
}
if (process.argv.includes('--control-phrase')) {
  pure = pure.replace('next = Math.min(5 + 2 * (left - 1), Math.max(5 - 2 * (left - 1), next));', '');
}
if (process.argv.includes('--control-river')) {
  pure = pure.replace('const RIVER = { near: 14, max: 30, nearZ: -35, farZ: -60, every: [1.2, 3] };', 'const RIVER = { near: 14, max: 32, nearZ: -35, farZ: -130, every: [2.5, 5.5] };')
    .replace('function shouldSpawn(near, total) { return near < RIVER.near && total < RIVER.max; }', 'function shouldSpawn(near, total) { return total < RIVER.max; }');
}
const lib = new Function(`${pure}; return { RIVER, shouldSpawn, petalWidth, driftStep, releaseVelocity, thaiPitch, makePhrase, lookFrom, viewAngles, CURRENT, DRAG };`)();
const close = (x, y, eps, msg) => assert.ok(Math.abs(x - y) <= eps, `${msg}: ${x} vs ${y}`);

// 1
{
  for (const point of [0.8, 1, 1.4]) {
    close(lib.petalWidth(0, point), 0, 1e-12, `base width (point ${point})`);
    close(lib.petalWidth(1, point), 0, 1e-12, `tip width (point ${point})`);
    const vMax = Math.pow(0.5, 4 / 3);
    close(lib.petalWidth(vMax, point), 1, 1e-12, `full width at v = ${vMax.toFixed(4)} (point ${point})`);
    assert.ok(lib.petalWidth(vMax - 0.1, point) < 1 && lib.petalWidth(vMax + 0.1, point) < 1, 'petal is not widest at v = 0.3969');
  }
}
// 2
{
  let s = { x: 0, z: 0, vx: 0, vz: 0, flow: 1.2 };
  for (let i = 0; i < 100; i++) s = lib.driftStep(s, 0.02);
  close(s.z, lib.CURRENT * 1.2 * 2, 1e-9, 'current drift over 2 s');
  const p = lib.driftStep({ x: 0, z: 0, vx: 2, vz: 0, flow: 0 }, 0.5);
  close(p.vx, 2 * Math.exp(-lib.DRAG * 0.5), 1e-12, 'push fades');
}
// 3
{
  const W = 400;
  const up = lib.releaseVelocity(0, -W, W);
  close(up.vx, 0, 1e-12, 'straight up vx'); close(up.vz, -2.8, 1e-12, 'straight up vz');
  const right = lib.releaseVelocity(W, 0, W);
  close(right.vx, 1.6, 1e-12, 'sideways vx'); close(right.vz, -1, 1e-12, 'sideways vz');
  for (let deg = 0; deg < 360; deg += 5) {
    const r = W * 0.6, dx = Math.cos(deg * Math.PI / 180) * r, dy = Math.sin(deg * Math.PI / 180) * r;
    const v = lib.releaseVelocity(dx, dy, W);
    let s = { x: 0, z: 2.5, vx: v.vx, vz: v.vz, flow: 1.35 };
    for (let i = 0; i < 60 * 60; i++) {
      const n = lib.driftStep(s, 1 / 60);
      assert.ok(n.z < s.z, `swipe at ${deg} degrees: krathong came back towards you (z ${s.z.toFixed(3)} -> ${n.z.toFixed(3)})`);
      s = n;
    }
  }
}
// 4
{
  close(lib.thaiPitch(300, 5), 600, 1e-9, 'k 5 is an octave');
  close(lib.thaiPitch(300, 1) / 300, Math.pow(2, 1 / 7), 1e-12, 'k 1 is one seven-tone step');
  close(lib.thaiPitch(300, 3) / 300, Math.pow(2, 4 / 7), 1e-12, 'k 3 is mode step 4');
  close(lib.thaiPitch(300, 10), 1200, 1e-9, 'k 10 is two octaves');
}
// 5
{
  let seed = 7;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  let from = 5;
  for (let n = 0; n < 5000; n++) {
    const p = lib.makePhrase(rnd, 8, from);
    assert.equal(p.length, 8, 'phrase length');
    assert.ok(Math.abs(p[0] - from) <= 2, `phrase ${n} starts ${p[0]}, too far from ${from}`);
    for (let i = 0; i < 8; i++) {
      assert.ok(p[i] >= 0 && p[i] <= 10, `phrase ${n} leaves the range: ${p}`);
      if (i) assert.ok(Math.abs(p[i] - p[i - 1]) <= 2, `phrase ${n} jumps more than two notes: ${p}`);
    }
    assert.equal(p[7], 5, `phrase ${n} does not end on the home note: ${p}`);
    from = p[7];
  }
}
// 6
{
  const d2r = Math.PI / 180, eye = [0, 0.8, 4.6];
  const wide = lib.viewAngles(eye, [0, 0.8 - 10 * Math.tan(6 * d2r), 4.6 - 10]);
  close(wide.down, 6, 1e-9, 'wide view down'); close(wide.turn, 0, 1e-9, 'wide view turn');
  const port = lib.viewAngles(eye, [-10 * Math.sin(8 * d2r), 0.8 - 10 * Math.tan(4 * d2r), 4.6 - 10 * Math.cos(8 * d2r)]);
  close(port.down, 4, 1e-9, 'portrait view down'); close(port.turn, 8, 1e-9, 'portrait view turn');
  let seed = 11;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 500; i++) {
    const e = [rnd() * 6 - 3, rnd() * 5 + 0.2, rnd() * 10 - 4], down = rnd() * 99 - 10, turn = rnd() * 120 - 60;
    const a = lib.viewAngles(e, lib.lookFrom(e, down, turn));
    close(a.down, down, 1e-9, `round trip down ${i}`); close(a.turn, turn, 1e-9, `round trip turn ${i}`);
  }
}
// 7
{
  let seed = 23;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const rr = (a, b) => a + rnd() * (b - a);
  const R = lib.RIVER, dt = 0.1;
  let ks = Array.from({ length: 18 }, () => ({ x: rr(-11, 11), z: rr(R.farZ + 5, -3), vx: 0, vz: 0, flow: rr(0.75, 1.25) }));
  let timer = 1, minNear = Infinity, maxTotal = 0, sum = 0, n = 0;
  for (let t = 0; t < 15 * 60; t += dt) {
    timer -= dt;
    if (timer <= 0) {
      const near = ks.filter((k) => k.z > R.nearZ).length;
      if (lib.shouldSpawn(near, ks.length)) ks.push({ x: rr(2.5, 9), z: rr(-8, 1), vx: 0, vz: 0, flow: rr(0.75, 1.25) });
      timer = rr(R.every[0], R.every[1]);
    }
    ks = ks.map((k) => lib.driftStep(k, dt)).filter((k) => k.z >= R.farZ);
    maxTotal = Math.max(maxTotal, ks.length);
    if (t > 60) { const near = ks.filter((k) => k.z > R.nearZ).length; minNear = Math.min(minNear, near); sum += near; n++; }
  }
  const avg = sum / n;
  console.log(`river over 15 min: in view at least ${minNear}, on average ${avg.toFixed(1)}; at most ${maxTotal} in all`);
  assert.ok(maxTotal <= 30, `too crowded: ${maxTotal} Krathongs on the river`);
  assert.ok(minNear >= 10, `the stretch in view emptied to ${minNear} Krathongs`);
  assert.ok(avg >= 12 && avg <= 15, `average in view ${avg.toFixed(1)}, wanted 12 to 15`);
}
console.log('river-check: all passed');
