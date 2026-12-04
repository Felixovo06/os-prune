// 用复习题答案和往年卷核对各个计算程序：node tests/sim.mjs
import assert from 'node:assert/strict';
import { schedule, r2 } from '../js/sim/sched.js';
import { disk } from '../js/sim/disk.js';
import { replace } from '../js/sim/page.js';
import { needOf, safety, request } from '../js/sim/banker.js';
import { paging, tlbRun, hex } from '../js/sim/addr.js';
import { makeState, runOps } from '../js/sim/group.js';
import { precedence } from '../js/sim/pv.js';
import { BIG } from '../js/data/big.js';

let n = 0; const ok = (name, f) => { f(); n++; console.log('✓', name); };

// 复习题 3：作业调度（小时）
const jobs = [{ name: '1', arrive: 6.00, burst: 3.00 }, { name: '2', arrive: 7.00, burst: 0.20 }, { name: '3', arrive: 8.50, burst: 0.10 }];
ok('作业 FCFS', () => { const r = schedule(jobs, { algo: 'fcfs' }); assert.deepEqual(r.rows.map(x => r2(x.finish)), ['9.00', '9.20', '9.30']); assert.equal(r2(r.avgTurn), '2.00'); assert.equal(r2(r.avgWeighted), '6.67'); });
ok('作业 SJF', () => { const r = schedule(jobs, { algo: 'sjf' }); assert.deepEqual(r.rows.map(x => r2(x.start)), ['6.00', '9.10', '9.00']); assert.equal(r2(r.avgTurn), '1.97'); assert.equal(r2(r.avgWeighted), '6.17'); });

// 复习题 8：进程调度
const P8 = [[0, 3, 3], [2, 6, 5], [4, 4, 1], [6, 5, 2], [8, 2, 4]].map(([a, b, p], i) => ({ name: 'P' + (i + 1), arrive: a, burst: b, pri: p }));
ok('进程 FCFS', () => { const r = schedule(P8, { algo: 'fcfs' }); assert.deepEqual(r.rows.map(x => x.finish), [3, 9, 13, 18, 20]); assert.equal(r2(r.avgTurn), '8.60'); assert.equal(r2(r.avgWeighted), '2.56'); });
ok('进程 非抢占优先级（小优先）', () => { const r = schedule(P8, { algo: 'prio' }); assert.deepEqual(r.rows.map(x => x.start), [0, 3, 9, 13, 18]); });
ok('进程 RR q=1', () => { const r = schedule(P8, { algo: 'rr', q: 1 }); assert.deepEqual(r.rows.map(x => x.finish), [4, 18, 17, 20, 15]); assert.deepEqual(r.rows.map(x => x.start), [0, 2, 5, 7, 10]); assert.equal(r2(r.avgTurn), '10.80'); assert.equal(r2(r.avgWeighted), '2.71'); });

// 复习题 4：磁盘
const Q4 = [100, 110, 10, 165, 24, 80, 72, 45];
ok('磁盘 FCFS', () => assert.equal(disk(120, Q4, 'fcfs').total, 517));
ok('磁盘 SSTF', () => { const r = disk(120, Q4, 'sstf'); assert.deepEqual(r.order, [110, 100, 80, 72, 45, 24, 10, 165]); assert.equal(r.total, 265); });
// 教材例题：100 号起，增大方向
const B = [55, 58, 39, 18, 90, 160, 150, 38, 184];
ok('磁盘 SCAN 教材', () => assert.equal(disk(100, B, 'scan', 'up').total, 250));
ok('磁盘 CSCAN 教材', () => assert.equal(disk(100, B, 'cscan', 'up').total, 322));
ok('磁盘 SSTF 教材', () => assert.equal(disk(100, B, 'sstf').total, 248));

// 复习题 2：页面置换
const R = [4, 3, 2, 1, 4, 3, 5, 4, 3, 2, 1, 5];
ok('FIFO', () => { const r = replace(R, 3, 'fifo'); assert.equal(r.faults, 9); assert.deepEqual(r.cols[10].frames, [5, 2, 1]); });
ok('LRU', () => { const r = replace(R, 3, 'lru'); assert.equal(r.faults, 10); assert.deepEqual(r.cols[11].frames, [2, 1, 5]); });
ok('OPT', () => assert.equal(replace(R, 3, 'opt').faults, 7));

