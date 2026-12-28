// Shared by the `game` (player actions) and `clock` (the world's timekeeper) server functions.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import * as E0 from './engine.js';
import { uniqueName } from './names.ts';
import { COUNTRIES } from './countries.js';
export { uniqueName };
export const E: any = E0;
// The online world: a Junior Tour (ages 15 to 17) and one Collegiate Tour for every college player.
E.TOURS.jr = { name: 'Junior Tour', mu: 50, purse: 15000, fee: 0 };
E.TOURS.col0.name = 'Collegiate Tour';
// Career years: 1-3 junior (15-17), 4-7 college (18-21), 8-23 pro (22-49), 24-33 senior (50-59), then retirement.
// Career years: one season is one year of his life at every stage, so career year = age - 14.
// Juniors 15-17 (1-3), college 18-21 (4-7), pros 22-49 (8-35), seniors 50-59 (36-45), and he retires at 60.
export const Y = { col: 4, pro: 8, sen: 36, last: 45 };
export const ageOf = (y: number) => 14 + y;
export const classOf = (y: number) => E.CLASS[y - Y.col] || '';
// tours whose regulars are a fresh crop each season
export const seasonal = (tour: string) => tour === 'jr' || E.isCol(tour);

export const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Every number the admin page can change. Values in the settings table override these.
export const DEFAULTS: Record<string, any> = {
  // the store (real money, through Stripe): off until switched on in Admin, and only works once Stripe is connected
  store_on: false, contact_email: '', store_cash_s_usd: 4.99, store_cash_s_amt: 5000000, store_cash_m_usd: 19.99, store_cash_m_amt: 25000000,
  store_cash_l_usd: 49.99, store_cash_l_amt: 75000000, store_clubs_usd: 1.99, store_bundle_usd: 4.99, store_bundle_cash: 100000,
  start_cash: 75000, max_golfers: 8, max_jr: 5, max_col: 5, sessions_per_day: 1, lessons_per_day: 6, coach_max: 1.5,
  deadline_min: 5, round_min: 9, late_min: 18, events_per_season: 8, hours: [18, 19, 20, 21],
  gain_mult: 1, rust_per_day: 0.025, recovery_per_day: 15, event_fatigue: 0, train_fatigue: 0, daily_events: 5,
  purse_mult: 1, fee_mult: 1, sale_chance_mult: 1, coach_age_yr: 26, recruit_cost: 5000, scout_pack_cost: 10000, rename_cost: 8000,
  weekends: true,
  market_size: 14, market_new: 4, ai_coaches: 30, market_prodigy_pct: 1,
  ace_bonus: 100000, con_bonus: 25000, con_bonus_jr: 5000, con_bonus_col: 10000, market_coaches: 3,
  ai_offer_chance: 0.04, offer_hours: 48, ai_lessons_mult: 1, ai_coach_offer_chance: 0.03,
  ai_lesson_cap: 6, ai_lesson_power: 0.5, ai_market_lessons: 40, ai_lesson_share: 0.75,
  du_on: true, du_fee_a: 5000, du_fee_b: 25000, du_fee_c: 150000, du_places: 60,
  // the daily special's one buy-in per level (Dec 20 2026: replaced the three buy-ins)
  // college golf by school: the team purse, as a share of the individual one
  col_team_pct: 0.5,
  // the World Team Cup, Saturdays on the Premier Tour
  cup_on: true, cup_purse: 4000000, cup_bonus: 2000000,
  dx_fee_jr: 1000, dx_fee_col: 2000, dx_fee_p3: 3000, dx_fee_p2: 5000, dx_fee_p1: 10000, dx_fee_c2: 3000, dx_fee_c1: 5000,
  mp_hole_mult: 1.9, tm_on: true, tm_fee_jr: 1000, tm_fee_col: 2000, tm_fee_p3: 4000, tm_fee_c2: 5000, tm_fee_p2: 8000, tm_fee_c1: 12000, tm_fee_p1: 20000, tm_hole_mult: 4.5, tm_size: 2,
  mp_on: true, mp_fee_jr: 250, mp_fee_col: 500, mp_fee_p3: 1000, mp_fee_c2: 1250, mp_fee_p2: 2000, mp_fee_c1: 3000, mp_fee_p1: 5000, mp_base: 0,
  qf_on: true, qf_every_min: 20, qf_fee: 200, qf_base: 20000, qf_add: 200, qf_bonus: 1000, qf_ace: 1000000,
};
// what each Shootout contest pays, by level
export const conBonus = (s: any, tour: string) => (/:jr$/.test(tour) ? s.con_bonus_jr : /:col$/.test(tour) ? s.con_bonus_col : s.con_bonus);
export async function settings() {
  const { data } = await sb.from('settings').select('key,value');
  const s: Record<string, any> = { ...DEFAULTS };
  for (const r of data || []) s[r.key] = r.value;
  return s;
}

export const TORDER = ['jr', 'col0', 'p3', 'p2', 'p1', 'c2', 'c1'];
// The computer's rosters. Every golfer no manager owns belongs to one of them.
export const RIVALS = ['Halcyon Sports', 'Old Orchard Golf', 'Bayshore Stable', 'Ironwood Academy', 'Tenth Tee Management', 'Dunmore Golf Group', 'Pinecrest Athletes', 'Fairway Partners',
  'Copperleaf Golf', 'Redtail Management', 'Harborview Athletes', 'Stonebridge Golf Group', 'Bluewater Sports', 'Meadowlark Stable', 'Summit Line Golf', 'Westwind Partners'];
