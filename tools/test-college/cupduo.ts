// Both sides of every World Team Cup match a manager's golfer plays must have their shots kept (rounds 1 and 2). With OUT=file it saves an event for the page.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E } from './src/_shared/common.ts';
// a clock set back to the start of the week, so a Cup is on the calendar
const now0 = Date.now; { const d = new Date().getUTCDay(), back = ((d + 6) % 7) * 864e5; Date.now = () => now0() - back; }
const s = { ...(await settings()), fee_mult: 0 }, done: string[] = []; let bad = 0;
await C.ensureWorld(s, done); DB.managers = ['A', 'B'].map((n) => ({ id: n, name: n, cash: 1e5, news: [] }));
DB.golfers.filter((g) => g.tour === 'p1').slice(0, 14).forEach((g, i) => { g.manager_id = 'AB'[i % 2]; g.career = true; });
const c = DB.events.find((e) => e.tour === 'wc:p1'); console.log('minutes a round', c.round_min, c.late_min, c.break_s);
c.starts_at = new Date(Date.now() - 72e5).toISOString(); await C.lockDue(s, []); const get = () => structuredClone(DB.events.find((e) => e.id === c.id));
for (let r = 0; r < 4; r++) await C.simRound(get());
const e = get(), cup = e.meta.cup, P = DB.event_players.filter((p) => p.event_id === c.id), has = new Set(DB.event_shots.filter((q) => q.event_id === c.id).map((q) => q.golfer_id + q.round + '|' + q.hole));
let n = 0; for (const p of P.filter((p) => p.managed)) for (const r of [0, 1]) { const g = E.cupSides(cup, p.golfer_id, r); if (!g || !g.us.includes(p.golfer_id)) { bad++; continue; } for (const id of [...g.us, ...g.them]) for (let h = 0; h < 18; h++) { n++; if (!has.has(id + r + '|' + h)) bad++; } }
console.log('checked', n, 'missing', bad); if (Deno.env.get('OUT')) Deno.writeTextFileSync(Deno.env.get('OUT')!, JSON.stringify({ e, P: P.map((p) => { const g = DB.golfers.find((x) => x.id === p.golfer_id); return { id: g.id, name: g.name, country: g.country, managed: p.managed, mine: g.manager_id === 'A', stable: g.manager_id, scores: p.scores, team: p.team }; }), S: DB.event_shots.filter((q) => q.event_id === c.id) }));
