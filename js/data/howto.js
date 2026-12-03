// 大题专题：答题步骤、易错点、经典模型
import { codeBlock } from '../labs.js';

const PC = codeBlock(`Var mutex, empty, full: semaphore := 1, n, 0;
    buffer: array[0..n-1] of item;  in, out: integer := 0, 0;
begin
  parbegin
    begin  // 生产者
      repeat
        生产一个产品 nextp;
        P(empty);          // 先申请空位
        P(mutex);          // 再申请互斥（顺序不能反）
        buffer[in] := nextp;  in := (in + 1) mod n;
        V(mutex);
        V(full);
      until false;
    end
    begin  // 消费者
      repeat
        P(full);
        P(mutex);
        nextc := buffer[out];  out := (out + 1) mod n;
        V(mutex);
        V(empty);
        消费产品 nextc;
      until false;
    end
  parend
end`);

const RW = codeBlock(`Var rmutex, wmutex: semaphore := 1, 1;  readcount: integer := 0;
begin
  parbegin
    begin  // 读者
      repeat
        P(rmutex);
        if readcount = 0 then P(wmutex);   // 第一个读者挡住写者
        readcount := readcount + 1;
        V(rmutex);
        读;
        P(rmutex);
        readcount := readcount - 1;
        if readcount = 0 then V(wmutex);   // 最后一个读者放行写者
        V(rmutex);
      until false;
    end
    begin  // 写者
      repeat
        P(wmutex);
        写;
        V(wmutex);
      until false;
    end
  parend
end`);

const PH = codeBlock(`Var chopstick: array[0..4] of semaphore := 1, 1, 1, 1, 1;
// 哲学家 i（i = 0..4）。为防止死锁：奇数号先拿左边，偶数号先拿右边
repeat
  思考;
  if i mod 2 = 1 then begin P(chopstick[i]); P(chopstick[(i+1) mod 5]); end
                 else begin P(chopstick[(i+1) mod 5]); P(chopstick[i]); end;
  进餐;
  V(chopstick[i]);  V(chopstick[(i+1) mod 5]);
until false;`);

const FRUIT = codeBlock(`Var plate, apple, orange: semaphore := 1, 0, 0;
begin
  parbegin
    begin repeat 削苹果; P(plate); 放苹果; V(apple); until false; end   // 父亲
    begin repeat 剥橘子; P(plate); 放橘子; V(orange); until false; end  // 母亲
    begin repeat P(orange); 取橘子; V(plate); 吃橘子; until false; end  // 儿子
    begin repeat P(apple); 取苹果; V(plate); 吃苹果; until false; end   // 女儿
  parend
end`);

