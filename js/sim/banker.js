// 银行家算法：Need、安全性算法、资源请求
const sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]), le = (a, b) => a.every((x, i) => x <= b[i]);
export const vec = { sub, add, le };

export const needOf = (max, alloc) => max.map((m, i) => sub(m, alloc[i]));

/** 安全性算法：从上一个完成的进程之后继续往下找（循环扫描），找到第一个能满足的 */
export function safety(avail, alloc, need) {
  const n = alloc.length, fin = Array(n).fill(false), rows = []; let work = [...avail], i = 0, miss = 0, skip = [];
  while (rows.length < n && miss < n) {
    if (!fin[i] && le(need[i], work)) {
      const wa = add(work, alloc[i]); rows.push({ p: i, work, need: need[i], alloc: alloc[i], wa, skip }); work = wa; fin[i] = true; miss = 0; skip = [];
    } else { if (!fin[i]) skip.push(i); miss++; }
    i = (i + 1) % n;
  }
  return { safe: rows.length === n, rows, seq: rows.map(r => r.p), stuck: fin.map((f, k) => f ? -1 : k).filter(k => k >= 0), work };
}

/** 进程 p 发出请求 req */
export function request(p, req, avail, alloc, max) {
  const need = needOf(max, alloc);
  const c1 = le(req, need[p]), c2 = le(req, avail);
  if (!c1 || !c2) return { c1, c2, need, ok: false };
  const alloc2 = alloc.map((a, i) => i === p ? add(a, req) : a), need2 = needOf(max, alloc2), avail2 = sub(avail, req);
  const s = safety(avail2, alloc2, need2);
  return { c1, c2, need, alloc2, need2, avail2, s, ok: s.safe };
}
