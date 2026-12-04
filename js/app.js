import { h, esc, btn, link, icon, ring, shuffle, reduced } from './ui.js';
import * as store from './store.js';
import { Q, CH, SETS, byId, byWeight, paperQs } from './data/bank.js';
import { BIG, KINDS } from './data/big.js';
import { LEARN } from './data/learn.js';
import { HOWTO } from './data/howto.js';
import { ONEPAGE } from './data/onepage.js';
import { renderQ, renderBig } from './question.js';
import { mountLab } from './labs.js';

const main = document.getElementById('main');
const ALL = [...Q, ...BIG], find = id => byId[id] || BIG.find(b => b.id === id) || MOCKBIG.find(b => b.id === id);
const render = (q, o) => q.kind ? renderBig(q, o) : renderQ(q, o);
const head = (t, p, kicker = '') => h('header', 'page-h', `${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h1>${t}</h1>${p ? `<p class="lead">${p}</p>` : ''}`);
const sec = (t, more = '') => h('div', 'sec-h', `<h2>${t}</h2>${more}`);
const opKeys = ONEPAGE.flatMap(g => g.items.map(([t]) => g.g + '/' + t));
const KORDER = ['sched', 'disk', 'addr', 'group', 'pv', 'banker', 'page'];
const bigOf = k => BIG.filter(b => b.kind === k);

/* 历年期末题：一套一套刷，题目按原卷顺序（与别的卷重复的题也保留在原位） */
const CNP = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'];
/* 与期末复习题相同的应用题只存了一份，放回原卷对应题号 */
const BIG_SAME = { 三: [[4, 'rb9']], 十: [[2, 'rb8']], 十一: [[2, 'rb8']] };
const PAPERS = Object.fromEntries(CNP.map((k, i) => {
  const bigs = [...BIG.filter(b => b.set === 'tao' && b.paper === k), ...(BIG_SAME[k] || []).map(([no, id]) => ({ ...BIG.find(b => b.id === id), set: 'tao', paper: k, no }))].sort((a, b) => a.no - b.no);
  const qs = [...paperQs(k), ...bigs], n = t => qs.filter(q => q.type === t).length;
  return ['t' + (i + 1), { name: `期末题（${k}）`, sub: `${n('choice')} 选择 · ${n('fill')} 填空 · ${n('judge')} 判断 · ${qs.filter(q => q.kind).length} 应用题`, qs }];
}));
const paperAll = () => Object.values(PAPERS).flatMap(p => p.qs);

