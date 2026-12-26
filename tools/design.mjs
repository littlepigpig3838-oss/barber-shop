import { writeFileSync } from 'node:fs';
import { CHAPTERS, PEOPLE, REACT, FREE, UPGRADES, COLORS, REGIONS } from '../src/story.js';
const cm = h => Object.keys(REGIONS).map(k => `${REGIONS[k]} ${+(h[k] * 10).toFixed(1)}`).join('、') + ' 公分';
const comb = { back: '往後', front: '放下', left: '往左', right: '往右', up: '抓立', part: '中分' };
let o = '# 巷口快剪：故事與台詞\n\n';
for (const c of CHAPTERS) { o += `\n## ${c.title}：${c.sub}\n\n${c.intro.replace('\n', '')}\n`;
  for (const v of c.visits) { const p = PEOPLE[v.who];
    o += `\n### ${p.name}（${p.note}）：${v.style}\n\n- 目標：${cm(v.goal)}；梳法${comb[v.comb] || '不限'}${v.dye ? '；染' + COLORS[v.dye].n : ''}${v.shave ? '；刮鬍' : ''}\n- 進門：「${v.greet}」\n- 要求：「${v.ask}」\n`;
    for (const q of v.chats) { o += `- 閒聊：「${q.q}」\n`; for (const a of q.o || []) o += `  - 你：${a[0]} → 「${a[1]}」\n`; }
    o += `- 滿意：「${v.good}」\n- 不滿意：「${v.bad}」\n`; } }
o += '\n## 施工中的反應\n\n'; for (const w in REACT) o += `- ${PEOPLE[w].name}${w === 'gm' ? '（男）' : w === 'gf' ? '（女）' : ''}：剪太短「${REACT[w].over}」；順利「${REACT[w].mid}」；噴水「${REACT[w].wet}」\n`;
o += '\n## 自由營業的客人\n\n'; for (const w in FREE) for (const s of FREE[w].styles) o += `- ${s.style}：「${s.ask}」\n`;
o += '\n## 店面升級\n\n'; for (const u of UPGRADES) o += `- ${u.n}（${u.cost} 元）：${u.d}\n`;
writeFileSync(process.argv[2], o);
