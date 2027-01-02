// The world's timekeeper. pg_cron calls this every 20 seconds with the clock secret.
// Each call does whatever is due, oldest first, inside a small time budget:
// set up the world, lock fields at the entry deadline, play rounds, pay out finished events,
// run the daily refresh at midnight New York time, and close the season at the end of each month.
import { land } from '../_shared/land.js';
import { CUP_NAME, cupHole, cupKeep, cupNext, cupPairHole, cupPlayoff, cupState, finalizeCup, isB2, isW, lockCup } from '../_shared/cup.ts';
import { NAT_NAME, clearLeftovers, collegeField, collegeSetup, joinSchool, portalTick, recruit, spendNil, teamFinish } from '../_shared/college.ts';
import {
  sb, E, settings, clockSecretOk, json, CORS, etParts, etDate, etInstant, uniqueName, TORDER, RIVALS, rawCo, coLift, coachRatings,
  fairPrice, coachValue, fameOf, pBook, golferRow, insertGolfers, marketProspect, valueOf, canSell, saleChanceDay, cash, addNews, pushTo,
  addSkill, trainOnce, fmt$, lesson, logTrain, ageOf, classOf, seasonal, Y, aiWorth, aiAsk, r500, dayMood, worthOf, botCeiling, coMult, rosterFull, notifyWatchers,
  styleOf, styleLikes, rivalNeeds, rivalFit, relOf, relBump, scoutReport, publicWorth, FRANCHISE, rivalWill, conBonus,
  mixed, trainWhat, maxedOut } from '../_shared/common.ts';

E.setShaped(true); E.setTrees(true); E.setLand(land(E.COURSES)); // full shots run out over the real shape of the ground
// what the page needs to draw a flight among the trees: its bend, its height if it isn't the usual one, and what it hit (solid in core.js)
const air = (x: any) => ({ ...(x.b !== undefined ? { b: x.b } : {}), ...(x.ap ? { ap: x.ap } : {}), ...(x.tr ? { tr: x.tr } : {}) });
const ZONE = Math.round(E.FIELD * 0.2);
const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
// A season is one week, Monday to Sunday; Sunday is the Finale.
const weekEnd = (start: string) => { const d = new Date(Date.parse(start + 'T12:00:00Z')); d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7)); return d.toISOString().slice(0, 10); };
const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const stam = (g: any) => E.clamp(5 - Math.round((g.fatigue || 0) / 20), 0, 5);
const binom = (n: number, p: number) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };
function shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sumA = (a: number[]) => a.reduce((x, y) => x + y, 0);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (!(await clockSecretOk(req))) return json({ error: 'forbidden' }, 403);
  const t0 = performance.now(), done: string[] = [];
  // the round runner: a second, faster schedule that only plays rounds (one per call keeps it inside the CPU limit)
  const body = await req.json().catch(() => ({}));
  if (body?.sim) {
    try { const did = await simNext(null, done); return json({ ok: true, did, done, ms: Math.round(performance.now() - t0) }); }
    catch (e) { return json({ ok: false, error: String((e as any)?.message || e), done }, 500); }
  }
  try {
    const s = await settings();
    await ensureWorld(s, done);
    await scheduleQuick(s, done);
    await scheduleMatch(s, done);
    await scheduleDouble(s, done);
    await scheduleTeam(s, done);
    await topUpSeason(s, done);
    await collegeSetup(done);
    await hourly(s, done);
    await recordsTick(done);
    await featsCatchup(done);
    await offersTick(s, done);
    await portals(done);
    await backfillStats(done);
    await healLocks(done);
    const set = await lockDue(s, done);
    if (!set) await simNext(s, done); // one round per call keeps each call well inside its time limit (the round runner plays them too)
    await finalizeDue(s, done, set ? 1 : 2);
    await dailyIfDue(s, done);
    await missedDrills(s, done);
    await recapsDue(done);
    await dedupeNames(done);
    await restoreCoachesV1(done);
    await fillCoachRatings(done);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error)?.message || e), done }, 500);
  }
  return json({ ok: true, done, ms: Math.round(performance.now() - t0) });
});

// ---------- world setup ----------
function aiCoachRow(seed: number, L: number) {
  const r = E.mulberry32(E.hash('aic-' + seed)), c = r() < 0.34 ? 'US' : E.CN[Math.floor(r() * E.CN.length)], N = E.NAMES[c];
  const name = N[0][Math.floor(r() * N[0].length)] + ' ' + N[1][Math.floor(r() * N[1].length)];
  const best = ['p1', 'p1', 'p2', 'c1', 'p2', 'p3', 'p1', 'c2'][Math.floor(r() * 8)];
  const peak = Math.round(({ p1: 78, c1: 74, p2: 73, c2: 69, p3: 68 } as any)[best] + E.gaussR(r) * 4);
  const wins = Math.round(({ p1: 4, c1: 5, p2: 3, c2: 3, p3: 2 } as any)[best] * r() * r() * 3), titles = r() < 0.2 ? 1 + Math.floor(r() * 2) : 0;
  const raw = rawCo('ai' + seed), co = coLift(raw, peak), price = Math.max(250, Math.round(fairPrice(co, { wins, titles, best }) * (0.75 + r() * 0.6) / 50) * 50);
  const given = Math.floor(r() * 400), sk = E.rollProspect(peak).sk;
  return {
    row: golferRow({ name, country: c, sk, tour: best, yr: Y.last }, {
      stable: RIVALS[Math.floor(r() * RIVALS.length)], retired: true, career: false, ret_age: 48 + Math.floor(r() * 24), best: peak, sessions: 0,
      stats: { ev: 0, cuts: 0, wins, top10: 0, earn: Math.round(E.TOURS[best].purse * (0.05 + r() * 0.4) * (4 + r() * 14) / 1000) * 1000, rounds: 0, par: 0, low: null },
      trophies: Array.from({ length: titles }, (_, i) => ({ s: i + 1, n: E.TOURS[best].name + ' season title', t: best, title: true })),
      cr: { price, left: L, earn: Math.round(given * price * 0.8), given, own: 0, last: null, o: co },
    }),
    sec: { ce: sk, peak: 1, agg: 0, co: raw },
  };
}
// Tour regulars. Junior and college regulars are a fresh crop each season; pro and senior regulars stay.
async function fixedPools(season: number, tours: string[]) {
  const rows: any[] = [], secs: any[] = [];
  for (const tour of tours) {
    if (tour === 'jr') {
      // juniors, 15 to 17, a little behind college freshmen
      E.pool('col0', 'J' + season).forEach((a: any, i: number) => {
        const yr = 1 + (i % 3), sk: any = {};
        for (const k in a.sk) sk[k] = Math.round(E.clamp(a.sk[k] - (a.yr - 1) * 3.5 - 10 + (yr - 1) * 2.5, 25, 99));
        rows.push(golferRow({ ...mixed(a), college: null, sk, tour, yr }, { stable: E.pick(RIVALS), career: false, pool_season: season, fatigue: 0, sessions: 0 }));
        secs.push({ ce: botCeiling(sk, yr), peak: a.peak, agg: a.agg });
      });
      continue;
    }
    const col = E.isCol(tour);
    for (const a of E.pool(tour, season)) {
      rows.push(golferRow({ ...a, tour, yr: col ? a.yr + 3 : tour === 'c1' || tour === 'c2' ? Y.sen + Math.floor(Math.random() * (Y.last - Y.sen + 1)) : Y.pro + Math.floor(Math.random() * (Y.sen - Y.pro)) }, { stable: E.pick(RIVALS), career: false, pool_season: col ? season : null, fatigue: 0, sessions: 0 }));
      secs.push({ ce: botCeiling(a.sk, rows[rows.length - 1].yr), peak: a.peak, agg: a.agg });
    }
  }
  await insertGolfers(rows, secs);
}
// The Junior and Collegiate regulars are classes that move on together, like the managers' golfers:
// each class ages a year and improves, the best junior seniors go to college as freshmen,
// college seniors graduate (they stay in past results but stop playing), and a new class of 15-year-olds arrives.
async function advanceBots(season: number, next: number) {
  const get = async (tour: string) => ((await sb.from('golfers').select('id,sk,yr').eq('tour', tour).eq('career', false).eq('retired', false).is('manager_id', null).eq('pool_season', season)).data || []) as any[];
  const jr = await get('jr'), col = await get('col0');
  const grow = (sk: any, d: number) => { const o: any = {}; for (const k in sk) o[k] = Math.round(E.clamp(sk[k] + d, 5, 99)); return o; };
  const ups: { id: string; upd: any }[] = [];
  // (no growth here any more: rival juniors and college players train every day, like managers' golfers)
  for (const yr of [4, 5, 6]) for (const g of col.filter((g) => g.yr === yr)) ups.push({ id: g.id, upd: { yr: yr + 1, sk: grow(g.sk, 0), pool_season: next } });
  for (const yr of [1, 2]) for (const g of jr.filter((g) => g.yr === yr)) ups.push({ id: g.id, upd: { yr: yr + 1, sk: grow(g.sk, 0), pool_season: next } });
  const seniors = jr.filter((g) => g.yr === 3);
  for (const g of seniors) ups.push({ id: g.id, upd: { tour: 'col0', yr: 4, sk: grow(g.sk, 0), pool_season: next, college: null } }); // recruit() finds them schools
  for (let i = 0; i < ups.length; i += 25) await Promise.all(ups.slice(i, i + 25).map((u) => sb.from('golfers').update(u.upd).eq('id', u.id)));
  // the new freshman class on the Junior Tour
  const rows: any[] = [], secs: any[] = [];
  E.pool('col0', 'J' + next).filter((_: any, i: number) => i % 3 === 0).forEach((a: any) => {
    const sk: any = {}; for (const k in a.sk) sk[k] = Math.round(E.clamp(a.sk[k] - (a.yr - 1) * 3.5 - 10, 25, 99));
    rows.push(golferRow({ ...mixed(a), college: null, sk, tour: 'jr', yr: 1 }, { stable: E.pick(RIVALS), career: false, pool_season: next, fatigue: 0, sessions: 0 }));
    secs.push({ ce: botCeiling(sk, 1), peak: a.peak, agg: a.agg });
  });
  await insertGolfers(rows, secs);
}
async function ensureWorld(s: any, done: string[]) {
  const { data: w } = await sb.from('world').select('*').maybeSingle();
  if (w) return w;
  const start = etDate(), end = weekEnd(start);
  const { data: claimed, error } = await sb.from('world').insert({ season: 1, season_start: start, season_end: end, meta: { setting_up: true } }).select('id');
  if (error || !claimed?.length) return null; // another call is setting up
  await fixedPools(1, TORDER);
  const coaches = Array.from({ length: 14 }, () => aiCoachRow(Math.floor(Math.random() * 1e9), s.lessons_per_day));
  await insertGolfers(coaches.map((c) => c.row), coaches.map((c) => c.sec));
  await scheduleSeason(s, 1, start, end);
  await sb.from('world').update({ meta: {} }).eq('id', 1);
  done.push('world created');
  return null;
}

// ---------- the calendar ----------
// courses 0-3 are the everyday ones (3, Crown Point, joined them in Dec 2026); each major has a course of its own (MAJOR_AT in the engine)
const BASE_COURSES = 4;
const CUP_CI = 10; // the World Team Cup is always at Auld Grey Links
const FINALE_CI = 9; // the Premier Tour Finale is always at Cormorant Cliffs
const CROWN = ['Crown Point Classic', 'Red Mesa Invitational', 'Crown Point Open'];
// every tour's major: Wednesday night, on its own course, with a bigger purse and more points
// The four majors (Premier Tour only, one each Wednesday, in turn by season): a golfer's wins are kept under these names
export const MAJORS = ['The Crown Jewel', 'The National Open', 'The Links Championship', "The Players' Cup"];
const majorName = (season: number) => MAJORS[((season - 2) % 4 + 4) % 4]; // in turn from season 2 (the old Premier Tour Signature events were renamed to match)
function majorOf(tour: string, season: number) {
  const T = E.TOURS[tour], mult = 2;
  return { name: majorName(season), ci: (E.MAJOR_AT as any)[majorName(season)] ?? 3, type: 'Major', purse: Math.round(T.purse * mult / 1000) * 1000, fee: Math.round(T.fee * Math.pow(mult, 1.3) / 50) * 50, pm: 1.4 };
}
// One event per tour every night of the season (weeknights only if `weekends` is off), 6 to 10pm New York time.
// Fills any night a tour has no event yet, so it also tops up a season already under way. The last night is the Finale.
// rounds 3 and 4 of a tour event with a cut are played in twos, so their holes get longer
const BREAK_S = 45; // seconds before rounds 3 and 4, while the pairings go up
const lateMin = (s: any) => Math.max(Number(s.round_min), Number(s.late_min) || 0);
// seconds from the first tee shot to the end of the last round
const regSecs = (ev: any, s: any) => { if (E.lmsGrp(ev)) return E.lmsEnd(ev); const a = Number(ev.round_min || s.round_min), b = Number(ev.late_min || a), n = ev.rounds || 4; if (n > 4) return n * a * 60 + (n - 1) * (Number(ev.break_s) || 0); return (Math.min(n, 2) * a + Math.max(0, n - 2) * b) * 60 * E.holesIn(ev) / 18 + Math.max(0, n - 2) * (Number(ev.break_s) || 0); };
async function scheduleSeason(s: any, season: number, start: string, end: string) {
  const days: { y: number; m: number; d: number }[] = [];
  for (let t = Date.parse(start + 'T12:00:00Z'); t <= Date.parse(end + 'T12:00:00Z'); t += 864e5) {
    const d = new Date(t), wd = d.getUTCDay();
    if (wd >= 0) days.push({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() });
  }
  if (!days.length) return 0;
  const { data: have } = await sb.from('events').select('tour,starts_at').eq('season', season).eq('test', false).not('tour', 'like', 'qf%');
  const got = new Set((have || []).map((e: any) => e.tour + '|' + etDate(new Date(e.starts_at))));
  const hours: number[] = s.hours, cutoff = Date.now() + (s.deadline_min + 10) * 60e3, rows: any[] = [];
  TORDER.forEach((tour, ti) => {
    days.forEach((dd, k) => {
      if (got.has(tour + '|' + iso(dd.y, dd.m, dd.d)) || got.has('wc:' + tour + '|' + iso(dd.y, dd.m, dd.d))) return;
      const last = k === days.length - 1, wed = new Date(Date.UTC(dd.y, dd.m - 1, dd.d)).getUTCDay() === 3;
      let c: any = last ? E.calendar(tour, season).at(-1) : E.calendar(tour, season * 100 + Math.floor(k / 7))[k % 7];
      // one major a week, Premier Tour only, always on Wednesday; the old random "Signature" weeks become standard events
      if (!last && wed && tour === 'p1') c = majorOf(tour, season);
      else if (c.type === 'Signature') { const T = E.TOURS[tour]; c = { ...c, type: 'Standard', purse: T.purse, fee: T.fee, pm: 1 }; }
      // the calendar itself only knows courses 0-2 (the solo game shares it), so one regular event in four moves to Crown Point here
      if (!last && c.type !== 'Major' && (k + ti + season) % 4 === 3) c = { ...c, ci: 3, name: CROWN[Math.floor((k + ti + season) / 4) % 3] };
      if (last && tour === 'p1') c = { ...c, ci: FINALE_CI };
      if (last && E.isCol(tour)) c = { ...c, name: NAT_NAME };
      // Saturday on the Premier Tour is the World Team Cup, in place of the usual event
      const cupDay = tour === 'p1' && !last && s.cup_on && new Date(Date.UTC(dd.y, dd.m - 1, dd.d)).getUTCDay() === 6;
      if (cupDay) c = { ...c, ci: CUP_CI, name: CUP_NAME, type: 'Cup', purse: s.cup_purse, fee: 0, pm: 0 };
      const at = etInstant(dd.y, dd.m, dd.d, hours[(ti + k) % hours.length]);
      if (at.getTime() < cutoff) return;
      rows.push({ tour: cupDay ? 'wc:p1' : tour, season, week: k + 1, name: c.name, ci: c.ci, type: c.type, purse: Math.round(c.purse * s.purse_mult), fee: Math.round(c.fee * s.fee_mult), pm: c.pm, starts_at: at.toISOString(), // every hole of the Cup is long enough to watch both sides
        round_min: cupDay ? 2 * s.round_min : s.round_min, late_min: cupDay ? null : !E.isCol(tour) ? lateMin(s) : null, break_s: !E.isCol(tour) ? BREAK_S : null,
        // college events are 54 holes, and the National Championship 72
        rounds: cupDay ? 5 : E.isCol(tour) && !last ? 3 : 4 }); // the Cup is a bracket of five rounds
    });
  });
  if (rows.length) { const { error } = await sb.from('events').upsert(rows, { onConflict: 'tour,starts_at', ignoreDuplicates: true }); if (error) throw new Error('schedule: ' + error.message); }
  return rows.length;
}
// Keeps the current season's calendar full (new nights, or a schedule change from the admin page).
async function topUpSeason(s: any, done: string[]) {
  const { data: w } = await sb.from('world').select('*').maybeSingle();
  if (!w || w.meta?.setting_up) return;
  const stamp = `wk|${w.season}|${(s.hours || []).join(',')}`;
  if (w.meta?.sched === stamp && Date.now() - Date.parse(w.meta?.sched_at || 0) < 6 * 3600e3) return;
  const { count: jr } = await sb.from('golfers').select('id', { count: 'exact', head: true }).eq('tour', 'jr').eq('pool_season', w.season);
  if (!jr) { await fixedPools(w.season, ['jr']); done.push('junior regulars created'); }
  const n = await scheduleSeason(s, w.season, etDate() > w.season_start ? etDate() : w.season_start, w.season_end);
  await sb.from('world').update({ meta: { ...w.meta, sched: stamp, sched_at: new Date().toISOString() } }).eq('id', 1);
  if (n) done.push(`scheduled ${n} tour events`);
}

// ---------- Quick-Fire Opens ----------
// A two-round, no-cut event every `qf_every_min` minutes, all day. Open to any golfer, entered by hand only.
// One Quick-Fire Open per level, all teeing off together: college (all three conferences), then each pro and senior tour.
// Their tour is written 'qf:<level>', e.g. 'qf:col' or 'qf:p1'.
const QT = ['jr', 'col', 'p3', 'p2', 'p1', 'c2', 'c1'];
// Each level's base pot follows the main tours: the college pot is `qf_base`, the others scale by their tour purse.
const qfBase = (s: any, lv: string) => Math.round(s.qf_base * E.TOURS[lv === 'col' ? 'col0' : lv].purse / E.TOURS.col0.purse / 1000) * 1000;
// Double Up: same two rounds and full field as a Quick-Fire, three buy-ins per level ('da:', 'db:', 'dc:'):
// finish in the top `du_places` (ties included) and the entry fee comes back doubled.
const DU = ['da', 'db', 'dc'] as const;
const isD = (tour: string) => /^d[abc]:/.test(String(tour));
// juniors play only the smallest buy-in, college players the two smaller ones, pros all three
export const duOk = (lv: string, k: string) => (lv === 'jr' ? k === 'da' : lv === 'col' ? k !== 'dc' : true);
const duFee = (s: any, k: string) => Number(s['du_fee_' + k.slice(1)] ?? { a: 5000, b: 25000, c: 150000 }[k.slice(1)]);
const feeShort = (fee: number) => (fee >= 1000 && fee % 1000 === 0 ? fmt$(fee).replace(/,000$/, 'K') : fmt$(fee));
// The daily special (Dec 20 2026): the 'da:'/'db:'/'dc:' events are one format a day, New York time, on a fixed weekly schedule.
// Sunday Shootout, Monday Double Up, Tuesday Last Man Standing (Triple Up until Dec 29 2026), Wednesday Winner Take All, Thursday Par 3 Challenge,
// Friday Double Up, Saturday Skins. Winner Take All and Skins have 20-golfer fields and a fifth of the usual buy-in.
const P3_FLAT = Date.parse('2026-12-31T19:00:00Z'); // the Par 3 Challenge's ace jackpot was 10x the entry before this (the page has the same date in p3Ace)
export const DAILY_FMT = ['Shootout', 'Double Up', E.LMS, 'Winner Take All', 'Par 3 Challenge', 'Double Up', 'Skins'];
const ALL_FMT = [...DAILY_FMT, 'Triple Up'];
// formats with Double Up's three buy-ins instead of one per level
const TIERED = (t: string) => t === 'Double Up' || t === E.LMS;
const SMALL_FMT = (t: string) => t === 'Winner Take All' || t === 'Skins';
const PAR3_CI = 4;
const fmtOn = (at: string | Date) => DAILY_FMT[new Date(etDate(new Date(at)) + 'T12:00:00Z').getUTCDay()];
// one buy-in per level for every format: $1K for juniors up to $10K on the Premier Tour (settings dx_fee_<level>)
const DX_FEE: Record<string, number> = { jr: 1000, col: 2000, p3: 3000, p2: 5000, p1: 10000, c2: 3000, c1: 5000 };
const dxFee = (s: any, lv: string) => Number(s['dx_fee_' + lv] ?? DX_FEE[lv] ?? 5000);
// flatter prize splits than the tour's, so a special never pays like a night's tour event
const DX_SH: Record<number, number[]> = { 10: [20, 15, 12, 10, 9, 8, 7, 7, 6, 6], 15: [17, 12.5, 10, 8.5, 7.5, 6.5, 6, 5.5, 5, 4.5, 4, 3.5, 3.5, 3, 3] };
const ordN = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const LMS_LATE = 22.5, LMS_BRK = 15; // the last three play the last two holes together: 75 seconds a hole, 15 to set each one up
const dxField = (t: string) => (t === E.LMS ? E.LMS_N : SMALL_FMT(t) ? 20 : E.FIELD);
const duName = (fee: number, t = 'Double Up') => `${t} ${feeShort(fee)}`;
const isQ = (tour: string) => String(tour).startsWith('qf') || isD(tour);
const qLevel = (tour: string) => String(tour).split(':')[1] || '';
// (match play has its own pace: its hole times are worked out from a five-minute round, whatever the other events use)
async function scheduleQuick(s: any, done: string[]) {
  if (!s.qf_on) return;
  const step = s.qf_every_min * 60e3, first = Math.ceil((Date.now() + (s.deadline_min + 1) * 60e3) / step) * step;
  const want = [0, 1, 2].map((k) => new Date(first + k * step).toISOString());
  const { data: have } = await sb.from('events').select('tour,starts_at').like('tour', 'qf:%').gte('starts_at', want[0]);
  const got = new Set((have || []).map((e: any) => e.tour + '|' + new Date(e.starts_at).toISOString()));
  const { data: w } = await sb.from('world').select('season').maybeSingle();
  const rows = want.flatMap((at) => QT.map((lv) => ({ lv, at }))).filter(({ lv, at }) => !got.has('qf:' + lv + '|' + at)).map(({ lv, at }) => ({
    tour: 'qf:' + lv, season: w?.season || 1, week: 0, name: 'Quick-Fire Open', ci: Math.floor(Math.random() * BASE_COURSES), type: 'Quick-Fire',
    purse: qfBase(s, lv), fee: s.qf_fee, pm: 0, starts_at: at, round_min: s.round_min, rounds: 2,
  }));
  if (rows.length) { await sb.from('events').upsert(rows, { onConflict: 'tour,starts_at', ignoreDuplicates: true }); done.push(`scheduled ${rows.length} Quick-Fire`); }
}
// Double Ups tee off with each Quick-Fire round: every level, every buy-in.
async function scheduleDouble(s: any, done: string[]) {
  if (!s.du_on) return;
  const step = s.qf_every_min * 60e3, first = Math.ceil((Date.now() + (s.deadline_min + 1) * 60e3) / step) * step;
  const want = [0, 1, 2].map((k) => new Date(first + k * step).toISOString());
  const { data: have } = await sb.from('events').select('tour,starts_at,type').or('tour.like.da:*,tour.like.db:*,tour.like.dc:*').gte('starts_at', want[0]);
  const got = new Set((have || []).map((e: any) => e.tour + '|' + new Date(e.starts_at).toISOString()));
  const { data: w } = await sb.from('world').select('season').maybeSingle();
  // a round already on the calendar in another format (the day a format changes) keeps it, and gets no second special beside it
  const other = new Set((have || []).filter((e: any) => e.type !== fmtOn(e.starts_at)).map((e: any) => qLevel(e.tour) + '|' + new Date(e.starts_at).toISOString()));
  // Double Up and Last Man Standing have three buy-ins ('da:'/'db:'/'dc:'); every other format has one buy-in per level ('da:' only)
  const rows = want.flatMap((at) => QT.flatMap((lv) => (TIERED(fmtOn(at)) ? DU.filter((k) => duOk(lv, k)) : ['da']).map((k) => ({ lv, at, k })))).filter(({ lv, at, k }) => !got.has(k + ':' + lv + '|' + at) && !other.has(lv + '|' + at)).map(({ lv, at, k }) => {
    const t = fmtOn(at), fee = TIERED(t) ? duFee(s, k) : dxFee(s, lv);
    return {
      tour: k + ':' + lv, season: w?.season || 1, week: 0, name: duName(fee, t), ci: t === 'Par 3 Challenge' ? PAR3_CI : t === E.LMS ? E.LMS_CI : Math.floor(Math.random() * BASE_COURSES), type: t,
      purse: 0, fee, pm: 0, starts_at: at, round_min: s.round_min, rounds: t === E.LMS ? 1 : 2, ...(t === E.LMS ? { late_min: LMS_LATE, break_s: LMS_BRK } : {}),
    };
  });
  if (rows.length) { await sb.from('events').upsert(rows, { onConflict: 'tour,starts_at', ignoreDuplicates: true }); done.push(`scheduled ${rows.length} daily specials`); }
}
async function lockQuick(ev: any, s: any, done: string[]) {
  const { data: ents } = await sb.from('entries').select('golfer_id').eq('event_id', ev.id).eq('status', 'in');
  const ids = (ents || []).map((e: any) => e.golfer_id);
  if (!ids.length) { await sb.from('events').delete().eq('id', ev.id); done.push(`${isD(ev.tour) ? 'Double Up' : 'Quick-Fire'} skipped: nobody entered`); return; }
  const { data: w } = await sb.from('world').select('season').single();
  // the rest of the field: regulars from this level
  const lv = qLevel(ev.tour), tours = lv === 'col' ? ['col0'] : [lv];
  const { data: pool } = await sb.from('golfers').select('id,tour,pool_season').in('tour', tours).eq('career', false).eq('retired', false).is('manager_id', null);
  const reg = shuffle((pool || []).filter((g: any) => !seasonal(g.tour) || g.pool_season === w!.season));
  const size = isD(ev.tour) ? dxField(ev.type) : E.FIELD;
  const fl = ids.map((id: string) => ({ id, managed: true })).concat(reg.slice(0, Math.max(0, size - ids.length)).map((g: any) => ({ id: g.id, managed: false })));
  const rs = new Map<string, number>();
  for (let i = 0; i < fl.length; i += 60) {
    const { data: gs } = await sb.from('golfers').select('id,sk,eq,conf,fatigue').in('id', fl.slice(i, i + 60).map((f) => f.id));
    for (const g of gs || []) rs.set(g.id, E.ratingFor(g, ev.ci));
  }
  const rl = fl.map((f) => ({ r: rs.get(f.id) ?? 60, cur: 0, H: 36 })), probs = ev.type === E.LMS ? E.lmsProbs(rl, 0, 18, 1500, 9).win : E.winProbs(rl, 4000);
  const { error } = await sb.from('event_players').insert(fl.map((f, i) => ({ event_id: ev.id, golfer_id: f.id, managed: f.managed, slot0: Math.floor(Math.random() * 3), odds0: probs[i] })));
  if (error) throw new Error('quick field: ' + error.message);
  const purse = isD(ev.tour) ? dxPot(ev.type, ev.fee, fl.length) : qfBase(s, qLevel(ev.tour)) + s.qf_add * ids.length;
  await sb.from('events').update({ field: fl.length, purse }).eq('id', ev.id);
  done.push(`locked ${isD(ev.tour) ? ev.name : 'Quick-Fire'}: ${ids.length} entered${purse ? `, pot ${purse}` : ''}`);
}
// Greens in regulation, the longest drive and aces, read from one hole's shots.
// One hole's numbers: green in regulation, fairway hit, putts, up and down, the drive and aces.
// Up and down: from 40 yards or closer (off the green), on the green or in the hole with that shot, then at most one putt.
function holeExtras(res: any, h: any) {
  const par = h.par, S = res.shots.filter((x: any) => x.k !== 'pick');
  let n = 0, reached = 99;
  for (const x of S) { if (x.k === 'putt') { reached = n; break; } n++; if (x.holed) { reached = n; break; } }
  const t0 = S[0], wet = S[1] && S[1].k === 'drop';
  const drive = par >= 4 && t0 && t0.k === 'full' && !wet ? Math.round(E.dist(t0.from, t0.to)) : 0;
  const fwc = par >= 4 ? 1 : 0, fw = fwc && t0 && !wet && E.lieAt(h, t0.to) === 'fairway' ? 1 : 0;
  const putts = S.filter((x: any) => x.k === 'putt').length;
  let ud = 0, udc = 0;
  const i = S.findIndex((x: any) => x.k !== 'putt' && x.k !== 'drop' && (x.holed || E.lieAt(h, x.to) === 'green'));
  if (i >= 0) {
    const x = S[i];
    if (E.lieAt(h, x.from) !== 'green' && E.dist(x.from, h.pin) <= 40) { udc = 1; ud = x.holed || (S[i + 1] && S[i + 1].k === 'putt' && S[i + 1].holed) ? 1 : 0; }
  }
  return { gir: reached <= par - 2 ? 1 : 0, drive, ace: res.score === 1 ? 1 : 0, fw, fwc, putts, ud, udc };
}

