// Rounds 3 and 4 in twos, and playoffs, against the pretend database: plays tour events and checks the pairs, the shots kept, the timing and who gets paid.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E } from './src/_shared/common.ts';
const s = { ...(await settings()), fee_mult: 0 }, done: string[] = []; let bad = 0; const warn = (c: boolean, m: string) => { if (!c) { bad++; console.log('!! ' + m); } };
await C.ensureWorld(s, done); DB.managers = ['A', 'B', 'C'].map((n) => ({ id: n, name: n, cash: 1e5, news: [] }));
DB.golfers.filter((g) => ['p1', 'jr'].includes(g.tour)).forEach((g, i) => { if (i % 6 === 0) { g.manager_id = 'ABC'[(i / 6) % 3]; g.career = true; } });
const sched = DB.events.filter((e) => !e.tour.includes(':')); warn(sched.every((e) => E.isCol(e.tour) ? e.late_min == null : e.late_min === 18), 'late_min on schedule'); warn(DB.events.filter((e) => e.tour === 'wc:p1').every((e) => e.late_min == null), 'cup keeps its pace');
let po = 0, multi = 0, three = 0;
for (let k = 0; k < 40; k++) {
  const tour = ['p1', 'jr', 'col0'][k % 3], n = tour === 'col0' ? 3 : 4, total = tour === 'col0' ? 27 : 55.5;
  const ev: any = { id: 'pr' + k, tour, name: 'Pair Open', type: 'Standard', ci: k % 9, purse: 9e5, fee: 0, pm: 1, season: 1, rounds: n, rounds_done: 0, round_min: 9, late_min: tour === 'col0' ? null : 18, break_s: tour === 'col0' ? null : 45, status: 'open', meta: {}, cut_line: null, test: false, week: 1, starts_at: new Date(Date.now() - (total + .05) * 60e3).toISOString() };
  DB.events.push(ev); const get = () => structuredClone(DB.events.find((e) => e.id === ev.id)); await C.lockEvent(get(), done);
  for (let r = 0; r < n; r++) await C.simRound(get());
  const ps = DB.event_players.filter((p) => p.event_id === ev.id), sh = DB.event_shots.filter((x) => x.event_id === ev.id), man = new Set(ps.filter((p) => p.managed).map((p) => p.golfer_id));
  for (const r of [2, 3]) { if (r >= n || !E.pairsOn(ev)) continue; const G = E.pairUp(ps.map((p) => ({ id: p.golfer_id, s: p.scores, cut: p.cut })), r), tot = (id: string) => ps.find((p) => p.golfer_id === id).scores.slice(0, r).flat().reduce((a: number, v: number) => a + v, 0);
    warn(G.flat().length === ps.filter((p) => !p.cut).length && new Set(G.flat()).size === G.flat().length, 'everyone once'); warn(G.every((g: any, i: number) => !i || tot(G[i - 1].at(-1)) <= tot(g[0])), 'in order');
    for (const g of G) if (g.some((id: string) => man.has(id))) for (const id of g) warn(sh.filter((x) => x.golfer_id === id && x.round === r).length === 18, 'pair shots');
    const extra = new Set(sh.filter((x) => x.round === r).map((x) => x.golfer_id)); warn([...extra].every((id: any) => G.find((g: any) => g.includes(id)).some((q: string) => man.has(q))), 'only pairs kept'); }
  const P = get().meta.playoff, pars = ps.filter((p) => !p.cut), lo = Math.min(...pars.map((p) => p.ev_par)), tied = pars.filter((p) => p.ev_par === lo).map((p) => p.golfer_id);
  warn(!!P === tied.length > 1, 'playoff when tied'); await C.finalizeDue(s, done);
  if (P) { po++; if (P.holes.length > 1) multi++; if (P.ids.length > 2) three++; warn(get().status === 'locked', 'final too early'); warn(P.ids.slice().sort().join() === tied.sort().join(), 'who'); warn(sh.filter((x) => x.round === n).length === P.holes.reduce((a: number, h: any) => a + Object.keys(h).length, 0), 'playoff shots');
    DB.events.find((e) => e.id === ev.id).starts_at = new Date(Date.now() - total * 60e3 - P.end * 1e3 - 500).toISOString(); await C.finalizeDue(s, done); }
  warn(get().status === 'final', 'not final'); const w = DB.event_players.filter((p) => p.event_id === ev.id && p.won); warn(w.length === 1 && (P ? w[0].golfer_id === P.win : w[0].golfer_id === tied[0]), 'winner'); warn(w[0].pos === '1' && w[0].pay === Math.max(...DB.event_players.filter((p) => p.event_id === ev.id).map((p) => p.pay || 0)), 'winner paid most');
}
warn((DB.feats || []).every((f) => DB.golfers.find((g) => g.id === f.golfer_id)?.manager_id), 'records only for managers');
console.log('playoffs', po, 'more than one hole', multi, 'three or more', three, 'problems', bad); console.log(DB.managers.flatMap((m) => m.news.map((n: any) => n.t)).filter((t: string) => /playoff/.test(t)).slice(0, 4));
