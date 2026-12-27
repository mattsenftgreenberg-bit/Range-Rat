// The Cup's bracket against the pretend database: 32 teams, five rounds, one champion; every round's winners checked by hand from the cards.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings, E } from './src/_shared/common.ts';
const now0 = Date.now; { const d = new Date().getUTCDay(), back = ((d + 6) % 7) * 864e5; Date.now = () => now0() - back; }
const s = { ...(await settings()), fee_mult: 0 }, done: string[] = []; let bad = 0; const warn = (c: boolean, m: string) => { if (!c) { bad++; console.log('!! ' + m); } };
await C.ensureWorld(s, done); DB.managers = ['A', 'B'].map((n) => ({ id: n, name: n, cash: 1e5, news: [] }));
DB.golfers.filter((g) => g.tour === 'p1').slice(0, 24).forEach((g, i) => { g.manager_id = 'AB'[i % 2]; g.career = true; });
const c0 = DB.events.find((e) => e.tour === 'wc:p1'); warn(c0.rounds === 5 && c0.round_min === 18 && !c0.late_min, 'schedule ' + [c0.rounds, c0.round_min, c0.late_min]); const by: any = {}, champs: any = {}, stage = [0, 0, 0, 0, 0, 0];
for (let z = 0; z < 6; z++) {
  const c = { ...structuredClone(c0), id: 'b' + z, season: 7 + z, status: 'open', rounds_done: 0, meta: {}, starts_at: new Date(Date.now() - 36e6).toISOString() }; DB.events.push(c); await C.lockDue(s, done);
  const get = () => structuredClone(DB.events.find((e) => e.id === c.id)), cards = () => new Map(DB.event_players.filter((p) => p.event_id === c.id).map((p) => [p.golfer_id, p.scores || []])), cup = get().meta.cup, T = cup.T;
  warn(T.length === 32 && new Set(T.flatMap((t: any) => t.ids)).size === 128, 'field'); for (let i = 0; i < 32; i += 2) warn(T[i].c !== T[i + 1].c, 'same country in round 1');
  let alive = T.map((_: any, i: number) => i);
  for (let r = 0; r < 5; r++) {
    // half the time a round "crashes" after its cards are saved and is played again
    if (z % 2) { const b = get(); await C.simRound(get()); Object.assign(DB.events.find((e) => e.id === c.id), { rounds_done: b.rounds_done, meta: b.meta }); } await C.simRound(get());
    const cd = cards(), run = E.cupRun(cup, (i: string) => cd.get(i), c.ci), inn = new Set(alive.flatMap((i: number) => T[i].ids)), SH = new Set(DB.event_shots.filter((q) => q.event_id === c.id && q.round === r).map((q) => `${q.golfer_id}|${r}|${q.hole}`));
    for (const [id, sc] of cd) warn((sc as any).length === (inn.has(id) ? r + 1 : (sc as any).length) && (inn.has(id) || (sc as any).length <= r), 'cards');
    const pars = E.COURSES[c.ci].holes.map((h: any) => h.par), nxt: number[] = [];
    for (let i = 0; i < alive.length; i += 2) { const a = alive[i], b = alive[i + 1], t = run.rounds[r][i / 2]; warn(t.a === a && t.b === b && t.win != null, 'draw'); const A = T[a].ids, B = T[b].ids, S = (i: string) => (cd.get(i) as any)[r];
      let x = 0, y = 0; const mt = (p: number[], q: number[]) => { let u = 0, k = 0; while (k < 18 && Math.abs(u) <= 18 - k) { u += Math.sign(q[k] - p[k]); k++; } u > 0 ? x++ : u < 0 ? y++ : (x += .5, y += .5); };
      if (r === 0) A.forEach((g: string, j: number) => mt(S(g), S(B[j]))); else if (r < 3) { for (const [p, q] of [[0, 3], [1, 2]]) { warn(JSON.stringify(S(A[p])) === JSON.stringify(S(A[q])), 'pair card'); mt(S(A[p]), S(B[p])); } } else if (r === 3) { const f = (g: string) => S(g).reduce((n: number, v: number, h: number) => n + (v === 1 || v - pars[h] <= -3 ? 5 : v - pars[h] === -2 ? 3 : v < pars[h] ? 1 : 0), 0); A.forEach((g: string) => x += f(g)); B.forEach((g: string) => y += f(g)); } else { const f = (g: string) => S(g).reduce((n: number, v: number) => n + v, 0); A.forEach((g: string) => y += f(g)); B.forEach((g: string) => x += f(g)); }
      if (x !== y) warn(t.win === (x > y ? a : b), `winner r${r} ${x} ${y}`); else by[r + t.by] = (by[r + t.by] || 0) + 1; nxt.push(t.win);
      const mg = [...A, ...B].filter((g: string) => DB.golfers.find((q) => q.id === g)!.manager_id); for (const g of r >= 2 ? [...A, ...B] : mg) { const m = E.cbSides(cup, run, g, r); for (const q of [...m.us, ...m.them]) for (let h = 0; h < 18; h++) if (!SH.has(`${q}|${r}|${h}`)) { bad++; } } }
    alive = nxt; }
  await C.finalizeDue(s, done); const e = get(), tm = e.meta.teams; warn(e.status === 'final' && tm.length === 32 && tm[0].k === T[alive[0]].k, 'final'); warn(tm.filter((t: any) => t.pos === 17).length === 16 && tm.filter((t: any) => t.pos === 5).length === 4, 'places'); warn(Math.abs(tm.reduce((a: number, t: any) => a + t.pay, 0) - e.purse) < 5, 'purse'); champs[tm[0].n + ' seed ' + T[alive[0]].sd] = 1; tm.forEach((t: any) => { if (T.find((x: any) => x.k === t.k).sd <= 4) stage[t.out]++; });
}
console.log('problems', bad, 'level meetings settled by', by, 'champions', Object.keys(champs), 'how far the top 4 seeds got', stage.join('/')); console.log(DB.cup_legs.map((l) => l.season + ':' + l.teams.slice(0, 5).map((t: any) => t.n + ' ' + t.tot).join(', '))); console.log(DB.managers[0].news.slice(0, 9).map((n: any) => n.t)); console.log(DB.ledger.slice(-4).map((l: any) => l.amount + ' ' + l.note));
if (Deno.env.get('OUT')) { const e = DB.events.find((x) => x.id === 'b0')!; Deno.writeTextFileSync(Deno.env.get('OUT')!, JSON.stringify({ e, P: DB.event_players.filter((p) => p.event_id === 'b0').map((p) => { const g = DB.golfers.find((x) => x.id === p.golfer_id)!; return { id: g.id, name: g.name, country: g.country, managed: p.managed, mine: g.manager_id === 'A', stable: g.manager_id, scores: p.scores, team: p.team, pay: p.pay, pos: p.pos, pos_n: p.pos_n }; }), S: DB.event_shots.filter((q) => q.event_id === 'b0') })); }
