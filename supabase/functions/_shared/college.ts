// College golf as it's really played: schools, not managers' rosters. Every school keeps a roster, sends its best five to an
// event, and the best four scores of the five count each round. Golfers from different managers can be teammates.
import { E, sb, Y, mixed, fmt$, golferRow, insertGolfers, RIVALS, botCeiling } from './common.ts';

export const CAP = 8;        // most golfers a school can carry
export const FILL = 6;       // computer players fill each school to this many, which leaves room for managers' golfers
export const FIVE = 5, COUNT = 4;
export const TEAMS = 30, NAT_IND = 6; // teams in a field; individuals who qualify for the National Championship on their own
export const SHARE = [0.5, 0.2, 0.13, 0.1, 0.07];                      // the team purse, by finishing place
const NILWIN = [25000, 16000, 12000, 10000, 8000, 6000, 5000, 4000, 3000, 2000]; // what a finish adds to the school's NIL fund
const NATWIN = [125000, 75000, 50000, 40000, 30000, 20000, 16000, 14000, 12000, 10000], NATREST = 5000; // the same at the National Championship; the last is for every other team there
// each school keeps its last few lines of money in and out: t what for, a how much, s season, k 'nat' for championship money
const nilLog = (c: any, x: any) => [x, ...(c?.log || [])].slice(0, 14);
export const NAT_NAME = 'National Championship';
export const teamPts = (pos: number, pm = 1) => Math.round((E.PTS[pos - 1] || 3) * pm * 10) / 10; // the same as a golfer's for that place
const sumA = (a: number[]) => a.reduce((x, y) => x + y, 0);

export type Row = { id: string; team: string; scores: number[][] };
// The team leaderboard: each round the four lowest scores count. Ties go to the lower total of the scores that didn't.
export function teamTable(list: Row[], pars: number[]) {
  const by = new Map<string, Row[]>(), par = sumA(pars);
  for (const p of list) if (p.team) (by.get(p.team) || by.set(p.team, []).get(p.team)!).push(p);
  const T = [...by].map(([school, ps]) => {
    let tot = 0, rest = 0; const rounds: number[] = [];
    for (let r = 0; r < Math.max(0, ...ps.map((p) => (p.scores || []).length)); r++) {
      const s = ps.map((p) => p.scores?.[r]).filter((x) => x && x.length).map((x) => sumA(x!) - par).sort((a, b) => a - b), n = sumA(s.slice(0, COUNT));
      rounds.push(n); tot += n; rest += sumA(s.slice(COUNT));
    }
    return { school, tot, rest, rounds, ids: ps.map((p) => p.id), low: Math.min(...ps.map((p) => sumA((p.scores || []).map(sumA)))) };
  });
  T.sort((a, b) => a.tot - b.tot || a.rest - b.rest || a.low - b.low);
  return T.map((t, i) => ({ ...t, pos: i + 1 }));
}

export async function schools(): Promise<Map<string, any>> {
  let { data } = await sb.from('colleges').select('*');
  const have = new Set((data || []).map((c: any) => c.name)), add = E.COLLEGES.filter((c: string) => !have.has(c)).map((name: string) => ({ name }));
  if (add.length) { await sb.from('colleges').upsert(add, { onConflict: 'name', ignoreDuplicates: true }); ({ data } = await sb.from('colleges').select('*')); }
  return new Map((data || []).map((c: any) => [c.name, c]));
}
// everyone on a college roster now, by school
export async function rosters(cols = 'id,name,college,manager_id,career,yr,sk,eq,conf,fatigue,ask,franchise,s_pts') {
  const all: any[] = [];
  for (let i = 0; ; i += 1000) { const { data } = await sb.from('golfers').select(cols).eq('tour', 'col0').eq('retired', false).order('id').range(i, i + 999); all.push(...(data || [])); if (!data || data.length < 1000) break; }
  const by = new Map<string, any[]>(E.COLLEGES.map((c: string) => [c, []]));
  for (const g of all) if (g.college && by.has(g.college)) by.get(g.college)!.push(g);
  return { all, by };
}

