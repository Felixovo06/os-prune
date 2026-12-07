// 题目卡片：选择 / 填空 / 判断 / 大题
import { h, icon } from './ui.js';
import * as store from './store.js';
import { CH } from './data/bank.js';
import { KINDS, solverOf } from './data/big.js';
import { SOLVE, precFig, groupFig } from './labs.js';

const norm = s => String(s).toLowerCase().replace(/[\s（）()、，,。.．：:；;“”"'‘’\-—−_/／]/g, '').replace(/型$/, '');
const match = (v, ans) => ans.split('|').some(a => norm(a) === norm(v) || (norm(v).length > 1 && norm(a).replace(/文件$|态$|性$/, '') === norm(v).replace(/文件$|态$|性$/, '')));
const TYPE = { choice: '选择', fill: '填空', judge: '判断' };
const wTag = q => q.w === 3 ? `<span class="q-w must">${q.set === 'review' || q.set === 'y2025' ? '原卷' : '原卷同考点'}${q.n >= 2 ? ` · 考过 ${q.n} 次` : ''}</span>` : q.w === 2 ? `<span class="q-w hot">考过 ${q.n} 次</span>` : '';
const setName = q => q.set === 'tao' ? `期末题（${q.paper}）` : SETNAME[q.set];
const SETNAME = { review: '复习题', y2025: '2025 真题', y2021: '2021 真题', lab: '实验测试', tao: '套卷', bank: '题库', cls: '经典问题', m1: '模拟卷一', m2: '模拟卷二', m3: '模拟卷三' };

function selfRate(el, id, onPick) {
  const box = h('div', 'rate', '<span>这题你</span>');
  [['ok', '会了'], ['mid', '模糊'], ['no', '不会']].forEach(([k, t]) => { const b = h('button', `chip r-${k}`, t); b.type = 'button'; b.onclick = () => { box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onPick(k); }; if (store.status(id) === k) b.classList.add('on'); box.append(b); });
  return box;
}

function starBtn(id) {
  const b = h('button', 'star' + (store.starred(id) ? ' on' : ''), icon('mark')); b.type = 'button'; b.title = '收藏到错题本'; b.ariaLabel = '收藏到错题本';
  b.onclick = () => b.classList.toggle('on', store.toggleStar(id)); return b;
}

/** 客观题 */
export function renderQ(q, { mode = 'instant', index, onDone, meta = true } = {}) {
  const el = h('article', 'q card'); el.q = q; let res = '', revealed = false;
  const head = h('div', 'q-h', `<span class="q-no">${index ? index : ''}</span><span class="q-tag">${TYPE[q.type]}</span>${wTag(q)}${meta ? `<span class="q-meta">${CH[q.ch]} · ${setName(q)}</span>` : ''}`); head.append(starBtn(q.id));
  const text = q.type === 'fill' ? q.q.replace(/（\s*）/g, () => '<span class="blank"></span>') : q.q;
  el.append(head, h('div', 'q-t', text));
  const ex = h('div', 'q-ex'), body = h('div', 'q-b'); el.append(body, ex);
  const finish = r => { res = r; if (mode !== 'exam') { store.setStatus(q.id, r); show(); } onDone?.(r); };
  const show = () => {
    if (revealed) return; revealed = true; el.classList.add('done', 'res-' + res);
    const ans = q.type === 'choice' ? `答案 <b>${q.a}</b>` : q.type === 'judge' ? `答案 <b>${q.a ? '√ 正确' : '× 错误'}</b>` : `答案 ${q.a.map(a => `<b>${a.split('|')[0]}</b>`).join('、')}`;
    ex.innerHTML = `<div class="ans ${res}"><span class="badge">${res === 'ok' ? icon('check') + '答对了' : res ? icon('x') + '答错了' : '答案'}</span><span>${ans}</span></div><div class="why">${q.ex}</div>`;
    if (q.type === 'fill' && res !== 'ok' && mode !== 'exam') { const r = h('p', 'small soft fix'); const b = h('button', 'link', '我写的意思一样，算对'); b.type = 'button'; b.onclick = () => { res = 'ok'; store.setStatus(q.id, 'ok'); el.classList.remove('res-no'); el.classList.add('res-ok'); ex.querySelector('.badge').innerHTML = icon('check') + '算对'; r.remove(); onDone?.('ok'); }; r.append(b); ex.append(r); }
  };
  if (q.type === 'choice' || q.type === 'judge') {
    const opts = q.type === 'choice' ? q.opts.map((o, i) => ['ABCD'[i], o]) : [[true, '正确'], [false, '错误']];
    const list = h('div', q.type === 'choice' ? 'opts' : 'opts judge');
    opts.forEach(([k, t]) => {
      const b = h('button', 'opt', `<span class="k">${q.type === 'choice' ? k : k ? '√' : '×'}</span><span>${t}</span>`); b.type = 'button';
      b.onclick = () => { if (revealed) return; list.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); el.pick = k; if (mode === 'exam') { res = k === q.a ? 'ok' : 'no'; onDone?.('sel'); return; } opts.forEach(([kk], i) => { if (kk === q.a) list.children[i].classList.add('right'); }); if (k !== q.a) b.classList.add('wrong'); finish(k === q.a ? 'ok' : 'no'); };
      list.append(b);
    });
    body.append(list);
    el.reveal = () => { if (revealed) return; opts.forEach(([kk], i) => { if (kk === q.a) list.children[i].classList.add('right'); if (kk === el.pick && kk !== q.a) list.children[i].classList.add('wrong'); }); if (!el.pick) res = 'no'; store.setStatus(q.id, res); show(); };
  } else {
    const box = h('div', 'fills'), ins = q.a.map((_, i) => { const w = h('label', 'fill', `<span>${q.a.length > 1 ? i + 1 : ''}</span>`), x = h('input'); x.placeholder = '填写答案'; x.autocomplete = 'off'; x.spellcheck = false; w.append(x); box.append(w); return x; });
    const grade = () => {
      const vals = ins.map(x => x.value.trim()); let good;
      if (q.any) { const left = [...q.a]; good = vals.map(v => { const j = left.findIndex(a => match(v, a)); if (j < 0) return false; left.splice(j, 1); return true; }); }
      else good = vals.map((v, i) => match(v, q.a[i]));
      ins.forEach((x, i) => { x.classList.toggle('right', good[i]); x.classList.toggle('wrong', !good[i]); x.readOnly = true; });
      el.frac = good.filter(Boolean).length / q.a.length; return good.every(Boolean) ? 'ok' : 'no';
    };
    const sub = h('button', 'btn pri sm', '核对'); sub.type = 'button'; sub.onclick = () => { if (!revealed) finish(grade()); };
    ins.forEach((x, i) => x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (i < ins.length - 1) ins[i + 1].focus(); else sub.click(); } }));
    if (mode === 'exam') ins.forEach(x => x.addEventListener('input', () => onDone?.('sel')));
    body.append(box); if (mode !== 'exam') { const row = h('div', 'row'); row.append(sub); const sk = h('button', 'btn ghost sm', '直接看答案'); sk.type = 'button'; sk.onclick = () => { if (!revealed) finish(grade()); }; row.append(sk); body.append(row); }
    el.reveal = () => { if (revealed) return; res = grade(); store.setStatus(q.id, res); show(); };
  }
  el.result = () => res;
  return el;
}

