// 磁盘调度：返回访问顺序、每次移动距离、总移动量、平均移动量
export const DISK = {
  fcfs: '先来先服务 FCFS',
  sstf: '最短寻道时间优先 SSTF',
  scan: '扫描 SCAN（电梯）',
  cscan: '循环扫描 CSCAN',
};

/** dir: 'up' 磁道号增大方向，'down' 减小方向（SCAN / CSCAN / SSTF 平局时用） */
export function disk(start, reqs, algo = 'fcfs', dir = 'up') {
  let order;
  if (algo === 'fcfs') order = [...reqs];
  else if (algo === 'sstf') {
    const left = [...reqs]; order = []; let cur = start;
    while (left.length) {
      let bi = 0;
      left.forEach((r, i) => {
        const d = Math.abs(r - cur), bd = Math.abs(left[bi] - cur);
        if (d < bd || (d === bd && i !== bi && (dir === 'up' ? r > left[bi] : r < left[bi]))) bi = i;
      });
      cur = left[bi]; order.push(cur); left.splice(bi, 1);
    }
  } else {
    const up = reqs.filter(r => r >= start).sort((a, b) => a - b), down = reqs.filter(r => r < start).sort((a, b) => b - a);
    const upE = reqs.filter(r => r > start).sort((a, b) => a - b), downE = reqs.filter(r => r <= start).sort((a, b) => b - a);
    if (algo === 'scan') order = dir === 'up' ? [...up, ...down] : [...downE, ...upE];
    else order = dir === 'up' ? [...up, ...[...down].reverse()] : [...downE, ...[...upE].reverse()];
  }
  let cur = start; const moves = order.map(r => { const d = Math.abs(r - cur); cur = r; return d; });
  const total = moves.reduce((a, b) => a + b, 0);
  return { order, moves, total, avg: total / order.length };
}