// ---------- Match Play: knockout brackets, nine holes a match, managers' golfers only ----------
// Tour is 'mp:<level>'. The whole bracket is played the moment entries close and kept hidden in the event's meta;
// the `mpBoard` game action reveals it hole by hole on the clock. Pot = the level's guaranteed amount + every entry fee.
const isM = (tour: string) => String(tour).startsWith('mp:');
const mpBase = (s: any, lv: string) => Math.round(s.mp_base * E.TOURS[lv === 'col' ? 'col0' : lv].purse / E.TOURS.col0.purse / 100) * 100;
// Match Play entry fees step up by level (Premier the dearest); the pot is the entry fees, plus any guaranteed amount the admin sets.
const mpFee = (s: any, lv: string) => Number(s['mp_fee_' + lv] ?? 0);
async function scheduleMatch(s: any, done: string[]) {
  if (!s.mp_on) return;
  const step = s.qf_every_min * 60e3, first = Math.ceil((Date.now() + (s.deadline_min + 1) * 60e3) / step) * step;
  const want = [0, 1, 2].map((k) => new Date(first + k * step).toISOString());
  const { data: have } = await sb.from('events').select('tour,starts_at').like('tour', 'mp:%').gte('starts_at', want[0]);
  const got = new Set((have || []).map((e: any) => e.tour + '|' + new Date(e.starts_at).toISOString()));
  const { data: w } = await sb.from('world').select('season').maybeSingle();
  const rows = want.flatMap((at) => QT.map((lv) => ({ lv, at }))).filter(({ lv, at }) => !got.has('mp:' + lv + '|' + at)).map(({ lv, at }) => ({
    tour: 'mp:' + lv, season: w?.season || 1, week: 0, name: 'Match Play', ci: Math.floor(Math.random() * BASE_COURSES), type: 'Match Play',
    purse: mpBase(s, lv), fee: mpFee(s, lv), pm: 0, starts_at: at, round_min: 5, rounds: 1,
  }));
  if (rows.length) { await sb.from('events').upsert(rows, { onConflict: 'tour,starts_at', ignoreDuplicates: true }); done.push(`scheduled ${rows.length} Match Play`); }
}
// Round-one pairings: keep golfers from the same roster apart where the numbers allow.
function mpPairs(ent: any[], P: number) {
  const left = shuffle(ent.slice()), real = P / 2 - (P - ent.length), pairs: any[][] = [];
  const pickFrom = (avoid: string | null) => {
    const groups = new Map<string, any[]>(); for (const x of left) { if (!groups.has(x.mid)) groups.set(x.mid, []); groups.get(x.mid)!.push(x); }
    const order = [...groups.entries()].filter(([m]) => m !== avoid).sort((a, b) => b[1].length - a[1].length);
    const g = order.length ? order[0][1][0] : left[0]; left.splice(left.indexOf(g), 1); return g;
  };
  for (let i = 0; i < real; i++) { const a = pickFrom(null), b = pickFrom(a.mid); pairs.push([a, b]); }
  for (const x of left) pairs.push([x, null]); // byes
  return shuffle(pairs);
}
function ordinal(n: number) { return n + (['th', 'st', 'nd', 'rd'][n % 10 > 3 || [11, 12, 13].includes(n % 100) ? 0 : n % 10]); }
// One nine-hole match. Holes after the 9th are sudden death.
function mpMatch(A: any, B: any, course: any, wind: any) {
  const sa = E.initState(A, 1, 0, 0), sb2 = E.initState(B, 1, 0, 0), holes: number[][] = [], shots: any[] = [];
  const pack = (r: any) => r.shots.map((x: any) => ({ k: x.k, from: x.from.map(r1), to: x.to.map(r1), text: x.text, holed: !!x.holed, ...(x.q ? { q: x.q } : {}), ...air(x), ...(x.rl ? { rl: x.rl, rt: x.rt } : {}) }));
  let diff = 0, h = 0;
  while (true) {
    const hole = course.holes[h % 18], tight = (h >= 6 && Math.abs(diff) <= 1) || h >= 9;
    const ra = E.playHole(A, sa, hole, { wind, pressure: tight, sit: diff < 0 ? 'chase' : diff > 0 ? 'protect' : undefined }); E.afterHole(A, sa, hole, ra);
    const rb = E.playHole(B, sb2, hole, { wind, pressure: tight, sit: diff > 0 ? 'chase' : diff < 0 ? 'protect' : undefined }); E.afterHole(B, sb2, hole, rb);
    holes.push([ra.score, rb.score]); shots.push([pack(ra), pack(rb)]);
    if (ra.score < rb.score) diff++; else if (rb.score < ra.score) diff--;
    h++;
    if (h < 9 ? Math.abs(diff) > 9 - h : diff !== 0) break;
    if (h >= 27) { diff = Math.random() < 0.5 ? 1 : -1; break; } // never happens in practice
  }
  const res = h < 9 ? `${Math.abs(diff)}&${9 - h}` : h === 9 ? `${Math.abs(diff)} up` : `on the ${ordinal(h)}`;
  return { h: holes, s: shots, w: diff > 0 ? 0 : 1, res };
}
async function lockMatch(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked', sim_claim: new Date().toISOString(), rounds_done: 1 }).eq('id', ev.id).eq('status', 'open').select('id');
  if (!claimed?.length) return;
  const { data: ents } = await sb.from('entries').select('golfer_id,manager_id,fee').eq('event_id', ev.id).eq('status', 'in');
  const E2 = ents || [];
  if (new Set(E2.map((x: any) => x.manager_id)).size < 2) {
    for (const x of E2) if (x.fee) { await cash(x.manager_id, x.fee, 'refund', 'Match Play called off'); await addNews(x.manager_id, [`Match Play called off: only one roster entered. ${fmt$(x.fee)} refunded.`]); }
    await sb.from('events').delete().eq('id', ev.id); done.push('Match Play skipped: fewer than two rosters'); return;
  }
  const ids = E2.map((x: any) => x.golfer_id);
  const { data: gs } = await sb.from('golfers').select('id,name,country,stable,yr,manager_id,sk,eq,fatigue,conf,carry,color').in('id', ids);
  const { data: secs } = await sb.from('golfer_secrets').select('golfer_id,peak,agg').in('golfer_id', ids);
  const sm = new Map((secs || []).map((x: any) => [x.golfer_id, x])), gm = new Map((gs || []).map((g: any) => [g.id, { ...g, peak: (sm.get(g.id) as any)?.peak ?? 1, agg: (sm.get(g.id) as any)?.agg ?? 0 }]));
  const ent = ids.filter((id: string) => gm.has(id)).map((id: string) => ({ gid: id, mid: (gm.get(id) as any).manager_id }));
  let P = 1; while (P < ent.length) P *= 2;
  const course = E.COURSES[ev.ci], wind = { mph: Math.round(4 + Math.random() * 14), dir: Math.random() * Math.PI * 2 };
  const T = Number(ev.round_min || s.round_min) * 60 / 18 * Number(s.mp_hole_mult || 1.9), rounds: any[] = [];
  let cur: (string | null)[][] = mpPairs(ent, P).map(([a, b]) => [a.gid, b ? b.gid : null]), t0 = 0;
  while (true) {
    const m = cur.map(([a, b]) => b === null ? { a, b, h: [], w: 0, res: 'bye' } : mpMatch(gm.get(a!), gm.get(b), course, wind)).map((x: any, i: number) => ({ a: cur[i][0], b: cur[i][1], ...x }));
    const len = Math.max(0, ...m.map((x: any) => x.h.length));
    const Rd: any = { start: t0, len, m };
    // the two beaten semifinalists play off for third alongside the final
    if (m.length === 1 && rounds.length) {
      const semi = rounds[rounds.length - 1].m.filter((x: any) => x.b !== null).map((x: any) => (x.w ? x.a : x.b));
      if (semi.length === 2) { Rd.third = { a: semi[0], b: semi[1], ...mpMatch(gm.get(semi[0]), gm.get(semi[1]), course, wind) }; Rd.len = Math.max(len, Rd.third.h.length); }
    }
    rounds.push(Rd); t0 += Rd.len * T + 30;
    if (m.length === 1) break;
    const next: (string | null)[][] = []; for (let i = 0; i < m.length; i += 2) next.push([m[i].w ? m[i].b : m[i].a, m[i + 1].w ? m[i + 1].b : m[i + 1].a]);
    cur = next;
  }
  const players: any = {}; for (const g of gm.values() as any) players[g.id] = { name: g.name, country: g.country, stable: g.stable, yr: g.yr, mid: g.manager_id, color: g.color };
  const purse = (ev.purse || 0) + E2.reduce((a: number, x: any) => a + (x.fee || 0), 0);
  await sb.from('events').update({ field: ent.length, purse, meta: { ...(ev.meta || {}), mp: { T, rounds, end: t0, players, wind } } }).eq('id', ev.id);
  done.push(`locked Match Play ${ev.tour}: ${ent.length} golfers, ${rounds.length} rounds`);
}
// Prize money goes to the deep runs: 1st 40%, 2nd 20%, 3rd 12%, 4th 8%, each beaten quarterfinalist 5%.
// Smaller brackets use the places they have and scale up to the whole pot.
const MP_PAY = { p1: 0.4, p2: 0.2, p3: 0.12, p4: 0.08, qf: 0.2 };
function mpPlaces(mp: any) {
  const R = mp.rounds.length, last = mp.rounds[R - 1], fin = last.m[0], out: { id: string; place: string; k: string }[] = [];
  out.push({ id: fin.w ? fin.b : fin.a, place: '1st', k: 'p1' }, { id: fin.w ? fin.a : fin.b, place: '2nd', k: 'p2' });
  if (last.third) out.push({ id: last.third.w ? last.third.b : last.third.a, place: '3rd', k: 'p3' }, { id: last.third.w ? last.third.a : last.third.b, place: '4th', k: 'p4' });
  else if (R >= 2) { const semi = mp.rounds[R - 2].m.filter((x: any) => x.b !== null).map((x: any) => (x.w ? x.a : x.b)); for (const id of semi) out.push({ id, place: 'T3', k: 'p34' }); }
  if (R >= 3) { const q = mp.rounds[R - 3].m.filter((x: any) => x.b !== null).map((x: any) => (x.w ? x.a : x.b)); for (const id of q) out.push({ id, place: 'T5', k: 'qf' }); }
  return out.filter((x) => x.id);
}
function mpPayouts(mp: any, pot: number) {
  const pl = mpPlaces(mp);
  const share: Record<string, number> = { p1: MP_PAY.p1, p2: MP_PAY.p2, p3: MP_PAY.p3, p4: MP_PAY.p4, p34: (MP_PAY.p3 + MP_PAY.p4) / 2, qf: MP_PAY.qf / 4 };
  const used = pl.reduce((a, x) => a + share[x.k], 0), pay: Record<string, number> = {};
  const places = pl.map((x) => { const amt = Math.round(pot * share[x.k] / used); pay[x.id] = amt; return { id: x.id, place: x.place, amt }; });
  return { pay, champ: pl[0].id, places };
}
async function finalizeMatch(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const mp = ev.meta.mp, { pay, champ, places } = mpPayouts(mp, ev.purse), lv = ev.tour.slice(3);
  await sb.from('events').update({ meta: { ...ev.meta, mp: { ...mp, pay, champ, places } } }).eq('id', ev.id);
  const placeOf = new Map(places.map((x) => [x.id, x.place]));
  const news: Record<string, string[]> = {};
  for (const id in mp.players) {
    const p = mp.players[id], amt = pay[id] || 0;
    let out = 'won the Match Play'; if (id !== champ) { const r = mp.rounds.findIndex((R: any) => R.m.some((x: any) => x.b !== null && (x.w ? x.a : x.b) === id)); const pl = placeOf.get(id); out = pl === '2nd' ? 'lost the Match Play final' : pl === '3rd' ? 'won the third-place match at the Match Play' : pl === '4th' ? 'lost the third-place match at the Match Play' : pl === 'T3' ? 'reached the Match Play semifinals' : pl === 'T5' ? 'reached the Match Play quarterfinals' : `went out in round ${r + 1} of the Match Play`; }
    if (amt) await cash(p.mid, amt, 'prize', `${p.name}: Match Play${id === champ ? ' champion' : ''}`);
    const { data: g } = await sb.from('golfers').select('stats').eq('id', id).maybeSingle();
    // holes in one in any of his matches: the hole-in-one bonus, and they count in his aces
    let aces = 0; for (const R of mp.rounds) for (const x of R.m.concat(R.third ? [R.third] : [])) { if (x.a === id) aces += x.h.filter((h: number[]) => h[0] === 1).length; if (x.b === id) aces += x.h.filter((h: number[]) => h[1] === 1).length; }
    const ab = aces && s.ace_bonus > 0 ? s.ace_bonus * aces : 0;
    if (ab) await cash(p.mid, ab, 'bonus', `${p.name}: hole in one at the Match Play`);
    if (g) { const S = { ...(g.stats || {}) }; S.aces = (S.aces || 0) + aces; S.mp_ev = (S.mp_ev || 0) + 1; S.mp_wins = (S.mp_wins || 0) + (id === champ ? 1 : 0); S.mp_earn = (S.mp_earn || 0) + amt; await sb.from('golfers').update({ stats: S }).eq('id', id); }
    (news[p.mid] ??= []).push(`${p.name} ${out}${amt ? `: ${fmt$(amt)}` : ''}.`);
    if (ab) news[p.mid].push(`${p.name} made ${aces > 1 ? aces + ' holes in one' : 'a hole in one'} at the Match Play: ${fmt$(ab)} bonus!`);
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final Match Play ${lv}: won by ${mp.players[champ]?.name}`);
}

// ---------- Team Match Play: two golfers a side (setting tm_size), best ball, knockout ----------
// Tour is 'tm:<level>'. Each manager's golfers entered in the event make up one team (up to tm_size; computer regulars
// from that tour fill the empty places). One fee per team, charged on the first golfer entered. With two or more
// teams it's a bracket like Match Play; with one team it's a single match against a computer team, and the house
// matches the fee so a win pays double. Kept in meta.mp like Match Play, with `team: true`.
const isT = (tour: string) => String(tour).startsWith('tm:');
const tmFee = (s: any, lv: string) => Number(s['tm_fee_' + lv] ?? 0);
async function scheduleTeam(s: any, done: string[]) {
  if (!s.tm_on) return;
  const step = s.qf_every_min * 60e3, first = Math.ceil((Date.now() + (s.deadline_min + 1) * 60e3) / step) * step;
  const want = [0, 1, 2].map((k) => new Date(first + k * step).toISOString());
  const { data: have } = await sb.from('events').select('tour,starts_at').like('tour', 'tm:%').gte('starts_at', want[0]);
  const got = new Set((have || []).map((e: any) => e.tour + '|' + new Date(e.starts_at).toISOString()));
  const { data: w } = await sb.from('world').select('season').maybeSingle();
  const rows = want.flatMap((at) => QT.map((lv) => ({ lv, at }))).filter(({ lv, at }) => !got.has('tm:' + lv + '|' + at)).map(({ lv, at }) => ({
    tour: 'tm:' + lv, season: w?.season || 1, week: 0, name: 'Team Match Play', ci: Math.floor(Math.random() * BASE_COURSES), type: 'Team Match Play',
    purse: 0, fee: tmFee(s, lv), pm: 0, starts_at: at, round_min: 5, rounds: 1,
  }));
  if (rows.length) { await sb.from('events').upsert(rows, { onConflict: 'tour,starts_at', ignoreDuplicates: true }); done.push(`scheduled ${rows.length} Team Match Play`); }
}
// One nine-hole best-ball match between two sides of golfers. Holes after the 9th are sudden death.
function tmMatch(A: any[], B: any[], course: any, wind: any) {
  const st = [A.map((g) => E.initState(g, 1, 0, 0)), B.map((g) => E.initState(g, 1, 0, 0))], side = [A, B];
  const pack = (r: any) => r.shots.map((x: any) => ({ k: x.k, from: x.from.map(r1), to: x.to.map(r1), text: x.text, holed: !!x.holed, ...(x.q ? { q: x.q } : {}), ...air(x), ...(x.rl ? { rl: x.rl, rt: x.rt } : {}) }));
  const holes: number[][] = [], members: number[][][] = [], shots: any[] = [];
  let diff = 0, h = 0;
  while (true) {
    const hole = course.holes[h % 18], tight = (h >= 6 && Math.abs(diff) <= 1) || h >= 9, ms: number[][] = [[], []], sh: any[][] = [[], []];
    for (const k of [0, 1]) side[k].forEach((g, i) => {
      const d = k ? -diff : diff, r = E.playHole(g, st[k][i], hole, { wind, pressure: tight, sit: d < 0 ? 'chase' : d > 0 ? 'protect' : undefined });
      E.afterHole(g, st[k][i], hole, r); ms[k].push(r.score); sh[k].push(pack(r));
    });
    const a = Math.min(...ms[0]), b = Math.min(...ms[1]);
    holes.push([a, b]); members.push(ms); shots.push(sh);
    if (a < b) diff++; else if (b < a) diff--;
    h++;
    if (h < 9 ? Math.abs(diff) > 9 - h : diff !== 0) break;
    if (h >= 27) { diff = Math.random() < 0.5 ? 1 : -1; break; }
  }
  const res = h < 9 ? `${Math.abs(diff)}&${9 - h}` : h === 9 ? `${Math.abs(diff)} up` : `on the ${ordinal(h)}`;
  return { h: holes, ms: members, s: shots, w: diff > 0 ? 0 : 1, res };
}
// computer regulars playing on a level's tour, to make up teams
async function tourRegulars(lv: string, n: number, avoid: Set<string>) {
  const tour = lv === 'col' ? 'col0' : lv, { data: w } = await sb.from('world').select('season').maybeSingle();
  let q = sb.from('golfers').select('id,name,country,stable,yr,manager_id,sk,eq,fatigue,conf,carry,color').eq('tour', tour).eq('retired', false).eq('career', false).is('manager_id', null);
  q = tour === 'jr' || tour === 'col0' ? q.eq('pool_season', w?.season || 1) : q.is('pool_season', null);
  const { data } = await q.limit(400);
  return shuffle(((data || []) as any[]).filter((g) => !avoid.has(g.id))).slice(0, n).map((g) => ({ ...g, peak: 1, agg: 0, bot: true }));
}
async function lockTeam(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked', sim_claim: new Date().toISOString(), rounds_done: 1 }).eq('id', ev.id).eq('status', 'open').select('id');
  if (!claimed?.length) return;
  const { data: ents } = await sb.from('entries').select('golfer_id,manager_id,fee,created_at').eq('event_id', ev.id).eq('status', 'in').order('created_at');
  const E2 = ents || [], lv = ev.tour.slice(3);
  if (!E2.length) { await sb.from('events').delete().eq('id', ev.id); return; }
  const ids = E2.map((x: any) => x.golfer_id);
  const { data: gs } = await sb.from('golfers').select('id,name,country,stable,yr,manager_id,sk,eq,fatigue,conf,carry,color').in('id', ids);
  const { data: secs } = await sb.from('golfer_secrets').select('golfer_id,peak,agg').in('golfer_id', ids);
  const sm = new Map((secs || []).map((x: any) => [x.golfer_id, x]));
  const teams = new Map<string, any>(), size = Math.max(1, Number(s.tm_size) || 2);
  // each manager's golfers make teams in the order they were entered: the first two are team 1, the next two team 2...
  const gm = new Map(((gs || []) as any[]).map((g) => [g.id, g])), count = new Map<string, number>();
  for (const x of E2 as any[]) {
    const g = gm.get(x.golfer_id); if (!g) continue;
    const n = count.get(g.manager_id) || 0; count.set(g.manager_id, n + 1);
    const key = `T${g.manager_id}_${Math.floor(n / size) + 1}`;
    if (!teams.has(key)) teams.set(key, { key, mid: g.manager_id, stable: g.stable, no: Math.floor(n / size) + 1, members: [] });
    teams.get(key).members.push({ ...g, peak: (sm.get(g.id) as any)?.peak ?? 1, agg: (sm.get(g.id) as any)?.agg ?? 0 });
  }
  // only one manager in: each of his teams plays its own match against a computer team, and the house matches each fee
  const vsBot = count.size === 1, used = new Set<string>(ids);
  if (vsBot) for (const t of [...teams.values()]) teams.set('B' + t.no, { key: 'B' + t.no, mid: null, stable: null, no: t.no, members: [] });
  for (const t of teams.values()) if (t.members.length < size) { const fill = await tourRegulars(lv, size - t.members.length, used); fill.forEach((g) => used.add(g.id)); t.members.push(...fill); }
  const course = E.COURSES[ev.ci], wind = { mph: Math.round(4 + Math.random() * 14), dir: Math.random() * Math.PI * 2 };
  const T = Number(ev.round_min || s.round_min) * 60 / 18 * Number(s.tm_hole_mult || 4.5), rounds: any[] = [];
  const side = (k: string) => teams.get(k).members;
  const keys = [...teams.keys()];
  let P = 1; while (P < keys.length) P *= 2;
  let cur: (string | null)[][] = vsBot ? keys.filter((k) => k[0] === 'T').map((k) => [k, 'B' + teams.get(k).no])
    : mpPairs(keys.map((k) => ({ gid: k, mid: teams.get(k).mid })), P).map(([a, b]) => [a.gid, b ? b.gid : null]), t0 = 0;
  while (true) {
    const m = cur.map(([a, b]) => b === null ? { a, b, h: [], w: 0, res: 'bye' } : tmMatch(side(a!), side(b), course, wind)).map((x: any, i: number) => ({ a: cur[i][0], b: cur[i][1], ...x }));
    const len = Math.max(0, ...m.map((x: any) => x.h.length));
    const Rd: any = { start: t0, len, m };
    if (m.length === 1 && rounds.length && !vsBot) {
      const semi = rounds[rounds.length - 1].m.filter((x: any) => x.b !== null).map((x: any) => (x.w ? x.a : x.b));
      if (semi.length === 2) { Rd.third = { a: semi[0], b: semi[1], ...tmMatch(side(semi[0]), side(semi[1]), course, wind) }; Rd.len = Math.max(len, Rd.third.h.length); }
    }
    rounds.push(Rd); t0 += Rd.len * T + 30;
    if (m.length === 1 || vsBot) break;
    const next: (string | null)[][] = []; for (let i = 0; i < m.length; i += 2) next.push([m[i].w ? m[i].b : m[i].a, m[i + 1].w ? m[i + 1].b : m[i + 1].a]);
    cur = next;
  }
  const players: any = {};
  for (const t of teams.values()) players[t.key] = { name: t.mid ? `${t.stable || 'Team'}${(count.get(t.mid) || 0) > size ? ' ' + t.no : ''}` : `${E.TOURS[lv === 'col' ? 'col0' : lv].name} regulars${vsBot && teams.size > 2 ? ' ' + t.no : ''}`, stable: t.stable, mid: t.mid, team: true,
    members: t.members.map((g: any) => ({ id: g.id, name: g.name, country: g.country, yr: g.yr, bot: !!g.bot, mid: g.manager_id || null })) };
  const fees = E2.reduce((a: number, x: any) => a + (x.fee || 0), 0), purse = (ev.purse || 0) + fees + (vsBot ? fees : 0);
  await sb.from('events').update({ field: teams.size, purse, meta: { ...(ev.meta || {}), mp: { T, rounds, end: t0, players, wind, team: true, vsBot } } }).eq('id', ev.id);
  done.push(`locked Team Match Play ${ev.tour}: ${teams.size} teams${vsBot ? ' (vs computer teams)' : ''}`);
}
async function finalizeTeam(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const mp = ev.meta.mp, lv = ev.tour.slice(3);
  let { pay, champ, places } = mpPayouts(mp, ev.purse);
  // against computer teams each match is winner takes all: that team's fee plus the house's matching fee
  if (mp.vsBot) {
    const ms = mp.rounds[0].m, each = ms.length ? ev.purse / ms.length : 0;
    pay = {}; places = [];
    for (const x of ms) { const won = x.w === 0; if (won) pay[x.a] = each; places.push({ id: x.a, place: won ? 'Won' : 'Lost', amt: won ? each : 0 }); }
    champ = (places.find((x: any) => x.place === 'Won') || places[0])?.id;
  }
  await sb.from('events').update({ meta: { ...ev.meta, mp: { ...mp, pay, champ, places } } }).eq('id', ev.id);
  const placeOf = new Map(places.map((x: any) => [x.id, x.place])), news: Record<string, string[]> = {};
  for (const key in mp.players) {
    const t = mp.players[key]; if (!t.mid) continue;
    const amt = pay[key] || 0, pl = placeOf.get(key);
    const out = mp.vsBot ? (pay[key] ? 'beat the computer team at the Team Match Play' : 'lost to the computer team at the Team Match Play') : key === champ ? 'won the Team Match Play'
      : pl === '2nd' ? 'lost the Team Match Play final' : pl === '3rd' ? 'won the third-place match at the Team Match Play' : pl === '4th' ? 'lost the third-place match at the Team Match Play' : pl === 'T3' ? 'reached the Team Match Play semifinals' : 'went out of the Team Match Play';
    if (amt) await cash(t.mid, amt, 'prize', `Team Match Play${amt && (mp.vsBot || key === champ) ? ' win' : ''} (${E.TOURS[lv === 'col' ? 'col0' : lv].name})`);
    (news[t.mid] ??= []).push(`Your team ${t.name} ${out}${amt ? `: ${fmt$(amt)}` : ''}.`);
    // each managed member: team stats, and his own holes in one (the hole-in-one bonus applies)
    for (const [i, mem] of t.members.entries()) {
      if (mem.mid !== t.mid) continue;
      let aces = 0; for (const R of mp.rounds) for (const x of R.m.concat(R.third ? [R.third] : [])) { const sd = x.a === key ? 0 : x.b === key ? 1 : -1; if (sd >= 0) for (const ms of x.ms || []) if (ms[sd][i] === 1) aces++; }
      const ab = aces && s.ace_bonus > 0 ? s.ace_bonus * aces : 0;
      if (ab) { await cash(t.mid, ab, 'bonus', `${mem.name}: hole in one at the Team Match Play`); news[t.mid].push(`${mem.name} made ${aces > 1 ? aces + ' holes in one' : 'a hole in one'} at the Team Match Play: ${fmt$(ab)} bonus!`); }
      const { data: g } = await sb.from('golfers').select('stats').eq('id', mem.id).maybeSingle();
      if (g) { const S = { ...(g.stats || {}) }; S.aces = (S.aces || 0) + aces; S.tm_ev = (S.tm_ev || 0) + 1; S.tm_wins = (S.tm_wins || 0) + ((mp.vsBot ? !!pay[key] : key === champ) ? 1 : 0); await sb.from('golfers').update({ stats: S }).eq('id', mem.id); }
    }
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final Team Match Play ${lv}: won by ${mp.players[champ]?.name}`);
}

