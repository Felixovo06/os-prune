// 大题：按考试格式渲染完整解答（全部由程序计算），以及可自己改数据的计算器
import { h, esc, btn } from './ui.js';
import { schedule, r2, ALGOS } from './sim/sched.js';
import { disk, DISK } from './sim/disk.js';
import { replace, PAGE } from './sim/page.js';
import { needOf, safety, request } from './sim/banker.js';
import { paging, tlbRun, hex, parseAddr } from './sim/addr.js';
import { makeState, runOps } from './sim/group.js';
import { precedence, layers } from './sim/pv.js';

const num = (x, d) => d ? Number(x).toFixed(d) : String(+(+x).toFixed(4));
const tbl = (head, rows, cls = '') => `<div class="tw"><table class="t ${cls}"><thead><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${(r.cells || r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const vec = v => v.join('&ensp;');
const sub = s => s.replace(/^([A-Za-z]+)(\d+)$/, '$1<sub>$2</sub>');

/* ───────── 进程调度 ───────── */
function gantt(r, procs) {
  const t0 = Math.min(...r.segs.map(s => s.s)), t1 = Math.max(...r.segs.map(s => s.e)), W = 640, pad = 8, sc = (W - 2 * pad) / (t1 - t0 || 1);
  const ticks = [...new Set(r.segs.flatMap(s => [s.s, s.e]))].sort((a, b) => a - b);
  const bars = r.segs.map(s => `<g><rect x="${pad + (s.s - t0) * sc}" y="6" width="${Math.max(1, (s.e - s.s) * sc)}" height="34" rx="5" class="g c${s.idx % 8}"/>${(s.e - s.s) * sc > 22 ? `<text x="${pad + (s.s + s.e - 2 * t0) / 2 * sc}" y="28" class="gt">${esc(s.name)}</text>` : ''}</g>`).join('');
  const dense = ticks.length * 34 > W;
  const tk = ticks.map((t, i) => `<line x1="${pad + (t - t0) * sc}" x2="${pad + (t - t0) * sc}" y1="40" y2="46" class="tick"/>${!dense || i % 2 === 0 || i === ticks.length - 1 ? `<text x="${pad + (t - t0) * sc}" y="60" class="tl">${num(t, r.decimals)}</text>` : ''}`).join('');
  return `<figure class="gantt"><svg viewBox="0 0 ${W} 66" role="img" aria-label="甘特图">${bars}${tk}</svg><figcaption>${procs.map((p, i) => `<span><i class="c${i % 8}"></i>${esc(p.name)}</span>`).join('')}</figcaption></figure>`;
}
export function solveSched(d) {
  const out = [];
  d.algos.forEach((al, k) => {
    const r = schedule(d.procs, { algo: al, q: d.q || 1, bigHigh: d.bigHigh, rrNew: d.rrNew || 'before' }), dd = r.decimals;
    const hasPri = al === 'prio' || al === 'pprio';
    const head = [d.job ? '作业' : '进程', '到达', '服务', ...(hasPri ? ['优先数'] : []), ...(d.job ? ['装入主存'] : []), '开始', '完成', '等待', '周转', '带权周转'];
    const rows = r.rows.map(x => [sub(x.name), num(x.arrive, dd), num(x.burst, dd), ...(hasPri ? [x.pri] : []), ...(d.job ? [num(x.arrive, dd)] : []), num(x.start, dd), num(x.finish, dd), num(x.wait, dd), num(x.turn, dd), r2(x.weighted)]);
    const pad = head.length - 3;
    rows.push({ cls: 'avg', cells: [`平均`, ...Array(pad - 1).fill(''), r2(r.avgWait), r2(r.avgTurn), r2(r.avgWeighted)] });
    let extra = '';
    if (al === 'rr') extra = `<details class="trace"><summary>逐个时间片看就绪队列</summary>${tbl(['时刻', '运行', '此时就绪队列（队首在左）'], r.trace.map(x => [num(x.t, dd), sub(x.run), x.wait.map(sub).join(' → ') || '空']))}</details>`;
    out.push(`<section class="sol-part"><h4>（${k + 1}）${ALGOS[al]}${al === 'rr' ? `（时间片 ${d.q || 1}）` : ''}</h4><p class="order">调度次序：${(al === 'rr' || al === 'pprio' ? r.segs.map(s => sub(s.name)) : r.order.map(sub)).join(' → ')}</p>${gantt(r, d.procs)}${tbl(head, rows, 'num')}${extra}<p class="sum">平均周转时间 = <b>${r2(r.avgTurn)}</b>，平均带权周转时间 = <b>${r2(r.avgWeighted)}</b></p></section>`);
  });
  return out.join('');
}

/* ───────── 磁盘调度 ───────── */
function diskChart(start, r, max) {
  const W = 380, H = 30 + r.order.length * 30, pad = 22, x = v => pad + v / max * (W - 2 * pad);
  const pts = [start, ...r.order].map((v, i) => [x(v), 20 + i * 30]);
  const axis = [0, max].map(v => `<text x="${x(v)}" y="12" class="tl">${v}</text>`).join('');
  return `<figure class="dchart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="磁头移动轨迹">${axis}<line x1="${pad}" x2="${W - pad}" y1="16" y2="16" class="axis"/><polyline points="${pts.map(p => p.join(',')).join(' ')}" class="path"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i ? 4 : 5}" class="${i ? 'dot' : 'dot0'}"/><text x="${p[0] + (p[0] > W - 50 ? -8 : 8)}" y="${p[1] + 4}" class="dl" style="text-anchor:${p[0] > W - 50 ? 'end' : 'start'}">${i ? r.order[i - 1] : start}</text>`).join('')}</svg></figure>`;
}
export function solveDisk(d) {
  return d.algos.map((al, k) => {
    const r = disk(d.start, d.reqs, al, d.dir || 'up');
    const note = al === 'scan' ? `磁头当前向磁道号${d.dir === 'down' ? '减小' : '增大'}方向移动，先把这一方向的请求按序服务完，再掉头。` : al === 'cscan' ? `只沿磁道号${d.dir === 'down' ? '减小' : '增大'}方向服务，到头后立即返回另一端最${d.dir === 'down' ? '大' : '小'}的请求，再同向扫描（返回这一段也计入移动量）。` : al === 'sstf' ? '每次选离当前磁头最近的请求。' : '按请求到达的先后顺序。';
    return `<section class="sol-part"><h4>（${k + 1}）${DISK[al]}</h4><p class="soft small">${note}</p><div class="split">${tbl(['被访问的下一个磁道号', '移动距离（磁道数）'], r.order.map((t, i) => [t, r.moves[i]]), 'num')}${diskChart(d.start, r, d.max || Math.max(199, ...d.reqs, d.start))}</div><p class="sum">存取臂移动总量 = ${r.moves.join(' + ')} = <b>${r.total}</b>，平均移动量 = ${r.total} / ${r.order.length} = <b>${r2(r.avg)}</b></p></section>`;
  }).join('');
}

