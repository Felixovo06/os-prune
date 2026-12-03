// 前趋图 → 信号量代码；以及给图排版的分层坐标
export function precedence(nodes, edges) {
  const E = edges.map((e, i) => ({ ...e, sem: e.sem || String.fromCharCode(97 + i) }));
  const procs = nodes.map(n => {
    const ins = E.filter(e => e.to === n).map(e => `P(${e.sem})`), outs = E.filter(e => e.from === n).map(e => `V(${e.sem})`);
    return { node: n, ins, outs, line: `begin ${[...ins, n, ...outs].join('; ')}; end;` };
  });
  return { sems: E.map(e => e.sem), edges: E, procs };
}

export function layers(nodes, edges) {
  const lv = Object.fromEntries(nodes.map(n => [n, 0]));
  for (let k = 0; k < nodes.length; k++) for (const e of edges) lv[e.to] = Math.max(lv[e.to], lv[e.from] + 1);
  const rows = []; nodes.forEach(n => (rows[lv[n]] ||= []).push(n));
  return { lv, rows };
}