// ---- rival rosters as managers: a style each, needs of their own, and a memory of every manager ----
export type RStyle = { k: string; label: string; blurb: string; pay: number; sell: number; open: [number, number]; patience: number; concede: number; walk: number; rush: number };
export const STYLES: Record<string, RStyle> = {
  bargain: { k: 'bargain', label: 'Bargain hunter', blurb: 'Lowballs, haggles hard and walks away from a bad price.', pay: 0.88, sell: 1.0, open: [0.7, 0.85], patience: 3, concede: 0.25, walk: 0.3, rush: 0.05 },
  spender: { k: 'spender', label: 'Big spender', blurb: "Pays up for stars and doesn't haggle much.", pay: 1.12, sell: 1.15, open: [0.95, 1.08], patience: 1, concede: 0.6, walk: 0.1, rush: 0.15 },
  youth: { k: 'youth', label: 'Youth developer', blurb: 'Chases college players and young pros; sells veterans.', pay: 1.0, sell: 1.0, open: [0.85, 1.0], patience: 2, concede: 0.4, walk: 0.15, rush: 0.1 },
  winnow: { k: 'winnow', label: 'Win-now', blurb: 'Wants proven pros on the top tours; little time for prospects.', pay: 1.05, sell: 0.95, open: [0.9, 1.02], patience: 2, concede: 0.45, walk: 0.2, rush: 0.3 },
  shrewd: { k: 'shrewd', label: 'Shrewd negotiator', blurb: 'Fair opening offers, but makes you work for every dollar.', pay: 0.97, sell: 1.05, open: [0.82, 0.95], patience: 3, concede: 0.3, walk: 0.12, rush: 0.05 },
  steady: { k: 'steady', label: 'Steady hand', blurb: 'Fair prices, quick answers, no games.', pay: 1.0, sell: 1.0, open: [0.9, 1.0], patience: 2, concede: 0.5, walk: 0.05, rush: 0 },
  impulsive: { k: 'impulsive', label: 'Impulsive', blurb: 'Moves fast: big offers with short deadlines, and loses interest quickly.', pay: 1.05, sell: 1.0, open: [0.92, 1.1], patience: 1, concede: 0.5, walk: 0.3, rush: 0.6 },
};
export const RIVAL_STYLE: Record<string, string> = {
  'Halcyon Sports': 'spender', 'Old Orchard Golf': 'steady', 'Bayshore Stable': 'bargain', 'Ironwood Academy': 'youth', 'Tenth Tee Management': 'shrewd',
  'Dunmore Golf Group': 'winnow', 'Pinecrest Athletes': 'youth', 'Fairway Partners': 'steady', 'Copperleaf Golf': 'bargain', 'Redtail Management': 'impulsive',
  'Harborview Athletes': 'spender', 'Stonebridge Golf Group': 'winnow', 'Bluewater Sports': 'shrewd', 'Meadowlark Stable': 'youth', 'Summit Line Golf': 'winnow',
  'Westwind Partners': 'impulsive',
};
export const styleOf = (name: string | null | undefined) => STYLES[RIVAL_STYLE[String(name)] || 'steady'];
// Franchise players: how many each style keeps, the multiple of his value it takes to even be considered, and
// the chance they refuse even that.
export const FRANCHISE: Record<string, { n: number; mult: number; refuse: number }> = {
  spender: { n: 2, mult: 3.0, refuse: 0.6 }, winnow: { n: 2, mult: 3.0, refuse: 0.5 }, youth: { n: 1, mult: 2.6, refuse: 0.35 }, shrewd: { n: 1, mult: 2.6, refuse: 0.3 },
  steady: { n: 1, mult: 2.5, refuse: 0.25 }, impulsive: { n: 1, mult: 2.3, refuse: 0.2 }, bargain: { n: 1, mult: 2.0, refuse: 0.1 },
};
// Each rival's own mind about its franchise, which shifts week to week: how many golfers it tags (none to three)
// and whether, this week, it won't sell a tagged golfer at any price.
export function rivalWill(rival: string) {
  const f = FRANCHISE[styleOf(rival).k] || FRANCHISE.steady, r = E.mulberry32(E.hash('will-' + rival + Math.floor(Date.now() / (7 * 864e5))));
  return { n: E.clamp(f.n + Math.floor(r() * 3) - 1, 0, 3), never: r() < 0.2, mult: f.mult, refuse: f.refuse };
}
// how much a style likes a golfer, about -1..1.5: young golfers for youth developers, top-tour pros for win-now and big spenders
export function styleLikes(st: RStyle, g: any) {
  const top = ['p1', 'c1'].includes(g.tour) ? 1 : ['p2', 'c2'].includes(g.tour) ? 0.5 : 0, col = E.isCol(g.tour) || g.tour === 'jr', ovr = g.sk ? E.ovr(g.sk) : 60;
  const age = ageOf(g.yr), young = age <= 24 ? 1 : age <= 27 ? 0.5 : 0, vet = age >= 34 ? 1 : 0;
  if (st.k === 'youth') return young * 1.2 - vet * 0.8;
  if (st.k === 'winnow') return top * 1.2 - (col ? 1 : 0) - (young && !top ? 0.3 : 0);
  if (st.k === 'spender') return top + (ovr >= 75 ? 0.5 : 0) - 0.3;
  return 0;
}
// what each rival roster has: golfers per tour group and its weakest area, so it shops for what it lacks
const TGROUP = (t: string) => (t === 'jr' ? 'jr' : E.isCol(t) ? 'col' : ['p1', 'c1'].includes(t) ? 'top' : 'pro');
let needsCache: { at: number; m: Map<string, { n: Record<string, number>; weak: string }> } | null = null;
export async function rivalNeeds() {
  if (needsCache && Date.now() - needsCache.at < 30 * 60e3) return needsCache.m;
  const acc = new Map<string, { n: Record<string, number>; a: Record<string, number>; c: number }>();
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('stable,tour,sk').is('manager_id', null).eq('retired', false).in('stable', RIVALS).range(from, from + 999);
    for (const g of (data || []) as any[]) {
      const x = acc.get(g.stable) || { n: {}, a: { s: 0, m: 0, l: 0, x: 0 }, c: 0 };
      x.n[TGROUP(g.tour)] = (x.n[TGROUP(g.tour)] || 0) + 1;
      for (const u of 'smlx') x.a[u] += E.um(g.sk, u);
      x.c++; acc.set(g.stable, x);
    }
    if (!data || data.length < 1000) break;
  }
  const m = new Map<string, { n: Record<string, number>; weak: string }>();
  for (const [k, x] of acc) m.set(k, { n: x.n, weak: 'smlx'.split('').sort((a, b) => x.a[a] - x.a[b])[0] });
  needsCache = { at: Date.now(), m };
  return m;
}
// how well a golfer fits a rival right now: its style, plus whether he fills a gap on its roster (about -1..2)
export function rivalFit(rival: string, g: any, needs: Map<string, { n: Record<string, number>; weak: string }>) {
  const st = styleOf(rival), nd = needs.get(rival);
  let f = styleLikes(st, g);
  if (nd) {
    const vals = Object.values(nd.n), avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    if ((nd.n[TGROUP(g.tour)] || 0) < avg * 0.75) f += 0.5;
    if (g.sk) { const best = 'smlx'.split('').sort((a, b) => E.um(g.sk, b) - E.um(g.sk, a))[0]; if (best === nd.weak) f += 0.3; }
  }
  return E.clamp(f, -1, 2);
}
// a rival roster's memory of one manager
export async function relOf(mid: string, rival: string) {
  const { data } = await sb.from('rival_rel').select('*').eq('manager_id', mid).eq('rival', rival).maybeSingle();
  return (data || { manager_id: mid, rival, mood: 0, deals: 0, declined: 0, lowballs: 0, cooldown_until: null }) as any;
}
export async function relBump(mid: string | null, rival: string | null, ev: 'deal' | 'declined' | 'lowball' | 'walked') {
  if (!mid || !rival || !RIVAL_STYLE[rival]) return;
  try {
    const r = await relOf(mid, rival);
    if (ev === 'deal') { r.deals++; r.mood += 1; r.declined = 0; }
    if (ev === 'lowball') { r.lowballs++; r.mood -= 0.5; }
    if (ev === 'walked') r.mood -= 0.25;
    if (ev === 'declined') {
      r.declined++; r.mood -= 0.6;
      // turned down three times running: they stop bidding on this manager's golfers for a few days
      if (r.declined >= 3) { r.cooldown_until = new Date(Date.now() + 3 * 864e5).toISOString(); r.declined = 0; }
    }
    r.mood = E.clamp(r.mood, -3, 3);
    await sb.from('rival_rel').upsert({ manager_id: mid, rival, mood: r.mood, deals: r.deals, declined: r.declined, lowballs: r.lowballs, cooldown_until: r.cooldown_until, updated_at: new Date().toISOString() });
  } catch (_) { /* memory is a nicety */ }
}

