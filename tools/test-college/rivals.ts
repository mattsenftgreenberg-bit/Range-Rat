// Computer golfers' training: three sessions a day in all, every one a drill on a single skill, with a coach.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E, maxedOut, trainOnce } from './src/_shared/common.ts';
const s: any = { ...(await settings()), sessions_per_day: 3 }, done: string[] = []; await C.ensureWorld(s, done);
const G = DB.golfers.filter((g) => !g.manager_id && !g.retired), ce = new Map(DB.golfer_secrets.map((x: any) => [x.golfer_id, x.ce])), moved = (a: any, b: any) => E.KEYS.filter((k: string) => Math.abs(a[k] - b[k]) > 1e-9); let bad = 0, up = 0, n = 0;
for (const x of G.slice(0, 300)) { const g = { ...structuredClone(x), ce: ce.get(x.id) }, o = { s: 40, m: 70, l: 50, x: 45 }; for (let i = 0; i < 4; i++) { const full = maxedOut(g, g.ce, 'm'), was = { ...g.sk }, b = E.ovr(g.sk), ok = await C.rivalLesson(g, o, 1, s), m = moved(was, g.sk); if (ok !== i < 3 || m.length > 1 || (m.length && !full && !E.SUB.m.includes(m[0]))) bad++; if (ok) { up += E.ovr(g.sk) - b; n++; } } }
console.log('day lessons', n, 'average lift in overall', (up / n).toFixed(3), 'problems', bad);
{ let g0 = 0; for (const x of G.slice(0, 300)) { const g = structuredClone(x), b = E.ovr(g.sk); trainOnce(g, ce.get(x.id), 'm', 1.2, s); g0 += E.ovr(g.sk) - b; } console.log('a general session would lift', (g0 / 300).toFixed(3)); }
await C.rivalTraining(s, done); console.log(done.at(-1), 'golfers', G.length, 'computer coaches', DB.golfers.filter((g) => g.retired && g.cr?.o && !g.manager_id).length);
