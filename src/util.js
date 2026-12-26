import * as T from 'three';
export const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let bump; export function bumpTex() { if (bump) return bump; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < 65536; i++) { const n = 150 + Math.random() * 70 - (Math.random() < 0.03 ? 70 : 0); d.data.set([n, n, n, 255], i * 4); } x.putImageData(d, 0, 0); bump = new T.CanvasTexture(c); bump.wrapS = bump.wrapT = T.RepeatWrapping; bump.repeat.set(22, 22); return bump; }
export function surf(nu, nv, f, closed = true) { const p = [], uv = [], id = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; id.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
  if (closed) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new T.Vector3().fromBufferAttribute(n, a).add(new T.Vector3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g; }