// ---------- events ----------
async function lockDue(s: any, done: string[]) {
  const cutoff = new Date(Date.now() + s.deadline_min * 60e3).toISOString();
  const { data: evs } = await sb.from('events').select('*').eq('status', 'open').lte('starts_at', cutoff).order('starts_at').limit(10);
  let n = 0; // fields set in this call: a few at a time, or a busy slot runs over the server's CPU limit (the next call, 20 seconds on, takes the rest)
  for (const ev of evs || []) {
    if (n >= 3) break;
    const k = done.length;
    await (isQ(ev.tour) ? lockEventQ(ev, s, done) : isM(ev.tour) ? lockMatch(ev, s, done) : isT(ev.tour) ? lockTeam(ev, s, done) : isW(ev.tour) ? lockCup(ev, done) : isX(ev.tour) ? lockCustom(ev, done) : lockEvent(ev, done));
    await sb.from('events').update({ sim_claim: null }).eq('id', ev.id).eq('status', 'locked'); // held while the field was being set, so no round could start
    if (done.slice(k).some((x) => /^locked/.test(x))) n++;
  }
  return n;
}
// A call cut off between closing an event and setting its field leaves it locked with nobody in it (Champions Double Up, Dec 28 2026).
// `field` is only filled in at the very end, so: closed, still no field, and nobody working on it for 90 seconds means start again.
async function healLocks(done: string[]) {
  const stale = new Date(Date.now() - 90e3).toISOString();
  const { data: evs } = await sb.from('events').select('id,name').eq('status', 'locked').or('field.is.null,field.eq.0').or(`sim_claim.is.null,sim_claim.lt.${stale}`).limit(5);
  for (const ev of evs || []) {
    await sb.from('event_players').delete().eq('event_id', ev.id);
    await sb.from('events').update({ status: 'open', rounds_done: 0, sim_claim: null, meta: {}, cut_line: null }).eq('id', ev.id).eq('status', 'locked');
    done.push(`reopened ${ev.name}: its field was never set`);
  }
}
async function lockEventQ(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked', sim_claim: new Date().toISOString() }).eq('id', ev.id).eq('status', 'open').select('id');
  if (claimed?.length) await lockQuick(ev, s, done);
}
// A custom event from the Admin page (tour 'cx:…'; the choices are in ev.cx): who plays, then regulars from the chosen tours, evenly, to fill it.
// Nothing is entered or paid, so there are no entries.
const isX = (tour: string) => String(tour).startsWith('cx:');
async function lockCustom(ev: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked', sim_claim: new Date().toISOString() }).eq('id', ev.id).eq('status', 'open').select('id');
  if (!claimed?.length) return;
  const c = ev.cx, { data: w } = await sb.from('world').select('season').single();
  const { data: man } = await sb.from('golfers').select('id,manager_id').in('tour', c.tours).eq('retired', false).not('manager_id', 'is', null);
  const pick = new Set(c.ids || []), own = shuffle((man || []).filter((g: any) => c.who === 'all' || (g.manager_id === c.by && (c.who === 'mine' || pick.has(g.id)))));
  own.sort((a: any, b: any) => Number(b.manager_id === c.by) - Number(a.manager_id === c.by)); // if there isn't room for all, his own come first
  const field = own.slice(0, c.size).map((g: any) => ({ id: g.id, managed: true }));
  if (c.fill) {
    const by: any[][] = [];
    for (const t of c.tours) {
      const { data: reg } = await sb.from('golfers').select('id,career,pool_season').eq('tour', t).eq('retired', false).is('manager_id', null);
      by.push(shuffle((reg || []).filter((g: any) => g.career || E.isCol(t) || (seasonal(t) ? g.pool_season === w!.season : g.pool_season == null))));
    }
    while (field.length < c.size && by.some((x) => x.length)) for (const x of by) if (x.length && field.length < c.size) field.push({ id: x.pop().id, managed: false });
  }
  if (field.length < 2) { await sb.from('events').delete().eq('id', ev.id).eq('test', true); done.push(`custom event ${ev.name} skipped: fewer than two golfers`); return; }
  const rs = new Map<string, number>(), ids = field.map((f) => f.id);
  for (let i = 0; i < ids.length; i += 60) { const { data: gs } = await sb.from('golfers').select('id,sk,eq,conf,fatigue').in('id', ids.slice(i, i + 60)); for (const g of gs || []) rs.set(g.id, E.ratingFor(g, ev.ci)); }
  const probs = E.winProbs(ids.map((id) => ({ r: rs.get(id) ?? 60, cur: 0, H: (ev.rounds || 4) * E.holesIn(ev) })), 4000);
  const { error } = await sb.from('event_players').insert(field.map((f, i) => ({ event_id: ev.id, golfer_id: f.id, managed: f.managed, slot0: Math.floor(Math.random() * 3), odds0: probs[i] })));
  if (error) throw new Error('custom field: ' + error.message);
  await sb.from('events').update({ field: field.length }).eq('id', ev.id);
  done.push(`locked ${ev.name}: ${field.length} golfers, ${own.length} managed`);
}
async function lockEvent(ev: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'locked', sim_claim: new Date().toISOString() }).eq('id', ev.id).eq('status', 'open').select('id');
  if (!claimed?.length) return;
  const { data: w } = await sb.from('world').select('season').single();
  const col = E.isCol(ev.tour), news: Record<string, string[]> = {};
  const { data: mine } = await sb.from('golfers').select('id,manager_id,name,enter_rule').eq('tour', ev.tour).eq('retired', false).not('manager_id', 'is', null);
  const { data: ents } = await sb.from('entries').select('golfer_id,status').eq('event_id', ev.id);
  const st = new Map((ents || []).map((e: any) => [e.golfer_id, e.status]));
  let field: { id: string; managed: boolean; team?: string | null }[] = [];
  for (const g of mine || []) {
    const e = st.get(g.id);
    let inn = e === 'in' || (!e && (ev.test || g.enter_rule === 'all' || (g.enter_rule === 'signature' && ['Major', 'Signature', 'Finale'].includes(ev.type))));
    if (inn && !e) {
      const fee = ev.test ? 0 : ev.fee;
      try {
        if (fee > 0) await cash(g.manager_id, -fee, 'entry', `Entry: ${ev.name} (${g.name})`, false, g.id);
        await sb.from('entries').insert({ event_id: ev.id, golfer_id: g.id, manager_id: g.manager_id, fee });
      } catch {
        inn = false;
        (news[g.manager_id] ??= []).push(`${g.name} missed the ${ev.name}: not enough money for the ${fmt$(ev.fee)} entry fee.`);
      }
    }
    if (inn) field.push({ id: g.id, managed: true });
  }
  if (col) field = await collegeField(ev, w!.season, new Set(field.map((f) => f.id)), news);
  else {
  const { data: car } = await sb.from('golfers').select('id').eq('tour', ev.tour).eq('retired', false).is('manager_id', null).eq('career', true);
  for (const g of shuffle(car || [])) if (field.length < E.FIELD) field.push({ id: g.id, managed: false });
  let q = sb.from('golfers').select('id').eq('tour', ev.tour).eq('career', false).eq('retired', false);
  q = seasonal(ev.tour) ? q.eq('pool_season', w!.season) : q.is('pool_season', null);
  const { data: pool } = await q;
  for (const g of shuffle(pool || [])) { if (field.length >= E.FIELD) break; field.push({ id: g.id, managed: false }); }
  }
  const fl = col ? field : field.slice(0, E.FIELD);
  // starting odds, worked out once so everyone sees the same numbers
  const odds0 = new Map<string, number>();
  for (let i = 0; i < fl.length; i += 60) {
    const { data: gs } = await sb.from('golfers').select('id,sk,eq,conf,fatigue').in('id', fl.slice(i, i + 60).map((f) => f.id));
    for (const g of gs || []) odds0.set(g.id, E.ratingFor(g, ev.ci));
  }
  const ids = fl.map((f) => f.id), probs = E.winProbs(ids.map((id) => ({ r: odds0.get(id) ?? 60, cur: 0, H: 72 })), 4000);
  const rows = fl.map((f, i) => ({ event_id: ev.id, golfer_id: f.id, managed: f.managed, slot0: Math.floor(Math.random() * 3), odds0: probs[i], team: f.team ?? null }));
  const { error } = await sb.from('event_players').insert(rows);
  if (error) throw new Error('field: ' + error.message);
  await sb.from('events').update({ field: rows.length }).eq('id', ev.id);
  for (const mid in news) await addNews(mid, news[mid]);
  if (!ev.test) await teeAlerts(ev, mine || [], new Set(field.filter((f) => f.managed).map((f) => f.id)));
  done.push(`locked ${ev.name}: ${rows.length} golfers, ${field.filter((f) => f.managed).length} managed`);
}
// a heads-up to each manager whose golfers are in a main-tour event, sent as the field is set (a few minutes before the start)
async function teeAlerts(ev: any, mine: any[], inField: Set<string>) {
  const by: Record<string, string[]> = {};
  for (const g of mine) if (inField.has(g.id)) (by[g.manager_id] ??= []).push(g.name);
  const mins = Math.max(1, Math.round((Date.parse(ev.starts_at) - Date.now()) / 60e3));
  const tour = E.TOURS[ev.tour]?.name || 'Tour', when = `starting in ${mins} min${mins === 1 ? '' : 's'}`;
  const names = (a: string[]) => a.length === 1 ? a[0] : a.length === 2 ? `${a[0]} and ${a[1]}` : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
  await Promise.all(Object.entries(by).map(([mid, gs]) =>
    pushTo(mid, 'start', [`${names(gs)} ${gs.length === 1 ? 'is' : 'are'} playing in the ${ev.name.includes(tour) ? ev.name : tour + ': ' + ev.name}, ${when}.`], { tag: 'start-' + ev.id, ttl: mins * 60 + 600, url: '#board/' + ev.id }).catch(() => {})));
}
// rows for a long list of ids, asked for a hundred at a time so the request's address never gets too long
const byIds = async (ids: string[], ask: (part: string[]) => any) => { const parts: string[][] = []; for (let i = 0; i < ids.length; i += 100) parts.push(ids.slice(i, i + 100)); const R = await Promise.all(parts.map(ask)); for (const x of R) if (x.error) throw new Error('rows by id: ' + x.error.message); return R.flatMap((x: any) => x.data || []); };
async function loadField(ev: any) {
  const { data: eps } = await sb.from('event_players').select('*').eq('event_id', ev.id);
  const ids = (eps || []).map((e: any) => e.golfer_id);
  const gs = await byIds(ids, (x) => sb.from('golfers').select('id,name,manager_id,sk,eq,fatigue,conf,carry,tour,yr,best,stats,hist,trophies,s_pts,career').in('id', x));
  const secs = await byIds(ids, (x) => sb.from('golfer_secrets').select('golfer_id,peak,agg,ce').in('golfer_id', x));
  const gm = new Map((gs || []).map((g: any) => [g.id, g])), sm = new Map((secs || []).map((x: any) => [x.golfer_id, x]));
  return (eps || []).map((ep: any) => { const g: any = { ...gm.get(ep.golfer_id) }, x: any = sm.get(ep.golfer_id) || {}; g.peak = x.peak ?? 1; g.agg = x.agg ?? 0; g.ce = x.ce; return { ep, g }; });
}
async function simNext(s: any, done: string[]) {
  // brackets (Match Play, Team Match Play) are played whole when they lock, so they never need a round simulated
  // most overdue round first (when its round should start showing), and each round is claimed so two runners never play it twice
  // This runs every few seconds, so ask only for the small scheduling columns, and only for events that still have a
  // round to play (usually none). The full row, with its large meta, is fetched only for the one event being played.
  const LEFT = 'and(rounds.eq.1,rounds_done.lt.1),and(rounds.eq.2,rounds_done.lt.2),and(rounds.eq.3,rounds_done.lt.3),and(rounds.eq.4,rounds_done.lt.4),and(rounds.eq.5,rounds_done.lt.5),and(rounds.is.null,rounds_done.lt.4)';
  const { data: evs } = await sb.from('events').select('id,name,tour,starts_at,rounds_done,rounds,round_min,late_min').eq('status', 'locked').gt('field', 0).not('tour', 'like', 'mp:%').not('tour', 'like', 'tm:%').or(LEFT).order('starts_at').limit(60);
  const due = (e: any) => Date.parse(e.starts_at) + (Math.min(e.rounds_done, 2) * (e.round_min || 5) + Math.max(0, e.rounds_done - 2) * (e.late_min || e.round_min || 5)) * 60e3;
  const todo = (evs || []).filter((e: any) => e.rounds_done < (e.rounds || 4)).sort((a: any, b: any) => due(a) - due(b));
  const stale = new Date(Date.now() - 90e3).toISOString();
  for (const ev of todo.slice(0, 6)) {
    const { data: got } = await sb.from('events').update({ sim_claim: new Date().toISOString() }).eq('id', ev.id).eq('status', 'locked').eq('rounds_done', ev.rounds_done)
      .or(`sim_claim.is.null,sim_claim.lt.${stale}`).select('id');
    if (!got?.length) continue;
    const { data: full } = await sb.from('events').select('*').eq('id', ev.id).single();
    if (!full || full.rounds_done !== ev.rounds_done) { await sb.from('events').update({ sim_claim: null }).eq('id', ev.id); continue; }
    let half: any; try { half = await simRound(full); } catch (e) { await sb.from('events').update({ sim_claim: null }).eq('id', ev.id); throw e; }
    done.push(`played ${ev.name} round ${ev.rounds_done + 1}${half ? ', first nine' : ''}`); return true;
  }
  return false;
}
const r1 = (v: number) => Math.round(v * 10) / 10;
// A college field (every school, about 245 golfers) is more than one call has the CPU time for, so its rounds are played nine holes at a time: the first
// call leaves each golfer's card, state and the wind in his `extra.half`, and the next one (a few seconds later) picks them up. Returns true after a first nine.
const BIG = 170;
async function simRound(ev: any) {
  const r = ev.rounds_done, F = await loadField(ev);
  // a crash between saving the cards and moving the event on leaves this round's first try behind: wipe it, or everyone ends up
  // with an extra card and every later round is scored as the one before it (World Team Cup, Dec 26 2026)
  if (F.some(({ ep }: any) => (ep.scores || []).length > r)) { const pars = E.courseOf(ev).holes.map((h: any) => h.par);
    for (const { ep } of F as any[]) { const had = (ep.scores || []).length > r; ep.scores = (ep.scores || []).slice(0, r); ep.ev_par = ep.scores.reduce((a: number, c: number[]) => a + c.reduce((x, v, h) => x + v - pars[h], 0), 0); if (had) ep.cut = false; if (!r) ep.extra = null; } }
  const nH = E.courseOf(ev).holes.length, big = E.isCol(ev.tour) && F.length > BIG && nH > 9, back = big && F.every(({ ep }: any) => ep.extra?.half?.r === r), from = back ? 9 : 0, to = big && !back ? 9 : nH;
  const eng: any = {
    ci: ev.ci, course: E.courseOf(ev), round: r, hole: 0, cutLine: ev.cut_line, noCut: isQ(ev.tour) || E.isCol(ev.tour) || isW(ev.tour) || (isX(ev.tour) && !ev.cx.cut), cutN: ev.cx?.cut || undefined, gust: ev.cx?.gust || undefined, last: (ev.rounds || 4) - 1,
    players: F.map(({ ep, g }: any) => ({ g, ep, managed: ep.managed, evPar: ep.ev_par, rounds: [], cut: ep.cut, weekForm: ep.week_form, slot0: ep.slot0, slot: ep.slot ?? undefined, st: r ? { mood: ep.mood } : undefined })),
  };
  if (r === 0 && !back) eng.players.forEach((p: any) => (p.weekForm = E.gauss() * (6 - p.g.sk.mental * 0.035) * 0.9));
  // the Cup's bracket: only the teams still in it play this round
  const b2 = isB2(ev) ? cupState(ev, F) : null;
  if (b2) { if (!b2.alive.size) throw new Error('cup: nobody left to play'); for (const p of eng.players) p.cut = !b2.alive.has(p.g.id); }
  E.beginRound(eng);
  if (back) { eng.wind = eng.players[0].ep.extra.half.w; for (const p of eng.players) { p.st = p.ep.extra.half.st; p.slot = p.ep.extra.half.sl; } }
  const act = eng.players.filter((p: any) => !p.cut), card = new Map<any, number[]>(act.map((p: any) => [p, (back ? p.ep.extra.half.c.slice() : []) as number[]])), shots: any[] = [];
  const quick = isQ(ev.tour), ext = new Map<any, any>(eng.players.map((p: any) => [p, { gir: 0, drive: 0, aces: 0, fw: 0, fwc: 0, putts: 0, ud: 0, udc: 0, holes: 0, ...((back ? p.ep.extra.half.x : p.ep.extra) || {}) }]));
  for (const x of ext.values()) delete x.half;
  // playing partners: a golfer drawn with a manager's golfer has his shots kept too, so the pair can be watched together
  const keep = new Set<string>(act.filter((p: any) => p.managed).map((p: any) => p.g.id));
  if (r >= 2 && E.pairsOn(ev)) for (const pr of E.pairUp(eng.players.map((p: any) => ({ id: p.g.id, s: p.ep.scores || [], cut: p.cut })), r) as string[][]) if (pr.some((id) => keep.has(id))) pr.forEach((id) => keep.add(id));
  // the World Team Cup's matches: the other side's shots are kept as well, so a match can be watched whole
  if (b2) cupKeep(ev, b2, keep); else if (isW(ev.tour) && r < 2) for (const id of [...keep]) { const g = E.cupSides(ev.meta.cup, id, r); if (g) [...g.us, ...g.them].forEach((x: string) => keep.add(x)); }
  const row = (p: any, res: any, rd: number, h: number) => ({
    event_id: ev.id, golfer_id: p.g.id, round: rd, hole: h, mood: r1(p.st.mood), run: p.st.run,
    shots: res.shots.map((x: any) => ({ k: x.k, from: x.from.map(r1), to: x.to.map(r1), text: x.text, holed: !!x.holed, ...(x.q ? { q: x.q } : {}), ...air(x), ...(x.rl ? { rl: x.rl, rt: x.rt } : {}), ...(x.by ? { by: x.by } : {}), ...(x.alt ? { alt: { ...x.alt, to: x.alt.to.map(r1) } } : {}) })),
  });
  // the Shootout's closest to the pin and longest drive: the best five on each hole, and every manager's golfer who has a mark there
  const con: any[] | null = ev.type === 'Shootout' ? E.conHoles(eng.course, r).map((c: any) => ({ ...c, L: [] })) : null;
  const lms: any[] | null = ev.type === E.LMS && isD(ev.tour) ? [] : null; // Last Man Standing: who went on each hole
  for (let h = from; h < to; h++) {
    eng.hole = h;
    if (lms && h === E.LMS_G) for (const p of eng.players) if (!p.cut) keep.add(p.g.id); // the final group is watched whole, so everyone's shots are kept
    const cs = (con || []).filter((c: any) => c.h === h);
    const duo = b2 ? r === 1 || r === 2 : isW(ev.tour) && r === 1; // the cup's alternate-shot round
    const out = duo ? (b2 ? cupPairHole(eng, ev.meta.cup, b2) : cupHole(eng, ev.meta.cup)) : E.simHole(eng);
    for (const [p, res] of out as Map<any, any>) {
      card.get(p)!.push(res.score);
      for (const c of cs) { const v = E.conShot(eng.course.holes[h], c.k, res.shots[0]); if (v !== null) c.L.push([p.g.id, v, p.managed]); }
      if (duo) { if (res.score === 1) ext.get(p).aces++; } else { const x = holeExtras(res, eng.course.holes[h]), o = ext.get(p); o.holes++; o.gir += x.gir; o.aces += x.ace; o.drive = Math.max(o.drive, x.drive); o.fw += x.fw; o.fwc += x.fwc; o.putts += x.putts; o.ud += x.ud; o.udc += x.udc;
        if (quick) { const rr = (o.r ??= []); (rr[r] ??= { g: [], d: [], u: [] }); rr[r].g.push(x.gir); rr[r].d.push(x.drive); (rr[r].u ??= []).push(x.ud); } }
      if (keep.has(p.g.id)) shots.push(row(p, res, r, h));
    }
    if (lms) lms.push(...E.lmsKnock(eng, out));
  }
  if (to < nH) {
    for (let i = 0; i < shots.length; i += 500) await sb.from('event_shots').upsert(shots.slice(i, i + 500));
    const { error } = await sb.from('event_players').upsert(eng.players.map((p: any) => ({ event_id: ev.id, golfer_id: p.g.id, managed: p.managed, slot0: p.slot0, week_form: p.weekForm, extra: { ...(p.ep.extra || {}), half: { r, w: eng.wind, sl: p.slot, st: p.st, c: card.get(p), x: ext.get(p) } } })));
    if (error) throw new Error('half round save: ' + error.message);
    await sb.from('events').update({ sim_claim: null }).eq('id', ev.id); return true;
  }
  eng.hole = eng.course.holes.length;
  E.endRound(eng);
  // Shootout: the bottom half is cut after the first round (ties at the line go through)
  if (ev.type === 'Shootout' && r === 0) {
    const sc = eng.players.map((p: any) => p.evPar).sort((a: number, b: number) => a - b);
    eng.cutLine = sc[Math.ceil(sc.length / 2) - 1];
    for (const p of eng.players) if (p.evPar > eng.cutLine) p.cut = true;
  }
  // level at the top of a tour event: sudden death on the 18th, played now and shown on the clock after the last round
  // (each extra hole is stored as a hole of an extra round; `at` is when each starts and `end` when it's over, in seconds after the last putt)
  let playoff: any = null;
  if (r === eng.last && (b2 || isX(ev.tour) || !String(ev.tour).includes(':'))) {
    const sd = b2 ? cupPlayoff(eng, ev, b2, card) : E.suddenDeath(eng);
    if (sd) {
      let t = 20; const at: number[] = [];
      sd.holes.forEach((H: any[], i: number) => { at.push(t); t += 10 + 28 * H.length; for (const x of H) shots.push(row(x.p, x.res, r + 1, i)); });
      playoff = { ids: sd.all.map((p: any) => p.g.id), holes: sd.holes.map((H: any[]) => Object.fromEntries(H.map((x: any) => [x.p.g.id, x.res.score]))), at, end: t, win: sd.win.g.id };
    }
  }
  for (const c of con || []) c.L = c.L.sort((a: any, b: any) => (c.k === 'ctp' ? a[1] - b[1] : b[1] - a[1])).filter((x: any, i: number) => i < 5 || x[2]).map((x: any) => [x[0], Math.round(x[1] * 1000) / 1000]);
  const rows = eng.players.map((p: any) => ({
    event_id: ev.id, golfer_id: p.g.id, managed: p.managed, slot0: p.slot0, slot: p.slot ?? null, week_form: p.weekForm,
    mood: p.st ? p.st.mood : p.ep.mood, ev_par: p.evPar, cut: b2 ? false : p.cut,
    scores: card.has(p) ? (p.ep.scores || []).concat([card.get(p)]) : p.ep.scores,
    extra: ext.get(p),
  }));
  // the shots first (the slow part, and safe to save twice), then the cards, then the event moves on
  // (a round played again after a crash can send different men home: the first try's shots would show a golfer playing on after he's out)
  if (lms) await sb.from('event_shots').delete().eq('event_id', ev.id);
  for (let i = 0; i < shots.length; i += 500) await sb.from('event_shots').upsert(shots.slice(i, i + 500));
  const { error } = await sb.from('event_players').upsert(rows);
  if (error) throw new Error('round save: ' + error.message);
  await sb.from('events').update({ sim_claim: null, rounds_done: r + 1, cut_line: (ev.type === 'Shootout' ? r === 0 : r === 1) ? eng.cutLine : ev.cut_line, meta: { ...ev.meta, ...(playoff ? { playoff } : {}), ...(lms ? { lms } : {}), ...(con ? { con: [...(ev.meta?.con || []).filter((c: any) => c.r < r), ...con] } : {}), ...(isW(ev.tour) && !b2 && r === 0 ? { cup: cupNext(ev.meta.cup, eng.players, card, ev.ci) } : {}), wind: [...(ev.meta?.wind || []), eng.wind] } }).eq('id', ev.id);
}
async function finalizeDue(s: any, done: string[], most = 2) {
  // a light look first (a bracket's meta is big); the full row only for the ones that are due
  const { data: evs } = await sb.from('events').select('id,tour,type,starts_at,rounds_done,rounds,round_min,late_min,break_s,cx,mpend:meta->mp->end,poend:meta->playoff->end').eq('status', 'locked').lte('starts_at', new Date().toISOString()).order('starts_at').limit(60);
  const ids = (evs || []).filter((ev: any) => isM(ev.tour) || isT(ev.tour) ? ev.mpend != null && Date.parse(ev.starts_at) + Number(ev.mpend) * 1000 <= Date.now()
    : ev.rounds_done >= (ev.rounds || 4) && Date.parse(ev.starts_at) + (regSecs(ev, s) + (Number(ev.poend) || 0)) * 1000 <= Date.now()).slice(0, most).map((ev: any) => ev.id);
  const { data: due } = ids.length ? await sb.from('events').select('*').in('id', ids) : { data: [] as any[] };
  for (const ev of due || []) {
    await (isD(ev.tour) ? finalizeDouble(ev, s, done) : isQ(ev.tour) ? finalizeQuick(ev, s, done) : isM(ev.tour) ? finalizeMatch(ev, s, done) : isT(ev.tour) ? finalizeTeam(ev, s, done) : isW(ev.tour) ? finalizeCup(ev, s, done) : finalize(ev, s, done));
    if (!isM(ev.tour) && !isT(ev.tour)) await captureFeats(ev).catch((e) => console.error('feats', e?.message));
  }
}
async function finalize(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const F = await loadField(ev), pars = E.courseOf(ev).holes.map((h: any) => h.par);
  const eng: any = { ci: ev.ci, course: E.courseOf(ev), round: (ev.rounds || 4) - 1, hole: 0, cutLine: ev.cut_line, wind: (ev.meta?.wind || []).at(-1) || { mph: 8, dir: 0 } };
  const col = E.isCol(ev.tour);
  if (col) eng.payf = E.PAYF.concat(Array(Math.max(0, F.length - E.PAYF.length)).fill(0)); // no cut in college: the top 60 still share the purse
  eng.players = F.map(({ ep, g }: any) => {
    const p: any = { g, ep, managed: ep.managed, evPar: ep.ev_par, rounds: (ep.scores || []).map(sumA), cut: ep.cut, weekForm: ep.week_form, slot: ep.slot ?? 1, poWin: ev.meta?.playoff?.win === ep.golfer_id };
    p.st = E.initState(g, p.slot, (ep.mood || 0) * 0.3, ep.week_form);
    return p;
  });
  E.finishEvent(eng);
  for (const p of eng.players) { p.fpts = Math.round((p.pts || 0) * ev.pm * 10) / 10; p.pay = Math.round((p.payf || 0) * ev.purse); }
  await sb.from('event_players').upsert(eng.players.map((p: any) => ({ event_id: ev.id, golfer_id: p.g.id, pos: p.pos, pos_n: p.posN, pts: p.fpts, pay: p.pay, won: !!p.won })));
  // the team event, played with the same scores
  const tm = new Map<string, any>();
  if (col) {
    const teams = await teamFinish(ev, F.map(({ ep }: any) => ({ id: ep.golfer_id, team: ep.team, scores: ep.scores || [] })), s.col_team_pct ?? 0.5);
    for (const t of teams) for (const id of t.ids) tm.set(id, t);
    await sb.from('events').update({ meta: { ...ev.meta, teams } }).eq('id', ev.id);
    // the roll of national champions, for the record books
    if (ev.type === 'Finale' && !ev.test) {
      const w = eng.order[0], { data: g } = await sb.from('golfers').select('country,college').eq('id', w.g.id).maybeSingle();
      await sb.from('college_champs').upsert({ season: ev.season, team: teams[0]?.school || null, team_par: teams[0]?.tot ?? null, golfer_id: w.g.id, golfer: w.g.name, country: g?.country || null, school: g?.college || null, par: w.evPar });
    }
    const on = eng.players.filter((p: any) => tm.has(p.g.id));
    if (on.length) await sb.from('event_players').upsert(on.map((p: any) => { const t = tm.get(p.g.id); return { event_id: ev.id, golfer_id: p.g.id, extra: { ...(p.ep.extra || {}), tpos: t.pos, tpay: t.each } }; }));
  }
  if (!ev.test) {
    const ids = eng.players.filter((p: any) => p.fpts || p.won || p.pay).map((p: any) => p.g.id);
    const old = await byIds(ids, (x) => sb.from('standings').select('*').eq('tour', ev.tour).eq('season', ev.season).in('golfer_id', x));
    const om = new Map((old || []).map((x: any) => [x.golfer_id, x]));
    const st = eng.players.filter((p: any) => ids.includes(p.g.id)).map((p: any) => {
      const o: any = om.get(p.g.id) || { pts: 0, wins: 0, earn: 0 };
      return { tour: ev.tour, season: ev.season, golfer_id: p.g.id, pts: r1(o.pts + p.fpts), wins: o.wins + (p.won ? 1 : 0), earn: o.earn + p.pay + (tm.get(p.g.id)?.each || 0) };
    });
    if (st.length) await sb.from('standings').upsert(st);
  }
  const win = eng.order[0], news: Record<string, string[]> = {};
  const po = ev.meta?.playoff, poTxt = (p: any) => !po || !po.ids.includes(p.g.id) ? '' : p.won ? ` He won it in a playoff, on extra hole ${po.holes.length}.` : ` He lost a playoff to ${win.g.name}.`;
  for (const p of eng.players) {
    const g = p.g; if (!g.manager_id) continue;
    const say = (t: string) => (news[g.manager_id] ??= []).push(t);
    const line = `${g.name} ${p.won ? 'won' : p.cut ? 'missed the cut at' : 'finished ' + p.pos + ' at'} the ${ev.name}${ev.test ? ' (test event)' : ''}${p.pay && !ev.test ? `: ${fmt$(p.pay)}` : ''}.${poTxt(p)}`;
    if (ev.test) { say(line); continue; }
    const S = { ev: 0, cuts: 0, wins: 0, top10: 0, earn: 0, rounds: 0, par: 0, low: null as number | null, ...(g.stats || {}) };
    const T = tm.get(g.id);
    S.ev++; if (!p.cut) S.cuts++; S.earn += p.pay + (T?.each || 0);
    if (T) { S.tev = (S.tev || 0) + 1; if (T.pos === 1) { S.tw = (S.tw || 0) + 1; if (ev.type === 'Finale') S.nct = [...(S.nct || []), { s: ev.season, c: T.school }]; } }
    const X = p.ep.extra || {}; for (const k of ['holes', 'gir', 'fw', 'fwc', 'putts', 'ud', 'udc', 'aces']) S[k] = (S[k] || 0) + (X[k] || 0);
    (p.ep.scores || []).forEach((sc: number[]) => { if (sc.length === 18) { const tp = sumA(sc) - sumA(pars); S.rounds++; S.par += tp; if (S.low === null || tp < S.low) S.low = tp; } });
    const trophies = g.trophies || [], ce = g.ce;
    if (p.won) { S.wins++; S.top10++; trophies.push({ s: ev.season, n: ev.name, t: ev.tour, ...(ev.type === 'Major' ? { maj: 1 } : ev.type === 'Finale' ? { fin: 1 } : {}) }); addSkill(g, ce, 'clutch', 0.8); addSkill(g, ce, 'mental', 0.5); addSkill(g, ce, 'momentum', 0.5); g.conf = 2.5; }
    else if (p.posN <= 10) { S.top10++; addSkill(g, ce, 'momentum', 0.4); addSkill(g, ce, 'mental', 0.2); g.conf = 1.5; }
    else if (p.cut) { addSkill(g, ce, 'mental', -0.3); addSkill(g, ce, 'momentum', -0.2); g.conf = -1.5; }
    else g.conf = p.posN <= 25 ? 0.5 : 0;
    const hist = [{ s: g.yr, gs: ev.season, n: ev.name, t: ev.tour, r: p.rounds, par: p.evPar, pos: p.pos, pts: p.fpts, pay: p.pay, eid: ev.id, ...(T ? { c: T.school, tp: T.pos } : {}) }].concat(g.hist || []).slice(0, 40);
    await sb.from('golfers').update({
      sk: g.sk, stats: S, hist, trophies, conf: g.conf, carry: p.won ? 0.3 : p.posN <= 10 ? 0.15 : p.cut ? -0.15 : 0,
      fatigue: Math.min(100, (g.fatigue || 0) + s.event_fatigue), best: Math.max(g.best || 0, E.ovr(g.sk)), s_pts: r1((g.s_pts || 0) + p.fpts),
    }).eq('id', g.id);
    if (p.pay > 0) await cash(g.manager_id, p.pay, 'prize', `${g.name}: ${p.pos} at the ${ev.name}`);
    say(line);
    if (T) {
      if (T.each > 0) await cash(g.manager_id, T.each, 'prize', `${g.name}: his share of ${T.school}'s team prize, ${ordinal(T.pos)} at the ${ev.name}`);
      if (T.pos === 1) say(ev.type === 'Finale' ? `${T.school} are national champions! ${g.name} was in the five${T.each ? ` and takes ${fmt$(T.each)} of the team prize` : ''}.` : `${T.school} won the team title at the ${ev.name} with ${g.name} in the five${T.each ? `: ${fmt$(T.each)} is his share` : ''}.`);
      else if (T.each) say(`${T.school} finished ${ordinal(T.pos)} as a team at the ${ev.name}: ${fmt$(T.each)} for ${g.name}.`);
    }
    // the hole-in-one bonus, for managers' golfers in every event
    if (X.aces && s.ace_bonus > 0) { const b = s.ace_bonus * X.aces; await cash(g.manager_id, b, 'bonus', `${g.name}: hole in one at the ${ev.name}`); say(`${g.name} made ${X.aces > 1 ? X.aces + ' holes in one' : 'a hole in one'} at the ${ev.name}: ${fmt$(b)} bonus!`); }
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final ${ev.name}: won by ${win?.g?.name}`);
}

// A Quick-Fire Open pays the top third of the field, plus bonuses. No points, no stamina, no effect on skills or career records.
async function finalizeQuick(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const F = await loadField(ev), last = (ev.rounds || 2) - 1;
  const paid = Math.max(1, Math.floor(F.length / 3)), base = E.PAYF.slice(0, paid), tot = sumA(base);
  const eng: any = { ci: ev.ci, course: E.COURSES[ev.ci], round: last, last, noCut: true, hole: 0, wind: (ev.meta?.wind || []).at(-1) || { mph: 8, dir: 0 }, payf: base.map((x: number) => x / tot).concat(Array(F.length).fill(0)) };
  eng.players = F.map(({ ep, g }: any) => {
    const p: any = { g, ep, managed: ep.managed, evPar: ep.ev_par, rounds: (ep.scores || []).map(sumA), cut: false, weekForm: ep.week_form, slot: ep.slot ?? 1, x: ep.extra || { gir: 0, drive: 0, aces: 0 } };
    p.st = E.initState(g, p.slot, (ep.mood || 0) * 0.3, ep.week_form);
    return p;
  });
  E.finishEvent(eng);
  // bonuses: most greens in regulation and the longest drive (ties share), and every ace
  // only managers' golfers can win bonuses
  const real = eng.players.filter((p: any) => p.managed);
  const top = (k: string) => { const m = Math.max(0, ...real.map((p: any) => p.x[k] || 0)); return m > 0 ? real.filter((p: any) => (p.x[k] || 0) === m) : []; };
  const gw = top('gir'), dw = top('drive'), uw = top('ud'), bonus = new Map<any, string[]>();
  for (const p of eng.players) { p.pay = Math.round((p.payf || 0) * ev.purse); p.bon = 0; }
  const give = (p: any, amt: number, why: string) => { p.bon += amt; (bonus.get(p) || bonus.set(p, []).get(p))!.push(why); };
  gw.forEach((p: any) => give(p, Math.round(s.qf_bonus / gw.length), `most greens hit (${p.x.gir})`));
  dw.forEach((p: any) => give(p, Math.round(s.qf_bonus / dw.length), `long drive (${p.x.drive} yards)`));
  uw.forEach((p: any) => give(p, Math.round(s.qf_bonus / uw.length), `most up and downs (${p.x.ud})`));
  real.forEach((p: any) => { if (p.x.aces) give(p, s.qf_ace * p.x.aces, p.x.aces > 1 ? `${p.x.aces} holes in one` : 'a hole in one'); });
  await sb.from('event_players').upsert(eng.players.map((p: any) => ({ event_id: ev.id, golfer_id: p.g.id, pos: p.pos, pos_n: p.posN, pts: 0, pay: p.pay + p.bon, won: !!p.won, extra: { ...p.x, prize: p.pay, bonus: p.bon, why: bonus.get(p) || [] } })));
  await sb.from('events').update({ meta: { ...ev.meta, bonus: { gir: gw.map((p: any) => p.g.id), drive: dw.map((p: any) => p.g.id), ud: uw.map((p: any) => p.g.id), aces: real.filter((p: any) => p.x.aces).map((p: any) => p.g.id) } } }).eq('id', ev.id);
  const news: Record<string, string[]> = {};
  for (const p of eng.players) {
    const g = p.g; if (!g.manager_id) continue;
    const total = p.pay + p.bon, why = bonus.get(p);
    if (total > 0) await cash(g.manager_id, total, 'prize', `${g.name}: ${p.pos} at the Quick-Fire Open${p.bon ? ' plus bonuses' : ''}`);
    const S = { ...(g.stats || {}) }; S.qf_ev = (S.qf_ev || 0) + 1; S.qf_wins = (S.qf_wins || 0) + (p.won ? 1 : 0); S.qf_earn = (S.qf_earn || 0) + total; S.qf_aces = (S.qf_aces || 0) + (p.x.aces || 0);
    await sb.from('golfers').update({ stats: S }).eq('id', g.id);
    (news[g.manager_id] ??= []).push(`${g.name} ${p.won ? 'won' : 'finished ' + p.pos + ' in'} the Quick-Fire Open${total ? `: ${fmt$(total)}` : ''}.${why ? ` Bonus for ${why.join(' and ')}.` : ''}`);
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final Quick-Fire: won by ${eng.order[0]?.g?.name}`);
}

