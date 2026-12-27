// A round that crashed after its cards were saved is played again: the first try must vanish (see simRound in the clock).
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings } from './src/_shared/common.ts';
const now0 = Date.now; { const d = new Date().getUTCDay(), back = ((d + 6) % 7) * 864e5; Date.now = () => now0() - back; }
const s = { ...(await settings()), fee_mult: 0 }; let bad = 0; await C.ensureWorld(s, []); DB.managers = [{ id: 'A', name: 'A', cash: 1e5, news: [] }];
DB.golfers.filter((g) => ['p1', 'p2'].includes(g.tour)).slice(0, 10).forEach((g) => { g.manager_id = 'A'; g.career = true; });
for (const tour of ['wc:p1', 'p2']) { const c = DB.events.find((e) => e.tour === tour); c.starts_at = new Date(Date.now() - 72e5).toISOString(); await C.lockDue(s, []);
  const get = () => structuredClone(DB.events.find((e) => e.id === c.id));
  for (let r = 0; r < (c.rounds || 4); r++) { const before = get(); await C.simRound(get()); Object.assign(DB.events.find((e) => e.id === c.id), { rounds_done: before.rounds_done, meta: before.meta, cut_line: before.cut_line }); await C.simRound(get()); } // every round "crashes" once
  const ps = DB.event_players.filter((p) => p.event_id === c.id), sh = DB.event_shots.filter((q) => q.event_id === c.id), pars: any = {};
  for (const p of ps) { const n = p.cut ? 2 : 4; if (tour === 'p2' ? p.scores.length !== n : p.scores.length < 1 || p.scores.length > 5) { bad++; } if (p.managed) p.scores.forEach((card: number[], r: number) => card.forEach((v, h) => { const q = sh.find((x) => x.golfer_id === p.golfer_id && x.round === r && x.hole === h), l = q.shots.at(-1); if ((l.k === 'pick' ? 10 : q.shots.length) !== v) bad++; })); }
  console.log(tour, ps.length, 'golfers', ps.filter((p) => p.cut).length, 'cut; problems', bad); }