// ---- who plays: thirty schools' best fives, and individuals ----
export async function collegeField(ev: any, season: number, entered: Set<string>, news: Record<string, string[]>) {
  const { all, by } = await rosters(), fin = ev.type === 'Finale';
  const { data: cs } = await sb.from('college_seasons').select('*').eq('season', season);
  const sm = new Map((cs || []).map((x: any) => [x.school, x])), rate = (g: any) => E.ratingFor(g, ev.ci), can = (g: any) => !g.manager_id || entered.has(g.id);
  const L = [...by].map(([school, gs]) => {
    const five = gs.filter(can).sort((a, b) => rate(b) - rate(a)).slice(0, FIVE), s: any = sm.get(school);
    return { school, five, ev: s?.ev || 0, pts: Number(s?.pts) || 0, mine: five.some((g) => g.manager_id), str: sumA(five.map(rate)) + (five.length < FIVE ? -500 : 0), rnd: Math.random() };
  }).filter((t) => t.five.length >= COUNT);
  // the National Championship is earned: the top schools by season points. Other weeks, schools with managers' golfers are
  // always there and the rest take turns
  if (fin) L.sort((a, b) => b.pts - a.pts || b.str - a.str); else L.sort((a, b) => Number(b.mine) - Number(a.mine) || a.ev - b.ev || a.rnd - b.rnd);
  const pick = L.slice(0, TEAMS), field: { id: string; managed: boolean; team: string | null }[] = [];
  for (const t of pick) for (const g of t.five) field.push({ id: g.id, managed: !!g.manager_id, team: t.school });
  const inn = new Set(field.map((f) => f.id)), left = all.filter((g) => !inn.has(g.id) && can(g));
  if (fin) {
    const { data: st } = await sb.from('standings').select('golfer_id,pts').eq('tour', 'col0').eq('season', season);
    const pm = new Map((st || []).map((x: any) => [x.golfer_id, Number(x.pts)]));
    left.sort((a, b) => (pm.get(b.id) || 0) - (pm.get(a.id) || 0));
    for (const g of left.slice(0, NAT_IND)) field.push({ id: g.id, managed: !!g.manager_id, team: null });
    for (const g of left.slice(NAT_IND)) if (g.manager_id) (news[g.manager_id] ??= []).push(`${g.name} didn't qualify for the ${NAT_NAME}: ${pick.some((t) => t.school === g.college) ? `he isn't in ${g.college}'s five` : g.college ? `${g.college} finished outside the top ${TEAMS} teams` : 'he has no school yet'}, and the ${NAT_IND} individual places went to golfers with more points.`);
  } else for (const g of left) if (g.manager_id) field.push({ id: g.id, managed: true, team: null });
  return field;
}

// ---- the team result: standings, NIL money for the schools, and each golfer's share ----
export async function teamFinish(ev: any, rows: Row[], pct: number) {
  const pars = E.courseOf(ev).holes.map((h: any) => h.par), purse = Math.round(ev.purse * pct), nat = ev.type === 'Finale';
  const T = teamTable(rows, pars).map((t) => ({ school: t.school, pos: t.pos, tot: t.tot, rounds: t.rounds, ids: t.ids, pts: teamPts(t.pos, ev.pm), pay: Math.round(purse * (SHARE[t.pos - 1] || 0)), each: Math.round(purse * (SHARE[t.pos - 1] || 0) / t.ids.length) }));
  if (!T.length || ev.test) return T;
  const C = await schools(), names = T.map((t) => t.school);
  const { data: old } = await sb.from('college_seasons').select('*').eq('season', ev.season).in('school', names);
  const om = new Map((old || []).map((x: any) => [x.school, x]));
  await sb.from('college_seasons').upsert(T.map((t) => { const o: any = om.get(t.school) || { pts: 0, ev: 0, wins: 0, best: null, natty: false };
    return { season: ev.season, school: t.school, pts: Math.round((Number(o.pts) + t.pts) * 10) / 10, ev: o.ev + 1, wins: o.wins + (t.pos === 1 ? 1 : 0), best: Math.min(o.best || 99, t.pos), natty: o.natty || (nat && t.pos === 1) }; }));
  await sb.from('colleges').upsert(T.map((t) => { const c = C.get(t.school) || { nil: 100000, wins: 0, natties: 0, log: [] }, a = nat ? NATWIN[t.pos - 1] || NATREST : Math.round((NILWIN[t.pos - 1] || 0) * ev.pm);
    return { name: t.school, nil: Number(c.nil) + a, log: a ? nilLog(c, { t: `${t.pos === 1 ? 'Won' : `Finished ${t.pos} at`} the ${ev.name}`, a, s: ev.season, ...(nat ? { k: 'nat' } : {}) }) : c.log || [], wins: c.wins + (t.pos === 1 ? 1 : 0), natties: c.natties + (nat && t.pos === 1 ? 1 : 0) }; }));
  return T;
}