export const HOWTO = {
  pv: {
    lead: '每年必考，分值最高。做法固定：先找关系，再定信号量，最后按模板填代码。',
    steps: [
      ['找关系', '谁和谁<b>互斥</b>（抢同一个东西）？谁要<b>等</b>谁（先后顺序）？把每一对“等待”关系都列出来。', '盘子与水果：父亲、母亲抢同一个盘子（盘子空了才能放）；女儿要等盘子里有苹果，儿子要等盘子里有橘子。一共三种“等”：等盘子空、等苹果、等橘子。'],
      ['定信号量', '互斥：一个 <code>mutex</code>，初值 1。同步：每个“等待”一个信号量，初值 = 一开始就有的资源数（空位通常为 n 或 1，产品通常为 0）。', '盘子一开始是空的，能放 1 个：<code>plate := 1</code>；一开始没有苹果和橘子：<code>apple := 0</code>，<code>orange := 0</code>。盘子只有一个位置，P(plate) 本身就互斥，不用再加 mutex。'],
      ['写代码', '用 <code>Var … : semaphore := …;</code> 声明并写出初值；每个进程写成 <code>begin repeat … until false; end</code>，放在 <code>parbegin … parend</code> 里。', '父亲：<code>repeat 削苹果; P(plate); 放苹果; V(apple); until false;</code>；女儿：<code>repeat P(apple); 取苹果; V(plate); 吃苹果; until false;</code>。“取”之后立刻 V(plate)，盘子就空出来了。'],
      ['检查顺序', '一个进程里有多个 P 时，<b>先 P 同步（资源）信号量，再 P 互斥信号量</b>；V 的顺序无所谓。每个 P 都要有配对的 V。', '生产者写成 <code>P(empty); P(mutex);</code>。若反过来先 P(mutex)，缓冲区满时生产者拿着 mutex 等 empty，消费者拿不到 mutex 也取不了产品，两边永远等下去。'],
    ],
    traps: ['P(mutex) 写在 P(empty) 前面：缓冲区满时会死锁。', '只有一个位置的缓冲区（盘子、屏幕）不需要额外的 mutex。', '“答完才消失”“取走才空”：V(空位) 要放在真正腾出位置之后。', '前趋图：一条边一个信号量，初值都为 0，别漏边。'],
    models: [['生产者—消费者（有界缓冲）', '有 n 个位置的缓冲区，多个生产者、多个消费者。', PC], ['盘子与水果（2025 年同类）', '盘子一次只放一个水果；父亲放苹果给女儿，母亲放橘子给儿子。2025 年“校长、书记出题，张三、李四答题”是同一个模型。', FRUIT], ['读者—写者（读者优先）', '多个读者可同时读；写者与任何人互斥。', RW], ['哲学家进餐', '5 个哲学家 5 根筷子，拿起左右两根才能吃。', PH]],
  },
  sched: {
    lead: '必考，四种算法里考三种。画时间轴，一个时刻一个时刻推，再填表。',
    steps: [
      ['读题', '先看清：优先数<b>越大</b>还是<b>越小</b>优先级越高；是否抢占；时间片多大；同一时刻新到的进程与刚用完时间片的进程谁在前。', '2025 卷：“优先数越大优先级越高”，非抢占，时间片 1ms。复习题第 8 题正好相反，是“优先数越小优先级越高”。'],
      ['画时间轴', '从最早到达时刻开始。非抢占算法：当前进程跑完，再从<b>已到达</b>的进程里按规则选；CPU 空闲时跳到下一个到达时刻。', '2025 卷非抢占优先级：15 时只有 P<sub>1</sub>，运行到 21；21 时 P<sub>2</sub>(3)、P<sub>3</sub>(7)、P<sub>4</sub>(2) 都已到达，选优先数最大的 P<sub>3</sub>，运行到 22；再选 P<sub>2</sub> 到 24；最后 P<sub>4</sub> 到 28。'],
      ['填表', '开始时间、完成时间；周转 = 完成 − 到达；等待 = 周转 − 服务；带权周转 = 周转 / 服务。', 'P<sub>2</sub>：16 到达，22 开始，24 完成。周转 = 24 − 16 = 8，等待 = 8 − 2 = 6，带权周转 = 8 ÷ 2 = 4.00。'],
      ['算平均', '平均周转时间、平均带权周转时间，四舍五入保留 2 位小数。', '平均周转 = (6 + 8 + 5 + 9) ÷ 4 = 7.00；平均带权周转 = (1.00 + 4.00 + 5.00 + 2.25) ÷ 4 = 3.06。'],
    ],
    traps: ['选下一个进程时只能在<b>已经到达</b>的进程里选。', 'RR：时间片用完的进程排到队尾；同一时刻新到达的进程按题目约定（通常排在它前面）。', '带权周转要用每个进程各自的服务时间去除，平均带权周转是各值的平均，不是平均周转 / 平均服务。', '作业调度题中时间是“小时”，0.20 小时就按 0.20 计算。'],
  },
  addr: {
    lead: '必考。基本分页要会画地址变换图；请求分页 + 快表要会逐个算访问时间。',
    steps: [
      ['拆地址', '十进制：页号 = ⌊A / L⌋，页内地址 = A mod L。十六进制且页面 4KB：低 3 位是页内地址，剩下的高位是页号。', '复习题：页面 1024B，逻辑地址 2000 → 页号 ⌊2000 ÷ 1024⌋ = 1，页内地址 2000 − 1024 = 976。2025 卷：4KB 页，1AAAH → 页号 1，页内 AAAH。'],
      ['越界检查', '页号与页表长度比较，页号 ≥ 页表长度就产生越界中断。', '页表有 4 项（页号 0～3），页号 1 &lt; 4，不越界；若算出页号 4 或更大，直接答“越界中断”，不用再查表。'],
      ['查页表', '用页号查得块号（页框号）。请求分页中若有效位为 0，就是缺页。', '复习题页表 0→1、1→10、2→2、3→4，页号 1 查得块号 10。'],
      ['拼物理地址', '物理地址 = 块号 × 页面大小 + 页内地址；十六进制时直接把页框号和页内地址拼起来。', '10 × 1024 + 976 = 11216。2025 卷 3987H：3 号页缺页，淘汰 2 号页，得页框 9C1H，物理地址直接拼成 9C1987H。'],
    ],
    traps: ['画图要有：页表寄存器（页表始址、页表长度）、比较器和越界中断、加法器、页表、物理地址，每个部件都有分。', '快表初始为空：第一次访问某页一定未命中。', '缺页那次按“快表 + 查页表 + 缺页处理 + 访存”计时，结果写成 10<sup>8</sup>ns + … ≈ 10<sup>8</sup>ns。', 'LRU 淘汰时，看谁是<b>最近最久没被访问</b>的那一页，不是页号最小的那页。'],
  },
  group: {
    lead: '必考 10 分。规则只有两条，难点在画图：每一步都要画出栈和组块。',
    steps: [
      ['看栈', '记下 s-free 是多少、栈顶 free[s-free−1] 是哪块、栈底 free[0] 指向的组块里有什么。', '复习题：s-free = 98，free[0] = 23（23 号块里记着下一组 100 个块），free[96] = 56，free[97] = 57 是栈顶。'],
      ['分配', 's-free &gt; 1：取栈顶，s-free − 1。s-free = 1：栈底块记录下一组，先把它的内容读入栈（s-free 变为该组块数），再把这块分配出去。', '接着申请 6 块：先给 61、60，s-free 降到 1；这时 free[0] = 59，先把 59 号块里记的 100 个块号读入栈，再把 59 分配出去；然后继续给 58、16、57。'],
      ['回收', '栈未满：放入 free[s-free]，s-free + 1。栈满（100）：把整个栈写入新回收的块，s-free = 1，free[0] = 该块。', '依次释放 16、58、59、60、61：16、58 进栈后 s-free = 100，栈满；再释放 59 时把整个栈写进 59 号块，s-free = 1，free[0] = 59；60、61 再进栈，s-free = 3。'],
      ['画图', '每完成一次申请或释放，画出 s-free、free[] 和组块的链接关系，并标出盘块号。', '每张图至少画出：s-free 的值；free[0] 和栈顶几项的盘块号；free[0] 指向的组块（它的第一项是盘块数 100）。中间省略的部分用 ⋮ 表示。'],
    ],
    traps: ['栈满时回收的那一块不进栈顶，而是成为新的栈底组块。', '分配到 s-free = 1 时，先读入下一组，再分配栈底这一块，顺序不能反。', '组块的第一项是下一组的盘块数，后面才是盘块号。'],
  },
  banker: {
    lead: '三选一。三问固定：求 Need、判安全、判请求。',
    steps: [
      ['求 Need', 'Need = Max − Allocation，逐个进程、逐类资源相减。', '复习题 P<sub>1</sub>：Max (1, 7, 5, 0) − Allocation (1, 0, 0, 0) = Need (0, 7, 5, 0)。'],
      ['安全性算法', 'Work = Available。找 Finish = false 且 Need ≤ Work 的进程，让它完成：Work = Work + Allocation。列表写出 Work、Need、Allocation、Work + Allocation、Finish。', 'Work = (1, 5, 2, 0)。P<sub>0</sub> Need (0, 0, 0, 0) ≤ Work，完成后 Work = (1, 5, 3, 2)；P<sub>1</sub> Need (0, 7, 5, 0) 的 B 类 7 &gt; 5，跳过；P<sub>2</sub> Need (1, 0, 0, 2) ≤ Work，完成后 Work = (2, 8, 8, 6)……得到安全序列 P<sub>0</sub>, P<sub>2</sub>, P<sub>3</sub>, P<sub>4</sub>, P<sub>1</sub>。'],
      ['判请求', '① Request ≤ Need？② Request ≤ Available？③ 试探分配：Available −、Allocation +、Need −。④ 对新状态做安全性检查，安全才真正分配。', 'P<sub>1</sub> 请求 (0, 4, 2, 0)：≤ Need<sub>1</sub> (0, 7, 5, 0)，≤ Available (1, 5, 2, 0)；试探分配后 Available = (1, 1, 0, 0)，仍能找到安全序列，所以可以立即分配。'],
    ],
    traps: ['表格里每行的 Work 是这个进程开始前的值，不是加完之后的。', '安全序列可以不唯一，写出一个即可，但每一步都要满足 Need ≤ Work。', '请求超过 Need 是出错，超过 Available 是等待，两种结论不一样。'],
  },
  page: {
    lead: '三选一。画表：每列一个页面号，每行一个物理块。',
    steps: [
      ['画表', '第一行写页面引用串，下面 M 行是物理块。', '复习题：引用串 4 3 2 1 4 3 5 4 3 2 1 5，3 个物理块，所以画 12 列 × 3 行，再加“缺页”和“淘汰”两行。'],
      ['逐列推', '页面已在内存：命中，不变。不在：缺页；有空块就放入，没有空块就按算法淘汰一页。', 'FIFO 访问第 4 个页 1 时，内存里是 4、3、2，最早调入的是 4，淘汰 4；LRU 这里也淘汰 4（4 最久没被访问）；OPT 往后看，4、3 马上要用，2 最晚才用，淘汰 2。'],
      ['数缺页', '缺页次数含最开始装入空块的那几次；缺页率 = 缺页次数 / 访问总次数。', '复习题 FIFO 缺页 9 次，缺页率 = 9 ÷ 12 = 75.00%；LRU 10 次（83.33%）；OPT 7 次（58.33%）。'],
    ],
    traps: ['FIFO 看<b>调入</b>的先后，LRU 看<b>最近一次访问</b>的先后，命中时 FIFO 的顺序不变、LRU 要更新。', 'OPT 看<b>将来</b>：淘汰以后最晚才用（或再也不用）的那页。', '缺页率写成百分数并保留 2 位小数，如 10 / 12 = 83.33%。'],
  },
  disk: {
    lead: '三选一。列出“下一个磁道号 / 移动距离”两列表，求总量和平均。',
    steps: [
      ['定方向', '题目给出“上一次在 a、现在在 b”：b &gt; a 向增大方向，b &lt; a 向减小方向。SCAN 和 CSCAN 必须用这个方向。', '教材例题：磁头在 100 号，向磁道号增大方向移动，所以 SCAN 先服务 150、160、184，再掉头服务 90、58、55、39、38、18。'],
      ['排顺序', 'FCFS 按队列；SSTF 每次选最近的；SCAN 沿方向扫完再掉头；CSCAN 沿方向扫完后跳到另一端最远的请求再同向扫。', '复习题 SSTF：从 120 出发，最近的是 110（距离 10），再 100、80、72、45、24、10，最后才去 165。'],
      ['算距离', '每次移动距离 = |下一个 − 当前|，相加得总量，除以请求个数得平均移动量。', 'SSTF：10 + 10 + 20 + 8 + 27 + 21 + 14 + 155 = 265，平均 = 265 ÷ 8 = 33.13。'],
    ],
    traps: ['SCAN 只需走到这一方向的最后一个请求就掉头（课本例题的做法）。', 'CSCAN 从一端跳回另一端的那一段距离也要算进总量。', '平均移动量 = 总量 / 请求个数，保留 2 位小数。'],
  },
};