/* ───────── 页面置换 ───────── */
export function solvePage(d) {
  return d.algos.map((al, k) => {
    const r = replace(d.refs, d.m, al);
    const head = `<tr><th></th>${r.cols.map(c => `<th>${c.ref}</th>`).join('')}</tr>`;
    const rows = Array.from({ length: d.m }, (_, i) => `<tr><th>块 ${i + 1}</th>${r.cols.map(c => `<td class="${c.fault ? (c.at === i ? 'new' : '') : 'dim'}">${c.fault || true ? (c.frames[i] ?? '') : ''}</td>`).join('')}</tr>`).join('');
    const f = `<tr class="flt"><th>缺页</th>${r.cols.map(c => `<td>${c.fault ? '<b>×</b>' : '<span class="soft">✓</span>'}</td>`).join('')}</tr><tr class="vic"><th>淘汰</th>${r.cols.map(c => `<td>${c.victim ?? ''}</td>`).join('')}</tr>`;
    return `<section class="sol-part"><h4>（${k + 1}）${PAGE[al]}</h4><div class="tw"><table class="t pg">${head}${rows}${f}</table></div><p class="sum">缺页次数 = <b>${r.faults}</b>，缺页率 = ${r.faults} / ${d.refs.length} = <b>${r2(r.rate * 100)}%</b></p></section>`;
  }).join('') + `<p class="soft small">表中橙色格是本次调入的页；灰色列表示命中（没有缺页）。前 ${d.m} 次调入空闲块也算缺页。</p>`;
}

