// The World Team Cup: Saturday night on the Premier Tour, nations of four. The rules and the scoring are in the engine
// (cupPick, cupScore and friends in js/core.js); this file picks the field, plays the alternate-shot round and pays out.
import { E, sb, cash, addNews, pushTo, fmt$ } from './common.ts';
import { COUNTRIES } from './countries.js';

export const isW = (tour: string) => String(tour).startsWith('wc:');
export const CUP_NAME = 'World Team Cup';
export const CUP_SHARE = [0.35, 0.2, 0.13, 0.1, 0.07, 0.06, 0.05, 0.04]; // of the purse, by finishing place; each nation's four split theirs
// the finished events of the Cup this season belongs to, before `season`
async function legsOf(season: number) { const L = E.cupLeg(season); const { data, error } = await sb.from('cup_legs').select('season,teams').gte('season', L.from).lt('season', season); if (error) throw new Error('cup legs: ' + error.message); return data || []; }
const sumA = (a: number[]) => a.reduce((x, y) => x + y, 0);
const E_pt = (v: number) => String(Math.round(v * 10) / 10);
const ord = (n: number) => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || [11, 12, 13].includes(n % 100) ? 0 : n % 10]);

export async function lockCup(ev: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked', sim_claim: new Date().toISOString() }).eq('id', ev.id).eq('status', 'open').select('id');
  if (!claimed?.length) return;
  const { data: gs } = await sb.from('golfers').select('id,name,country,tour,manager_id,sk,eq,conf,fatigue,s_pts').in('tour', ['p1', 'p2', 'p3']).eq('retired', false).limit(1000);
  const v2 = (ev.rounds || 4) > 4, T = (v2 ? E.cupPick2 : E.cupPick)(gs || [], ev.ci, (c: string) => (COUNTRIES as any)[c] || c, E.cupPrev(await legsOf(ev.season))), gm = new Map((gs || []).map((g: any) => [g.id, g]));
  const cup = v2 ? { v: 2, T } : { T, r1: E.cupDraw1(T) }, rows: any[] = [];
  for (const t of T) for (const id of t.ids) rows.push({ event_id: ev.id, golfer_id: id, managed: !!gm.get(id)!.manager_id, slot0: Math.floor(Math.random() * 3), team: t.k });
  const { error } = await sb.from('event_players').insert(rows);
  if (error) throw new Error('cup field: ' + error.message);
  await sb.from('events').update({ field: rows.length, meta: { ...(ev.meta || {}), cup } }).eq('id', ev.id);
  // called up: free, automatic, and good to know about
  const by: Record<string, string[]> = {}, ents: any[] = [];
  for (const t of T) for (const id of t.ids) { const g: any = gm.get(id); if (!g.manager_id) continue; (by[g.manager_id] ??= []).push(`${g.name} (${t.n})`); ents.push({ event_id: ev.id, golfer_id: id, manager_id: g.manager_id, status: 'in', fee: 0 }); }
  if (ents.length) await sb.from('entries').upsert(ents);
  for (const mid in by) {
    const l = by[mid], names = l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, msg = `Called up for ${ev.test ? 'a no-money test of ' : ''}the ${CUP_NAME}: ${names}.`;
    await addNews(mid, [msg]);
    if (!ev.test) await pushTo(mid, 'start', [`${msg} Starting in a few minutes.`], { tag: 'start-' + ev.id, ttl: 900, url: '#board/' + ev.id }).catch(() => {});
  }
  done.push(`locked ${ev.name}: ${T.length} teams, ${ents.length} managed golfers`);
}
// Round 2, one hole: partners share a ball and hit in turn. The first of the pair tees off on the odd holes, his partner on the even ones.
export function cupHole(eng: any, cup: any) {
  const h = eng.course.holes[eng.hole], P = new Map(eng.players.map((p: any) => [p.g.id, p])), out = new Map<any, any>();
  for (const t of cup.T) for (const pr of E.cupPairs(t.ids)) {
    const a: any = P.get(pr[eng.hole % 2]), b: any = P.get(pr[1 - (eng.hole % 2)]); if (!a || !b) continue;
    const res = E.playHole(a.g, a.st, h, { wind: E.windOf(eng, a), pressure: eng.hole >= 15, duo: [a, b] });
    for (const p of [a, b]) { E.afterHole(p.g, p.st, h, res); out.set(p, res); }
  }
  return out;
}
// The bracket (rounds > 4): the scorecards so far, worked out by the engine, say who is still in and who plays whom.
export const isB2 = (ev: any) => isW(ev.tour) && ev.meta?.cup?.v === 2;
export function cupState(ev: any, F: any[]) {
  const c = new Map(F.map(({ ep }: any) => [ep.golfer_id, ep.scores || []])), run = E.cupRun(ev.meta.cup, (id: string) => c.get(id), ev.ci), r = ev.rounds_done, ties = (run.rounds[r] || []).filter(Boolean), alive = new Set<string>();
  for (const t of ties) for (const k of [t.a, t.b]) for (const id of ev.meta.cup.T[k].ids) alive.add(id);
  return { run, r, ties, alive };
}
// whose shots to keep: both sides of every match with a manager's golfer in it, and everybody's from the quarterfinals on
export function cupKeep(ev: any, st: any, keep: Set<string>) {
  if (st.r >= 2) return st.alive.forEach((id: string) => keep.add(id));
  for (const id of [...keep]) { const g = E.cbSides(ev.meta.cup, st.run, id, st.r); if (g) [...g.us, ...g.them].forEach((x: string) => keep.add(x)); }
}
// rounds 2 and 3 of the bracket, one hole: every pair shares a ball (round 2) or plays a scramble (round 3)
export function cupPairHole(eng: any, cup: any, st: any) {
  const h = eng.course.holes[eng.hole], P = new Map(eng.players.map((p: any) => [p.g.id, p])), out = new Map<any, any>();
  for (const t of st.ties) for (const k of [t.a, t.b]) for (const pr of E.cbPairs(cup.T[k].ids, st.r)) {
    const o = st.r === 1 ? eng.hole % 2 : 0, a: any = P.get(pr[o]), b: any = P.get(pr[1 - o]); if (!a || !b) continue;
    const res = E.playHole(a.g, a.st, h, { wind: E.windOf(eng, a), pressure: eng.hole >= 15, [st.r === 1 ? 'duo' : 'scr']: [a, b] });
    for (const p of [a, b]) { E.afterHole(p.g, p.st, h, res); out.set(p, res); }
  }
  return out;
}
// the final finished level: the top-rated golfer of each side, sudden death on the 18th. Null if there's a winner already
export function cupPlayoff(eng: any, ev: any, st: any, card: Map<any, number[]>) {
  const t = st.ties[0], T = ev.meta.cup.T, P = new Map<string, any>(eng.players.map((p: any) => [p.g.id, p])), sum = (k: number) => T[k].ids.reduce((a: number, id: string) => a + sumA(card.get(P.get(id))!), 0);
  if (sum(t.a) !== sum(t.b)) return null;
  const top = (k: number) => T[k].ids.map((id: string) => P.get(id)).sort((x: any, y: any) => E.ratingFor(y.g, ev.ci) - E.ratingFor(x.g, ev.ci))[0];
  return E.suddenDeath({ ...eng, players: [top(t.a), top(t.b)].map((p: any) => ({ ...p, evPar: 0, cut: false })) });
}
const B2 = { pos: [17, 9, 5, 3, 2, 1], share: [0, 0, 0.055, 0.115, 0.2, 0.35], went: ['lost in the round of 32', 'lost in the round of 16', 'lost in the quarterfinals', 'lost in the semifinals', 'lost in the final', 'won it'] };
// the draw for round 2, made once round 1 is in the books
export function cupNext(cup: any, players: any[], cards: Map<any, number[]>, ci: number) {
  const c = new Map(players.map((p: any) => [p.g.id, [cards.get(p)]])), S = E.cupScore(cup, (id: string) => c.get(id), ci);
  return { ...cup, r2: E.cupDraw2(cup, S.T.map((x: any) => x.p[0])) };
}
export async function finalizeCup(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const { data: eps } = await sb.from('event_players').select('*').eq('event_id', ev.id), cup = ev.meta.cup, cd = new Map((eps || []).map((p: any) => [p.golfer_id, p.scores || []]));
  const b2 = cup.v === 2, run = b2 ? E.cupRun(cup, (id: string) => cd.get(id), ev.ci, ev.meta.playoff) : null, S = b2 ? null : E.cupScore(cup, (id: string) => cd.get(id), ev.ci), ids4 = new Map(cup.T.map((t: any) => [t.k, t.ids]));
  if (b2 && run.champ == null) throw new Error('cup: no champion yet');
  // the bracket: a place, a prize and points towards the three-event Cup, by how far each team got
  const teams = b2 ? cup.T.map((t: any, i: number) => { const g = run.out[i] ?? 5, pay = Math.round(ev.purse * B2.share[g]); return { k: t.k, n: t.n, c: t.c, pos: B2.pos[g], tot: E.CB_PTS[g], out: g, pay, each: Math.round(pay / 4) }; }).sort((x: any, y: any) => x.pos - y.pos)
    : S.order.map((i: number, n: number) => { const x = S.T[i], pay = Math.round(ev.purse * (CUP_SHARE[n] || 0)); return { k: x.t.k, n: x.t.n, c: x.t.c, pos: n + 1, p: x.p, tot: x.tot, pay, each: Math.round(pay / 4) }; });
  const tm = new Map<string, any>(teams.map((t: any) => [t.k, t]));
  await sb.from('event_players').upsert((eps || []).map((p: any) => { const t = tm.get(p.team); return { event_id: ev.id, golfer_id: p.golfer_id, pos: (b2 && t.pos > 2 ? 'T' : '') + t.pos, pos_n: t.pos, pts: 0, pay: t.each, won: t.pos === 1 }; }));
  await sb.from('events').update({ meta: { ...ev.meta, teams } }).eq('id', ev.id);
  const ids = (eps || []).map((p: any) => p.golfer_id), { data: gs } = await sb.from('golfers').select('id,name,manager_id,stats,conf').in('id', ids), gm = new Map((gs || []).map((g: any) => [g.id, g]));
  const news: Record<string, string[]> = {};
  const win = teams[0], L = E.cupLeg(ev.season), last = L.leg === 3;
  // this event's points join the overall table; after the third event its leader is the champion nation
  let table: any[] = [], champ: any = null, each = 0, crew = new Set<string>();
  if (!ev.test) {
    const mine = teams.map((t: any) => ({ k: t.k, n: t.n, c: t.c, pos: t.pos, tot: t.tot, ids: ids4.get(t.k) }));
    const { error } = await sb.from('cup_legs').upsert({ season: ev.season, series: L.series, leg: L.leg, event_id: ev.id, teams: mine }); if (error) throw new Error('cup leg: ' + error.message);
    table = E.cupTable([...await legsOf(ev.season), { season: ev.season, teams: mine }]);
    if (last) { champ = table[0]; crew = new Set(champ.ids); each = Math.round((s.cup_bonus || 0) / crew.size); }
  }
  if (champ) {
    // everyone who played for the champions in any of the three events shares the title
    const { data: cg } = await sb.from('golfers').select('id,name,manager_id,stats').in('id', champ.ids);
    await sb.from('cup_champs').upsert({ season: ev.season, series: L.series, nation: champ.k, name: champ.n, flag: champ.c, pts: champ.tot, runner: table[1]?.n || null, golfers: (cg || []).map((g: any) => ({ id: g.id, n: g.name })) });
    for (const g of cg || []) { if (!gm.has(g.id)) { const st = { ...(g.stats || {}) }; st.wcw = [...(st.wcw || []), { s: ev.season, n: champ.n }]; st.earn = (st.earn || 0) + each; await sb.from('golfers').update({ stats: st }).eq('id', g.id); }
      if (!g.manager_id) continue;
      if (each > 0) await cash(g.manager_id, each, 'prize', `${g.name}: ${CUP_NAME} champions with ${champ.n}, winners' bonus`);
      (news[g.manager_id] ??= []).push(`${champ.n} are ${CUP_NAME} champions, with ${E_pt(champ.tot)} points over three events. ${g.name} has the title on his record${each > 0 ? ` and gets ${fmt$(each)} of the winners' bonus` : ''}.`); }
  }
  for (const p of eps || []) {
    const g: any = gm.get(p.golfer_id); if (!g || (!g.manager_id && p.team !== win.k && !crew.has(g.id))) continue;
    const t = tm.get(p.team), X = p.extra || {};
    if (!ev.test) {
      const st = { ...(g.stats || {}) }; st.wcup = (st.wcup || 0) + 1; st.earn = (st.earn || 0) + t.each; st.aces = (st.aces || 0) + (X.aces || 0);
      if (t.pos === 1) st.wce = [...(st.wce || []), { s: ev.season, n: t.n }];
      if (crew.has(g.id)) { st.wcw = [...(st.wcw || []), { s: ev.season, n: champ.n }]; st.earn += each; }
      await sb.from('golfers').update({ stats: st, ...(t.pos === 1 ? { conf: Math.max(g.conf || 0, 2) } : {}) }).eq('id', g.id);
    }
    if (!g.manager_id) continue;
    const say = (x: string) => (news[g.manager_id] ??= []).push(x);
    if (ev.test) { say(`${t.n} ${b2 ? B2.went[t.out] : 'finished ' + ord(t.pos)} with ${g.name} (test event).`); continue; }
    if (t.each > 0) await cash(g.manager_id, t.each, 'prize', `${g.name}: ${t.n} ${b2 ? (t.out === 5 ? 'won' : t.out === 4 ? 'reached the final of' : t.out === 3 ? 'reached the semifinals of' : 'reached the quarterfinals of') : ord(t.pos) + ' at'} the ${CUP_NAME}`);
    const ov = table.findIndex((x: any) => x.k === t.k), after = ov < 0 || last ? '' : ` ${t.n} are ${ord(ov + 1)} overall with ${3 - L.leg} event${L.leg === 2 ? '' : 's'} to go.`;
    say((t.pos === 1 ? `${t.n} win event ${L.leg} of the ${CUP_NAME}! ${g.name} was in the four and takes ${fmt$(t.each)}.` : `${t.n} ${b2 ? B2.went[t.out] + ' of' : 'finished ' + ord(t.pos) + ' at'} the ${CUP_NAME} with ${g.name} in the four${t.each ? `: ${fmt$(t.each)} is his share` : ''}.`) + after);
    if (X.aces && s.ace_bonus > 0) { const b = s.ace_bonus * X.aces; await cash(g.manager_id, b, 'bonus', `${g.name}: hole in one at the ${CUP_NAME}`); say(`${g.name} was part of ${X.aces > 1 ? X.aces + ' holes in one' : 'a hole in one'} at the ${CUP_NAME}: ${fmt$(b)} bonus!`); }
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final ${ev.name}: won by ${win.n}${b2 ? '' : ' with ' + win.tot}${champ ? `; champions ${champ.n} with ${champ.tot}` : ''}`);
}
