// Custom events against the pretend database: every mix of tours, holes, rounds, field and cut plays to the end, on time, and touches nobody's money, stats or records.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E } from './src/_shared/common.ts';
const s = { ...(await settings()), fee_mult: 0 }, done: string[] = []; let bad = 0; const warn = (c: boolean, m: string) => { if (!c) { bad++; console.log('!! ' + m); } };
await C.ensureWorld(s, done); await C.collegeSetup(done); DB.managers = ['A', 'B'].map((n) => ({ id: n, name: n, cash: 1e5, news: [] }));
DB.golfers.filter((g) => ['p1', 'jr', 'c1', 'col0'].includes(g.tour)).forEach((g, i) => { if (i % 9 === 0) { g.manager_id = 'AB'[(i / 9) % 2]; g.career = true; } });
DB.events.length = 0; const before = JSON.stringify(DB.golfers.map((g) => [g.id, g.stats, g.fatigue, g.s_pts, g.sk, g.trophies])), R = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
let cuts = 0, po = 0, mixed = 0;
for (let k = 0; k < 60; k++) {
  const col = k % 10 === 9, tours = R([['p1'], ['jr', 'p1'], ['c1', 'p1', 'col0'], ['jr']]), rounds = 1 + k % 4, h = R([1, 3, 6, 9, 12, 18]), start = R([1, 1, 10, 17]), size = R([2, 8, 20, 60, 120, 144]), who = R(['all', 'mine', 'pick']);
  const mineA = DB.golfers.filter((g) => g.manager_id === 'A' && tours.includes(g.tour)).map((g) => g.id), cut = rounds > 2 ? R([0, 10]) : 0, pairs = rounds > 2 && k % 3 ? 1 : 0;
  const cx: any = { by: 'A', h, start, ...(col ? { fmt: 'col' } : { tours, who, ids: mineA.slice(0, 2), size, fill: k % 5 ? 1 : 0, cut: cut < size ? cut : 0, pairs }), ...(k % 7 ? {} : { gust: [18, 11] }) };
  const ev: any = { id: 'cx' + k, tour: col ? 'col0' : 'cx:' + tours[0], name: 'Fun ' + k, type: 'Custom', ci: k % 11, purse: 0, fee: 0, pm: 0, season: 1, rounds, rounds_done: 0, round_min: 9, late_min: pairs && !col ? 18 : null, break_s: pairs && !col ? 45 : null, status: 'open', meta: {}, cut_line: null, test: true, week: 0, cx };
  const total = (Math.min(rounds, 2) * 9 + Math.max(0, rounds - 2) * (ev.late_min || 9)) * h / 18 + Math.max(0, rounds - 2) * (ev.break_s || 0) / 60; ev.starts_at = new Date(Date.now() - (total - .1) * 60e3).toISOString();
  DB.events.push(ev); const get = () => structuredClone(DB.events.find((e) => e.id === ev.id)); await C.lockDue({ ...s }, done); if (!get()) { warn(!cx.fill, 'vanished'); continue; }
  warn(get().status === 'locked', 'locked'); for (let r = 0; r < rounds; r++) while (await C.simRound(get()));
  const ps = DB.event_players.filter((p) => p.event_id === ev.id), sh = DB.event_shots.filter((x) => x.event_id === ev.id), G = new Map(DB.golfers.map((g) => [g.id, g])), pars = E.courseOf(ev).holes.map((x: any) => x.par);
  if (!col) { warn(ps.length <= size && (!cx.fill || ps.length >= Math.min(size, 90)), 'size ' + ps.length + '/' + size); warn(ps.every((p) => tours.includes(G.get(p.golfer_id).tour)), 'tours'); const mg = ps.filter((p) => p.managed);
    if (who !== 'all') warn(mg.every((p) => G.get(p.golfer_id).manager_id === 'A'), 'only his'); if (who === 'pick') warn(mg.length === Math.min(size, 2), 'picked'); if (new Set(ps.map((p) => G.get(p.golfer_id).tour)).size > 1) mixed++; }
  warn(ps.every((p) => p.scores.every((r: any) => r.length === h) && (p.cut || p.scores.length === rounds)), 'holes'); warn(ps.every((p) => p.ev_par === p.scores.reduce((a: number, r: number[]) => a + r.reduce((x, v, i) => x + v - pars[i], 0), 0)), 'to par');
  warn(pars.length === h && E.courseOf(ev).holes[0] === E.COURSES[ev.ci].holes[start - 1], 'course'); if (ps.some((p) => p.cut)) { cuts++; warn(!!cx.cut && ps.filter((p) => !p.cut).length >= cx.cut, 'cut'); }
  await C.finalizeDue(s, done); warn(get().status === 'locked', 'final too early'); const P = get().meta.playoff; if (P) po++;
  DB.events.find((e) => e.id === ev.id).starts_at = new Date(Date.now() - total * 60e3 - (P ? P.end : 0) * 1e3 - 500).toISOString(); await C.finalizeDue(s, done);
  warn(get().status === 'final', 'not final'); const pp = DB.event_players.filter((p) => p.event_id === ev.id); warn(pp.filter((p) => p.won).length === 1, 'winner'); warn(pp.every((p) => !p.pay && !p.pts), 'paid');
}
warn(before === JSON.stringify(DB.golfers.map((g) => [g.id, g.stats, g.fatigue, g.s_pts, g.sk, g.trophies])), 'golfers changed'); warn(DB.managers.every((m) => m.cash === 1e5), 'money'); warn(!(DB.feats || []).length, 'feats'); warn(!(DB.standings || []).length, 'standings');
console.log('custom events: cuts', cuts, 'playoffs', po, 'mixed', mixed, 'problems', bad); console.log(DB.managers[0].news.slice(0, 2).map((n: any) => n.t));