// golfers on somebody's watch list: never cleared out, never the one a full school lets go if there's another
export async function watched() {
  const out = new Set<string>();
  for (let i = 0; ; i += 1000) { const { data, error } = await sb.from('watch').select('golfer_id').order('golfer_id').range(i, i + 999); if (error) throw new Error('watch lists: ' + error.message); for (const x of data || []) out.add(x.golfer_id); if (!data || data.length < 1000) break; }
  return out;
}

// ---- joining a school ----
// Is there a place? A full school lets its weakest computer player go. False only if all eight belong to managers.
export async function joinSchool(id: string, college: string) {
  const { data } = await sb.from('golfers').select('id,manager_id,sk,ask,franchise').eq('tour', 'col0').eq('retired', false).eq('college', college).neq('id', id);
  const gs = (data || []) as any[];
  if (gs.length < CAP) return true;
  const ids = gs.filter((g) => !g.manager_id).map((g) => g.id);
  const { data: of } = ids.length ? await sb.from('offers').select('golfer_id').in('golfer_id', ids).in('status', ['open', 'countered']) : { data: [] };
  const busy = new Set((of || []).map((o: any) => o.golfer_id)), eyes = await watched(), w = (g: any) => E.ovr(g.sk) + (busy.has(g.id) || g.ask || g.franchise ? 200 : 0) + (eyes.has(g.id) ? 100 : 0);
  const out = gs.filter((g) => !g.manager_id).sort((a, b) => w(a) - w(b)).slice(0, gs.length - CAP + 1);
  if (gs.length - out.length >= CAP) return false;
  await sb.from('golfers').update({ retired: true, ask: null, listed_at: null }).in('id', out.map((g) => g.id)).is('manager_id', null);
  return true;
}
// a school's NIL deal comes out of its fund
export async function spendNil(college: string, amt: number, who: string) {
  const { data: w } = await sb.from('world').select('season').maybeSingle(), { data: c } = await sb.from('colleges').select('nil,log').eq('name', college).maybeSingle();
  if (c) await sb.from('colleges').update({ nil: Math.max(0, Number(c.nil) - amt), log: nilLog(c, { t: `Signed ${who}`, a: -amt, s: w?.season }) }).eq('name', college);
}

