// UNIX 成组链接法：空闲盘块号栈 s-free / free[0..N-1]，每组第一块（栈底 free[0]）记录下一组
// 栈内容用稀疏数组：未知的中间项为 undefined，画图时显示为省略号

export function makeState({ n, known = {}, blocks = {}, size = 100 }) {
  const free = Array(size).fill(undefined).map((_, i) => i < n ? (i in known ? known[i] : null) : undefined);
  return { n, free, size, blocks: JSON.parse(JSON.stringify(blocks)) };
}
const clone = s => ({ n: s.n, free: [...s.free], size: s.size, blocks: JSON.parse(JSON.stringify(s.blocks)) });

/** 分配一块。返回新状态与说明 */
export function alloc(st) {
  const s = clone(st);
  if (s.n > 1) {
    const b = s.free[s.n - 1]; s.free[s.n - 1] = undefined; s.n--;
    return { s, b, note: `s-free = ${st.n} > 1，取栈顶 free[${st.n - 1}] = ${b} 分配出去，s-free 减为 ${s.n}` };
  }
  const b = s.free[0], g = s.blocks[b];
  if (!g) return { s, b, note: `s-free = 1，栈底 free[0] = ${b} 记录着下一组；把 ${b}# 的内容读入空闲栈，再把 ${b} 分配出去`, read: true };
  s.n = g.n; s.free = Array(s.size).fill(undefined).map((_, i) => i < g.n ? (i in g.known ? g.known[i] : null) : undefined);
  return { s, b, note: `s-free = 1，只剩栈底 free[0] = ${b}，它记录着下一组：先把 ${b}# 中的 ${g.n} 个盘块号（及计数）读入空闲栈，s-free = ${g.n}，再把 ${b} 分配出去`, read: true };
}

/** 回收一块 */
export function release(st, b) {
  const s = clone(st);
  if (s.n < s.size) { s.free[s.n] = b; s.n++; return { s, b, note: `s-free = ${st.n} < ${s.size}，${b} 记入 free[${st.n}]，s-free 增为 ${s.n}` }; }
  const known = {}; s.free.forEach((v, i) => { if (v !== null && v !== undefined) known[i] = v; });
  s.blocks[b] = { n: s.n, known };
  s.free = Array(s.size).fill(undefined); s.free[0] = b; s.n = 1;
  return { s, b, note: `栈已满（s-free = ${st.size}）：把 s-free 和 free[0..${st.size - 1}] 整栈写入 ${b}#，再令 s-free = 1，free[0] = ${b}`, write: true };
}

/** ops: [{ type: 'alloc', k } | { type: 'free', list: [...] }] → 每一步的记录 */
export function runOps(st, ops) {
  const out = []; let cur = st;
  for (const op of ops) {
    const steps = [];
    if (op.type === 'alloc') for (let i = 0; i < op.k; i++) { const r = alloc(cur); steps.push(r); cur = r.s; }
    else for (const b of op.list) { const r = release(cur, b); steps.push(r); cur = r.s; }
    out.push({ op, steps, state: cur });
  }
  return out;
}