export const SESSIONS_NAME: Record<string, string> = { s: 'Short game', m: 'Irons', l: 'Long game', x: 'Miscellaneous' };
export const EQC = [8000, 40000, 200000];
export const MAXG = 8;

export const nowISO = () => new Date().toISOString();
export function etParts(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(d)) p[x.type] = x.value;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24 };
}
export const etDate = (d = new Date()) => { const p = etParts(d); return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`; };
// A wall-clock time in New York as a real instant.
export function etInstant(y: number, m: number, d: number, h: number) {
  const guess = Date.UTC(y, m - 1, d, h), p = etParts(new Date(guess));
  const offset = Date.UTC(p.y, p.m - 1, p.d, p.h) - guess; // New York minus UTC, e.g. -5 hours
  return new Date(guess - offset);
}

export const fmt$ = (n: number) => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');

// kind: force the alert kind for these lines (e.g. 'announce'); otherwise each line's kind is worked out from its words
export async function addNews(mid: string, lines: string[], kind?: string) {
  if (!lines.length) return;
  const { data } = await sb.from('managers').select('news').eq('id', mid).single();
  const news = (lines.map((t) => ({ t, at: nowISO() }))).concat(data?.news || []).slice(0, 200);
  await sb.from('managers').update({ news }).eq('id', mid);
  try { await pushNews(mid, lines, kind); } catch (_) { /* alerts are best effort */ }
}

// ---- phone and desktop alerts (web push) ----
// The public half of the signing key is public by design (browsers need it); the private half is in Vault.
export const VAPID_PUBLIC = 'BGGLq5kN-J0Gpv8v_GJzKQs1I1lRBaMnZrGxs4UzCYhlthPXoWoIg-h16H610fGlPbHilqMLmmXRbTgjX9r-zZg';
// the version of the Terms of Use every manager must accept (change it when the terms change, and everyone accepts again)
export const TERMS_V = '2026-12-10';
export const SITE = 'https://playrangerat.com/';
const PUSH_DEF: Record<string, boolean> = { offers: true, watch: true, results: false, start: true, recap: true, announce: true };
const PUSH_TITLE: Record<string, [string, string]> = {
  offers: ['Range Rat: offers', '#stable'], watch: ['Range Rat: watch list', '#market'],
  results: ['Range Rat: results', '#events'], start: ['Range Rat: tee time', '#events'], recap: ['Range Rat: season recap', '#recap'], announce: ['Range Rat', '#news'],
};
// which alert a news line is, or null for none
export function pushKind(t: string) {
  if (/on your watch list/i.test(t)) return 'watch';
  if (/offer|counter|asked .* for|met your price|hired your coach|walked away|agreed to|won't go to|won't take|turned down|sold .* to|is yours|sent you/i.test(t)) return 'offers';
  if (/double up|doubled up|quick-fire|won the|wins the|finished \S+ (at|in) the|hole in one|holes in one/i.test(t)) return 'results';
  return null;
}
let vapidKey: string | null = null, subsAt = 0, subsMgrs = new Set<string>();
async function pushNews(mid: string, lines: string[], kind?: string) {
  // a quick check (cached for a minute) so managers without alerts cost nothing
  if (Date.now() - subsAt > 60e3) {
    const { data } = await sb.from('push_subs').select('manager_id');
    subsMgrs = new Set(((data || []) as any[]).map((x) => x.manager_id)); subsAt = Date.now();
  }
  if (!subsMgrs.has(mid)) return;
  const by: Record<string, string[]> = {};
  for (const t of lines) { const k = kind || pushKind(t); if (k) (by[k] ??= []).push(t); }
  for (const k in by) await pushTo(mid, k, by[k]);
}
// o.tag keeps separate alerts from replacing each other; o.ttl drops an alert the phone couldn't get in time
const PUSH_HOST = /^https:\/\/([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//i;
export async function pushTo(mid: string, kind: string, lines: string[], o: { tag?: string; ttl?: number; url?: string } = {}) {
  const { data: subs } = await sb.from('push_subs').select('endpoint,p256dh,auth,prefs').eq('manager_id', mid);
  // only the real push services (the database enforces this too)
  const want = ((subs || []) as any[]).filter((x) => PUSH_HOST.test(String(x.endpoint)) && (x.prefs?.[kind] ?? PUSH_DEF[kind]));
  if (!want.length) return;
  if (!vapidKey) { const { data } = await sb.rpc('vapid_private'); if (!data) return; vapidKey = data; webpush.setVapidDetails(SITE, VAPID_PUBLIC, data); }
  const [title, hash] = PUSH_TITLE[kind] || PUSH_TITLE.announce;
  let body = lines.join('\n');
  if (body.length > 300) body = body.slice(0, 297) + '\u2026';
  const payload = JSON.stringify({ title: lines.length > 1 && kind !== 'announce' ? `${title} (${lines.length})` : title, body, url: o.url || hash, tag: o.tag || kind });
  await Promise.all(want.map(async (x) => {
    try {
      // the library only encrypts and signs; the request itself is a plain fetch
      const d: any = webpush.generateRequestDetails({ endpoint: x.endpoint, keys: { p256dh: x.p256dh, auth: x.auth } }, payload, { TTL: o.ttl || 86400, urgency: kind === 'offers' || kind === 'start' ? 'high' : 'normal' });
      const res = await fetch(d.endpoint, { method: d.method, headers: d.headers, body: d.body, signal: AbortSignal.timeout(6000) });
      if (res.status === 404 || res.status === 410) await sb.from('push_subs').delete().eq('endpoint', x.endpoint); // the device turned alerts off
    } catch (_) { /* one device failing shouldn't stop the rest */ }
  }));
}
// gid/area (optional): which golfer the money was for and, for lessons and gear, which area (s, m, l, x)
export async function cash(mid: string, amt: number, kind: string, note: string, allowNegative = true, gid: string | null = null, area: string | null = null) {
  const { data, error } = await sb.rpc('adjust_cash', { mid, amt: Math.round(amt), kind, note, allow_negative: allowNegative, gid, area });
  if (error) throw new Error(error.message.includes('insufficient_funds') ? 'Not enough money in the bank for that.' : error.message);
  return data as number;
}

// ---- market value ----
export function valueOf(sk: any, yr: number) {
  const age = ageOf(yr), o = E.ovr(sk), a = yr <= 3 ? [0.1, 0.14, 0.18][yr - 1] : yr <= 7 ? [0.2, 0.3, 0.45, 0.7][yr - 4] : age <= 35 ? 1.15 - (age - 22) / 1.8 * 0.02 : age <= 49 ? 1 - (age - 35) / 1.8 * 0.07 : Math.max(0.04, 0.3 - (age - 50) * 0.03);
  return Math.max(1000, Math.round(50000 * Math.pow(5, (o - 64) / 6) * a / 500) * 500);
}
// ---- a computer golfer's ceiling: where his natural path takes him (juniors +2.5 a season, +5 into college,
// +3.5 a college season, a little more early in his pro years), with golfer-to-golfer variation, plus some room for training ----
const BOT_REM = [0, 29.5, 27, 24.5, 19.5, 16, 12.5, 9];
// growth still to come for a pro, by age (22: 9 points, easing to nothing by 36)
const proRem = (age: number) => { const P: [number, number][] = [[22, 9], [24, 7.5], [26, 6], [27, 4.5], [29, 3], [31, 2.25], [33, 1.5], [35, 0.75], [36, 0]]; if (age >= 36) return 0; for (let i = 1; i < P.length; i++) if (age <= P[i][0]) { const [a0, r0] = P[i - 1], [a1, r1] = P[i]; return r0 + (r1 - r0) * (age - a0) / (a1 - a0); } return 0; };
export function botCeiling(sk: any, yr: number, old?: any) {
  const age = ageOf(yr), rem = yr <= 7 ? BOT_REM[yr] ?? 0 : proRem(age), extra = yr <= 7 ? 10 : age <= 29 ? 6 : age <= 40 ? 3 : 1;
  const t = 0.75 + Math.random() * 0.4, x = 0.2 + Math.random() * 0.6, ce: any = {};
  for (const k in sk) ce[k] = Math.min(99, Math.round(Math.max(old?.[k] ?? 0, sk[k] + rem * t + extra * x + (Math.random() - 0.5) * 2) * 10) / 10);
  return ce;
}
// ---- what a golfer is worth: the earnings he can expect over the rest of his career ----
// His rating is projected toward his ceiling until his peak (age 28), then eases down from 40.
// Each season's earning power grows fast with rating; college and senior seasons earn less; nearer seasons count more.
const PEAK_YR = 14, DISC = 0.87;
const stageEarn = (y: number) => (y <= 3 ? 0.05 : y <= 7 ? 0.25 : y < Y.sen ? 1 : 0.45);
function careerPV(o0: number, oc: number, yr: number) {
  let pv = 0, d = 1;
  for (let y = Math.max(1, yr); y <= Y.last && y < yr + 14; y++) {
    const grow = y <= PEAK_YR ? Math.min(1, (y - yr + 1) / Math.max(1, PEAK_YR - yr + 1)) : 1;
    let o = o0 + Math.max(0, oc - o0) * grow * 0.85; // buyers don't bank on all of it
    if (ageOf(y) > 40) o -= (ageOf(y) - 40) * 0.33;
    pv += stageEarn(y) * Math.pow(5, (o - 64) / 6) * d; d *= DISC;
  }
  return pv;
}
const PV_REF = careerPV(64, 64, 10); // a 64-rated golfer in his prime with no room left is worth $55,000
export const gearValue = (eq: any) => ['s', 'm', 'l', 'x'].reduce((a, u) => a + EQC.slice(0, (eq || {})[u] || 0).reduce((b, c) => b + c, 0), 0);
export function worthOf(g: any, ce?: any) {
  const o0 = E.ovr(g.sk), oc = ce ? Math.max(o0, E.ovr({ ...g.sk, ...Object.fromEntries(Object.keys(g.sk).map((k) => [k, Math.max(g.sk[k], ce[k] ?? g.sk[k])])) })) : o0;
  return Math.max(1000, Math.round((55000 * careerPV(o0, oc, g.yr) / PV_REF + gearValue(g.eq) * 0.5) / 500) * 500);
}
export const canSell = (g: any) => g.yr >= 4; // college freshmen and up
// Roster limits: a manager may have at most max_jr juniors and max_col college golfers; pros, seniors and coaches are unlimited.
export const rosterGroup = (g: any) => (g.retired ? 'coach' : g.tour === 'jr' || (g.yr || 0) <= 3 ? 'jr' : E.isCol(g.tour) || (g.yr || 0) <= 7 ? 'col' : 'pro');
// null if the manager has room for this golfer, otherwise the reason they don't
export async function rosterFull(mid: string, g: any, s: any, who = 'Your') {
  const grp = rosterGroup(g);
  if (grp === 'pro' || grp === 'coach') return null;
  const cap = grp === 'jr' ? s.max_jr ?? 5 : s.max_col ?? 5;
  const { data } = await sb.from('golfers').select('tour,yr,retired').eq('manager_id', mid).eq('retired', false);
  const n = ((data || []) as any[]).filter((x) => rosterGroup(x) === grp).length;
  return n >= cap ? `${who} roster already has ${n} ${grp === 'jr' ? 'juniors' : 'college golfers'}, the most allowed (${cap}). Pros and seniors are unlimited.` : null;
}
// Tell every manager who has this golfer on their watch list (except the one selling him).
export async function notifyWatchers(gid: string, text: string, except?: string | null) {
  const { data } = await sb.from('watch').select('manager_id').eq('golfer_id', gid);
  for (const w of (data || []) as any[]) if (w.manager_id !== except) await addNews(w.manager_id, [text]);
}
export const r500 = (n: number) => Math.max(500, Math.round(n / 500) * 500);
// What a rival roster thinks a golfer is worth. Like a person, it only knows what the scouts say (the grades),
// not his true ceiling, so it can misjudge a hidden gem or a dud the same way managers can.
export async function aiWorth(g: any) {
  const { data: sec } = await sb.from('golfer_secrets').select('ce,grade').eq('golfer_id', g.id).maybeSingle();
  if (!g.eq || !g.sk || g.yr == null) { const { data: x } = await sb.from('golfers').select('eq,sk,yr').eq('id', g.id).maybeSingle(); g = { ...g, eq: g.eq ?? x?.eq, sk: g.sk ?? x?.sk, yr: g.yr ?? x?.yr }; }
  if (!sec?.ce) return worthOf(g);
  return publicWorth(g, scoutReport(g.id, sec.ce, g.sk, sec.grade).gr);
}
// a steady per-golfer, per-day mood (0..1), so asking twice the same day gets the same answer
export const dayMood = (id: string, salt = '') => E.mulberry32(E.hash(id + etDate() + salt))();
// The least a rival roster (or the tour, for a regular) will take for a golfer today.
export async function aiAsk(g: any) {
  const W = await aiWorth(g), m = dayMood(g.id, 'ask');
  if (g.ask) return Math.max(r500(W * 0.95), r500(g.ask * (0.88 + m * 0.1)));
  return r500(W * 1.15 * (0.95 + m * 0.15));
}
// chance a rival coach meets the asking price on a given day
export const saleChanceDay = (ask: number, val: number, mult = 1) => {
  const wk = ask <= val * 0.9 ? 0.9 : E.clamp(1.5 - ask / val, 0, 0.9);
  return E.clamp((1 - Math.pow(1 - wk, 1 / 3.75)) * mult, 0, 0.95);
};

// ---- coaching ----
export const CU: Record<string, string> = { s: 'Short game', m: 'Irons', l: 'Long game', x: 'Mental' };
const TRANK: Record<string, number> = { p3: 1, c2: 2, p2: 3, c1: 4, p1: 5 };
export function rawCo(seed: string) {
  const r = E.mulberry32(E.hash('coach-' + seed)), o: any = {}, star = 'smlx'[Math.floor(r() * 4)], has = r() < 0.22;
  for (const u of 'smlx') o[u] = Math.round(E.clamp(28 + r() * 44 + E.gaussR(r) * 7 + (has && u === star ? 18 : 0), 12, 97));
  return o;
}
const coFloor = (best: number) => E.clamp((best - 62) * 2.3, 0, 72);
export const coLift = (raw: any, best: number) => { const f = coFloor(best), o: any = {}; for (const u of 'smlx') o[u] = Math.round(E.clamp(Math.max(raw[u], f - 3 + (raw[u] % 7)), 12, 97)); return o; };
// Version 2 (golfers who retire from Dec 8, 2026 on): each area's coaching leans on how well he played that
// area (70% his playing level there, 30% coaching luck), so a great mental player makes a good mental coach.
// Version 3 (from Dec 22, 2026): each area starts from exactly how well he played it, and luck moves it up or down equally:
// about 8 points at most in the 60s, 6 in the 70s, 4 in the 80s, 2 in the 90s. Version 2 dragged good players down.
// Coaches who retired before keep their version 1 ratings (luck plus a floor from his overall level).
// A coach already coaching (he has a coaching record) without the v2 mark keeps version 1; only a golfer retiring now gets the newest.
export const coachRatings = (g: any, co: any, v: number = g.cr?.v ?? (g.cr ? 1 : 3)) => {
  const best = Math.max(g.best || 0, E.ovr(g.sk));
  if (v < 2) return coLift(co, best);
  const raw: any = {};
  if (v >= 3) {
    // luck runs from -1 to 1 around an average coaching talent; `min` is a coach's old rating where the rule changed under him
    for (const u of 'smlx') { const play = E.um(g.sk, u), swing = E.clamp(8 - (play - 65) * 0.2, 2, 10); raw[u] = Math.round(E.clamp(play + swing * E.clamp((co[u] - 51) / 25, -1, 1), 12, 97)); }
    const o = coLift(raw, best); for (const u of 'smlx') o[u] = Math.max(o[u], g.cr?.min?.[u] || 0);
    return o;
  }
  for (const u of 'smlx') { const ks = E.SUB[u], play = ks.reduce((a: number, k: string) => a + (g.sk?.[k] || 0), 0) / ks.length; raw[u] = Math.round(E.clamp(play * 0.7 + co[u] * 0.3, 12, 97)); }
  return coLift(raw, best);
};
export const coOvr = (o: any) => (o.s + o.m + o.l + o.x) / 4;
export const coMult = (v: number, max = 1.5) => 1 + (max - 1) * Math.pow(E.clamp((v - 35) / 60, 0, 1), 1.2);
export const pBook = (ratio: number) => E.clamp(1.25 - 0.6 * ratio, 0, 0.95);
export function bestTour(g: any) { return ((g.seasons || []).map((x: any) => x.tour).concat([g.tour])).filter((t: string) => TRANK[t]).sort((a: string, b: string) => TRANK[b] - TRANK[a])[0] || 'col0'; }
export const fameOf = (g: any) => ({ wins: g.stats?.wins || 0, titles: (g.trophies || []).filter((t: any) => t.title).length, best: bestTour(g) });
// What a coach is worth to buy: about 45 lessons at a fair fee for his coaching ratings. He earns from other rosters'
// lessons and teaches his own roster's golfers for free, but he'll never play again.
export const coachValue = (o: any) => Math.max(5000, Math.round(350 * Math.pow(1.065, coOvr(o) - 40) * 45 / 500) * 500);
export function fairPrice(o: any, f: any) {
  return Math.max(250, Math.round(350 * Math.pow(1.065, coOvr(o) - 40) * (1 + 0.03 * Math.min(f.wins || 0, 25) + 0.12 * (f.titles || 0) + (f.best === 'p1' ? 0.3 : f.best === 'c1' || f.best === 'p2' ? 0.1 : 0)) / 50) * 50);
}

// ---- training ----
export const umbOf = (k: string) => 'smlx'.split('').find((u) => E.SUB[u].includes(k))!;
function gain(g: any, ce: any, k: string, mult: number, s: any) {
  const room = E.clamp(1 - Math.pow(g.sk[k] / ce[k], 3), 0, 1);
  return (1.6 + Math.random() * 1.8) * mult * room * (1 - g.fatigue / 160) * (0.8 + g.sk.attitude / 250) * (s.gain_mult || 1);
}
export function addSkill(g: any, ce: any, k: string, x: number) {
  const b = g.sk[k]; g.sk[k] = E.clamp(b + x, 20, Math.max(b, ce ? ce[k] : 99)); return g.sk[k] - b;
}
// A skill within MAXED of its hidden ceiling is maxed out: a drill would add less than 0.1. The page is told by my_maxed() in the database (migration 0072).
export const MAXED = 0.5;
export const maxedOut = (g: any, ce: any, what: string) => !!ce && (E.SUB[what] || (E.KEYS.includes(what) ? [what] : [])).length > 0 && (E.SUB[what] || [what]).every((k: string) => ce[k] - g.sk[k] < MAXED);
// what a golfer training on his own works on: what he was told to, unless that's maxed out; then his weakest area with something left to gain, or a day off
export function trainWhat(g: any, ce: any, focus?: string) {
  if (focus && focus !== 'auto' && !maxedOut(g, ce, focus)) return focus;
  return 'smlx'.split('').filter((u) => !maxedOut(g, ce, u)).sort((a, b) => E.um(g.sk, a) - E.um(g.sk, b))[0] || 'rest';
}
// One range session. Returns the message to show. `coach` is {name, co, own} or null.
export function trainOnce(g: any, ce: any, what: string, cm: number, s: any) {
  if (what === 'rest') { g.fatigue = Math.max(0, g.fatigue - 30); g.carry = E.clamp((g.carry || 0) + 0.05, -0.4, 0.4); return 'Day off. He comes back looser.'; }
  g.fatigue = Math.min(100, (g.fatigue || 0) + (s.train_fatigue ?? 0)); // stamina is off online: 0 unless the admin turns it back on
  if (E.SUB[what]) {
    const b = E.um(g.sk, what); for (const k of E.SUB[what]) addSkill(g, ce, k, gain(g, ce, k, 0.5 * cm, s));
    g.trained = { ...(g.trained || {}), [what]: 1 };
    const capped = E.SUB[what].filter((k: string) => ce[k] - g.sk[k] < MAXED).length, d = E.um(g.sk, what) - b;
    return `${E.UMB[what]} +${d.toFixed(1)}.` + (capped === E.SUB[what].length ? ' Every part of it is maxed out now.' : capped ? ` ${capped} of its ${E.SUB[what].length} skills ${capped === 1 ? 'is' : 'are'} maxed out.` : d < 0.35 ? ' The gains are getting thin.' : '');
  }
  const room = E.clamp(1 - Math.pow(g.sk[what] / ce[what], 3), 0, 1), d = addSkill(g, ce, what, gain(g, ce, what, 2.2 * cm, s));
  g.trained = { ...(g.trained || {}), [umbOf(what)]: 1 };
  return ce[what] - g.sk[what] < MAXED ? `${E.SUBN[what]} +${d.toFixed(1)}. That's maxed out now: as good as he'll get.` : `${E.SUBN[what]} +${d.toFixed(1)}.` + (room < 0.3 ? ' The gains are getting thin. He may be near his limit.' : '');
}

// Keeps a record of one range session for the Training history: how much each skill moved. Best effort.
export async function logTrain(g: any, what: string, before: Record<string, number>, L: any, auto = false) {
  if (what === 'rest' || !g.manager_id) return;
  const gains: Record<string, number> = {};
  for (const k of E.KEYS) { const d = Math.round(((g.sk[k] || 0) - (before[k] || 0)) * 100) / 100; if (Math.abs(d) >= 0.01) gains[k] = d; }
  try { await sb.from('train_log').insert({ manager_id: g.manager_id, golfer_id: g.id, what, coach: L?.coach || null, mult: L?.coach ? Math.round((L.cm || 1) * 100) / 100 : null, auto, gains }); } catch (_) { /* the history is a nicety */ }
}

// A lesson from the golfer's booked coach, if any. Uses one of the coach's lessons for the day,
// charges the golfer's manager (unless they own the coach) and pays the coach's owner.
// Returns the multiplier, a note for the message, and whether the booking should be cleared.
export async function lesson(g: any, what: string, s: any) {
  if (!g.coach_id || what === 'rest') return { cm: 1, note: '', clear: false };
  const { data: c } = await sb.from('golfers').select('id,name,manager_id,sk,best,cr').eq('id', g.coach_id).maybeSingle();
  if (!c || !c.cr) return { cm: 1, note: ' (His coach is no longer taking lessons.)', clear: true };
  const cr = { ...c.cr };
  if ((cr.left || 0) <= 0) return { cm: 1, note: ` (${c.name} was fully booked today, so he worked alone.)`, clear: false };
  const own = c.manager_id && c.manager_id === g.manager_id, price = own ? 0 : cr.price, ua = E.SUB[what] ? what : umbOf(what);
  if (price) {
    try { await cash(g.manager_id, -price, 'lesson', `${c.name}: lesson for ${g.name}`, false, g.id, ua); }
    catch { return { cm: 1, note: ` (Not enough money for ${c.name}'s ${fmt$(price)} fee, so he worked alone.)`, clear: false }; }
    if (c.manager_id) { await cash(c.manager_id, price, 'coaching', `${c.name}: lesson for ${g.name}`, true, c.id, ua); await addNews(c.manager_id, [`${c.name} gave a lesson to ${g.name} and earned ${fmt$(price)}.`]); }
  }
  cr.left -= 1; if (own) cr.own = (cr.own || 0) + 1; else { cr.given = (cr.given || 0) + 1; cr.earn = (cr.earn || 0) + price; }
  await sb.from('golfers').update({ cr }).eq('id', c.id);
  const { data: sec } = await sb.from('golfer_secrets').select('co').eq('golfer_id', c.id).maybeSingle();
  const o = coachRatings(c, sec?.co || rawCo(c.id)), u = E.SUB[what] ? what : umbOf(what);
  const cm = coMult(o[u], s.coach_max || 1.5);
  return { cm, note: ` Coached by ${c.name} (×${cm.toFixed(2)}${price ? `, ${fmt$(price)}` : ''}).`, clear: false, coach: c.name as string };
}

