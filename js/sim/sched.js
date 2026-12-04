// 进程（作业）调度：给出每个进程的开始、完成、等待、周转、带权周转时间
export const ALGOS = {
  fcfs: '先来先服务 FCFS',
  sjf: '短作业优先 SJF',
  prio: '非抢占式优先级',
  pprio: '抢占式优先级',
  hrrn: '高响应比优先 HRRN',
  rr: '时间片轮转 RR',
};

const decs = x => { const s = String(x); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };

/**
 * procs: [{ name, arrive, burst, pri }]
 * opt: { algo, q, bigHigh（优先数越大优先级越高）, rrNew: 'before' | 'after' }
 * rrNew='before'：同一时刻新到达的进程排在刚用完时间片的进程前面
 */
export function schedule(procs, opt = {}) {
  const { algo = 'fcfs', q = 1, bigHigh = false, rrNew = 'before' } = opt;
  const d = Math.max(0, ...procs.flatMap(p => [p.arrive, p.burst]).map(decs), decs(q));
  const k = 10 ** d, I = x => Math.round(x * k);
  const P = procs.map((p, i) => ({ ...p, i, a: I(p.arrive), b: I(p.burst), left: I(p.burst), s: null, f: null }));
  const segs = [], trace = [], log = [];
  const run = (p, from, to) => {
    if (p.s === null) p.s = from;
    const last = segs[segs.length - 1];
    if (last && last.p === p.i && last.e === from) last.e = to; else segs.push({ p: p.i, s: from, e: to });
    p.left -= to - from; if (!p.left) p.f = to;
  };
  const higher = (x, y) => bigHigh ? x > y : x < y;
  const keyOf = (p, t) => algo === 'sjf' ? p.b / k : algo === 'prio' || algo === 'pprio' ? p.pri : algo === 'hrrn' ? (t - p.a + p.b) / p.b : p.a / k;
  const snap = (ready, t) => ready.map(p => ({ name: p.name, key: keyOf(p, t), wait: (t - p.a) / k, burst: p.b / k, left: p.left / k }));
  const pick = (ready, t) => ready.reduce((best, p) => {
    if (!best) return p;
    if (algo === 'sjf') { if (p.b !== best.b) return p.b < best.b ? p : best; }
    if (algo === 'prio' || algo === 'pprio') { if (p.pri !== best.pri) return higher(p.pri, best.pri) ? p : best; }
    if (algo === 'hrrn') { const r = x => (t - x.a + x.b) / x.b, rp = r(p), rb = r(best); if (rp !== rb) return rp > rb ? p : best; }
    if (p.a !== best.a) return p.a < best.a ? p : best;
    return p.i < best.i ? p : best;
  }, null);

  let t = 0; const pend = () => P.filter(p => p.left > 0);
  if (algo === 'rr') {
    const Q = I(q), queue = [], order = [...P].sort((x, y) => x.a - y.a || x.i - y.i); let n = 0;
    const admit = upto => { while (n < order.length && order[n].a <= upto) queue.push(order[n++]); };
    admit(t);
    while (pend().length) {
      if (!queue.length) { log.push({ t: t / k, idle: true, next: order[n].a / k }); t = Math.max(t, order[n].a); admit(t); continue; }
      const p = queue.shift(), len = Math.min(Q, p.left);
      const before = queue.map(x => x.name);
      run(p, t, t + len); t += len;
      trace.push({ t: (t - len) / k, end: t / k, run: p.name, wait: before, left: p.left / k });
      if (rrNew === 'before') { admit(t); if (p.left) queue.push(p); }
      else { admit(t - 1); if (p.left) queue.push(p); admit(t); }
    }
  } else if (algo === 'pprio') {
    while (pend().length) {
      const ready = pend().filter(p => p.a <= t);
      if (!ready.length) { const nt = Math.min(...pend().map(p => p.a)); log.push({ t: t / k, idle: true, next: nt / k }); t = nt; continue; }
      const p = pick(ready, t), nexts = pend().filter(x => x.a > t).map(x => x.a);
      const until = Math.min(t + p.left, ...nexts), last = log[log.length - 1];
      const entry = { t: t / k, ready: snap(ready, t), pick: p.name, end: until / k };
      run(p, t, until); entry.done = !p.left;
      if (last && !last.idle && last.pick === p.name && !last.done) { last.end = until / k; last.done = entry.done; last.more = (last.more || []).concat({ t: entry.t, ready: entry.ready }); }
      else log.push(entry);
      t = until;
    }
  } else {
    while (pend().length) {
      const ready = pend().filter(p => p.a <= t);
      if (!ready.length) { const nt = Math.min(...pend().map(p => p.a)); log.push({ t: t / k, idle: true, next: nt / k }); t = nt; continue; }
      const p = pick(ready, t); log.push({ t: t / k, ready: snap(ready, t), pick: p.name, end: (t + p.left) / k, done: true }); run(p, t, t + p.left); t += p.b;
    }
  }
  const rows = P.map(p => {
    const T = (p.f - p.a) / k, B = p.b / k;
    return { name: p.name, arrive: p.arrive, burst: p.burst, pri: p.pri, start: p.s / k, finish: p.f / k, turn: T, wait: T - B, weighted: T / B };
  });
  const avg = f => rows.reduce((s, r) => s + r[f], 0) / rows.length;
  const firstRun = [...P].sort((x, y) => x.s - y.s || x.i - y.i).map(p => p.name);
  return { rows, segs: segs.map(s => ({ name: P[s.p].name, idx: s.p, s: s.s / k, e: s.e / k })), order: firstRun, trace, log, bigHigh, avgTurn: avg('turn'), avgWeighted: rows.reduce((s, r) => s + Math.round(r.weighted * 100 + 1e-7), 0) / 100 / rows.length, avgWait: avg('wait'), decimals: d };
}

/** 四舍五入保留两位：避免 1.005 这类浮点误差 */
export const r2 = x => (Math.round(x * 100 + 1e-7) / 100).toFixed(2);