/* ───────── 银行家算法 ───────── */
const P_ = i => `P<sub>${i}</sub>`;
function safeTable(s) {
  return tbl(['进程', 'Work', 'Need', 'Allocation', 'Work + Allocation', 'Finish'], s.rows.map(x => [P_(x.p), vec(x.work), vec(x.need), vec(x.alloc), vec(x.wa), 'true']), 'num');
}
export function solveBanker(d) {
  const need = needOf(d.max, d.alloc), s = safety(d.avail, d.alloc, need), R = d.res || ['A', 'B', 'C', 'D'].slice(0, d.avail.length);
  let o = `<section class="sol-part"><h4>（1）Need = Max − Allocation</h4>${tbl(['进程', `Need（${R.join(' ')}）`], need.map((v, i) => [P_(i), vec(v)]), 'num')}</section>`;
  o += `<section class="sol-part"><h4>（2）安全性检查</h4><p class="soft small">Work 初值 = Available = (${d.avail.join(', ')})。依次找 Need ≤ Work 且未完成的进程，让它完成并归还资源：Work = Work + Allocation。</p>${safeTable(s)}<p class="sum">${s.safe ? `存在安全序列 {${s.seq.map(P_).join(', ')}}，故系统是<b>安全</b>的。` : `剩余进程 ${s.stuck.map(P_).join('、')} 的 Need 都无法满足，找不到安全序列，系统<b>不安全</b>。`}</p></section>`;
  if (d.req) {
    const { p, v } = d.req, r = request(p, v, d.avail, d.alloc, d.max), rq = `Request<sub>${p}</sub>(${v.join(', ')})`;
    o += `<section class="sol-part"><h4>（3）${P_(p)} 请求 (${v.join(', ')})</h4><ol class="chk"><li>${rq} ${r.c1 ? '≤' : '&gt;'} Need<sub>${p}</sub>(${r.need[p].join(', ')})${r.c1 ? '' : '，请求超过所宣布的最大值，出错'}</li>`;
    if (r.c1) o += `<li>${rq} ${r.c2 ? '≤' : '&gt;'} Available(${d.avail.join(', ')})${r.c2 ? '' : '，资源不足，P' + p + ' 须等待'}</li>`;
    if (r.c1 && r.c2) {
      o += `<li>试探分配：Allocation<sub>${p}</sub> = (${r.alloc2[p].join(', ')})，Need<sub>${p}</sub> = (${r.need2[p].join(', ')})，Available = (${r.avail2.join(', ')})</li><li>对新状态做安全性检查：</li></ol>${safeTable(r.s)}`;
      o += `<p class="sum">${r.ok ? `找到安全序列 {${r.s.seq.map(P_).join(', ')}}，所以<b>能立即满足</b> ${P_(p)} 的请求。` : `找不到安全序列，新状态不安全，所以<b>不能立即满足</b>，${P_(p)} 等待，恢复原状态。`}</p>`;
    } else o += `</ol><p class="sum"><b>不能立即满足</b>。</p>`;
    o += '</section>';
  }
  return o;
}

/* ───────── 地址变换（基本分页） ───────── */
function pagingFig(r, d, show) {
  const L = show(r.page), O = show(r.off), F = r.oob ? '—' : show(r.frame);
  const rows = d.table.map((b, i) => `<g class="${i === r.page ? 'hl' : ''}"><rect x="250" y="${206 + i * 26}" width="70" height="26"/><rect x="320" y="${206 + i * 26}" width="70" height="26"/><text x="285" y="${223 + i * 26}">${show(i)}</text><text x="355" y="${223 + i * 26}">${show(b)}</text></g>`).join('');
  const ty = 206 + Math.min(r.page, d.table.length - 1) * 26 + 13, bottom = 206 + d.table.length * 26;
  return `<figure class="afig"><svg viewBox="0 0 620 ${bottom + 16}" role="img" aria-label="地址变换图">
<text x="30" y="34" class="lbl">页表寄存器</text><rect x="30" y="44" width="90" height="34"/><rect x="120" y="44" width="90" height="34"/><text x="75" y="66">页表始址</text><text x="165" y="66">页表长度 ${d.table.length}</text>
<text x="400" y="34" class="lbl">逻辑地址 ${r.la ?? ''}</text><rect x="400" y="44" width="80" height="34" class="key"/><rect x="480" y="44" width="110" height="34"/><text x="440" y="66">页号 ${L}</text><text x="535" y="66">页内 ${O}</text>
<circle cx="300" cy="61" r="20" class="op"/><text x="300" y="67" class="opt">&gt;</text><line x1="210" y1="61" x2="278" y2="61" class="ar"/><line x1="300" y1="41" x2="300" y2="20" class="ar ${r.oob ? 'bad' : ''}"/><text x="300" y="13" class="lbl ${r.oob ? 'bad' : ''}">越界中断</text>
<polyline points="440,78 440,140 300,140 300,83" class="ar ln"/><circle cx="75" cy="140" r="18" class="op"/><text x="75" y="146" class="opt">+</text><line x1="75" y1="78" x2="75" y2="120" class="ar"/><line x1="300" y1="140" x2="95" y2="140" class="ar"/>
<polyline points="75,158 75,${ty} 248,${ty}" class="ar ln"/><text x="250" y="198" class="lbl">页表（页号 | 块号）</text>${rows}
<line x1="390" y1="${ty}" x2="438" y2="${ty}" class="ar"/><text x="440" y="${ty - 24}" class="lbl">物理地址</text><rect x="440" y="${ty - 17}" width="70" height="34" class="key"/><rect x="510" y="${ty - 17}" width="80" height="34"/><text x="475" y="${ty + 5}">${F}</text><text x="550" y="${ty + 5}">${O}</text>
<polyline points="535,78 535,${ty - 17 - 4}" class="ar ln dash"/></svg></figure>`;
}
export function solvePaging(d) {
  const ishex = d.hex, show = v => ishex ? hex(v) : String(v), bits = Math.log2(d.size);
  return d.addrs.map((a, k) => {
    const la = typeof a === 'number' ? a : parseAddr(a), r = { ...paging(la, d.size, d.table), la: ishex ? hex(la) : la };
    const how = ishex && Number.isInteger(bits)
      ? `页面大小 ${d.sizeLabel || d.size} = 2<sup>${bits}</sup>，低 ${bits} 位是页内地址，其余高位是页号。${hex(la)} → 页号 P = ${hex(r.page)}，页内地址 W = ${hex(r.off)}。`
      : `页号 P = ⌊${la} / ${d.size}⌋ = ${r.page}，页内地址 W = ${la} mod ${d.size} = ${r.off}。`;
    const res = r.oob ? `页号 ${show(r.page)} ≥ 页表长度 ${d.table.length}，产生<b>越界中断</b>。` : `查页表得块号 ${show(r.frame)}，物理地址 = ${show(r.frame)} × ${d.size} + ${show(r.off)} = <b>${ishex ? hex(r.pa) : r.pa}</b>${ishex ? '' : ''}。`;
    return `<section class="sol-part"><h4>${d.addrs.length > 1 ? `（${k + 1}）` : ''}逻辑地址 ${ishex ? hex(la) : la}</h4><ol class="chk"><li>${how}</li><li>比较页号与页表长度：${r.page} ${r.oob ? '≥' : '&lt;'} ${d.table.length}${r.oob ? '，越界' : '，不越界'}。</li><li>${res}</li></ol>${d.fig === false ? '' : pagingFig(r, d, show)}</section>`;
  }).join('');
}

