// Every school plays every college event but the National Championship, and the big rounds, played nine holes a call, come out whole even when a call crashes.
import { DB } from './fake.ts'; import { E } from './src/_shared/common.ts'; import * as K from './src/_shared/college.ts'; import * as C from './src/clock/index.ts'; import { DEFAULTS } from './src/_shared/common.ts';
const s: any = { ...DEFAULTS }; await C.ensureWorld(s, []); const w = DB.world[0]; let bad = 0; const warn = (c: any, m: string) => { if (!c && bad++ < 10) console.log('!! ' + m); };
await K.collegeSetup([]); DB.managers = [{ id: 'A', name: 'A', cash: 1e5, news: [] }];
DB.golfers.filter((g) => g.tour === 'col0').slice(0, 9).forEach((g) => { g.manager_id = 'A'; g.career = true; });
const evs = DB.events.filter((e) => e.tour === 'col0' && e.season === w.season).sort((a, b) => a.starts_at < b.starts_at ? -1 : 1), T = [evs[0], evs.find((e) => e.type === 'Finale')];
for (const c0 of T) { const ev = () => DB.events.find((e) => e.id === c0.id); ev().starts_at = new Date(Date.now() - 36e6).toISOString(); await C.lockDue(s, []);
  const ps = () => DB.event_players.filter((p) => p.event_id === c0.id), n = ps().length, teams = new Set(ps().filter((p) => p.team).map((p) => p.team)).size; let calls = 0, lap = 0;
  for (let i = 0; i < 20 && ev().rounds_done < (c0.rounds || 4); i++) { const before = structuredClone(ev()), old = structuredClone(ps()), t = performance.now(), half = await C.simRound(structuredClone(ev())); calls++; lap = Math.max(lap, performance.now() - t);
    if (half) { warn(ps().every((p) => p.extra.half.c.length === 9 && (p.scores || []).length === before.rounds_done), 'half card showing'); warn(ev().rounds_done === before.rounds_done && !ev().sim_claim, 'half moved on');
      if (i % 3 === 0) { ps().forEach((p) => Object.assign(p, structuredClone(old.find((o) => o.golfer_id === p.golfer_id)))); } } // that call's cards were lost: the nine is played again
    else if (i === 1) { Object.assign(ev(), { rounds_done: before.rounds_done, meta: before.meta }); } } // crashed before moving on: the whole round again
  const sh = DB.event_shots.filter((q) => q.event_id === c0.id), par = E.courseOf(ev()).holes.reduce((a: number, h: any) => a + h.par, 0);
  for (const p of ps()) { warn(p.scores.length === c0.rounds && p.scores.every((c: number[]) => c.length === 18), 'card ' + JSON.stringify(p.scores.map((c: any) => c.length))); warn(!p.extra?.half, 'half left behind'); warn(p.ev_par === p.scores.flat().reduce((a: number, v: number) => a + v, 0) - par * c0.rounds, 'total');
    if (p.managed) p.scores.forEach((card: number[], r: number) => card.forEach((v, h) => { const q = sh.find((x) => x.golfer_id === p.golfer_id && x.round === r && x.hole === h); warn(q && (q.shots.at(-1).k === 'pick' ? 10 : q.shots.length) === v, 'shots'); })); }
  await C.finalizeDue(s, []); warn(ev().status === 'final', 'not final'); const cs = DB.college_seasons.filter((x) => x.season === w.season);
  warn(teams === (c0.type === 'Finale' ? 30 : E.COLLEGES.length), 'teams ' + teams); console.log(c0.name, '|', n, 'golfers,', teams, 'teams,', calls, 'calls | schools with points', cs.length, '| last place got', Math.min(...ev().meta.teams.map((t: any) => t.pts))); }
console.log('problems', bad);