// The daily specials' prize money. The house keeps about a tenth: on average a golfer gets back about what he pays.
//  Double Up: top `du_places` (and ties) get 2x the entry. Triple Up: the top third (and ties) get 3x.
//  Last Man Standing (19 golfers): the last nine are paid, from 7x the entry for the winner down to 1x for ninth (LMS_PAY in core.js), 25x in all.
//  Winner Take All (20 golfers): the winner takes 18x the entry. Skins (20 golfers): 27x the entry (half as much again
//  as the entries less the house's tenth) over 39 skins, the last three holes counting two each; win any skin and the entry comes back too.
//  Par 3 Challenge: 40% of the field's entries paid to the top 15, plus the ace bonus (setting ace_bonus, $100K) for every hole in one, the same at every level.
//  Shootout: everyone who survives the first-round cut gets his entry back, and 30% of the field's entries goes to the top 10.
// Only managers' golfers are paid; money a regular "wins" stays with the house.
function dxPot(t: string, fee: number, field: number) {
  const r = (v: number) => Math.round(v / 100) * 100;
  return t === E.LMS ? r(E.sum(E.LMS_PAY) * fee) : t === 'Skins' ? r(27 * fee) : t === 'Winner Take All' ? r(18 * fee) : t === 'Par 3 Challenge' ? r(0.4 * field * fee) : t === 'Shootout' ? r(0.3 * field * fee) : 0;
}
const dxPaid = (t: string) => (t === 'Par 3 Challenge' ? 15 : t === 'Shootout' ? 10 : 0);
const XLINE = (t: string, s: any, n: number) => (t === 'Triple Up' ? Math.round(n / 3) : s.du_places || 60);
// Skins, hole by hole over both rounds: the outright low score wins the hole and any carried-over holes; a tie carries.
// Holes still carrying after the last one go to the event's winner.
// Since Dec 26 2026 the last three holes are worth two skins each and any skin brings the entry back; games locked with the
// old 18x pot (`skNew` false) keep the old rules. The page has the same rule (skinsOf in online.src.js): keep them matching.
export const skNew = (pot: number, fee: number) => pot > 20 * fee;
export function skinsOf(players: { id: string; scores: number[][] }[], pot: number, nw: boolean) {
  const holes = 36, per = pot / (nw ? 39 : 36), out: { h: number; id: string | null; n: number; v: number }[] = [];
  let carry = 0;
  for (let h = 0; h < holes; h++) {
    const v = players.map((p) => p.scores?.[Math.floor(h / 18)]?.[h % 18]).map((x) => (x == null ? 99 : x));
    const m = Math.min(...v), who = v.filter((x) => x === m).length === 1 && m < 99 ? players[v.indexOf(m)].id : null;
    carry += nw && h >= 33 ? 2 : 1;
    if (who) { out.push({ h, id: who, n: carry, v: Math.round(carry * per) }); carry = 0; }
  }
  return { skins: out, left: carry, per };
}
async function finalizeDouble(ev: any, s: any, done: string[]) {
  const { data: claimed } = await sb.from('events').update({ status: 'final' }).eq('id', ev.id).eq('status', 'locked').select('id');
  if (!claimed?.length) return;
  const t = ev.type === 'Double Up' || !ALL_FMT.includes(ev.type) ? 'Double Up' : ev.type;
  const F = await loadField(ev), last = (ev.rounds || 2) - 1, line = XLINE(t, s, F.length), paidN = dxPaid(t);
  const shares = paidN ? DX_SH[paidN] : [], tot = shares.reduce((a: number, b: number) => a + b, 0) || 1;
  const eng: any = { ci: ev.ci, course: E.COURSES[ev.ci], round: last, last, noCut: true, hole: 0, wind: (ev.meta?.wind || []).at(-1) || { mph: 8, dir: 0 },
    payf: shares.map((x: number) => x / tot).concat(Array(F.length).fill(0)) };
  eng.players = F.map(({ ep, g }: any) => {
    const p: any = { g, ep, managed: ep.managed, evPar: ep.ev_par, rounds: (ep.scores || []).map(sumA), cut: !!ep.cut, weekForm: ep.week_form, slot: ep.slot ?? 1, x: ep.extra || { gir: 0, drive: 0, aces: 0 } };
    p.st = E.initState(g, p.slot, (ep.mood || 0) * 0.3, ep.week_form);
    return p;
  });
  if (t === E.LMS) { // the order they went out, last man first
    const L = ev.meta?.lms || [], gone = new Map(L.map((x: any, i: number) => [x.id, F.length - i]));
    eng.order = eng.players.slice().sort((a: any, b: any) => ((gone.get(a.g.id) as number) || 1) - ((gone.get(b.g.id) as number) || 1));
    eng.order.forEach((p: any, i: number) => { p.out = L.find((x: any) => x.id === p.g.id); p.posN = i + 1; p.pos = String(i + 1); p.won = !i; });
  } else E.finishEvent(eng);
  const { data: ents } = await sb.from('entries').select('golfer_id,fee').eq('event_id', ev.id).eq('status', 'in');
  const feeOf = new Map((ents || []).map((e: any) => [e.golfer_id, Number(e.fee) || 0]));
  const lineScore = eng.order[Math.min(line, eng.order.length) - 1]?.evPar;
  const pot = ev.purse || dxPot(t, ev.fee, F.length);
  // skins: who won which holes
  let SK: any = null;
  if (t === 'Skins') {
    SK = skinsOf(F.map(({ ep }: any) => ({ id: ep.golfer_id, scores: ep.scores || [] })), pot, skNew(pot, ev.fee));
    const win = eng.players.find((p: any) => p.won);
    if (SK.left && win) SK.skins.push({ h: 36, id: win.g.id, n: SK.left, v: Math.round(SK.left * SK.per) });
  }
  const jackpot = Date.parse(ev.starts_at) >= P3_FLAT ? s.ace_bonus : 10 * ev.fee;
  // closest to the pin and longest drive (a regular's win stays with the house)
  const CON = (ev.meta?.con || []).filter((c: any) => c.L.length), conSay = (c: any) => (c.k === 'ctp' ? 'closest to the pin' : 'longest drive');
  for (const p of eng.players) {
    const fee = feeOf.get(p.g.id) ?? ev.fee;
    p.con = p.managed ? CON.filter((c: any) => c.L[0][0] === p.g.id).map(({ r, h, k }: any) => ({ r, h, k })) : []; p.conv = p.con.length * conBonus(s, ev.tour);
    p.in = false; p.pay = 0;
    if (t === 'Double Up' || t === 'Triple Up') { p.in = !p.cut && p.evPar <= lineScore; p.pay = p.in ? (t === 'Triple Up' ? 3 : 2) * fee : 0; }
    else if (t === E.LMS) { p.pay = Math.round((E.LMS_PAY[p.posN - 1] || 0) * fee); p.in = p.pay > 0; }
    else if (t === 'Winner Take All') { p.in = !!p.won; p.pay = p.won ? pot : 0; }
    else if (t === 'Skins') { const mine = SK.skins.filter((k: any) => k.id === p.g.id); p.skins = mine.reduce((a: number, k: any) => a + k.n, 0); p.in = p.skins > 0; p.pay = mine.reduce((a: number, k: any) => a + k.v, 0); if (p.in && skNew(pot, ev.fee)) p.back = fee; }
    else { p.pay = Math.round((p.payf || 0) * pot); p.in = p.pay > 0; if (t === 'Shootout' && !p.cut) { p.back = fee; } }
    if (!p.managed) p.pay = 0;
    p.back = p.managed ? p.back || 0 : 0;
    // holes in one: the Par 3 Challenge's jackpot, or the usual bonus
    p.bon = p.managed && p.x.aces ? (t === 'Par 3 Challenge' ? jackpot : s.ace_bonus) * p.x.aces : 0;
  }
  await sb.from('event_players').upsert(eng.players.map((p: any) => ({ event_id: ev.id, golfer_id: p.g.id, pos: p.pos, pos_n: p.posN, ...(t === E.LMS ? { cut: false } : {}), pts: 0, pay: p.pay + p.back + p.bon + p.conv, won: !!p.won,
    extra: { ...p.x, prize: p.pay, back: p.back || 0, bonus: p.bon, ...(p.con.length ? { con: p.con, conv: p.conv } : {}), doubled: !!(p.managed && p.in && (t === 'Double Up' || t === 'Triple Up')), skins: p.skins || 0, why: p.bon ? [p.x.aces > 1 ? `${p.x.aces} holes in one` : 'a hole in one'] : [] } })));
  const nIn = eng.players.filter((p: any) => p.in).length;
  await sb.from('events').update({ meta: { ...ev.meta, du: { line: lineScore, n: nIn, fmt: t, pot }, ...(SK ? { skins: SK.skins } : {}), bonus: { aces: eng.players.filter((p: any) => p.managed && p.x.aces).map((p: any) => p.g.id) } } }).eq('id', ev.id);
  const news: Record<string, string[]> = {};
  for (const p of eng.players) {
    const g = p.g; if (!g.manager_id) continue;
    const fee = feeOf.get(g.id) ?? ev.fee;
    if (p.pay) await cash(g.manager_id, p.pay, 'prize', `${g.name}: ${p.pos} at the ${ev.name}`, true, g.id);
    if (p.back) await cash(g.manager_id, p.back, 'prize', `${g.name}: ${t === 'Skins' ? 'won a skin' : 'survived the cut'} at the ${ev.name}, entry back`, true, g.id);
    for (const c of p.con) await cash(g.manager_id, conBonus(s, ev.tour), 'prize', `${g.name}: ${conSay(c)}, round ${c.r + 1} hole ${c.h + 1} at the ${ev.name}`, true, g.id);
    if (p.bon) await cash(g.manager_id, p.bon, 'bonus', `${g.name}: ${p.x.aces > 1 ? `${p.x.aces} holes in one` : 'hole in one'} at the ${ev.name}${t === 'Par 3 Challenge' ? ' (ace jackpot)' : ''}`, true, g.id);
    const S = { ...(g.stats || {}) }; S.du_ev = (S.du_ev || 0) + 1; S.du_in = (S.du_in || 0) + (p.in ? 1 : 0); S.du_net = (S.du_net || 0) + p.pay + p.back + p.bon + p.conv - fee;
    await sb.from('golfers').update({ stats: S }).eq('id', g.id);
    const ace = p.bon ? ` Plus ${fmt$(p.bon)} for ${p.x.aces > 1 ? `${p.x.aces} holes in one` : 'a hole in one'}${t === 'Par 3 Challenge' ? ' from the ace jackpot' : ''}!` : '';
    const lost = `the ${fmt$(fee)} entry is gone.`;
    const msg = t === 'Double Up' || t === 'Triple Up'
      ? (p.in ? `${g.name} finished ${p.pos} in the ${ev.name} and ${t === 'Triple Up' ? 'tripled' : 'doubled'} up: ${fmt$(p.pay)}.` : `${g.name} finished ${p.pos} in the ${ev.name}, outside the top ${line}: ${lost}`)
      : t === E.LMS ? (p.won ? `${g.name} is the Last Man Standing! He won the ${ev.name}: ${fmt$(p.pay)}!` : `${g.name} went out on hole ${(p.out?.h ?? 0) + 1} of the ${ev.name}, ${ordN(p.posN)} of ${F.length}${p.pay > fee ? `: ${fmt$(p.pay)}` : p.pay ? ', and gets his entry back' : `: ${lost}`}${p.pay ? '.' : ''}`)
      : t === 'Winner Take All' ? (p.won ? `${g.name} won the ${ev.name} and takes the lot: ${fmt$(p.pay)}!` : `${g.name} finished ${p.pos} in the ${ev.name}. Only the winner gets paid: ${lost}`)
      : t === 'Skins' ? (p.skins ? `${g.name} won ${p.skins} skin${p.skins === 1 ? '' : 's'} in the ${ev.name}: ${fmt$(p.pay)}${p.back ? `, plus his ${fmt$(p.back)} entry back` : ''}.` : `${g.name} didn't win a skin in the ${ev.name}: ${lost}`)
      : t === 'Shootout' ? (p.cut ? `${g.name} was cut after the first round of the ${ev.name}: ${lost}` : `${g.name} survived the cut in the ${ev.name} (entry back) and finished ${p.pos}${p.pay ? `, winning ${fmt$(p.pay)}` : ''}.`)
      : (p.pay ? `${g.name} finished ${p.pos} in the ${ev.name}: ${fmt$(p.pay)}.` : `${g.name} finished ${p.pos} in the ${ev.name}, outside the top ${paidN}: ${lost}`);
    const cw = p.con.length ? ` Plus ${fmt$(p.conv)} for ${p.con.map((c: any) => `${conSay(c)} on hole ${c.h + 1}`).join(' and ')}!` : '';
    (news[g.manager_id] ??= []).push(msg + ace + cw);
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`final ${ev.name}: ${nIn} paid`);
}

