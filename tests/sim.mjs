// 用复习题答案和往年卷核对各个计算程序：node tests/sim.mjs
import assert from 'node:assert/strict';
import { schedule, r2 } from '../js/sim/sched.js';
import { disk } from '../js/sim/disk.js';
import { replace } from '../js/sim/page.js';
import { needOf, safety, request } from '../js/sim/banker.js';
import { paging, tlbRun, hex } from '../js/sim/addr.js';
import { makeState, runOps } from '../js/sim/group.js';
import { precedence } from '../js/sim/pv.js';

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

console.log(`\n全部 ${n} 项通过`);
