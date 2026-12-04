// 知识点讲解：每章若干小节（填空、选择、判断的出处），关键词用 <mark> 标出
export const LEARN = [
  {
    id: 'intro', name: '操作系统引论', one: '目标、作用、发展动力、四大特性、处理机状态', tag: '选择 · 填空 · 判断',
    sec: [
      ['OS 的目标与作用', `<p><mark>操作系统</mark>是控制和管理计算机硬件和软件资源、合理地组织计算机工作流程，并方便用户使用计算机的一组程序集合。</p>
<p>操作系统的<mark>目标</mark>：<b>方便性、有效性、可扩充性、开放性</b>。（“可理解性”“可靠性”不在其中，常作干扰项。）</p>
<p>OS 的<mark>作用</mark>：① 作为用户与计算机硬件系统之间的<b>接口</b>；② 作为计算机系统<b>资源的管理者</b>；③ 实现了对计算机资源的<b>抽象</b>。覆盖了软件的机器称为<mark>扩充机器</mark>或虚拟机。</p>
<p>推动 OS 发展的主要<mark>动力</mark>：不断提高计算机资源利用率、方便用户、<b>器件的不断更新换代</b>（追寻<mark>摩尔定律</mark>）、计算机体系结构的不断发展、不断提出新的应用需求。</p>
<p class="tip">“有效性”是<b>目标</b>，不是<b>动力</b>；复习题第 2 题就靠这个区分。</p>`],
      ['三种基本类型', `<div class="tw"><table class="t"><thead><tr><th></th><th>批处理</th><th>分时</th><th>实时</th></tr></thead><tbody>
<tr><td>追求</td><td>资源利用率、吞吐量</td><td>人机交互、及时响应</td><td>在<b>截止时间</b>内完成、高可靠</td></tr>
<tr><td>特征</td><td>多道、宏观并行、微观串行、无交互</td><td>多路性、独立性、及时性、交互性</td><td>多路性、独立性、及时性、交互性、<b>可靠性</b></td></tr>
<tr><td>调度</td><td>FCFS、SJF、HRRN</td><td>时间片轮转</td><td>EDF、LLF、抢占式优先级</td></tr></tbody></table></div>
<p>基本类型：单道批处理系统、多道批处理系统、分时系统、实时系统；其它类型：微机操作系统、网络操作系统、分布式操作系统、嵌入式操作系统。</p>
<p><mark>多道批处理</mark>的优点：CPU、内存和 I/O 设备等资源的<b>利用率高</b>，系统<b>吞吐量大</b>；缺点：<b>平均周转时间长</b>，<b>没有交互能力</b>。</p>
<p>分时系统的实现方法：<b>单道分时系统、具有“前台”和“后台”的分时系统、多道分时系统</b>。实时系统分为实时控制系统和实时信息处理系统；评价实时系统看<mark>截止时间</mark>（开始截止、完成截止）。</p>`],
      ['四个基本特性', `<ul><li><mark>并发</mark>：两个或多个事件在<b>同一时间间隔</b>内发生（并行是<b>同一时刻</b>）。是最基本的特性。</li>
<li><mark>共享</mark>：<b>互斥共享方式</b>（打印机、磁带机，一段时间只许一个进程用）和<b>同时访问方式</b>（磁盘、可重入代码）。</li>
<li><mark>虚拟</mark>：通过某种技术把一个物理实体变为若干个逻辑上的对应物。<b>时分复用</b>（虚拟处理机、虚拟设备）和<b>空分复用</b>（虚拟存储器）。</li>
<li><mark>异步</mark>：进程以人们不可预知的速度向前推进。</li></ul>`],
      ['处理机状态与内核', `<p>处理机执行状态分两种：<mark>管态</mark>（系统态、核心态）特权<b>较高</b>，能执行一切指令、访问所有寄存器和存储区；<mark>目态</mark>（用户态）特权<b>较低</b>，只能执行规定指令、访问指定寄存器和存储区。CPU 执行 OS 代码时处于管态。</p>
<p>特权指令（启动 I/O、开关中断、设置时钟、修改 PSW 等）只能在管态执行。OS 的核心部分（内核）<mark>常驻内存</mark>。OS 是<b>系统软件</b>。用户程序取得 OS 服务的唯一途径是<b>系统调用</b>。</p>
<p class="tip">2025 年判断题：“管态是指有较低特权……”——错，那是目态。</p>`],
      ['OS 的主要功能', `<p>处理机管理（进程控制、同步、通信、调度）、存储器管理（内存分配、内存保护、内存扩充、地址转换）、设备管理（缓冲区管理、设备分配和回收、设备驱动）、文件和磁盘存储管理（目录管理、文件读写、存取控制、磁盘空间分配、空闲空间管理）、用户接口。</p>
<p>用户接口分<mark>操作接口</mark>（又分<b>命令接口</b>和<b>图形接口</b>）和<mark>程序接口</mark>（即<b>系统调用</b>）。</p>`],
    ],
  },
  {
    id: 'proc', name: '进程与线程', one: '前趋图、进程定义与特征、状态转换、PCB、原语、线程', tag: '选择 · 填空',
    sec: [
      ['前趋图与程序执行', `<p><mark>前趋图</mark>是有向无循环图（DAG），结点描述一个程序段或进程，<b>乃至一条语句</b>；有向边表示两结点之间的偏序（前趋）关系。</p>
<p>程序<b>顺序执行</b>的特征：顺序性、封闭性、可再现性。<b>并发执行</b>的特征：<mark>间断性、失去封闭性、不可再现性</mark>。</p>`],
      ['进程的定义与特征', `<p>进程是<mark>进程实体</mark>的运行过程，是系统进行<b>资源分配和调度</b>的一个独立单位。进程实体 = 程序段 + 相关的数据段 + <mark>PCB</mark>。</p>
<p>进程的特征：<mark>动态性</mark>（最基本；进程实质上是程序的一次执行过程，因创建而产生、因调度而执行、因撤消而灭亡，有生命期）、并发性、独立性、异步性。</p>
<p>进程和程序的本质区别：进程是<b>动态</b>的，程序是<b>静态</b>的；一个程序可对应多个进程。</p>`],
      ['三种基本状态与转换', `<figure class="states"><svg viewBox="0 0 520 210" role="img" aria-label="进程三态转换"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" class="ahf"/></marker></defs>
<rect x="30" y="40" width="120" height="50" rx="25" class="st"/><text x="90" y="70">就绪</text>
<rect x="370" y="40" width="120" height="50" rx="25" class="st"/><text x="430" y="70">执行</text>
<rect x="200" y="140" width="120" height="50" rx="25" class="st"/><text x="260" y="170">阻塞</text>
<path d="M150 55 Q260 15 370 55" class="tr" marker-end="url(#ah)"/><text x="260" y="26" class="tl2">进程调度</text>
<path d="M370 78 Q260 110 150 78" class="tr" marker-end="url(#ah)"/><text x="260" y="88" class="tl2">时间片完</text>
<path d="M420 92 Q400 150 322 165" class="tr" marker-end="url(#ah)"/><text x="430" y="150" class="tl2">I/O 请求 / 等事件</text>
<path d="M200 165 Q110 150 92 94" class="tr" marker-end="url(#ah)"/><text x="70" y="150" class="tl2">I/O 完成 / 事件发生</text></svg></figure>
<p>基本状态：<mark>执行、就绪、阻塞</mark>（阻塞又叫睡眠、等待）。另有<b>创建态</b>、<b>终止态</b>（五状态）；引入挂起后有活动/静止就绪、活动/静止阻塞。</p>
<p class="tip">阻塞 → 执行 <b>不可能</b>直接发生，必须先回到就绪。单处理机中执行态进程<b>最多一个</b>。进程刚创建好（获得除 CPU 外的资源）进入<b>就绪态</b>。</p>`],
      ['PCB 与原语', `<p><mark>PCB</mark>（进程控制块）是进程存在的<b>唯一标志</b>，存放进程标识符、处理机状态（CPU 环境）、进程调度信息（状态、优先级）、进程控制信息（程序和数据的地址、资源清单、同步通信机制、链接指针）。</p>
<p><mark>原语</mark>由<b>若干条指令</b>组成，用于完成一定功能，是<b>原子操作</b>，执行中不允许被中断。进程控制原语：创建、撤消（终止）、阻塞 block、唤醒 wakeup、挂起、激活。</p>`],
      ['线程', `<p>引入线程后：<mark>进程是资源分配的基本单位</mark>，<mark>线程是独立调度和分派的基本单位</mark>，一个进程可以有<b>多个</b>线程，同一进程的线程共享进程资源。线程切换开销比进程小得多。</p>
<div class="tw"><table class="t"><thead><tr><th></th><th>进程</th><th>线程</th></tr></thead><tbody>
<tr><td>调度</td><td>引入线程后不再是调度单位</td><td><b>独立调度和分派的基本单位</b></td></tr>
<tr><td>拥有资源</td><td><b>资源分配的基本单位</b></td><td>基本不拥有资源，只有少量必需的（TCB、程序计数器、寄存器、栈），共享所属进程的资源</td></tr>
<tr><td>并发性</td><td>进程之间可并发</td><td>同一进程内的多个线程也可并发</td></tr>
<tr><td>系统开销</td><td>创建、撤消、切换开销大</td><td>开销小得多</td></tr>
<tr><td>独立性</td><td>各有独立地址空间</td><td>同一进程的线程共享地址空间，独立性低</td></tr></tbody></table></div>
<p>线程实现方式：<mark>内核支持线程 KST</mark>（在内核中创建、撤消和切换，一个线程阻塞不影响同进程的其他线程）、<mark>用户级线程 ULT</mark>（只存在于用户空间，内核不知道，切换快，但一个线程阻塞会使整个进程阻塞）、两者的<b>组合方式</b>。</p>`],
    ],
  },
  {
    id: 'sync', name: '同步与通信', one: '临界区、信号量四代、P/V 经典问题、管程、进程通信', tag: 'PV 大题第 5 题 · 选择 · 填空',
    sec: [
      ['临界资源与同步规则', `<p>一次仅允许一个进程使用的资源叫<mark>临界资源</mark>；进程中访问临界资源的那段代码叫<mark>临界区</mark>。</p>
<p>进程之间有两种制约关系：<b>间接相互制约</b>（共享同一临界资源，如打印机，表现为<mark>互斥</mark>）和<b>直接相互制约</b>（相互合作，一个要等另一个的结果，如输入进程与计算进程，表现为<mark>同步</mark>）。</p>
<p>每个进程访问临界资源的代码分成四段：</p>
<div class="formula">while (TRUE) {<br>　　<b>进入区</b>　　// 检查能否进入，能进就设“正在访问”标志<br>　　<b>临界区</b>　　// 访问临界资源<br>　　<b>退出区</b>　　// 把标志恢复为“未被访问”<br>　　剩余区<br>}</div>
<p>同步机制应遵循的规则：<mark>空闲让进、忙则等待、有限等待、让权等待</mark>。</p>
<div class="tw"><table class="t"><thead><tr><th>规则</th><th>含义</th></tr></thead><tbody>
<tr><td>空闲让进</td><td>临界资源空闲时，应允许一个请求进入的进程立即进入</td></tr>
<tr><td>忙则等待</td><td>已有进程在临界区时，其他想进入的进程必须等待，保证互斥</td></tr>
<tr><td>有限等待</td><td>要访问的进程应在有限时间内进入，不能“死等”（饥饿）</td></tr>
<tr><td>让权等待</td><td>不能进入临界区时应立即释放处理机，不能“忙等”（整型信号量就违反了这一条）</td></tr></tbody></table></div>`],
      ['信号量的四代', `<ol><li><mark>整型信号量</mark>：wait 中 <code>while S ≤ 0 do no-op</code> 忙等，<b>不遵循让权等待</b>。</li>
<li><mark>记录型信号量</mark>：value + 等待队列 list。wait：<code>value−−; if value &lt; 0 then block</code>；signal：<code>value++; if value ≤ 0 then wakeup</code>。<b>value &lt; 0 时 |value| = 阻塞的进程数</b>（与初值无关）。</li>
<li><mark>AND 型信号量</mark>：一次性分配进程所需的全部资源，要么全分配要么一个也不分配（Swait/Ssignal），避免死锁。</li>
<li><mark>信号量集</mark>：Swait(S, t, d)，资源数量低于<b>下限值 t</b> 时便不予分配，每次分配 d 个。</li></ol>
<p>互斥信号量初值为 <b>1</b>；若最多允许 k 个进程同时进入则初值为 k。n 个进程互斥使用一个资源时 mutex 取值范围为 <b>−(n−1) ～ 1</b>。</p>
<p class="tip">S 初值 26、当前 −15 → 15 个等待；初值 160、当前 −100 → 100 个等待。</p>
<p><b>生产者的 wait(empty) 和 wait(mutex) 能否互换？</b>不能，可能导致死锁：没有空缓冲时，生产者先 wait(mutex) 拿到缓冲区的控制权，再在 wait(empty) 上阻塞，消费者进不了临界区，也就无法释放空缓冲。</p>`],
      ['进程通信', `<p><b>低级通信</b>：信号量（P、V 操作），只能传递少量信息。<b>高级通信</b>：</p>
<ul><li><mark>共享存储器系统</mark>：基于共享数据结构 / 共享存储区。</li><li><mark>管道通信系统</mark>：pipe 文件，以<b>字符流</b>读写；要求互斥、同步、确定对方存在。</li>
<li><mark>消息传递系统</mark>：直接通信（send/receive 指明对方）和<b>间接通信</b>（通过<mark>信箱</mark>这一中间实体；信箱分<b>私用、公用、共享</b>三类）。</li><li>客户机—服务器系统：套接字、远程过程调用。</li></ul>`],
      ['管程', `<p>信号量的 P、V 分散在各个进程里，写错一处就可能死锁。<mark>管程</mark>把共享变量和对它的一组操作<b>封装</b>在一起：进程只能通过调用管程里的过程来访问共享数据，而且<b>每次只允许一个进程进入管程</b>，互斥由管程自动保证。</p>
<p>管程由四部分组成：<b>管程的名称、局部于管程的共享数据结构说明、对该数据结构进行操作的一组过程、对局部共享数据设置初始值的语句</b>。</p>
<p>同步靠<mark>条件变量</mark>：<code>x.wait</code> 让调用进程阻塞并挂到 x 的队列上，同时<b>释放管程</b>；<code>x.signal</code> 唤醒 x 队列上的一个进程，队列为空时什么也不做。条件变量<b>没有值</b>，不能计数，这一点与信号量不同（信号量的 V 会让值加 1，即使没有进程在等）。</p>`],
    ],
  },
  {
    id: 'sched', name: '调度与死锁', one: '三级调度、评价指标、六种调度算法、死锁四条件、银行家', tag: '调度大题第 1 题 · 选择 · 填空',
    sec: [
      ['调度的层次与目标', `<p>高级调度 = <b>作业调度</b>；中级调度 = 内存调度（对换）；低级调度 = <b>进程调度</b>（频率最高）。</p>
<div class="tw"><table class="t"><thead><tr><th>三级调度</th><th>主要任务</th></tr></thead><tbody>
<tr><td>作业调度</td><td>从一批后备作业中选择一个或几个作业，给它们分配资源，建立进程，挂入就绪队列；执行完后回收资源</td></tr>
<tr><td>进程调度</td><td>从就绪进程队列中根据某个策略选取一个进程，使之占用 CPU</td></tr>
<tr><td>交换调度</td><td>按照给定的原则和策略，将外存交换区中的进程调入内存，把内存中的非执行进程交换到外存交换区中</td></tr></tbody></table></div>
<p>共同目标：资源利用率、<mark>公平性</mark>（诸进程获得合理 CPU 时间，不发生饥饿）、平衡性、策略强制执行。批处理：平均周转时间短、<mark>吞吐量</mark>高（单位时间完成的作业数）、处理机利用率高。分时：响应时间快、均衡性。实时：截止时间保证、可预测性。</p>
<div class="formula">周转时间 T = 完成时间 − 到达时间　　带权周转时间 W = T / 服务时间<br>等待时间 = 周转时间 − 服务时间　　响应比 R = (等待时间 + 要求服务时间) / 要求服务时间</div>`],
      ['引起调度的时机', `<p>进程<b>执行完毕</b>、因 I/O 或等待事件<b>阻塞</b>、<b>时间片用完</b>、执行了某种原语（如 P 操作阻塞）；抢占方式下，<b>中断处理结束</b>时有更高优先级进程就绪也会调度。2025 年选择题 8：四种全选。</p>
<p>进程调度有两种方式：</p>
<ul><li><mark>非抢占方式</mark>：一旦把处理机分给某进程，就让它一直运行到完成或阻塞，不允许别的进程抢占。实现简单、开销小，但不适合要求快速响应的分时、实时系统。</li>
<li><mark>抢占方式</mark>：允许调度程序按某种原则暂停正在执行的进程，把处理机重新分给别的进程。抢占的原则有：<b>优先权原则</b>（优先级高的可以抢）、<b>短进程优先原则</b>（新到的短进程可以抢长进程）、<b>时间片原则</b>（时间片用完就让出）。</li></ul>`],
      ['调度算法对比', `<div class="tw"><table class="t"><thead><tr><th>算法</th><th>规则</th><th>特点</th></tr></thead><tbody>
<tr><td>FCFS</td><td>按到达先后</td><td>有利于长作业、CPU 繁忙型；对短作业不利</td></tr>
<tr><td>SJF</td><td>选估计运行时间最短的</td><td>平均周转时间最短；长作业可能<b>饥饿</b>；需预知运行时间</td></tr>
<tr><td>优先级</td><td>选优先级最高的（注意题目说“数大”还是“数小”优先）</td><td>优先权类型：<mark>静态、动态</mark>；方式：抢占、非抢占</td></tr>
<tr><td>HRRN</td><td>选响应比最高的</td><td>兼顾等待时间和运行时间，不会饥饿</td></tr>
<tr><td>RR</td><td>就绪队列 FCFS，每次运行一个时间片</td><td>分时系统；时间片<b>略大于一次典型交互时间</b>，要恰到好处</td></tr>
<tr><td>多级反馈队列</td><td>多个队列，<b>第一队列优先级最高、时间片最小</b></td><td>不需预知运行时间，兼顾各类作业</td></tr></tbody></table></div>
<p>实时调度：按调度时间分<mark>静态、动态</mark>；非抢占式<b>轮转</b>、非抢占式<b>优先</b>调度；抢占式分基于<b>时钟中断</b>的抢占式优先权和<b>立即抢占</b>的优先权调度。另有最早截止时间优先 EDF、最低松弛度优先 LLF。</p>`],
      ['死锁', `<p>死锁：一组进程中的每个进程都在等待仅由该组中其他进程才能引发的事件。</p>
<p>原因：<b>竞争资源</b>（竞争<mark>不可抢占</mark>资源、竞争<mark>可消耗</mark>（临时性）资源）和<b>进程推进顺序非法</b>。两个进程争夺同一资源<b>不一定</b>死锁。</p>
<p>四个必要条件：<mark>互斥、请求和保持、不可抢占、循环等待（环路等待）</mark>。</p>
<div class="tw"><table class="t"><thead><tr><th>方法</th><th>做法</th></tr></thead><tbody>
<tr><td>预防</td><td>破坏条件：一次性申请全部资源（破坏请求和保持）；得不到就释放已有（破坏不可抢占）；资源<b>有序分配</b>（破坏循环等待）。互斥条件不能破坏。</td></tr>
<tr><td>避免</td><td>分配前判断是否进入不安全状态：<mark>银行家算法</mark>，确保系统处于<b>安全状态</b>才分配。</td></tr>
<tr><td>检测</td><td>资源分配图化简；死锁定理：不可完全简化 ⇔ 死锁。</td></tr>
<tr><td>解除</td><td><mark>抢占（剥夺）资源</mark>、<mark>终止（撤消）进程</mark>。</td></tr></tbody></table></div>
<div class="formula">n 个进程，每个最多需要 k 个同类资源，保证不死锁的最少资源数 = n(k − 1) + 1<br>例：7 个进程各需 11 个 → 7 × 10 + 1 = 71</div>
<p class="tip">安全状态一定不会死锁；不安全状态<b>可能</b>死锁，不一定死锁。</p>`],
    ],
  },
  {
    id: 'mem', name: '存储器管理', one: '装入与链接、连续分配、分页分段、地址变换', tag: '地址变换 · 选择 · 填空',
    sec: [
      ['程序的装入和链接', `<p>用户程序要运行：<b>编译</b>（源程序 → 若干个<mark>目标模块</mark>）→ <b>链接</b>（目标模块 + 库函数 → 一个完整的<mark>装入模块</mark>）→ <b>装入</b>（装入模块装入<b>内存</b>）。</p>
<div class="tw"><table class="t"><thead><tr><th>装入方式</th><th>地址变换时机</th></tr></thead><tbody><tr><td>绝对装入</td><td>编译时就产生绝对地址</td></tr><tr><td>可重定位装入</td><td>装入时一次完成（<b>静态重定位</b>）</td></tr><tr><td>动态运行时装入</td><td>程序执行时（<b>动态重定位</b>，靠重定位寄存器）</td></tr></tbody></table></div>
<p>链接方式：<mark>静态链接、装入时动态链接、运行时动态链接</mark>。（没有“直接装入”“直接链接”。）</p>`],
      ['连续分配', `<ul><li><b>单一连续分配</b>：内存分为<mark>系统区</mark>和用户区。</li><li><b>固定分区</b>：分区大小<mark>相等</mark>或大小不等；有内部碎片。</li>
<li><b>动态分区</b>：基于顺序搜索的算法——<mark>首次适应</mark>（地址递增）、<mark>循环首次适应</mark>、<mark>最佳适应</mark>（容量递增）、<mark>最坏适应</mark>（容量递减）；基于索引搜索——快速适应、伙伴系统、哈希算法。有外部碎片。</li>
<li><b>可重定位分区</b>：通过<mark>紧凑（拼接）</mark>把碎片拼成大分区，需动态重定位。碎片总量够但不连续时，<b>拼接后</b>才能分配。</li></ul>`],
      ['分页存储管理', `<p>把逻辑地址空间分成<b>页</b>，内存分成同样大小的<b>物理块（页框）</b>。页表实现<b>页号 → 块号</b>映射。页大小由系统决定，地址<b>一维</b>。碎片最小（只有页内碎片），内存利用率高。</p>
<div class="formula">页号 P = ⌊A / L⌋　　页内地址 W = A mod L　　物理地址 = 块号 × L + W<br>页面大小 2<sup>k</sup> 时：低 k 位是页内地址；4KB → 低 12 位 → 十六进制低 3 位</div>
<p><mark>页表寄存器 PTR</mark> 存页表始址和页表长度；页号 ≥ 页表长度时产生<b>越界中断</b>。无快表时存取一次数据要访存<b>两次</b>；<mark>快表 TLB</mark> 是高速缓冲（联想寄存器），命中时只访存一次。</p>
<p class="tip">页长 = 内存容量 / 块数：2MB / 256 = 8KB。页面 1KB、逻辑地址 2170 → 页号 2、页内 122。</p>`],
      ['分段与段页式', `<p>分段是按程序的<b>逻辑</b>划分的（主程序段、子程序段、数据段、栈段……），每段从 0 开始编址，长度由用户决定。地址是<b>二维</b>的：段号 S + 段内地址 W。引入分段是为了满足用户的需要：<b>方便编程、信息共享、信息保护、动态增长、动态链接</b>。</p>
<p>段表每项记录<b>段长</b>和<b>基址</b>。地址变换：段号与段表长度比较（≥ 则越界中断）→ 查段表得该段的段长和基址 → 段内地址与段长比较（≥ 则越界中断）→ 物理地址 = 基址 + 段内地址。比分页<b>多一次越界检查</b>。</p>
<div class="tw"><table class="t"><thead><tr><th></th><th>分页</th><th>分段</th></tr></thead><tbody>
<tr><td>划分依据</td><td>物理单位，为提高内存利用率</td><td>逻辑单位，为满足用户需要</td></tr>
<tr><td>大小</td><td>固定，由系统决定</td><td>不固定，由用户程序决定</td></tr>
<tr><td>地址空间</td><td><b>一维</b></td><td><b>二维</b></td></tr>
<tr><td>碎片</td><td>只有页内碎片</td><td>有外部碎片</td></tr>
<tr><td>共享与保护</td><td>不方便</td><td>方便</td></tr></tbody></table></div>
<p><mark>段页式</mark>：先把程序分段，再把每段分页。地址结构为段号 + 段内页号 + 页内地址；每个进程一张段表，每段一张页表。无快表时取一次数据要访存<b>三次</b>（段表 → 页表 → 数据）。</p>`],
    ],
  },
  {
    id: 'vm', name: '虚拟存储器', one: '局部性、特征、请求页表、缺页中断、置换算法、抖动', tag: '快表 + 缺页大题第 3 题 · 选择 · 填空',
    sec: [
      ['基本概念', `<p>理论基础：<mark>局部性原理</mark>（时间局部性、空间局部性）。虚拟存储器是具有请求调入和置换功能、能从逻辑上扩充内存容量的存储器系统。</p>
<p>特征：<mark>多次性、对换性、虚拟性</mark>（以离散分配为基础）。“一次性”“驻留性”是传统存储管理的特征。</p>
<p>实现方法：<mark>请求分页系统、请求分段系统</mark>（及请求段页式）。容量受<b>地址结构</b>和<b>内外存容量之和</b>共同限制。</p>`],
      ['请求分页', `<p>请求页表项：页号、物理块号、<mark>状态位 P</mark>（是否在内存）、<mark>访问字段 A</mark>、<mark>修改位 M</mark>、<mark>外存地址</mark>。</p>
<p>缺页中断的特点：在<b>指令执行期间</b>产生和处理；一条指令执行期间可能产生<b>多次</b>缺页中断。</p>
<p>缺页中断处理过程：保留 CPU 现场 → 从外存找到缺页 → 内存满时按置换算法选一页淘汰（若该页被修改过，<b>修改位 M = 1</b>，要先写回外存）→ 把缺页调入内存，修改页表 → 重新执行被中断的那条指令。</p>
<p>分配与置换策略：<mark>固定分配局部置换、可变分配全局置换、可变分配局部置换</mark>（没有“固定分配全局置换”）。固定分配给每个进程固定数目的物理块；可变分配可按需增减。局部置换只能从本进程的页里选淘汰页，全局置换可以从整个系统选。</p>
<div class="formula">有效访问时间（有快表）：命中 = λ + t；未命中、不缺页 = λ + 2t；缺页 = λ + t + ε + t<br>λ：查快表时间　t：访存时间　ε：缺页中断处理时间</div>`],
      ['页面置换算法', `<div class="tw"><table class="t"><thead><tr><th>算法</th><th>淘汰谁</th><th>要点</th></tr></thead><tbody>
<tr><td>OPT</td><td>以后永不使用或最长时间不用的</td><td>缺页率最低，无法实现，作评价标准</td></tr>
<tr><td>FIFO</td><td>最早调入的</td><td>可能出现 <mark>Belady 异常</mark></td></tr>
<tr><td>LRU</td><td>最近最久未使用的（看<b>过去</b>）</td><td>需寄存器或栈支持</td></tr>
<tr><td>Clock</td><td>访问位 A = 0 的</td><td>循环扫描，A=1 则清 0 跳过</td></tr>
<tr><td>改进型 Clock</td><td>优先淘汰 A=0、M=0</td><td>增加考虑<mark>修改位</mark>，减少写回磁盘</td></tr></tbody></table></div>
<p>页面在内外存之间频繁调入调出叫<mark>抖动</mark>（颠簸），原因是分给进程的物理块太少；可用工作集模型预防。</p>`],
      ['请求分段与环保护', `<p>环保护机构：<b>低编号的环优先权高</b>，OS 核心在 0 环；高编号环优先权<b>低</b>。一个程序可访问驻留在相同环或较低特权环中的数据，可调用驻留在相同环或较高特权环中的服务。</p>`],
    ],
  },
  {
    id: 'io', name: '输入输出系统', one: '设备控制器、四种 I/O 控制方式、DMA、通道、缓冲、SPOOLing、磁盘调度', tag: '磁盘调度大题第 2 题 · 选择 · 填空 · 判断',
    sec: [
      ['设备与控制器', `<p>按使用特性：<b>存储设备</b>（磁盘、光盘、磁带）和 <b>I/O 设备</b>（键盘、鼠标、显示器、打印机）。按共享属性：独占、共享、虚拟设备。</p>
<p><mark>设备控制器</mark>由三部分组成：<b>设备控制器与处理机的接口、设备控制器与设备的接口、I/O 逻辑</b>。</p>`],
      ['四种 I/O 控制方式', `<div class="tw"><table class="t"><thead><tr><th>方式</th><th>传送单位</th><th>CPU 干预</th></tr></thead><tbody>
<tr><td>使用轮询的可编程 I/O</td><td>字（节）</td><td>CPU 不断测试忙/闲，全程占用</td></tr>
<tr><td>使用中断的可编程 I/O</td><td>字（节）</td><td>每传一个字中断一次</td></tr>
<tr><td><mark>直接存储器访问 DMA</mark></td><td>数据块</td><td>仅在一个数据块开始和结束时</td></tr>
<tr><td><mark>I/O 通道</mark></td><td>一组数据块</td><td>仅在一组数据块开始和结束时</td></tr></tbody></table></div>
<p>DMA 控制器的寄存器：<b>命令/状态寄存器 CR、内存地址寄存器 MAR、数据寄存器 DR、数据计数器 DC</b>（没有段寄存器）。</p>
<p>通道是特殊的处理机，有自己的指令（通道程序），与 CPU 共享内存。类型：字节多路通道、数组选择通道、<b>数组多路通道</b>。设备分配用到 DCT、COCT、CHCT、SDT；通道控制表 CHCT 中的<mark>通道状态</mark>记录忙与不忙。</p>`],
      ['缓冲与 SPOOLing', `<p>引入缓冲：缓和 CPU 与 I/O 速度不匹配、减少中断频率、解决数据粒度不匹配、提高并行性。单缓冲、双缓冲、循环缓冲、<mark>缓冲池</mark>。</p>
<p>缓冲池有空缓冲队列、输入队列、输出队列，四种工作缓冲区：<mark>收容输入、提取输入、收容输出、提取输出</mark>。</p>
<p><mark>SPOOLing</mark> 是 Simultaneous Peripheral Operation On-Line（外部设备联机并行操作）的缩写，通常称为<b>假脱机技术</b>。它在<b>通道技术和多道程序设计</b>的基础上产生，利用<b>磁盘</b>作后援存储器，实现外围设备同时联机操作；把独占设备改造为共享设备，实现<b>虚拟设备</b>功能。组成：输入井和输出井、输入缓冲区和输出缓冲区、输入进程和输出进程、井管理程序。</p>
<p><b>设备独立性</b>：应用程序用逻辑设备名，系统通过逻辑设备表 LUT 映射到物理设备。</p>`],
      ['磁盘调度', `<p>磁盘调度：对于多个磁盘访问请求，OS 根据不同策略完成不同顺序的访问操作，目的是<b>减少磁头移动距离</b>，提高整体访问性能。</p>
<div class="formula">访问时间 Ta = 寻道时间 Ts + 旋转延迟时间 Tr + 传输时间 Tt（寻道最长）</div>
<ul><li><b>FCFS</b>：按请求先后，公平但寻道长。</li><li><b>SSTF</b>：选离磁头最近的，可能<b>饥饿</b>，不保证平均寻道最短。</li>
<li><b>SCAN（电梯）</b>：沿当前方向依次服务，到该方向最后一个请求后掉头。</li><li><b>CSCAN</b>：只沿一个方向服务，到头后返回另一端最远的请求再同向扫描。</li>
<li>NStepSCAN、FSCAN：防止磁臂粘着。</li></ul>
<p class="tip">先看题目给的“上一次在哪”判断方向：上一次 800、现在 200 → 正向减小方向移动。</p>`],
    ],
  },
  {
    id: 'file', name: '文件管理', one: '文件分类、逻辑结构、基本操作、FCB 与目录', tag: '选择 · 填空',
    sec: [
      ['文件的分类', `<div class="tw"><table class="t"><thead><tr><th>分类依据</th><th>类别</th></tr></thead><tbody>
<tr><td><b>用途</b></td><td><mark>系统文件、用户文件、库文件</mark></td></tr>
<tr><td>数据形式</td><td>源文件、目标文件、可执行文件</td></tr>
<tr><td>存取控制属性</td><td>只执行、只读、读写文件</td></tr>
<tr><td>组织形式和处理方式</td><td>普通文件、目录文件、特殊文件</td></tr></tbody></table></div>`],
      ['逻辑结构', `<p>文件的逻辑结构分两类：<b>有结构文件</b>（记录式文件，由若干条记录组成，如数据库）和<b>无结构文件</b>（流式文件，由字节流组成，如源程序、可执行文件）。</p>
<div class="tw"><table class="t"><thead><tr><th>有结构文件的组织</th><th>做法</th><th>特点</th></tr></thead><tbody>
<tr><td>顺序文件</td><td>记录按某种顺序依次排列</td><td>批量存取效率最高；查找、增删单条记录困难</td></tr>
<tr><td>索引文件</td><td>为变长记录建一张索引表，每条记录一个表项</td><td>可直接存取；索引表本身占空间</td></tr>
<tr><td>索引顺序文件</td><td>记录分组，每组第一条记录在索引表里占一项</td><td>兼顾顺序文件和索引文件的优点</td></tr>
<tr><td>直接文件</td><td>由记录的键值直接决定物理地址</td><td>不用查找，存取快</td></tr>
<tr><td><mark>哈希文件</mark></td><td>用散列（Hash）函数把键值转换为记录地址</td><td>是一种<b>特殊的直接文件</b></td></tr></tbody></table></div>`],
      ['基本操作', `<p>最基本的文件操作：<mark>创建文件、删除文件、读文件、写文件、截断文件、设置文件的读/写位置</mark>。</p>
<ul><li><b>创建</b>：为新文件分配外存空间，在目录中建立一个目录项（FCB）。</li>
<li><b>删除</b>：在目录中找到该文件的目录项，使之成为空项，回收它占用的存储空间。</li>
<li><b>读 / 写</b>：给出文件名和内存地址，查目录找到文件在外存的位置，再读出或写入，并移动读/写指针。</li>
<li><b>截断</b>：文件内容不要了但文件属性还要，就把文件长度置为 0，释放其空间，而不是删掉再重建。</li>
<li><b>设置读/写位置</b>：改变读/写指针，使文件可以从任意位置开始存取，而不必每次从头开始。</li></ul>
<p><b>打开</b>：把文件的属性从外存复制到内存的打开文件表，返回一个索引号，以后对它操作就不必每次都检索目录；<b>关闭</b>：撤销打开文件表中的相应表项。</p>`],
      ['FCB 与目录', `<p>FCB（文件控制块）的有序集合称为<mark>文件目录</mark>，一个 FCB 就是一个目录项；目录的主要作用是<b>按名存取</b>。把 FCB 中除文件名外的信息放进<b>索引节点</b>，目录项只存文件名和索引节点号，就能大大缩短查找时间。</p>
<div class="formula">盘块 1KB、目录项 16B → 每块 1024 / 16 = 64 个目录项；640 个 FCB 只占 640 / 64 = 10 块</div>
<ul><li><mark>单级目录</mark>：整个系统只建立<b>一张目录表</b>，每个文件占一个目录项；查找慢、<b>不允许重名</b>、不便共享。</li>
<li>两级目录：主文件目录 MFD + 用户文件目录 UFD，解决重名。</li><li>树形目录：现代 OS 普遍采用；无环图目录便于共享（硬链接、符号链接）。</li></ul>`],
    ],
  },
  {
    id: 'disk', name: '磁盘存储器管理', one: '外存分配、空闲空间管理、位示图、成组链接', tag: '成组链接大题第 4 题 · 选择',
    sec: [
      ['外存分配方式', `<div class="tw"><table class="t"><thead><tr><th>方式</th><th>优点</th><th>缺点</th></tr></thead><tbody>
<tr><td>连续分配</td><td>顺序访问容易、速度快</td><td>要连续空间，有外部碎片，不便增长</td></tr>
<tr><td>隐式链接</td><td>无外部碎片</td><td>只适合顺序访问，可靠性差</td></tr>
<tr><td>显式链接（FAT）</td><td>FAT 在内存，查找快</td><td>FAT 占内存</td></tr>
<tr><td>索引分配</td><td>支持直接访问，无外部碎片</td><td>索引块开销；UNIX 用混合索引（直接、一次、二次、三次间址）</td></tr></tbody></table></div>`],
      ['空闲空间管理', `<p>空闲表法、空闲链表法、<mark>位示图法</mark>、<mark>成组链接法</mark>（UNIX）。</p>
<div class="formula">位示图（行、列、块号都从 1 开始，每行 n 位）：b = n(i − 1) + j<br>反过来：i = (b − 1) DIV n + 1，j = (b − 1) MOD n + 1</div>
<p class="tip">每行 32 位，第 1 行第 4 列 → 32 × 0 + 4 = 4。</p>`],
      ['成组链接法', `<p>空闲盘块分成若干组（每组 100 块）。内存中有<b>空闲盘块号栈</b>：<code>s-free</code> 记栈中盘块数，<code>free[0..99]</code> 存盘块号。每组的<b>第一个盘块</b>（栈底 free[0] 指向的块）中记录<b>下一组</b>的盘块数和各盘块号，最后一组的末尾记 0 表示结束。</p>
<ul><li><b>分配</b>：s-free &gt; 1 时取栈顶 free[s-free−1]，s-free 减 1；s-free = 1 时，栈底块记录着下一组，先把它的内容读入栈，再把它分配出去。</li>
<li><b>回收</b>：栈未满时记入 free[s-free]，s-free 加 1；栈已满（100）时，把整个栈（s-free 和 free[]）写入新回收的块，再令 s-free = 1、free[0] = 该块。</li></ul>
<p>大题要求<b>画图</b>：画出栈（s-free、free[0]…free[99]）、栈顶几个空闲块，以及栈底指向的组块内容。下面“成组链接”专题里每一步都有图。</p>`],
    ],
  },
  {
    id: 'lab', name: '实验', one: 'Linux 0.11 内核实验：环境与调试、启动、进程创建、地址映射、proc 文件系统、openEuler', tag: '选择 2 · 填空 2 · 判断 2',
    sec: [
      ['今年怎么考', `<p>实验在客观题里占的比例比往年大得多：<mark>选择 2 道、填空 2 空、判断 2 道</mark>，其中约 2 道考<b>操作</b>（菜单、快捷键、命令）。内容全部和 <b>Linux 0.11 内核实验</b>有关。</p>
<p>本学期做过的实验（平台上已提交的）：</p>
<div class="tw"><table class="t"><thead><tr><th>课上</th><th>教程</th><th>内容</th></tr></thead><tbody>
<tr><td>第一讲</td><td>实验一</td><td>实验环境的使用：VSCode、生成和调试内核、应用程序项目、Linux 命令、vi</td></tr>
<tr><td>第二讲</td><td>实验二</td><td>操作系统的启动：BIOS → bootsect → setup → head.s → start</td></tr>
<tr><td>第三讲</td><td>实验五</td><td>进程的创建：fork、getpid、wait、task 数组、current</td></tr>
<tr><td>第四讲</td><td>实验八</td><td>地址映射与内存共享：物理页、段选择符、段描述符、二级页表</td></tr>
<tr><td>第五讲</td><td>实验十一</td><td>proc 文件系统的实现：psinfo 节点</td></tr>
<tr><td>第六讲</td><td>—</td><td>openEuler：安装、建目录、写 txt 文件</td></tr></tbody></table></div>
<p class="tip">测试题爱考“描述错的那一项”：把 Linux 0.11 换成 Windows、把 NASM 换成 MASM、把 F5 换成 Ctrl+F5、把“顶部中间”换成别的位置。读题时逐字对照下面的原话。</p>`],
      ['实验环境与平台', `<ul><li>实验用的操作系统是 <mark>Linux 0.11</mark>：Linus Torvalds 1991 年开始编写；基于 <b>Intel X86</b> 硬件平台；开放全部源代码，有中英文注释；架构简单但覆盖了重要的操作系统概念。主要用 <b>C 语言</b>，引导和加载部分有少量汇编。</li>
<li>编程环境是为 Linux 0.11 定制的 <mark>VSCode</mark>（Visual Studio Code）：解压到 <b>64 位 Windows 7 / Windows 10</b> 的本地目录即可用（路径不要有中文和空格），无需安装；另需单独安装 <b>Python（3.8 及以上）</b>和 <b>Git（2.18 及以上）</b>。里面集成了 <b>Make、GCC、NASM、GDB、Bochs</b>。<br><small>原版 VSCode 能在 Windows、Linux、macOS 上运行；但实验用的定制版只在 Windows 上用。</small></li>
<li><mark>Bochs</mark> 是用 C++ 写的开源 IA-32（x86）PC <b>模拟器</b>，完全用软件模拟 CPU、I/O 设备和 BIOS，准确地说是<b>仿真器</b>（Emulator）而不是虚拟机；能从 CPU 加电后的第一条指令开始调试，所以能调试 BIOS 和引导程序。</li>
<li>实验平台网址：<mark>https://www.bj-jc.com.cn</mark>。在平台“课程 → 任务”里<b>领取任务</b>，得到个人项目；复制项目 URL 后克隆到本地。</li>
<li>用 VSCode 打开内核项目后，会在<mark>顶部中间</mark>弹出登录平台的提示框，登录后才能用为 Linux 0.11 定制的功能。</li></ul>`],
      ['VSCode 常用操作', `<div class="tw"><table class="t"><thead><tr><th>要做的事</th><th>怎么操作</th></tr></thead><tbody>
<tr><td>克隆项目</td><td>View → <b>Command Palette...</b>（命令面板在顶部中间）→ 输入 Git → <b>Git: Clone</b> → 粘贴 URL → 自动打开“选择文件夹”窗口 → 选文件夹 → 输入用户名、密码 → 右下角提示完成，点 open</td></tr>
<tr><td>看项目文件</td><td>左侧“<b>文件资源管理器</b>”窗口；右键 → Reveal in File Explorer 用 Windows 资源管理器打开</td></tr>
<tr><td>生成项目</td><td>Terminal → <b>Run Build Task...</b> → 选“<b>生成项目</b>”；成功提示 <code>Build Linux 0.11 success!</code>（应用程序项目是 <code>Build Linux 0.11 app success!</code>）</td></tr>
<tr><td>定位编译错误</td><td>TERMINAL 窗口按住 <kbd>Ctrl</kbd> 点错误行的文件路径；或在 PROBLEMS 窗口选错误</td></tr>
<tr><td>不调试运行</td><td>Run Build Task → “<b>Bochs 运行（不调试）</b>”（练命令时用，速度最快）</td></tr>
<tr><td>调试引导程序</td><td>Run Build Task → “<b>Bochs 命令调试</b>”：弹出 Display 和 Console 两个窗口</td></tr>
<tr><td>看软盘 B 的文件</td><td>Run Build Task → “打开 floppyb.img”（Floppy Editor）</td></tr>
<tr><td>提交作业</td><td>Run Build Task → “<b>提交作业</b>”，自动 commit 和 push；也可在“Git 源代码版本控制”（View → SCM）窗口提交</td></tr>
<tr><td>可视化视图</td><td>命令面板输入 <b>Lab: New Visualizer View</b>，右侧弹出视图，顶部输入 <code>#task</code>、<code>#sched</code>、<code>#pm</code>、<code>#gdt</code>、<code>#vm2</code></td></tr>
<tr><td>代码导航</td><td>右键 Go to Definition（定义）/ Go to Declaration（声明）/ Go to References（所有引用）</td></tr></tbody></table></div>`],
      ['调试快捷键', `<div class="keys-grid">
<div><kbd>F5</kbd><span>启动调试（Run → Start Debugging）；中断后按它继续运行（Continue）</span></div>
<div><kbd>F10</kbd><span>Step Over，<b>逐过程</b>：执行当前行，不进入函数</span></div>
<div><kbd>F11</kbd><span>Step Into，<b>逐语句</b>：进入被调用的函数</span></div>
<div><kbd>Shift</kbd>+<kbd>F11</kbd><span>Step Out：跳出当前函数，回到上级函数</span></div>
<div><kbd>Shift</kbd>+<kbd>F5</kbd><span>停止调试（还要手动关闭 Bochs 的 Console 窗口，先后不限）</span></div>
</div>
<ul><li>添加断点：在代码行<b>行号左侧点鼠标左键</b>。启动调试后，Bochs 开始运行<b>软盘镜像 A</b> 中的 Linux 0.11；在断点行左侧出现<mark>黄色箭头</mark>，表示下一条要执行的就是这行。</li>
<li>在 CALL STACK 中双击上层函数，编辑器出现<b>绿色箭头</b>指向调用处；此时 WATCH 里下层函数的局部变量无法计算。</li>
<li>看变量：鼠标悬停；或选中变量名右键 <b>Add to Watch</b>，在 WATCH 中随时查看。</li>
<li>条件断点：右键断点 → <b>Edit Breakpoint</b>，输入布尔表达式；表达式有语法错误时断点变成空心圆环。</li>
<li>应用程序（aout 格式）<b>不能</b>按 F5 调试，不能加断点，只能运行看结果。</li></ul>`],
      ['生成出来的文件', `<ul><li><code>boot/bootsect.asm</code> → <b>bootsect.bin</b>（软盘引导扇区程序，512 字节）</li>
<li><code>boot/setup.asm</code> → <b>setup.bin</b>（加载程序）</li>
<li><code>boot/head.s</code> 和其它源文件 → <b>linux011.bin</b>（内核）</li></ul>
<p>bootsect.bin、setup.bin 在 <b>boot 文件夹</b>，linux011.bin 在<b>根目录</b>。三个文件写入 1.44MB 的软盘镜像 <mark>floppya.img</mark>，启动时装入 Bochs 的软盘驱动器 A，从 A 引导。</p>
<p>应用程序项目：<code>linuxapp.c</code> 生成 <b>linuxapp.exe</b>（<b>aout 格式</b>，不能在 Windows 里运行），自动写入 <b>floppyb.img</b>。在 Linux 0.11 中用 <code>mcopy b:linuxapp.exe linuxapp</code> 拷到硬盘，<code>chmod +x linuxapp</code> 加执行权限后运行。</p>
<p>原版 Linux 0.11 的改进：内核改用 Windows 的 <b>PE 格式</b>（能被新版 GDB 调试）；引导和加载程序改用 <b>NASM</b> 汇编（原版是 AT&amp;T 汇编）；GCC 1.40 移植到 Windows；修复了 chmod、mkdir、rm 等命令和 strcmp、strcpy 的 Bug。</p>`],
      ['Bochs 调试命令', `<div class="tw"><table class="t"><thead><tr><th>命令</th><th>作用</th></tr></thead><tbody>
<tr><td><code>c</code></td><td>继续执行，遇到下一个断点中断</td></tr>
<tr><td><code>s</code> / <code>n</code></td><td>逐指令（会进入子程序） / 逐过程</td></tr>
<tr><td><code>q</code></td><td>结束调试</td></tr>
<tr><td><code>vb seg:off</code></td><td>在<b>逻辑地址</b>（段:偏移）处加断点，例如 <code>vb 0x0000:0x7c00</code></td></tr>
<tr><td><code>pb addr</code></td><td>在<b>物理地址</b>处加断点</td></tr>
<tr><td><code>d n</code> / <code>info break</code></td><td>删除第 n 个断点 / 列出所有断点</td></tr>
<tr><td><code>r</code> / <code>sreg</code> / <code>creg</code></td><td>通用寄存器 / 段寄存器 / 控制寄存器（CR3 = 页目录物理地址）</td></tr>
<tr><td><code>x /nuf seg:off</code></td><td>显示逻辑地址处的内存</td></tr>
<tr><td><code>xp /nuf addr</code></td><td>显示<b>物理地址</b>处的内存，如 <code>xp /1024b 0x0000</code></td></tr>
<tr><td><code>calc ds:0x3004</code></td><td>把逻辑地址换算成线性地址</td></tr>
<tr><td><code>u /n</code></td><td>反汇编当前位置开始的 n 条指令</td></tr>
<tr><td><code>setpmem addr 4 0</code></td><td>修改物理内存（实验八用它把变量 i 改成 0）</td></tr></tbody></table></div>
<p class="tip">常考：调试启动过程的常用命令是 <b>vb</b>。<code>xp</code> 是看内存的，不是看寄存器的；printf、chmod、ls 都不是 Bochs 命令。</p>`],
      ['Linux 命令与 vi', `<div class="tw"><table class="t"><thead><tr><th>命令</th><th>作用</th></tr></thead><tbody>
<tr><td><code>ls</code></td><td>显示目录；<code>ls -l</code> 长格式（权限、链接数、属主、大小、时间）</td></tr>
<tr><td><code>cp</code> / <code>mv</code> / <code>rm</code></td><td>复制 / <b>移动</b> / 删除（<code>-r</code> 删目录）</td></tr>
<tr><td><code>mkdir</code> / <code>rmdir</code></td><td>创建 / 删除目录</td></tr>
<tr><td><code>pwd</code> / <code>cd</code></td><td>显示 / 改变工作目录</td></tr>
<tr><td><code>cat</code></td><td>显示文本文件内容</td></tr>
<tr><td><code>chmod +x app</code></td><td>给 app 加<b>可执行</b>权限（u 属主、g 同组、o 其他、a 所有）</td></tr>
<tr><td><code>sync</code></td><td>把主存缓冲区的数据<b>写入磁盘</b>；修改磁盘数据后必须执行，否则关虚拟机会丢</td></tr>
<tr><td><code>gcc main.c -o app</code></td><td>编译生成可执行文件 app（GCC 1.40，只支持 <code>/* */</code> 注释，局部变量要在函数开头定义）</td></tr>
<tr><td><code>make</code> / <code>make clean</code></td><td>按 makefile 构建 / 清理；命令行必须用 <b>Tab</b> 缩进，否则报 missing separator</td></tr>
<tr><td><code>mcopy</code></td><td>在软盘 B 和硬盘之间拷文件</td></tr>
<tr><td><code>df</code> / <code>du</code> / <code>echo</code></td><td>文件空间使用 / 文件占用空间 / 显示字符串</td></tr>
<tr><td><code>clear</code></td><td>Linux 0.11 没实现，用 <kbd>Ctrl</kbd>+<kbd>L</kbd> 清屏</td></tr></tbody></table></div>
<p><mark>vi</mark> 是 Linux 最基本的文本编辑器（vim 是增强版，要另装）。<b>3 种模式</b>：命令模式、插入模式、末行模式。进 vi 先是命令模式；按 <code>i</code>（或 a、o）进插入模式，<kbd>Esc</kbd> 回命令模式；按 <code>:</code> <code>/</code> <code>?</code> 进末行模式。<code>:wq</code> 保存退出，<code>:w</code> 只保存，<code>:q!</code> 不保存退出；<code>dd</code> 删一行，<code>x</code> 删一个字符。</p>
<p>命令行里按 <kbd>Tab</kbd> 自动补全，上下箭头翻历史命令。</p>`],
      ['实验二：操作系统的启动', `<p>实验目的：跟踪调试 <b>Linux 0.11</b> 在 PC 机上从 CPU 加电到完成初始化的过程；查看启动后的状态和行为。（不是 Windows。）</p>
<ol><li><b>BIOS</b>：CPU 加电后执行 BIOS 第一条指令（逻辑地址 <code>f000:fff0</code>，指令 <code>jmpf 0xf000:e05b</code>），自检和初始化，把<b>中断向量表</b>放到内存地址 <mark>0x0000</mark> 开始处，再把软盘 A 的引导扇区（512 字节）加载到 <mark>0x7C00</mark> 并执行。</li>
<li><b>bootsect</b>（<b>NASM</b> 汇编，生成 bootsect.bin，写入软盘 0 号扇区）：先把自己复制到 <mark>0x90000</mark>；把 setup（1 号扇区起的 4 个扇区）加载到 <b>0x90200</b>；显示 “Loading system…”；把内核 linux011.bin 加载到 <b>0x10000</b>；跳到 setup。</li>
<li><b>setup</b>（NASM）：用 BIOS 中断读机器参数放到 0x90000 起；把内核从 0x10000 <b>移动到 0x00000</b>；加载 idtr，开启 A20 地址线，重新编程 8259A；最后<b>进入保护模式</b>，跳转到 0:0（<code>jmp 8:0</code>，8 已是保护模式的段选择符）即 head.s。</li>
<li><b>head.s</b>（<b>AT&amp;T</b> 汇编）：加载段寄存器，重新设置 IDT（256 项都指向哑中断 ignore_int），设置页表；用 <code>ret</code> 把栈中 start 的地址弹到 EIP，跳进 <code>init/main.c</code> 的 <mark>start</mark> 函数。</li></ol>
<ul><li>引导扇区最后两个字节是魔数 <b>0x55、0xAA</b>（源码 <code>dw 0xAA55</code>，Little-endian），BIOS 据此判断可以引导。</li>
<li>NASM 汇编中 <code>$</code> 表示<b>当前所在地址</b>。<code>bootsect.lst</code> 列表文件给出每条指令的行号、偏移、机器码。</li>
<li>Linux 0.11 启动时执行的第一个内核函数是 <code>start</code>。内核初始化过程较复杂，实验指导书<b>只做总体介绍</b>。</li></ul>`],
      ['实验五：进程的创建', `<ul><li>创建进程的系统调用是 <mark>fork</mark>，返回值类型是 <b>int</b>：<b>调用一次，返回两次</b>——父进程中返回子进程的 PID，子进程中返回 <b>0</b>。子进程与父进程执行同样的代码，但有自己的数据空间。</li>
<li><code>int getpid(void)</code> 获取当前进程的进程号；<code>wait(NULL)</code> 让父进程阻塞，等子进程退出后再继续。</li>
<li>Linux 0.11 最多同时存在 <b>64</b> 个进程；第一个进程“手工”建立，其余都由 fork 创建。进程表是 <mark>task</mark> 数组（kernel/sched.c，长度 64），元素是 <code>task_struct</code>（PCB，定义在 include/linux/sched.h）的指针。</li>
<li>PCB 中的字段：<code>state</code>（0 = 运行态）、<code>counter</code>（剩余时间片）、<code>priority</code>（优先级）、<code>pid</code>（进程号）、<mark>father</mark>（父进程号）、<code>signal</code>、<code>tss</code> 等。</li>
<li>全局变量 <code>current</code> 总指向当前运行进程的 PCB；<code>last_pid</code> 记录最新进程号。fork 的系统调用号是 <b>2</b>（条件断点 <code>$eax==2</code>）。<code>find_empty_process</code> 取新进程号并找空闲的 task 项；<code>copy_process</code> 申请一个 4KB 物理页存放子进程 PCB。</li>
<li>编译运行步骤：<code>gcc main.c -o app</code> → <code>chmod +x app</code> → <code>sync</code> → <code>./app</code>。</li></ul>`],
      ['实验八：地址映射与内存共享', `<p>实验目的：深入理解物理内存的分页管理；理解段表、二级页表以及<b>逻辑地址 → 线性地址 → 物理地址</b>的映射；编程实现段、页式内存管理上的<b>内存共享</b>。</p>
<ul><li>Linux 0.11 管理 <mark>16MB</mark> 物理内存（不是 4GB），分成 <b>4KB</b> 物理页，按基址编号为物理页框号 PFN。<code>mem_map</code> 字节数组有 <b>3840</b> 项，加上 1MB 以下不参与分页的 0x100 页，共 4096 页 = 16MB。值 0 表示空闲，大于 0 表示引用次数。</li>
<li>mm/memory.c：<code>mem_init</code> 初始化；<mark>get_free_page</mark> <b>分配</b>一个空闲物理页（第一次分到的是页框号最大的那页）；<code>free_page</code> <b>回收</b>一个物理页。</li>
<li>看物理内存前，先在 DEBUG CONSOLE 执行 <code>-exec call pm()</code>（让 GDB 调用 <b>pm</b> 函数），再在可视化视图输入 <code>#pm</code>。看 GDT 用 <code>-exec call showgdt()</code> + <code>#gdt</code>；看二级页表用 <code>-exec call vm2(0x40)</code> + <code>#vm2</code>。</li>
<li><b>段选择符</b> 16 位：最低 2 位 RPL（请求特权级）；第 2 位 <mark>TI</mark>，<b>TI = 0 在 GDT</b>，TI = 1 在 LDT；第 3～15 位是索引。DS = 0x0017：RPL = 3，TI = 1，索引 2。</li>
<li><b>段描述符</b>是 <mark>64 位</mark>：段基址 32 位（分散存放）、段限长、P（段是否存在）、S（系统段 / 代码数据段）、TYPE（段类型）、DPL（特权级）、<mark>G</mark>（段限长的<b>粒度</b>：0 以字节为单位，1 以 4KB 为单位）。</li>
<li>逻辑地址 + 段基址 = 线性地址（ds:0x3004 → 0x10000000 + 0x3004 = 0x10003004）。线性地址 = 高 10 位页目录号 + 中 10 位页表号 + 低 12 位页内偏移；页目录起始地址在 <b>CR3</b>；页目录和页表都是 4KB、1024 项、每项 4 字节。</li>
<li>父子进程逻辑地址相同，但段基址不同（0x10000000 和 0x14000000）→ <b>分段隔离</b>；子进程与父进程<b>共享物理页</b>；写时触发页面异常（int 14），<code>do_wp_page</code> 复制新页 → <b>写时复制</b>；程序运行时缺页由 <code>do_no_page</code> 从文件加载 → <b>按需加载</b>。</li>
<li>内核代码段、数据段基址为 0，16MB 物理内存映射到相同的线性地址；系统进程 CS = 0x8，DS = 0x10。</li>
<li>学生包本实验文件夹里有 <b>mem.c、table.c</b> 等，sys_table_mapping 用 <b>fprintk</b> 把内容输出到文件（main.c 不是学生包文件）。</li></ul>`],
      ['实验十一：proc 文件系统', `<ul><li>实验目的：掌握 <b>proc 文件系统</b>的实现原理；掌握文件、目录、索引节点等概念。</li>
<li>最新的 Linux 内核实现了 proc 文件系统，它是一个<mark>虚拟文件系统</mark>，启动时挂接到 <code>/proc</code>，文件不在磁盘上，而是在内存中对内核数据的表示，被称为“了解系统信息的一个窗口”。</li>
<li><b>Linux 0.11 还没有实现虚拟文件系统</b>，只能在现有的 <b>MINIX 1.0</b> 文件系统（基于 i 节点）上打补丁，增加一种新文件类型来模拟。</li>
<li>步骤：<code>stat.h</code> 加 <code>#define S_IFPROC 0050000</code> 和测试宏 <code>S_ISPROC</code>；mknod 支持新类型；<code>init/main.c</code> 中 <code>mkdir("/proc", 0755)</code>、<code>mknod("/proc/psinfo", S_IFPROC|0444, 0)</code>（0444 = 所有用户只读）；<code>sys_read</code> 遇到 proc 文件调用 <code>psread</code>。学生包里的 <mark>proc.c</mark> 拷到 fs 文件夹，改名 procfs.c。</li>
<li>验证：<code>ls -l /proc</code>，<code>cat /proc/psinfo</code> 打印所有进程信息。cat 第一次 read 就读完全部数据，第二次 read 返回 0，循环结束。</li></ul>`],
      ['第六讲：openEuler', `<ul><li><mark>EulerOS</mark> 是一款基于 <b>Linux</b> 内核的服务器操作系统，支持 x86 和 ARM 等多种处理器架构，适用于数据库、大数据、云计算、人工智能等场景。第六讲安装使用的是 <mark>openEuler</mark>（2021–2022 卷：华为公司的操作系统是 openEuler）。</li>
<li>发展历程：<b>2018 年</b> ARM64 版本落地华为云数据中心。</li>
<li>基本要求：详细列出安装 openEuler 的过程；在<b>根目录</b>下新建以自己学号和姓名全拼命名的文件夹；列举向 txt 文件写入内容的几种常用方式并查看 txt 文件。</li>
<li>命令：<code>touch</code> 不是删除文件的命令（删除用 <code>rm</code>）；<code>echo</code> 可以创建一个文件并向其中写入内容；<code>cat</code> 查看文本文件；<code>vi</code> 编辑；<code>mkdir</code> 建文件夹。</li></ul>`],
    ],
  },
];