// ---- creating golfers ----
// Where a new computer golfer comes from. The engine's own list (E.CN, which the solo game's saved careers depend on) is two dozen golfing
// countries; half of the ones it places abroad come from somewhere else instead: mostly a country in NEWER, so those can grow a World Team Cup
// team of their own in time, and one in five from anywhere in the world.
const NEWER = ['PT', 'BE', 'AT', 'CH', 'WAL', 'NIR', 'IS', 'IL', 'TR', 'AE', 'SA', 'PH', 'TW', 'MY', 'SG', 'ID', 'PR', 'VE', 'PY', 'PE', 'ZW', 'KE', 'GH', 'MA', 'EG', 'FJ'];
export function homeland(c: string): string {
  if (c === 'US' || Math.random() < 0.5) return c;
  return Math.random() < 0.8 ? E.pick(NEWER) : E.pick(Object.keys(COUNTRIES).filter((k) => k !== 'US' && !E.CN.includes(k)));
}
export function mixed(a: any) { const c = homeland(a.country); return c === a.country ? a : { ...a, country: c, name: uniqueName(c, new Set()) }; }
export function golferRow(p: any, extra: any) {
  return { name: p.name, country: p.country, college: p.college || null, arch: p.arch || null, sk: p.sk, yr: p.yr || 1, tour: p.tour, best: E.ovr(p.sk), stats: { ev: 0, cuts: 0, wins: 0, top10: 0, earn: 0, rounds: 0, par: 0, low: null }, ...extra };
}
// every name already used in the world (lower-cased), so new computer golfers and coaches never share one
export async function takenNames(): Promise<Set<string>> {
  const t = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from('golfers').select('name').range(from, from + 999);
    (data || []).forEach((r: any) => t.add(String(r.name).toLowerCase()));
    if (!data || data.length < 1000) break;
  }
  return t;
}
export async function insertGolfers(rows: any[], secrets: any[]) {
  const out: any[] = [];
  // every new golfer gets a name nobody else has (a manager's typed pick is checked before this, in sign)
  {
    const taken = await takenNames();
    for (const r of rows) {
      const k = String(r.name).toLowerCase();
      if (taken.has(k)) r.name = uniqueName(r.country, taken); else taken.add(k);
    }
  }
  for (let i = 0; i < rows.length; i += 400) {
    const { data, error } = await sb.from('golfers').insert(rows.slice(i, i + 400)).select('id');
    if (error) throw new Error('insert golfers: ' + error.message);
    data!.forEach((d: any, j: number) => out.push({ golfer_id: d.id, ...secrets[i + j], co: secrets[i + j].co || rawCo(d.id) }));
  }
  for (let i = 0; i < out.length; i += 400) { const { error } = await sb.from('golfer_secrets').insert(out.slice(i, i + 400)); if (error) throw new Error('insert secrets: ' + error.message); }
  return out.map((o) => o.golfer_id);
}
export const COLLEGE_TOUR = (_college?: string) => 'col0';