/* 模拟卷客观题：按章节配额从历年期末题和题库中先抽考过次数多的，实验题按今年 2 选择 2 填空 2 判断；三份互不重复，意思相近的题不同时出 */
const chOrder = Object.keys(CH), byCh = (a, b) => chOrder.indexOf(a.ch) - chOrder.indexOf(b.ch);
const QUOTA = {
  choice: { intro: 2, proc: 2, sync: 2, sched: 3, mem: 3, vm: 2, io: 2, file: 1, disk: 1, lab: 2 },
  fill: { intro: 1, proc: 2, sync: 1, sched: 1, mem: 1, io: 1, file: 1, lab: 2 },
  judge: { intro: 1, proc: 1, sync: 1, sched: 1, mem: 1, vm: 1, io: 1, file: 1, lab: 2 },
};
/* 不在今年考试范围内的（多处理器、计算机网络、具体产品和硬件常识），模拟卷不抽 */
const OOS = new Set(['t2f4', 't3f4', 't4f4', 't5j11', 't8j1', 't7f3', 't9f1', 't7j2', 't7c18', 't9c8', 't11c7']);
const grams = q => { const s = q.q.replace(/<[^>]+>|[\s（）()，。、：；“”？?！!,.:;'"—…_]/g, ''), g = new Set(); for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2)); return g; };
const similar = (a, b) => { let c = 0; for (const x of a) if (b.has(x)) c++; return c / Math.max(a.size, b.size) >= 0.45; };
/* 同一份卷里，一道题的答案不能直接写在另一道题的题干里 */
const ansText = q => q.type === 'choice' ? q.opts[q.a.charCodeAt(0) - 65] : q.type === 'fill' ? q.a[0].split('|')[0] : '';
const leaks = (a, b) => [[a, b], [b, a]].some(([x, y]) => { const t = ansText(x).replace(/\s/g, ''); return t.length >= 4 && y.q.replace(/<[^>]+>|\s/g, '').includes(t); });
const MOCKQ = (() => {
  const picks = [[], [], []], chosen = [];
  for (const [t, qt] of Object.entries(QUOTA)) for (const [ch, n] of Object.entries(qt)) {
    const pool = Q.filter(q => q.type === t && q.ch === ch && !OOS.has(q.id) && (ch === 'lab' ? q.set === 'lab' : q.set === 'tao' || q.set === 'bank')).sort(byWeight);
    const cnt = [0, 0, 0]; let k = 0;
    for (const q of pool) {
      if (cnt.every(c => c >= n)) break;
      const g = grams(q); if (chosen.some(x => similar(x, g))) continue;
      const order = [0, 1, 2].map(d => (k + d) % 3).filter(j => cnt[j] < n && !picks[j].some(x => leaks(x, q)));
      if (!order.length) continue; const j = order[0];
      picks[j].push(q); cnt[j]++; chosen.push(g); k = (j + 1) % 3;
    }
  }
  const TY = ['choice', 'fill', 'judge'];
  return picks.map(p => p.sort((a, b) => TY.indexOf(a.type) - TY.indexOf(b.type) || byCh(a, b)));
})();
/* 模拟卷应用题：按今年卷面顺序（调度 → 磁盘 → 快表 → 成组链接 → P、V），从往年期末题里选，分值按今年 */
const MOCK = {
  m1: [['t8b2', 12], ['t7b3', 12], ['t4b5', 12], ['t5b4', 10], ['t11b5', 14]],
  m2: [['t1b2', 12], ['t9b4', 12], ['t8b5', 12], ['t10b4', 10, 'allocFirst'], ['t2b5', 14]],
  m3: [['rb8', 12, 'sjf'], ['t4b2', 12], ['t10b1', 12], ['t11b4', 10], ['t8b1', 14]],
};
/* 同一考点的常见考法轮着出：调度换 SJF 那一组，成组链接换成先申请再释放 */
const VARIANT = {
  sjf: b => ({ ...b, title: b.title.replace('FCFS', 'SJF'), prompt: b.prompt.replace('（1）先来先服务', '（1）短作业优先'), data: { ...b.data, algos: b.data.algos.map(a => a === 'fcfs' ? 'sjf' : a) } }),
  allocFirst: b => { const [f, a] = b.data.ops, g = { ...a, k: 1 }; return { ...b, title: '先申请再释放', prompt: b.prompt.replace(/首先由.*?，试画图/, `首先由${g.who}申请 ${g.k} 个物理块，再由${f.who}释放 ${f.list.length} 个物理块 ${f.list.join('、')}，试画图`), data: { ...b.data, ops: [g, f] } }; },
};
/* 今年磁盘题四种算法都考（FCFS、SSTF、SCAN、CSCAN 各 3 分）：往年只考两种的，模拟卷里补齐四种 */
const DISK4 = ['fcfs', 'sstf', 'scan', 'cscan'], MOCKBIG = [];
const four = b => ({ ...b, title: b.title.replace(/^[A-Z /]+/, 'FCFS / SSTF / SCAN / CSCAN'), prompt: b.prompt.replace(/试分别采用.*?完成上述请求/, '试分别采用 FCFS（先来先服务）、SSTF（最短寻道时间优先）、SCAN（扫描）和 CSCAN（循环扫描）算法完成上述请求').replace(/并计算存取臂.*$/, '并计算存取臂移动总量和平均移动量（单位为磁道数）。所有结果四舍五入，保留 2 位小数。'), data: { ...b.data, algos: DISK4 } });
const mockBig = k => MOCK[k].map(([id, pts, v], i) => {
  let b = BIG.find(x => x.id === id);
  if (v) b = VARIANT[v](b);
  if (b.kind === 'disk' && b.data.algos.length < 4) b = four(b);
  if (!v && b.id === id && b === BIG.find(x => x.id === id)) return { ...b, pts };
  const c = { ...b, id: `${k}b${i + 1}`, set: k, pts }; MOCKBIG.push(c); return c;
});
export const EXAMS = [
  { id: 'm1', name: '模拟卷一', sub: '调度 · 磁盘 · 快表 · 成组链接 · P、V', qs: [...MOCKQ[0], ...mockBig('m1')] },
  { id: 'm2', name: '模拟卷二', sub: '调度 · 磁盘 · 快表 · 成组链接 · P、V', qs: [...MOCKQ[1], ...mockBig('m2')] },
  { id: 'm3', name: '模拟卷三', sub: '调度 · 磁盘 · 快表 · 成组链接 · P、V', qs: [...MOCKQ[2], ...mockBig('m3')] },
  { id: 'y2025', name: '2025–2026 秋季 A 卷', sub: '真题原卷', real: true, qs: [...Q.filter(q => q.set === 'y2025'), ...BIG.filter(b => b.set === 'y2025')] },
  { id: 'y2021', name: '2021–2022 A 卷', sub: '真题原卷', real: true, qs: [...Q.filter(q => q.set === 'y2021'), ...BIG.filter(b => b.set === 'y2021')] },
];
EXAMS.forEach(e => e.qs.forEach(q => { if (q.kind) q.pts ||= 12; }));

/* ───────── 首页 ───────── */
function home() {
  const ids = ALL.map(q => q.id), p = store.progress(ids), gc = store.gotCount(opKeys);
  const hero = h('section', 'hero');
  hero.innerHTML = `<div class="hero-l"><p class="kicker">操作系统 · 期末</p><h1>操作系统<br>考试速成</h1><p class="lead">七类大题吃透做法，客观题按章刷完，考前一页背完。</p><div class="row" id="hero-act"></div></div>
  <div class="hero-r card"><div class="paper-split"><div class="ps-bar"><span style="--w:20" class="c-choice"></span><span style="--w:10" class="c-fill"></span><span style="--w:10" class="c-judge"></span><span style="--w:60" class="c-big"></span></div>
  <dl class="ps-leg"><div><dt><i class="c-choice"></i>选择</dt><dd>20 题 · 20 分</dd></div><div><dt><i class="c-fill"></i>填空</dt><dd>10 空 · 10 分</dd></div><div><dt><i class="c-judge"></i>判断</dt><dd>10 题 · 10 分</dd></div><div><dt><i class="c-big"></i>应用题</dt><dd>5 题 · 60 分</dd></div></dl></div>
  <div class="hero-p">${ring(p.ok, p.all, 104, '已会')}<dl><div><dt>做过</dt><dd>${p.done}</dd></div><div><dt>会了</dt><dd>${p.ok}</dd></div><div><dt>待复习</dt><dd>${p.bad}</dd></div></dl></div></div>`;
  const acts = hero.querySelector('#hero-act'); acts.append(link('#/big', '从大题开始', 'btn pri big'), link('#/feed', icon('play') + '<span>抖题</span>', 'btn big'));
  const op = link('#/onepage', `<span class="op-ic">${icon('bolt')}</span><span class="op-t"><b>考前 OnePage</b><span>大题步骤、公式、必背原话、易混点、实验快捷键，一页背完</span></span><span class="op-n"><b>${gc}<small> / ${opKeys.length}</small></b><em>已背</em></span>${icon('right')}`, 'onepage');
  main.append(hero, op);

  const s1 = h('section', 'sec'); s1.append(sec('应用题 · 60 分', `<a href="#/big">全部专题${icon('right')}</a>`));
  const grid = h('div', 'kinds');
  KORDER.forEach(k => { const K = KINDS[k], pr = store.progress(bigOf(k).map(b => b.id)); grid.append(link(`#/big/${k}`, `<span class="k-ic">${icon(K.icon)}</span><span class="k-b"><b>${K.name}</b><small>${K.note || K.pts}</small></span><span class="k-tag ${K.must ? 'must' : ''}">${K.must ? '今年考' : '往年考'}</span><span class="k-p"><i style="width:${pr.all ? pr.ok / pr.all * 100 : 0}%"></i></span>`, 'kind card')); });
  s1.append(grid); main.append(s1);

  const s2 = h('section', 'sec'); s2.append(sec('知识点 · 选择填空判断', `<a href="#/learn">全部章节${icon('right')}</a>`));
  const rail = h('div', 'chs');
  LEARN.forEach((c, i) => { const ids2 = Q.filter(q => q.ch === c.id).map(q => q.id), pr = store.progress(ids2); rail.append(link(`#/learn/${c.id}`, `<span class="ch-n">${String(i + 1).padStart(2, '0')}</span><b>${c.name}</b><small>${c.one}</small><span class="ch-f"><span>${pr.ok} / ${pr.all}</span><span class="mini"><i style="width:${pr.all ? pr.ok / pr.all * 100 : 0}%"></i></span></span>`, 'ch card')); });
  s2.append(rail); main.append(s2);

  const s3 = h('section', 'sec'); s3.append(sec('整卷练习', `<a href="#/exam">模拟考试${icon('right')}</a>`));
  const papers = h('div', 'papers');
  [['hot', HOT.name, '权重最高的题先刷'], ['review', SETS.review.name, '30 选择 · 24 填空 · 9 应用题'], ['y2025', SETS.y2025.name, '真题 · 含 5 道应用题'], ['y2021', SETS.y2021.name, '真题 · 含 5 道应用题'], ['lab', SETS.lab.name, '来自知到单元测 · 实验占选择 2、填空 2、判断 2']].forEach(([id, n, s]) => { const ids2 = (id === 'hot' ? hotQs() : ALL.filter(q => q.set === id)).map(q => q.id), pr = store.progress(ids2); papers.append(link(`#/set/${id}`, `${ring(pr.ok, pr.all, 58)}<span><b>${n}</b><small>${s}</small><small>${pr.done} / ${pr.all} 题</small></span>`, 'paper card')); });
  { const pr = store.progress(paperAll().map(q => q.id)); papers.append(link('#/practice', `${ring(pr.ok, pr.all, 58)}<span><b>期末题（一）～（十一）</b><small>来自 007 历年题 · 11 套，一套一套刷</small><small>${pr.done} / ${pr.all} 题</small></span>`, 'paper card')); }
  EXAMS.slice(0, 3).forEach(e => { const r = store.examRec(e.id); papers.append(link(`#/exam/${e.id}`, `<span class="score-b">${r ? `<b>${r.got}</b><small>/100</small>` : `<b>—</b>`}</span><span><b>${e.name}</b><small>应用题：${e.sub}</small><small>${r ? '最高分 ' + r.best : '限时 120 分钟'}</small></span>`, 'paper card')); });
  s3.append(papers); main.append(s3);
}

/* ───────── OnePage ───────── */
function onepage() {
  main.append(head('考前 OnePage', '考前最后一遍：点每一条右边的圆圈标记“背熟了”，背熟的会变淡。', '一页背完'));
  const bar = h('div', 'op-bar'), cnt = h('span', 'num'); const upd = () => { cnt.innerHTML = `已背 <b>${store.gotCount(opKeys)}</b> / ${opKeys.length}`; };
  const hide = btn('只看没背熟的', () => { main.classList.toggle('hide-got'); hide.classList.toggle('on'); }, 'chip'); bar.append(cnt, hide, btn('打印', () => print(), 'chip')); upd(); main.append(bar);
  const nav = h('nav', 'tabs'); ONEPAGE.forEach(g => nav.append(link(`#op-${g.g}`, g.g, 'tab'))); main.append(nav);
  nav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); });
  ONEPAGE.forEach(g => {
    const s = h('section', 'sec'); s.id = 'op-' + g.g; s.append(sec(g.g));
    const grid = h('div', 'opg ' + (g.g === '大题' ? 'wide' : ''));
    g.items.forEach(([t, b]) => { const key = g.g + '/' + t, c = h('div', 'opc' + (store.got(key) ? ' got' : ''), `<h3>${t}</h3><p>${b}</p>`); const m = h('button', 'got-b', icon('check')); m.type = 'button'; m.title = '背熟了'; m.ariaLabel = '背熟了'; m.onclick = () => { c.classList.toggle('got', store.toggleGot(key)); upd(); }; c.append(m); grid.append(c); });
    s.append(grid); main.append(s);
  });
}

