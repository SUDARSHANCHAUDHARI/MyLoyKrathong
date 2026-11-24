// Regression check for removing a krathong, run against real three.js r170. Cuts `disposeKrathong` out of
// ../index.html and runs it on a krathong-like group: a base mesh with a material array (as the trunk has),
// a wish tag with a texture, the shared flame sprite and a smoke sprite.
//  1. It must not throw. A material array's `.map` is Array.prototype.map, not a texture; calling
//     `.dispose()` on it threw, which left the old krathong removed and the new one never added.
//  2. Only what the Krathong owns is disposed: its wish tag (texture and material) and its smoke sprite's
//     material, both marked userData.owned. The smoke's texture is shared and stays. The shared flame material, the shared trunk materials and the
//     shared leaf material with its leaf texture are never disposed (a shared material with a map was
//     freed by mistake before; the browser then had to rebuild its shader).
// Needs three.js r170 in checks/vendor/ (ignored by Git), see AGENTS.md.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from './vendor/three.module.js';

const page = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? new URL('../index.html', import.meta.url);
const src = readFileSync(page, 'utf8');
const a = src.indexOf('function disposeKrathong');
const b = src.indexOf('\n}\n', a);
assert.ok(a > 0 && b > a, 'disposeKrathong not found in the page');

const flameMat = new THREE.SpriteMaterial(), haloMat = new THREE.SpriteMaterial();
const disposeKrathong = new Function('flameMat', 'haloMat', `${src.slice(a, b + 2)}; return disposeKrathong;`)(flameMat, haloMat);

const disposed = new Set();
const track = (x, name) => { x.addEventListener('dispose', () => disposed.add(name)); return x; };
const trunk = [0, 1, 2].map((i) => track(new THREE.MeshStandardMaterial(), `trunk${i}`));
const tagTex = track(new THREE.Texture(), 'tagTexture');
const tagMat = track(new THREE.MeshStandardMaterial({ map: tagTex }), 'tagMaterial');
tagMat.userData.owned = true; tagTex.userData.owned = true;
const smokeTex = track(new THREE.Texture(), 'smokeTexture');
const smokeMat = track(new THREE.SpriteMaterial({ map: smokeTex }), 'smokeMaterial');
smokeMat.userData.owned = true;
const leafTex = track(new THREE.Texture(), 'leafTexture');
const leafMat = track(new THREE.MeshPhysicalMaterial({ map: leafTex }), 'leafMaterial');
track(flameMat, 'flameMaterial');

const g = new THREE.Group();
g.add(new THREE.Mesh(new THREE.CylinderGeometry(), trunk));
g.add(new THREE.Mesh(new THREE.PlaneGeometry(), tagMat));
g.add(new THREE.Sprite(flameMat), new THREE.Sprite(smokeMat));
g.add(new THREE.Mesh(new THREE.BufferGeometry(), leafMat));

assert.doesNotThrow(() => disposeKrathong(g), 'disposeKrathong threw');
for (const name of ['tagTexture', 'tagMaterial', 'smokeMaterial']) assert.ok(disposed.has(name), `${name} was not disposed`);
for (const name of ['trunk0', 'trunk1', 'trunk2', 'flameMaterial', 'leafMaterial', 'leafTexture', 'smokeTexture']) assert.ok(!disposed.has(name), `shared ${name} was disposed`);
console.log('dispose-check: all passed');
