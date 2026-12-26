import * as T from 'three';
import { smooth } from './util.js';
export const RG = ['front', 'top', 'side', 'back', 'nape'];
const K = 9, TW = 128 * (K + 1), SUB = 3;
const keys = (a, k) => { for (let i = 1; i < k.length; i++) if (a <= k[i][0]) { const t = (a - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * t; } return k[k.length - 1][1]; };
const HL = [[0, 0.6], [0.45, 0.6], [0.8, 0.42], [1.1, 0.16], [1.3, -0.2], [1.42, -0.27], [1.52, 0.2], [1.8, 0.2], [1.98, -0.1], [2.25, -0.5], [Math.PI, -0.66]];
const BD = [[0, -0.43], [0.27, -0.45], [0.42, -0.7], [0.8, -0.62], [1.15, -0.4], [1.42, -0.24]];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function regionOf(x, y, z) { const a = Math.abs(Math.atan2(x, z)); if (y > 0.7) return z > 0.2 ? 0 : 1; if (a < 1.0) return 0; if (a < 2.2) return 2; return y < -0.2 ? 4 : y > 0.62 ? 1 : 3; }

const VERT = `
precision highp sampler2D; uniform sampler2D uPts; uniform float uTime,uWidth; uniform vec4 uWind; uniform vec3 uWindD; uniform float uOpen,uBrow,uBw;
attribute vec3 aRoot,aN,aDl; attribute vec4 aCol,aMisc,aSeed; attribute vec2 aT; attribute float aSub;
varying vec3 vN,vTg,vCol; varying vec2 vUv; varying float vWet,vGl,vLen,vS; 
vec3 pt(int j){ int id=gl_InstanceID; return texelFetch(uPts,ivec2((id%128)*${K + 1}+j,id/128),0).xyz; }
vec3 hairPos(out vec3 tg){
  float t=aT.x*${K}.; int j=int(min(t,${K - 1}.+.0)); vec3 a=pt(j),b=pt(j+1); vec3 p=mix(a,b,t-float(j));
  vec3 a0=pt(max(j-1,0)),b1=pt(min(j+2,${K})); tg=normalize(mix(b-a0,b1-a,t-float(j))+vec3(1e-5));
  float L=aMisc.z; vec3 sd=normalize(cross(tg,aN)+vec3(1e-4)); 
  float r1=fract(aSeed.x*(aSub*3.7+1.3)*17.)-.5,r2=fract(aSeed.y*(aSub*2.1+1.7)*23.)-.5; float sp=.035+.05*aT.x*min(L,1.);
  p+=sd*r1*sp*2.+aN*r2*sp*aT.x;
  if(aMisc.w>.01){ float ph=aT.x*min(L,2.2)*8.5+aSeed.x*6.28; float am=aMisc.w*.085*smoothstep(0.,.3,aT.x)*min(1.,L*1.6); p+=(sd*sin(ph)+aN*(cos(ph)+.6))*am; tg=normalize(tg+(sd*cos(ph)-aN*sin(ph))*aMisc.w*.75); }
  float wd=uWind.w*exp(-dot(p-uWind.xyz,p-uWind.xyz)/.5)*aT.x*min(L,1.2); p+=(uWindD*.35+vec3(sin(uTime*31.+aSeed.x*40.),cos(uTime*27.+aSeed.y*50.),sin(uTime*23.+aSeed.z*30.))*.14)*wd;
  p+=sin(uTime*1.3+aSeed.x*6.)*.004*aT.x*L*vec3(1.,0.,1.);
  return p+aDl*(aMisc.x>1.5?uBrow:uOpen); }
float wid(){ return min(uWidth,aMisc.x>1.5?.0062:9.)*(1.-.75*pow(aT.x,3.))*(aSub<aMisc.y?1.:0.)*(aMisc.z<.004?0.:1.)*(.7+.6*aSeed.w)*(aMisc.x>1.5?uBw:1.); }`;
const FRAG = `
uniform vec3 uKeyD,uKeyC,uFillD,uFillC,uAmb,uRimD,uRimC; uniform float uGuide;
varying vec3 vN,vTg,vCol; varying vec2 vUv; varying float vWet,vGl,vLen,vS;
float kk(vec3 t,vec3 l,vec3 v,float e){ vec3 h=normalize(l+v); float d=dot(t,h); return pow(max(0.,1.-d*d),e*.5); }
vec3 lt(vec3 W,vec3 C,vec3 n,vec3 t,vec3 t1,vec3 t2,vec3 v,vec3 c,float ao){ vec3 D=normalize((viewMatrix*vec4(W,0.)).xyz); float w=dot(n,D),df=clamp((w+.35)/1.35,0.,1.),s=clamp(w*1.6+.25,0.,1.),sn=sqrt(max(0.,1.-pow(dot(t,D),2.)));
  return C*ao*(c*df*(.45+.55*sn)*.9+s*((.028+.07*vGl+.09*vWet)*kk(t1,D,v,90.+120.*vWet)+(c*.55+.008)*kk(t2,D,v,22.))); }
void main(){
  vec3 n=normalize(vN),t=normalize(vTg),v=vec3(0.,0.,1.);
  float rs=vS-.5; vec3 t1=normalize(t+n*(.12+rs*.16)),t2=normalize(t-n*(.1-rs*.2));
  float ao=mix(.38,1.,smoothstep(0.,.75,vUv.x*min(1.,vLen*3.+.35)))*(.72+.45*vS);
  vec3 c=vCol*(1.-.5*vWet); c*=mix(1.,.62,smoothstep(.12,.4,c.g)); vec3 o=c*uAmb*ao; 
  o+=lt(uKeyD,uKeyC,n,t,t1,t2,v,c,ao)+lt(uFillD,uFillC,n,t,t1,t2,v,c,ao)+lt(uRimD,uRimC,n,t,t1,t2,v,c,ao);
  gl_FragColor=vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const hairLight = { uKeyD: { value: new T.Vector3(0, 1, 0) }, uKeyC: { value: new T.Color() }, uFillD: { value: new T.Vector3(0, 0, 1) }, uFillC: { value: new T.Color() }, uRimD: { value: new T.Vector3(0, 0, -1) }, uRimC: { value: new T.Color() }, uAmb: { value: new T.Color() } };
export const LDIR = { key: new T.Vector3(), fill: new T.Vector3(), rim: new T.Vector3() };

export class Hair {
  constructor(head, face, init, beardLen) {
    seed = 7; this.head = head; const P = head.P, MY = P.my; this.P = P; const R = head.radius; const rec = [], G = Math.PI * (3 - Math.sqrt(5));
    const nrm = (x, y, z) => { const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const e = 0.03, p = (a, b, c) => { const q = Math.hypot(a, b, c); a /= q; b /= q; c /= q; const r = R(a, b, c); return new T.Vector3(a * r, b * r, c * r); };
      const up = Math.abs(y) > 0.9 ? [0, 0, 1] : [0, 1, 0]; const t = new T.Vector3(...up).cross(new T.Vector3(x, y, z)).normalize(), b = new T.Vector3(x, y, z).cross(t);
      const n = p(x + t.x * e, y + t.y * e, z + t.z * e).sub(p(x - t.x * e, y - t.y * e, z - t.z * e)).cross(p(x + b.x * e, y + b.y * e, z + b.z * e).sub(p(x - b.x * e, y - b.y * e, z - b.z * e))).normalize(); return n.dot(new T.Vector3(x, y, z)) < 0 ? n.negate() : n; };
    const put = (x, y, z, kind) => { const r = R(x, y, z); rec.push([x * r, y * r, z * r, nrm(x, y, z), kind]); };
    const fib = (N, f) => { for (let i = 0; i < N; i++) { let y = 1 - 2 * (i + 0.5) / N; const q = Math.sqrt(1 - y * y), a = i * G + rnd() * 0.02; const x = q * Math.sin(a), z = q * Math.cos(a), r = R(x, y, z); f(x, y, z, x * r, y * r, z * r); } };
    this.hairline = (X, Y, Z) => { const a = Math.abs(Math.atan2(X, Z)); return Y - keys(a, HL) - (P.recede || 0) * smooth(1.1, 0.6, a) * (0.8 + smooth(0.15, 0.5, a) * 0.7); };
    fib(34000, (x, y, z, X, Y, Z) => { const h = this.hairline(X, Y, Z) + (rnd() - 0.5) * 0.05; if (h > 0 && X * X + Y * Y + Z * Z > 0.3 && Y > -0.8 && !(P.age > 0.9 && Y > 0.8 && rnd() < 0.3)) put(x, y, z, 0); });
    if (beardLen) fib(42000, (x, y, z, X, Y, Z) => { const a = Math.abs(Math.atan2(X, Z)); if (Z < 0.05 || a > 1.42 || Y > keys(a, BD) + (rnd() - 0.5) * 0.05 || Y < -1.06 + a * 0.25) return;
      if ((X / 0.255) ** 2 + ((Y - MY + 0.01) / 0.115) ** 2 < 1) return; put(x, y, z, 1); });
    const nb = P.kid ? 90 : P.male ? 150 : 110; for (const s of [-1, 1]) for (let i = 0; i < nb; i++) { const t = i / nb, X = s * (P.eyeX * 0.42 + 0.36 * t), Y = P.browY - 0.03 + 0.055 * Math.sin(Math.min(1, t * 1.5) * 1.7) - 0.05 * t * t + (rnd() - 0.5) * 0.034 * (P.brow || 1) * (1 - t * 0.6), l = Math.hypot(X, Y, 0.74 - t * 0.14); put(X / l, Y / l, (0.74 - t * 0.14) / l, 2); }
    for (let i = rec.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [rec[i], rec[j]] = [rec[j], rec[i]]; }
    const n = this.n = rec.length, F = k => new Float32Array(n * k);
    Object.assign(this, { root: F(3), nr: F(3), kind: new Uint8Array(n), reg: new Uint8Array(n), len: F(1), disp: F(1), comb: F(3), lift: F(1), wet: F(1), dye: new Array(n).fill(null), dyeA: F(1), thin: F(1).fill(SUB), foam: F(1), hold: F(1), gloss: F(1), grey: new Uint8Array(n), sd: F(4) });
    const dl = F(3), col = this.col = F(4), misc = this.misc = F(4); this.pts = new Float32Array(TW * Math.ceil(n / 128) * 4);
    this.scalpIds = []; this.beardIds = [];
    rec.forEach((r, i) => { this.root.set(r.slice(0, 3), i * 3); this.nr.set(r[3].toArray(), i * 3); const k = this.kind[i] = r[4]; this.sd.set([rnd(), rnd(), rnd(), rnd()], i * 4); this.grey[i] = rnd() < (P.grey || 0) ? 1 : 0;
      if (k === 0) { this.reg[i] = regionOf(r[0], r[1], r[2]); this.scalpIds.push(i); this.len[i] = init[RG[this.reg[i]]] * (0.9 + rnd() * 0.2); } else { this.reg[i] = 9; if (k === 1) { this.beardIds.push(i); this.len[i] = beardLen * (0.75 + rnd() * 0.5); } else this.len[i] = 0.075; }
      misc[i * 4] = k; if (k) dl.set(head.delta(r[0], r[1], r[2], k), i * 3); misc[i * 4 + 3] = k === 0 && P.curl ? 1 : 0; });
    this.init = this.len.slice(); this.neighbors(); this.long = init.front > 1.25; this.setComb('messy'); 
    // 幾何：每個實例三根細髮帶
    const g = this.geo = new T.InstancedBufferGeometry(), t = [], sub = [], id = []; for (let s = 0; s < SUB; s++) for (let j = 0; j <= K; j++) { const b = t.length / 2; t.push(j / K, -1, j / K, 1); sub.push(s, s); if (j < K) id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(sub.length * 3), 3)); g.setAttribute('aT', new T.Float32BufferAttribute(t, 2)); g.setAttribute('aSub', new T.Float32BufferAttribute(sub, 1)); g.setIndex(id);
    const ia = (nm, a, s) => { const q = new T.InstancedBufferAttribute(a, s); g.setAttribute(nm, q); return q; };
    ia('aRoot', this.root, 3); ia('aN', this.nr, 3); ia('aDl', dl, 3); ia('aSeed', this.sd, 4); this.aCol = ia('aCol', col, 4); this.aMisc = ia('aMisc', misc, 4); g.instanceCount = n;
    this.tex = new T.DataTexture(this.pts, TW, Math.ceil(n / 128), T.RGBAFormat, T.FloatType);
    this.u = { ...face, uPts: { value: this.tex }, uTime: { value: 0 }, uWidth: { value: 0.0048 }, uWind: { value: new T.Vector4() }, uWindD: { value: new T.Vector3() }, uGuide: { value: 0 }, uBw: { value: P.male ? 0.5 : 0.36 }, ...hairLight };
    const mat = new T.ShaderMaterial({ uniforms: this.u, side: T.DoubleSide, vertexShader: VERT + `
      void main(){ vec3 tg; vec3 p=hairPos(tg); vec4 mv=modelViewMatrix*vec4(p,1.); vec3 tv=normalize((modelViewMatrix*vec4(tg,0.)).xyz); vec3 sd=normalize(cross(tv,vec3(0.,0.,1.))+vec3(1e-5));
      float px=length(mv.xyz)*.00042; mv.xyz+=sd*aT.y*max(wid(),wid()>0.?px:0.); vec3 od=normalize(mix(aN,normalize(p-vec3(0.,.1,-.1)),.6)); vN=normalize((modelViewMatrix*vec4(od,0.)).xyz)+sd*aT.y*.35; vTg=tv; vUv=aT; vCol=aCol.rgb*(.8+.4*fract(aSeed.z+aSub*.37)); vWet=aCol.a; vGl=clamp(aMisc.w<0.?0.:0.,0.,1.); vLen=aMisc.z; vS=fract(aSeed.y+aSub*.61); vGl=fract(aSeed.w)*.4; gl_Position=projectionMatrix*mv; }`, fragmentShader: FRAG });
    this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
    const dm = new T.MeshDepthMaterial({ side: T.DoubleSide }); dm.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', 'vec3 tg; vec3 transformed=hairPos(tg);')
      .replace('#include <project_vertex>', `vec4 mvPosition=modelViewMatrix*vec4(transformed,1.); vec3 tv=normalize((modelViewMatrix*vec4(tg,0.)).xyz); mvPosition.xyz+=normalize(cross(tv,vec3(0.,0.,1.))+vec3(1e-5))*aT.y*wid()*1.6; gl_Position=projectionMatrix*mvPosition;`); };
    this.mesh.customDepthMaterial = dm; let dr = 0, uw = 0; this.lite = () => { dr = g.drawRange.count; uw = this.u.uWidth.value; g.setDrawRange(0, K * 6); g.instanceCount = n >> 1; this.u.uWidth.value = 0.015; }; this.full = () => { g.instanceCount = n; g.setDrawRange(0, dr); this.u.uWidth.value = uw; }; this.mesh.onBeforeShadow = this.lite; this.mesh.onAfterShadow = this.full; 
    // 頭皮頂點對應最近的髮根
    const p = head.verts; this.sv = []; for (let i = 0; i < p.length / 3; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (y < -1.3) continue; const h = this.hairline(x, y, z); let bd = 0; if (h > -0.05 && y > -1.0) { const j = this.nearest(x, y, z, 0); if (j >= 0) this.sv.push([i, j, smooth(-0.03, 0.05, h), 0]); } else if (beardLen && z > 0 && y < -0.2 && y > -1.2) { const j = this.nearest(x, y, z, 1, 0.07); if (j >= 0) this.sv.push([i, j, 0.6, 1]); } }
    this.refresh(this.all = [...Array(n).keys()]);
  }
  neighbors() { const cell = 0.12, m = this.grid = new Map(), n = this.n, R = this.root, ky = (x, y, z) => (x / cell + 50 | 0) + (y / cell + 50 | 0) * 128 + (z / cell + 50 | 0) * 16384; this.ky = ky;
    for (let i = 0; i < n; i++) { const k = ky(R[i * 3], R[i * 3 + 1], R[i * 3 + 2]); (m.get(k) || m.set(k, []).get(k)).push(i); }
    this.nb = []; for (let i = 0; i < n; i++) { const a = m.get(ky(R[i * 3], R[i * 3 + 1], R[i * 3 + 2])).filter(j => this.kind[j] === this.kind[i]); this.nb.push(a.length > 7 ? [0, 1, 2, 3, 4, 5, 6].map(() => a[rnd() * a.length | 0]) : a); } }
  nearest(x, y, z, kind, max = 0.2) { let b = -1, bd = max * max; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) { const a = this.grid.get(this.ky(x + dx * 0.12, y + dy * 0.12, z + dz * 0.12)); if (a) for (const j of a) if (this.kind[j] === kind) { const d = (this.root[j * 3] - x) ** 2 + (this.root[j * 3 + 1] - y) ** 2 + (this.root[j * 3 + 2] - z) ** 2; if (d < bd) { bd = d; b = j; } } } return b; }
  combVec(i, style, o) { const x = this.root[i * 3], y = this.root[i * 3 + 1], z = this.root[i * 3 + 2], g = this.reg[i], hi = g < 2, s = x < 0 ? -1 : 1; let v;
    if (this.kind[i] === 1) v = [x * 0.3, -1, 0.1]; else if (this.kind[i] === 2) v = [s, 0.35 - Math.abs(x) * 1.2, -0.3];
    else if (!hi) v = g === 2 ? (style === 'back' ? [0, -0.7, -0.7] : [0, -1, z > 0.2 ? 0.05 : -0.25]) : [x * 0.25, -1, -0.1];
    else if (style === 'back') v = [x * 0.25, -0.1, -1]; else if (style === 'left' || style === 'right') { const d = style === 'left' ? 1 : -1; v = x * d < -0.3 ? [-d, -0.45, z > 0.35 ? 0.1 : -0.15] : [d, -0.25, z > 0.35 ? 0.2 : -0.15]; }
    else if (style === 'part' || (style === 'messy' && this.long)) v = [s, -0.35, z > 0.4 ? 0.12 : -0.1]; else { v = [x * 0.75, -0.12, z + 0.42]; if (z < -0.45) v = [x, -0.4, -1]; }
    if (style === 'messy') { v[0] += (this.sd[i * 4] - 0.5) * 0.9 + Math.sin(z * 5) * 0.25; v[2] += (this.sd[i * 4 + 1] - 0.5) * 0.7; }
    const nx = this.nr[i * 3], ny = this.nr[i * 3 + 1], nz = this.nr[i * 3 + 2], d = v[0] * nx + v[1] * ny + v[2] * nz; o[0] = v[0] - nx * d; o[1] = v[1] - ny * d; o[2] = v[2] - nz * d; const l = Math.hypot(...o) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; }
  setComb(style) { const o = [0, 0, 0]; for (let i = 0; i < this.n; i++) { this.combVec(i, style, o); this.comb.set(o, i * 3); this.lift[i] = this.reg[i] < 2 ? (style === 'up' ? 1 : style === 'messy' ? 0.15 : 0.05) : 0; } }
  solve(i) {
    const L = Math.max(0.0001, this.disp[i]), R = this.head.radius, i3 = i * 3, k = this.kind[i], s0 = this.sd[i * 4], s1 = this.sd[i * 4 + 1], s2 = this.sd[i * 4 + 2], wet = this.wet[i], lift = this.lift[i], hold = this.hold[i];
    let px = this.root[i3], py = this.root[i3 + 1], pz = this.root[i3 + 2]; const nx = this.nr[i3], ny = this.nr[i3 + 1], nz = this.nr[i3 + 2], cx = this.comb[i3], cy = this.comb[i3 + 1], cz = this.comb[i3 + 2];
    let a, b, g = L > 0.25 ? 0.95 : 0.4, ux = 0; if (k === 2) { a = 0.3; b = 1; g = 0; } else if (k === 1) { a = 0.55; b = 0.8; g = 0.3; } else { a = L < 0.16 ? 1 : 0.62 - 0.2 * Math.min(1, L); b = L < 0.16 ? 0.45 : 0.85; }
    a *= 1 - 0.55 * wet; if (lift > 0.02) { a = a * (1 - lift) + 1.3 * lift; b *= 1 - lift * 0.9; ux = lift; g *= 1 - 0.93 * lift; } if (hold) { a = 1; b = 0; g = 0; ux = 0.15; }
    const j = 0.22 + (this.P.curl ? 0.2 : 0); let dx = nx * a + cx * b + (s0 - 0.5) * j, dy = ny * a + cy * b + ux * 0.9 + (s1 - 0.5) * j, dz = nz * a + cz * b + (s2 - 0.5) * j, l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    const N = K * 2, ds = L / N, o = ((i / 128 | 0) * TW + (i % 128) * (K + 1)) * 4, P = this.pts, layer = 0.012 + (0.02 + 0.12 * s2 * s2) * Math.min(1, L * 0.9) * (1 - 0.6 * wet) * (this.P.curl ? 1.4 : 1); P[o] = px; P[o + 1] = py; P[o + 2] = pz;
    for (let q = 1; q <= N; q++) { const fl = 1.5 * ds * (1 - q / N) * (1 - lift) * (hold ? 0 : 1); dx += cx * fl; dz += cz * fl; dy += cy * fl - g * ds * 2.6; l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      if (k === 0 && L > 0.3 && !hold && cz < 0.75 && pz > 0.3 && py < 0.42 && py > -1.15) { const e = Math.abs(px) - 0.62; if (e < 0) { const sd = Math.abs(cx) > 0.35 ? Math.sign(cx) : px < 0 ? -1 : 1; dx += sd * ds * 11 * Math.min(1, -e * 4); dz += ds * 2; l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; } }
      const ox = px, oy = py, oz = pz; px += dx * ds; py += dy * ds; pz += dz * ds;
      if (!hold && k !== 2) { const r = Math.hypot(px, py, pz); let h = R(px / r, py / r, pz / r) + layer * Math.min(1, q * ds / 0.18); const ax = Math.abs(px);
        if (ax > 0.55 && L > 0.35) { const e = ((py + 0.06) / 0.34) ** 2 + ((pz + 0.05) / 0.26) ** 2; if (e < 1) h += 0.17 * (1 - e); }
        let hit = 0; if (r < h && py > -1.75) { const m = h / r; px *= m; py *= m; pz *= m; hit = 1; }
        if (py < -1.3) { const w = 1 + layer * 0.4, xx = px / 2.2, a2 = w * w - xx * xx, e = Math.hypot((py + 2.95) / 1.15, (pz + 0.15) / 1.12); if (a2 > 0 && e * e < a2) { const m = Math.sqrt(a2) / (e || 1); py = (py + 2.95) * m - 2.95; pz = (pz + 0.15) * m - 0.15 + (this.root[i3 + 2] > 0.12 ? 0.05 : -0.05); hit = 1; } }
        if (hit) { l = Math.hypot(px - ox, py - oy, pz - oz) || 1; dx = (px - ox) / l; dy = (py - oy) / l; dz = (pz - oz) / l; if (l > ds) { px = ox + dx * ds; py = oy + dy * ds; pz = oz + dz * ds; } } }
      if (!(q & 1)) { const w = o + (q >> 1) * 4; P[w] = px; P[w + 1] = py; P[w + 2] = pz; } }
  }
  color(i, guide) { const P = this.P, o = i * 4, v = 0.85 + 0.3 * this.sd[o]; let c = P.hair; if (this.grey[i]) c = P.age > 0.9 ? [0.21, 0.205, 0.2] : [0.1, 0.098, 0.095]; if (this.kind[i] === 1 && P.age > 0.9) c = [0.36, 0.35, 0.34];
    let r = c[0], g = c[1], b = c[2]; if (this.kind[i] === 2 && !P.male) { r += 0.03; g += 0.02; b += 0.015; } if (this.dye[i]) { const a = this.dyeA[i], d = this.dye[i].c; r += (d[0] - r) * a; g += (d[1] - g) * a; b += (d[2] - b) * a; }
    if (guide && this.kind[i] === 0) { const e = guide(i); if (e) { r = e[0]; g = e[1]; b = e[2]; } } this.col[o] = r * v; this.col[o + 1] = g * v; this.col[o + 2] = b * v; this.col[o + 3] = this.wet[i]; this.misc[o + 1] = this.thin[i]; this.misc[o + 2] = this.disp[i]; }
  refresh(ids, guide) { for (const i of ids) { if (this.kind[i] !== 2) { let s = 0; const a = this.nb[i]; for (const j of a) s += this.len[j]; this.disp[i] = this.len[i] < 0.01 ? 0 : (this.kind[i] ? this.len[i] : this.len[i] * 0.55 + s / a.length * 0.45); } else this.disp[i] = this.len[i]; this.solve(i); this.color(i, guide); } this.push(); }
  // 順剪：周圍都剪好了，零星漏掉的長髮跟著修齊；長度不同步的也重算
  tidy(goal, active, guide) { const ch = [], out = []; for (const i of this.scalpIds) { const G = goal[i], a = this.nb[i]; let s = 0, ok = 0, c = 0; for (const j of a) { s += this.len[j]; if (goal[j] === G) { c++; if (this.len[j] < G * 1.2 + 0.02) ok++; } } if (active && this.len[i] > G * 1.15 + 0.02 && c > 2 && ok / c > 0.55) { out.push([i, this.len[i] - G]); this.len[i] = G * (0.96 + this.sd[i * 4] * 0.08); ch.push(i); } else { const e = this.len[i] < 0.01 ? 0 : this.len[i] * 0.55 + s / a.length * 0.45; if (Math.abs(e - this.disp[i]) > 0.03 + e * 0.06) ch.push(i); } } if (ch.length) this.refresh(ch, guide); return out; }
  even(tool, guide) { const ch = []; for (const i of this.scalpIds) { const a = this.nb[i]; if (tool === 'wax') { if (this.reg[i] > 1 || this.lift[i] > 0.85) continue; let s = 0; for (const j of a) s += this.lift[j]; if (s / a.length > 0.45) { this.lift[i] = 0.95; ch.push(i); } } else if (tool === 'dye') { let c = 0, d = null; for (const j of a) if (this.dye[j] && this.dyeA[j] > 0.5) { c++; d = this.dye[j]; } if (c / a.length > 0.55 && this.dyeA[i] < 0.6) { this.dye[i] = d; this.dyeA[i] = 1; ch.push(i); } } } if (ch.length) this.refresh(ch, guide); }
  recolor(guide) { for (let i = 0; i < this.n; i++) this.color(i, guide); this.push(); }
  push() { this.tex.needsUpdate = true; this.aCol.needsUpdate = true; this.aMisc.needsUpdate = true; const s = this.head.scalp; for (const [v, j, w, b] of this.sv) { const L = this.disp[j]; s.array[v] = b ? w * (L < 0.01 ? 0.05 : Math.min(1, 0.35 + L * 2)) : w * (L < 0.01 ? 0.12 : 0.45 + 0.5 * smooth(0.04, 0.3, L)) * (0.8 + 0.07 * this.thin[j]); } s.needsUpdate = true; }
  // 選出靠近視線、且在最前面的髮絲
  pick(o, d, r, kinds, reach) { let tm = 1e9; const R = this.head.radius; for (let t = Math.max(0, -o.dot(d) - 1.8), k = 0; k < 110; k++, t += 0.033) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, l = Math.hypot(x, y, z); if (l < R(x / l, y / l, z / l) + 0.01) { tm = t; break; } }
    const surf = tm; const c = [], P = this.pts, r2 = r * r; let front = tm;
    for (let i = 0; i < this.n; i++) { if (!kinds.includes(this.kind[i])) continue; const w = ((i / 128 | 0) * TW + (i % 128) * (K + 1)) * 4; let bt = 1e9; for (let j = 0; j <= K; j += 1) { const x = P[w + j * 4] - o.x, y = P[w + j * 4 + 1] - o.y, z = P[w + j * 4 + 2] - o.z, t = x * d.x + y * d.y + z * d.z, q = x * x + y * y + z * z - t * t; if (q < r2 && t < bt) { bt = t; if (this.disp[i] < 0.15) break; } } if (bt < 1e9) { c.push([i, bt]); if (bt < front) front = bt; } }
    const ids = c.filter(a => (a[1] < front + 0.42 || reach?.(a[0])) && a[1] < surf + 0.12 + r * 0.6).map(a => a[0]); const t = Math.min(surf, front + 0.05); return { ids, t: t < 1e8 ? t : null, surf: surf < 1e8 }; }
  dispose() { this.geo.dispose(); this.tex.dispose(); this.mesh.material.dispose(); }
}