/** 大题 */
export function renderBig(b, { mode = 'instant', index, onDone } = {}) {
  const el = h('article', 'q big card'); el.q = b; let res = '', open = false;
  const head = h('div', 'q-h', `<span class="q-no">${index || ''}</span><span class="q-tag big">${KINDS[b.kind].name}</span><span class="q-meta">${b.pts ? `${b.pts} 分 · ` : ''}${setName(b)}</span>`); head.append(starBtn(b.id));
  el.append(head, h('h3', 'q-title', b.title), h('div', 'q-t', b.prompt));
  if (b.table) el.append(h('div', 'q-fig', b.table));
  if (b.fig && !b.hideFig) el.append(h('div', 'q-fig', precFig(b.data.nodes, b.data.edges)));
  if (b.kind === 'group') el.append(h('div', 'q-fig', b.figHtml()));
  if (b.note) el.append(h('p', 'note', b.note));
  const sol = h('div', 'sol hidden'), bar = h('div', 'row');
  const tog = h('button', 'btn pri', mode === 'exam' ? '交卷后可看答案' : '看完整解答'); tog.type = 'button';
  if (mode === 'exam') tog.disabled = true;
  tog.onclick = () => { open = !open; if (open && !sol.innerHTML) sol.innerHTML = SOLVE[solverOf(b)](b.data); sol.classList.toggle('hidden', !open); tog.textContent = open ? '收起解答' : '看完整解答'; if (open) { rate.hidden = false; } };
  const rate = selfRate(el, b.id, k => { res = k; store.setStatus(b.id, k); onDone?.(k); }); rate.hidden = true;
  bar.append(tog); el.append(bar, sol, rate);
  el.result = () => res; el.reveal = () => { tog.disabled = false; tog.textContent = '看完整解答'; rate.hidden = false; rate.querySelector('span').textContent = '对照答案给自己打分'; };
  el.selfed = () => !!res;
  return el;
}