// Coaching ratings are public once a golfer coaches; keep a copy on the coaching record.
async function fillCoachRatings(done: string[]) {
  const { data: cs } = await sb.from('golfers').select('id,sk,best,cr').eq('retired', true).not('cr', 'is', null).is('cr->o', null).limit(40);
  if (!cs?.length) return;
  const { data: sec } = await sb.from('golfer_secrets').select('golfer_id,co').in('golfer_id', cs.map((c: any) => c.id));
  const m = new Map((sec || []).map((x: any) => [x.golfer_id, x.co]));
  for (const c of cs) await sb.from('golfers').update({ cr: { ...c.cr, o: coachRatings(c, m.get(c.id) || rawCo(c.id)) } }).eq('id', c.id);
  done.push(`coach ratings for ${cs.length}`);
}

// ---------- one time: greens, fairways, putts and up and downs from the shots already on file ----------
// Shots are kept for managers' golfers, so their past tour events can be counted. Quick-Fire and test events don't count.
async function backfillStats(done: string[]) {
  const { data: w } = await sb.from('world').select('*').maybeSingle();
  if (!w || w.meta?.bf_done) return;
  const t0 = performance.now(), tot = new Map<string, any>();
  for (let from = 0; ; from += 1000) {
    const { data: rows, error } = await sb.from('event_shots').select('golfer_id,hole,shots,events!inner(ci,tour,test,status)').eq('events.status', 'final').eq('events.test', false).not('events.tour', 'like', 'qf%').range(from, from + 999);
    if (error) throw new Error('backfill: ' + error.message);
    for (const r of (rows || []) as any[]) {
      const ev = Array.isArray(r.events) ? r.events[0] : r.events, h = E.COURSES[ev.ci].holes[r.hole], x = holeExtras({ shots: r.shots || [], score: 0 }, h);
      const o = tot.get(r.golfer_id) || { holes: 0, gir: 0, fw: 0, fwc: 0, putts: 0, ud: 0, udc: 0 };
      o.holes++; for (const k of ['gir', 'fw', 'fwc', 'putts', 'ud', 'udc']) o[k] += (x as any)[k];
      tot.set(r.golfer_id, o);
    }
    if (!rows || rows.length < 1000) break;
  }
  const ids = [...tot.keys()];
  for (let i = 0; i < ids.length; i += 100) {
    const { data: gs } = await sb.from('golfers').select('id,stats').in('id', ids.slice(i, i + 100));
    for (const g of gs || []) await sb.from('golfers').update({ stats: { ...(g.stats || {}), ...tot.get(g.id) } }).eq('id', g.id);
  }
  await sb.from('world').update({ meta: { ...w.meta, bf_done: new Date().toISOString() } }).eq('id', 1);
  done.push(`stats backfilled for ${ids.length} golfers in ${Math.round(performance.now() - t0)}ms`);
}

// ---------- every hour: the transfer market, and a full staff of coaches ----------
// From the night of Nov 16 the computer listings are real tour regulars: golfers already playing (and in the standings)
// on the Collegiate, pro and senior tours. Before that the market made up new faces.
const MARKET_FROM_REGULARS = '2026-11-17';
const MARKET_KINDS: [string, number, number][] = [['col0', 4, 56], ['col0', 5, 58], ['col0', 6, 61], ['col0', 7, 64], ['p3', 9, 66], ['p3', 12, 68], ['p2', 10, 71], ['p2', 14, 72], ['p1', 11, 76], ['p1', 16, 77], ['c2', 25, 66], ['c1', 26, 72]];
const MARKET_TOURS = ['col0', 'col0', 'col0', 'col0', 'p3', 'p3', 'p2', 'p2', 'p1', 'p1', 'c2', 'c1'];
// golfers playing on a tour now, with points in this season's or last season's standings: the pool regulars and the rival coaches' golfers
async function regularsOn(tour: string, season: number) {
  // in the standings on this tour (this season or last), or on the tour above last season (relegated)
  const tours = [tour, ...(E.UP[tour] ? [E.UP[tour]] : [])];
  const { data: st } = await sb.from('standings').select('golfer_id,tour,season').in('tour', tours).in('season', [season, season - 1]).gt('pts', 0);
  const inSt = new Set<string>(), down = new Set<string>();
  for (const x of (st || []) as any[]) { if (x.tour === tour) inSt.add(x.golfer_id); else if (x.season === season - 1) { inSt.add(x.golfer_id); down.add(x.golfer_id); } }
  const { data } = await sb.from('golfers').select('id,name,sk,yr,eq,tour,stable,s_pts,val,career,pool_season').eq('tour', tour).eq('retired', false).is('manager_id', null).is('ask', null).eq('franchise', false);
  const list = ((data || []) as any[]).filter((g) => inSt.has(g.id) && g.yr >= 4 && (g.career || (E.isCol(tour) ? g.pool_season === season : g.pool_season === null)));
  for (const g of list) g._down = down.has(g.id);
  return list;
}
// Which golfers a rival roster puts up for sale: ones that don't suit its style, veterans, golfers having a poor
// season, and (in the first days of a season) golfers just relegated. Best candidates last, so pop() takes them.
function sellOrder(list: any[], freshSeason: boolean) {
  const pts = list.map((g) => g.s_pts || 0).sort((a, b) => a - b), med = pts[Math.floor(pts.length / 2)] || 0;
  for (const g of list) {
    g._poor = med > 0 && (g.s_pts || 0) < med * 0.5;
    const age = ageOf(g.yr);
    g._score = -styleLikes(styleOf(g.stable), g) + (age >= 38 ? 1 : age >= 33 ? 0.5 : 0) + (g._poor ? 0.7 : 0) + (g._down && freshSeason ? 1.5 : 0) + Math.random() * 1.2;
  }
  return list.sort((a, b) => a._score - b._score);
}
// a regular's record, worked out from the tour events he has played (not the specials: only his good finishes in those are kept, prune_history), so his player file shows it like anyone else's
async function recordFor(g: any, season: number) {
  const { data: eps } = await sb.from('event_players').select('scores,ev_par,cut,pos,pos_n,pay,pts,won,extra,events!inner(id,name,tour,season,ci,status,test,starts_at)').eq('golfer_id', g.id).eq('events.status', 'final').eq('events.test', false);
  const rows = ((eps || []) as any[]).map((r) => ({ ...r, ev: Array.isArray(r.events) ? r.events[0] : r.events })).filter((r) => !r.ev.tour.includes(':')).sort((a, b) => (a.ev.starts_at < b.ev.starts_at ? 1 : -1));
  const S: any = { ev: 0, cuts: 0, wins: 0, top10: 0, earn: 0, rounds: 0, par: 0, low: null, holes: 0, gir: 0, fw: 0, fwc: 0, putts: 0, ud: 0, udc: 0, aces: 0 }, trophies: any[] = [];
  for (const r of rows) {
    const pars = E.COURSES[r.ev.ci].holes.map((h: any) => h.par), X = r.extra || {};
    S.ev++; if (!r.cut) S.cuts++; if (r.won) { S.wins++; trophies.push({ s: r.ev.season, n: r.ev.name, t: r.ev.tour }); } if (!r.cut && r.pos_n && r.pos_n <= 10) S.top10++; S.earn += r.pay || 0;
    for (const k of ['holes', 'gir', 'fw', 'fwc', 'putts', 'ud', 'udc', 'aces']) S[k] += X[k] || 0;
    for (const sc of r.scores || []) if (sc.length === 18) { const tp = sumA(sc) - sumA(pars); S.rounds++; S.par += tp; if (S.low === null || tp < S.low) S.low = tp; }
  }
  const hist = rows.slice(0, 40).map((r) => ({ s: g.yr - (season - r.ev.season), gs: r.ev.season, n: r.ev.name, t: r.ev.tour, r: (r.scores || []).filter((x: number[]) => x.length === 18).map(sumA), par: r.ev_par, pos: r.cut ? 'MC' : r.pos, pts: r.pts, pay: r.pay, eid: r.ev.id }));
  // finished seasons, with his rank in each
  const { data: sts } = await sb.from('standings').select('tour,season,pts,wins,earn').eq('golfer_id', g.id).lt('season', season).order('season');
  const seasons: any[] = [];
  for (const x of (sts || []) as any[]) {
    const { count } = await sb.from('standings').select('golfer_id', { count: 'exact', head: true }).eq('tour', x.tour).eq('season', x.season).gt('pts', x.pts);
    seasons.push({ s: g.yr - (season - x.season), gs: x.season, tour: x.tour, rank: (count || 0) + 1, pts: x.pts, wins: x.wins, earn: x.earn });
  }
  return { stats: S, hist, trophies, seasons };
}
// room to grow: a scout's ceiling for a regular, wider for younger golfers
function regularCeiling(sk: any, yr: number) {
  const age = ageOf(yr), room = yr <= 7 ? 10 : age <= 29 ? 6 : age <= 40 ? 3 : 1, base = room * (0.6 + Math.random() * 0.8), ce: any = {};
  for (const k in sk) ce[k] = Math.min(99, Math.round((sk[k] + Math.max(0.5, base + E.gauss() * room * 0.3)) * 10) / 10);
  return ce;
}
async function hourly(s: any, done: string[]) {
  const { data: w } = await sb.from('world').select('*').maybeSingle();
  if (!w || w.meta?.setting_up || Date.now() - Date.parse(w.meta?.hourly_at || 0) < 3600e3) return;
  const regs = etDate() >= MARKET_FROM_REGULARS, firstRegs = regs && !w.meta?.mkt_regs;
  await sb.from('world').update({ meta: { ...w.meta, hourly_at: new Date().toISOString(), gear_cu: true, ...(regs ? { mkt_regs: w.meta?.mkt_regs || new Date().toISOString() } : {}) } }).eq('id', 1);
  // one-off catch-up when the club budgets went up: a few days' worth of upgrades at once
  if (!w.meta?.gear_cu) { try { await rivalGear(done, 4); } catch (e) { console.error('gear catch-up failed', (e as any)?.message); } }
  const { data: rl } = await sb.from('golfers').select('id,listed_at,career,pool_season').is('manager_id', null).not('ask', 'is', null).eq('retired', false).order('listed_at');
  const have = rl || [], drop = firstRegs ? have : have.slice(0, Math.max(s.market_new, have.length - s.market_size + s.market_new));
  if (drop.length && !regs) await sb.from('golfers').update({ ask: null, listed_at: null, retired: true }).in('id', drop.map((g: any) => g.id));
  else if (drop.length) {
    // regulars go back to just playing; made-up faces that never played an event leave the game as before
    // everyone listed now is a real tour regular (picked from the standings), so an unsold one just goes back to
    // playing. (This used to retire golfers it thought had never played, and a 1,000-row limit on that check
    // wrongly retired some busy regulars.)
    const ids = drop.map((g: any) => g.id);
    await sb.from('golfers').update({ ask: null, listed_at: null }).in('id', ids);
  }
  const want = Math.max(0, s.market_size - (have.length - drop.length));
  let added = 0;
  if (want && regs) {
    const byTour = new Map<string, any[]>();
    for (let i = 0; i < want * 3 && added < want; i++) {
      const tour = E.pick(MARKET_TOURS);
      if (!byTour.has(tour)) byTour.set(tour, sellOrder(await regularsOn(tour, w.season), Date.now() - Date.parse(w.season_start + 'T05:00:00Z') < 3 * 864e5));
      const g = byTour.get(tour)!.pop(); if (!g) continue;
      // priced by the seller's style; keener to move a golfer who's struggling or just went down a tour
      const rec = await recordFor(g, w.season), ask = r500((g.val || (await aiWorth(g))) * styleOf(g.stable).sell * (0.88 + Math.random() * 0.37) * (g._poor || g._down ? 0.9 : 1));
      await sb.from('golfers').update({ ask, listed_at: new Date(Date.now() + added).toISOString(), ...rec }).eq('id', g.id);
      await notifyWatchers(g.id, `${g.name}, on your watch list, is for sale: ${fmt$(ask)}. He's on the Market now.`);
      const { data: sec } = await sb.from('golfer_secrets').select('ce').eq('golfer_id', g.id).maybeSingle();
      const room = sec?.ce ? Object.keys(g.sk).reduce((a, k) => a + (sec.ce[k] - g.sk[k]), 0) / Object.keys(g.sk).length : 0;
      if (!sec) await sb.from('golfer_secrets').insert({ golfer_id: g.id, ce: regularCeiling(g.sk, g.yr), peak: 1, agg: 0 });
      else if (room < 1) await sb.from('golfer_secrets').update({ ce: regularCeiling(g.sk, g.yr) }).eq('golfer_id', g.id);
      added++;
    }
  } else if (want) {
    const rows: any[] = [], sx: any[] = [];
    for (let i = 0; i < want; i++) {
      const [tour, yr, mu] = E.pick(MARKET_KINDS), m = marketProspect(tour, yr, mu + Math.round(E.gauss() * 2), s.market_prodigy_pct);
      const ask = Math.round(worthOf({ sk: m.p.sk, yr, eq: {} }, m.p.ce) * (0.85 + Math.random() * 0.45) / 500) * 500;
      rows.push(golferRow({ ...m, arch: m.p.arch, sk: m.p.sk }, { stable: E.pick(RIVALS), career: true, ask, listed_at: new Date().toISOString(), color: Math.floor(Math.random() * 6) }));
      sx.push({ ce: m.p.ce, peak: m.p.peak, agg: m.p.agg });
    }
    await insertGolfers(rows, sx); added = want;
  }
  // rival rosters drop the price on golfers that haven't sold (about every eight hours, 5% at a time, down to 70% of his worth)
  let drops = 0;
  {
    const { data: ls } = await sb.from('golfers').select('id,name,ask,listed_at,sk,yr,eq,tour,val').is('manager_id', null).eq('retired', false).not('ask', 'is', null).lt('listed_at', new Date(Date.now() - 6 * 3600e3).toISOString());
    for (const g of (ls || []) as any[]) {
      if (Math.random() >= 0.12) continue;
      const nw = Math.max(r500((g.val || (await aiWorth(g))) * 0.7), r500(g.ask * 0.95));
      if (nw >= g.ask) continue;
      await sb.from('golfers').update({ ask: nw }).eq('id', g.id).eq('ask', g.ask);
      await notifyWatchers(g.id, `Price drop: ${g.name} is now ${fmt$(nw)} on the Market (was ${fmt$(g.ask)}).`);
      drops++;
    }
  }
  // a few computer coaches on the transfer market too: one rotates out each hour, priced from what he's worth
  {
    const { data: cl } = await sb.from('golfers').select('id,listed_at').eq('retired', true).not('cr', 'is', null).is('manager_id', null).not('ask', 'is', null).order('listed_at');
    const cur = cl || [], out = cur.length >= s.market_coaches ? cur.slice(0, cur.length - s.market_coaches + 1) : [];
    if (out.length) await sb.from('golfers').update({ ask: null, listed_at: null }).in('id', out.map((c: any) => c.id));
    const need = s.market_coaches - (cur.length - out.length);
    if (need > 0) {
      const { data: pool } = await sb.from('golfers').select('id,cr').eq('retired', true).not('cr', 'is', null).is('manager_id', null).is('ask', null).limit(200);
      for (const c of shuffle((pool || []) as any[]).slice(0, need)) if (c.cr?.o) await sb.from('golfers').update({ ask: Math.round(coachValue(c.cr.o) * (0.85 + Math.random() * 0.45) / 500) * 500, listed_at: new Date().toISOString() }).eq('id', c.id);
    }
  }
  // computer coaches: keep the staff at full strength
  const { count: nc } = await sb.from('golfers').select('id', { count: 'exact', head: true }).eq('retired', true).not('cr', 'is', null).is('manager_id', null);
  const add = Math.max(0, s.ai_coaches - (nc || 0));
  if (add) { const cs = Array.from({ length: add }, () => aiCoachRow(Math.floor(Math.random() * 1e9), s.lessons_per_day)); await insertGolfers(cs.map((c) => c.row), cs.map((c) => c.sec)); }
  done.push(`market: ${drop.length} out, ${added} in${regs ? ' (tour regulars)' : ''}${drops ? `, ${drops} price drops` : ''}${add ? `; ${add} new coaches` : ''}`);
  await rivalFranchise(done);
  await refreshValues(done);
  await aiBuys(s, done);
  await aiOffers(s, done);
  await aiLessons(s, done);
}

// the record books, on their own clock tick (never on the same call as the hourly jobs)
async function recordsTick(done: string[]) {
  const { data: w } = await sb.from('world').select('*').maybeSingle();
  if (!w || w.meta?.setting_up) return;
  const now = Date.now();
  // the database works the heavy part out again soon after a tour event finishes (records_if_due, migration 0059); rebuild whenever it has
  const { data: raw } = await sb.from('records_raw').select('at').eq('id', 1).maybeSingle();
  if (!raw?.at || raw.at === w.meta?.records_raw || now - Date.parse(w.meta?.hourly_at || 0) < 40e3) return;
  await sb.from('world').update({ meta: { ...w.meta, records_at: new Date().toISOString(), records_raw: raw.at } }).eq('id', 1);
  try { await buildRecords(w, done); } catch (e) { console.error('records failed', (e as any)?.message || JSON.stringify(e)); done.push(`records failed: ${(e as any)?.message || JSON.stringify(e)}`); }
  try { await worldNo1(done); } catch (e) { console.error('world ranking check failed', (e as any)?.message || JSON.stringify(e)); }
}
// a new World Ranking No. 1 is news for every manager
async function worldNo1(done: string[]) {
  const { data: d, error } = await sb.rpc('world_ranking');
  if (error) throw error;
  const top = d?.rows?.[0];
  if (!top) return;
  const { data: w } = await sb.from('world').select('meta').eq('id', 1).single();
  const was = w?.meta?.wr1;
  if (was?.id === top.id) return;
  await sb.from('world').update({ meta: { ...(w?.meta || {}), wr1: { id: top.id, n: top.n, since: new Date().toISOString() } } }).eq('id', 1);
  if (!was) return; // first run: just remember who is on top
  const { data: ms } = await sb.from('managers').select('id').eq('guest', false);
  const msg = `World Ranking: ${top.n}${top.st ? ` (${top.st})` : ''} is the new world No. 1, taking over from ${was.n}.`;
  for (const m of ms || []) await addNews(m.id, [msg]).catch(() => {});
  done.push(`new world no. 1: ${top.n}`);
}