/* ───────── 大题 ───────── */
function bigHub() {
  main.append(head('应用题专题', '五道应用题共 60 分，每章一道，按卷面顺序：进程调度、磁盘调度（四种算法各 3 分）、内存（请求分页 + 快表）、成组链接（10 分）、P、V 操作。银行家和页面置换是往年的三选一，今年预计不考，留作备用。每个专题：答题步骤 → 易错点 → 自己改数据的计算器 → 真题和模拟题完整解答。', '60 分'));
  ['must', 'opt'].forEach(t => {
    const s = h('section', 'sec'); s.append(sec(t === 'must' ? '今年考（按卷面顺序）' : '往年三选一 · 备用'));
    const g = h('div', 'kinds big-k');
    KORDER.filter(k => !!KINDS[k].must === (t === 'must')).forEach(k => { const K = KINDS[k], list = bigOf(k), pr = store.progress(list.map(b => b.id)); g.append(link(`#/big/${k}`, `<span class="k-ic">${icon(K.icon)}</span><span class="k-b"><b>${K.name}</b><small>${HOWTO[k].lead}</small><small class="k-meta">${K.pts} · ${list.length} 道例题 · 会了 ${pr.ok}</small></span>${icon('right')}`, 'kind card')); });
    s.append(g); main.append(s);
  });
}
function bigTopic(k) {
  const K = KINDS[k], H = HOWTO[k]; if (!K) return notFound();
  const wrap = h('div', 'topic');
  const side = h('aside', 'tnav'); side.innerHTML = KORDER.map(x => `<a href="#/big/${x}"${x === k ? ' aria-current="page"' : ''}>${icon(KINDS[x].icon)}<span>${KINDS[x].name}</span>${KINDS[x].must ? '<em>今年考</em>' : ''}</a>`).join('');
  const a = h('article', 'tbody');
  a.append(head(K.name, H.lead, `${K.must ? '今年考' : '往年三选一'} · ${K.pts}`));
  const toc = h('nav', 'tabs sticky'); const parts = [['steps', '答题步骤'], ['traps', '易错点'], ...(H.models ? [['models', '经典模型']] : []), ['lab', '计算器'], ['ex', '例题']];
  parts.forEach(([id, t]) => toc.append(link(`#t-${id}`, t, 'tab'))); a.append(toc);
  toc.addEventListener('click', e => { const x = e.target.closest('a'); if (!x) return; e.preventDefault(); document.getElementById(x.getAttribute('href').slice(1))?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); });
  const st = h('section', 'sec', '<h2>答题步骤</h2>'); st.id = 't-steps';
  st.append(h('ol', 'steps', H.steps.map(([t, d, e]) => `<li><b>${t}</b><p>${d}</p>${e ? `<p class="eg"><span>例</span>${e}</p>` : ''}</li>`).join(''))); a.append(st);
  const tr = h('section', 'sec', '<h2>易错点</h2>'); tr.id = 't-traps'; tr.append(h('ul', 'traps', H.traps.map(t => `<li>${t}</li>`).join(''))); a.append(tr);
  if (H.models) { const m = h('section', 'sec', '<h2>经典模型</h2>'); m.id = 't-models'; H.models.forEach(([t, d, code]) => { const c = h('details', 'model card'); c.innerHTML = `<summary><b>${t}</b><span>${d}</span></summary>${code}`; m.append(c); }); a.append(m); }
  const lab = h('section', 'sec'); lab.id = 't-lab'; lab.append(h('h2', '', '计算器'), h('p', 'soft small', k === 'pv' ? '输入前趋图的结点和有向边，自动画图并写出信号量代码。' : '把题目数据填进去，按考试格式给出完整解答。'));
  if (k === 'addr') {
    const tabs = h('div', 'seg'), box = h('div'); const mk = (kind, t) => { const b = btn(t, () => { tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); box.replaceChildren(mountLab(kind)); }); tabs.append(b); return b; };
    const b1 = mk('paging', '基本分页'); mk('tlb', '请求分页 + 快表'); lab.append(tabs, box); b1.click();
  } else lab.append(mountLab(k === 'pv' ? 'prec' : k));
  a.append(lab);
  const ex = h('section', 'sec'); ex.id = 't-ex'; ex.append(h('h2', '', '例题'));
  const SN = { review: '期末复习题', y2025: '2025–2026 秋季 A 卷', y2021: '2021–2022 A 卷' }, ORD = ['y2025', 'y2021', 'review', 'tao', 'cls'];
  const src = b => b.set === 'tao' ? `期末题（${b.paper}）第 ${b.no} 题` : b.set === 'cls' ? '经典同步问题' : `${SN[b.set]} 第 ${b.no} 题`;
  const list = bigOf(k).sort((x, y) => ORD.indexOf(x.set) - ORD.indexOf(y.set));
  list.forEach((b, i) => { const c = renderBig(b, { index: i + 1 }); c.querySelector('.q-meta').textContent = src(b) + (b.pts ? ` · ${b.pts} 分` : ''); ex.append(c); });
  a.append(ex);
  const i = KORDER.indexOf(k), pg = h('div', 'pager');
  pg.append(i ? link(`#/big/${KORDER[i - 1]}`, icon('left') + KINDS[KORDER[i - 1]].name) : h('span'), i < KORDER.length - 1 ? link(`#/big/${KORDER[i + 1]}`, KINDS[KORDER[i + 1]].name + icon('right')) : h('span'));
  a.append(pg); wrap.append(side, a); main.append(wrap);
}

