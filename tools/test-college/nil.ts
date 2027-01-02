// Schools' NIL funds over several seasons: every fund must equal its history of money in and out, championship money must survive the
// settling between seasons whole, and nobody should run away with it. Also counts where new computer juniors come from.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E, homeland } from './src/_shared/common.ts';
const s = { ...(await settings()), fee_mult: 0, round_min: 5 }, done: string[] = []; let bad = 0; const warn = (c: boolean, m: string) => { if (!c) { bad++; console.log('!! ' + m); } };
await C.ensureWorld(s, done); DB.managers = [{ id: 'A', name: 'A', cash: 1e5, news: [] }]; DB.world[0].meta = {};
await C.collegeSetup(done);
const bal = new Map<string, number>(E.COLLEGES.map((c: string) => [c, 100000])), seen = new Map<string, string>();
// follow every new line of the history as it's written
const follow = () => { for (const c of DB.colleges) { const L = c.log || [], old = seen.get(c.name), n = old ? L.findIndex((x: any) => JSON.stringify(x) === old) : L.length; for (const x of L.slice(0, n < 0 ? L.length : n)) bal.set(c.name, bal.get(c.name)! + x.a); if (L.length) seen.set(c.name, JSON.stringify(L[0])); warn(Number(c.nil ?? 100000) === bal.get(c.name), `${c.name} ${c.nil} v ${bal.get(c.name)}`); } };
for (let k = 0; k < +(Deno.env.get("N") || 4); k++) {
  const evs = DB.events.filter((e) => e.tour === 'col0' && e.season === DB.world[0].season && e.status === 'open').sort((a, b) => a.starts_at < b.starts_at ? -1 : 1);
  for (const ev of evs) { ev.starts_at = new Date(Date.now() - 36e5).toISOString(); await C.lockEvent(ev, done); for (let r = 0; r < ev.rounds; r++) while (await C.simRound(DB.events.find((x) => x.id === ev.id), s, done)); await C.finalize(DB.events.find((x) => x.id === ev.id), s, done); follow(); }
  const nat = DB.events.filter((e) => e.type === 'Finale' && e.tour === 'col0').at(-1)!, T = nat.meta?.teams || [], ch = T[0]?.school, b4 = Number(DB.colleges.find((c) => c.name === ch)?.nil);
  await C.rollover(structuredClone(DB.world[0]), s, done); follow();
  const v = DB.colleges.map((c) => [Number(c.nil), c.name]).sort((a: any, b: any) => b[0] - a[0]), now = Number(DB.colleges.find((c) => c.name === ch)?.nil);
  warn(!!ch && now === Math.round((40000 + .6 * (b4 - 125000) + 125000) / 100) * 100, 'champion ' + ch + ' ' + b4 + ' -> ' + now);
  console.log('season', k + 1, 'champion', ch, b4, '->', now, '| top', v.slice(0, 3).join(' '), '| middle', v[24]?.[0], 'lowest', v.at(-1)?.[0]);
}
const cs: any = {}; for (const g of DB.golfers.filter((g) => ['jr', 'col0'].includes(g.tour) && !g.manager_id)) { const n = g.country === 'US' ? 'US' : E.CN.includes(g.country) ? 'usual' : 'new'; cs[n] = (cs[n] || 0) + 1; }
console.log(cs, 'countries', new Set(DB.golfers.map((g) => g.country)).size, DB.golfers.filter((g) => !['US', ...E.CN].includes(g.country)).slice(0, 6).map((g) => g.name + ' ' + g.country)); console.log('problems', bad);