// A rival-coach transfer listing: a ready-made golfer on a given tour.
// `prodigyPct` caps how often a Prodigy turns up (they'd otherwise be 5% of rolls).
export function marketProspect(tour: string, yr: number, mu: number, prodigyPct = 5) {
  let p = E.rollProspect(mu);
  while (p.arch === 'Prodigy' && Math.random() * 5 >= prodigyPct) p = E.rollProspect(mu);
  const c = homeland(Math.random() < 0.34 ? 'US' : E.pick(E.CN));
  const name = uniqueName(c, new Set());
  const college = E.isCol(tour) ? E.pick(E.COLLEGES) : null;
  return { p, name, country: c, tour, yr, college };
}
export const json = (body: any, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });
export const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-clock-secret', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
// The clock's password is checked on every run (every few seconds); keep it for 10 minutes instead of asking the database each time.
let secretCache: { v: string; at: number } | null = null;
export async function clockSecretOk(req: Request) {
  const h = req.headers.get('x-clock-secret'); if (!h) return false;
  // a wrong key is turned away without touching the database while the remembered one is fresh
  if (secretCache && Date.now() - secretCache.at <= 600e3) return h === secretCache.v;
  const { data } = await sb.rpc('clock_secret');
  if (data) secretCache = { v: data, at: Date.now() };
  return !!data && h === data;
}