/* ───────── 知识点 ───────── */
function learnHub() {
  main.append(head('知识点', '十章，每章讲清楚考过的概念：关键词用底色标出，“提示”是往年卷里的原题。读完一章直接刷这一章的题。', '选择 · 填空 · 判断 40 分'));
  const g = h('div', 'chs grid');
  LEARN.forEach((c, i) => { const ids = Q.filter(q => q.ch === c.id).map(q => q.id), pr = store.progress(ids); g.append(link(`#/learn/${c.id}`, `<span class="ch-n">${String(i + 1).padStart(2, '0')}</span><b>${c.name}</b><small>${c.one}</small><span class="ch-tag">${c.tag}</span><span class="ch-f"><span>${ids.length} 题 · 会了 ${pr.ok}</span><span class="mini"><i style="width:${pr.all ? pr.ok / pr.all * 100 : 0}%"></i></span></span>`, 'ch card')); });
  main.append(g);
}
function learn(id) {
  const i = LEARN.findIndex(c => c.id === id); if (i < 0) return notFound(); const c = LEARN[i];
  const wrap = h('div', 'topic'), side = h('aside', 'tnav');
  side.innerHTML = LEARN.map((x, j) => `<a href="#/learn/${x.id}"${x === c ? ' aria-current="page"' : ''}><span class="n">${String(j + 1).padStart(2, '0')}</span><span>${x.name}</span></a>`).join('');
  const a = h('article', 'tbody reading');
  a.append(head(c.name, c.one, `第 ${i + 1} 章 · ${c.tag}`));
  c.sec.forEach(([t, html]) => a.append(h('section', 'lsec', `<h2>${t}</h2><div class="rich">${html}</div>`)));
  const n = Q.filter(q => q.ch === c.id).length;
  const cta = h('div', 'cta card', `<div><b>这一章 ${n} 道题</b><p class="soft small">选择、填空、判断混在一起，做完给出这一章的掌握情况。</p></div>`); cta.append(link(`#/ch/${c.id}`, '开始刷题', 'btn pri')); a.append(cta);
  const pg = h('div', 'pager');
  pg.append(i ? link(`#/learn/${LEARN[i - 1].id}`, icon('left') + LEARN[i - 1].name) : h('span'), i < LEARN.length - 1 ? link(`#/learn/${LEARN[i + 1].id}`, LEARN[i + 1].name + icon('right')) : h('span'));
  a.append(pg); wrap.append(side, a); main.append(wrap);
}

