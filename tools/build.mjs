import { build } from 'vite';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const r = await build({ configFile: false, logLevel: 'warn', build: { write: false, minify: true, target: 'es2022', lib: { entry: 'src/main.js', formats: ['es'] } } });
const js = (Array.isArray(r) ? r[0] : r).output[0].code.replace(/<\/script/gi, '<\\/script'); const as = readdirSync('assets').map(f => { const b = readFileSync('assets/' + f).toString('base64'), [n, x] = f.split('.'); return x === 'bin' ? `<script type="application/octet-stream" id="a-${n}">${b}</script>` : `<script type="application/octet-stream" id="a-${n}" data-img="${x === 'jpg' ? 'jpeg' : x}">${b}</script>`; }).join('\n');
const put = { '/*ASSETS*/': as, '/*CSS*/': readFileSync('src/style.css', 'utf8'), '/*VOICE*/': readFileSync('voice/pack.bin').toString('base64'), '/*INDEX*/': readFileSync('voice/index.json', 'utf8'), '/*JS*/': js };
let h = readFileSync('src/index.html', 'utf8'); for (const k in put) h = h.replace(k, () => put[k]); mkdirSync('release', { recursive: true }); writeFileSync('release/巷口快剪.html', h); writeFileSync('release/index.html', h); console.log((h.length / 1e6).toFixed(1), 'MB');
