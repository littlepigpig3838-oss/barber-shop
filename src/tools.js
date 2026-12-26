import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RG } from './hair.js';
import { COLORS } from './story.js';
export const LENS = [0.06, 0.09, 0.12, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2.0, 2.2];
const P = d => `<path d="${d}"/>`;
export const TOOLS = [
  { id: 'spray', n: '噴水', r: 0.42, at: 0, tip: '按住噴濕頭髮，濕剪才整齊', ic: P('M9 11h7l2 4v13H7V15zM10 11V7h5v4M15 7l4-1M22 4l2-1M22 7h3M22 10l2 1M7 20h11') },
  { id: 'clipper', n: '電剪', r: 0.27, at: 0, len: [0.06, 0.5], tip: '按住拖過去，推到設定長度', ic: P('M11 4h10v4H11zM12 8h8l1 5-2 14h-6L11 13zM13 2v2M16 2v2M19 2v2M16 14v5') },
  { id: 'scissor', n: '剪刀', r: 0.3, at: 0, len: [0.2, 2.2], tip: '點一下剪一刀，按住連續剪', ic: P('M8 3l10 17M22 3L12 20') + '<circle cx="9.500" cy="24" r="3.800"/><circle cx="20.500" cy="24" r="3.800"/>' },
  { id: 'finger', n: '夾剪', r: 0.42, at: 1, len: [0.2, 2.2], tip: '按住夾起一撮，放開剪齊', ic: P('M3 17h17a3 3 0 0 1 0 6H8M3 12h20a2.500 2.500 0 0 1 0 5M9 9V3M13 9V2M17 9V3M9 26v2M13 26v2M17 26v2') },
  { id: 'thin', n: '打薄剪', r: 0.34, at: 3, tip: '點擊減少髮量，不影響長度', ic: P('M8 3l10 17M22 3L12 20M10 4l2-1M12 7l2-1M13.500 10l2-1M15 13l2-1') + '<circle cx="9.500" cy="24" r="3.800"/><circle cx="20.500" cy="24" r="3.800"/>' },
  { id: 'comb', n: '梳子', r: 0.46, at: 0, tip: '按住往想要的方向拖', ic: P('M4 7h24v6H4zM7 13v11M11 13v11M15 13v11M19 13v11M23 13v11M27 13v11') },
  { id: 'dye', n: '染劑', r: 0.36, at: 10, tip: '選顏色後塗上去', ic: P('M20 3l7 7-9 9-7-7zM11 12l-6 9 5 5 8-7M5 21l-2 7 7-2') },
  { id: 'wax', n: '髮蠟', r: 0.52, at: 4, tip: '按住抓立頭髮', ic: P('M5 13h22v12H5zM7 8h18v5H7zM11 18h10') },
  { id: 'dryer', n: '吹風機', r: 0.6, at: 0, tip: '按住吹乾，頭髮會變蓬', ic: P('M8 7h13a6 6 0 0 1 0 12H8zM8 9H4v8h4M16 19l2 9h-5l-2-9M20 13h3') },
  { id: 'foam', n: '刮鬍泡', r: 0.4, at: 2, tip: '先把泡沫塗滿鬍子', ic: P('M11 13h9v15h-9zM12 13V9h7v4M14 9V6h6M4 8a3 3 0 0 1 5-2 2.500 2.500 0 0 1 1 5H5a2 2 0 0 1-1-3') },
  { id: 'razor', n: '剃刀', r: 0.25, at: 2, tip: '順著泡沫刮，沒泡沫會痛', ic: P('M5 5l15 12-3 4L4 9zM18 19l9 8M20 17l8 7') },
  { id: 'vac', n: '吸頭機', r: 0.55, at: 0, tip: '吸掉頭上和脖子的碎髮', ic: P('M9 16h14l3 6H6zM16 16V9a5 5 0 0 1 10 0v2M9 25v3M14 25v3M19 25v3M24 25v2') },
  { id: 'grow', n: '生髮水', r: 0.3, at: 1, tip: '剪壞才用，把頭髮長回來（每位客人 50 元）', ic: P('M12 12h9v16h-9zM14 12V8h5v4M14 4h5v4h-5zM16.500 25v-7M13.500 20l3-3 3 3') },
];

