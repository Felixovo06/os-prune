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

const mtx = (cols, avail, res, base = 0, availName = 'Available') => `<div class="tw"><table class="t num"><thead><tr><th>进程</th>${cols.map(([n]) => `<th>${n}<br><small>${res.join(' ')}</small></th>`).join('')}<th>${availName}<br><small>${res.join(' ')}</small></th></tr></thead><tbody>${cols[0][1].map((_, i) => `<tr><td>P<sub>${i + base}</sub></td>${cols.map(([, m]) => `<td>${m[i].join(' ')}</td>`).join('')}<td>${i ? '' : avail.join(' ')}</td></tr>`).join('')}</tbody></table></div>`;
const jtab = rows => ptab(rows, ['作业号', '提交时刻', '运行时间（分钟）']);
const tlbPrompt = (mem, tlb, fault, seq, ask) => `请求分页管理系统中，假设某进程的页表内容如下表所示。页面大小为 4KB，一次内存的访问时间是 ${mem}ns，一次快表（TLB）的访问时间是 ${tlb}ns，处理一次缺页的平均时间为 ${fault}ns（已含更新 TLB 和页表的时间），进程的驻留集大小固定为 2，采用最近最少使用置换算法（LRU）和局部淘汰策略。假设：① TLB 初始为空；② 地址转换时先访问 TLB，若 TLB 未命中，再访问页表（忽略访问页表之后的 TLB 更新时间）；③ 有效位为 0 表示页面不在内存，产生缺页中断，缺页中断处理后，返回到产生缺页中断的指令处重新执行。设有虚地址访问序列 ${seq.join('、')}，请问：（1）依次访问上述 ${seq.length === 3 ? '三' : '两'}个虚地址，各需多少时间？给出计算过程。（2）基于上述访问序列，虚地址 ${ask} 的物理地址是多少？请说明理由。`;
const PREC_PROMPT = '利用信号量实现下图（线上为信号量）的前趋关系，请写出 P、V 操作算法。（提示：请给出信号量定义并赋上初值）';
const pvSec = (ana, sems, body, extra = '') => `<section class="sol-part"><h4>分析</h4><ul>${ana.map(x => `<li>${x}</li>`).join('')}</ul></section><section class="sol-part"><h4>答案</h4>${pvExam(sems, body)}${extra}</section>`;

const PV_BRIDGE1 = pvSec([
  '独木桥一次只允许一个人过，是<b>临界资源</b>：设互斥信号量 <code>mutex</code> = 1。',
  '河东、河西的人做的事一样：上桥前 P(mutex)，下桥后 V(mutex)。',
], 'mutex: semaphore := 1', `    begin  // 河东过桥者 i
      P(mutex);
      过桥;
      V(mutex);
    end
    begin  // 河西过桥者 j
      P(mutex);
      过桥;
      V(mutex);
    end`);

const PV_BRIDGE10 = pvSec([
  '两个方向互斥使用桥，同一方向可以接连上桥，和<b>读者—写者</b>里“多个读者同时读”一样：每个方向设计数器 <code>countE</code>、<code>countW</code>（初值 0），各配一个互斥信号量 <code>mutexE</code>、<code>mutexW</code> = 1 保护计数器。',
  '同方向第一个人上桥前 P(<code>bridge</code>) 把桥占住（<code>bridge</code> = 1），最后一个人下桥后 V(bridge) 让出。',
  '同一方向桥上最多 10 人：设资源信号量 <code>limit</code> = 10，上桥前 P、下桥后 V。',
], 'bridge, mutexE, mutexW, limit: semaphore := 1, 1, 1, 10;\n    countE, countW: integer := 0, 0', `    begin  // 由东向西过桥者
      P(mutexE);
      if countE = 0 then P(bridge);
      countE := countE + 1;
      V(mutexE);
      P(limit);
      过桥;
      V(limit);
      P(mutexE);
      countE := countE - 1;
      if countE = 0 then V(bridge);
      V(mutexE);
    end
    begin  // 由西向东过桥者
      P(mutexW);
      if countW = 0 then P(bridge);
      countW := countW + 1;
      V(mutexW);
      P(limit);
      过桥;
      V(limit);
      P(mutexW);
      countW := countW - 1;
      if countW = 0 then V(bridge);
      V(mutexW);
    end`, '<p class="soft small">这里把“可连续过桥人数最多为 10 人”理解为同一方向桥上同时最多 10 人。</p>');

const PV_SAND = pvSec([
  '大盆是装 10 桶沙的缓冲区，就是<b>生产者—消费者</b>：<code>empty</code> = 10（还能倒几桶），<code>full</code> = 0（盆里有几桶）。',
  '在大盆中取沙和倒沙不能同时进行：互斥信号量 <code>mutex</code> = 1。',
  '先 P 资源信号量，再 P(mutex)；顺序颠倒在盆满或盆空时会死锁。',
], 'empty, full, mutex: semaphore := 10, 0, 1', `    begin  // 小朋友甲
      repeat
        用小桶从 A 沙堆取一桶沙;
        P(empty);
        P(mutex);
        把沙倒入大盆;
        V(mutex);
        V(full);
      until false;
    end
    begin  // 小朋友乙
      repeat
        P(full);
        P(mutex);
        用小桶从大盆取一桶沙;
        V(mutex);
        V(empty);
        把沙倒入 B 沙堆;
      until false;
    end`);

const PV_DATE = pvSec([
  '公园门一次只进 1 人：互斥信号量 <code>mutex</code> = 1。',
  '设 d = 男 − 女，要求 −50 ≤ d ≤ 100，开始时 d = 0。男士进园 d 加 1，最多还能比女士多进 100 − d 人：设 <code>sm</code> = 100。女士进园 d 减 1，最多还能多进 50 + d 人：设 <code>sf</code> = 50。',
  '男士进园前 P(sm)，进园后 V(sf)（给女士多一个名额）；女士对称。和 −N &lt; A − B &lt; M 的仓库题是同一个思路。',
], 'mutex, sm, sf: semaphore := 1, 100, 50', `    begin  // 男相亲人
      P(sm);
      P(mutex);
      从公园门进入;
      V(mutex);
      V(sf);
    end
    begin  // 女相亲人
      P(sf);
      P(mutex);
      从公园门进入;
      V(mutex);
      V(sm);
    end`);

const PV_READROOM = pvSec([
  '登记表的 50 个表项就是 50 个座位：资源信号量 <code>seat</code> = 50，登记表满时 P(seat) 阻塞，相当于在门外等待。',
  '登记表每次只允许一位读者登记或注销：互斥信号量 <code>mutex</code> = 1。',
  '先 P(seat) 再 P(mutex)；离开时注销完再 V(seat)。',
], 'seat, mutex: semaphore := 50, 1', `    begin  // 读者 i
      P(seat);
      P(mutex);
      在登记表上登记;
      V(mutex);
      进入阅览室阅读;
      P(mutex);
      消掉登记信息;
      V(mutex);
      V(seat);
      离开阅览室;
    end`);

