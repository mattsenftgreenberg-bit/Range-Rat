// Who chases whom: the offers juniors and portal golfers get, by how good they are and how rich the school is.
import * as K from './src/_shared/college.ts'; import { E } from './src/_shared/common.ts';
const C = new Map<string, any>(E.COLLEGES.map((c: string, i: number) => [c, { nil: Math.round(330000 * Math.pow(.955, i) + 60000) }])), by = new Map<string, any[]>(E.COLLEGES.map((c: string) => [c, Array.from({ length: 6 }, () => ({ sk: Object.fromEntries(Object.keys(E.pool('col0', 'x')[0].sk).map((k) => [k, 55 + Math.random() * 18])) }))]));
const rich = new Set(E.COLLEGES.slice(0, 10)), tr = new Map<string, number>(E.COLLEGES.map((c: string, i: number) => [c, i + 1])), md = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1], keys = Object.keys(E.pool('col0', 'x')[0].sk);
const g = (o: number, w: number) => ({ sk: Object.fromEntries(keys.map((k) => [k, o])), stats: { wins: w }, seasons: [{ tour: 'col0', rank: Math.round(300 - (o - 50) * 11) }], college: E.COLLEGES[25] }); let bad = 0;
for (const [t, o, rk, w] of [['star', 74, 3, 4], ['good', 67, 40, 1], ['ordinary', 60, 90, 0], ['weak', 53, 140, 0]] as any) {
  let r = 0, r1 = 0; const pay: number[] = [], pr: number[] = [], pp: number[] = []; for (let i = 0; i < 1500; i++) { const L = K.makeOffers(g(o, w), rk, 150, by, C, tr); if (L.length !== 3 || new Set(L.map((x) => x.college)).size !== 3 || L.some((x) => x.nil > C.get(x.college).nil * .6 + 50)) bad++; const R = L.filter((x) => rich.has(x.college)); r += R.length; r1 += +(R.length > 0); pay.push(L[0].nil); R.forEach((x) => pr.push(x.nil)); L.filter((x) => !rich.has(x.college)).forEach((x) => pp.push(x.nil)); }
  const M = { by, tr, fund: (c: string) => C.get(c).nil, avg: [...C.values()].reduce((a, c) => a + c.nil, 0) / C.size }; let p = 0; const q: number[] = [], qp: number[] = []; for (let i = 0; i < 1500; i++) { const b: any = K.portalBid(g(o, w), M, []); if (rich.has(b.college)) { p++; q.push(b.max); } else qp.push(b.max); }
  console.log(t.padEnd(9), `junior: a top-10-money school among his three ${Math.round(r1 / 15)}%, pays ${md(pr)} v ${md(pp)} elsewhere, best offer ${md(pay)} | portal: ${Math.round(p / 15)}% of bids, up to ${md(q)} v ${md(qp)}`);
}
// a whole class: nobody promises the earth to everyone
{ const pl = new Map<string, number>(); for (let i = 0; i < 40; i++) K.makeOffers(g(74 - i * .4, 1), 1 + i * 3, 150, by, C, tr, pl); console.log('most promised to one class of 40', [...pl].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n]) => `${c} ${n} of ${C.get(c).nil}`).join(', ')); }
console.log('problems', bad);