/* ───────── 请求分页 + 快表 ───────── */
const ns = (v, lab) => v >= 1e6 && lab ? lab : `${v}ns`;
export function solveTlb(d) {
  const steps = tlbRun(d.seq.map(parseAddr), { offBits: d.offBits, tlb: d.tlb, mem: d.mem, fault: d.fault, resident: d.resident, table: d.table.map(([f, v]) => ({ frame: f === null ? null : parseAddr(f), valid: !!v })) });
  const fl = d.faultLabel, bits = d.offBits;
  let o = `<section class="sol-part"><h4>（1）各次访问所需时间</h4><p class="soft small">页面大小 ${d.pageLabel} = 2<sup>${bits}</sup>B，虚地址低 ${bits} 位是页内位移${bits % 4 === 0 ? `（十六进制低 ${bits / 4} 位）` : ''}，其余高位是页号。</p>`;
  o += steps.map(s => {
    const exprParts = s.parts.map(p => ns(p[1], p[1] >= 1e6 ? fl : null));
    const small = s.parts.filter(p => p[1] < 1e6).reduce((a, p) => a + p[1], 0), big = s.total >= 1e6;
    const why = s.kind === 'hit' ? '页号在快表中（之前访问过），直接合成物理地址后访存。' : s.kind === 'miss' ? '快表中没有（快表初始为空或尚未装入），查页表命中，合成物理地址后访存；同时把该页表项装入快表。' : `快表未命中，查页表发现有效位为 0，产生缺页中断。${s.victim !== null ? `驻留集已满（${d.resident} 页），按 LRU 淘汰最近最久未使用的 ${s.victim} 号页，把它的页框分给 ${s.p} 号页。` : ''}缺页处理后返回原指令重新执行，因处理时间已含更新快表和页表，接着直接合成物理地址访存。`;
    return `<div class="acc ${s.kind}"><div class="acc-h"><b>${hex(s.va)}</b><span>页号 ${s.p}，页内位移 ${hex(s.off, bits / 4).replace('H', '')}H</span><em>${s.kind === 'hit' ? '快表命中' : s.kind === 'miss' ? '快表未命中' : '缺页'}</em></div><p>${why}</p><p class="calc">${s.parts.map(p => `<span title="${p[0]}">${p[0]} ${ns(p[1], p[1] >= 1e6 ? fl : null)}</span>`).join('<i>+</i>')}</p><p class="calc-r">共计 ${exprParts.join(' + ')} = <b>${big ? `${fl} + ${small}ns ≈ ${fl}` : `${s.total}ns`}</b></p></div>`;
  }).join('') + '</section>';
  const tgt = steps.find(s => s.va === parseAddr(d.ask));
  if (tgt) o += `<section class="sol-part"><h4>（2）虚地址 ${hex(tgt.va)} 的物理地址</h4><p>${tgt.kind === 'fault' ? `访问 ${hex(tgt.va)} 时 ${tgt.p} 号页不在内存，产生缺页中断。驻留集大小为 ${d.resident}，${tgt.victim !== null ? `须从当前驻留的 ${tgt.before.join('、')} 号页中淘汰一页。按访问先后，${tgt.before.join(' → ')}（越靠前越久没被访问），按 LRU 淘汰 ${tgt.victim} 号页，${hex(tgt.va)} 所在页装入其页框 ${hex(tgt.frame)}` : `装入空闲页框 ${hex(tgt.frame)}`}。` : `${tgt.p} 号页在内存，页框号为 ${hex(tgt.frame)}。`}物理地址 = 页框号拼上页内位移 = <b>${hex(tgt.pa)}</b>。</p></section>`;
  return o;
}