const PV_BANK = pvSec([
  '椅子数要“判断有没有空的、没有就走”，不能用 P 操作阻塞，所以用整型变量 <code>count</code> 记录等待人数（初值 0），由互斥信号量 <code>mutex</code> = 1 保护。',
  '只有一个取号机：互斥信号量 <code>machine</code> = 1。',
  '<code>customer</code> = 0 表示等待办理的顾客数，没有顾客时职员 P(customer) 等待；<code>call</code> = 0 表示叫号，顾客坐下后 P(call) 等叫号。',
  '3 个职员执行同一段程序。',
], 'mutex, machine, customer, call: semaphore := 1, 1, 0, 0;\n    count: integer := 0', `    begin  // 顾客 i
      P(mutex);
      if count >= 15 then
        begin V(mutex); 离开银行; end
      else
        begin
          count := count + 1;
          V(mutex);
          P(machine);
          取号;
          V(machine);
          坐在空椅子上等待;
          V(customer);
          P(call);
          到窗口办理业务;
          离开银行;
        end
    end
    begin  // 银行职员 j（j = 1, 2, 3）
      repeat
        P(customer);
        P(mutex);
        count := count - 1;
        V(mutex);
        按叫号按钮叫号;
        V(call);
        为该顾客办理业务;
      until false;
    end`, '<p class="soft small">叫号后顾客离开椅子，所以由职员在叫号时把 count 减 1，空出一把椅子。</p>');

const PV_AB = pvSec([
  '每次只能存入一种产品：互斥信号量 <code>mutex</code> = 1。',
  '要求 −N &lt; A − B &lt; M，即 A − B 最大为 M − 1、最小为 −(N − 1)。开始时 A − B = 0：A 最多比 B 多存 M − 1 件，设 <code>sa</code> = M − 1；B 最多比 A 多存 N − 1 件，设 <code>sb</code> = N − 1。',
  '存一件 A 前 P(sa)，存完 V(sb)（B 多了一个名额）；存 B 对称。',
], 'mutex, sa, sb: semaphore := 1, M - 1, N - 1', `    begin  // 产品 A 入库
      repeat
        P(sa);
        P(mutex);
        将产品 A 存入仓库;
        V(mutex);
        V(sb);
      until false;
    end
    begin  // 产品 B 入库
      repeat
        P(sb);
        P(mutex);
        将产品 B 存入仓库;
        V(mutex);
        V(sa);
      until false;
    end`);

const PV_PC = pvSec([
  '<code>empty</code> = n：空缓冲区数；<code>full</code> = 0：满缓冲区数；<code>mutex</code> = 1：缓冲池互斥。',
  '每个进程先 P 资源信号量（empty 或 full），再 P(mutex)。两者不能互换：没有空缓冲时生产者若先拿到 mutex，再在 empty 上阻塞，消费者进不了缓冲池，形成死锁。',
  'V 的顺序可以互换。',
], 'mutex, empty, full: semaphore := 1, n, 0', `    begin  // 生产者
      repeat
        生产一个产品;
        P(empty);
        P(mutex);
        把产品放入空缓冲区;
        V(mutex);
        V(full);
      until false;
    end
    begin  // 消费者
      repeat
        P(full);
        P(mutex);
        从满缓冲区取出一个产品;
        V(mutex);
        V(empty);
        消费该产品;
      until false;
    end`);

const PV_RW = pvSec([
  '写者与写者、写者与读者互斥：设 <code>wmutex</code> = 1。',
  '读者之间不互斥：用整型变量 <code>readcount</code> 记录正在读的人数，第一个读者进来时 P(wmutex) 挡住写者，最后一个读者离开时 V(wmutex)。',
  'readcount 是多个读者共享的变量，修改时要互斥：<code>rmutex</code> = 1。',
], 'rmutex, wmutex: semaphore := 1, 1;\n    readcount: integer := 0', `    begin  // 读者
      repeat
        P(rmutex);
        if readcount = 0 then P(wmutex);
        readcount := readcount + 1;
        V(rmutex);
        读文件;
        P(rmutex);
        readcount := readcount - 1;
        if readcount = 0 then V(wmutex);
        V(rmutex);
      until false;
    end
    begin  // 写者
      repeat
        P(wmutex);
        写文件;
        V(wmutex);
      until false;
    end`);

