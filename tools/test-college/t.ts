import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E, golferRow, insertGolfers, etDate } from './src/_shared/common.ts'; import * as K from './src/_shared/college.ts';
const s = { ...(await settings()), fee_mult: 0, round_min: 5 }, done: string[] = [];
const act = () => DB.golfers.filter((g) => g.tour === 'col0' && !g.retired);
const sizes = () => { const m: any = {}; for (const c of E.COLLEGES) m[c] = 0; for (const g of act()) m[g.college] = (m[g.college] || 0) + 1; return m; };
const hist = (m: any) => Object.values(m).reduce((a: any, v: any) => (a[v] = (a[v] || 0) + 1, a), {});
const warn = (c: boolean, m: string) => { if (!c) console.log('!! ' + m); };
await C.ensureWorld(s, done);
// like today: leftovers from old seasons, and managers with golfers here and there
DB.managers = ['A', 'B', 'C'].map((n) => ({ id: n, name: n, cash: 1e5, news: [] }));
const w = DB.world[0]; w.season = 7; DB.golfers.forEach((g) => { if (g.pool_season === 1) g.pool_season = 7; }); DB.events.forEach((e) => e.season = 7); w.meta = {};
{ const P = E.pool('col0', 'old'); await insertGolfers(P.map((a: any) => golferRow({ ...a, tour: 'col0', yr: 5 }, { stable: 'X', career: false, pool_season: 1 })), P.map(() => ({ ce: {}, peak: 1, agg: 0 }))); }
{ const P = E.pool('col0', 'mine').slice(0, 24); await insertGolfers(P.map((a: any, i: number) => golferRow({ ...a, tour: i < 9 ? 'jr' : 'col0', college: i < 9 ? null : i < 13 ? 'Auburn' : i === 13 ? null : E.pick(E.COLLEGES), yr: i < 6 ? 3 : i < 9 ? 2 : 4 + i % 4 }, { stable: 'M', manager_id: 'ABC'[i % 3], career: true, pool_season: null, enter_rule: i === 20 ? 'none' : 'all' })), P.map((a: any) => ({ ce: Object.fromEntries(Object.keys(a.sk).map((k) => [k, 95])), peak: 1, agg: 0 }))); }
await K.collegeSetup(done); await K.collegeSetup(done);
console.log(done.join('\n')); console.log('sizes', hist(sizes()), 'n', act().length, 'classes', hist(Object.fromEntries(act().map((g) => [g.id, g.yr]))));
const play = async (ev: any) => { ev.starts_at = new Date(Date.now() - 36e5).toISOString(); await C.lockEvent(ev, done); let t = 0; const n = ev.rounds; for (let r = 0; r < n; r++) { const a = performance.now(); const e = DB.events.find((x) => x.id === ev.id)!; while (await C.simRound(structuredClone(DB.events.find((x) => x.id === ev.id)!))); t = Math.max(t, performance.now() - a); } await C.finalize(structuredClone(DB.events.find((x) => x.id === ev.id)), s, done); return t; };
const week = async () => { const evs = DB.events.filter((e) => e.tour === 'col0' && e.season === DB.world[0].season && e.status === 'open').sort((a, b) => a.starts_at < b.starts_at ? -1 : 1);
  for (const ev of evs) { const ms = await play(ev), e = DB.events.find((x) => x.id === ev.id)!, ps = DB.event_players.filter((p) => p.event_id === ev.id), T = e.meta.teams; const cnt: any = {}; ps.forEach((p) => { if (p.team) cnt[p.team] = (cnt[p.team] || 0) + 1; });
    warn(T.length === (e.type === 'Finale' ? 30 : 48), 'teams ' + T.length); warn(Object.values(cnt).every((x: any) => x === 5), 'five ' + JSON.stringify(hist(cnt))); warn(ps.every((p) => p.scores.length === e.rounds && !p.cut), 'rounds/cut'); warn(Math.abs(ps.reduce((a, p) => a + p.pay, 0) - e.purse) < 60, 'purse ' + ps.reduce((a, p) => a + p.pay, 0) + ' v ' + e.purse); warn(T.every((t: any, i: number) => !i || t.tot >= T[i - 1].tot), 'order');
    // check the winner by hand
    { const t = T[0], par = E.COURSES[e.ci].holes.reduce((a: number, h: any) => a + h.par, 0), mem = ps.filter((p) => p.team === t.school); let tot = 0; for (let r = 0; r < e.rounds; r++) tot += mem.map((p) => p.scores[r].reduce((a: number, b: number) => a + b, 0) - par).sort((a, b) => a - b).slice(0, 4).reduce((a, b) => a + b, 0); warn(tot === t.tot, `hand check ${tot} ${t.tot}`); }
    console.log(e.name.padEnd(28), e.type, 'R' + e.rounds, 'field', ps.length, 'mine', ps.filter((p) => p.managed).length, 'solo', ps.filter((p) => !p.team).length, '| won by', T[0].school, T[0].tot, 'pays', T[0].pay, 'each', T[0].each, '| last', T[29].tot, '| ind', DB.golfers.find((g) => g.id === ps.find((p) => p.won)!.golfer_id)!.name, Math.min(...ps.map((p) => p.ev_par)), Math.round(ms) + 'ms'); } };
for (let k = 0; k < 3; k++) { await week(); const seas = DB.world[0].season; const cs = DB.college_seasons.filter((x) => x.season === seas); console.log('season', seas, 'schools that played', cs.length, 'min ev', Math.min(...cs.map((c) => c.ev)), 'natty', cs.filter((c) => c.natty).map((c) => c.school), 'nil', DB.colleges.map((c) => c.nil).sort((a, b) => b - a).filter((_, i) => i % 9 === 0));
  await C.rollover(structuredClone(DB.world[0]), s, done); console.log(done.at(-1)); console.log('sizes', hist(sizes()), 'n', act().length, 'classes', hist(Object.fromEntries(act().map((g) => [g.id, g.yr]))), 'no school', act().filter((g) => !g.college && !g.offers).length);
  for (const g of DB.golfers.filter((g) => g.offers)) { if (!k) console.log(g.name, Math.round(E.ovr(g.sk)), JSON.stringify(g.offers.list)); g.offers.at = '2020-01-01'; }
  // everybody signs; the crowd picks one school
  if (k === 0) for (const g of DB.golfers.filter((g) => g.offers)) g.offers.list[0].college = 'Auburn';
  await C.dailyRefresh(s, done).catch((e: any) => console.log('daily', e.message)); console.log('after signing', hist(sizes()), 'Auburn', act().filter((g) => g.college === 'Auburn').map((g) => g.manager_id || '-').join('')); }
console.log(DB.managers[0].news.slice(0, 60).map((n: any) => n.t).filter((t: string) => /team|national|qualif|turns 18|signed/i.test(t)).slice(0, 14).join('\n')); console.log(DB.golfers.filter((g) => g.stats?.nct).map((g) => [g.name, g.stats.tw, JSON.stringify(g.stats.nct)]).slice(0, 4)); console.log(DB.ledger.filter((l) => /team prize/.test(l.note)).slice(0, 3));

console.log('champs', DB.college_champs);