/* ───────── 刷题：一题一页 + 答题卡 ───────── */
function runner(qs, { exam = null, title = '' } = {}) {
  const g = h('div', 'run'), stage = h('div', 'run-stage'), side = h('aside', 'run-side card'), sheet = h('div', 'sheet'), prog = h('div', 'run-prog', '<i></i>');
  const els = [], touched = new Set(); let i = 0, submitted = false, timer = 0, t0 = Date.now();
  const lab = k => store.status(qs[k].id);
  const mark = k => { const b = sheet.children[k]; if (!b) return; const r = exam && !submitted ? (touched.has(k) ? 'sel' : '') : exam ? (els[k]?.result() || '') : lab(k); b.className = (r || '') + (k === i ? ' cur' : '') + (qs[k].kind ? ' bigq' : ''); };
  const get = k => els[k] ||= render(qs[k], { mode: exam && !submitted ? 'exam' : 'instant', index: k + 1, onDone: r => { if (r === 'sel') touched.add(k); mark(k); meter(); if (submitted) paint(); } });
  const meter = () => { const n = exam && !submitted ? touched.size : qs.filter((q, k) => exam ? els[k]?.result() : lab(k)).length; prog.firstChild.style.width = n / qs.length * 100 + '%'; };
  const show = k => {
    if (k < 0 || k >= qs.length) return; const o = i; i = k; const e = get(k);
    stage.replaceChildren(e); if (!reduced()) { e.classList.remove('in-l', 'in-r'); void e.offsetWidth; e.classList.add(k < o ? 'in-l' : 'in-r'); }
    mark(o); mark(i); prev.disabled = !i; next.disabled = i === qs.length - 1; pos.innerHTML = `<b>${i + 1}</b> / ${qs.length}`; meter();
    if (g.isConnected && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start' });
  };
  const prev = btn(icon('left') + '<span>上一题</span>', () => show(i - 1)), next = btn('<span>下一题</span>' + icon('right'), () => show(i + 1), 'pri'), pos = h('span', 'pos num');
  const bar = h('div', 'run-bar'); bar.append(prev, pos, next);
  qs.forEach((q, k) => { const b = h('button', '', k + 1); b.type = 'button'; b.onclick = () => { show(k); side.classList.remove('on'); }; sheet.append(b); });
  const legend = h('p', 'legend', exam ? '<i class="sel"></i>已作答 <i></i>未作答 <i class="bigq-l"></i>应用题' : '<i class="ok"></i>会 <i class="mid"></i>模糊 <i class="no"></i>不会 <i></i>没做');
  side.append(h('h3', '', exam ? exam.name : (title || '答题卡')), sheet, legend);
  const score = h('div', 'score');
  const pts = q => q.kind ? q.pts : q.type === 'fill' ? 1 : 1, FACT = { ok: 1, mid: .5, no: 0 };
  const calc = () => { let got = 0, all = 0, wait = 0; const part = { 选择: [0, 0], 填空: [0, 0], 判断: [0, 0], 应用题: [0, 0] }; qs.forEach((q, k) => { const e = els[k], r = e?.result(), p = pts(q); let f = 0; if (q.kind) { if (!r) wait++; else f = FACT[r]; } else f = q.type === 'fill' && r !== 'ok' ? (e?.frac || 0) : r === 'ok' ? 1 : 0; got += p * f; all += p; const key = q.kind ? '应用题' : { choice: '选择', fill: '填空', judge: '判断' }[q.type]; part[key][0] += p * f; part[key][1] += p; }); return { got: Math.round(got * 10) / 10, all, wait, part }; };
  const paint = () => { const S = calc(); score.innerHTML = `<div class="bigscore"><b class="num">${S.got}</b><span>/ ${S.all}</span></div><div class="parts">${Object.entries(S.part).map(([k, [a, b]]) => `<span>${k}<b>${Math.round(a * 10) / 10}</b>/${b}</span>`).join('')}</div>${S.wait ? `<p class="soft small">还有 ${S.wait} 道应用题没自评：打开解答，对照后选“会了 / 模糊 / 不会”。</p>` : ''}`; const r = store.examRec(exam.id); store.setExam(exam.id, { got: S.got, best: Math.max(S.got, r?.best || 0), at: Date.now() }); };
  if (exam) {
    const clock = h('div', 'clock num'), mins = 120, mm = x => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
    const tick = () => { const used = Math.floor((Date.now() - t0) / 1000), left = mins * 60 - used; clock.innerHTML = submitted ? '已交卷' : `${icon('clock')}<span>剩余 ${mm(Math.max(0, left))}</span>`; clock.classList.toggle('late', left < 600); if (left <= 0 && !submitted) doSub(true); };
    let armed = false; const sub = btn('交卷', () => doSub(false), 'pri wide');
    const doSub = force => {
      const left = qs.filter((q, k) => !q.kind && !touched.has(k)).length;
      if (!force && left && !armed) { armed = true; sub.textContent = `还有 ${left} 题没写，再点一次交卷`; setTimeout(() => { armed = false; if (!submitted) sub.textContent = '交卷'; }, 4000); return; }
      submitted = true; clearInterval(timer); tick(); qs.forEach((_, k) => get(k).reveal()); sub.remove(); legend.innerHTML = '<i class="ok"></i>对 / 会 <i class="mid"></i>模糊 <i class="no"></i>错 <i></i>待自评'; qs.forEach((_, k) => mark(k)); paint(); side.prepend(score); show(qs.findIndex(q => q.kind) >= 0 ? qs.findIndex(q => q.kind) : 0); side.classList.add('on');
    };
    side.prepend(clock); side.append(sub); tick(); timer = setInterval(tick, 1000);
  }
  const tog = btn('答题卡', () => side.classList.toggle('on'), 'sheet-tog'); bar.append(tog);
  const key = e => { if (e.target.matches?.('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1); else { const j = 'abcd'.indexOf(e.key.toLowerCase()); if (j >= 0 && e.key.length === 1) stage.querySelectorAll('.opt')[j]?.click(); } };
  addEventListener('keydown', key);
  const left = h('div', 'run-main'); left.append(prog, stage, bar); g.append(left, side);
  qs.forEach((_, k) => mark(k)); const f = exam ? 0 : qs.findIndex(q => !store.status(q.id)); show(f < 0 ? 0 : f);
  cleanup = () => { clearInterval(timer); removeEventListener('keydown', key); };
  return g;
}
function filterBar(qs, start) {
  const F = { all: ['全部', () => true], todo: ['没做过', q => !store.status(q.id)], bad: ['不会或模糊', q => ['no', 'mid'].includes(store.status(q.id))], hot: ['高权重', q => q.w >= 2], choice: ['选择', q => q.type === 'choice'], fill: ['填空', q => q.type === 'fill'], judge: ['判断', q => q.type === 'judge'], big: ['应用题', q => !!q.kind] };
  const chips = h('div', 'chips'), box = h('div', 'run-box'); let cur = 'all';
  const go = k => { cur = k; chips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); const list = qs.filter(F[k][1]); cleanup?.(); box.replaceChildren(list.length ? runner(list, { title: start }) : h('p', 'empty', '这一类没有题了。')); };
  Object.entries(F).forEach(([k, [t, f]]) => { const n = qs.filter(f).length; if ((!n || (k === 'hot' && n === qs.length)) && k !== 'all') return; const b = btn(`${t}<small>${n}</small>`, () => go(k), 'chip'); b.dataset.k = k; chips.append(b); });
  main.append(chips, box); go(cur);
}
const HOT = { name: '高权重必刷', sub: '复习题和 2025 卷原题、同考点题，以及历年考过两次以上的题' };
const hotQs = () => Q.filter(q => q.w >= 2).sort(byWeight);
function practiceSet(id) {
  const s = id === 'hot' ? HOT : SETS[id] || PAPERS[id]; if (!s) return notFound();
  const qs = id === 'hot' ? hotQs() : s.qs ? s.qs : ALL.filter(q => q.set === id).sort((a, b) => (a.kind ? 1 : 0) - (b.kind ? 1 : 0)), p = store.progress(qs.map(q => q.id));
  main.append(head(s.name, `${qs.length} 题 · 做过 ${p.done} · 会了 ${p.ok}`, '按套刷'));
  filterBar(qs, s.name);
}
function practiceCh(id) {
  if (!CH[id]) return notFound(); const qs = Q.filter(q => q.ch === id).sort(byWeight), p = store.progress(qs.map(q => q.id));
  main.append(head(CH[id], `${qs.length} 题 · 做过 ${p.done} · 会了 ${p.ok}`, '按章刷'));
  const back = link(`#/learn/${id}`, icon('book') + '<span>先看这一章的讲解</span>', 'btn ghost sm'); main.append(back);
  filterBar(qs, CH[id]);
}
function practiceHub() {
  main.append(head('刷题', '按套刷往年题，按章刷知识点，或者一屏一题随机刷。做错的、标“不会”的自动进错题本。', '题库'));
  const all = ALL.length, p = store.progress(ALL.map(q => q.id));
  const top = h('div', 'modes');
  top.append(link('#/feed', `<span class="m-ic">${icon('play')}</span><b>抖题</b><small>一屏一题上下滑，没做过和做错的先出现</small>`, 'mode card hot'), link('#/wrong', `<span class="m-ic">${icon('mark')}</span><b>错题本</b><small>${store.wrongIds().length} 道待复习</small>`, 'mode card'), link('#/exam', `<span class="m-ic">${icon('exam')}</span><b>模拟考试</b><small>限时 120 分钟，交卷出分</small>`, 'mode card'));
  main.append(top);
  const s = h('section', 'sec'); s.append(sec('按套', `<span class="soft small">共 ${all} 题 · 会了 ${p.ok}</span>`)); const pp = h('div', 'papers');
  [['hot', HOT], ...Object.entries(SETS)].forEach(([id, x]) => { const ids = (id === 'hot' ? hotQs() : ALL.filter(q => q.set === id)).map(q => q.id), pr = store.progress(ids); pp.append(link(`#/set/${id}`, `${ring(pr.ok, pr.all, 58)}<span><b>${x.name}</b><small>${x.sub}</small><small>${pr.done} / ${pr.all} 题</small></span>`, 'paper card')); });
  s.append(pp); main.append(s);
  const s1 = h('section', 'sec'); s1.append(sec('历年期末题', '<span class="soft small">来自 007 历年题 · 11 套 · 每套按原卷顺序</span>')); const pq = h('div', 'papers');
  Object.entries(PAPERS).forEach(([id, x]) => { const pr = store.progress(x.qs.map(q => q.id)); pq.append(link(`#/set/${id}`, `${ring(pr.ok, pr.all, 58)}<span><b>${x.name}</b><small>${x.sub}</small><small>${pr.done} / ${pr.all} 题</small></span>`, 'paper card')); });
  s1.append(pq); main.append(s1);
  const s2 = h('section', 'sec'); s2.append(sec('按章')); const g = h('div', 'chs grid compact');
  LEARN.forEach((c, i) => { const ids = Q.filter(q => q.ch === c.id).map(q => q.id), pr = store.progress(ids); g.append(link(`#/ch/${c.id}`, `<span class="ch-n">${String(i + 1).padStart(2, '0')}</span><b>${c.name}</b><span class="ch-f"><span>${pr.ok} / ${pr.all}</span><span class="mini"><i style="width:${pr.all ? pr.ok / pr.all * 100 : 0}%"></i></span></span>`, 'ch card')); });
  s2.append(g); main.append(s2);
}
function wrong() {
  const ids = [...new Set(store.wrongIds())].filter(find), qs = ids.map(find);
  main.append(head('错题本', qs.length ? `${qs.length} 道题：做错的、标“不会 / 模糊”的、点过收藏的。重新做对后会自动移出（收藏的要手动取消）。` : '还没有错题。做错的题和标“不会”的题会自动出现在这里。', '复习'));
  if (qs.length) filterBar(qs, '错题本'); else main.append(link('#/feed', '去抖题', 'btn pri'));
}

/* ───────── 抖题 ───────── */
function feed() {
  document.body.classList.add('immersive');
  const pool = Q.filter(q => !['ok'].includes(store.status(q.id)));
  const order = [...shuffle(pool.filter(q => store.status(q.id))).sort((a, b) => b.w - a.w), ...shuffle(pool.filter(q => !store.status(q.id))).sort((a, b) => b.w - a.w)];
  const list = order.length ? order : shuffle(Q);
  const f = h('div', 'feed'), top = h('div', 'feed-top'), n = h('span', 'num');
  top.append(link('#/practice', icon('left') + '<span>退出</span>', 'fb'), n, btn(icon('shuffle') + '<span>换一批</span>', () => route(), 'fb'));
  const sc = h('div', 'feed-sc'); let made = 0;
  const add = k => { if (k >= list.length) return; const s = h('section', 'slide'); s.append(renderQ(list[k], { index: k + 1 })); s.dataset.k = k; sc.append(s); made = k + 1; };
  for (let k = 0; k < Math.min(4, list.length); k++) add(k);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const k = +e.target.dataset.k; n.textContent = `${k + 1} / ${list.length}`; if (k + 2 >= made) add(made); } }), { root: sc, threshold: .6 });
  new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(x => io.observe(x)))).observe(sc, { childList: true }); sc.querySelectorAll('.slide').forEach(x => io.observe(x));
  const key = e => { if (e.target.matches?.('input')) return; if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); sc.scrollBy({ top: sc.clientHeight, behavior: 'smooth' }); } if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); sc.scrollBy({ top: -sc.clientHeight, behavior: 'smooth' }); } };
  addEventListener('keydown', key);
  f.append(top, sc, h('p', 'feed-hint', '上下滑动换题')); main.append(f);
  cleanup = () => { removeEventListener('keydown', key); io.disconnect(); document.body.classList.remove('immersive'); };
}

