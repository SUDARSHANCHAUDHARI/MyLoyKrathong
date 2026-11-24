// Checks for the flowers and the offerings, run against real three.js r170. Cuts the page's petal outline
// (pure section) and the flower builders ("flowers" up to "the hair") out of ../index.html.
//  1. Each style builds and merges into one geometry with vertex colours (a failed merge returns null).
//  2. The four styles are different shapes: their vertex counts all differ.
//  3. Each style has its own colour. Known answers on the mean vertex colour: lotus is pink (red above
//     blue above green), jasmine is white (every channel above 0.75), marigold is orange (red above 0.7,
//     blue below 0.15), orchid is purple (blue above green). Colours are three.js linear values, so a
//     warm white like jasmine reads (0.96, 0.91, 0.77): white here means every channel above 0.75.
//  4. The offerings can be seen: no flower vertex stands within 5 cm (sideways) of the coin's or the
//     hair's centre, at any height. The positions are read from the page's makeKrathong.
// --control-offering moves the coin to the middle of the krathong, under the flowers; check 4 must fail.
// Needs three.js r170 and its BufferGeometryUtils in checks/vendor/ (ignored by Git), see AGENTS.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from './vendor/three.module.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';

const page = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? new URL('../index.html', import.meta.url);
const src = readFileSync(page, 'utf8');
const cut = (from, to) => {
  const a = src.indexOf(from), b = src.indexOf(to, a);
  assert.ok(a > 0 && b > a, `section "${from}" not found in the page`);
  return src.slice(a, b);
};
const pure = cut('// ---------- pure', '// ---------- end pure');
const flowers = cut('// ---------- flowers', '// the hair:');
const rand = (a, b) => (a + b) / 2;
const lib = new Function('THREE', 'mergeGeometries', 'rand', `${pure}\n${flowers}\nreturn { crownFor, STYLES: Object.keys(CROWN_BUILDERS) };`)(THREE, mergeGeometries, rand);

const spot = (re, name) => {
  const m = src.match(re);
  assert.ok(m, `${name} position not found in makeKrathong`);
  return { x: Number(m[1]), z: Number(m[3]) };
};
const coin = process.argv.includes('--control-offering') ? { x: 0, z: 0.1 } : spot(/c\.position\.set\(([-\d.]+), ([-\d.]+), ([-\d.]+)\)/, 'coin');
const hair = spot(/h\.position\.set\(([-\d.]+), ([-\d.]+), ([-\d.]+)\)/, 'hair');

const counts = {}, means = {};
for (const style of lib.STYLES) {
  const g = lib.crownFor(style);
  // 1
  assert.ok(g && g.attributes.position && g.attributes.color, `${style}: crown did not merge`);
  const pos = g.attributes.position, col = g.attributes.color;
  counts[style] = pos.count;
  const m = [0, 0, 0];
  let nearCoin = Infinity, nearHair = Infinity;
  for (let i = 0; i < pos.count; i++) {
    m[0] += col.getX(i); m[1] += col.getY(i); m[2] += col.getZ(i);
    const x = pos.getX(i), z = pos.getZ(i);
    nearCoin = Math.min(nearCoin, Math.hypot(x - coin.x, z - coin.z));
    nearHair = Math.min(nearHair, Math.hypot(x - hair.x, z - hair.z));
  }
  means[style] = m.map((v) => v / pos.count);
  // 4
  assert.ok(nearCoin >= 0.05, `${style}: a flower covers the coin (${(nearCoin * 100).toFixed(1)} cm from its centre)`);
  assert.ok(nearHair >= 0.05, `${style}: a flower covers the hair (${(nearHair * 100).toFixed(1)} cm from its centre)`);
  console.log(`${style}: ${pos.count} vertices, mean colour ${means[style].map((v) => v.toFixed(2)).join(' ')}, nearest flower to coin ${(nearCoin * 100).toFixed(1)} cm, to hair ${(nearHair * 100).toFixed(1)} cm`);
}
// 2
assert.equal(new Set(Object.values(counts)).size, lib.STYLES.length, 'two styles have the same shape');
// 3
const [lr, lg, lb] = means.lotus, [jr, jg, jb] = means.jasmine, [mr, , mb] = means.marigold, [, og, ob] = means.orchid;
assert.ok(lr > lb && lb > lg, 'lotus is not pink');
assert.ok(jr > 0.75 && jg > 0.75 && jb > 0.75, 'jasmine is not white');
assert.ok(mr > 0.7 && mb < 0.15, 'marigold is not orange');
assert.ok(ob > og, 'orchid is not purple');
console.log('crown-check: all passed');
