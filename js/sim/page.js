// 页面置换：每列给出各物理块内容（块位置固定，便于照抄成答题表格）
export const PAGE = { fifo: '先进先出 FIFO', lru: '最近最久未使用 LRU', opt: '最佳置换 OPT' };

export function replace(refs, m, algo = 'fifo') {
  const slots = Array(m).fill(null), loaded = Array(m).fill(-1), used = Array(m).fill(-1);
  const cols = []; let faults = 0;
  refs.forEach((r, t) => {
    let j = slots.indexOf(r), victim = null, fault = false, why = null;
    if (j >= 0) used[j] = t;
    else {
      fault = true; faults++;
      j = slots.indexOf(null);
      if (j < 0) {
        why = slots.map((p, i) => ({ p, load: loaded[i], used: used[i], next: (n => n < 0 ? null : n)(refs.indexOf(p, t + 1)) }));
        if (algo === 'fifo') j = loaded.indexOf(Math.min(...loaded));
        else if (algo === 'lru') j = used.indexOf(Math.min(...used));
        else {
          const next = slots.map(p => { const n = refs.indexOf(p, t + 1); return n < 0 ? Infinity : n; });
          const far = Math.max(...next);
          // 多个以后都不再用：先淘汰最早调入的
          j = next.map((n, i) => [n, i]).filter(x => x[0] === far).sort((a, b) => loaded[a[1]] - loaded[b[1]])[0][1];
        }
        victim = slots[j];
      }
      slots[j] = r; loaded[j] = t; used[j] = t;
    }
    cols.push({ ref: r, frames: [...slots], fault, victim, at: j, why });
  });
  return { cols, faults, rate: faults / refs.length };
}