/* ───────── 成组链接 ───────── */
function stackRows(n, known, size, { tailEmpty = true } = {}) {
  const show = new Set([0, n - 1, ...Object.keys(known).map(Number)].filter(i => i >= 0 && i < n));
  if (tailEmpty) { for (let i = n; i < Math.min(n + 2, size); i++) show.add(i); show.add(size - 2); show.add(size - 1); }
  const idx = [...show].filter(i => i >= 0 && i < size).sort((a, b) => a - b), rows = [];
  idx.forEach((i, k) => { if (k && i - idx[k - 1] > 1) rows.push({ gap: true }); rows.push({ i, v: i < n ? (known[i] ?? null) : undefined }); });
  return rows;
}
export function groupFig(st, title = '') {
  const known = {}; st.free.forEach((v, i) => { if (v !== null && v !== undefined) known[i] = v; });
  const rows = stackRows(st.n, known, st.size), RH = 26, X = 96, Wc = 64; let y = 22;
  let svg = `<text x="${X - 10}" y="${y + 17}" class="lbl r">s-free</text><rect x="${X}" y="${y}" width="${Wc}" height="${RH}" class="key"/><text x="${X + Wc / 2}" y="${y + 17}">${st.n}</text>`; y += RH + 6;
  const ys = {}; let maxY = y;
  rows.forEach(r => {
    if (r.gap) { svg += `<rect x="${X}" y="${y}" width="${Wc}" height="${RH}"/><text x="${X + Wc / 2}" y="${y + 17}">⋮</text>`; y += RH; return; }
    ys[r.i] = y + RH / 2;
    svg += `<text x="${X - 10}" y="${y + 17}" class="lbl r">free[${r.i}]</text><rect x="${X}" y="${y}" width="${Wc}" height="${RH}" class="${r.v === undefined ? 'empty' : ''}"/><text x="${X + Wc / 2}" y="${y + 17}">${r.v === undefined ? '' : r.v === null ? '⋮' : r.v}</text>`; y += RH;
  });
  maxY = y;
  // 栈顶附近的空闲块
  let bx = X + Wc + 40; const tops = Object.keys(known).map(Number).filter(i => i > 0 && i >= st.n - 4);
  tops.forEach(i => { svg += `<line x1="${X + Wc}" y1="${ys[i]}" x2="${bx - 2}" y2="${ys[i]}" class="ar"/><rect x="${bx}" y="${ys[i] - 11}" width="40" height="22" class="blk"/><text x="${bx + 52}" y="${ys[i] + 5}" class="lbl l">${known[i]}#</text>`; });
  // free[0] 指向的组块
  let gx = X + Wc + 130, cur = st.n > 0 ? known[0] : undefined, fromY = ys[0], fromX = X + Wc, depth = 0;
  while (cur !== undefined && st.blocks[cur] && depth < 2) {
    const g = st.blocks[cur], gk = g.known, gr = stackRows(g.n, gk, st.size, { tailEmpty: false }); let gy = 22;
    svg += `<polyline points="${fromX},${fromY} ${gx - 22},${fromY} ${gx - 22},${gy + RH / 2} ${gx - 2},${gy + RH / 2}" class="ar ln"/>`;
    svg += `<rect x="${gx}" y="${gy}" width="54" height="${RH}" class="key"/><text x="${gx + 27}" y="${gy + 17}">${g.n}</text>`; gy += RH;
    const gys = {};
    gr.forEach(r => { if (r.gap) { svg += `<rect x="${gx}" y="${gy}" width="54" height="${RH}"/><text x="${gx + 27}" y="${gy + 17}">⋮</text>`; gy += RH; return; } gys[r.i] = gy + RH / 2; svg += `<rect x="${gx}" y="${gy}" width="54" height="${RH}"/><text x="${gx + 27}" y="${gy + 17}">${r.v ?? '⋮'}</text>`; gy += RH; });
    svg += `<text x="${gx + 27}" y="${gy + 18}" class="lbl">${cur}#</text>`; maxY = Math.max(maxY, gy + 24);
    const gt = Object.keys(gk).map(Number).filter(i => i > 0 && i >= g.n - 4 && depth === 0);
    gt.forEach(i => { svg += `<line x1="${gx + 54}" y1="${gys[i]}" x2="${gx + 84}" y2="${gys[i]}" class="ar"/><rect x="${gx + 86}" y="${gys[i] - 11}" width="36" height="22" class="blk"/><text x="${gx + 128}" y="${gys[i] + 5}" class="lbl l">${gk[i]}#</text>`; });
    fromY = gys[0] ?? 22 + RH * 1.5; fromX = gx + 54; cur = gk[0]; gx += gt.length ? 190 : 120; depth++;
  }
  if (cur !== undefined && depth > 0) { svg += `<line x1="${fromX}" y1="${fromY}" x2="${fromX + 30}" y2="${fromY}" class="ar dash"/><text x="${fromX + 36}" y="${fromY + 5}" class="lbl l">${cur}# …</text>`; gx += 40; }
  return `<figure class="gfig">${title ? `<figcaption>${title}</figcaption>` : ''}<svg viewBox="0 0 ${Math.max(gx + 20, 360)} ${maxY + 12}" role="img" aria-label="${title || '空闲盘块号栈'}">${svg}</svg></figure>`;
}
export function solveGroup(d) {
  const st = makeState({ n: d.n, known: d.known, blocks: d.blocks, size: d.size || 100 });
  const res = runOps(st, d.ops);
  return res.map((r, k) => {
    const what = r.op.type === 'alloc' ? `${r.op.who || ''}申请 ${r.op.k} 个盘块` : `${r.op.who || ''}释放 ${r.op.list.length} 个盘块 ${r.op.list.join('、')}`;
    const got = r.op.type === 'alloc' ? `<p class="sum">分配出去的盘块依次为：<b>${r.steps.map(s => s.b).join('、')}</b></p>` : '';
    return `<section class="sol-part"><h4>（${k + 1}）${what}</h4><ol class="chk">${r.steps.map(s => `<li>${s.note}</li>`).join('')}</ol>${got}${groupFig(r.state, `${what}后的状态`)}</section>`;
  }).join('');
}