// ---- college recruiting ----
// (offers, rosters and team results are in college.ts)

// The scouts' ceiling grade for one area, A to F: A 86+, B 79-85, C 72-78, D 65-71, F below 65.
// A quarter of the time they misread it by one letter.
// The scouts' report on a golfer: a letter for each area and a note on room left. The letters are decided once
// (saved in golfer_secrets.grade) so a report never changes its mind. Returns the report, the grades, and whether
// any grade was new (and so needs saving).
export function scoutReport(id: string, ce: any, sk: any, saved?: any) {
  const r = E.mulberry32(E.hash('report-' + id)), out: any = {}, gr: any = { ...(saved || {}) };
  let fresh = false;
  for (const u of 'smlx') {
    const cv = E.um(ce, u), room = cv - E.um(sk, u);
    const g0 = gradeOf(cv, r), grade = gr[u] || g0;
    if (!gr[u]) { gr[u] = grade; fresh = true; }
    let ri = room > 8 ? 0 : room > 3 ? 1 : 2; if (r() < 0.2) ri = E.clamp(ri + (r() < 0.5 ? -1 : 1), 0, 2);
    out[u] = { grade, room: ['Plenty of room to grow', 'Some room left', 'Close to his ceiling'][ri] };
  }
  return { out, gr, fresh };
}
// Market value as everyone sees it: today's level plus the room the scouts' grades point to, not his true
// ceiling (that stays hidden; rival rosters' own scouts still price deals on it).
const GRADE_CEIL: Record<string, number> = { A: 88, B: 82, C: 75, D: 68, F: 62 };
export function publicWorth(g: any, grades: any) {
  const ce: any = { ...g.sk };
  for (const u of 'smlx') {
    const cur = E.um(g.sk, u), est = Math.max(cur + (ageOf(g.yr) <= 29 ? 1 : 0), GRADE_CEIL[grades?.[u]] ?? cur);
    for (const k of E.SUB[u]) if (k in ce) ce[k] = g.sk[k] + (est - cur);
  }
  return worthOf(g, ce);
}
export function gradeOf(cv: number, r: () => number) {
  let gi = cv >= 86 ? 0 : cv >= 79 ? 1 : cv >= 72 ? 2 : cv >= 65 ? 3 : 4;
  if (r() < 0.25) gi = Math.min(4, Math.max(0, gi + (r() < 0.5 ? -1 : 1)));
  return 'ABCDF'[gi];
}