/* ───────── 模拟考试 ───────── */
function examHub() {
  main.append(head('模拟考试', '与期末同样的结构：20 道选择、10 个填空、10 道判断、5 道应用题，满分 100，限时 120 分钟。客观题自动判分；应用题交卷后对照完整解答自评。', '整卷'));
  const g = h('div', 'exams');
  EXAMS.forEach(e => {
    const r = store.examRec(e.id), cnt = t => e.qs.filter(q => t === 'big' ? q.kind : q.type === t).length;
    const kinds = e.qs.filter(q => q.kind).map(q => KINDS[q.kind].short).join(' · ');
    g.append(link(`#/exam/${e.id}`, `<div class="ex-h"><b>${e.name}</b>${e.real ? '<span class="pill">真题</span>' : ''}</div><p class="soft small">应用题：${kinds}</p><div class="ex-s"><span>选择 ${cnt('choice')}</span><span>填空 ${cnt('fill')}</span><span>判断 ${cnt('judge')}</span><span>应用题 ${cnt('big')}</span></div><div class="ex-f">${r ? `<span>上次 <b class="num">${r.got}</b> 分 · 最高 <b class="num">${r.best}</b></span>` : '<span class="soft">还没考过</span>'}<span class="go">开始${icon('right')}</span></div>`, 'exam card'));
  });
  main.append(g);
}
function exam(id) {
  const e = EXAMS.find(x => x.id === id); if (!e) return notFound();
  document.body.classList.add('exam-mode');
  const bar = h('div', 'exam-top'); bar.append(link('#/exam', icon('left') + '<span>退出考试</span>', 'btn ghost sm'), h('b', '', e.name));
  main.append(bar, runner(e.qs, { exam: e }));
  const c0 = cleanup; cleanup = () => { c0?.(); document.body.classList.remove('exam-mode'); };
}

