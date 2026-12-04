// 应用题（大题）。答案除 P、V 题外都由 labs.js 里的程序现算
import { codeBlock } from '../labs.js';

export const KINDS = {
  pv: { name: 'P、V 操作', short: 'PV', icon: 'sem', must: true, pts: '14 分左右', note: '三个经典同步问题的变形' },
  sched: { name: '进程调度', short: '调度', icon: 'cpu', must: true, pts: '12 分', note: '近几年的老题型：FCFS / SJF / 优先级 / RR 四选三' },
  addr: { name: '地址变换', short: '地址', icon: 'map', must: true, pts: '12 分', note: '请求分页 + 快表（2009 年原题型）' },
  group: { name: '成组链接', short: '成组', icon: 'stack', must: true, pts: '10 分' },
  banker: { name: '银行家算法', short: '银行家', icon: 'bank', pts: '10–12 分', note: '往年三选一' },
  page: { name: '页面置换', short: '置换', icon: 'page', pts: '10–12 分', note: '往年三选一' },
  disk: { name: '磁盘调度', short: '磁盘', icon: 'disk', must: true, pts: '12 分', note: 'FCFS / SSTF / SCAN / CSCAN 各 3 分' },
};

const procTable = (ps, pri, job, unit = 'ms') => `<div class="tw"><table class="t num"><thead><tr><th>${job ? '作业' : '进程'}</th><th>${job ? '提交时刻（时）' : `到达就绪队列的时刻（${unit}）`}</th><th>${job ? '运行时间（小时）' : `执行时间（${unit}）`}</th>${pri ? '<th>优先数</th>' : ''}</tr></thead><tbody>${ps.map(p => `<tr><td>${p.name.replace(/(\d+)$/, '<sub>$1</sub>')}</td><td>${job ? p.arrive.toFixed(2) : p.arrive}</td><td>${job ? p.burst.toFixed(2) : p.burst}</td>${pri ? `<td>${p.pri}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
const P = (rows) => rows.map(([name, arrive, burst, pri]) => ({ name, arrive, burst, pri }));
const matrix = (alloc, max, avail, res) => `<div class="tw"><table class="t num"><thead><tr><th>进程</th><th>Allocation<br><small>${res.join(' ')}</small></th><th>Max<br><small>${res.join(' ')}</small></th><th>Available<br><small>${res.join(' ')}</small></th></tr></thead><tbody>${alloc.map((a, i) => `<tr><td>P<sub>${i}</sub></td><td>${a.join(' ')}</td><td>${max[i].join(' ')}</td><td>${i ? '' : avail.join(' ')}</td></tr>`).join('')}</tbody></table></div>`;
const ptab = (rows, cols) => `<div class="tw"><table class="t num"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ── 题面里的成组链接示意（与解答同一个画法） ── */
import { groupFig } from '../labs.js';
import { makeState } from '../sim/group.js';
const gfig = d => groupFig(makeState({ n: d.n, known: d.known, blocks: d.blocks, size: d.size || 100 }), '初始状态');

const pvExam = (sems, body) => codeBlock(`Var ${sems};\nbegin\n  parbegin\n${body}\n  parend\nend`);

const PV_SCREEN = `<section class="sol-part"><h4>分析</h4><ul><li>大屏幕是<b>互斥</b>使用的“盘子”，一次只能放一道题：设 <code>empty</code> = 1，表示屏幕空着，可以出题。</li><li>校长的题只能张三答、书记的题只能李四答，要区分是谁的题：设 <code>full1</code> = 0（屏上是校长的题）、<code>full2</code> = 0（屏上是书记的题）。</li><li>题目回答完才消失，所以<b>答完</b>再 V(empty)。屏幕只有一个位置，empty 本身已保证互斥，不需要另设 mutex。</li></ul></section><section class="sol-part"><h4>答案</h4>${pvExam('empty, full1, full2: semaphore := 1, 0, 0', `    begin  // 校长
      repeat
        出一道题;
        P(empty);
        把题显示在大屏幕上;
        V(full1);
      until false;
    end
    begin  // 书记
      repeat
        出一道题;
        P(empty);
        把题显示在大屏幕上;
        V(full2);
      until false;
    end
    begin  // 张三
      repeat
        P(full1);
        回答大屏幕上的题;  // 答完题目自动消失
        V(empty);
      until false;
    end
    begin  // 李四
      repeat
        P(full2);
        回答大屏幕上的题;
        V(empty);
      until false;
    end`)}<p class="soft small">同类题：父亲放苹果、母亲放橘子，儿子吃橘子、女儿吃苹果，盘子一次只放一个水果——结构完全相同。</p></section>`;

const PV_STORE = `<section class="sol-part"><h4>分析</h4><ul><li>仓库是有 N 个位置的缓冲区：<code>empty</code> = N（空位数），<code>full</code> = 0（产品数）。</li><li>多个车间/销售部门同时存取仓库要互斥：<code>mutex</code> = 1。</li><li>先 P 资源信号量，再 P(mutex)；顺序颠倒在仓库满或空时会死锁。V 的顺序无所谓。</li></ul></section><section class="sol-part"><h4>答案</h4>${pvExam('mutex, empty, full: semaphore := 1, N, 0', `    begin  // 生产车间 i
      repeat
        生产一件产品;
        P(empty);
        P(mutex);
        把产品放入仓库;
        V(mutex);
        V(full);
      until false;
    end
    begin  // 销售部门 j
      repeat
        P(full);
        P(mutex);
        从仓库取出一件产品;
        V(mutex);
        V(empty);
        销售产品;
      until false;
    end`)}</section>`;

const PV_PARK = `<section class="sol-part"><h4>分析</h4><ul><li>公园最多同时容纳 800 人：设资源信号量 <code>park</code> = 800，进园前 P、出园后 V。</li><li>入口一次只能过一人、出口一次只能过一人：各设互斥信号量 <code>in</code> = 1、<code>out</code> = 1。</li><li>先 P 资源（park），再 P 互斥（in），和生产者—消费者的顺序一样；顺序颠倒会在公园满时堵死入口。</li></ul></section><section class="sol-part"><h4>答案</h4>${pvExam('park, in, out: semaphore := 800, 1, 1', `    begin  // 选手 i
      P(park);
      P(in);
      从入口进入公园;
      V(in);
      完成公园内的比赛段;
      P(out);
      从出口离开公园;
      V(out);
      V(park);
    end`)}</section>`;

const PV_PIPE = `<section class="sol-part"><h4>分析</h4><ul><li>两个缓冲区各放一条记录，各需一对同步信号量：B1 空 <code>e1</code> = 1、B1 满 <code>f1</code> = 0；B2 空 <code>e2</code> = 1、B2 满 <code>f2</code> = 0。</li><li>每个缓冲区只被一个进程放、一个进程取，且只有一个位置，不需要另设互斥信号量。</li><li>Compute 既是 B1 的消费者，又是 B2 的生产者。</li></ul></section><section class="sol-part"><h4>答案</h4>${pvExam('e1, f1, e2, f2: semaphore := 1, 0, 1, 0', `    begin  // Input
      repeat
        从磁盘读一条记录;
        P(e1);
        放入缓冲区 B1;
        V(f1);
      until false;
    end
    begin  // Compute
      repeat
        P(f1);
        从 B1 取出记录;
        V(e1);
        加工记录;
        P(e2);
        放入缓冲区 B2;
        V(f2);
      until false;
    end
    begin  // Output
      repeat
        P(f2);
        从 B2 取出记录;
        V(e2);
        打印记录;
      until false;
    end`)}</section>`;

export const BIG = [
  // ── 期末复习题 ──
  { id: 'rb1', set: 'review', kind: 'pv', solver: 'prec', no: 1, pts: 10, title: '前趋图的信号量实现', prompt: '利用信号量实现下图的前趋关系。', fig: { nodes: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], edges: [['S1', 'S2', 'a'], ['S1', 'S3', 'b'], ['S1', 'S6', 'c'], ['S2', 'S4', 'd'], ['S2', 'S5', 'e'], ['S4', 'S7', 'f'], ['S5', 'S7', 'g'], ['S3', 'S8', 'h'], ['S6', 'S7', 'i']] } },
  { id: 'rb2', set: 'review', kind: 'page', no: 2, pts: 10, title: 'FIFO 与 LRU', prompt: '已知某进程访问以下页面：4、3、2、1、4、3、5、4、3、2、1、5，当分配给该进程的物理块数 M 为 3 时，分别采用先进先出 FIFO 置换算法和最近最久未使用 LRU 置换算法，求出现缺页的次数及缺页率。', data: { refs: [4, 3, 2, 1, 4, 3, 5, 4, 3, 2, 1, 5], m: 3, algos: ['fifo', 'lru'] } },
  { id: 'rb3', set: 'review', kind: 'sched', no: 3, pts: 10, title: '作业调度 FCFS 与 SJF', prompt: '设有三道作业，它们的提交时间和运行时间如下表。试给出 FCFS 和 SJF 两种调度算法下，作业的平均周转时间和带权平均周转时间。（作业调度与进程调度均采用该算法，内存无限大，作业为纯计算型。写出每个作业的装入主存时间、开始执行时间、结束执行时间、周转时间和带权周转时间，调度时间忽略不计，保留小数点后两位。）', table: procTable(P([['1', 6, 3], ['2', 7, 0.2], ['3', 8.5, 0.1]]), false, true), data: { procs: P([['1', 6, 3], ['2', 7, 0.2], ['3', 8.5, 0.1]]), algos: ['fcfs', 'sjf'], job: true } },
  { id: 'rb4', set: 'review', kind: 'disk', no: 4, pts: 10, title: 'FCFS 与 SSTF', prompt: '假定一磁盘有 200 个柱面，编号为 0～199，在完成了磁道 1 处的请求后，当前正在磁道 120 处为一个请求服务。若请求队列的先后顺序为 100, 110, 10, 165, 24, 80, 72, 45。试分别采用 FCFS 和 SSTF 完成上述请求，写出磁头移动的顺序，并计算存取臂移动总量。', data: { start: 120, reqs: [100, 110, 10, 165, 24, 80, 72, 45], algos: ['fcfs', 'sstf'], dir: 'up', max: 199 } },
  { id: 'rb5', set: 'review', kind: 'addr', solver: 'paging', no: 5, pts: 10, title: '分页地址变换图', prompt: '若在一分页存储管理系统中，某作业的页表如下所示。已知页面大小为 1024 字节，则逻辑地址 2000 字节对应的物理地址为多少？画出其地址变换图（没有快表的）。', table: ptab([[0, 1], [1, 10], [2, 2], [3, 4]], ['页号', '块号']), data: { size: 1024, table: [1, 10, 2, 4], addrs: [2000] } },
  { id: 'rb6', set: 'review', kind: 'banker', no: 6, pts: 10, title: '银行家算法', prompt: '某一系统进程的资源分配“瞬间状态”如下表。使用银行家算法回答：（1）计算数组还需要（Need）？（2）系统是否安全？（3）如果进程 P<sub>1</sub> 要求 (0, 4, 2, 0)，系统能否立即满足进程的要求？为什么？', table: matrix([[0, 0, 1, 2], [1, 0, 0, 0], [1, 3, 5, 4], [0, 6, 3, 2], [0, 0, 1, 4]], [[0, 0, 1, 2], [1, 7, 5, 0], [2, 3, 5, 6], [0, 6, 5, 2], [0, 6, 5, 6]], [1, 5, 2, 0], ['A', 'B', 'C', 'D']), data: { alloc: [[0, 0, 1, 2], [1, 0, 0, 0], [1, 3, 5, 4], [0, 6, 3, 2], [0, 0, 1, 4]], max: [[0, 0, 1, 2], [1, 7, 5, 0], [2, 3, 5, 6], [0, 6, 5, 2], [0, 6, 5, 6]], avail: [1, 5, 2, 0], req: { p: 1, v: [0, 4, 2, 0] } } },
  { id: 'rb7', set: 'review', kind: 'addr', solver: 'tlb', no: 7, pts: 12, title: '请求分页 + 快表', prompt: '请求分页管理系统中，某进程的页表如下。页面大小为 4KB，一次内存的访问时间是 100ns，一次快表（TLB）的访问时间是 10ns，处理一次缺页的平均时间为 10<sup>8</sup>ns（已含更新 TLB 和页表的时间），进程的驻留集大小固定为 2，采用最近最久未使用置换算法（LRU）和局部淘汰策略。假设：① TLB 初始为空；② 地址转换时先访问 TLB，若 TLB 未命中，再访问页表（忽略访问页表之后的 TLB 更新时间）；③ 有效位为 0 表示页面不在内存，产生缺页中断，缺页中断处理后，返回到产生缺页中断的指令处重新执行。设有虚地址访问序列 2362H、1565H、25A5H，请问：（1）依次访问上述三个虚地址，各需多少时间？给出计算过程。（2）基于上述访问序列，虚地址 1565H 的物理地址是多少？请说明理由。', table: ptab([[0, '101H', 1], [1, '—', 0], [2, '254H', 1]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 100, tlb: 10, fault: 1e8, faultLabel: '10<sup>8</sup>ns', resident: 2, table: [['101H', 1], [null, 0], ['254H', 1]], seq: ['2362H', '1565H', '25A5H'], ask: '1565H' } },
  { id: 'rb8', set: 'review', kind: 'sched', no: 8, pts: 12, title: 'FCFS / 非抢占优先级 / RR', prompt: '在单机系统中，各进程到达就绪队列的时刻、执行时间和优先数（优先数越小优先级越高）如下表。假设进程为纯计算进程，调度时间忽略不计。请分别给出下面不同调度算法时各进程的调度次序，并计算各进程的等待时间、平均周转时间和平均带权周转时间：（1）先来先服务；（2）非抢占式高优先级优先；（3）时间片轮转（时间片为 1ms），假设新来的进程排在队列尾，并且新来的进程排在刚执行完的进程前。', table: procTable(P([['P1', 0, 3, 3], ['P2', 2, 6, 5], ['P3', 4, 4, 1], ['P4', 6, 5, 2], ['P5', 8, 2, 4]]), true), data: { procs: P([['P1', 0, 3, 3], ['P2', 2, 6, 5], ['P3', 4, 4, 1], ['P4', 6, 5, 2], ['P5', 8, 2, 4]]), algos: ['fcfs', 'prio', 'rr'], q: 1 } },
  { id: 'rb9', set: 'review', kind: 'group', no: 9, pts: 10, title: '先释放再申请', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 M 释放 5 个物理块 16、58、59、60、61，再由进程 N 申请 6 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 98, known: { 0: 23, 96: 56, 97: 57 }, blocks: { 23: { n: 100, known: { 0: 17, 1: 18, 98: 48, 99: 13 } } }, ops: [{ type: 'free', who: '进程 M ', list: [16, 58, 59, 60, 61] }, { type: 'alloc', who: '进程 N ', k: 6 }] } },
  // ── 2025–2026 秋季 A 卷 ──
  { id: 'yb1', set: 'y2025', kind: 'sched', no: 1, pts: 12, title: '优先数越大优先级越大', prompt: '在单机系统中，各进程到达就绪队列的时刻、执行时间和优先数如下表。假设进程为纯计算进程，调度时间忽略不计。请分别给出采用下面不同调度算法时各进程的开始时间、完成时间、等待时间、周转时间、带权周转时间、平均周转时间和平均带权周转时间。注意：本题中假设<b>优先数越大优先级越大</b>；所有结果四舍五入，保留 2 位小数。（1）先来先服务；（2）非抢占式高优先级优先；（3）时间片轮转（时间片为 1ms）。', table: procTable(P([['P1', 15, 6, 5], ['P2', 16, 2, 3], ['P3', 17, 1, 7], ['P4', 19, 4, 2]]), true), data: { procs: P([['P1', 15, 6, 5], ['P2', 16, 2, 3], ['P3', 17, 1, 7], ['P4', 19, 4, 2]]), algos: ['fcfs', 'prio', 'rr'], q: 1, bigHigh: true } },
  { id: 'yb2', set: 'y2025', kind: 'disk', no: 2, pts: 12, title: 'FCFS / SSTF / SCAN / CSCAN', prompt: '假定一磁盘有 900 个柱面，编号为 0～899，在完成了磁道 800 处的请求后，当前正在磁道 200 处为一个请求服务。若请求队列的先后顺序为 120, 110, 205, 90, 10, 160, 300, 400, 320。试分别采用 FCFS、SSTF、SCAN（电梯调度）和 CSCAN（循环扫描）算法完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂移动总量和平均移动量（单位为磁道数）。所有结果四舍五入，保留 2 位小数。', note: '上一次在 800、现在在 200，说明磁头正在向<b>磁道号减小</b>的方向移动。', data: { start: 200, reqs: [120, 110, 205, 90, 10, 160, 300, 400, 320], algos: ['fcfs', 'sstf', 'scan', 'cscan'], dir: 'down', max: 899 } },
  { id: 'yb3', set: 'y2025', kind: 'addr', solver: 'tlb', no: 3, pts: 12, title: '请求分页 + 快表', prompt: '请求分页管理系统中，某进程的页表如下。页面大小为 4KB，一次内存的访问时间是 121ns，一次快表（TLB）的访问时间是 11ns，处理一次缺页的平均时间为 10<sup>8</sup>ns（已含更新 TLB 和页表的时间），进程的驻留集大小固定为 2，采用最近最久未使用页面置换算法（LRU）和局部淘汰策略。假设：① TLB 初始为空；② 地址转换时先访问 TLB，若 TLB 未命中，再访问页表（忽略访问页表之后的 TLB 更新时间）；③ 有效位为 0 表示页面不在内存，产生缺页中断，缺页中断处理后，返回到产生缺页中断的指令处重新执行。设有虚地址访问序列 1AAAH、3987H、13CDH，请问：（1）依次访问上述三个虚地址，各需多少时间？给出计算过程。（2）基于上述访问序列，虚地址 3987H 的物理地址是多少？请说明理由。', table: ptab([[0, '—', 0], [1, 'DEAH', 1], [2, '9C1H', 1], [3, '—', 0]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 121, tlb: 11, fault: 1e8, faultLabel: '10<sup>8</sup>ns', resident: 2, table: [[null, 0], ['DEAH', 1], ['9C1H', 1], [null, 0]], seq: ['1AAAH', '3987H', '13CDH'], ask: '3987H' } },
  { id: 'yb4', set: 'y2025', kind: 'group', no: 4, pts: 10, title: '先申请再释放', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 HE 申请 1 个物理块，再由进程 NJ 释放 5 个物理块 3、1、7、9、6，试画图说明回收和分配物理块时的状态。', data: { n: 98, known: { 0: 53, 1: 8, 96: 5, 97: 73 }, blocks: { 53: { n: 100, known: { 0: 31, 1: 33, 98: 39, 99: 49 } } }, ops: [{ type: 'alloc', who: '进程 HE ', k: 1 }, { type: 'free', who: '进程 NJ ', list: [3, 1, 7, 9, 6] }] } },
  { id: 'yb5', set: 'y2025', kind: 'pv', no: 5, pts: 14, title: '校长和书记争相出题', prompt: '学校举办智力竞赛。校长和书记争相出题，并将题显示在一个大屏幕上，大屏幕每次只能显示一道题。校长出的题由张三回答，书记出的题由李四回答，题目回答完后，自动消失，校长和书记可以继续争相出题。请用 P、V 操作完成智力竞赛的同步算法。', data: { answer: PV_SCREEN } },
  // ── 模拟卷 一 ──
  { id: 'ya2b1', set: 'y2021', kind: 'sched', no: 1, pts: 12, title: 'SJF / 非抢占优先级 / RR', prompt: '在单机系统中，各进程到达就绪队列的时刻、执行时间和优先数如下表。假设进程为纯计算进程，调度时间忽略不计。请分别给出采用下面不同调度算法时各进程的开始时间、完成时间、周转时间、带权周转时间、平均周转时间和平均带权周转时间。注意：本题中假设<b>优先数越大优先级越小</b>；所有结果四舍五入，保留 2 位小数。（1）短作业优先；（2）非抢占式高优先级优先；（3）时间片轮转（时间片为 1ms）。', table: procTable(P([['P1', 20, 5, 40], ['P2', 22, 2, 2], ['P3', 23, 4, 5], ['P4', 24, 3, 23]]), true), data: { procs: P([['P1', 20, 5, 40], ['P2', 22, 2, 2], ['P3', 23, 4, 5], ['P4', 24, 3, 23]]), algos: ['sjf', 'prio', 'rr'], q: 1 } },
  { id: 'ya2b2', set: 'y2021', kind: 'addr', solver: 'tlb', no: 2, pts: 12, title: '请求分页 + 快表', prompt: '请求分页管理系统中，某进程的页表如下。页面大小为 4KB，一次内存的访问时间是 153ns，一次快表（TLB）的访问时间是 22ns，处理一次缺页的平均时间为 10<sup>10</sup>ns（已含更新 TLB 和页表的时间），进程的驻留集大小固定为 2，采用最近最久未使用置换算法（LRU）和局部淘汰策略。假设：① TLB 初始为空；② 地址转换时先访问 TLB，若 TLB 未命中，再访问页表（忽略访问页表之后的 TLB 更新时间）；③ 有效位为 0 表示页面不在内存，产生缺页中断，缺页中断处理后，返回到产生缺页中断的指令处重新执行。设有虚地址访问序列 3DD7H、17C8H、35BAH，请问：（1）依次访问上述三个虚地址，各需多少时间？给出计算过程。（2）基于上述访问序列，虚地址 17C8H 的物理地址是多少？请说明理由。', table: ptab([[0, '756H', 1], [1, '—', 0], [2, '—', 0], [3, '434H', 1]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 153, tlb: 22, fault: 1e10, faultLabel: '10<sup>10</sup>ns', resident: 2, table: [['756H', 1], [null, 0], [null, 0], ['434H', 1]], seq: ['3DD7H', '17C8H', '35BAH'], ask: '17C8H' } },
  { id: 'ya2b3', set: 'y2021', kind: 'disk', no: 3, pts: 12, title: 'FCFS / SSTF / SCAN / CSCAN', prompt: '假定一磁盘有 600 个柱面，编号为 0～599，在完成了磁道 127 处的请求后，当前正在磁道 80 处为一个请求服务。若请求队列的先后顺序为 211, 23, 78, 567, 12, 267, 1, 457, 81。试分别采用 FCFS、SSTF、SCAN（电梯调度）和 CSCAN（循环扫描）算法完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂移动总量和平均移动量（单位为磁道数）。所有结果保留 2 位小数，四舍五入。', note: '上一次在 127、现在在 80，说明磁头正在向<b>磁道号减小</b>的方向移动。', data: { start: 80, reqs: [211, 23, 78, 567, 12, 267, 1, 457, 81], algos: ['fcfs', 'sstf', 'scan', 'cscan'], dir: 'down', max: 599 } },
  { id: 'ya2b4', set: 'y2021', kind: 'group', no: 4, pts: 10, title: '先释放再申请', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 FYO 释放 4 个物理块 65、760、341、876，再由进程 TXF 申请 3 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 97, known: { 0: 654, 1: 56, 96: 644 }, blocks: { 654: { n: 100, known: { 0: 576, 1: 287, 98: 567, 99: 768 } } }, ops: [{ type: 'free', who: '进程 FYO ', list: [65, 760, 341, 876] }, { type: 'alloc', who: '进程 TXF ', k: 3 }] } },
  { id: 'ya2b5', set: 'y2021', kind: 'pv', no: 5, pts: 14, title: '马拉松比赛进公园', prompt: '某城市举办马拉松比赛，赛事中有一段需要进入一个公园。由于疫情原因，这个公园任何时刻最多可容纳 800 人（公园中除了比赛选手之外无其他人员）。当公园中人员不多于 800 人时，园外想进入该比赛段的选手可立即通过唯一的入口进入公园（入口一次仅容纳一人通过），否则需要在外面等待；完成该段比赛后，可以通过唯一的出口离开（出口一次仅容纳一人通过）。请用 P、V 操作完成这段赛事的同步算法。', data: { answer: PV_PARK } },
  { id: 'm1b1', set: 'm1', kind: 'pv', no: 1, pts: 14, title: '仓库存取产品', prompt: '某工厂有一个可存放 N 件产品的仓库。若干个生产车间不断生产产品放入仓库，若干个销售部门不断从仓库取出产品销售。仓库满时生产车间不能放入，仓库空时销售部门不能取出，且同一时刻只允许一个部门存取仓库。请用 P、V 操作写出它们的同步算法。', data: { answer: PV_STORE } },
  { id: 'm1b2', set: 'm1', kind: 'sched', no: 2, pts: 12, title: '优先数越小优先级越高', prompt: '各进程到达就绪队列的时刻、执行时间和优先数（优先数越小优先级越高）如下表。纯计算进程，调度时间忽略不计。分别求（1）先来先服务、（2）非抢占式高优先级优先、（3）时间片轮转（时间片 1ms，同一时刻新到达的进程排在刚用完时间片的进程之前）时各进程的开始时间、完成时间、等待时间、周转时间、带权周转时间，以及平均周转时间和平均带权周转时间（保留 2 位小数）。', table: procTable(P([['P1', 0, 4, 3], ['P2', 1, 3, 2], ['P3', 2, 5, 1], ['P4', 3, 2, 4], ['P5', 4, 4, 2]]), true), data: { procs: P([['P1', 0, 4, 3], ['P2', 1, 3, 2], ['P3', 2, 5, 1], ['P4', 3, 2, 4], ['P5', 4, 4, 2]]), algos: ['fcfs', 'prio', 'rr'], q: 1 } },
  { id: 'm1b3', set: 'm1', kind: 'addr', solver: 'paging', no: 3, pts: 12, title: '十六进制逻辑地址', prompt: '某分页系统页面大小为 2KB，某作业的页表如下。求逻辑地址 0A5CH 和 2F3AH 对应的物理地址（用十六进制表示），并画出地址变换过程。', table: ptab([[0, 5], [1, 9], [2, 2], [3, 7]], ['页号', '块号']), data: { size: 2048, sizeLabel: '2KB', table: [5, 9, 2, 7], addrs: ['0A5CH', '2F3AH'], hex: true } },
  { id: 'm1b4', set: 'm1', kind: 'group', no: 4, pts: 10, title: '分配到栈底', prompt: 'UNIX 文件系统空闲盘块号栈处于图示状态（栈容量 100）。先由进程 A 申请 3 个物理块，再由进程 B 释放物理块 15、26。试画图说明分配和回收后的状态。', data: { n: 2, known: { 0: 40, 1: 72 }, blocks: { 40: { n: 100, known: { 0: 65, 1: 71, 98: 12, 99: 33 } } }, ops: [{ type: 'alloc', who: '进程 A ', k: 3 }, { type: 'free', who: '进程 B ', list: [15, 26] }] } },
  { id: 'm1b5', set: 'm1', kind: 'banker', no: 5, pts: 12, title: '银行家算法', prompt: '系统有 A、B、C 三类资源，T<sub>0</sub> 时刻的资源分配情况如下表。（1）求 Need 矩阵；（2）T<sub>0</sub> 时刻系统是否安全？（3）若 P<sub>1</sub> 请求资源 (1, 0, 2)，能否分配？为什么？', table: matrix([[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], [3, 3, 2], ['A', 'B', 'C']), data: { res: ['A', 'B', 'C'], alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], avail: [3, 3, 2], req: { p: 1, v: [1, 0, 2] } } },
  // ── 模拟卷 二 ──
  { id: 'm2b1', set: 'm2', kind: 'pv', solver: 'prec', no: 1, pts: 14, title: '前趋图', prompt: '有 S1～S6 六个程序段，其前趋关系为：S1 → S2，S1 → S3，S2 → S4，S3 → S4，S3 → S5，S4 → S6，S5 → S6。画出前趋图，并用信号量实现它们的前趋关系。', fig: { nodes: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'], edges: [['S1', 'S2', 'a'], ['S1', 'S3', 'b'], ['S2', 'S4', 'c'], ['S3', 'S4', 'd'], ['S3', 'S5', 'e'], ['S4', 'S6', 'f'], ['S5', 'S6', 'g']] }, hideFig: true },
  { id: 'm2b2', set: 'm2', kind: 'sched', no: 2, pts: 12, title: 'FCFS / SJF / RR(q=2)', prompt: '四个进程到达时刻和执行时间如下表。分别求（1）先来先服务、（2）短作业优先（非抢占）、（3）时间片轮转（时间片 2ms）时各进程的开始时间、完成时间、等待时间、周转时间和带权周转时间，以及平均周转时间、平均带权周转时间（保留 2 位小数）。', table: procTable(P([['P1', 0, 7], ['P2', 2, 4], ['P3', 4, 1], ['P4', 5, 4]]), false), data: { procs: P([['P1', 0, 7], ['P2', 2, 4], ['P3', 4, 1], ['P4', 5, 4]]), algos: ['fcfs', 'sjf', 'rr'], q: 2 } },
  { id: 'm2b3', set: 'm2', kind: 'addr', solver: 'tlb', no: 3, pts: 12, title: '请求分页 + 快表', prompt: '请求分页系统页面大小 4KB，访存一次 200ns，访问快表一次 20ns，处理一次缺页平均 10<sup>8</sup>ns（已含更新快表和页表时间），驻留集固定为 2，LRU 局部置换。快表初始为空，先查快表、未命中再查页表；缺页处理后重新执行该指令。页表如下。依次访问虚地址 2B7FH、0C41H、3D15H、0A08H：（1）各需多少时间？（2）3D15H 的物理地址是多少？', table: ptab([[0, '3A1H', 1], [1, '—', 0], [2, '5C2H', 1], [3, '—', 0]], ['页号', '页框号', '有效位']), data: { offBits: 12, pageLabel: '4KB', mem: 200, tlb: 20, fault: 1e8, faultLabel: '10<sup>8</sup>ns', resident: 2, table: [['3A1H', 1], [null, 0], ['5C2H', 1], [null, 0]], seq: ['2B7FH', '0C41H', '3D15H', '0A08H'], ask: '3D15H' } },
  { id: 'm2b4', set: 'm2', kind: 'group', no: 4, pts: 10, title: '释放到栈满', prompt: 'UNIX 空闲盘块号栈如图所示（栈容量 100）。先由进程 X 释放 7、13、25 三个物理块，再由进程 Y 申请 2 个物理块，试画图说明回收和分配后的状态。', data: { n: 99, known: { 0: 18, 97: 44, 98: 51 }, blocks: { 18: { n: 100, known: { 0: 21, 99: 9 } } }, ops: [{ type: 'free', who: '进程 X ', list: [7, 13, 25] }, { type: 'alloc', who: '进程 Y ', k: 2 }] } },
  { id: 'm2b5', set: 'm2', kind: 'page', no: 5, pts: 12, title: 'FIFO / LRU / OPT', prompt: '某进程的页面引用串为 7、0、1、2、0、3、0、4、2、3、0、3、2、1、2、0、1、7、0、1，分配 3 个物理块，开始时为空。分别用 FIFO、LRU、OPT 置换算法，求缺页次数和缺页率。', data: { refs: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1], m: 3, algos: ['fifo', 'lru', 'opt'] } },
  // ── 模拟卷 三 ──
  { id: 'm3b1', set: 'm3', kind: 'pv', no: 1, pts: 14, title: '输入—计算—输出', prompt: '三个进程 Input、Compute、Output 通过两个缓冲区 B1、B2 协作，每个缓冲区只能放一条记录。Input 不断从磁盘读记录放入 B1；Compute 从 B1 取出记录加工后放入 B2；Output 从 B2 取出记录打印。请用 P、V 操作写出三个进程的同步算法。', data: { answer: PV_PIPE } },
  { id: 'm3b2', set: 'm3', kind: 'sched', no: 2, pts: 12, title: '优先数越大优先级越高', prompt: '各进程到达时刻、执行时间和优先数（<b>优先数越大优先级越高</b>）如下表。分别求（1）短作业优先、（2）非抢占式高优先级优先、（3）时间片轮转（时间片 1ms）时各进程的开始、完成、等待、周转、带权周转时间及两个平均值（保留 2 位小数）。', table: procTable(P([['P1', 10, 5, 2], ['P2', 11, 3, 6], ['P3', 12, 2, 4], ['P4', 14, 4, 8]]), true), data: { procs: P([['P1', 10, 5, 2], ['P2', 11, 3, 6], ['P3', 12, 2, 4], ['P4', 14, 4, 8]]), algos: ['sjf', 'prio', 'rr'], q: 1, bigHigh: true } },
  { id: 'm3b3', set: 'm3', kind: 'addr', solver: 'paging', no: 3, pts: 12, title: '十进制逻辑地址', prompt: '某分页系统页面大小为 1KB，作业页表如下。求逻辑地址 3500 对应的物理地址，并画出地址变换图（无快表）。', table: ptab([[0, 2], [1, 3], [2, 8], [3, 6], [4, 9]], ['页号', '块号']), data: { size: 1024, table: [2, 3, 8, 6, 9], addrs: [3500] } },
  { id: 'm3b4', set: 'm3', kind: 'group', no: 4, pts: 10, title: '先申请再释放', prompt: 'UNIX 空闲盘块号栈如图所示（栈容量 100）。先由进程 P 申请 2 个物理块，再由进程 Q 释放 8、81、90、17、5、44 六个物理块，试画图说明分配和回收后的状态。', data: { n: 97, known: { 0: 30, 95: 66, 96: 12 }, blocks: {}, ops: [{ type: 'alloc', who: '进程 P ', k: 2 }, { type: 'free', who: '进程 Q ', list: [8, 81, 90, 17, 5, 44] }] } },
  { id: 'm3b5', set: 'm3', kind: 'disk', no: 5, pts: 12, title: 'SSTF / SCAN / CSCAN', prompt: '磁盘有 200 个柱面（0～199），磁头刚完成 90 号磁道的请求，当前在 100 号磁道。请求队列依次为 55、58、39、18、90、160、150、38、184。分别用 SSTF、SCAN、CSCAN 算法求磁头移动顺序、每次移动距离、移动总量和平均移动量（保留 2 位小数）。', note: '上一次在 90、现在在 100：磁头正向<b>磁道号增大</b>方向移动。', data: { start: 100, reqs: [55, 58, 39, 18, 90, 160, 150, 38, 184], algos: ['sstf', 'scan', 'cscan'], dir: 'up', max: 199 } },
];

BIG.forEach(b => { if (b.fig) b.data = { nodes: b.fig.nodes, edges: b.fig.edges.map(([from, to, sem]) => ({ from, to, sem })) }; if (b.kind === 'group') b.figHtml = () => gfig(b.data); });
export const solverOf = b => b.solver || b.kind;
