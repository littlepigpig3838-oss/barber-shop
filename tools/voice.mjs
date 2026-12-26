// Kokoro 多人聲離線合成（sherpa-onnx）。只合成新的句子，最後打包成 voice/pack.bin + index.json
import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { spawn } from 'node:child_process'; import { createHash } from 'node:crypto'; import { allLines, VOICES } from '../src/story.js';
const jobs = allLines().map(([w, t, tone = 1]) => { const v = VOICES[w], sp = +(v.speed * tone).toFixed(3); return { w, t, sid: v.sid, sp, id: createHash('md5').update(['k1', v.sid, sp, t].join('|')).digest('hex').slice(0, 14) }; });
const todo = jobs.filter(j => !existsSync(`voice/${j.id}.mp3`)); writeFileSync('voice/jobs.json', JSON.stringify(todo)); const N = Math.min(3, todo.length); console.log('要合成', todo.length, '/', jobs.length);
await Promise.all([...Array(N).keys()].map(i => new Promise((r, x) => spawn('../barber-shop-tts/venv/Scripts/python.exe', ['tools/tts.py', String(i), String(N)], { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1' } }).on('exit', c => c ? x(Error('tts ' + c)) : r()))));
const index = {}, parts = []; let off = 0; for (const j of jobs) { const b = readFileSync(`voice/${j.id}.mp3`); index[j.w + '|' + j.t] = [off, b.length]; parts.push(b); off += b.length; }
writeFileSync('voice/pack.bin', Buffer.concat(parts)); writeFileSync('voice/index.json', JSON.stringify(index)); console.log(jobs.length, '句', (off / 1e6).toFixed(2), 'MB');