async function featsCatchup(done: string[]) {
  // one-off catch-up (Dec 17, 2026): feats from the events whose shot detail is still kept (the last 3 days), 6 on each clock tick
  const { data: w } = await sb.from('world').select('meta').eq('id', 1).maybeSingle();
  if (w && !w.meta?.feats_bf_done) {
    const from = w.meta?.feats_bf_at || new Date(Date.now() - 4 * 864e5).toISOString();
    const { data: evs } = await sb.from('events').select('id,name,tour,season,ci,starts_at').eq('status', 'final').eq('test', false).gt('starts_at', from).order('starts_at').limit(6);
    const list = (evs || []).filter((e: any) => !isM(e.tour) && !isT(e.tour));
    for (const e of list) await captureFeats(e).catch(() => {});
    const { data: w2 } = await sb.from('world').select('meta').eq('id', 1).single();
    const last = evs?.length ? evs[evs.length - 1].starts_at : from;
    await sb.from('world').update({ meta: { ...(w2?.meta || {}), feats_bf_at: last, ...((evs?.length || 0) < 6 ? { feats_bf_done: true } : {}) } }).eq('id', 1);
    done.push(`feats catch-up: ${list.length} events`);
  }
}
// ---------- records: feats kept from each finished event, everything else rebuilt hourly ----------
const tourBase = (t: string) => { const b = String(t || '').split(':').pop() || ''; return b === 'col' ? 'col0' : b; };
const ydist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// the best drive, any hole-in-ones and the longest putt holed in one finished stroke event
async function captureFeats(ev: any) {
  if (ev.test) return; // test and custom events never touch the records
  const C = E.COURSES[ev.ci]; if (!C) return;
  const { count: had } = await sb.from('feats').select('id', { count: 'exact', head: true }).eq('event_id', ev.id);
  if (had) return;
  const { data: rows } = await sb.from('event_shots').select('golfer_id,hole,round,shots').eq('event_id', ev.id).lt('round', ev.rounds || 4);
  if (!rows?.length) return;
  const { data: man } = await sb.from('event_players').select('golfer_id').eq('event_id', ev.id).eq('managed', true), ours = new Set((man || []).map((x: any) => x.golfer_id)); // partners' shots are kept too, but the records are for managers' golfers
  let drive: any = null, putt: any = null; const aces: any[] = [];
  for (const r of rows) {
    if (!ours.has(r.golfer_id)) continue;
    if (isW(ev.tour) && (r.round === 1 || ((ev.rounds || 4) > 4 && r.round === 2))) continue; // shared balls: no one golfer's record
    const sh = (r.shots || []).filter((x: any) => x && x.from && x.to && x.k !== 'drop' && x.k !== 'pick'), h = C.holes[r.hole];
    if (!sh.length || !h) continue;
    const t0 = sh[0];
    if (h.par >= 4 && t0.k === 'full') { const d = ydist(t0.from, t0.to); if (d < 450 && (!drive || d > drive.v)) drive = { v: d, g: r.golfer_id }; }
    if (sh.length === 1 && t0.holed) aces.push({ v: ydist(t0.from, t0.to), g: r.golfer_id });
    const last = sh[sh.length - 1];
    if (last.k === 'putt' && last.holed) { const f = ydist(last.from, last.to) * 3; if (!putt || f > putt.v) putt = { v: f, g: r.golfer_id }; }
  }
  const list = [...(drive ? [{ kind: 'drive', ...drive }] : []), ...(putt ? [{ kind: 'putt', ...putt }] : []), ...aces.map((a) => ({ kind: 'ace', ...a }))];
  if (!list.length) return;
  const { data: gs } = await sb.from('golfers').select('id,name,stable').in('id', [...new Set(list.map((x) => x.g))]);
  const gm = new Map((gs || []).map((g: any) => [g.id, g]));
  await sb.from('feats').insert(list.map((x) => ({ kind: x.kind, v: Math.round(x.v * 10) / 10, golfer_id: x.g, golfer: gm.get(x.g)?.name || 'Unknown', stable: gm.get(x.g)?.stable || null, event_id: ev.id, event: ev.name, tour: tourBase(ev.tour), season: ev.season })));
}
async function buildRecords(w: any, done: string[]) {
  const season = w.season || 1, TOURK = ['jr', 'col0', 'p3', 'p2', 'p1', 'c2', 'c1'];
  const gs: any[] = [];
  for (let i = 0; ; i++) { const { data } = await sb.from('golfers').select('id,name,stable,manager_id,yr,retired,ret_age,stats,trophies,tour,country,hof,cr').order('id').range(i * 1000, i * 1000 + 999); gs.push(...(data || [])); if (!data || data.length < 1000) break; }
  const G = new Map(gs.map((g) => [g.id, g]));
  const who = (id: string) => { const g = G.get(id) || {}; return { id, n: g.name || 'Unknown', st: g.manager_id || !g.retired ? (g.stable || null) : null, c: g.country || null, ret: !!g.retired }; };
  // the heavy part is worked out by the database each hour (pg_cron: records-raw, migration 0040)
  const { data: raw, error } = await sb.from('records_raw').select('data').eq('id', 1).maybeSingle();
  if (error) throw error;
  const RD: any = raw?.data || {};
  const R: any = { all: {} }; for (const t of TOURK) R[t] = {};
  const top = (arr: any[], dir: 1 | -1) => arr.sort((a, b) => dir * (a.v - b.v) || (a.s ?? 0) - (b.s ?? 0)).slice(0, 10);
  const put = (k: string, t: string, arr: any[], dir: 1 | -1) => { const v = top(arr, dir); if (v.length) R[t][k] = v; };
  const count = (rows: any[], f: (x: any) => boolean) => { const m = new Map<string, number>(); for (const x of rows) if (f(x)) m.set(x.golfer_id, (m.get(x.golfer_id) || 0) + 1); return [...m].map(([id, v]) => ({ ...who(id), v })); };
  const wins = RD.wins || [];
  for (const t of ['all', ...TOURK]) {
    const inT = (x: any) => t === 'all' || x.tour === t;
    // the overall win records count the Premier Tour only; each tour keeps its own
    const inW = (x: any) => t === 'all' ? x.tour === 'p1' : x.tour === t;
    put('wins', t, count(wins, inW), -1);
    put('majors', t, count(wins, (x) => inW(x) && x.type === 'Major'), -1); // the Finale is its own thing, not a major (Matthew, Dec 23 2026)
    put('finales', t, count(wins, (x) => inW(x) && x.type === 'Finale'), -1);
    put('low_round', t, (RD.rounds || []).filter(inT).map((x: any) => ({ ...who(x.golfer_id), v: x.v, d: `${x.name}, round ${x.r}`, s: x.season })), 1);
    put('low_total', t, (RD.totals || []).filter(inT).map((x: any) => ({ ...who(x.golfer_id), v: x.v, d: x.name, s: x.season })), 1);
    put('margin', t, wins.filter((x: any) => inT(x) && x.runner != null).map((x: any) => ({ ...who(x.golfer_id), v: x.runner - x.ev_par, d: x.name, s: x.season })), -1);
    const ageAt = (x: any) => { const g = G.get(x.golfer_id); return g && !g.retired ? 14 + g.yr - (season - x.season) : null; };
    // age records only where age isn't fixed by the tour (no junior or college); overall = pro and senior tours
    if (t !== 'jr' && t !== 'col0') {
      const aw = wins.filter((x: any) => inW(x) && x.tour !== 'jr' && !String(x.tour).startsWith('col')).map((x: any) => ({ ...who(x.golfer_id), v: ageAt(x), d: x.name, s: x.season })).filter((x: any) => x.v != null && x.v >= 14);
      put('young', t, aw, 1); put('old', t, aw, -1);
    }
  }
  // season titles, from each golfer's trophy cabinet
  const titles = gs.flatMap((g) => (g.trophies || []).filter((x: any) => x.title).map((x: any) => ({ golfer_id: g.id, tour: tourBase(x.t) })));
  for (const t of ['all', ...TOURK]) put('titles', t, count(titles, (x) => t === 'all' ? x.tour === 'p1' : x.tour === t), -1);
  // career totals (everything a golfer has done, wherever he played)
  const st = (g: any, k: string) => Number(g.stats?.[k] || 0);
  put('aces', 'all', gs.map((g) => ({ ...who(g.id), v: st(g, 'aces') + st(g, 'qf_aces') })).filter((x) => x.v > 0), -1);
  put('earn', 'all', gs.map((g) => ({ ...who(g.id), v: st(g, 'earn') + st(g, 'qf_earn') + st(g, 'mp_earn') })).filter((x) => x.v > 0), -1);
  put('top10', 'all', gs.map((g) => ({ ...who(g.id), v: st(g, 'top10') })).filter((x) => x.v > 0), -1);
  // shot feats, recorded from Dec 17, 2026
  const { data: F } = await sb.from('feats').select('kind,v,golfer_id,golfer,stable,event,tour,season').order('v', { ascending: false }).limit(2000);
  for (const kind of ['drive', 'ace', 'putt']) for (const t of ['all', ...TOURK]) {
    put(kind, t, (F || []).filter((x: any) => x.kind === kind && (t === 'all' || x.tour === t)).map((x: any) => ({ ...who(x.golfer_id), n: G.get(x.golfer_id)?.name || x.golfer, v: x.v, d: x.event, s: x.season })), -1);
  }
  // ---- the four majors by name, from each golfer's trophy cabinet: champions, most titles, and the Grand Slam (all four) ----
  const majOf = (g: any) => (g.trophies || []).filter((x: any) => x.t === 'p1' && (x.maj || MAJORS.includes(x.n)) && MAJORS.includes(x.n));
  const MJ: any = {};
  for (const nm of MAJORS) {
    const champs = gs.flatMap((g) => majOf(g).filter((x: any) => x.n === nm).map((x: any) => ({ ...who(g.id), s: x.s })));
    champs.sort((a, b) => b.s - a.s);
    const most = [...champs.reduce((m, x) => m.set(x.id, (m.get(x.id) || 0) + 1), new Map<string, number>())].map(([id, v]) => ({ ...who(id), v })).sort((a, b) => b.v - a.v).slice(0, 10);
    MJ[nm] = { champs: champs.slice(0, 40), most };
  }
  // the Grand Slam: won all four in a career; "s" is the season he completed it
  const slam = gs.map((g) => { const ts = majOf(g); if (!MAJORS.every((nm) => ts.some((x: any) => x.n === nm))) return null;
    const done4 = Math.max(...MAJORS.map((nm) => Math.min(...ts.filter((x: any) => x.n === nm).map((x: any) => x.s))));
    return { ...who(g.id), s: done4, v: ts.length }; }).filter(Boolean).sort((a: any, b: any) => a.s - b.s);
  // the Premier Tour Finale is shown beside the majors but never counted as one
  const honours = (g: any) => { const m: Record<string, number> = {}; for (const x of majOf(g)) m[x.n] = (m[x.n] || 0) + 1;
    const fin = (g.trophies || []).filter((x: any) => x.t === 'p1' && (x.fin || /Finale$/.test(x.n))).length; if (fin) m['Premier Tour Finale'] = fin;
    return { mjn: m, slam: MAJORS.every((nm) => m[nm]) }; };
  // ---- Hall of Fame: published bars; a retired golfer who reached any of them is inducted once ----
  const HOF = { wins: 5, majors: 2, titles: 2, earn: 10e6 };
  const per = new Map<string, any>();
  const P = (id: string) => { let x = per.get(id); if (!x) per.set(id, x = { wins: 0, majors: 0, finales: 0, titles: 0 }); return x; };
  // only the Premier Tour counts toward the Hall of Fame (Matthew, Dec 17 2026)
  for (const x of wins) { if (x.tour !== 'p1') continue; const p = P(x.golfer_id); p.wins++; if (x.type === 'Major') p.majors++; if (x.type === 'Finale') p.finales++; }
  for (const x of titles) if (x.tour === 'p1') P(x.golfer_id).titles++;
  const p1earn = new Map<string, number>((RD.p1earn || []).map((x: any) => [x.golfer_id, Number(x.v) || 0]));
  const card = (g: any) => { const p = per.get(g.id) || { wins: 0, majors: 0, finales: 0, titles: 0 }, earn = p1earn.get(g.id) || 0;
    const why = [p.wins >= HOF.wins && `${p.wins} Premier Tour wins`, p.majors >= HOF.majors && `${p.majors} Premier Tour majors`, p.titles >= HOF.titles && `${p.titles} Premier Tour titles`, earn >= HOF.earn && 'over $10M in Premier Tour prize money'].filter(Boolean);
    return { id: g.id, n: g.name, c: g.country, st: g.stable || null, w: p.wins, mj: p.majors, fi: p.finales, ti: p.titles, earn, aces: st(g, 'aces') + st(g, 'qf_aces'), t10: st(g, 'top10'), low: g.stats?.low ?? null, ev: st(g, 'ev'), age: g.retired ? (g.ret_age ?? null) : 14 + g.yr, why, ...honours(g) }; };
  const hall: any[] = [], watch: any[] = [];
  for (const g of gs) {
    const c = card(g);
    if (!c.why.length) { if (g.hof) { g.hof = null; await sb.from('golfers').update({ hof: null }).eq('id', g.id); } continue; }
    if (g.retired) {
      if (!g.hof) {
        g.hof = { at: new Date().toISOString(), season, why: c.why };
        await sb.from('golfers').update({ hof: g.hof }).eq('id', g.id);
        const { data: ms } = await sb.from('managers').select('id').eq('guest', false);
        for (const m of ms || []) await addNews(m.id, [`Hall of Fame: ${g.name} has been inducted (${c.why.join(', ')}).`]).catch(() => {});
        done.push(`hall of fame: ${g.name}`);
      }
      hall.push({ ...c, in: g.hof.season, at: g.hof.at });
    } else watch.push(c);
  }
  hall.sort((a, b) => b.mj - a.mj || b.w - a.w || b.earn - a.earn);
  watch.sort((a, b) => b.mj - a.mj || b.w - a.w || b.earn - a.earn);
  await sb.from('records_cache').upsert({ id: 1, data: { R, season, hall, watch: watch.slice(0, 20), bars: HOF, majors: MJ, slam }, at: new Date().toISOString() });
  done.push('records rebuilt');
}

// ---------- one-off (Dec 9, 2026): put back coaches' ratings ----------
// The Dec 8 midnight refresh re-rated every existing coach with the new (v2) rule by mistake. Coaches who
// retired before then get their old ratings back. Runs once, claimed through world.meta.
let coachFixDone = false;
async function restoreCoachesV1(done: string[]) {
  if (coachFixDone) return;
  const { data: w } = await sb.from('world').select('meta').single();
  if (w?.meta?.coach_fix1) { coachFixDone = true; return; }
  const { data: cl } = await sb.from('world').update({ meta: { ...(w?.meta || {}), coach_fix1: true } }).eq('id', 1).is('meta->coach_fix1', null).select('id');
  if (!cl?.length) { coachFixDone = true; return; }
  const { data: cs } = await sb.from('golfers').select('id,sk,best,cr').eq('retired', true).not('cr', 'is', null).is('cr->v', null);
  const ids = (cs || []).map((c: any) => c.id), m = new Map<string, any>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await sb.from('golfer_secrets').select('golfer_id,co').in('golfer_id', ids.slice(i, i + 200));
    for (const x of data || []) m.set(x.golfer_id, x.co);
  }
  let n = 0;
  for (const c of cs || []) {
    const o = coachRatings(c, m.get(c.id) || rawCo(c.id), 1);
    if (JSON.stringify(o) === JSON.stringify(c.cr.o)) continue;
    await sb.from('golfers').update({ cr: { ...c.cr, o } }).eq('id', c.id); n++;
  }
  coachFixDone = true;
  done.push(`coaches: ${n} ratings put back`);
}

// ---------- one-off: give every computer golfer and coach a name of his own ----------
// Some older golfers share a name with another. Each name is kept by one golfer (a manager's own first,
// then an active golfer over a coach, then the oldest); the other computer golfers get a new name from
// their own country. Managers' golfers are never renamed. Runs once, claimed through world.meta.
let namesDone = false;
async function dedupeNames(done: string[]) {
  if (namesDone) return;
  const { data: w } = await sb.from('world').select('meta').single();
  if (w?.meta?.names_v1) { namesDone = true; return; }
  const { data: cl } = await sb.from('world').update({ meta: { ...(w?.meta || {}), names_v1: true } }).eq('id', 1).is('meta->names_v1', null).select('id');
  if (!cl?.length) { namesDone = true; return; }
  const all: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('id,name,country,manager_id,retired,created_at').order('created_at').range(from, from + 999);
    all.push(...(data || [])); if (!data || data.length < 1000) break;
  }
  const taken = new Set(all.map((g) => String(g.name).toLowerCase())), groups = new Map<string, any[]>();
  for (const g of all) { const k = String(g.name).toLowerCase(); (groups.get(k) || groups.set(k, []).get(k)!).push(g); }
  let n = 0;
  for (const gs of groups.values()) {
    if (gs.length < 2) continue;
    gs.sort((a, b) => (b.manager_id ? 1 : 0) - (a.manager_id ? 1 : 0) || (a.retired ? 1 : 0) - (b.retired ? 1 : 0) || Date.parse(a.created_at) - Date.parse(b.created_at));
    for (const g of gs.slice(1)) {
      if (g.manager_id) continue;
      const name = uniqueName(g.country, taken);
      await sb.from('golfers').update({ name }).eq('id', g.id); n++;
    }
  }
  namesDone = true;
  done.push(`names: ${n} computer golfers renamed`);
}

// ---------- the Monday season recap ----------
// Once the season has rolled over, at 8am New York time on the Monday, each manager gets a recap of the
// season just finished: every golfer's results and where the money came from and went. Saved for the
// Recap page, with a News line and a phone alert.
let recapDone = 0;
async function recapsDue(done: string[]) {
  const { data: w } = await sb.from('world').select('season,season_start').single();
  const P = (w?.season || 1) - 1;
  if (P < 1 || recapDone === P || !w?.season_start) return;
  const [y, m, d] = w.season_start.split('-').map(Number);
  const due = etInstant(y, m, d, 8).getTime();
  if (Date.now() < due || Date.now() > due + 3 * 864e5) return;
  const { count } = await sb.from('recaps').select('season', { count: 'exact', head: true }).eq('season', P);
  if (count) { recapDone = P; return; }
  // the season's week, from just after one rollover to just after the next (so season bonuses and NIL deals count)
  const t1 = new Date(etInstant(y, m, d, 0).getTime() + 30 * 60e3), t0 = new Date(t1.getTime() - 7 * 864e5);
  const { data: mgrs } = await sb.from('managers').select('id');
  const rows: any[] = [];
  for (const mg of mgrs || []) {
    const data = await buildRecap(mg.id, P, t0.toISOString(), t1.toISOString());
    if (data) rows.push({ manager_id: mg.id, season: P, data });
  }
  if (!rows.length) { recapDone = P; return; }
  // saved once: if two clock calls got here together, only the one that saves a row sends its alert
  const { data: saved } = await sb.from('recaps').upsert(rows, { onConflict: 'manager_id,season', ignoreDuplicates: true }).select('manager_id');
  for (const r of saved || []) {
    const x = rows.find((q) => q.manager_id === r.manager_id)!.data;
    const bits = [x.wins ? `${x.wins} win${x.wins === 1 ? '' : 's'}` : '', x.top10 ? `${x.top10} top-10${x.top10 === 1 ? '' : 's'}` : ''].filter(Boolean);
    await addNews(r.manager_id, [`Your Season ${P} recap is ready: ${bits.length ? bits.join(' and ') + ', ' : ''}${x.net >= 0 ? 'up' : 'down'} ${fmt$(Math.abs(x.net))} for the season. See how every golfer did on the Recap page.`], 'recap');
  }
  recapDone = P;
  done.push(`season ${P} recaps: ${saved?.length || 0} sent`);
}
async function buildRecap(mid: string, P: number, t0: string, t1: string) {
  const [{ data: gs }, { data: evs }, { data: mon }] = await Promise.all([
    sb.from('golfers').select('id,name,country,tour,yr,retired,college,seasons').eq('manager_id', mid),
    sb.rpc('recap_events', { mid, t0, t1 }),
    sb.rpc('recap_money', { mid, t0, t1 }),
  ]);
  const ev = (evs || []) as any[], mo = (mon || []) as any[];
  const golfers = ((gs || []) as any[]).map((g) => {
    const e = (g.seasons || []).find((s: any) => s.gs === P);
    const main = ev.find((x) => x.golfer_id === g.id && x.main), quick = ev.find((x) => x.golfer_id === g.id && !x.main);
    if (!e && !main && !quick) return null;
    const gm = mo.filter((x) => x.golfer_id === g.id), inn = gm.reduce((a, x) => a + Number(x.inn), 0), out = gm.reduce((a, x) => a + Number(x.outt), 0);
    const from = e?.tour || g.tour;
    let next = '';
    if (g.retired) next = 'Retired: now coaching';
    else if (g.tour === from) next = E.isCol(g.tour) ? `Back for his ${(classOf(g.yr) || '').toLowerCase()} year` : `Stays on the ${E.TOURS[g.tour]?.name || g.tour}`;
    else if (E.UP[from] === g.tour) next = `Promoted to the ${E.TOURS[g.tour].name}`;
    else if (E.DOWN[from] === g.tour) next = `Relegated to the ${E.TOURS[g.tour].name}`;
    else if (E.isCol(g.tour)) next = g.college ? `Plays for ${g.college}` : 'Off to college';
    else next = `Now on the ${E.TOURS[g.tour]?.name || g.tour}`;
    const pick = (x: any) => x ? { n: x.n, made: x.made, wins: x.wins, top10: x.top10, best: x.best, best_ev: x.best_ev, pay: Number(x.pay), aces: x.aces, doubled: x.doubled, won: x.won_evs || [] } : null;
    return { id: g.id, name: g.name, country: g.country, tour: from, rank: e?.rank ?? null, pts: e?.pts ?? 0, bonus: e?.bonus ?? 0, title: e?.rank === 1 && e?.pts > 0,
      main: pick(main), quick: quick ? { ...pick(quick), won: [] } : null, inn, out, next };
  }).filter(Boolean) as any[];
  const kinds: Record<string, { inn: number; out: number }> = {};
  for (const x of mo) { const k = (kinds[x.kind] ??= { inn: 0, out: 0 }); k.inn += Number(x.inn); k.out += Number(x.outt); }
  const inn = Object.values(kinds).reduce((a, k) => a + k.inn, 0), out = Object.values(kinds).reduce((a, k) => a + k.out, 0);
  if (!golfers.length && !inn && !out) return null;
  golfers.sort((a, b) => (b.main?.wins || 0) - (a.main?.wins || 0) || (a.rank ?? 999) - (b.rank ?? 999));
  const sum = (f: (g: any) => number) => golfers.reduce((a, g) => a + f(g), 0);
  return { season: P, golfers, kinds, inn, out, net: inn - out,
    wins: sum((g) => g.main?.wins || 0), top10: sum((g) => g.main?.top10 || 0), titles: golfers.filter((g) => g.title).length,
    bonus: sum((g) => g.bonus || 0), aces: sum((g) => (g.main?.aces || 0) + (g.quick?.aces || 0)) };
}

// ---------- franchise players ----------
// Once a day each rival roster names its franchise player(s): its best golfers, weighted to what its style values.
async function rivalFranchise(done: string[]) {
  const { data: w } = await sb.from('world').select('meta').single();
  if (w?.meta?.franchise_at && Date.now() - Date.parse(w.meta.franchise_at) < 20 * 3600e3) return;
  await sb.from('world').update({ meta: { ...(w?.meta || {}), franchise_at: new Date().toISOString() } }).eq('id', 1);
  const all: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('id,name,stable,tour,yr,sk,franchise').is('manager_id', null).eq('retired', false).in('stable', RIVALS).gte('yr', 4).range(from, from + 999);
    all.push(...(data || [])); if (!data || data.length < 1000) break;
  }
  const tourW = (t: string) => (['p1', 'c1'].includes(t) ? 6 : ['p2', 'c2'].includes(t) ? 3 : t === 'p3' ? 1 : 0);
  const want = new Set<string>();
  for (const rival of RIVALS) {
    // its own call: how many to tag this week; ageing golfers slip down its list, and it sticks with the ones it
    // already tagged unless someone has clearly passed them
    const st = styleOf(rival), will = rivalWill(rival);
    all.filter((g) => g.stable === rival).map((g) => ({ id: g.id, p: E.ovr(g.sk) + tourW(g.tour) + styleLikes(st, g) * 5 - Math.max(0, ageOf(g.yr) - 31) * 1.3 + (g.franchise && ageOf(g.yr) < 34 ? 3 : 0) + Math.random() }))
      .sort((a, b) => b.p - a.p).slice(0, will.n).forEach((x) => want.add(x.id));
  }
  const onG = all.filter((g) => want.has(g.id) && !g.franchise), offG = all.filter((g) => !want.has(g.id) && g.franchise);
  const on = onG.map((g) => g.id), off = offG.map((g) => g.id);
  for (const g of offG) await notifyWatchers(g.id, `${g.stable} has taken the franchise tag off ${g.name}. He could be had for a fair price now.`);
  for (const g of onG) await notifyWatchers(g.id, `${g.stable} has named ${g.name} a franchise player. He's off the table unless you make a huge offer.`);
  if (on.length) await sb.from('golfers').update({ franchise: true, ask: null, listed_at: null }).in('id', on);
  if (off.length) await sb.from('golfers').update({ franchise: false }).in('id', off);
  await sb.from('golfers').update({ franchise: false }).eq('franchise', true).not('manager_id', 'is', null); // sold to a manager: just a golfer now
  done.push(`franchise players: ${want.size} (${on.length} new)`);
}

