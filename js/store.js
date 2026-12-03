// 本机记录：做题状态、背熟卡片、模拟卷成绩
const K = 'osp.v1';
let S; try { S = JSON.parse(localStorage.getItem(K)) || {}; } catch { S = {}; }
S.q ||= {}; S.got ||= {}; S.exam ||= {}; S.star ||= {};
const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch { /* 存不下就算了 */ } };

export const status = id => S.q[id] || '';
export const setStatus = (id, v) => { if (v) S.q[id] = v; else delete S.q[id]; save(); };
export const starred = id => !!S.star[id];
export const toggleStar = id => { if (S.star[id]) delete S.star[id]; else S.star[id] = 1; save(); return !!S.star[id]; };
export const got = k => !!S.got[k];
export const toggleGot = k => { if (S.got[k]) delete S.got[k]; else S.got[k] = 1; save(); return !!S.got[k]; };
export const gotCount = keys => keys.filter(k => S.got[k]).length;
export const examRec = id => S.exam[id];
export const setExam = (id, v) => { S.exam[id] = v; save(); };
export const progress = ids => { const st = ids.map(status); return { all: ids.length, done: st.filter(Boolean).length, ok: st.filter(x => x === 'ok').length, bad: st.filter(x => x === 'no' || x === 'mid').length }; };
export const wrongIds = () => Object.keys(S.q).filter(k => S.q[k] === 'no' || S.q[k] === 'mid').concat(Object.keys(S.star).filter(k => !['no', 'mid'].includes(S.q[k])));
export const reset = () => { S = { q: {}, got: {}, exam: {}, star: {} }; save(); };