export function toolModels() {
  const st = new T.MeshStandardMaterial({ color: 0xd2d6da, roughness: 0.2, metalness: 1 }), bk = new T.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.4 }), rd = new T.MeshStandardMaterial({ color: 0xcf222b, roughness: 0.35 }), wh = new T.MeshStandardMaterial({ color: 0xf2f3f3, roughness: 0.4 }), cl = new T.MeshPhysicalMaterial({ color: 0x9fd4ee, transparent: true, opacity: 0.6, roughness: 0.08 }), skin = new T.MeshStandardMaterial({ color: 0xe0a98a, roughness: 0.6 });
  const o = {}, G = id => (o[id] = new T.Group()); const m = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; g.add(q); return q; }; const B = (a, b, c, r = 0.03) => new RoundedBoxGeometry(a, b, c, 3, r), C = (a, b, h, s = 24) => new T.CylinderGeometry(a, b, h, s);
  // 所有模型：工作端在原點，握把往右下
  const sc = (id, teeth) => { const g = G(id); g.blades = [-1, 1].map(s => { const b = new T.Group(); b.position.set(0, -0.85, 0); g.add(b); const sh = new T.Shape(); sh.moveTo(-0.055, 0); sh.lineTo(0.055, 0); sh.lineTo(0.012 * s, 0.95); sh.lineTo(0, 0.95); m(b, new T.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }), st, 0, 0, s * 0.02); if (teeth) for (let i = 0; i < 12; i++) m(b, B(0.07, 0.02, 0.02, 0.004), bk, s * 0.03, 0.2 + i * 0.055, s * 0.02 + 0.03); m(b, C(0.03, 0.038, 0.65, 10), st, s * 0.09, -0.31, s * 0.02, 0, 0, s * 0.28); m(b, new T.TorusGeometry(0.15, 0.036, 10, 26), s > 0 ? rd : bk, s * 0.24, -0.74, s * 0.02); return b; }); m(g, C(0.045, 0.045, 0.1, 14), bk, 0, -0.85, 0, Math.PI / 2); g.rotation.z = 0.7; }; sc('scissor'); sc('thin', true);
  let g = G('clipper'); m(g, B(0.42, 0.14, 0.12, 0.02), st, 0, -0.07, 0); for (let i = 0; i < 11; i++) m(g, B(0.014, 0.09, 0.08, 0.004), st, -0.19 + i * 0.038, 0.02, 0); m(g, B(0.46, 0.5, 0.3, 0.08), bk, 0, -0.38, 0); m(g, B(0.4, 1.05, 0.32, 0.13), rd, 0, -1.05, 0); m(g, B(0.1, 0.24, 0.05, 0.02), bk, 0, -0.85, 0.16); m(g, C(0.04, 0.04, 0.6, 10), bk, 0, -1.8, 0); g.rotation.z = 0.65;
  g = G('comb'); m(g, B(1.5, 0.16, 0.05, 0.02), bk, 0, -0.42, 0); for (let i = 0; i < 34; i++) m(g, B(0.016, 0.38, 0.03, 0.005), bk, -0.72 + i * 0.0435, -0.17, 0); g.rotation.z = 0.25;
  g = G('spray'); m(g, C(0.3, 0.34, 0.9), cl, 0.55, -1.0, 0); m(g, C(0.1, 0.26, 0.25), cl, 0.55, -0.45, 0); m(g, B(0.5, 0.17, 0.2, 0.05), rd, 0.45, -0.18, 0); m(g, B(0.06, 0.36, 0.1, 0.02), rd, 0.28, -0.4, 0, 0, 0, 0.3); m(g, C(0.05, 0.06, 0.1, 12), wh, 0.17, -0.17, 0, 0, 0, Math.PI / 2);
  g = G('dryer'); m(g, C(0.34, 0.27, 1.15), rd, 0.95, -0.55, 0.1, 0, 0, Math.PI / 2 - 0.45); m(g, C(0.29, 0.22, 0.35), bk, 0.32, -0.25, 0.1, 0, 0, Math.PI / 2 - 0.45); m(g, B(0.26, 1.0, 0.24, 0.09), bk, 1.3, -1.25, 0.1, 0, 0, 0.12);
  g = G('vac'); m(g, C(0.42, 0.16, 0.45, 28), bk, 0, -0.1, 0, 0.5, 0, 0.6); g.children[0].rotation.set(Math.PI, 0, -0.5); m(g, C(0.42, 0.42, 0.06, 28), rd, -0.1, 0.1, 0, 0, 0, 0.6); const cv = new T.CatmullRomCurve3([[0.1, -0.3, 0], [0.6, -0.9, 0.1], [1.5, -1.2, 0.2], [2.2, -2.4, 0.2]].map(p => new T.Vector3(...p))); m(g, new T.TubeGeometry(cv, 40, 0.14, 12), new T.MeshStandardMaterial({ color: 0x5a5f65, roughness: 0.6 }), 0, 0, 0);
  g = G('foam'); m(g, C(0.05, 0.13, 0.32, 16), wh, 0.12, -0.12, 0, 0, 0, 0.8); m(g, C(0.13, 0.1, 0.6, 20), bk, 0.45, -0.42, 0, 0, 0, 0.8);
  g = G('razor'); m(g, B(0.3, 0.12, 0.03, 0.01), st, 0, -0.03, 0); m(g, B(0.34, 0.07, 0.06, 0.02), rd, 0, -0.1, 0); m(g, C(0.045, 0.055, 0.95, 14), bk, 0.34, -0.48, 0.05, 0, 0, 0.72);
  g = G('dye'); m(g, B(0.26, 0.3, 0.08, 0.03), wh, 0.08, -0.1, 0, 0, 0, 0.7); g.tipM = new T.MeshStandardMaterial({ roughness: 0.3 }); m(g, B(0.27, 0.12, 0.1, 0.03), g.tipM, 0.0, -0.02, 0, 0, 0, 0.7); m(g, C(0.04, 0.05, 0.9, 12), bk, 0.5, -0.5, 0, 0, 0, 0.8);
  g = G('wax'); m(g, C(0.32, 0.32, 0.28), rd, 0.6, -0.6, 0.1, 0.4); m(g, C(0.28, 0.28, 0.02), wh, 0.6, -0.46, 0.16, 0.4); for (let i = 0; i < 3; i++) m(g, new T.CapsuleGeometry(0.06, 0.42, 6, 12), skin, 0.05 + i * 0.13, -0.2 - i * 0.02, 0, 0.3, 0, 0.35);
  g = G('finger'); for (let i = 0; i < 2; i++) m(g, new T.CapsuleGeometry(0.085, 0.85, 8, 14), skin, 0.35, -0.1 - i * 0.2, i * 0.16, 0, 0, Math.PI / 2 - 0.12); m(g, B(0.5, 0.5, 0.3, 0.12), skin, 1.0, -0.3, 0.05, 0, 0, -0.1); g.sc = o.scissor.clone(); g.sc.position.set(-0.35, 0.12, 0.2); g.add(g.sc);
  g = G('grow'); m(g, C(0.17, 0.17, 0.65), new T.MeshPhysicalMaterial({ color: 0x3fae74, transparent: true, opacity: 0.7, roughness: 0.1 }), 0.4, -0.6, 0); m(g, C(0.07, 0.07, 0.2), wh, 0.4, -0.18, 0); m(g, B(0.3, 0.1, 0.1), wh, 0.3, -0.06, 0);
  return o;
}