// ---------- rival rosters train ----------
// Every night each rival golfer gets the same sessions a manager's golfer gets (sessions_per_day), less any lessons
// he had with managers' coaches that day. He drills the skill that lifts him most, with the roster's coach for the day: a coach
// from the computer's market, the better ones going to the rosters that spend. Same gains, same multipliers as a
// manager's golfer, so a manager only pulls ahead by training every day with better coaches.
// the skill whose drill would raise a golfer's overall most: room to grow times its weight in the overall
function focusPick(g: any, ce: any, keys: string[] = E.KEYS) {
  const base = E.ovr(g.sk);
  let best = keys[0], bv = -1;
  for (const k of keys) {
    const room = E.clamp(1 - Math.pow(g.sk[k] / ce[k], 3), 0, 1);
    if (room <= 0) continue;
    const t = { ...g.sk, [k]: Math.min(ce[k], g.sk[k] + 5.7 * room) };
    const v = (E.ovr(t) - base) * (0.85 + Math.random() * 0.3);
    if (v > bv) { bv = v; best = k; }
  }
  return best;
}
// The day whose training falls due at midnight: yesterday in New York.
const drillDay = () => { const d = new Date(etDate() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
const drillClaim = async (take: boolean, force = false) => (await sb.rpc('drill_claim', { take, force })).data === true;
// Anyone the midnight run didn't reach (it was cut off, or the database said no) is trained by the next call, a few seconds later.
async function missedDrills(s: any, done: string[]) {
  const { data: w } = await sb.from('world').select('last_daily,meta').maybeSingle(), day = drillDay();
  if (!w || w.meta?.setting_up || w.last_daily !== etDate()) return;
  const { data: late } = await sb.from('golfers').select('id').eq('retired', false).lt('drilled', day).limit(1);
  if (!late?.length || !(await drillClaim(true))) return;
  {
    const news: Record<string, string[]> = {};
    const n = await trainMine(s, (mid, t) => (news[mid] ??= []).push(t));
    for (const mid in news) await addNews(mid, news[mid]);
    await rivalTraining(s, done);
    done.push(`caught up on missed training (${n} managed)`);
    // if anyone is still behind, or this call dies, the claim runs out by itself in three minutes and it's tried again
    const { data: still } = await sb.from('golfers').select('id').eq('retired', false).lt('drilled', day).limit(1);
    if (!still?.length) await drillClaim(false);
  }
}
async function rivalTraining(s: any, done: string[]) {
  const day = drillDay();
  const all: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('id,stable,yr,sk,best,stats,fatigue,trained,drilled').is('manager_id', null).eq('retired', false).lt('drilled', day).order('id').range(from, from + 999);
    all.push(...(data || [])); if (!data || data.length < 1000) break;
  }
  const ce = new Map<string, any>();
  for (let i = 0; i < all.length; i += 300) {
    const { data } = await sb.from('golfer_secrets').select('golfer_id,ce').in('golfer_id', all.slice(i, i + 300).map((g) => g.id));
    for (const x of data || []) ce.set(x.golfer_id, x.ce);
  }
  const { data: mc } = await sb.from('golfers').select('cr').eq('retired', true).not('cr', 'is', null).is('manager_id', null);
  const coaches = ((mc || []) as any[]).map((c) => c.cr?.o).filter(Boolean);
  const avgO = (o: any) => (o.s + o.m + o.l + o.x) / 4;
  // each roster's coach for the night: big spenders and win-now rosters pick the best of three, bargain hunters the cheaper of two
  const coachOf = new Map<string, any>();
  for (const r of RIVALS) {
    if (!coaches.length) break;
    const k = styleOf(r).k, n = k === 'spender' || k === 'winnow' ? 3 : k === 'bargain' ? 2 : 1;
    const picks = Array.from({ length: n }, () => E.pick(coaches)).sort((a, b) => avgO(b) - avgO(a));
    coachOf.set(r, k === 'bargain' ? picks[picks.length - 1] : picks[0]);
  }
  const per = s.sessions_per_day || 3; let rows: any[] = [], sessions = 0, n = 0;
  // saved a hundred at a time, each with the day, so nothing done is lost and nobody is done twice
  const save = async () => {
    if (!rows.length) return;
    const { data, error } = await sb.rpc('save_drills', { rows, day });
    if (error) console.error('save_drills', error.message); // they stay behind, and the next call tries again
    n += data || 0; rows = [];
  };
  for (const g of all) {
    const c = ce.get(g.id) || botCeiling(g.sk, g.yr), a = g.stats?.ail, used = a?.d === day ? a.n || 0 : a?.y?.[0] === day ? a.y[1] : 0;
    // whole days missed before this one (the game was down) are made up too, up to a week
    const days = E.clamp(Math.round((Date.parse(day) - Date.parse(g.drilled)) / 864e5) || 1, 1, 7), left = Math.max(0, per * days - used);
    g.fatigue = 0;
    const o = coachOf.get(g.stable);
    for (let i = 0; i < left; i++) {
      // focused drills, like a manager: the one skill that lifts his overall most today (by its room to grow), with a little variety
      const k = focusPick(g, c), u = 'smlx'.split('').find((a) => E.SUB[a].includes(k))!;
      trainOnce(g, c, k, o ? coMult(o[u] || 40, s.coach_max || 1.5) : 1, s);
      sessions++;
    }
    rows.push({ id: g.id, sk: g.sk, best: Math.max(g.best || 0, E.ovr(g.sk)) });
    if (rows.length >= 100) await save();
  }
  await save();
  done.push(`rival training: ${sessions} sessions for ${n} golfers`);
}

// ---------- rival rosters buy clubs and caddies ----------
// Once a day each rival roster upgrades a few of its golfers' clubs and caddies, whichever he has least of, by style: big spenders and win-now rosters
// kit out their top-tour pros (and are the ones who go to prototypes), youth developers their young golfers,
// bargain hunters hardly at all. Clubs stay with a golfer when he's sold, whoever buys him.
// upgrades per roster per day (raised Dec 20 2026: computer rosters were far behind managers on clubs; by a third Dec 31 2026, when caddies were added)
const GEAR_BUDGET: Record<string, number> = { spender: 19, winnow: 16, youth: 13, steady: 11, shrewd: 11, impulsive: 11, bargain: 5 };
export async function rivalGear(done: string[], mult = 1) {
  const all: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('id,stable,tour,yr,sk,eq').is('manager_id', null).eq('retired', false).in('stable', RIVALS).range(from, from + 999);
    all.push(...(data || [])); if (!data || data.length < 1000) break;
  }
  const tourW = (t: string) => (['p1', 'c1'].includes(t) ? 2 : ['p2', 'c2'].includes(t) ? 1 : t === 'p3' ? 0.5 : t === 'col0' ? 0.4 : 0.3);
  let n = 0;
  const ups: { id: string; eq: any }[] = [];
  for (const rival of RIVALS) {
    const st = styleOf(rival), mine = all.filter((g) => g.stable === rival);
    const pick = mine.map((g) => ({ g, p: styleLikes(st, g) + tourW(g.tour) + E.ovr(g.sk) / 100 + Math.random() * 0.6 })).sort((a, b) => b.p - a.p);
    let left = Math.round((GEAR_BUDGET[st.k] ?? 11) * mult);
    for (const { g } of pick) {
      if (left <= 0) break;
      const eq = { ...(g.eq || {}) }, u = shuffle('smlx'.split('')).sort((a: string, b: string) => (eq[a] || 0) - (eq[b] || 0))[0], lvl = eq[u] || 0;
      if (lvl >= 3) continue;
      // the dearer the upgrade, the choosier they are: tour-level clubs for most, prototypes for pros on the top two tours
      // (any roster but the bargain hunters), and juniors only from rosters that develop youth or spend big
      if (g.tour === 'jr' && !['youth', 'spender'].includes(st.k)) continue;
      const go = lvl === 0 ? 1 : lvl === 1 ? 0.8 : st.k !== 'bargain' && tourW(g.tour) >= 1 ? 0.6 : 0.1;
      if (Math.random() >= go) continue;
      eq[u] = lvl + 1;
      ups.push({ id: g.id, eq });
      n++; left--;
    }
  }
  for (let i = 0; i < ups.length; i += 25) await Promise.all(ups.slice(i, i + 25).map((x) => sb.from('golfers').update({ eq: x.eq }).eq('id', x.id)));
  if (n) done.push(`rival clubs and caddies: ${n} upgrades`);
}

// ---------- the daily refresh ----------
async function dailyIfDue(s: any, done: string[]) {
  const { data: w } = await sb.from('world').select('*').single();
  if (!w || w.meta?.setting_up) return;
  const today = etDate();
  if (w.last_daily === today) return;
  const { data: cl } = await sb.from('world').update({ last_daily: today }).eq('id', 1).or(`last_daily.is.null,last_daily.neq.${today}`).select('id');
  if (!cl?.length) return;
  await drillClaim(true, true); // until this is done, missedDrills keeps out
  if (today > w.season_end) await rollover(w, s, done);
  await dailyRefresh(s, done);
  await rivalGear(done);
  await rivalTraining(s, done);
  await drillClaim(false);
  // (old replays and logs are cleared every hour by the database itself: prune_history, migration 0065)
  const { data: pg, error: pge } = await sb.rpc('prune_guests');
  done.push(pge ? `guest prune failed: ${pge.message}` : `guests ${JSON.stringify(pg)}`);
}
async function trainMine(s: any, say: (mid: string, t: string) => void) {
  const day = drillDay();
  // your golfers: standing orders spend any unused session, then everything refreshes
  const { data: gs } = await sb.from('golfers').select('*').not('manager_id', 'is', null).eq('retired', false).lt('drilled', day);
  const ids = (gs || []).map((g: any) => g.id);
  const { data: secs } = ids.length ? await sb.from('golfer_secrets').select('golfer_id,ce').in('golfer_id', ids) : { data: [] };
  const cem = new Map((secs || []).map((x: any) => [x.golfer_id, x.ce]));
  for (const g of gs || []) {
    const ce = cem.get(g.id);
    if (g.orders && g.sessions > 0 && ce) {
      for (let i = 0; i < g.sessions; i++) {
        const o = g.orders, what = o.rest_below && stam(g) < o.rest_below ? 'rest' : o.focus === 'rest' ? 'rest' : trainWhat(g, ce, o.focus);
        const L = await lesson(g, what, s);
        if (L.clear) g.coach_id = null;
        const before = { ...g.sk };
        const msg = trainOnce(g, ce, what, L.cm, s);
        await logTrain(g, what, before, L, true);
        if (o.report) say(g.manager_id, `${g.name}'s standing orders: ${msg}${L.note}`);
      }
    }
    for (const u of 'sml') if (!g.trained?.[u]) for (const k of E.SUB[u]) g.sk[k] = Math.max(20, g.sk[k] - s.rust_per_day);
    await sb.from('golfers').update({ sk: g.sk, trained: {}, sessions: s.sessions_per_day, fatigue: Math.max(0, g.fatigue - s.recovery_per_day), carry: g.carry, coach_id: g.coach_id, drilled: day }).eq('id', g.id);
  }
  return (gs || []).length;
}
async function dailyRefresh(s: any, done: string[]) {
  const news: Record<string, string[]> = {};
  const say = (mid: string, t: string) => (news[mid] ??= []).push(t);
  const mineN = await trainMine(s, say);
  // college offers nobody answered: after 2 days he takes the best
  const { data: undecided } = await sb.from('golfers').select('id,name,manager_id,offers').not('offers', 'is', null);
  for (const g of undecided || []) {
    if (g.offers.tp || Date.now() - Date.parse(g.offers.at) < 2 * 864e5 || !g.offers.list?.length) continue;
    let o: any = null;
    for (const x of g.offers.list) if (await joinSchool(g.id, x.college)) { o = x; break; }
    if (!o) { const { data: c } = await sb.from('golfers').select('college').eq('tour', 'col0').eq('retired', false); const n = (k: string) => (c || []).filter((x: any) => x.college === k).length; o = { college: [...E.COLLEGES].sort((a: string, b: string) => n(a) - n(b))[0], nil: g.offers.list.at(-1).nil }; }
    await sb.from('golfers').update({ college: o.college, offers: null }).eq('id', g.id);
    await spendNil(o.college, o.nil, g.name);
    if (g.manager_id) { await cash(g.manager_id, o.nil, 'nil', `${g.name}: NIL deal with ${o.college}`); say(g.manager_id, `${g.name} took the best offer and signed with ${o.college}: ${fmt$(o.nil)} NIL deal.`); }
  }
  // anyone in college with no school and no offers to choose from (it shouldn't happen) walks on at the shortest roster
  const { data: lost } = await sb.from('golfers').select('id,name,manager_id').eq('tour', 'col0').eq('retired', false).is('college', null).is('offers', null);
  if (lost?.length) {
    const { data: c } = await sb.from('golfers').select('college').eq('tour', 'col0').eq('retired', false), n = (k: string) => (c || []).filter((x: any) => x.college === k).length;
    for (const g of lost) { const college = [...E.COLLEGES].sort((a: string, b: string) => n(a) - n(b))[0]; c!.push({ college }); await sb.from('golfers').update({ college }).eq('id', g.id); if (g.manager_id) say(g.manager_id, `${g.name} walked on at ${college}.`); }
  }
  // coaches: only managers' golfers take lessons. Each coach starts the day with a full diary.
  // A computer coach who was fully booked raises his fee a little; one nobody booked drifts back toward a fair price.
  const { data: cs } = await sb.from('golfers').select('id,name,manager_id,sk,best,stats,trophies,seasons,tour,cr,stable').eq('retired', true).not('cr', 'is', null);
  const cids = (cs || []).map((c: any) => c.id);
  const { data: csec } = cids.length ? await sb.from('golfer_secrets').select('golfer_id,co').in('golfer_id', cids) : { data: [] };
  const com = new Map((csec || []).map((x: any) => [x.golfer_id, x.co]));
  const L = s.lessons_per_day;
  for (const c of cs || []) {
    const o = coachRatings(c, com.get(c.id) || rawCo(c.id)), cr = { ...c.cr, o }, fair = fairPrice(o, fameOf(c)), booked = Math.max(0, L - (cr.left ?? L));
    cr.last = booked;
    if (c.manager_id && cr.ai) say(c.manager_id, `${c.name} coached ${cr.ai} golfer${cr.ai === 1 ? '' : 's'} from rival rosters yesterday: +${fmt$(cr.aiEarn || 0)}. Those lessons don't count toward his daily limit.`);
    cr.ai = 0; cr.aiEarn = 0;
    if (!c.manager_id) {
      if (booked >= L) cr.price = Math.round(cr.price * 1.08 / 50) * 50;
      else if (booked === 0 && cr.price > fair) cr.price = Math.max(fair, Math.round(cr.price * 0.95 / 50) * 50);
    }
    cr.left = L;
    await sb.from('golfers').update({ cr }).eq('id', c.id);
  }
  // the transfer market: rival coaches buy listed golfers, and list a few of their own
  const { data: listed } = await sb.from('golfers').select('id,name,manager_id,sk,yr,ask,tour').not('manager_id', 'is', null).not('ask', 'is', null).eq('retired', false);
  for (const g of listed || []) {
    const val = await aiWorth(g);
    if (canSell(g) && g.ask > val * 1.75) say(g.manager_id, `No roster will go near ${fmt$(g.ask)} for ${g.name}. The market has him at ${fmt$(val)}.`);
  }
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`daily refresh: ${mineN} golfers, ${(cs || []).length} coaches`);
}

