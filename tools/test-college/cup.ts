// The World Team Cup against the pretend database: picks the nations, plays four rounds, checks the points by hand.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E } from './src/_shared/common.ts';
const s = { ...(await settings()), fee_mult: 0, round_min: 5 }, done: string[] = [], warn = (c: boolean, m: string) => { if (!c) console.log('!! ' + m); };
await C.ensureWorld(s, done); DB.managers = ['A', 'B', 'C'].map((n) => ({ id: n, name: n, cash: 1e5, news: [] }));
const p1 = DB.golfers.filter((g) => g.tour === 'p1'); p1.slice(0, 20).forEach((g, i) => { g.manager_id = 'ABC'[i % 3]; g.career = true; });
const cups = DB.events.filter((e) => e.tour === 'wc:p1'); console.log('scheduled', cups.length, cups.map((e) => e.starts_at + ' ' + e.name), 'premier that day', DB.events.filter((e) => e.tour === 'p1' && cups.some((c) => c.starts_at === e.starts_at)).length);
const tie: any = {};
for (let k = 0; k < 12; k++) {
  const ev: any = { ...(cups[0] || {}), id: 'cup' + k, tour: 'wc:p1', name: 'World Team Cup', type: 'Cup', ci: k % 3, purse: 4e6, season: k + 1, rounds: 4, rounds_done: 0, round_min: 5, status: 'open', meta: {}, cut_line: null, test: false, starts_at: new Date(Date.now() - 36e5).toISOString() }; DB.events.push(ev);
  await C.lockDue(s, []); const get = () => structuredClone(DB.events.find((e) => e.id === ev.id)); warn(get().status === 'locked', 'lock');
  for (let r = 0; r < 4; r++) await C.simRound(get()); await C.finalizeDue(s, done);
  const e = get(), cup = e.meta.cup, T = e.meta.teams, ps = DB.event_players.filter((p) => p.event_id === ev.id), sc = (id: string) => ps.find((p) => p.golfer_id === id).scores;
  warn(e.status === 'final', 'final'); warn(ps.length === cup.T.length * 4 && ps.every((p) => p.scores.length === 4), 'cards');
  warn(new Set(cup.r1.flat()).size === cup.T.length && new Set(cup.r2.flat()).size === cup.T.length, 'draw'); warn(!cup.r2.some(([a, b]: any) => cup.r1.some(([c, d]: any) => (a === c && b === d) || (a === d && b === c))), 'rematch');
  for (const t of cup.T) for (const [a, b] of E.cupPairs(t.ids)) warn(JSON.stringify(sc(a)[1]) === JSON.stringify(sc(b)[1]), 'shared card');
  const S = E.cupScore(cup, sc, e.ci), col = (i: number) => S.T.reduce((a: number, x: any) => a + x.p[i], 0);
  warn(col(0) === cup.T.length * 2 && col(1) === cup.T.length * 2, 'match points ' + col(0) + ' ' + col(1)); warn(S.T.every((x: any) => Number.isInteger(x.p[2]) && Number.isInteger(x.p[3])) && Math.max(...S.T.map((x: any) => x.p[2])) === 5 && Math.max(...S.T.map((x: any) => x.p[3])) === 8, 'r3 r4 ' + col(2) + ' ' + col(3));
  // one singles match worked out the long way
  { const [a, b] = cup.r1[0], x = sc(cup.T[a].ids[0])[0], y = sc(cup.T[b].ids[0])[0]; let up = 0, h = 0; while (h < 18 && Math.abs(up) <= 18 - h) { up += x[h] < y[h] ? 1 : x[h] > y[h] ? -1 : 0; h++; } warn(Math.sign(up) === Math.sign(S.m1[0].games[0].up), 'match by hand'); }
  if (!k) { const sh = DB.event_shots.filter((q) => q.event_id === ev.id && q.round === 1).slice(0, 3); console.log(sh.map((q) => q.shots.map((x: any) => DB.golfers.find((g) => g.id === x.by)?.name.split(' ').pop() + ' ' + x.k).join(', '))); console.log(cup.T.map((t: any) => t.n + ' ' + t.ids.filter((i: string) => DB.golfers.find((g) => g.id === i)!.manager_id).length).join(' | '));
    console.log('singles', S.m1[0].games.map((g: any) => g.up + ' ' + g.res)); }
  tie[T[0].n] = (tie[T[0].n] || 0) + 1; console.log(T.slice(0, 4).map((t: any) => `${t.n} ${t.p.join('/')}=${t.tot}`).join('  '), '... last', T.at(-1).tot, 'pays', T[0].each);
}
console.log('champions', tie, DB.cup_champs.length); console.log(DB.managers[0].news.slice(0, 5).map((n: any) => n.t)); console.log(DB.ledger.length, 'payments');
// Cups of three: rebuild the champions from the events, and check nobody played for both USA teams in one Cup
for (const c of DB.cup_champs) { const L = E.cupLeg(c.season), legs = DB.cup_legs.filter((l) => l.season >= L.from && l.season <= L.to), pts: any = {}; warn(legs.length === 3 && L.leg === 3, 'three events');
  for (const l of legs) for (const t of l.teams) pts[t.n] = (pts[t.n] || 0) + t.tot; const top = Object.entries(pts).sort((a: any, b: any) => b[1] - a[1]); warn(Math.abs((top[0][1] as number) - c.pts) < .02 && Math.abs(pts[c.name] - c.pts) < .02, 'champion points');
  const a = new Set(legs.flatMap((l) => l.teams.filter((t: any) => t.k === 'US1').flatMap((t: any) => t.ids))), b = legs.flatMap((l) => l.teams.filter((t: any) => t.k === 'US2').flatMap((t: any) => t.ids)); warn(!b.some((i) => a.has(i)), 'both USA teams');
  warn(c.golfers.every((g: any) => (DB.golfers.find((x) => x.id === g.id).stats.wcw || []).some((w: any) => w.s === c.season)), 'title on record');
  console.log(`Cup ${L.from}-${L.to}: ${c.name} ${c.pts}, then ${c.runner}; event winners ${legs.map((l) => l.teams.find((t: any) => t.pos === 1).n).join(', ')}; ${c.golfers.length} golfers`); }
{ const L = DB.ledger.filter((l: any) => /winners' bonus/.test(l.note)), want = DB.cup_champs.reduce((n: number, c: any) => n + c.golfers.filter((g: any) => DB.golfers.find((x) => x.id === g.id).manager_id).length, 0); warn(L.length === want, 'bonuses paid ' + L.length + ' of ' + want); for (const c of DB.cup_champs) for (const l of L) warn(l.amt > 0 && l.amt <= 5e5, 'bonus size'); console.log('bonuses', L.slice(0, 3).map((l: any) => l.amt + " " + l.note)); }
warn(DB.cup_champs.length === 4, 'one champion per Cup ' + DB.cup_champs.length);
console.log(DB.managers.flatMap((m) => m.news.map((n: any) => n.t)).filter((t: string) => /champions|event \d/.test(t)).slice(0, 4));