const PV_PHIL = pvSec([
  '每只筷子是一个临界资源：<code>chopstick[0..4]</code> 初值都为 1，哲学家 i 左边是 chopstick[i]，右边是 chopstick[(i + 1) mod 5]。',
  '5 人同时拿起左边的筷子就会死锁。办法：至多只允许 4 位哲学家同时去拿左边的筷子，设 <code>room</code> = 4，这样至少有一位能拿到两只筷子，吃完放下后别人也能吃。',
], 'chopstick: array[0..4] of semaphore := (1, 1, 1, 1, 1);\n    room: semaphore := 4', `    begin  // 哲学家 i（i = 0, 1, 2, 3, 4）
      repeat
        思考;
        P(room);
        P(chopstick[i]);
        P(chopstick[(i + 1) mod 5]);
        进餐;
        V(chopstick[i]);
        V(chopstick[(i + 1) mod 5]);
        V(room);
      until false;
    end`);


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
  { id: 'ya2b1', set: 'y2021', kind: 'sched', no: 1, pts: 12, title: 'SJF / 非抢占优先级 / RR', prompt: '在单机系统中，各进程到达就绪队列的时刻、执行时间和优先数如下表。假设进程为纯计算进程，调度时间忽略不计。请分别给出采用下面不同调度算法时各进程的开始时间、完成时间、周转时间、带权周转时间、平均周转时间和平均带权周转时间。注意：本题中假设<b>优先数越大优先级越小</b>；所有结果四舍五入，保留 2 位小数。（1）短作业优先；（2）非抢占式高优先级优先；（3）时间片轮转（时间片为 1ms）。', table: procTable(P([['P1', 20, 5, 40], ['P2', 22, 2, 2], ['P3', 23, 4, 5], ['P4', 24, 3, 23]]), true), data: { procs: P([['P1', 20, 5, 40], ['P2', 22, 2, 2], ['P3', 23, 4, 5], ['P4', 24, 3, 23]]), algos: ['sjf', 'prio', 'rr'], q: 1 } },
  { id: 'ya2b2', set: 'y2021', kind: 'addr', solver: 'tlb', no: 2, pts: 12, title: '请求分页 + 快表', prompt: '请求分页管理系统中，某进程的页表如下。页面大小为 4KB，一次内存的访问时间是 153ns，一次快表（TLB）的访问时间是 22ns，处理一次缺页的平均时间为 10<sup>10</sup>ns（已含更新 TLB 和页表的时间），进程的驻留集大小固定为 2，采用最近最久未使用置换算法（LRU）和局部淘汰策略。假设：① TLB 初始为空；② 地址转换时先访问 TLB，若 TLB 未命中，再访问页表（忽略访问页表之后的 TLB 更新时间）；③ 有效位为 0 表示页面不在内存，产生缺页中断，缺页中断处理后，返回到产生缺页中断的指令处重新执行。设有虚地址访问序列 3DD7H、17C8H、35BAH，请问：（1）依次访问上述三个虚地址，各需多少时间？给出计算过程。（2）基于上述访问序列，虚地址 17C8H 的物理地址是多少？请说明理由。', table: ptab([[0, '756H', 1], [1, '—', 0], [2, '—', 0], [3, '434H', 1]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 153, tlb: 22, fault: 1e10, faultLabel: '10<sup>10</sup>ns', resident: 2, table: [['756H', 1], [null, 0], [null, 0], ['434H', 1]], seq: ['3DD7H', '17C8H', '35BAH'], ask: '17C8H' } },
  { id: 'ya2b3', set: 'y2021', kind: 'disk', no: 3, pts: 12, title: 'FCFS / SSTF / SCAN / CSCAN', prompt: '假定一磁盘有 600 个柱面，编号为 0～599，在完成了磁道 127 处的请求后，当前正在磁道 80 处为一个请求服务。若请求队列的先后顺序为 211, 23, 78, 567, 12, 267, 1, 457, 81。试分别采用 FCFS、SSTF、SCAN（电梯调度）和 CSCAN（循环扫描）算法完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂移动总量和平均移动量（单位为磁道数）。所有结果保留 2 位小数，四舍五入。', note: '上一次在 127、现在在 80，说明磁头正在向<b>磁道号减小</b>的方向移动。', data: { start: 80, reqs: [211, 23, 78, 567, 12, 267, 1, 457, 81], algos: ['fcfs', 'sstf', 'scan', 'cscan'], dir: 'down', max: 599 } },
  { id: 'ya2b4', set: 'y2021', kind: 'group', no: 4, pts: 10, title: '先释放再申请', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 FYO 释放 4 个物理块 65、760、341、876，再由进程 TXF 申请 3 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 97, known: { 0: 654, 1: 56, 96: 644 }, blocks: { 654: { n: 100, known: { 0: 576, 1: 287, 98: 567, 99: 768 } } }, ops: [{ type: 'free', who: '进程 FYO ', list: [65, 760, 341, 876] }, { type: 'alloc', who: '进程 TXF ', k: 3 }] } },
  { id: 'ya2b5', set: 'y2021', kind: 'pv', no: 5, pts: 14, title: '马拉松比赛进公园', prompt: '某城市举办马拉松比赛，赛事中有一段需要进入一个公园。由于疫情原因，这个公园任何时刻最多可容纳 800 人（公园中除了比赛选手之外无其他人员）。当公园中人员不多于 800 人时，园外想进入该比赛段的选手可立即通过唯一的入口进入公园（入口一次仅容纳一人通过），否则需要在外面等待；完成该段比赛后，可以通过唯一的出口离开（出口一次仅容纳一人通过）。请用 P、V 操作完成这段赛事的同步算法。', data: { answer: PV_PARK } },
  // ── 历年期末题（11 套）应用题 ──
  { id: 't1b1', set: 'tao', paper: '一', kind: 'page', no: 1, pts: 12, title: 'LRU / FIFO / OPT（4 块）', prompt: '考虑下面的访问串：1、2、3、4、2、1、5、6、2、1、2、3、7、6、3、2、1、2、3、6。假定有 4 个物理块，应用下面的页面置换算法，计算各会出现多少次缺页中断？（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。）（1）LRU（最近最久未使用算法）；（2）FIFO（先进先出算法）；（3）Optimal（最佳算法）。', data: { refs: [1, 2, 3, 4, 2, 1, 5, 6, 2, 1, 2, 3, 7, 6, 3, 2, 1, 2, 3, 6], m: 4, algos: ['lru', 'fifo', 'opt'] } },
  { id: 't1b2', set: 'tao', paper: '一', kind: 'sched', no: 2, pts: 15, title: 'FCFS / 优先级 / RR（同时到达）', prompt: '有 5 个进程 A、B、C、D、E，它们同时到达，预计它们的运行时间为 10、6、2、4、8 分钟，其优先级分别为 3、5、2、1、4，这里 5 为最高优先级。对于下列每一种调度算法，计算其平均进程周转时间（进程切换开销可不考虑），并给出进程的执行顺序。（1）先来先服务（按 A、B、C、D、E）算法；（2）高优先级优先算法；（3）时间片轮转算法（时间片为 2 分钟）。', table: procTable(P([['A', 0, 10, 3], ['B', 0, 6, 5], ['C', 0, 2, 2], ['D', 0, 4, 1], ['E', 0, 8, 4]]), true, false, '分钟'), data: { procs: P([['A', 0, 10, 3], ['B', 0, 6, 5], ['C', 0, 2, 2], ['D', 0, 4, 1], ['E', 0, 8, 4]]), algos: ['fcfs', 'prio', 'rr'], q: 2, bigHigh: true } },
  { id: 't1b3', set: 'tao', paper: '一', kind: 'banker', no: 3, pts: 10, title: '安全序列与 P1 请求 (1,0,2)', prompt: '设系统有 A、B、C 三类资源，数量分别为 10、5、7 个，有 P<sub>0</sub>～P<sub>4</sub> 五个进程，T<sub>0</sub> 时刻的系统状态如下表。问：（1）T<sub>0</sub> 时刻系统是否安全？如不安全请说明原因；如果安全请给出安全序列；（2）如果 P<sub>1</sub> 请求 R<sub>1</sub> = (1, 0, 2)，能否分配？为什么？', table: mtx([['Max', [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]]], ['Allocation', [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]]]], [3, 3, 2], ['A', 'B', 'C']), data: { needQ: false, res: ['A', 'B', 'C'], max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], avail: [3, 3, 2], req: { p: 1, v: [1, 0, 2] } } },
  { id: 't1b4', set: 'tao', paper: '一', kind: 'disk', no: 4, pts: 10, title: '电梯调度与 SSTF', prompt: '假定某磁头臂在磁盘上刚处理完 75 号磁道的请求，目前正在 80 号磁道读信息，等待访问磁盘的序列依次为 160、40、190、188、90、58、32、102。请按下列两种调度算法给出这一请求序列的处理次序和平均移动磁道数：（1）电梯调度算法；（2）最短寻道时间优先。', note: '上一次在 75、现在在 80，磁头正向磁道号增大的方向移动。电梯调度到这一方向最后一个请求就掉头。', data: { start: 80, reqs: [160, 40, 190, 188, 90, 58, 32, 102], algos: ['scan', 'sstf'], dir: 'up' } },
  { id: 't1b5', set: 'tao', paper: '一', kind: 'pv', no: 5, pts: 13, title: '独木桥（一次一人）', prompt: '过河问题：一条小河上有一座独木桥，规定每次只允许一个人过桥。现假设河东、河西都有人要过桥，如果把每个过桥者看作一个进程，为保证安全，请用 P、V 操作实现各进程的同步互斥。', data: { answer: PV_BRIDGE1 } },

  { id: 't2b1', set: 'tao', paper: '二', kind: 'banker', no: 1, pts: 12, title: '给出 Need 的四类资源', prompt: '系统某时刻出现如下表所示的资源分配情况。试问：（1）该状态是否安全？（2）如果进程 P<sub>2</sub> 提出资源请求 Request<sub>2</sub>(2, 2, 2, 1)，系统能否将资源分配给它？', table: mtx([['Allocation', [[2, 3, 0, 0], [4, 5, 3, 1], [4, 1, 0, 0], [0, 0, 0, 1], [2, 3, 3, 0]]], ['Need', [[2, 1, 0, 0], [6, 5, 3, 2], [6, 5, 6, 0], [0, 5, 7, 1], [2, 5, 6, 0]]]], [2, 2, 6, 1], ['A', 'B', 'C', 'D']), data: { alloc: [[2, 3, 0, 0], [4, 5, 3, 1], [4, 1, 0, 0], [0, 0, 0, 1], [2, 3, 3, 0]], need: [[2, 1, 0, 0], [6, 5, 3, 2], [6, 5, 6, 0], [0, 5, 7, 1], [2, 5, 6, 0]], max: [[4, 4, 0, 0], [10, 10, 6, 3], [10, 6, 6, 0], [0, 5, 7, 2], [4, 8, 9, 0]], avail: [2, 2, 6, 1], req: { p: 2, v: [2, 2, 2, 1] } } },
  { id: 't2b2', set: 'tao', paper: '二', kind: 'page', no: 2, pts: 12, title: 'FIFO / LRU（3 块）', prompt: '已知某进程访问以下页面：9、1、6、5、1、6、2、5、4、2、8、5，当分配该进程的物理块数 M 为 3 时，分别采用先进先出 FIFO 置换算法和最近最久未使用 LRU 置换算法，求出现缺页的次数及缺页率。（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。要求写出过程。）', data: { refs: [9, 1, 6, 5, 1, 6, 2, 5, 4, 2, 8, 5], m: 3, algos: ['fifo', 'lru'] } },
  { id: 't2b3', set: 'tao', paper: '二', kind: 'sched', no: 3, pts: 12, title: '作业 FCFS / SJF（时刻）', prompt: '设有四道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、周转时间和带权周转时间，调度时间忽略不计，保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '1:10', 100], ['2', '1:30', 30], ['3', '2:10', 10], ['4', '2:40', 5]]), data: { procs: P([['1', 70, 100], ['2', 90, 30], ['3', 130, 10], ['4', 160, 5]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't2b4', set: 'tao', paper: '二', kind: 'group', no: 4, pts: 12, title: '释放 4 块再申请 3 块', prompt: '当 UNIX 文件系统的卷资源表处于图示状态时，首先由进程 A 释放 4 个物理块 256、123、28、709，再由进程 B 申请 3 个物理块，试画图说明回收和分配物理块时的卷资源表状态。', data: { n: 97, known: { 0: 304, 96: 147 }, blocks: { 304: { n: 100, known: { 0: 507, 1: 98, 98: 108, 99: 14 } } }, ops: [{ type: 'free', who: '进程 A ', list: [256, 123, 28, 709] }, { type: 'alloc', who: '进程 B ', k: 3 }] } },
  { id: 't2b5', set: 'tao', paper: '二', kind: 'pv', no: 5, pts: 12, title: '小朋友运沙子', prompt: '某幼儿园举行趣味活动，每两个小朋友一组，重复做如下活动：一个小朋友负责用一个小桶在 A 沙堆取沙子，然后倒入一大盆中；另一小朋友负责用一个小桶从大盆中取沙子倒入 B 沙堆。大盆最多能装 10 桶沙子，且在大盆中取沙子和倒沙子不能同时进行。试用 P、V 操作描述这两个小朋友的同步过程。', data: { answer: PV_SAND } },

  { id: 't3b1', set: 'tao', paper: '三', kind: 'page', no: 1, pts: 12, title: 'OPT / LRU（3 块）', prompt: '已知某进程访问以下页面：4、2、3、6、2、6、9、2、4、5、1、9、3、2、9、9、6、9、2、2，当分配该进程的物理块数 M 为 3 时，分别采用最佳置换算法 Optimal 和最近最久未使用 LRU 置换算法，求出现缺页的次数及缺页率。（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。要求写出过程。）', data: { refs: [4, 2, 3, 6, 2, 6, 9, 2, 4, 5, 1, 9, 3, 2, 9, 9, 6, 9, 2, 2], m: 3, algos: ['opt', 'lru'] } },
  { id: 't3b2', set: 'tao', paper: '三', kind: 'banker', no: 2, pts: 12, title: '四类资源，P0 请求 (1,0,0,1)', prompt: '系统某时刻出现如下表所示的资源分配情况。试问：（1）该状态是否安全？（2）如果进程 P<sub>0</sub> 提出资源请求 Request<sub>0</sub>(1, 0, 0, 1)，系统能否将资源分配给它？', table: mtx([['Max', [[3, 2, 2, 2], [4, 1, 6, 1], [3, 1, 4, 0], [4, 2, 0, 1], [2, 3, 3, 0]]], ['Allocation', [[1, 0, 1, 0], [3, 1, 1, 1], [2, 1, 1, 0], [0, 0, 0, 1], [1, 2, 2, 0]]]], [2, 1, 1, 1], ['A', 'B', 'C', 'D']), data: { needQ: false, max: [[3, 2, 2, 2], [4, 1, 6, 1], [3, 1, 4, 0], [4, 2, 0, 1], [2, 3, 3, 0]], alloc: [[1, 0, 1, 0], [3, 1, 1, 1], [2, 1, 1, 0], [0, 0, 0, 1], [1, 2, 2, 0]], avail: [2, 1, 1, 1], req: { p: 0, v: [1, 0, 0, 1] } } },
  { id: 't3b3', set: 'tao', paper: '三', kind: 'sched', no: 3, pts: 12, title: '作业 FCFS / SJF（时刻）', prompt: '设有四道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、周转时间和带权周转时间，调度时间忽略不计，保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '0:10', 220], ['2', '2:12', 40], ['3', '3:20', 12], ['4', '3:30', 20]]), data: { procs: P([['1', 10, 220], ['2', 132, 40], ['3', 200, 12], ['4', 210, 20]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't3b5', set: 'tao', paper: '三', kind: 'pv', no: 5, pts: 12, title: '游园相亲会', prompt: '某公园举行游园相亲会，但要求如下：（1）每次只能从公园门进入 1 人（男或女）；（2）−50 ≤ 男相亲人数量 − 女相亲人数量 ≤ 100。试用 P、V 操作描述男、女相亲人入园的过程。', data: { answer: PV_DATE } },

  { id: 't4b1', set: 'tao', paper: '四', kind: 'pv', no: 1, pts: 10, title: '阅览室登记表', prompt: '有一阅览室，读者进入时必须先在一张登记表上登记，该表每个表项代表阅览室中的一个座位；读者离开时要消掉其登记信息。阅览室共有 50 个座位。登记表每次仅允许一位读者进行登记或注销。读者登记时，发现登记表满，他在阅览室外等待，直至有空位再登记进入。试用类 Pascal 语言和 P、V 操作描述读者行为。（要求：请给出信号量定义及其初值）', data: { answer: PV_READROOM } },
  { id: 't4b2', set: 'tao', paper: '四', kind: 'disk', no: 2, pts: 10, title: 'FCFS / SCAN', prompt: '假定一磁盘有 200 个柱面，编号为 0～199，在完成了磁道 57 处的请求后，当前正在磁道 88 处为一个请求服务。若请求队列的先后顺序为 80, 90, 180, 100, 30, 20, 120, 55，试分别采用 FCFS（先来先服务）和 SCAN（扫描，假设先向磁道序号增加的方向移动）算法完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂平均移动量（单位为磁道数）。（计算时所有结果保留小数点后两位。）', note: 'SCAN 到这一方向最后一个请求（180）就掉头，不必走到 199 号磁道。', data: { start: 88, reqs: [80, 90, 180, 100, 30, 20, 120, 55], algos: ['fcfs', 'scan'], dir: 'up', max: 199 } },
  { id: 't4b3', set: 'tao', paper: '四', kind: 'sched', no: 3, pts: 10, title: '作业 FCFS / SJF（时刻）', prompt: '设有三道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、周转时间（分钟）和带权周转时间，调度时间忽略不计，所有结果保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '11:00', 90], ['2', '11:20', 50], ['3', '11:50', 10]]), data: { procs: P([['1', 660, 90], ['2', 680, 50], ['3', 710, 10]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't4b4', set: 'tao', paper: '四', kind: 'group', no: 4, pts: 10, title: '释放 4 块再申请 5 块', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 T 释放 4 个物理块 298、299、300、301，再由进程 S 申请 5 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 98, known: { 0: 200, 1: 201, 96: 296, 97: 297 }, blocks: { 200: { n: 100, known: { 0: 100, 1: 101, 98: 198, 99: 199 } } }, ops: [{ type: 'free', who: '进程 T ', list: [298, 299, 300, 301] }, { type: 'alloc', who: '进程 S ', k: 5 }] } },
  { id: 't4b5', set: 'tao', paper: '四', kind: 'addr', solver: 'tlb', no: 5, pts: 10, title: '请求分页 + 快表', prompt: tlbPrompt(90, 15, '10<sup>7</sup>', ['4A4H', '2B31H'], '2B31H'), table: ptab([[0, '610H', 1], [1, '921H', 1], [2, '—', 0]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 90, tlb: 15, fault: 1e7, faultLabel: '10<sup>7</sup>ns', resident: 2, table: [['610H', 1], ['921H', 1], [null, 0]], seq: ['4A4H', '2B31H'], ask: '2B31H' } },

  { id: 't5b1', set: 'tao', paper: '五', kind: 'page', no: 1, pts: 10, title: 'FIFO / LRU（3 块）', prompt: '已知某进程访问以下页面：3、2、5、3、9、2、4、6、9、5、4、2，当分配该进程的物理块数 M 为 3 时，分别采用先进先出（FIFO）置换算法和最近最久未使用 LRU 置换算法，求出现缺页的次数及缺页率。（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。要求写出过程，所有数据保留小数点后两位。）', data: { refs: [3, 2, 5, 3, 9, 2, 4, 6, 9, 5, 4, 2], m: 3, algos: ['fifo', 'lru'] } },
  { id: 't5b2', set: 'tao', paper: '五', kind: 'disk', no: 2, pts: 10, title: 'FCFS / SSTF', prompt: '假定一磁盘有 300 个柱面，编号为 0～299，在完成了磁道 52 处的请求后，当前正在磁道 77 处为一个请求服务。若请求队列的先后顺序为 97, 80, 60, 180, 10, 190, 40, 35，试分别采用 FCFS（先来先服务）和 SSTF（最短寻道时间优先）算法完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂移动总量（单位为磁道数）。（计算时所有结果保留小数点后两位。）', data: { start: 77, reqs: [97, 80, 60, 180, 10, 190, 40, 35], algos: ['fcfs', 'sstf'], dir: 'up', max: 299 } },
  { id: 't5b3', set: 'tao', paper: '五', kind: 'sched', no: 3, pts: 10, title: '作业 FCFS / SJF（时刻）', prompt: '设有三道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、周转时间（分钟）和带权周转时间，调度时间忽略不计，所有结果保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '15:10', 80], ['2', '15:20', 45], ['3', '15:50', 20]]), data: { procs: P([['1', 910, 80], ['2', 920, 45], ['3', 950, 20]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't5b4', set: 'tao', paper: '五', kind: 'group', no: 4, pts: 10, title: '释放 4 块再申请 3 块', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 F 释放 4 个物理块 47、48、49、50，再由进程 X 申请 3 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 97, known: { 0: 400, 1: 401, 96: 496 }, blocks: { 400: { n: 100, known: { 0: 500, 1: 501, 98: 598, 99: 599 } } }, ops: [{ type: 'free', who: '进程 F ', list: [47, 48, 49, 50] }, { type: 'alloc', who: '进程 X ', k: 3 }] } },
  { id: 't5b5', set: 'tao', paper: '五', kind: 'pv', solver: 'prec', no: 5, pts: 10, title: '前趋图（S1～S8）', prompt: PREC_PROMPT, fig: { nodes: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], edges: [['S6', 'S7', 't'], ['S6', 'S3', 's'], ['S6', 'S8', 'm'], ['S6', 'S1', 'l'], ['S7', 'S2', 'i'], ['S7', 'S3', 'd'], ['S1', 'S8', 'n'], ['S8', 'S4', 'k'], ['S8', 'S5', 'f'], ['S2', 'S4', 'p']] } },

  { id: 't6b1', set: 'tao', paper: '六', kind: 'page', no: 1, pts: 12, title: 'FIFO / OPT（3 块）', prompt: '已知某进程访问以下页面：5、1、2、7、2、7、1、5、6、1、5、6，当分配该进程的物理块数 M 为 3 时，分别采用先进先出 FIFO 置换算法和最佳置换算法 Optimal，求出现缺页的次数及缺页率。（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。要求写出过程。）', data: { refs: [5, 1, 2, 7, 2, 7, 1, 5, 6, 1, 5, 6], m: 3, algos: ['fifo', 'opt'] } },
  { id: 't6b2', set: 'tao', paper: '六', kind: 'pv', solver: 'prec', no: 2, pts: 12, title: '前趋图（S1～S10）', prompt: PREC_PROMPT, fig: { nodes: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'], edges: [['S9', 'S10', 'm'], ['S10', 'S5', 'k'], ['S5', 'S6', 'a'], ['S5', 'S7', 'b'], ['S6', 'S7', 'c'], ['S6', 'S8', 'e'], ['S7', 'S8', 'd'], ['S4', 'S8', 'f'], ['S1', 'S2', 'j'], ['S1', 'S3', 'h'], ['S1', 'S4', 'g'], ['S2', 'S3', 'i']] } },
  { id: 't6b3', set: 'tao', paper: '六', kind: 'sched', no: 3, pts: 12, title: '作业 FCFS / SJF（时刻）', prompt: '设有四道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、周转时间和带权周转时间，调度时间忽略不计，保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '3:10', 200], ['2', '4:20', 40], ['3', '5:40', 20], ['4', '6:00', 50]]), data: { procs: P([['1', 190, 200], ['2', 260, 40], ['3', 340, 20], ['4', 360, 50]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't6b4', set: 'tao', paper: '六', kind: 'disk', no: 4, pts: 12, title: 'SCAN / CSCAN', prompt: '假定一磁盘有 200 个柱面，编号为 0～199，在完成了磁道 34 处的请求后，当前正在磁道 50 处为一个请求服务。若请求队列的先后顺序为 100, 20, 95, 80, 188, 110, 48, 10, 8, 5，试分别采用 SCAN（扫描）算法和 CSCAN（循环扫描）完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂移动总量（单位为磁道数）。', note: '上一次在 34、现在在 50，磁头正向磁道号增大的方向移动。SCAN 到这一方向最后一个请求（188）就掉头；CSCAN 到 188 后跳到最小的请求（5）继续向上。', data: { start: 50, reqs: [100, 20, 95, 80, 188, 110, 48, 10, 8, 5], algos: ['scan', 'cscan'], dir: 'up', max: 199 } },
  { id: 't6b5', set: 'tao', paper: '六', kind: 'group', no: 5, pts: 12, title: '释放 4 块再申请 3 块', prompt: '当 UNIX 文件系统的卷资源表处于图示状态时，首先由进程 A 释放 4 个物理块 100、33、20、11，再由进程 B 申请 3 个物理块，试画图说明回收和分配物理块时的卷资源表状态。', data: { n: 99, known: { 0: 39, 97: 19, 98: 15 }, blocks: { 39: { n: 100, known: { 0: 75, 1: 83, 98: 194, 99: 41 } } }, ops: [{ type: 'free', who: '进程 A ', list: [100, 33, 20, 11] }, { type: 'alloc', who: '进程 B ', k: 3 }] } },

  { id: 't7b1', set: 'tao', paper: '七', kind: 'page', no: 1, pts: 12, title: 'OPT / LRU（3 块）', prompt: '已知某进程访问以下页面：9、6、8、6、5、4、6、2、5、1、4、3、1、2、3、2、1、9、1、2，当分配该进程的物理块数 M 为 3 时，分别采用最佳置换算法 Optimal 和最近最久未使用 LRU 置换算法，求出现缺页的次数及缺页率。（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。要求写出过程。）', data: { refs: [9, 6, 8, 6, 5, 4, 6, 2, 5, 1, 4, 3, 1, 2, 3, 2, 1, 9, 1, 2], m: 3, algos: ['opt', 'lru'] } },
  { id: 't7b2', set: 'tao', paper: '七', kind: 'sched', no: 2, pts: 12, title: '作业 FCFS / SJF（时刻）', prompt: '设有四道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、周转时间和带权周转时间，调度时间忽略不计，保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '4:25', 110], ['2', '4:50', 40], ['3', '5:15', 10], ['4', '5:35', 15]]), data: { procs: P([['1', 265, 110], ['2', 290, 40], ['3', 315, 10], ['4', 335, 15]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't7b3', set: 'tao', paper: '七', kind: 'disk', no: 3, pts: 12, title: 'FCFS / SCAN', prompt: '假定一磁盘有 300 个柱面，编号为 0～299，在完成了磁道 19 处的请求后，当前正在磁道 91 处为一个请求服务。若请求队列的先后顺序为 11, 150, 110, 81, 77, 140, 5, 20, 180, 50，试分别采用 FCFS（先来先服务）和 SCAN（扫描）算法完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂平均移动量（单位为磁道数）。', note: '上一次在 19、现在在 91，磁头正向磁道号增大的方向移动。SCAN 到这一方向最后一个请求（180）就掉头，不必走到 299 号磁道。', data: { start: 91, reqs: [11, 150, 110, 81, 77, 140, 5, 20, 180, 50], algos: ['fcfs', 'scan'], dir: 'up', max: 299 } },
  { id: 't7b4', set: 'tao', paper: '七', kind: 'group', no: 4, pts: 10, title: '释放 4 块再申请 3 块', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 M 释放 4 个物理块 9、92、30、76，再由进程 N 申请 3 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 97, known: { 0: 22, 1: 33, 96: 54 }, blocks: { 22: { n: 100, known: { 0: 25, 1: 68, 98: 12, 99: 71 } } }, ops: [{ type: 'free', who: '进程 M ', list: [9, 92, 30, 76] }, { type: 'alloc', who: '进程 N ', k: 3 }] } },
  { id: 't7b5', set: 'tao', paper: '七', kind: 'pv', solver: 'prec', no: 5, pts: 14, title: '前趋图（S1～S9）', prompt: PREC_PROMPT, fig: { nodes: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9'], edges: [['S1', 'S9', 'g'], ['S1', 'S2', 'f'], ['S1', 'S4', 'h'], ['S1', 'S5', 'j'], ['S9', 'S8', 'e'], ['S2', 'S7', 'c'], ['S4', 'S3', 'a'], ['S4', 'S6', 'b'], ['S5', 'S6', 'i'], ['S8', 'S3', 'd']] } },

  { id: 't8b1', set: 'tao', paper: '八', kind: 'pv', no: 1, pts: 14, title: '独木桥（同向最多 10 人）', prompt: '某条河上只有一座独木桥（东西向），以便行人过河。现在河的两边都有人要过桥，按照下面的规则过桥，为了保证过桥安全，请用 P、V 操作分别实现正确的管理。规则：同一方向的可连续过桥，但可连续过桥人数最多为 10 人，某方向有人过桥时另一方向的人要等待。', data: { answer: PV_BRIDGE10 } },
  { id: 't8b2', set: 'tao', paper: '八', kind: 'sched', no: 2, pts: 12, title: 'FCFS / 非抢占优先级 / RR', prompt: '在单核单机系统中，各个进程到达就绪队列的时刻、执行时间和优先数（优先数越小优先级越高）如下表所示。假设进程为纯计算进程，其调度时间忽略不计。请分别给出采用下面不同的进程调度算法时各个进程的开始执行时间、完成时间、周转时间、带权周转时间和调度次序，并计算系统的平均周转时间和平均带权周转时间，计算时请保留小数点后两位。（1）先来先服务调度算法；（2）非抢占式高优先级优先调度算法；（3）时间片轮转调度算法（时间片为 1ms）。', table: procTable(P([['P1', 7, 3, 4], ['P2', 1, 6, 5], ['P3', 5, 4, 1], ['P4', 3, 5, 3], ['P5', 9, 2, 2]]), true), data: { procs: P([['P1', 7, 3, 4], ['P2', 1, 6, 5], ['P3', 5, 4, 1], ['P4', 3, 5, 3], ['P5', 9, 2, 2]]), algos: ['fcfs', 'prio', 'rr'], q: 1 } },
  { id: 't8b3', set: 'tao', paper: '八', kind: 'banker', no: 3, pts: 12, title: 'Need、安全性、P4 请求 (0,0,1)', prompt: '设系统中有三种类型的资源（A, B, C），有 5 个进程（P<sub>1</sub>～P<sub>5</sub>），在 T<sub>0</sub> 时刻系统状态如下表所示，系统采用银行家算法避免死锁。问：（1）计算还需要（Need）数组；（2）T<sub>0</sub> 时刻系统是否安全？如不安全请说明原因；如果安全请给出安全序列；（3）如果进程 P<sub>4</sub> 要求 (0, 0, 1)，系统能否立即满足进程的要求？为什么？', table: mtx([['最大资源需求量', [[0, 1, 2], [2, 1, 1], [7, 2, 3], [4, 2, 5], [6, 4, 8]]], ['已分配资源数量', [[0, 0, 1], [1, 1, 0], [3, 2, 3], [2, 1, 2], [1, 1, 1]]]], [1, 0, 2], ['A', 'B', 'C'], 1, '剩余资源数'), data: { res: ['A', 'B', 'C'], base: 1, max: [[0, 1, 2], [2, 1, 1], [7, 2, 3], [4, 2, 5], [6, 4, 8]], alloc: [[0, 0, 1], [1, 1, 0], [3, 2, 3], [2, 1, 2], [1, 1, 1]], avail: [1, 0, 2], req: { p: 3, v: [0, 0, 1] } } },
  { id: 't8b4', set: 'tao', paper: '八', kind: 'group', no: 4, pts: 10, title: '释放 5 块再申请 4 块', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 P 释放 5 个物理块 8、222、300、256、2，再由进程 W 申请 4 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 97, known: { 0: 100, 1: 101, 96: 196 }, blocks: { 100: { n: 100, known: { 0: 10, 1: 11, 98: 108, 99: 109 } } }, ops: [{ type: 'free', who: '进程 P ', list: [8, 222, 300, 256, 2] }, { type: 'alloc', who: '进程 W ', k: 4 }] } },
  { id: 't8b5', set: 'tao', paper: '八', kind: 'addr', solver: 'tlb', no: 5, pts: 12, title: '请求分页 + 快表', prompt: tlbPrompt(150, 12, '10<sup>8</sup>', ['13B2H', '212DH', '2F5AH'], '212DH'), table: ptab([[0, '100H', 1], [1, '301H', 1], [2, '—', 0]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 150, tlb: 12, fault: 1e8, faultLabel: '10<sup>8</sup>ns', resident: 2, table: [['100H', 1], ['301H', 1], [null, 0]], seq: ['13B2H', '212DH', '2F5AH'], ask: '212DH' } },

  { id: 't9b1', set: 'tao', paper: '九', kind: 'page', no: 1, pts: 12, title: 'FIFO / LRU（3 块）', prompt: '已知某进程访问以下页面：2、1、3、3、1、9、2、5、2、1、5、2、1、9、6、1、5、6、1、5，当分配该进程的物理块数 M 为 3 时，分别采用先进先出 FIFO 置换算法和最近最久未使用 LRU 置换算法，求出现缺页的次数及缺页率。（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。要求写出过程。）', data: { refs: [2, 1, 3, 3, 1, 9, 2, 5, 2, 1, 5, 2, 1, 9, 6, 1, 5, 6, 1, 5], m: 3, algos: ['fifo', 'lru'] } },
  { id: 't9b2', set: 'tao', paper: '九', kind: 'pv', solver: 'prec', no: 2, pts: 12, title: '前趋图（S1～S10）', prompt: PREC_PROMPT, fig: { nodes: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'], edges: [['S2', 'S9', 'm'], ['S9', 'S6', 'k'], ['S3', 'S6', 'j'], ['S3', 'S4', 'i'], ['S6', 'S4', 'h'], ['S6', 'S5', 'f'], ['S1', 'S7', 'b'], ['S10', 'S7', 'a'], ['S7', 'S5', 'd'], ['S7', 'S8', 'c'], ['S8', 'S5', 'e'], ['S4', 'S5', 'g']] } },
  { id: 't9b3', set: 'tao', paper: '九', kind: 'sched', no: 3, pts: 12, title: '作业 FCFS / SJF（时刻）', prompt: '设有四道作业，它们的提交时间和运行时间如下表。试给出下面两种调度算法下，作业的平均周转时间和带权平均周转时间。（注意：内存无限大，作业为纯计算型。要求写出每个作业的开始执行时间、完成时间、等待时间、周转时间和带权周转时间，调度时间忽略不计，保留小数点后两位。）（1）先来先服务 FCFS 调度算法；（2）短作业优先 SJF 调度算法。', table: jtab([['1', '1:02', 120], ['2', '1:45', 30], ['3', '2:23', 10], ['4', '2:55', 20]]), data: { procs: P([['1', 62, 120], ['2', 105, 30], ['3', 143, 10], ['4', 175, 20]]), algos: ['fcfs', 'sjf'], job: true, load: false, clock: true } },
  { id: 't9b4', set: 'tao', paper: '九', kind: 'disk', no: 4, pts: 12, title: 'SCAN / CSCAN（向减小方向）', prompt: '假定一磁盘有 200 个柱面，编号为 0～199，在完成了磁道 183 处的请求后，当前正在磁道 80 处为一个请求服务。若请求队列的先后顺序为 10, 120, 15, 70, 90, 130, 40, 20, 30, 150，试分别采用 SCAN（扫描）算法和 CSCAN（循环扫描）完成上述请求，写出磁头移动的顺序和每次磁头移动距离，并计算存取臂移动总量（单位为磁道数）。', note: '上一次在 183、现在在 80，磁头正向磁道号<b>减小</b>的方向移动。', data: { start: 80, reqs: [10, 120, 15, 70, 90, 130, 40, 20, 30, 150], algos: ['scan', 'cscan'], dir: 'down', max: 199 } },

  { id: 't10b1', set: 'tao', paper: '十', kind: 'addr', solver: 'tlb', no: 1, title: '请求分页 + 快表', prompt: tlbPrompt(200, 8, '10<sup>8</sup>', ['15A5H', '2656H', '1362H'], '2656H'), table: ptab([[0, '201H', 1], [1, '145H', 1], [2, '—', 0]], ['页号', '页框（Page Frame）号', '有效位（存在位）']), data: { offBits: 12, pageLabel: '4KB', mem: 200, tlb: 8, fault: 1e8, faultLabel: '10<sup>8</sup>ns', resident: 2, table: [['201H', 1], ['145H', 1], [null, 0]], seq: ['15A5H', '2656H', '1362H'], ask: '2656H' } },
  { id: 't10b3', set: 'tao', paper: '十', kind: 'banker', no: 3, title: '安全性与另一组可用资源', prompt: '设系统中有三种类型的资源（A, B, C），有 5 个进程（P<sub>1</sub>～P<sub>5</sub>），在 T<sub>0</sub> 时刻系统状态如下表所示，系统采用银行家算法避免死锁。问：（1）T<sub>0</sub> 时刻系统是否安全？如不安全说明原因；若安全请给出安全序列。（2）如果系统中可利用资源为 (0, 6, 2)，系统是否安全？如果系统处于安全状态，请给出安全序列；如系统处于不安全状态，请说明原因。', table: mtx([['最大资源需求量', [[0, 0, 4], [1, 7, 5], [2, 3, 5], [0, 6, 4], [0, 6, 5]]], ['已分配资源数量', [[0, 0, 3], [1, 0, 0], [1, 3, 5], [0, 0, 2], [0, 0, 1]]]], [1, 4, 0], ['A', 'B', 'C'], 1, '剩余资源数'), data: { needQ: false, res: ['A', 'B', 'C'], base: 1, max: [[0, 0, 4], [1, 7, 5], [2, 3, 5], [0, 6, 4], [0, 6, 5]], alloc: [[0, 0, 3], [1, 0, 0], [1, 3, 5], [0, 0, 2], [0, 0, 1]], avail: [1, 4, 0], avail2: [0, 6, 2] } },
  { id: 't10b4', set: 'tao', paper: '十', kind: 'group', no: 4, pts: 10, title: '释放 4 块再申请 5 块', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 A 释放 4 个物理块 260、262、270、251，再由进程 B 申请 5 个物理块，试画图说明回收和分配物理块时的状态。', data: { n: 98, known: { 0: 30, 1: 31, 96: 55, 97: 120 }, blocks: { 30: { n: 100, known: { 0: 155, 1: 103, 98: 164, 99: 43 } } }, ops: [{ type: 'free', who: '进程 A ', list: [260, 262, 270, 251] }, { type: 'alloc', who: '进程 B ', k: 5 }] } },
  { id: 't10b5', set: 'tao', paper: '十', kind: 'pv', no: 5, title: '银行叫号', prompt: '某银行有 3 个业务窗口，15 个供等候办理业务的顾客坐的座椅。如果没有顾客，银行职员便在业务窗口中等待顾客；当顾客到达时，若没有空椅子，顾客就离开；否则到取号机取号（仅有一个取号机），然后坐在空椅子上等待叫号。银行职员办理完某个顾客业务后，如果有等待的顾客，按叫号系统按钮叫号。顾客办完业务后将直接离开。请为银行职员和顾客各编一段程序描述他们的行为。', data: { answer: PV_BANK } },

  { id: 't11b1', set: 'tao', paper: '十一', kind: 'page', no: 1, title: 'LRU / FIFO / OPT（4 块）', prompt: '在一个请求页式存储管理系统中，页面访问序列为 6、5、4、3、2、1、5、4、3、6、5、4、3、2、1、6、5，假定有 4 个物理块，应用下面的页面置换算法，计算各会出现多少次缺页中断？（提示：所给定的物理块初始均为空，因此，首次访问一页时就会发生缺页中断。）（1）LRU（最近最久未使用算法）；（2）FIFO（先进先出算法）；（3）Optimal（最佳算法）。', data: { refs: [6, 5, 4, 3, 2, 1, 5, 4, 3, 6, 5, 4, 3, 2, 1, 6, 5], m: 4, algos: ['lru', 'fifo', 'opt'] } },
  { id: 't11b3', set: 'tao', paper: '十一', kind: 'banker', no: 3, title: '安全序列与 P4 请求 (2,0,1)', prompt: '设系统中有三种类型的资源（A, B, C），其数量为 (17, 5, 20)，有 5 个进程（P<sub>1</sub>～P<sub>5</sub>），在 T<sub>0</sub> 时刻系统状态如下表所示，系统采用银行家算法避免死锁。问：（1）T<sub>0</sub> 时刻系统是否安全？如不安全说明原因；若安全请给出安全序列。（2）在 T<sub>0</sub> 时刻如果进程 P<sub>4</sub> 请求资源 (2, 0, 1)，是否能实施资源分配？', table: mtx([['最大资源需求量', [[5, 5, 9], [5, 3, 6], [4, 0, 11], [4, 2, 5], [4, 2, 4]]], ['已分配资源数量', [[2, 1, 2], [4, 0, 2], [4, 0, 5], [2, 0, 4], [3, 1, 4]]]], [2, 3, 3], ['A', 'B', 'C'], 1, '剩余资源数'), data: { needQ: false, res: ['A', 'B', 'C'], base: 1, max: [[5, 5, 9], [5, 3, 6], [4, 0, 11], [4, 2, 5], [4, 2, 4]], alloc: [[2, 1, 2], [4, 0, 2], [4, 0, 5], [2, 0, 4], [3, 1, 4]], avail: [2, 3, 3], req: { p: 3, v: [2, 0, 1] } } },
  { id: 't11b4', set: 'tao', paper: '十一', kind: 'group', no: 4, pts: 10, title: '释放 4 块再申请 5 块', prompt: '当 UNIX 文件系统的外存资源分配情况处于图示状态时，首先由进程 A 释放 4 个物理块 150、156、172、177，再由进程 B 申请 5 个物理块，试画图说明回收和分配物理块时的状态。（要求：图要画详细，否则不得分）', data: { n: 98, known: { 0: 120, 1: 121, 96: 145, 97: 210 }, blocks: { 120: { n: 100, known: { 0: 55, 1: 103, 98: 164, 99: 43 } } }, ops: [{ type: 'free', who: '进程 A ', list: [150, 156, 172, 177] }, { type: 'alloc', who: '进程 B ', k: 5 }] } },
  { id: 't11b5', set: 'tao', paper: '十一', kind: 'pv', no: 5, title: '仓库存放 A、B 两种产品', prompt: '有一个仓库，可以存放 A 和 B 两种产品，但要求：（1）每次只能存入仓库一种产品（A 或 B）；（2）−N &lt; A 产品数量 − B 产品数量 &lt; M。其中 N 和 M 是正整数。试用 P、V 操作描述产品 A 与 B 的入库过程。', data: { answer: PV_AB } },

  // ── 三个经典同步问题 ──
  { id: 'c1', set: 'cls', kind: 'pv', no: 1, title: '生产者—消费者', prompt: '一组生产者进程和一组消费者进程共享一个有 n 个缓冲区的缓冲池。生产者每次生产一个产品放入一个空缓冲区，消费者每次从一个满缓冲区取出一个产品消费；缓冲池一次只允许一个进程访问。试用 P、V 操作描述生产者和消费者的同步过程。', data: { answer: PV_PC } },
  { id: 'c2', set: 'cls', kind: 'pv', no: 2, title: '读者—写者', prompt: '一个数据文件被多个读者进程和写者进程共享。允许多个读者同时读；写者写时不允许其他读者或写者访问；有读者在读时写者不能写。试用 P、V 操作描述读者和写者进程（读者优先）。', data: { answer: PV_RW } },
  { id: 'c3', set: 'cls', kind: 'pv', no: 3, title: '哲学家进餐', prompt: '5 位哲学家围坐在一张圆桌旁，桌上有 5 只筷子，每两位哲学家之间放一只。哲学家交替思考和进餐，进餐时须先后拿起左右两边的筷子，吃完放下。试用 P、V 操作描述哲学家的行为，并保证不会发生死锁。', data: { answer: PV_PHIL } },
];

BIG.forEach(b => { if (b.fig) b.data = { nodes: b.fig.nodes, edges: b.fig.edges.map(([from, to, sem]) => ({ from, to, sem })) }; if (b.kind === 'group') b.figHtml = () => gfig(b.data); });
export const solverOf = b => b.solver || b.kind;