// ---- recruiting ----
// A junior turning 18 hears from every school that wants him, however many that is (Matthew asked, Dec 31 2026; it was three before). What he's worth
// follows his last junior season's rank, his record and his ratings; what a school can pay follows its NIL fund, so schools that win can outbid the
// rest. Each school makes up its own mind (`keen`): nearly all of them want a star, a handful an ordinary one, and nobody gets fewer than MIN_OFFERS.
// `pledged` is what each school can expect to spend on this class so far (mostly on the juniors it has the best offer in for), so the richest can't
// outbid everyone for everyone.
export const MIN_OFFERS = 3;
// the chance that a school wants a golfer of quality q (0 to 1), by its money against the average (m) and whether he'd make its five
export const keen = (q: number, m: number, no: number) => E.clamp(1.2 * Math.pow(q, 1.5) * E.clamp(Math.pow(chase(m, q), 0.2), 0.7, 1.25) * (no <= FIVE ? 1 : 0.4), 0, 1);
export function makeOffers(g: any, rank: number, n: number, by: Map<string, any[]>, C: Map<string, any>, teamRank: Map<string, number>, pledged = new Map<string, number>()) {
  const q = juniorQ(g, rank, n), top = 1500 + 48500 * q * q, me = E.ovr(g.sk);
  // a full school can still take him if one of its players is a computer player
  const open = E.COLLEGES.filter((c: string) => (by.get(c) || []).filter((x) => x.manager_id).length < CAP);
  const fund = (c: string) => Math.max(0, Number(C.get(c)?.nil ?? 100000) - (pledged.get(c) || 0)), avg = sumA(open.map(fund)) / Math.max(1, open.length) || 1;
  const no = (c: string) => 1 + (by.get(c) || []).filter((x) => E.ovr(x.sk) > me).length, got: string[] = open.filter((c: string) => Math.random() < keen(q, fund(c) / avg, no(c)));
  while (got.length < MIN_OFFERS && got.length < open.length) got.push(draw(open.filter((c: string) => !got.includes(c)), (c) => 1 / (1 + (by.get(c) || []).length))!); // the schools shortest of players
  const list = got.map((college) => {
    const nil = Math.max(500, Math.round(Math.min(top * reach(fund(college) / avg, q) * (0.88 + Math.random() * 0.2), fund(college) * 0.6) / 100) * 100);
    return { college, nil, rank: teamRank.get(college) || null, left: Math.max(0, CAP - (by.get(college) || []).length), no: no(college) };
  }).sort((a, b) => b.nil - a.nil);
  list.forEach((x, i) => pledged.set(x.college, (pledged.get(x.college) || 0) + x.nil * ([0.5, 0.2, 0.1][i] ?? 0.2 / list.length)));
  return list;
}
// how good a recruit he is, 0 to 1: last junior season's rank, his ratings and his wins
export function juniorQ(g: any, rank: number, n: number) {
  return E.clamp(0.55 * (n > 1 ? 1 - (rank - 1) / (n - 1) : 0.5) + 0.25 * E.clamp((E.ovr(g.sk) - 50) / 25, 0, 1) + 0.04 * Math.min(5, g.stats?.wins || 0), 0, 1);
}
// money against the average school's (m) and how good he is (q): how keen a school is, and how much more or less than the going rate it pays
export const chase = (m: number, q: number) => Math.pow(E.clamp(m, 0.2, 4), 4 * q - 0.8);
export const reach = (m: number, q: number) => E.clamp(Math.pow(m, 0.3 + 1.1 * q), 0.6, 2.2);
const draw = (l: string[], f: (c: string) => number): string | null => { if (!l.length) return null; const w = l.map(f); let x = Math.random() * sumA(w), i = 0; while (i < w.length - 1 && (x -= w[i]) > 0) i++; return l[i]; };