function notFound() { main.append(head('找不到这个页面'), link('#/', '回首页', 'btn pri')); }

/* ───────── 路由 ───────── */
let cleanup = null;
const ROUTES = [
  [/^$/, home, ''], [/^onepage$/, onepage, 'onepage'], [/^big$/, bigHub, 'big'], [/^big\/(\w+)$/, bigTopic, 'big'],
  [/^learn$/, learnHub, 'learn'], [/^learn\/(\w+)$/, learn, 'learn'], [/^practice$/, practiceHub, 'practice'], [/^set\/(\w+)$/, practiceSet, 'practice'],
  [/^ch\/(\w+)$/, practiceCh, 'practice'], [/^feed$/, feed, 'practice'], [/^wrong$/, wrong, 'wrong'], [/^exam$/, examHub, 'exam'], [/^exam\/(\w+)$/, exam, 'exam'],
];
const TITLES = { '': '操作系统考试速成', onepage: '考前 OnePage', big: '应用题专题', learn: '知识点', practice: '刷题', wrong: '错题本', exam: '模拟考试' };
function route() {
  cleanup?.(); cleanup = null; main.replaceChildren(); main.className = 'wrap';
  const path = location.hash.replace(/^#\/?/, '');
  const r = ROUTES.find(([re]) => re.test(path)) || [null, notFound, ''];
  const m = r[0] ? path.match(r[0]) : [];
  r[1](...(m || []).slice(1));
  document.querySelectorAll('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === r[2]));
  document.title = (r[2] ? TITLES[r[2]] + ' · ' : '') + '操作系统考试速成';
  if (!/^(feed)$/.test(path)) scrollTo(0, 0);
  main.classList.add('enter');
}
addEventListener('hashchange', route);
addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) route(); });
route();

/* 深浅色 */
const tb = document.getElementById('theme');
const cur = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const paintT = () => { tb.innerHTML = icon(cur() === 'dark' ? 'sun' : 'moon'); };
tb.onclick = () => { const t = cur() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('osp.theme', t); } catch { /* 忽略 */ } paintT(); };
paintT();
export { esc };
