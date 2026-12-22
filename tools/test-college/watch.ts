// Juniors on a watch list are never cleared out, and always have a college place at 18, even weak ones.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E, golferRow, insertGolfers } from './src/_shared/common.ts'; import * as K from './src/_shared/college.ts';
const s = { ...(await settings()), fee_mult: 0, round_min: 5 }, done: string[] = [];
await C.ensureWorld(s, done); DB.managers = [{ id: 'A', name: 'A', cash: 1e5, news: [] }];
const P = E.pool('col0', 'old').slice(0, 12), weak = (a: any) => ({ ...a, sk: Object.fromEntries(Object.keys(a.sk).map((k) => [k, 20])) });
DB.world[0].season = 7; DB.world[0].meta = {}; DB.golfers.forEach((g: any) => { if (g.pool_season === 1) g.pool_season = 7; });
await insertGolfers(P.map((a: any, i: number) => golferRow({ ...(i < 6 ? weak(a) : a), tour: 'jr', college: null, yr: 2, name: 'W' + i }, { stable: 'X', career: false, pool_season: 0 })), P.map(() => ({ ce: {}, peak: 1, agg: 0 })));
const G = (i: number) => DB.golfers.find((g: any) => g.name === 'W' + i);
DB.watch = [0, 1, 2, 6, 7, 8].map((i) => ({ manager_id: 'A', golfer_id: G(i).id }));
await K.clearLeftovers(7); const show = (l: string) => console.log(l, [...Array(12).keys()].map((i) => { const g = G(i); return `W${i}:${g.retired ? 'gone' : g.tour + ' ' + (g.yr + 14) + ' ' + (g.college || '-')}`; }).join(' | '));
show('cleared'); await K.collegeSetup(done);
for (let k = 0; k < 2; k++) { await C.rollover(structuredClone(DB.world[0]), s, done); show('season ' + DB.world[0].season); }
const ok = [0, 1, 2, 6, 7, 8].every((i) => !G(i).retired && G(i).tour === 'col0' && G(i).college) && [3, 4, 5, 9, 10, 11].every((i) => G(i).retired);
const n: any = {}; DB.golfers.filter((g: any) => g.tour === 'col0' && !g.retired).forEach((g: any) => n[g.college] = (n[g.college] || 0) + 1);
console.log(ok ? 'OK' : 'FAILED', 'biggest roster', Math.max(...Object.values(n) as number[]));
