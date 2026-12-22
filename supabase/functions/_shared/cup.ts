// The World Team Cup: Saturday night on the Premier Tour, nations of four. The rules and the scoring are in the engine
// (cupPick, cupScore and friends in js/core.js); this file picks the field, plays the alternate-shot round and pays out.
import { E, sb, cash, addNews, pushTo, fmt$ } from './common.ts';
import { COUNTRIES } from './countries.js';

export const isW = (tour: string) => String(tour).startsWith('wc:');
export const CUP_NAME = 'World Team Cup';
export const CUP_SHARE = [0.35, 0.2, 0.13, 0.1, 0.07, 0.06, 0.05, 0.04]; // of the purse, by finishing place; each nation's four split theirs
const sumA = (a: number[]) => a.reduce((x, y) => x + y, 0);
const ord = (n: number) => n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || [11, 12, 13].includes(n % 100) ? 0 : n % 10]);

export async function lockCup(ev: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked' }).eq('id', ev.id).eq('status', 'open').select('id');
  if (!claimed?.length) return;
  const { data: gs } = await sb.from('golfers').select('id,name,country,tour,manager_id,sk,eq,conf,fatigue,s_pts').in('tour', ['p1', 'p2', 'p3']).eq('retired', false).limit(1000);
  const T = E.cupPick(gs || [], ev.ci, (c: string) => (COUNTRIES as any)[c] || c), gm = new Map((gs || []).map((g: any) => [g.id, g]));
  const cup = { T, r1: E.cupDraw1(T) }, rows: any[] = [];
  for (const t of T) for (const id of t.ids) rows.push({ event_id: ev.id, golfer_id: id, managed: !!gm.get(id)!.manager_id, slot0: Math.floor(Math.random() * 3), team: t.k });
  const { error } = await sb.from('event_players').insert(rows);
  if (error) throw new Error('cup field: ' + error.message);
  await sb.from('events').update({ field: rows.length, meta: { ...(ev.meta || {}), cup } }).eq('id', ev.id);
  // called up: free, automatic, and good to know about
  const by: Record<string, string[]> = {}, ents: any[] = [];
  for (const t of T) for (const id of t.ids) { const g: any = gm.get(id); if (!g.manager_id) continue; (by[g.manager_id] ??= []).push(`${g.name} (${t.n})`); ents.push({ event_id: ev.id, golfer_id: id, manager_id: g.manager_id, status: 'in', fee: 0 }); }
  if (ents.length) await sb.from('entries').upsert(ents);
  for (const mid in by) {
    const l = by[mid], names = l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, msg = `Called up for the ${CUP_NAME}: ${names}.`;
    await addNews(mid, [msg]);
    if (!ev.test) await pushTo(mid, 'start', [`${msg} Starting in a few minutes.`], { tag: 'start-' + ev.id, ttl: 900, url: '#board/' + ev.id }).catch(() => {});
  }
  done.push(`locked ${ev.name}: ${T.length} nations, ${ents.length} managed golfers`);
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
// the draw for round 2, made once round 1 is in the books
export function cupNext(cup: any, players: any[], cards: Map<any, number[]>, ci: number) {
  const c = new Map(players.map((p: any) => [p.g.id, [cards.get(p)]])), S = E.cupScore(cup, (id: string) => c.get(id), ci);
  return { ...cup, r2: E.cupDraw2(cup, S.T.map((x: any) => x.p[0])) };
}
export async function finalizeCup(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const { data: eps } = await sb.from('event_players').select('*').eq('event_id', ev.id), cup = ev.meta.cup, cd = new Map((eps || []).map((p: any) => [p.golfer_id, p.scores || []]));
  const S = E.cupScore(cup, (id: string) => cd.get(id), ev.ci), teams = S.order.map((i: number, n: number) => { const x = S.T[i], pay = Math.round(ev.purse * (CUP_SHARE[n] || 0)); return { k: x.t.k, n: x.t.n, c: x.t.c, pos: n + 1, p: x.p, tot: x.tot, pay, each: Math.round(pay / 4) }; });
  const tm = new Map<string, any>(teams.map((t: any) => [t.k, t]));
  await sb.from('event_players').upsert((eps || []).map((p: any) => { const t = tm.get(p.team); return { event_id: ev.id, golfer_id: p.golfer_id, pos: String(t.pos), pos_n: t.pos, pts: 0, pay: t.each, won: t.pos === 1 }; }));
  await sb.from('events').update({ meta: { ...ev.meta, teams } }).eq('id', ev.id);
  const ids = (eps || []).map((p: any) => p.golfer_id), { data: gs } = await sb.from('golfers').select('id,name,manager_id,stats,conf').in('id', ids), gm = new Map((gs || []).map((g: any) => [g.id, g]));
  const win = teams[0];
  if (!ev.test) await sb.from('cup_champs').upsert({ season: ev.season, nation: win.k, name: win.n, flag: win.c, pts: win.tot, runner: teams[1]?.n || null, golfers: (cup.T.find((t: any) => t.k === win.k)?.ids || []).map((id: string) => ({ id, n: gm.get(id)?.name })) });
  const news: Record<string, string[]> = {};
  for (const p of eps || []) {
    const g: any = gm.get(p.golfer_id); if (!g || (!g.manager_id && p.team !== win.k)) continue;
    const t = tm.get(p.team), X = p.extra || {};
    if (!ev.test) {
      const st = { ...(g.stats || {}) }; st.wcup = (st.wcup || 0) + 1; st.earn = (st.earn || 0) + t.each; st.aces = (st.aces || 0) + (X.aces || 0);
      if (t.pos === 1) st.wcw = [...(st.wcw || []), { s: ev.season, n: t.n }];
      await sb.from('golfers').update({ stats: st, ...(t.pos === 1 ? { conf: Math.max(g.conf || 0, 2) } : {}) }).eq('id', g.id);
    }
    if (!g.manager_id) continue;
    const say = (x: string) => (news[g.manager_id] ??= []).push(x);
    if (ev.test) { say(`${t.n} finished ${ord(t.pos)} with ${g.name} (test event).`); continue; }
    if (t.each > 0) await cash(g.manager_id, t.each, 'prize', `${g.name}: ${t.n} ${ord(t.pos)} at the ${CUP_NAME}`);
    say(t.pos === 1 ? `${t.n} win the ${CUP_NAME}! ${g.name} was in the four and takes ${fmt$(t.each)}.` : `${t.n} finished ${ord(t.pos)} at the ${CUP_NAME} with ${g.name} in the four${t.each ? `: ${fmt$(t.each)} is his share` : ''}.`);
    if (X.aces && s.ace_bonus > 0) { const b = s.ace_bonus * X.aces; await cash(g.manager_id, b, 'bonus', `${g.name}: hole in one at the ${CUP_NAME}`); say(`${g.name} was part of ${X.aces > 1 ? X.aces + ' holes in one' : 'a hole in one'} at the ${CUP_NAME}: ${fmt$(b)} bonus!`); }
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final ${ev.name}: won by ${win.n} with ${win.tot}`);
}