// 复习题 6：银行家
const alloc = [[0, 0, 1, 2], [1, 0, 0, 0], [1, 3, 5, 4], [0, 6, 3, 2], [0, 0, 1, 4]], max = [[0, 0, 1, 2], [1, 7, 5, 0], [2, 3, 5, 6], [0, 6, 5, 2], [0, 6, 5, 6]], av = [1, 5, 2, 0];
ok('银行家 安全', () => { const s = safety(av, alloc, needOf(max, alloc)); assert.equal(s.safe, true); assert.deepEqual(s.seq, [0, 2, 3, 4, 1]); assert.deepEqual(s.rows[4].wa, [3, 14, 12, 12]); });
ok('银行家 请求', () => { const r = request(1, [0, 4, 2, 0], av, alloc, max); assert.equal(r.ok, true); assert.deepEqual(r.avail2, [1, 1, 0, 0]); assert.deepEqual(r.s.seq, [0, 2, 3, 4, 1]); });

// 复习题 5：分页
ok('分页 2000', () => { const r = paging(2000, 1024, [1, 10, 2, 4]); assert.equal(r.pa, 11216); assert.equal(r.off, 976); });

// 复习题 7：请求分页 + TLB
ok('TLB 复习题 7', () => {
  const s = tlbRun([0x2362, 0x1565, 0x25A5], { offBits: 12, tlb: 10, mem: 100, fault: 1e8, resident: 2, table: [{ frame: 0x101, valid: true }, { frame: null, valid: false }, { frame: 0x254, valid: true }] });
  assert.deepEqual(s.map(x => x.total), [210, 1e8 + 210, 110]); assert.equal(hex(s[1].pa), '101565H');
});
ok('TLB 2025 真题', () => {
  const s = tlbRun([0x1AAA, 0x3987, 0x13CD], { offBits: 12, tlb: 11, mem: 121, fault: 1e8, resident: 2, table: [{ frame: null, valid: false }, { frame: 0xDEA, valid: true }, { frame: 0x9C1, valid: true }, { frame: null, valid: false }] });
  assert.deepEqual(s.map(x => x.total), [253, 1e8 + 253, 132]); assert.equal(hex(s[1].pa), '9C1987H'); assert.equal(s[1].victim, 2);
});

// 复习题 9：成组链接
ok('成组链接 复习题 9', () => {
  const st = makeState({ n: 98, known: { 0: 23, 96: 56, 97: 57 }, blocks: { 23: { n: 100, known: { 0: 17, 1: 18, 98: 48, 99: 13 } } } });
  const r = runOps(st, [{ type: 'free', list: [16, 58, 59, 60, 61] }, { type: 'alloc', k: 6 }]);
  const a = r[0].state; assert.equal(a.n, 3); assert.deepEqual(a.free.slice(0, 3), [59, 60, 61]); assert.deepEqual(a.blocks[59].known[99], 58);
  const b = r[1].state; assert.equal(b.n, 97); assert.equal(b.free[96], 56); assert.deepEqual(r[1].steps.map(x => x.b), [61, 60, 59, 58, 16, 57]);
});

