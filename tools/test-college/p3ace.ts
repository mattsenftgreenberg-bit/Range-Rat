// The Par 3 Challenge's ace jackpot: $100K at every level, and 10 times the entry for games that started before the change.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings } from './src/_shared/common.ts';
const s = { ...(await settings()), fee_mult: 0 }, done: string[] = []; let bad = 0, n = 0; await C.ensureWorld(s, done); DB.managers = [{ id: 'A', name: 'A', cash: 1e8, news: [] }];
const P = DB.golfers.filter((g) => g.tour === 'p1').slice(0, 30); P.forEach((g) => { g.manager_id = 'A'; g.career = true; });
for (let k = 0; k < 10; k++) for (const old of [0, 1]) {
  const fee = [1000, 5000][k % 2], ev: any = { id: `p${k}${old}`, tour: 'da:p1', name: `Par 3 Challenge $${fee / 1000}K`, type: 'Par 3 Challenge', ci: 4, purse: 0, fee, pm: 0, season: 1, week: 0, rounds: 2, rounds_done: 0, round_min: 9, late_min: null, break_s: null, status: 'open', meta: {}, cut_line: null, test: false, cx: null, starts_at: new Date(Date.now() + 60e3).toISOString() };
  DB.events.push(ev); P.forEach((g) => (DB.entries ??= []).push({ event_id: ev.id, golfer_id: g.id, manager_id: 'A', fee, status: 'in' }));
  const get = () => DB.events.find((e) => e.id === ev.id); await C.lockDue({ ...s, deadline_min: 2 }, done); await C.simRound(structuredClone(get())); await C.simRound(structuredClone(get()));
  get().starts_at = old ? '2026-12-31T18:40:00Z' : '2026-12-31T19:00:00Z'; const D0 = Date; (globalThis as any).Date = class extends D0 { constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super('2027-01-02T00:00:00Z'); } static override now() { return D0.parse('2027-01-02T00:00:00Z'); } }; for (let q = 0; q < 4 && get().status !== 'final'; q++) await C.finalizeDue(s, done); globalThis.Date = D0;
  for (const p of DB.event_players.filter((p) => p.event_id === ev.id && p.managed)) { const a = p.scores.flat().filter((x: number) => x === 1).length, w = a * (old ? 10 * fee : 100000); if (a) n++; if (p.extra.bonus !== w || p.pay !== p.extra.prize + w) { bad++; console.log('!!', ev.id, p.extra?.bonus, w, get().status, get().rounds_done); } }
}
console.log('par 3 aces: golfers with an ace', n, 'problems', bad);