/* ───────── 前趋图 ───────── */
export function precFig(nodes, edges) {
  const { rows } = layers(nodes, edges.map(e => ({ from: e.from, to: e.to }))), W = 420, RH = 78, pos = {};
  rows.forEach((r, y) => r.forEach((n, x) => pos[n] = [W / (r.length + 1) * (x + 1), 34 + y * RH]));
  const E = edges.map(e => { const [x1, y1] = pos[e.from], [x2, y2] = pos[e.to], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; return `<line x1="${x1 + ux * 20}" y1="${y1 + uy * 20}" x2="${x2 - ux * 22}" y2="${y2 - uy * 22}" class="ar"/><text x="${(x1 + x2) / 2 + uy * 10}" y="${(y1 + y2) / 2 - ux * 10 + 4}" class="el">${e.sem}</text>`; }).join('');
  const N = nodes.map(n => `<circle cx="${pos[n][0]}" cy="${pos[n][1]}" r="19" class="nd"/><text x="${pos[n][0]}" y="${pos[n][1] + 5}">${n.replace(/(\d+)/, '<tspan class="ss" dy="3">$1</tspan>')}</text>`).join('');
  return `<figure class="pfig"><svg viewBox="0 0 ${W} ${34 + (rows.length - 1) * RH + 30}" role="img" aria-label="前趋图">${E}${N}</svg></figure>`;
}
export function solvePrec(d) {
  const g = precedence(d.nodes, d.edges);
  const code = `Var ${g.sems.join(', ')}: semaphore := ${g.sems.map(() => 0).join(', ')};\nbegin\n  parbegin\n${g.procs.map(p => '    ' + p.line).join('\n')}\n  parend\nend`;
  return `<section class="sol-part"><h4>思路</h4><p>图中每条有向边 S<sub>i</sub> → S<sub>j</sub> 设一个初值为 0 的信号量：S<sub>i</sub> 执行完后对它做 <b>V</b>，S<sub>j</sub> 开始前对它做 <b>P</b>。一个结点有几条入边就先做几个 P，有几条出边就最后做几个 V。</p>${precFig(d.nodes, g.edges)}</section><section class="sol-part"><h4>答案</h4>${codeBlock(code)}</section>`;
}