// ---- the transfer portal ----
// A managers' college golfer can ask to leave. Schools that would play him bid for a day; he can take a bid or stay. Two moves in a college
// career, one trip into the portal a season, never in his first year, and not at weekends (so it's settled before the National Championship and
// the new season). He plays for his old school until he moves. golfers.offers holds the bids: {tp:1, at, end, next, bids, list}.
// Every school that wants him bids (no limit since Dec 31 2026): half of them at once, the rest in `bids` waves, when the ones already in can raise too.
export const PORTAL = { moves: 2, hours: 24, bids: 7 };
export const portalDay = (d: string) => { const w = new Date(d + 'T12:00:00Z').getUTCDay(); return w >= 1 && w <= 5; };
export function portalNo(g: any, season: number, day: string): string | null {
  if (g.tour !== 'col0' || g.retired) return 'Only college golfers can use the transfer portal.';
  if (!g.college || g.offers) return g.offers?.tp ? "He's already in the portal." : 'He has to pick a college first.';
  if (g.yr <= Y.col) return "He's a freshman. He can use the portal from his second year.";
  if ((g.xfer?.n || 0) >= PORTAL.moves) return `He has already changed schools ${PORTAL.moves} times.`;
  if (g.xfer?.s === season) return "He's already been in the portal this season.";
  if (!portalDay(day)) return 'The portal is open Monday to Friday. It opens again on Monday.';
  return null;
}
// how good he is, 0 to 1: his record and his game. What a school pays follows that and its money; about half of what a new recruit gets.
export function portalQ(g: any) {
  const L = (g.seasons || []).filter((x: any) => x.tour === 'col0').at(-1), pct = L?.rank ? E.clamp(1 - (L.rank - 1) / 290, 0, 1) : 0.4;
  return E.clamp(0.45 * pct + 0.4 * E.clamp((E.ovr(g.sk) - 50) / 28, 0, 1) + 0.03 * Math.min(5, g.stats?.wins || 0), 0, 1);
}
const portalWorth = (q: number, fund: number, avg: number) => Math.max(500, Math.min((1000 + 34000 * q * q) * reach(fund / avg, q), fund * 0.5));
export async function portalMarket(season: number) {
  const C = await schools(), { by } = await rosters('id,name,college,manager_id,sk'); let tr = await teamRanks(season);
  if (tr.size < TEAMS) { const old = await teamRanks(season - 1); if (old.size) tr = old; } // too early in the season to rank anyone
  const fund = (c: string) => Number(C.get(c)?.nil ?? 100000), avg = sumA(E.COLLEGES.map(fund)) / E.COLLEGES.length || 1;
  return { by, tr, fund, avg };
}
// the schools that want him and haven't bid yet. Each one's mind is made up for the whole day (from his id and the time he went in), so a later wave
// doesn't ask the same school twice; nobody gets fewer than MIN_OFFERS. Shuffled, so the best ones don't always come first
export function portalBids(g: any, M: any, got: string[], at: string) {
  const me = E.ovr(g.sk), no = (c: string) => 1 + (M.by.get(c) || []).filter((x: any) => x.id !== g.id && E.ovr(x.sk) > me).length, q = portalQ(g);
  const L = E.COLLEGES.filter((c: string) => c !== g.college && (M.by.get(c) || []).filter((x: any) => x.manager_id).length < CAP);
  const luck = (c: string) => E.mulberry32(E.hash(`${g.id}|${Date.parse(at)}|${c}`))(), odds = new Map<string, number>(L.map((c: string) => [c, keen(q, M.fund(c) / M.avg, no(c))]));
  const want = new Set<string>(L.filter((c: string) => luck(c) < odds.get(c)!));
  for (const c of [...L].sort((a: string, b: string) => luck(a) - odds.get(a)! - (luck(b) - odds.get(b)!))) { if (want.size + got.filter((x) => !want.has(x)).length >= MIN_OFFERS) break; want.add(c); }
  return shuffled([...want].filter((c) => !got.includes(c))).map((c) => { const top = portalWorth(q, M.fund(c), M.avg);
    return { college: c, nil: Math.round(top * (0.6 + Math.random() * 0.25) / 100) * 100, max: Math.round(top * (0.9 + Math.random() * 0.25) / 100) * 100, rank: M.tr.get(c) || null, left: Math.max(0, CAP - (M.by.get(c) || []).length), no: no(c) }; });
}
const shuffled = <T,>(l: T[]) => l.map((x) => [Math.random(), x] as [number, T]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const firstWave = (l: any[]) => l.slice(0, Math.max(2, Math.ceil(l.length / 2))).sort((a, b) => b.nil - a.nil);
// "Duke ($40,000), LSU ($38,000), Texas ($35,000) and 31 more"
export const offerLine = (l: any[], k = 3) => { const s = [...l].sort((a, b) => b.nil - a.nil), more = s.length - k; return s.slice(0, more === 1 ? k + 1 : k).map((o) => `${o.college} (${fmt$(o.nil)})`).join(', ') + (more > 1 ? ` and ${more} more` : ''); };
// Each clock call: schools join the bidding or raise, and a portal whose day is up closes (he stays where he is).
export async function portalTick(season: number, say: (mid: string, t: string) => void) {
  const { data } = await sb.from('golfers').select('id,name,college,manager_id,sk,stats,seasons,offers').eq('tour', 'col0').eq('retired', false).not('offers', 'is', null);
  const now = Date.now(), L = ((data || []) as any[]).filter((g) => g.offers.tp && (now >= Date.parse(g.offers.end) || (g.offers.next && now >= Date.parse(g.offers.next)))); let M: any = null;
  for (const g of L) {
    const o = g.offers, put = (v: any) => sb.from('golfers').update({ offers: v }).eq('id', g.id).eq('offers->>at', o.at).select('id'), tell = (t: string) => { if (g.manager_id) say(g.manager_id, t); };
    if (now >= Date.parse(o.end) || !g.manager_id) { const { data: ok } = await put(null); if (ok?.length) tell(`${g.name}'s day in the transfer portal is up. He stays at ${g.college}.`); continue; }
    M ??= await portalMarket(season);
    const list = o.list.map((x: any) => ({ ...x })), rest = portalBids(g, M, list.map((x: any) => x.college), o.at), n = (o.bids || 0) + 1;
    // everyone is in by the last but one wave, so there's still time to raise
    const add = rest.slice(0, Math.ceil(rest.length / Math.max(1, PORTAL.bids - n))); list.push(...add);
    const top = () => Math.max(0, ...list.map((x: any) => x.nil)), was = top(), up: any[] = [];
    for (const x of shuffled(list.filter((x: any) => !add.includes(x))) as any[]) { const b = top(); if (up.length >= 3) break; if (x.nil < b && x.max >= b * 1.04 && Math.random() < 0.6) { x.nil = Math.round(Math.min(x.max, b * (1.04 + Math.random() * 0.1)) / 100) * 100; up.push(x); } }
    const t = [add.length ? `${add.length === 1 ? 'Another school wants' : `${add.length} more schools want`} ${g.name} in the transfer portal: ${offerLine(add)}.` : '', up.length ? `${offerLine(up)} raised ${up.length > 1 ? 'their offers' : 'its offer'} for ${g.name}.` : '', (add.length || up.length) && top() > was ? `His best offer is now ${fmt$(top())}.` : ''].filter(Boolean).join(' ');
    const next = n < PORTAL.bids ? new Date(now + (45 + Math.random() * 105) * 60e3).toISOString() : null;
    const { data: ok } = await put({ ...o, list: list.sort((x: any, y: any) => y.nil - x.nil), bids: n, next });
    if (ok?.length && t) tell(t);
  }
  return L.length;
}
// where each school finished: by season points
export async function teamRanks(season: number) {
  const { data } = await sb.from('college_seasons').select('school,pts,ev').eq('season', season).gt('ev', 0);
  return new Map<string, number>((data || []).map((x: any) => ({ c: x.school, v: Number(x.pts) })).sort((a: any, b: any) => b.v - a.v).map((x: any, i: number) => [x.c, i + 1]));
}
// A computer freshman class: enough to bring every school up to strength
function freshmen(season: number, n: number, key: string, yrs = [Y.col]) {
  const out: any[] = [];
  for (let k = 0; out.length < n && k < 6; k++) for (const a of E.pool('col0', key + season + '-' + k)) {
    if (out.length >= n) break;
    const yr = yrs.length > 1 ? a.yr + Y.col - 1 : Y.col, sk: any = {};
    for (const x in a.sk) sk[x] = Math.round(E.clamp(a.sk[x] - (yrs.length > 1 ? 0 : (a.yr - 1) * 3.5 + 4), 25, 99));
    out.push({ row: { ...mixed(a), sk, yr, tour: 'col0', college: null }, sec: { ce: botCeiling(sk, yr), peak: a.peak, agg: a.agg } });
  }
  return out;
}
// The best recruits go where the money is, most of the time
function draft(list: any[], need: Map<string, number>, C: Map<string, any>) {
  const out = new Map<any, string>();
  const all = Math.max(1, list.length - 1), avg = sumA([...C.values()].map((c) => Number(c.nil))) / Math.max(1, C.size) || 1; let i = 0;
  for (const g of list) {
    const op = [...need].filter(([, n]) => n > 0).map(([c]) => c); if (!op.length) break;
    // list is best first: the best recruit counts as 0.85, the last as 0.1
    const c = draw(op, (c) => chase(Number(C.get(c)?.nil ?? 100000) / avg, 0.85 - 0.75 * (i / all)))!; i++;
    out.set(g, c); need.set(c, need.get(c)! - 1);
  }
  return out;
}
const chunks = async (l: any[], f: (x: any) => any) => { for (let i = 0; i < l.length; i += 25) await Promise.all(l.slice(i, i + 25).map(f)); };
// Run at the end of a season, once seniors have left and everyone is a year older. `mine` are managers' juniors turning 18
// ({g, rank, n}); computer juniors who turned 18 are on the Collegiate Tour already, with no school.
export async function recruit(season: number, next: number, mine: any[]) {
  const C = await schools(), tr = await teamRanks(season), { all, by } = await rosters('id,name,college,manager_id,career,yr,sk,pool_season');
  const need = new Map<string, number>(E.COLLEGES.map((c: string) => [c, Math.max(0, FILL - by.get(c)!.length)])), want = sumA([...need.values()]);
  // a rival roster's own golfer, or one on somebody's watch list, always finds a school
  const eyes = await watched(), sure = (g: any) => Number(!!g.career || eyes.has(g.id));
  const cpu = all.filter((g) => !g.college && !g.manager_id).sort((a, b) => sure(b) - sure(a) || E.ovr(b.sk) - E.ovr(a.sk));
  const fr = freshmen(next, Math.max(0, want - cpu.length), 'F');
  const D = draft([...cpu, ...fr].sort((a, b) => sure(b) - sure(a) || E.ovr((b.row || b).sk) - E.ovr((a.row || a).sk)), need, C);
  const extra: any[] = [];
  await chunks(cpu, async (g) => {
    let c = D.get(g);
    if (!c && sure(g)) c = [...by].sort((a, b) => a[1].length - b[1].length)[0][0];
    if (c) { await sb.from('golfers').update({ college: c }).eq('id', g.id); by.get(c)!.push(g); } else extra.push(g.id);
  });
  if (extra.length) await sb.from('golfers').update({ retired: true }).in('id', extra);
  const add = fr.filter((f) => D.has(f));
  if (add.length) await insertGolfers(add.map((f) => golferRow({ ...f.row, college: D.get(f) }, { stable: E.pick(RIVALS), career: false, pool_season: next, fatigue: 0, sessions: 0 })), add.map((f) => f.sec));
  for (const f of add) by.get(D.get(f)!)!.push(f.row);
  const lines: { mid: string; t: string }[] = [], at = new Date().toISOString();
  const pledged = new Map<string, number>(); mine.sort((a, b) => juniorQ(b.g, b.rank, b.n) - juniorQ(a.g, a.rank, a.n)); // the best juniors hear first
  await chunks(mine, async ({ g, rank, n }) => {
    const list = makeOffers(g, rank, n, by, C, tr, pledged);
    await sb.from('golfers').update({ offers: { list, at } }).eq('id', g.id);
    lines.push({ mid: g.manager_id, t: `${g.name} turns 18 and the colleges come calling. ${list.length} schools want him: ${offerLine(list)}. Pick one on his Roster page within 2 days, or he takes the best offer.` });
  });
  // the money settles between seasons: most of what a school built up carries over, and all of what it just won at the National Championship
  await chunks([...C.values()], (c) => { const was = Number(c.nil), won = Math.min(was, sumA((c.log || []).filter((x: any) => x.k === 'nat' && x.s === season).map((x: any) => x.a))), nil = Math.round((40000 + 0.6 * (was - won) + won) / 100) * 100;
    return sb.from('colleges').update({ nil, log: nil === was ? c.log || [] : nilLog(c, { t: 'Between seasons', a: nil - was, s: next }) }).eq('name', c.name); });
  return { lines, signed: D.size, made: add.length, cut: extra.length };
}
// computer juniors and college players left behind in past seasons, who no longer play anywhere
// (anyone on a watch list isn't cleared: he joins this season's players instead)
export async function clearLeftovers(season: number) {
  const eyes = await watched(), old: any[] = [];
  for (let i = 0; ; i += 1000) { const { data } = await sb.from('golfers').select('id').in('tour', ['jr', 'col0']).eq('career', false).eq('retired', false).is('manager_id', null).lt('pool_season', season).order('id').range(i, i + 999); old.push(...(data || [])); if (!data || data.length < 1000) break; }
  const keep = old.filter((g) => eyes.has(g.id)).map((g) => g.id), go = old.filter((g) => !eyes.has(g.id)).map((g) => g.id);
  for (let i = 0; i < keep.length; i += 100) await sb.from('golfers').update({ pool_season: season }).in('id', keep.slice(i, i + 100)).is('manager_id', null);
  for (let i = 0; i < go.length; i += 100) await sb.from('golfers').update({ retired: true, ask: null, listed_at: null }).in('id', go.slice(i, i + 100)).is('manager_id', null);
  return go.length;
}
// Once, when team golf arrives mid-season: real rosters for every school, and this week's events in the college format.
export async function collegeSetup(done: string[]) {
  const { data: w } = await sb.from('world').select('season,meta').maybeSingle();
  if (!w || w.meta?.setting_up || w.meta?.col_v1) return;
  const { data: got } = await sb.from('world').update({ meta: { ...w.meta, col_v1: new Date().toISOString() } }).eq('id', 1).is('meta->>col_v1', null).select('id');
  if (!got?.length) return;
  const gone = await clearLeftovers(w.season), C = await schools(), { all, by } = await rosters('id,name,college,manager_id,career,yr,sk');
  // computer players at crowded schools, or with none, move to the short ones
  const spare = all.filter((g) => !g.college && !g.manager_id);
  for (const l of by.values()) { const cpu = l.filter((g) => !g.manager_id).sort((a, b) => E.ovr(a.sk) - E.ovr(b.sk)); while (l.length > FILL && cpu.length) { const g = cpu.shift(); l.splice(l.indexOf(g), 1); spare.push(g); } }
  const need = new Map<string, number>(E.COLLEGES.map((c: string) => [c, Math.max(0, FILL - by.get(c)!.length)])), fr = freshmen(w.season, Math.max(0, sumA([...need.values()]) - spare.length), 'S', [4, 5, 6, 7]);
  const D = draft([...spare, ...fr].sort(() => Math.random() - 0.5), need, C);
  await chunks(spare, (g) => (D.has(g) ? sb.from('golfers').update({ college: D.get(g) }).eq('id', g.id) : null));
  await insertGolfers(fr.filter((f) => D.has(f)).map((f) => golferRow({ ...f.row, college: D.get(f) }, { stable: E.pick(RIVALS), career: false, pool_season: w.season, fatigue: 0, sessions: 0 })), fr.filter((f) => D.has(f)).map((f) => f.sec));
  await sb.from('events').update({ rounds: 3 }).eq('tour', 'col0').eq('status', 'open').neq('type', 'Finale');
  await sb.from('events').update({ name: NAT_NAME }).eq('tour', 'col0').eq('status', 'open').eq('type', 'Finale');
  done.push(`college rosters set: ${gone} leftovers cleared, ${spare.length} moved, ${fr.length} new`);
}