const cl01 = x => Math.max(0, Math.min(1, x));
export class Job {
  constructor(hair, v) { this.h = hair; this.v = v; const n = hair.n; this.goal = new Float32Array(n); this.w = 1; for (const i of hair.scalpIds) this.goal[i] = v.goal[RG[hair.reg[i]]]; this.gc = new Float32Array(n * 3); const o = [0, 0, 0]; for (let i = 0; i < n; i++) { hair.combVec(i, v.comb || 'front', o); this.gc.set(o, i * 3); } this.base = null; this.bits = 0; this.over = 0; this.growUsed = false; this.start = this.measure(); this.base = this.start; this.cur = this.measure(); }
  sc(i) { const L = this.h.len[i], G = this.goal[i]; return cl01(1.3 - Math.abs(L - G) / (0.03 + 0.28 * G)); }
  measure() { const h = this.h, v = this.v, s = {}, c = {}; let over = 0, dg = 0, dgn = 0, dbad = 0, cb = 0, cn = 0, wt = 0; const th = {}, tn = {}, tb = [0, 0]; for (const r of RG) s[r] = c[r] = th[r] = 0;
    for (const i of h.scalpIds) { const r = RG[h.reg[i]]; c[r]++; s[r] += this.sc(i); if (h.len[i] < this.goal[i] * 0.62 - 0.01) over++; wt += h.wet[i]; const thin = h.thin[i] < 3; if (thin) th[r]++; if (v.thin && !v.thin.includes(r) && h.thin[i] < 2) tb[0]++;
      const want = v.dye && v.dyeOn.includes(r), has = h.dye[i] && h.dyeA[i] > 0.55; if (want) { dgn++; if (has && h.dye[i] === COLORS[v.dye]) dg++; } else if (has) dbad++;
      if (v.comb && h.reg[i] < 2 && this.goal[i] > 0.25) { cn++; const k = i * 3; cb += v.comb === 'up' ? h.lift[i] : cl01((h.comb[k] * this.gc[k] + h.comb[k + 1] * this.gc[k + 1] + h.comb[k + 2] * this.gc[k + 2]) * 1.25) * (1 - cl01(h.lift[i] * 1.5 - 0.5)); } }
    const reg = {}; let tot = 0; for (const r of RG) { const raw = s[r] / c[r], b = this.base ? this.base.raw[r] : 0; reg[r] = this.base ? cl01((raw - b * 0.85) / (0.93 - b * 0.85)) : raw; s[r] = raw; tot += reg[r] * c[r]; }
    const out = { raw: s, reg, cut: tot / h.scalpIds.length, over: over / h.scalpIds.length, dry: 1 - cl01(wt / h.scalpIds.length * 1.3 - 0.05), clean: 1 - cl01(this.bits / 220) };
    if (v.dye) out.dye = cl01(dg / dgn * 1.08 - dbad / h.scalpIds.length * 1.5); else if (dbad) out.dyeBad = dbad / h.scalpIds.length; if (cn) out.comb = cl01(cb / cn * 1.18 - 0.08); if (v.shave) { let k = 0; for (const i of h.beardIds) k += h.len[i] < 0.015 && h.foam[i] < 0.3 ? 1 : 0; out.beard = cl01(k / h.beardIds.length * 1.04); }
    if (v.thin) { let a = 0, b = 0; for (const r of v.thin) { a += th[r]; b += c[r]; } out.thin = cl01(a / b / 0.6); } return this.cur = out; }
  // 收工修邊：已達標的部位修到乾淨，沒做好的維持原樣
  polish() { const h = this.h, v = this.v, m = this.cur; for (const i of h.scalpIds) { const r = RG[h.reg[i]], G = this.goal[i]; if (m.reg[r] > 0.84 && h.len[i] > G * 1.05) h.len[i] = G * (0.97 + h.sd[i * 4] * 0.06); if (v.dye && m.dye > 0.8) { const w = v.dyeOn.includes(r); h.dye[i] = w ? COLORS[v.dye] : null; h.dyeA[i] = w ? 1 : 0; } if (v.comb && m.comb > 0.75 && h.reg[i] < 2) { for (let k = 0; k < 3; k++) h.comb[i * 3 + k] = this.gc[i * 3 + k]; h.lift[i] = v.comb === 'up' ? 1 : 0.03; } if (m.dry > 0.8) h.wet[i] = 0; } if (v.shave && m.beard > 0.8) for (const i of h.beardIds) { h.len[i] = 0; h.foam[i] = 0; } h.refresh(h.all); }
  score() { const m = this.measure(); const p = [['cut', 6], ['comb', 1.2], ['dye', 2], ['beard', 1.6], ['thin', 0.9], ['dry', 0.8], ['clean', 0.7]]; let a = 0, b = 0; for (const [k, w] of p) if (m[k] !== undefined) { a += m[k] * w; b += w; } return cl01(a / b - m.over * 0.6 - (m.dyeBad || 0) * 0.5); }
  // 下一步建議
  next() { const m = this.cur, v = this.v, h = this.h; const L = { front: '瀏海', top: '頭頂', side: '兩側', back: '後腦', nape: '後頸' }, cm = x => +(x * 10).toFixed(1); const wet = 1 - m.dry; if (m.cut < 0.25 && m.dry > 0.6) return { tool: 'spray', t: '先把整頭噴濕，剪起來才整齊' };
    for (const r of ['nape', 'back', 'side', 'top', 'front']) if (m.reg[r] < 0.9) { const g = v.goal[r], k = RG.indexOf(r); let lg = 0, sh = 0, c = 0; for (const i of h.scalpIds) if (h.reg[i] === k) { c++; if (h.len[i] > g * 1.12 + 0.02) lg++; else if (h.len[i] < g * 0.86 - 0.01) sh++; } if (lg / c < 0.03) { if (sh / c > 0.12 && this.canGrow) return { tool: 'grow', reg: r, t: `${L[r]}剪太短了，用生髮水長回來` }; continue; } return { tool: g <= 0.3 ? 'clipper' : 'scissor', len: g, reg: r, t: `${L[r]}留 ${cm(g)} 公分，用${g <= 0.3 ? '電剪' : '剪刀'}` }; }
    if (m.thin !== undefined && m.thin < 0.85) return { tool: 'thin', reg: v.thin[0], t: `${v.thin.map(r => L[r]).join('、')}打薄一點` }; if (m.dye !== undefined && m.dye < 0.93) return { tool: 'dye', dye: v.dye, t: `${v.dyeOn.length > 3 ? '整頭' : v.dyeOn.map(r => L[r]).join('、')}染${COLORS[v.dye].n}` };
    if (m.beard !== undefined && m.beard < 0.88) { let f = 0, left = 0; for (const i of h.beardIds) if (h.len[i] > 0.015 || h.foam[i] > 0.3) { left++; if (h.foam[i] > 0.4) f++; } const F = left ? f / left : 1; if (F > 0.7) this.shaving = 1; else if (F < 0.12) this.shaving = 0; return this.shaving ? { tool: 'razor', t: '用剃刀把泡沫刮乾淨' } : { tool: 'foam', t: '轉到正面，把刮鬍泡塗在鬍子上' }; }
    if (m.dry < 0.85) return { tool: 'dryer', t: '把頭髮吹乾' }; const dir = { back: '從額頭往後梳', left: '頭頂往客人的左邊梳', right: '頭頂往客人的右邊梳', front: '頭頂往前梳，瀏海放下', part: '從中間往兩邊梳', up: '用髮蠟把頭頂抓立' }; if (m.comb !== undefined && m.comb < (v.comb === 'up' ? 0.95 : 0.85)) return { tool: v.comb === 'up' ? 'wax' : 'comb', t: dir[v.comb] };
    if (m.clean < 0.9) return { tool: 'vac', t: '用吸頭機吸掉碎髮' }; return { done: 1, t: '都好了，可以收工' }; }
}