/* ───────── P、V 代码块 ───────── */
export function codeBlock(src) {
  const kw = /\b(Var|semaphore|begin|end|parbegin|parend|repeat|until|false|true|while|do|if|then|else|wait|signal|integer|procedure|cobegin|coend)\b/g;
  const html = esc(src).replace(/(\/\/[^\n]*)/g, '<i class="cm">$1</i>').replace(kw, '<b class="kw">$1</b>').replace(/\b([PV])\(/g, '<b class="pv">$1</b>(');
  return `<pre class="code"><code>${html}</code></pre>`;
}

export const SOLVE = { sched: solveSched, disk: solveDisk, page: solvePage, banker: solveBanker, paging: solvePaging, tlb: solveTlb, group: solveGroup, prec: solvePrec, pv: d => d.answer };

/* ───────── 可交互的计算器 ───────── */
const field = (label, input) => `<label class="fld"><span>${label}</span>${input}</label>`;
const ta = (name, val, rows = 5) => `<textarea name="${name}" rows="${rows}" spellcheck="false">${esc(val)}</textarea>`;
const inp = (name, val, w = '') => `<input name="${name}" value="${esc(val)}" ${w ? `style="width:${w}"` : ''} spellcheck="false">`;
const sel = (name, opts, cur) => `<select name="${name}">${Object.entries(opts).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join('')}</select>`;
const checks = (name, opts, cur) => `<span class="checks">${Object.entries(opts).map(([k, v]) => `<label><input type="checkbox" name="${name}" value="${k}"${cur.includes(k) ? ' checked' : ''}><span>${v}</span></label>`).join('')}</span>`;
const nums = s => s.split(/[\s,，、]+/).filter(Boolean).map(Number);

const LAB = {
  sched: {
    form: () => field('进程表（每行：名称 到达时间 服务时间 优先数）', ta('procs', 'P1 0 3 3\nP2 2 6 5\nP3 4 4 1\nP4 6 5 2\nP5 8 2 4', 6)) + `<div class="row">${field('算法', checks('algos', ALGOS, ['fcfs', 'prio', 'rr']))}</div><div class="row">${field('时间片', inp('q', '1', '64px'))}${field('优先数', sel('big', { 0: '越小越优先', 1: '越大越优先' }, '0'))}${field('RR 同时到达', sel('rrNew', { before: '新来的排在刚用完时间片的进程前', after: '新来的排在后面' }, 'before'))}</div>`,
    read: f => ({ procs: f.procs.value.trim().split('\n').filter(Boolean).map(l => { const [name, a, b, p] = l.trim().split(/\s+/); return { name, arrive: +a, burst: +b, pri: +(p ?? 0) }; }), algos: [...f.querySelectorAll('[name=algos]:checked')].map(x => x.value), q: +f.q.value || 1, bigHigh: f.big.value === '1', rrNew: f.rrNew.value }),
    ok: d => d.procs.length && d.procs.every(p => p.name && p.burst > 0 && p.arrive >= 0) && d.algos.length,
  },
  disk: {
    form: () => `<div class="row">${field('当前磁道', inp('start', '120', '80px'))}${field('最大磁道号', inp('max', '199', '80px'))}${field('移动方向', sel('dir', { up: '磁道号增大', down: '磁道号减小' }, 'up'))}</div>${field('请求队列（按到达先后）', inp('reqs', '100, 110, 10, 165, 24, 80, 72, 45'))}${field('算法', checks('algos', DISK, ['fcfs', 'sstf', 'scan', 'cscan']))}`,
    read: f => ({ start: +f.start.value, max: +f.max.value, dir: f.dir.value, reqs: nums(f.reqs.value), algos: [...f.querySelectorAll('[name=algos]:checked')].map(x => x.value) }),
    ok: d => d.reqs.length && d.algos.length && !isNaN(d.start),
  },
  page: {
    form: () => `${field('页面引用串', inp('refs', '4 3 2 1 4 3 5 4 3 2 1 5'))}<div class="row">${field('物理块数', inp('m', '3', '64px'))}${field('算法', checks('algos', PAGE, ['fifo', 'lru', 'opt']))}</div>`,
    read: f => ({ refs: nums(f.refs.value), m: Math.max(1, +f.m.value | 0), algos: [...f.querySelectorAll('[name=algos]:checked')].map(x => x.value) }),
    ok: d => d.refs.length && d.algos.length && d.m <= 8,
  },
  banker: {
    form: () => `<div class="row">${field('Allocation（每行一个进程）', ta('alloc', '0 0 1 2\n1 0 0 0\n1 3 5 4\n0 6 3 2\n0 0 1 4'))}${field('Max', ta('max', '0 0 1 2\n1 7 5 0\n2 3 5 6\n0 6 5 2\n0 6 5 6'))}</div><div class="row">${field('Available', inp('avail', '1 5 2 0', '140px'))}${field('请求进程号（可空）', inp('rp', '1', '60px'))}${field('请求向量', inp('rv', '0 4 2 0', '140px'))}</div>`,
    read: f => { const m = s => s.trim().split('\n').filter(Boolean).map(nums); const d = { alloc: m(f.alloc.value), max: m(f.max.value), avail: nums(f.avail.value) }; if (f.rp.value.trim() !== '') d.req = { p: +f.rp.value, v: nums(f.rv.value) }; return d; },
    ok: d => d.alloc.length && d.alloc.length === d.max.length && d.alloc.every((r, i) => r.length === d.avail.length && d.max[i].length === d.avail.length) && (!d.req || (d.req.p < d.alloc.length && d.req.v.length === d.avail.length)),
  },
  paging: {
    form: () => `<div class="row">${field('页面大小（字节）', inp('size', '1024', '90px'))}${field('页表：块号（按页号 0,1,2…）', inp('table', '1 10 2 4', '160px'))}${field('逻辑地址（十进制，或带 H 的十六进制）', inp('addrs', '2000', '160px'))}</div>`,
    read: f => { const raw = f.addrs.value.split(/[\s,，]+/).filter(Boolean); const hx = raw.some(a => /h$|^0x/i.test(a)); return { size: +f.size.value, table: f.table.value.split(/[\s,，]+/).filter(Boolean).map(parseAddr), addrs: raw.map(parseAddr), hex: hx }; },
    ok: d => d.size > 0 && d.table.length && d.addrs.every(a => !isNaN(a)),
  },
  tlb: {
    form: () => `<div class="row">${field('页面大小', sel('ob', { 10: '1KB', 11: '2KB', 12: '4KB', 13: '8KB' }, '12'))}${field('访存时间 ns', inp('mem', '100', '70px'))}${field('快表时间 ns', inp('tlb', '10', '70px'))}${field('缺页处理（指数，10 的几次方 ns）', inp('fx', '8', '50px'))}${field('驻留集', inp('res', '2', '50px'))}</div>${field('页表（每行：页框号 有效位；无页框写 -）', ta('table', '101H 1\n- 0\n254H 1', 4))}<div class="row">${field('虚地址访问序列', inp('seq', '2362H 1565H 25A5H', '220px'))}${field('问哪个虚地址的物理地址', inp('ask', '1565H', '90px'))}</div>`,
    read: f => ({ offBits: +f.ob.value, pageLabel: f.ob.selectedOptions[0].text, mem: +f.mem.value, tlb: +f.tlb.value, fault: 10 ** +f.fx.value, faultLabel: `10<sup>${+f.fx.value}</sup>ns`, resident: +f.res.value, table: f.table.value.trim().split('\n').filter(Boolean).map(l => { const [a, b] = l.trim().split(/\s+/); return [a === '-' || a === '—' ? null : a, +b]; }), seq: f.seq.value.split(/[\s,，]+/).filter(Boolean), ask: f.ask.value.trim() }),
    ok: d => d.seq.length && d.table.length && d.resident > 0,
  },
  group: {
    form: () => `<div class="row">${field('s-free', inp('n', '98', '60px'))}${field('栈中已知项（下标:盘块号）', inp('known', '0:23 96:56 97:57', '200px'))}${field('栈容量', inp('size', '100', '60px'))}</div>${field('free[0] 所指组块：块号 = 盘块数; 下标:盘块号（可空）', inp('g', '23 = 100; 0:17 1:18 98:48 99:13'))}${field('操作（每行：释放 16 58 59 / 申请 6）', ta('ops', '释放 16 58 59 60 61\n申请 6', 3))}`,
    read: f => {
      const kv = s => Object.fromEntries(s.split(/[\s,，]+/).filter(x => x.includes(':')).map(x => x.split(':').map(Number)));
      const blocks = {}; const gm = f.g.value.match(/^\s*(\d+)\s*=\s*(\d+)\s*;(.*)$/); if (gm) blocks[+gm[1]] = { n: +gm[2], known: kv(gm[3]) };
      const ops = f.ops.value.trim().split('\n').filter(Boolean).map(l => { const [t, ...r] = l.trim().split(/\s+/); return /申请|alloc/i.test(t) ? { type: 'alloc', k: +r[0] } : { type: 'free', list: r.map(Number) }; });
      return { n: +f.n.value, known: kv(f.known.value), size: +f.size.value || 100, blocks, ops };
    },
    ok: d => d.n >= 0 && d.n <= d.size && d.ops.length,
  },
  prec: {
    form: () => `${field('结点', inp('nodes', 'S1 S2 S3 S4 S5 S6 S7 S8'))}${field('有向边（每行：起点 终点 信号量名）', ta('edges', 'S1 S2 a\nS1 S3 b\nS1 S6 c\nS2 S4 d\nS2 S5 e\nS4 S7 f\nS5 S7 g\nS6 S7 i\nS3 S8 h', 6))}`,
    read: f => ({ nodes: f.nodes.value.split(/[\s,，]+/).filter(Boolean), edges: f.edges.value.trim().split('\n').filter(Boolean).map(l => { const [from, to, sem] = l.trim().split(/\s+/); return { from, to, sem }; }) }),
    ok: d => d.nodes.length && d.edges.every(e => d.nodes.includes(e.from) && d.nodes.includes(e.to)),
  },
};

/** 计算器：改数据 → 立刻出完整解答 */
export function mountLab(kind) {
  const L = LAB[kind]; const box = h('div', 'lab'), f = h('form', 'lab-f', L.form()), out = h('div', 'lab-o sol');
  const go = () => { let d; try { d = L.read(f); } catch { d = null; } if (!d || !L.ok(d)) { out.innerHTML = '<p class="warn">数据格式不对，检查一下每一行的个数。</p>'; return; } try { out.innerHTML = SOLVE[kind](d); } catch (e) { out.innerHTML = '<p class="warn">这组数据算不出来，检查一下输入。</p>'; } };
  f.onsubmit = e => { e.preventDefault(); go(); }; f.addEventListener('change', go);
  let t; f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(go, 350); });
  const b = btn('计算', null, 'pri'); b.type = 'submit'; f.append(h('div', 'row end')); f.lastChild.append(b);
  box.append(f, out); go(); return box;
}