// 前趋图
ok('前趋图', () => {
  const g = precedence(['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], [['S1', 'S2'], ['S1', 'S3'], ['S1', 'S6'], ['S2', 'S4'], ['S2', 'S5'], ['S4', 'S7'], ['S5', 'S7'], ['S3', 'S8'], ['S6', 'S7']].map(([from, to], i) => ({ from, to, sem: 'abcdefghi'[i] })));
  assert.equal(g.procs[6].line, 'begin P(f); P(g); P(i); S7; end;');
});

// 历年期末题（11 套）应用题：数据取自 js/data/big.js，结果与各套答案核对
const T = id => BIG.find(b => b.id === id).data;
const pg = (id, exp) => ok(`期末题 ${id} 页面置换`, () => { const d = T(id); for (const [al, f] of Object.entries(exp)) assert.equal(replace(d.refs, d.m, al).faults, f, al); });
const sc = (id, exp) => ok(`期末题 ${id} 调度`, () => { const d = T(id); for (const [al, [t, w]] of Object.entries(exp)) { const r = schedule(d.procs, { algo: al, q: d.q || 1, bigHigh: d.bigHigh, rrNew: 'before' }); assert.equal(r2(r.avgTurn), t, al); if (w) assert.equal(r2(r.avgWeighted), w, al); } });
const dk = (id, exp) => ok(`期末题 ${id} 磁盘`, () => { const d = T(id); for (const [al, tot] of Object.entries(exp)) assert.equal(disk(d.start, d.reqs, al, d.dir).total, tot, al); });
const gr = (id, n1, top, n2) => ok(`期末题 ${id} 成组链接`, () => { const d = T(id), r = runOps(makeState(d), d.ops); assert.equal(r[0].state.n, n1); assert.deepEqual(r[0].state.free.slice(0, n1).slice(-top.length), top); assert.equal(r[1].state.n, n2); });
const bk = (id, seq, reqOk, av2) => ok(`期末题 ${id} 银行家`, () => { const d = T(id), need = d.need || needOf(d.max, d.alloc), s = safety(d.avail, d.alloc, need); assert.ok(s.safe); if (seq) assert.deepEqual(s.seq, seq); if (reqOk !== undefined) assert.equal(request(d.req.p, d.req.v, d.avail, d.alloc, d.max).ok, reqOk); if (av2 !== undefined) assert.equal(safety(d.avail2, d.alloc, need).safe, av2); });
const tl = (id, totals, pa) => ok(`期末题 ${id} 快表`, () => { const d = T(id), st = tlbRun(d.seq.map(x => parseInt(x, 16)), { ...d, table: d.table.map(([f, v]) => ({ frame: f === null ? null : parseInt(f, 16), valid: !!v })) }); totals.forEach((t, i) => t !== null && assert.equal(st[i].total, t)); assert.equal(hex(st.find(s => hex(s.va) === d.ask).pa), pa); });

pg('t1b1', { lru: 10, fifo: 14, opt: 8 }); sc('t1b2', { fcfs: ['19.20'], prio: ['20.00'], rr: ['20.40'] }); bk('t1b3', null, true); dk('t1b4', { sstf: 250 });
bk('t2b1', [0, 4, 2, 3, 1], false); pg('t2b2', { fifo: 8, lru: 9 }); sc('t2b3', { fcfs: ['86.25', '5.92'], sjf: ['73.75', '3.42'] }); gr('t2b4', 1, [709], 98);
pg('t3b1', { opt: 9, lru: 12 }); bk('t3b2', [4, 2, 3, 0, 1], true); sc('t3b3', { fcfs: ['133.00', '3.97'], sjf: ['121.00', '2.84'] });
dk('t4b2', { fcfs: 433 }); sc('t4b3', { fcfs: ['103.33', '4.47'], sjf: ['90.00', '2.87'] }); gr('t4b4', 2, [300, 301], 97); tl('t4b5', [195, null], '921B31H');
pg('t5b1', { fifo: 8, lru: 11 }); dk('t5b2', { fcfs: 682, sstf: 287 }); sc('t5b3', { fcfs: ['100.00', '2.94'], sjf: ['91.67', '2.33'] }); gr('t5b4', 1, [50], 98);
pg('t6b1', { fifo: 7, opt: 6 }); sc('t6b3', { fcfs: ['155.00', '3.39'], sjf: ['150.00', '3.01'] }); gr('t6b5', 3, [33, 20, 11], 100);
pg('t7b1', { opt: 9, lru: 12 }); sc('t7b2', { fcfs: ['112.50', '5.53'], sjf: ['98.75', '4.02'] }); dk('t7b3', { fcfs: 795 }); gr('t7b4', 1, [76], 98);
sc('t8b2', { fcfs: ['10.00', '3.11'], prio: ['9.00', '2.43'], rr: ['14.00', '3.74'] }); bk('t8b3', [1, 0, 3, 2, 4], true); gr('t8b4', 2, [256, 2], 98); tl('t8b5', [312, null, 162], '10012DH');
pg('t9b1', { fifo: 11, lru: 10 }); sc('t9b3', { fcfs: ['93.25', '3.96'], sjf: ['85.75', '3.08'] });
tl('t10b1', [408, null, 208], '201656H'); bk('t10b3', null, undefined, false); gr('t10b4', 2, [270, 251], 97);
pg('t11b1', { lru: 14 });

console.log(`\n全部 ${n} 项通过`);