// 對一群髮絲施作工具；回傳 {cut:[...], pain}
export function apply(tool, h, job, sel, ctx) {
  const ids = sel.ids, out = { cut: [], pain: 0, touched: ids.length }, dt = ctx.dt; const L = ctx.len;
  const cut = (i, to) => { if (h.kind[i] === 0 && h.len[i] > to + 0.004) { const d = h.len[i] - to; h.len[i] = to; out.cut.push([i, d]); } };
  switch (tool) {
    case 'clipper': for (const i of ids) if (h.kind[i] === 0) cut(i, L * (0.96 + h.sd[i * 4] * 0.08)); break;
    case 'scissor': for (const i of ids) { const dry = 1 - h.wet[i]; cut(i, L * (1 + (h.sd[i * 4 + 1] - 0.5) * (0.05 + dry * 0.3))); } break;
    case 'finger': for (const i of ids) cut(i, L * (0.985 + h.sd[i * 4] * 0.03)); break;
    case 'thin': for (const i of ids) if (h.thin[i] > 1 && Math.random() < 0.3) { h.thin[i]--; out.cut.push([i, 0.12]); } break;
    case 'spray': for (const i of ids) if (h.kind[i] !== 2) h.wet[i] = Math.min(1, h.wet[i] + dt * 3.4); break;
    case 'dryer': { const k = dt * (ctx.fast ? 3 : 1.5); for (const i of ids) { h.wet[i] = Math.max(0, h.wet[i] - k); } break; }
    case 'comb': { const d = ctx.dir; if (!d) break; for (const i of ids) { if (h.kind[i] !== 0) continue; const k = i * 3, nx = h.nr[k], ny = h.nr[k + 1], nz = h.nr[k + 2], q = d.x * nx + d.y * ny + d.z * nz; let x = d.x - nx * q, y = d.y - ny * q, z = d.z - nz * q; const l = Math.hypot(x, y, z); if (l < 0.25) continue; x /= l; y /= l; z /= l; const a = 0.38; x = h.comb[k] * (1 - a) + x * a; y = h.comb[k + 1] * (1 - a) + y * a; z = h.comb[k + 2] * (1 - a) + z * a; const m = Math.hypot(x, y, z) || 1; h.comb[k] = x / m; h.comb[k + 1] = y / m; h.comb[k + 2] = z / m; h.lift[i] *= 0.8; } break; }
    case 'wax': for (const i of ids) if (h.kind[i] === 0) h.lift[i] = Math.min(1, h.lift[i] + dt * 5); break;
    case 'dye': for (const i of ids) if (h.kind[i] === 0) { const c = COLORS[ctx.dye]; if (h.dye[i] !== c) { h.dyeA[i] = Math.min(h.dyeA[i], 0.2); h.dye[i] = c; } h.dyeA[i] = Math.min(1, h.dyeA[i] + dt * 4); } break;
    case 'foam': for (const i of ids) if (h.kind[i] === 1) h.foam[i] = Math.min(1, h.foam[i] + dt * 5); break;
    case 'razor': for (const i of ids) if (h.kind[i] === 1) { if (h.len[i] > 0.015 && h.foam[i] < 0.25) out.pain++; if (h.len[i] > 0.015) { h.len[i] = 0; } h.foam[i] = 0; } break;
    case 'grow': for (const i of ids) if (h.kind[i] === 0) { h.len[i] = Math.min(h.init[i], h.len[i] + dt * 1.6); h.thin[i] = 3; } break;
  } return out; }
