// Guards the camera the owner approved on 2026-11-24 ("keep this camera angle"). Reads the camera code
// from ../index.html and fails if any approved value or behaviour has changed:
//  1. River-bank view: eyes at (0, 0.8, 4.6); 6° down on wide screens; 4° down and turned 8° left on
//     portrait; field of view 48° wide / 64° portrait.
//  2. Krathong spots: on the water at (0, 0, 2.4) wide, (0.35, 0, 2.4) on wide screens under 1200 px,
//     (-0.55, 0, 0.6) portrait; floating 1.6 m / 2.6 m in front of the camera.
//  3. Top view while waiting on the water: the three TOP_VIEW placements.
//  4. After letting go: no focus is set while the journey runs (the camera zooms back out and never
//     follows the Krathong downstream), with the slower 0.9 ease. Changed by the owner the same day:
//     it then rises slowly (RISE: 12 s, up 1.6 m / 1.4 m portrait, back 0.6 m, 6° / 5° more down).
// --control swaps in a camera that follows the Krathong after letting go; check 4 must fail.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? new URL('../index.html', import.meta.url);
let src = readFileSync(page, 'utf8');
if (process.argv.includes('--control')) {
  src = src.replace('    journey.t += dt;\n    if (state', '    journey.t += dt;\n    focus = topFocus.set(journey.k.s.x, 0, journey.k.s.z);\n    if (state');
}
const must = (text, what) => assert.ok(src.includes(text), `camera changed: ${what}\n  expected to find: ${text}`);

// 1
must('const camBase = new THREE.Vector3(0, 0.8, 4.6);', 'river-bank eye position');
must('const lookBase = new THREE.Vector3(0, 0.8 - 10 * Math.tan(THREE.MathUtils.degToRad(6)), 4.6 - 10);', 'wide view 6° down');
must('const lookPortrait = new THREE.Vector3(-10 * Math.sin(THREE.MathUtils.degToRad(8)), 0.8 - 10 * Math.tan(THREE.MathUtils.degToRad(4)), 4.6 - 10 * Math.cos(THREE.MathUtils.degToRad(8)));', 'portrait view 4° down, 8° left');
must('camera.fov = portrait ? 64 : 48;', 'field of view');
must('portrait = w / h < 0.8;', 'portrait threshold');
// 2
must("ANCHOR.set(portrait ? -0.55 : w < 1200 ? 0.35 : 0, 0, portrait ? 0.6 : 2.4);", 'Krathong spot on the water');
must('hoverRight = portrait ? 0 : w < 1200 ? 0.35 : 0.2;', 'floating Krathong sideways offset');
must('addScaledVector(fwd, portrait ? 2.6 : 1.6)', 'floating Krathong distance');
must('addScaledVector(camUp, portrait ? 0.62 : -0.02)', 'floating Krathong height');
// 3
must('wide: { eye: new THREE.Vector3(0, 1.75, 1.45), look: new THREE.Vector3(0, 0, -0.15) },', 'top view, wide');
must('narrow: { eye: new THREE.Vector3(0, 2.6, 2.1), look: new THREE.Vector3(0, 0, 0.6) },', 'top view, wide under 1200 px');
must('portrait: { eye: new THREE.Vector3(0, 3.0, 2.2), look: new THREE.Vector3(0, 0, 0.9) },', 'top view, portrait');
// 4
const a = src.indexOf('  let focus = null;'), b = src.indexOf('  if (focus) {', a);
assert.ok(a > 0 && b > a, 'camera focus block not found');
const block = src.slice(a, b);
const journeyPart = block.slice(block.indexOf('if (journey) {'), block.indexOf('} else if (hero'));
assert.ok(!/focus\s*=/.test(journeyPart), 'camera changed: it follows the Krathong after letting go (it must zoom out and stay wide)');
assert.ok(/else if \(hero && hero\.mode !== 'hover'\) \{\s*focus = topFocus\.copy\(ANCHOR\);/.test(block), 'camera changed: top view while waiting on the water');
must('const ease = 1 - Math.exp(-(journey ? 0.9 : 1.6) * dt);', 'zoom-out speed');
must("const RISE = { seconds: 12, height: { wide: 1.6, portrait: 1.4 }, back: 0.6, tilt: { wide: 6, portrait: 5 } };", 'slow rise after letting go');
must('const s = Math.min(1, journey.t / RISE.seconds), e = s * s * (3 - 2 * s);', 'slow rise easing');
console.log('camera-check: approved camera unchanged');
