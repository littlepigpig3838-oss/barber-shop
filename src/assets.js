import * as T from 'three';
const mem = {}; const b64 = id => { const s = atob(document.getElementById(id).textContent.trim()), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
export let PK = null; const tex = {};
export async function loadAssets(on) { const u = b64('a-people'), dv = new DataView(u.buffer), n = dv.getUint32(0, true), hd = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), base = u.buffer.slice(4 + n); const C = { uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array, float32: Float32Array }; const rd = r => new C[r[2]](base, r[0], r[1]);
  for (const k in hd.parts) { const p = hd.parts[k]; for (const f of ['vm', 'uv', 'idx', 'si', 'sw', 'del']) if (p[f]) p[f] = rd(p[f]); for (const e in p.ex) p.ex[e] = p.ex[e].map(rd); } hd.ear = rd(hd.ear); for (const k in hd.people) for (const q in hd.people[k].pos) hd.people[k].pos[q] = rd(hd.people[k].pos[q]); PK = hd;
  const ids = [...document.querySelectorAll('script[data-img]')]; let d = 0; await Promise.all(ids.map(async s => { const im = new Image(); im.src = `data:image/${s.dataset.img};base64,` + s.textContent.trim(); await im.decode(); const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; tex[s.id.slice(2)] = t; s.remove(); on?.(++d / ids.length); })); }
export const img = n => tex[n];