// ---------- offers ----------
async function portals(done: string[]) {
  const { data: w } = await sb.from('world').select('season').maybeSingle(), news: Record<string, string[]> = {};
  if (!w) return;
  try { const n = await portalTick(w.season, (mid, t) => (news[mid] ??= []).push(t)); if (n) done.push(`transfer portal: ${n}`); } catch (e) { console.error('portal', (e as any)?.message || e); }
  for (const mid in news) await addNews(mid, news[mid]);
}
async function activeCount(mid: string) {
  const { count } = await sb.from('golfers').select('id', { count: 'exact', head: true }).eq('manager_id', mid).eq('retired', false);
  return count || 0;
}
const closeO = (o: any, status: string, extra: any = {}) => sb.from('offers').update({ status, decided_at: new Date().toISOString(), ...extra }).eq('id', o.id).in('status', ['open', 'countered']);
// Each call: lapse old offers, and let rival rosters answer the ones that are due.
async function offersTick(s: any, done: string[]) {
  const now = new Date().toISOString(), news: Record<string, string[]> = {}, say = (mid: string, t: string) => (news[mid] ??= []).push(t);
  const { data: old } = await sb.from('offers').select('*').in('status', ['open', 'countered']).lt('expires_at', now).limit(50);
  const names = async (id: string) => { const { data } = await sb.from('golfers').select('name').eq('id', id).maybeSingle(); return data?.name || 'him'; };
  for (const o of old || []) {
    await closeO(o, 'expired');
    const gn = await names(o.golfer_id);
    if (o.from_mid && o.to_mid) { say(o.from_mid, `Your ${fmt$(o.amount)} offer for ${gn} lapsed: ${o.to_name} never answered.`); say(o.to_mid, `${o.from_name}'s offer for ${gn} lapsed.`); }
    else if (o.from_mid && o.status === 'countered') say(o.from_mid, `The ${fmt$(o.counter)} counter-offer for ${gn} has lapsed.`);
    else if (o.to_mid) say(o.to_mid, `${o.from_name}'s offer for ${gn} lapsed.`);
  }
  const { data: due } = await sb.from('offers').select('*').in('status', ['open', 'countered']).lte('respond_at', now).limit(20);
  let n = 0;
  for (const o of due || []) {
    n++;
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,stable,retired,yr,sk,ask,listed_at,tour,franchise,cr').eq('id', o.golfer_id).maybeSingle();
    // coaches (retired golfers who coach) are bought and sold by offer too
    const coach = !!(g?.retired && g.cr?.o);
    if (!g || (g.retired && !coach)) { await closeO(o, 'void'); continue; }
    if (o.from_mid && !o.to_mid && o.status === 'open') {
      // a person bidding for a rival's golfer, or a tour regular
      const who = o.to_name === 'the tour' ? `${g.name}'s people` : o.to_name;
      if (g.manager_id || (g.stable || 'the tour') !== o.to_name) { await closeO(o, 'void'); say(o.from_mid, `${g.name} signed somewhere else before ${who} could answer your offer.`); continue; }
      // what they'll take. A golfer listed on the market is never worth more to them than his listed price: they take
      // a little under it (more the longer he's sat there), and a counter lands between your offer and the price.
      // a coach they haven't listed is worth a premium to them: about 1.2x his value
      let want = coach ? coachValue(g.cr.o) * 1.2 : await aiAsk(g);
      const ask = g.ask > 0 ? g.ask : 0;
      if (ask) {
        const days = g.listed_at ? (Date.now() - Date.parse(g.listed_at)) / 864e5 : 0;
        want = Math.min(want, ask * (0.93 - Math.min(0.08, days * 0.02)));
      }
      // their style (what they ask for golfers they like keeping) and how they feel about this manager
      const st = styleOf(o.to_name), rel = await relOf(o.from_mid, o.to_name), rounds = o.rounds || 0, prev = o.counter || 0;
      want = r500(want * st.sell * (1 + (coach ? 0 : 0.06 * styleLikes(st, g))) * (1 - 0.02 * rel.mood));
      if (ask) want = Math.min(want, ask);
      // a franchise player: only a huge offer gets a hearing, and they may say no even then
      if (g.franchise && !coach) {
        const f = rivalWill(o.to_name), target = r500(want * f.mult);
        if (o.amount < target) {
          const near = o.amount >= target * 0.85 && !rounds && !f.never;
          if (near) {
            await sb.from('offers').update({ status: 'countered', counter: target, respond_at: null, rounds: Math.max(rounds, st.patience - 1), expires_at: new Date(Date.now() + 24 * 3600e3).toISOString() }).eq('id', o.id);
            say(o.from_mid, `${g.name} is ${who}'s franchise player. They'd only think about letting him go for ${fmt$(target)}.`);
          } else {
            await closeO(o, 'declined', { note: 'franchise' });
            say(o.from_mid, f.never ? `${who} won't sell ${g.name} at any price right now. He's their franchise player.` : `${who} turned down ${fmt$(o.amount)} for ${g.name}: he's their franchise player and he's not for sale.`);
          }
          continue;
        }
        if (f.never || dayMood(o.id, 'franchise') < f.refuse) {
          await closeO(o, 'declined', { note: 'franchise' });
          say(o.from_mid, f.never ? `${who} won't sell ${g.name} at any price right now. He's their franchise player.` : `${who} thought hard about ${fmt$(o.amount)} for ${g.name}, but he's their franchise player. They said no.`);
          continue;
        }
        want = Math.min(want, o.amount);
      }
      // first counter lands between the offer and the price; later ones come down part of the way, by style
      const counterTo = (amt: number) => {
        let c = rounds && prev ? Math.min(prev, Math.max(want, prev - (prev - amt) * st.concede))
          : ask ? Math.min(ask, Math.max(want, (amt + ask) / 2)) : Math.max(want * 1.04, (amt + want * 1.1) / 2);
        c = r500(c); return c > amt ? c : 0;
      };
      if (o.amount >= want) {
        await relBump(o.from_mid, o.to_name, 'deal');
        if (!coach && (await rosterFull(o.from_mid, g, s))) { await closeO(o, 'void', { note: 'roster full' }); say(o.from_mid, `${who} said yes to ${fmt$(o.amount)} for ${g.name}, but your roster is full, so the deal is off.`); continue; }
        const { data: ok, error } = await sb.rpc('offer_transfer', { gid: g.id, seller: null, seller_stable: g.stable ?? null, buyer: o.from_mid, buyer_stable: null, price: o.amount });
        if (error || !ok) { await closeO(o, 'void', { note: error ? 'no money' : null }); say(o.from_mid, error?.message.includes('insufficient_funds') ? `${who} said yes to ${fmt$(o.amount)} for ${g.name}, but you couldn't cover it, so the deal is off.` : `Your offer for ${g.name} fell through.`); continue; }
        await closeO(o, 'accepted');
        if (coach) { await sb.from('golfers').update({ ask: null, listed_at: null }).eq('id', g.id); say(o.from_mid, `${who} accepted your ${fmt$(o.amount)} offer: ${g.name} coaches for you now.`); continue; }
        await sb.from('golfers').update({ sessions: s.sessions_per_day, trained: {}, franchise: false }).eq('id', g.id);
        say(o.from_mid, `${who} accepted your ${fmt$(o.amount)} offer: ${g.name} is yours.`);
      } else if (!rounds && o.amount < want * 0.7) {
        await closeO(o, 'declined');
        await relBump(o.from_mid, o.to_name, 'lowball');
        say(o.from_mid, `${who} turned down ${fmt$(o.amount)} for ${g.name}. Not close.`);
      } else if (rounds && (rounds >= st.patience || Math.random() < st.walk)) {
        await closeO(o, 'declined', { note: 'walked' });
        await relBump(o.from_mid, o.to_name, 'walked');
        say(o.from_mid, `${who} ${rounds >= st.patience ? 'made their final offer and' : 'lost patience and'} walked away from talks over ${g.name}.`);
      } else if (counterTo(o.amount)) {
        const c = counterTo(o.amount), last = rounds + 1 >= st.patience;
        await sb.from('offers').update({ status: 'countered', counter: c, respond_at: null, expires_at: new Date(Date.now() + 24 * 3600e3).toISOString() }).eq('id', o.id);
        say(o.from_mid, rounds ? `${who} came down to ${fmt$(c)} for ${g.name} (you offered ${fmt$(o.amount)}).${last ? " They say that's their last word." : ''} Answer on your Roster page.`
          : `${who} won't take ${fmt$(o.amount)} for ${g.name}, but would do ${fmt$(c)}. Sign him, make another offer or walk away on your Roster page.`);
      } else {
        await closeO(o, 'declined');
        say(o.from_mid, `${who} turned down ${fmt$(o.amount)} for ${g.name}.`);
      }
    } else if (!o.from_mid && o.to_mid && o.status === 'countered') {
      // a person asked a rival roster for more
      if (g.manager_id !== o.to_mid) { await closeO(o, 'void'); continue; }
      // they'll stretch a little past their offer, but never past his listed price (they'd just buy him) or well past what he's worth to them
      const st = styleOf(o.from_name), rel = await relOf(o.to_mid, o.from_name), rounds = o.rounds || 0;
      let max = r500(o.amount * (1.04 + dayMood(o.id, 'max') * 0.12 + (st.pay - 1) * 0.5 + rel.mood * 0.02));
      if (g.ask > 0) max = Math.min(max, g.ask);
      max = Math.min(max, Math.max(o.amount, r500((coach ? coachValue(g.cr.o) : await aiWorth(g)) * 1.25 * st.pay)));
      if (o.counter <= max) {
        await relBump(o.to_mid, o.from_name, 'deal');
        const { data: ok } = await sb.rpc('offer_transfer', { gid: g.id, seller: o.to_mid, seller_stable: null, buyer: null, buyer_stable: o.from_name, price: o.counter });
        if (!ok) { await closeO(o, 'void'); continue; }
        await closeO(o, 'accepted', { note: 'counter' });
        say(o.to_mid, `${o.from_name} agreed to ${fmt$(o.counter)}: ${g.name} is sold. He stays on the ${E.TOURS[g.tour]?.name || 'tour'}.`);
      } else if (rounds < st.patience - 1 && Math.random() >= st.walk && r500(Math.min(max, o.amount + (o.counter - o.amount) * st.concede)) > o.amount) {
        // they come up part of the way
        const nw = r500(Math.min(max, o.amount + (o.counter - o.amount) * st.concede));
        await sb.from('offers').update({ status: 'open', amount: nw, respond_at: null, rounds: rounds + 1, expires_at: new Date(Date.now() + 24 * 3600e3).toISOString() }).eq('id', o.id);
        say(o.to_mid, `${o.from_name} came up to ${fmt$(nw)} for ${g.name} (you asked ${fmt$(o.counter)}). Accept, decline or ask again on your Roster page.`);
      } else if (rounds && Math.random() < st.walk) {
        await closeO(o, 'void', { note: 'walked' });
        say(o.to_mid, `${o.from_name} wouldn't go to ${fmt$(o.counter)} for ${g.name} and walked away.`);
      } else {
        await sb.from('offers').update({ status: 'open', respond_at: null, rounds: Math.max(rounds + 1, st.patience) }).eq('id', o.id);
        say(o.to_mid, `${o.from_name} won't go to ${fmt$(o.counter)} for ${g.name}. Their ${fmt$(o.amount)} offer is final and stands until it lapses.`);
      }
    } else await sb.from('offers').update({ respond_at: null }).eq('id', o.id);
  }
  for (const mid in news) await addNews(mid, news[mid]);
  if ((old || []).length || n) done.push(`offers: ${(old || []).length} lapsed, ${n} answered`);
}
// Once an hour: rival rosters make offers for managers' golfers they like.
async function aiOffers(s: any, done: string[]) {
  const p = (s.ai_offer_chance ?? 0.04) / 24;
  if (!(p > 0)) return;
  const { data: gs } = await sb.from('golfers').select('id,name,manager_id,stable,sk,yr,ask,tour').not('manager_id', 'is', null).eq('retired', false).gte('yr', 4);
  const { data: act } = await sb.from('offers').select('golfer_id').in('status', ['open', 'countered']);
  const busy = new Set((act || []).map((x: any) => x.golfer_id));
  const needs = await rivalNeeds();
  // who's hot: managers' golfers who won or finished top 3 in a tour event in the last day and a half
  const hot = new Set<string>();
  {
    const { data: evs } = await sb.from('events').select('id,tour').eq('status', 'final').eq('test', false).gte('starts_at', new Date(Date.now() - 36 * 3600e3).toISOString());
    const ids = ((evs || []) as any[]).filter((e) => !String(e.tour).includes(':')).map((e) => e.id);
    if (ids.length) { const { data: tp } = await sb.from('event_players').select('golfer_id').in('event_id', ids).eq('managed', true).lte('pos_n', 3); for (const x of tp || []) hot.add(x.golfer_id); }
  }
  // the first two days of a season are busy: rosters reshuffle
  const { data: w } = await sb.from('world').select('season_start').single();
  const fresh = !!w?.season_start && Date.now() - Date.parse(w.season_start + 'T05:00:00Z') < 2 * 864e5;
  // rivals a manager has turned down three times running leave that manager alone for a few days
  const { data: cools } = await sb.from('rival_rel').select('manager_id,rival').gt('cooldown_until', new Date().toISOString());
  const cool = new Set(((cools || []) as any[]).map((x) => x.manager_id + '|' + x.rival));
  let n = 0;
  for (const g of gs || []) {
    if (busy.has(g.id) || Math.random() >= p * (hot.has(g.id) ? 5 : 1) * (fresh ? 2 : 1)) continue;
    // the rival who wants him most, with a little luck, that hasn't given up on this manager
    const cands = RIVALS.filter((r) => !cool.has(g.manager_id + '|' + r)).map((r) => ({ r, f: rivalFit(r, g, needs), k: Math.random() * 0.8 })).sort((a, b) => b.f + b.k - a.f - a.k);
    if (!cands.length || cands[0].f + cands[0].k < 0) continue;
    const rival = cands[0].r, st = styleOf(rival), rel = await relOf(g.manager_id, rival), fit = cands[0].f;
    const W = await aiWorth(g);
    let amt = r500(W * (st.open[0] + Math.random() * (st.open[1] - st.open[0])) * st.pay * (1 + 0.08 * fit) * (1 + 0.03 * rel.mood) * (hot.has(g.id) ? 1.05 : 1));
    if (g.ask) amt = Math.min(amt, r500(g.ask * 0.97));
    const rush = Math.random() < st.rush, hrs = rush ? 2 : (s.offer_hours || 48);
    await sb.from('offers').insert({ golfer_id: g.id, from_mid: null, from_name: rival, to_mid: g.manager_id, to_name: g.stable || 'you', amount: amt, status: 'open',
      note: rush ? 'deadline' : null, expires_at: new Date(Date.now() + hrs * 3600e3).toISOString() });
    await addNews(g.manager_id, [`${rival} offered ${fmt$(amt)} for ${g.name}${hot.has(g.id) ? ' after his strong finish' : ''}.${rush ? ' They need an answer within 2 hours.' : ''} Accept, decline or ask for more on your Roster page.`]);
    n++;
  }
  // and for managers' coaches
  const pc = (s.ai_coach_offer_chance ?? 0.03) / 24;
  if (pc > 0) {
    const { data: cs } = await sb.from('golfers').select('id,name,manager_id,stable,cr,ask').not('manager_id', 'is', null).eq('retired', true).not('cr', 'is', null);
    for (const c of cs || []) {
      if (busy.has(c.id) || !c.cr?.o || Math.random() >= pc) continue;
      const rs = RIVALS.filter((r) => !cool.has(c.manager_id + '|' + r)); if (!rs.length) continue;
      const rival = E.pick(rs), st = styleOf(rival);
      let amt = r500(coachValue(c.cr.o) * (st.open[0] + Math.random() * (st.open[1] - st.open[0] + 0.1)) * st.pay);
      if (c.ask) amt = Math.min(amt, r500(c.ask * 0.97));
      await sb.from('offers').insert({ golfer_id: c.id, from_mid: null, from_name: rival, to_mid: c.manager_id, to_name: c.stable || 'you', amount: amt, status: 'open',
        expires_at: new Date(Date.now() + (s.offer_hours || 48) * 3600e3).toISOString() });
      await addNews(c.manager_id, [`${rival} offered ${fmt$(amt)} for your coach ${c.name}. Accept, decline or ask for more on your Roster page.`]);
      n++;
    }
  }
  if (n) done.push(`rival offers: ${n}`);
}
// Once an hour: every active golfer's market value, from his level, the room his scouting grades point to, age
// and gear. Not his true ceiling, so the value shown doesn't give away who the hidden gems are.
async function refreshValues(done: string[]) {
  const sec = new Map<string, any>();
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfer_secrets').select('golfer_id,ce,grade').range(from, from + 999);
    for (const r of data || []) sec.set(r.golfer_id, r);
    if (!data || data.length < 1000) break;
  }
  const rows: any[] = [], newGrades: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('id,sk,yr,eq').eq('retired', false).range(from, from + 999);
    for (const g of data || []) {
      const x = sec.get(g.id);
      if (!x?.ce) { rows.push({ id: g.id, val: worthOf(g) }); continue; }
      const rep = scoutReport(g.id, x.ce, g.sk, x.grade);
      if (rep.fresh) newGrades.push({ id: g.id, grade: rep.gr });
      rows.push({ id: g.id, val: publicWorth(g, rep.gr) });
    }
    if (!data || data.length < 1000) break;
  }
  // grades nobody had asked for yet are decided now (a few hundred an hour), the same ones the report will show
  for (const x of newGrades.slice(0, 300)) await sb.from('golfer_secrets').update({ grade: x.grade }).eq('golfer_id', x.id);
  let n = 0;
  for (let i = 0; i < rows.length; i += 500) { const { data } = await sb.rpc('set_vals', { rows: rows.slice(i, i + 500) }); n += data || 0; }
  done.push(`values: ${rows.length} golfers, ${n} changed`);
}
// Once an hour: rival rosters look over the golfers and coaches managers have listed, and buy the ones worth the price.
// They judge a golfer by what he could become, not just what he is.
async function aiBuys(s: any, done: string[]) {
  const mult = s.sale_chance_mult ?? 1;
  if (!(mult > 0)) return;
  const { data: listed } = await sb.from('golfers').select('id,name,manager_id,stable,sk,yr,ask,tour,retired,cr').not('manager_id', 'is', null).not('ask', 'is', null);
  const news: Record<string, string[]> = {};
  let n = 0;
  for (const g of listed || []) {
    const coach = g.retired && g.cr?.o;
    if (g.retired && !coach) continue;
    if (!coach && !canSell(g)) continue;
    const worth = coach ? coachValue(g.cr.o) * 1.1 : await aiWorth(g), r = g.ask / Math.max(1, worth);
    const wk = E.clamp(1.95 - 1.08 * r, 0, 0.97), p = E.clamp((1 - Math.pow(1 - wk, 1 / (3.75 * 24))) * mult, 0, 0.5);
    if (Math.random() >= p) continue;
    const rival = E.pick(RIVALS), ask = g.ask;
    const { data: ok } = await sb.rpc('offer_transfer', { gid: g.id, seller: g.manager_id, seller_stable: null, buyer: null, buyer_stable: rival, price: ask });
    if (!ok) continue;
    (news[g.manager_id] ??= []).push(coach ? `${rival} hired your coach ${g.name} for your asking price of ${fmt$(ask)}.`
      : `${rival} met your price: ${g.name} is sold for ${fmt$(ask)}. He stays on the ${E.TOURS[g.tour]?.name || 'tour'}, so you'll still see him in the field.`);
    n++;
  }
  for (const mid in news) await addNews(mid, news[mid]);
  if (n) done.push(`rival purchases from the market: ${n}`);
}
// Once an hour: rival rosters book lessons with managers' coaches, if the price is fair.
// These are extra: they never use up the coach's five lessons a day for real managers.
// Rival golfers train exactly as a manager's golfer does: a lesson drills a skill in the coach's best area at the same
// strength a manager's golfer would get from that coach, and it uses one of the pupil's sessions for the day.
async function rivalPupils(k: number) {
  const { data: ids } = await sb.from('golfers').select('id').is('manager_id', null).not('stable', 'is', null).eq('retired', false).lt('yr', Y.sen);
  const pick = shuffle(((ids || []) as any[]).map((x) => x.id)).slice(0, k);
  if (!pick.length) return [];
  const [{ data: gs }, { data: secs }] = await Promise.all([
    sb.from('golfers').select('id,name,stable,sk,yr,stats,fatigue,carry,trained,best').in('id', pick),
    sb.from('golfer_secrets').select('golfer_id,ce').in('golfer_id', pick),
  ]);
  const ce = new Map(((secs || []) as any[]).map((x) => [x.golfer_id, x.ce]));
  return ((gs || []) as any[]).filter((g) => ce.get(g.id)).map((g) => ({ ...g, ce: ce.get(g.id) }));
}
const DAILY = (yr: number) => (yr <= 3 ? 6.5 : yr <= 7 ? 4.6 : ageOf(yr) <= 27 ? 2.9 : ageOf(yr) <= 35 ? 2 : 1);
const OWN = (yr: number) => (yr <= 2 ? 2.5 : yr === 3 ? 5 : yr <= 6 ? 3.5 : ageOf(yr) <= 27 ? 0.8 : ageOf(yr) <= 35 ? 0.4 : 0);
async function rivalLesson(g: any, o: any, season: number, s: any) {
  const st = { ...(g.stats || {}) }, day = etDate(), cur = st.ail?.d === day ? st.ail : { d: day, n: 0, ...(st.ail ? { y: [st.ail.d, st.ail.n] } : {}) }; // y: the day before, in case the midnight run is late
  if (cur.n >= (s.sessions_per_day || 3)) return false;
  const u = 'smlx'.split('').sort((a, b) => (o[b] || 0) - (o[a] || 0))[0], f0 = g.fatigue || 0;
  // always a drill, never a general session: the skill in the coach's best area that lifts him most (or in any area, if that one is maxed out)
  const k = focusPick(g, g.ce, maxedOut(g, g.ce, u) ? E.KEYS : E.SUB[u]), a = 'smlx'.split('').find((x) => E.SUB[x].includes(k))!;
  trainOnce(g, g.ce, k, coMult(o[a] || 40, s.coach_max || 1.5), s);
  st.ail = { ...cur, n: cur.n + 1 };
  g.stats = st;
  await sb.from('golfers').update({ sk: g.sk, stats: st, fatigue: f0, best: Math.max(g.best || 0, E.ovr(g.sk)) }).eq('id', g.id);
  return true;
}
async function aiLessons(s: any, done: string[]) {
  const mult = s.ai_lessons_mult ?? 1;
  if (!(mult > 0)) return;
  const { data: w } = await sb.from('world').select('season').maybeSingle(), season = w?.season || 1;
  const { data: cs } = await sb.from('golfers').select('id,name,manager_id,sk,best,stats,trophies,seasons,tour,cr').eq('retired', true).not('cr', 'is', null).not('manager_id', 'is', null);
  const pupils = await rivalPupils(200);
  if (!pupils.length) return;
  let n = 0, trained = 0;
  for (const c of cs || []) {
    const cr = c.cr;
    if (!cr?.price || !cr.o) continue;
    // a fairly priced coach gets about six rival lessons a day; cheaper ones more, dear ones far fewer
    const fair = fairPrice(cr.o, fameOf(c)), perHour = E.clamp(6 * Math.pow(fair / cr.price, 1.5), 0, 12) * mult / 24;
    const k = Math.floor(perHour) + (Math.random() < perHour % 1 ? 1 : 0);
    if (!k) continue;
    const area = 'smlx'.split('').sort((a, b) => cr.o[b] - cr.o[a])[0];
    let given = 0;
    for (let i = 0; i < k; i++) {
      const pu = pupils.length ? pupils.splice(Math.floor(Math.random() * pupils.length), 1)[0] : null;
      if (!pu) break;
      // the roster's call how many of his sessions today go to this coach: some book him for all of them
      const st = styleOf(pu.stable).k, want = st === 'spender' || st === 'winnow' ? 3 : st === 'bargain' || st === 'impulsive' ? 1 : 1 + Math.floor(Math.random() * 3);
      for (let j = 0; j < want; j++) {
        if (!(await rivalLesson(pu, cr.o, season, s))) break;
        await cash(c.manager_id, cr.price, 'coaching', `${c.name}: lesson for ${pu.name} (${pu.stable})`, true, c.id, area);
        given++;
      }
      if (given) trained++;
    }
    if (!given) continue;
    const fresh = (await sb.from('golfers').select('cr').eq('id', c.id).single()).data?.cr || cr;
    fresh.given = (fresh.given || 0) + given; fresh.earn = (fresh.earn || 0) + cr.price * given; fresh.ai = (fresh.ai || 0) + given; fresh.aiEarn = (fresh.aiEarn || 0) + cr.price * given;
    await sb.from('golfers').update({ cr: fresh }).eq('id', c.id);
    n += given;
  }
  // and the computer's own market coaches take some rival pupils (no money changes hands with managers)
  const { data: mc } = await sb.from('golfers').select('id,cr').eq('retired', true).not('cr', 'is', null).is('manager_id', null);
  const coaches = ((mc || []) as any[]).filter((c) => c.cr?.o);
  let m = 0;
  for (let i = 0; i < Math.round((s.ai_market_lessons ?? 40) * mult) && coaches.length && pupils.length; i++) {
    const pu = pupils.splice(Math.floor(Math.random() * pupils.length), 1)[0];
    if (await rivalLesson(pu, E.pick(coaches).cr.o, season, s)) m++;
  }
  if (n || m) done.push(`rival lessons: ${n} with managers' coaches (${trained} improved), ${m} with market coaches`);
}

// ---------- the end of a season ----------
// Getting older (one season is one year): from 40 a golfer loses a little distance and accuracy off the tee each
// season, and from 49 a bit of everything else too.
function ageDecline(sk: any, y: number) {
  const age = ageOf(y);
  if (age < 40) return;
  const k = age >= 49 ? 1 : 0.28;
  sk.pow = Math.max(20, sk.pow - 0.8 * k); sk.lacc = Math.max(20, sk.lacc - 0.3 * k);
  if (age >= 49) for (const q of ['wedge', 'pitch', 'chip', 'bunker', 'sputt', 'lputt', 'iacc', 'idist']) sk[q] = Math.max(20, sk[q] - 0.3);
}
// Computer pros don't train, so they improve a little on their own in their early pro years (22 to 35), then hold steady.
function naturalGrowth(sk: any, y: number) {
  const age = ageOf(y), up = y < Y.pro ? 0 : age <= 27 ? 1.1 : age <= 35 ? 0.4 : 0;
  if (up) for (const k in sk) sk[k] = Math.min(99, Math.round((sk[k] + up) * 10) / 10);
}
// Where a tour regular (a pro, senior or graduating college computer golfer) goes at the end of the season.
// Junior and underclass college regulars move up as classes in advanceBots instead.
function botMove(g: any, tour: string, rank: number, n: number) {
  const col = E.isCol(tour);
  if (tour === 'jr' || (col && g.yr < Y.pro - 1)) return null;
  const y = g.yr, top = rank <= ZONE, bot = rank > n - ZONE;
  let next = tour, retire = false;
  if (col) next = top ? 'p2' : 'p3';
  else if (y === Y.sen - 1) next = tour === 'p1' || (tour === 'p2' && top) ? 'c1' : 'c2';
  else if (y >= Y.last) retire = true;
  else if (top && E.UP[tour]) next = E.UP[tour];
  else if (bot && E.DOWN[tour]) next = E.DOWN[tour];
  return { g, from: tour, next, retire, rank };
}
async function rollover(w: any, s: any, done: string[]) {
  const season = w.season, news: Record<string, string[]> = {};
  const say = (mid: string, t: string) => (news[mid] ??= []).push(t);
  const moves: any[] = [], botMoves: any[] = [], recruits: any[] = [], cnt: Record<string, number> = {};
  // one collegiate tour now: fold any old college circuits into it
  await sb.from('standings').update({ tour: 'col0' }).in('tour', ['col1', 'col2']).eq('season', season);
  await sb.from('golfers').update({ tour: 'col0' }).in('tour', ['col1', 'col2']);
  const bonusTot: Record<string, number> = {};
  for (const tour of TORDER) {
    const col = seasonal(tour), T = E.TOURS[tour];
    const { data: st } = await sb.from('standings').select('golfer_id,pts,wins,earn').eq('tour', tour).eq('season', season);
    const sm = new Map((st || []).map((x: any) => [x.golfer_id, x]));
    const { data: car } = await sb.from('golfers').select('*').eq('tour', tour).eq('retired', false).eq('career', true);
    let pq = sb.from('golfers').select('id,name,sk,yr').eq('tour', tour).eq('career', false).eq('retired', false);
    pq = col ? pq.eq('pool_season', season) : pq.is('pool_season', null);
    const { data: pool } = await pq;
    const all: any[] = [...(car || []), ...(pool || [])].map((g: any) => ({ g, pts: sm.get(g.id)?.pts || 0, wins: sm.get(g.id)?.wins || 0, earn: sm.get(g.id)?.earn || 0 }));
    all.sort((a, b) => b.pts - a.pts || E.ovr(b.g.sk) - E.ovr(a.g.sk));
    all.forEach((x, i) => (x.rank = i + 1)); cnt[tour] = (cnt[tour] || 0) + all.length;
    for (const x of all) {
      const g = x.g;
      if (!g.career) { const bm = botMove(g, tour, x.rank, all.length); if (bm) botMoves.push(bm); continue; }
      const rank = x.rank, y = g.yr, top = rank <= ZONE, bot = rank > all.length - ZONE;
      let next = tour, note = '', retire = false;
      let offers: any = null;
      if (y === Y.col - 1) {
        next = 'col0'; offers = true; // the offers themselves come once this season's seniors have left (recruit)
        note = g.manager_id ? 'He turns 18 and is off to college.' : 'He heads to college.';
        if (g.manager_id) recruits.push({ g, rank, n: all.length });
      }
      else if (y === Y.pro - 1) { next = top ? 'p2' : 'p3'; note = `He turns professional on the ${E.TOURS[next].name}.`; }
      else if (y === Y.sen - 1) { next = tour === 'p1' || (tour === 'p2' && top) ? 'c1' : 'c2'; note = `He moves to the senior game on the ${E.TOURS[next].name}.`; }
      else if (y >= Y.last) { retire = true; note = `He turns 60 and retires, and opens a coaching practice.`; }
      else if (tour === 'jr') note = `He's back on the Junior Tour at ${ageOf(y + 1)}.`;
      else if (col) note = `He comes back for his ${classOf(y + 1).toLowerCase()} year.`;
      else if (top && E.UP[tour]) { next = E.UP[tour]; note = `Promoted to the ${E.TOURS[next].name}.`; }
      else if (bot && E.DOWN[tour]) { next = E.DOWN[tour]; note = `Relegated to the ${E.TOURS[next].name}.`; }
      else note = `He stays on the ${T.name}.`;
      const bonus = g.manager_id ? Math.round(T.purse * s.purse_mult * (rank === 1 ? 0.5 : rank <= 5 ? 0.2 : rank <= 10 ? 0.1 : top ? 0.04 : 0)) : 0;
      const trophies = g.trophies || [];
      if (rank === 1 && x.pts > 0) trophies.push({ s: season, n: T.name + ' season title', t: tour, title: true });
      const seasons = (g.seasons || []).concat([{ s: y, gs: season, tour, rank, pts: x.pts, wins: x.wins, earn: x.earn + bonus, bonus }]);
      if (!retire) ageDecline(g.sk, y); // rival golfers grow by training every day now, like managers' golfers
      const upd: any = { yr: y + 1, tour: next, seasons, trophies, sk: g.sk, s_pts: 0, conf: 0 };
      if (offers) upd.college = null;
      if (retire) {
        const { data: sec } = await sb.from('golfer_secrets').select('co').eq('golfer_id', g.id).single();
        const o = coachRatings(g, sec?.co || rawCo(g.id));
        Object.assign(upd, { retired: true, ret_age: ageOf(y + 1), ask: null, coach_id: null, cr: { v: 3, price: fairPrice(o, fameOf({ ...g, trophies, seasons })), left: s.lessons_per_day, earn: 0, given: 0, own: 0, last: null, o } });
      }
      moves.push({ id: g.id, upd, from: tour });
      if (g.manager_id) {
        if (bonus) await cash(g.manager_id, bonus, 'bonus', `${g.name}: season bonus, ${T.name}`);
        bonusTot[g.manager_id] = (bonusTot[g.manager_id] || 0) + bonus;
        say(g.manager_id, `${g.name} finished ${rank}${['th', 'st', 'nd', 'rd'][rank % 10 > 3 || [11, 12, 13].includes(rank % 100) ? 0 : rank % 10]} on the ${T.name}. ${note}${bonus ? ` Season bonus: ${fmt$(bonus)}.` : ''}`);
      }
    }
  }
  // keep the upper tours full: if retirements and moves would leave one short, the best regulars from the tour below go up too
  for (const m of moves) { cnt[m.from]--; if (!m.upd.retired) cnt[m.upd.tour] = (cnt[m.upd.tour] || 0) + 1; }
  for (const b of botMoves) { cnt[b.from]--; if (!b.retire) cnt[b.next] = (cnt[b.next] || 0) + 1; }
  const TARGET = E.FIELD, sum = (ts: string[]) => ts.reduce((a, t) => a + (cnt[t] || 0), 0);
  // only as many graduating college regulars turn pro as the pro tours have room for; the rest give up the game
  // (the pro tours carry a few extra, so enough reach 50 each season to keep the senior tours full)
  let over = sum(['p1', 'p2', 'p3']) - Math.round(2 * TARGET / 10 * 16); // the pro tours' size stays as it was
  for (const b of botMoves.filter((b) => E.isCol(b.from) && !b.retire).sort((a, b) => b.rank - a.rank)) { if (over <= 0) break; cnt[b.next]--; b.retire = true; b.quit = true; over--; }
  for (const [hi, lo] of [['p1', 'p2'], ['p2', 'p3'], ['c1', 'c2']]) {
    const c = botMoves.filter((b) => b.from === lo && b.next === lo && !b.retire).sort((a, b) => a.rank - b.rank);
    for (const b of c) { if ((cnt[hi] || 0) >= TARGET) break; b.next = hi; cnt[hi] = (cnt[hi] || 0) + 1; cnt[lo]--; }
  }
  // and if the Champions Tour has more than it needs while the Senior Qualifying Tour is short, its lowest finishers drop down
  for (const b of botMoves.filter((b) => b.from === 'c1' && b.next === 'c1' && !b.retire).sort((a, b) => b.rank - a.rank)) { if ((cnt.c1 || 0) <= TARGET || (cnt.c2 || 0) >= TARGET) break; b.next = 'c2'; cnt.c1--; cnt.c2 = (cnt.c2 || 0) + 1; }
  for (const b of botMoves) {
    const g = b.g, y = g.yr, upd: any = { s_pts: 0 };
    if (b.retire) Object.assign(upd, { retired: true, ret_age: ageOf(y + 1), ask: null, listed_at: null });
    else { ageDecline(g.sk, y); Object.assign(upd, { yr: y + 1, tour: b.next, sk: g.sk, pool_season: null }); }
    moves.push({ id: g.id, upd });
  }
  for (let i = 0; i < moves.length; i += 25) await Promise.all(moves.slice(i, i + 25).map((m) => sb.from('golfers').update(m.upd).eq('id', m.id)));
  // pros now spend 28 seasons on tour, so fewer reach 50 each year: new computer veterans keep the senior tours full
  for (const t of ['c1', 'c2']) {
    const need = Math.max(0, TARGET - (cnt[t] || 0));
    if (!need) continue;
    const rows: any[] = [], secs: any[] = [];
    for (const a of E.pool(t, 'V' + season + t).slice(0, need)) {
      const yr = Y.sen + Math.floor(Math.random() * 3);
      rows.push(golferRow({ ...a, tour: t, yr }, { stable: E.pick(RIVALS), career: false, pool_season: null, fatigue: 0, sessions: 0 }));
      secs.push({ ce: botCeiling(a.sk, yr), peak: a.peak, agg: a.agg });
    }
    await insertGolfers(rows, secs);
    done.push(`senior tours: ${rows.length} new veterans on ${t}`);
  }
  const next = season + 1, d0 = new Date(Date.parse(w.season_end + 'T12:00:00Z') + 864e5);
  const start = d0.toISOString().slice(0, 10), end = weekEnd(start);
  await advanceBots(season, next);
  await clearLeftovers(next);
  const rc = await recruit(season, next, recruits);
  for (const l of rc.lines) say(l.mid, l.t);
  await sb.from('world').update({ season: next, season_start: start, season_end: end }).eq('id', 1);
  await scheduleSeason(s, next, start, end);
  // a headline first, so the season's money is the top line of every manager's news
  for (const mid in bonusTot) (news[mid] ??= []).unshift(`Season ${season} is over. ${bonusTot[mid] ? `Your golfers earned ${fmt$(bonusTot[mid])} in season bonuses.` : 'No season bonuses this time: they go to the top ' + ZONE + ' on each tour.'} Final places are on the News page.`);
  for (const mid in news) await addNews(mid, news[mid]);
  done.push(`season ${season} closed; season ${next} scheduled; college: ${rc.signed} computer signings (${rc.made} new), ${rc.cut} let go, ${rc.lines.length} managers' recruits; ${botMoves.length} tour regulars moved on (${botMoves.filter((b) => b.retire).length} retired)`);
}
