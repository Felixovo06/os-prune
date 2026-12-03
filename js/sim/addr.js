// 地址变换：基本分页（逻辑地址 → 物理地址）与请求分页 + 快表（TLB）访存时间

/** 基本分页。table[页号] = 块号；返回页号、页内地址、块号、物理地址；越界时 oob = true */
export function paging(la, pageSize, table) {
  const page = Math.floor(la / pageSize), off = la % pageSize;
  if (page >= table.length) return { page, off, oob: true };
  const frame = table[page];
  return { page, off, frame, pa: frame * pageSize + off, oob: false };
}

export const hex = (n, w = 0) => n.toString(16).toUpperCase().padStart(w, '0') + 'H';
export const parseAddr = s => { s = String(s).trim().toUpperCase(); return /H$/.test(s) || /^0X/.test(s) ? parseInt(s.replace(/^0X|H$/g, ''), 16) : parseInt(s, 10); };

/**
 * 请求分页 + TLB，局部置换 LRU，驻留集固定。
 * opt: { offBits, table: [{ frame, valid }], tlb, mem, fault（缺页处理时间，数值）, faultLabel, resident }
 * 口径：TLB 命中 = tlb + mem；TLB 未命中、页在内存 = tlb + mem（查页表）+ mem；
 *       缺页 = tlb + mem（查页表）+ 缺页处理（已含更新 TLB 和页表）+ mem（合成地址后访存）
 */
export function tlbRun(seq, opt) {
  const { offBits, tlb, mem, fault, resident } = opt;
  const table = opt.table.map(e => ({ ...e }));
  const order = table.map((e, i) => e.valid ? i : -1).filter(i => i >= 0); // LRU 次序：前面的最久未用
  const T = new Set(); const steps = [];
  const touch = p => { const k = order.indexOf(p); if (k >= 0) order.splice(k, 1); order.push(p); };
  for (const va of seq) {
    const p = va >> offBits, off = va & ((1 << offBits) - 1), e = table[p];
    const s = { va, p, off, parts: [], victim: null, before: [...order] };
    if (T.has(p)) { s.kind = 'hit'; s.parts = [['查快表（命中）', tlb], ['访问内存', mem]]; }
    else if (e && e.valid) { s.kind = 'miss'; s.parts = [['查快表（未命中）', tlb], ['查页表', mem], ['访问内存', mem]]; T.add(p); }
    else {
      s.kind = 'fault'; s.parts = [['查快表（未命中）', tlb], ['查页表（缺页）', mem], ['缺页中断处理', fault], ['访问内存', mem]];
      let frame;
      if (order.length >= resident) { const v = order.shift(); s.victim = v; frame = table[v].frame; table[v] = { frame: null, valid: false }; T.delete(v); }
      else frame = opt.freeFrames?.shift();
      table[p] = { frame, valid: true }; T.add(p);
    }
    touch(p);
    s.frame = table[p].frame; s.pa = s.frame * 2 ** offBits + off; s.total = s.parts.reduce((a, x) => a + x[1], 0);
    steps.push(s);
  }
  return steps;
}
