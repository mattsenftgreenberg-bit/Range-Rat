import { PORTAL, joinSchool, portalBids, firstWave, offerLine, portalMarket, portalNo, spendNil } from '../_shared/college.ts';
// Every player action in the shared world. The browser can read the tables but can't change them;
// it calls this with { action, ...args } and the signed-in player's token.
import {
  sb, E, settings, json, CORS, cash, addNews, fmt$, valueOf, canSell, coachRatings, rawCo, fairPrice, fameOf,
  golferRow, insertGolfers, trainOnce, maxedOut, lesson, logTrain, EQC, coOvr, DEFAULTS,
  gradeOf, scoutReport, r500, aiAsk, aiWorth, RIVALS, etDate, rosterFull, rosterGroup, notifyWatchers, pushTo, takenNames, uniqueName, styleOf, relBump, SITE, TERMS_V,
} from '../_shared/common.ts';
import { badName, BAD_NAME_MSG } from '../_shared/badwords.ts';
import { APPAREL, SLOTS } from '../_shared/apparel.ts';

class Oops extends Error {}
function no(m: string): never { throw new Oops(m); }
// Guests (anonymous accounts) play normally but can't move money or golfers to or from other managers,
// so throwaway accounts can't be farmed for starting cash. Saving the account with an email lifts this.
const GUEST_MSG = 'Guest rosters can\u2019t trade with other managers or use the Store. Save your progress with an email to unlock trading, gifts and the Store.';
async function guestGuard(action: string, b: any, uid: string) {
  if (['gift', 'giftAnswer', 'list', 'checkout'].includes(action)) no(GUEST_MSG);
  if (action === 'buy' || action === 'offer') {
    const { data: g } = await sb.from('golfers').select('manager_id').eq('id', b.id).maybeSingle();
    if (g?.manager_id && g.manager_id !== uid) no(GUEST_MSG);
  }
  if (['offerAccept', 'offerCounter', 'offerRaise'].includes(action)) {
    const { data: o } = await sb.from('offers').select('from_mid,to_mid').eq('id', b.oid).maybeSingle();
    if (o?.from_mid && o?.to_mid) no(GUEST_MSG);
  }
  if (action === 'coach' && b.coach) {
    const { data: c } = await sb.from('golfers').select('manager_id').eq('id', b.coach).maybeSingle();
    if (c?.manager_id && c.manager_id !== uid) no('Guest rosters can use the tour\u2019s coaches but not other managers\u2019 coaches. Save your progress with an email to unlock them.');
  }
}
const clean = (x: any, n = 22) => String(x ?? '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, n);

// what a golfer does with a session nobody used: null for nothing
function readOrders(x: any) {
  if (!x) return null;
  const f = String(x.focus || 'auto');
  if (!(f === 'auto' || f === 'rest' || E.SUB[f] || E.KEYS.includes(f))) no('Pick a focus.');
  return { focus: f, rest_below: E.clamp(+x.rest_below || 0, 0, 5), report: !!x.report };
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u } = await sb.auth.getUser(tok);
    if (!u?.user) return json({ error: 'Please sign in again.' }, 401);
    const uid = u.user.id, body = await req.json().catch(() => ({})), s = await settings();
    const fn = Object.prototype.hasOwnProperty.call(A, String(body.action)) ? (A as any)[body.action] : null;
    if (!fn) no('Unknown action.');
    let me: any = null;
    if (body.action !== 'join' && body.action !== 'starter') {
      const { data } = await sb.from('managers').select('*').eq('id', uid).maybeSingle();
      if (!data) no('Set up your roster first.');
      me = data;
    }
    if (String(body.action).startsWith('admin') && !me.is_admin) no('Admins only.');
    const guest = !!u.user.is_anonymous;
    if (me && !!me.guest !== guest) { await sb.from('managers').update({ guest }).eq('id', uid); me.guest = guest; }
    if (guest) await guestGuard(String(body.action), body, uid);
    const out = await fn({ uid, me, b: body, s, guest });
    return json({ ok: true, ...(out || {}) });
  } catch (e) {
    if (e instanceof Oops) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: 'Something went wrong on the server. Try again in a moment.' }, 500);
  }
});

// Take a golfer out of an event and refund what's owed, in one locked step in the database (two taps at once
// can't refund twice). Team Match Play re-pairs the rest and refunds only a team fee no longer needed.
async function undoEntry(ev: any, gid: string, uid: string, s: any, gname = '') {
  const team = String(ev.tour).startsWith('tm:');
  const { error } = await sb.rpc('withdraw_entry', { eid: ev.id, gid, mid: uid, unit: ev.test ? 0 : ev.fee, ts: tmSize(s), team,
    note: team ? `Withdrew a team from ${ev.name}` : `Withdrew ${gname || 'a golfer'} from ${ev.name}` });
  if (error) no('That didn\'t go through. Try again.');
}
// Team Match Play: golfers per team, and putting each team's fee on its first golfer (entry order) so the books stay straight
const tmSize = (s: any) => Math.max(1, Number(s.tm_size) || 2);
async function tmRefee(ev: any, uid: string, s: any) {
  const { data: mine } = await sb.from('entries').select('golfer_id,fee,created_at').eq('event_id', ev.id).eq('manager_id', uid).eq('status', 'in').order('created_at');
  const unit = ev.test ? 0 : ev.fee, TS = tmSize(s);
  await Promise.all((mine || []).map((x: any, i: number) => { const f = i % TS === 0 ? unit : 0; return x.fee === f ? null : sb.from('entries').update({ fee: f }).eq('event_id', ev.id).eq('golfer_id', x.golfer_id); }));
}
async function myGolfer(uid: string, id: string, active = true) {
  const { data: g } = await sb.from('golfers').select('*').eq('id', id).maybeSingle();
  if (!g || g.manager_id !== uid) no("That golfer isn't in your stable.");
  if (active && g.retired) no("He's retired.");
  return g;
}
// Quick events (Quick-Fire, Double Up, Match Play, Team) each golfer is in on a New York calendar day, by tee time.
// Tour events don't count. A golfer may play at most `daily_events` of them a day.
const QUICK = /^(qf|mp|tm|da|db|dc):/;
async function quickCounts(gids: string[], at: string) {
  const day = etDate(new Date(at)), t = Date.parse(at), n = new Map<string, number>();
  if (!gids.length) return n;
  const [{ data }, { data: gs }] = await Promise.all([
    sb.from('entries').select('golfer_id,created_at,events!inner(tour,starts_at)').in('golfer_id', gids).eq('status', 'in')
      .gte('events.starts_at', new Date(t - 36 * 3600e3).toISOString()).lte('events.starts_at', new Date(t + 36 * 3600e3).toISOString()),
    sb.from('golfers').select('id,stats').in('id', gids),
  ]);
  // an admin reset (stats.qr): entries made before it don't count
  const qr = new Map(((gs || []) as any[]).map((g) => [g.id, Date.parse(g.stats?.qr || 0) || 0]));
  for (const x of (data || []) as any[]) if (QUICK.test(x.events.tour) && etDate(new Date(x.events.starts_at)) === day && Date.parse(x.created_at) >= (qr.get(x.golfer_id) || 0)) n.set(x.golfer_id, (n.get(x.golfer_id) || 0) + 1);
  return n;
}
async function offerRow(id: string) {
  const { data: o } = await sb.from('offers').select('*').eq('id', id).maybeSingle();
  if (!o) no('That offer is gone.');
  if (['open', 'countered'].includes(o.status) && Date.parse(o.expires_at) < Date.now()) { await closeOffer(o, 'expired'); no('That offer has lapsed.'); }
  return o;
}
async function closeOffer(o: any, status: string, note: string | null = null) {
  await sb.from('offers').update({ status, decided_at: new Date().toISOString(), ...(note ? { note } : {}) }).eq('id', o.id);
}
async function gName(id: string) { const { data } = await sb.from('golfers').select('name').eq('id', id).maybeSingle(); return data?.name || 'him'; }
async function activeCount(uid: string) {
  const { count } = await sb.from('golfers').select('id', { count: 'exact', head: true }).eq('manager_id', uid).eq('retired', false);
  return count || 0;
}
const SCOUT_FREE = 3; // free scouting trips for each junior signed, and how many a paid pack holds
const scoutView = (p: any) => ({ arch: p.arch, sk: p.sk, grade: p.grade });
async function newScout(uid: string, rerolls: number) {
  // juniors are 15: a few points behind where a college freshman would be
  const p = E.rollProspect();
  for (const k in p.sk) p.sk[k] = Math.max(25, p.sk[k] - 6);
  for (const u of 'smlx') p.grade[u] = gradeOf(E.um(p.ce, u), Math.random);
  await sb.from('manager_secrets').upsert({ id: uid, prospect: p });
  await sb.from('managers').update({ prospect: scoutView(p), rerolls }).eq('id', uid);
  return scoutView(p);
}

// online career year to age (the same rule the pages use)
const ageOfYr = (y: number) => 14 + y; // one season is one year at every stage
// a golfer of yours hangs up his spikes and becomes one of your coaches
async function retireToCoach(g: any, s: any) {
  const { data: sec } = await sb.from('golfer_secrets').select('co').eq('golfer_id', g.id).single();
  const o = coachRatings(g, sec?.co || rawCo(g.id));
  await sb.from('golfers').update({ retired: true, ret_age: 0, ask: null, listed_at: null, coach_id: null, orders: null,
    cr: { v: 3, price: fairPrice(o, fameOf(g)), left: s.lessons_per_day, earn: 0, given: 0, own: 0, last: null, o } }).eq('id', g.id);
  return { ovr: Math.round(coOvr(o)) };
}
const A: Record<string, (c: any) => Promise<any>> = {
  // ---- your stable ----
  async join({ uid, b, s, guest }) {
    const { data: ex } = await sb.from('managers').select('id').eq('id', uid).maybeSingle();
    if (ex) return {};
    const name = clean(b.name, 30) || 'New Roster';
    if (badName(name)) no(BAD_NAME_MSG);
    const { error } = await sb.from('managers').insert({ id: uid, name, guest: !!guest, cash: s.start_cash, news: [{ t: `Welcome to Range Rat. You have ${fmt$(s.start_cash)} to start. Scout a junior to sign your first golfer.`, at: new Date().toISOString() }] });
    if (error) no('Could not set up your stable.');
    await newScout(uid, 3);
    return {};
  },
  // A new manager's first golfer: opens the roster and signs the junior he tapped, in one step and free.
  // The four on the page come from a number (E.starters); how good he can become is rolled here and stays secret.
  async starter({ uid, b, s, guest }) {
    const { data: had } = await sb.from('golfers').select('id,name').eq('manager_id', uid).limit(1);
    if (had?.length) return { id: had[0].id, name: had[0].name };
    const { data: me } = await sb.from('managers').select('id,name,started').eq('id', uid).maybeSingle();
    if (me?.started) no('Your first golfer has already been signed. Scout a junior instead.');
    const seed = Number(b.seed), i = Number(b.i);
    if (!Number.isInteger(seed) || seed < 1 || seed > 4294967295 || !(i >= 0 && i <= 3) || !Number.isInteger(i)) no('Pick one of the four.');
    const p = E.starters(seed)[i], taken = await takenNames(), first = p.name.split(' ')[0];
    let name = p.name;
    for (let t = 0; taken.has(name.toLowerCase()) && t < 60; t++) name = `${first} ${uniqueName(p.country, new Set()).split(' ').slice(1).join(' ')}`;
    if (taken.has(name.toLowerCase())) name = uniqueName(p.country, taken);
    const stable = me ? me.name : `${name.split(' ').slice(1).join(' ')} Golf`;
    // `started` is the lock: one free golfer per roster, ever, however many times the button is tapped
    if (me) {
      const { data: took } = await sb.from('managers').update({ started: true, prospect: null }).eq('id', uid).eq('started', false).select('id');
      if (!took?.length) no('He has already signed.');
    } else {
      const { error } = await sb.from('managers').insert({ id: uid, name: stable, started: true, guest: !!guest, cash: s.start_cash, news: [{ t: `Welcome to Range Rat. You have ${fmt$(s.start_cash)} to start, and ${name} is your first golfer.`, at: new Date().toISOString() }] });
      if (error) no('Could not set up your roster. Try again.');
    }
    let r = E.rollProspect(); for (let t = 0; t < 300 && r.arch !== p.arch; t++) r = E.rollProspect();
    const grade: Record<string, string> = {};
    for (const k in r.ce) r.ce[k] = Math.max(r.ce[k], Math.min(99, Math.ceil(p.sk[k]) + 10));
    for (const u of 'smlx') grade[u] = gradeOf(E.um(r.ce, u), Math.random);
    // two range sessions on his first day: the lesson after his first event shows a general session and a drill
    let id = '';
    try { [id] = await insertGolfers([golferRow({ name, country: p.country, college: null, arch: p.arch, sk: p.sk, tour: 'jr', yr: 1 },
      { manager_id: uid, stable, career: true, color: p.color, sessions: Math.max(2, s.sessions_per_day) })], [{ ce: r.ce, peak: r.peak, agg: r.agg, grade }]); }
    catch (e) { await sb.from('managers').update({ started: false }).eq('id', uid); throw e; }
    await newScout(uid, 3);
    return { id, name, renamed: name !== p.name };
  },
  async rename({ uid, b }) {
    const name = clean(b.name, 30); if (!name) no('Give the roster a name.');
    if (badName(name)) no(BAD_NAME_MSG);
    await sb.from('managers').update({ name }).eq('id', uid);
    await sb.from('golfers').update({ stable: name }).eq('manager_id', uid);
  },
  // a new name for one of your golfers (or coaches): costs rename_cost, and no other golfer may have it
  async renameGolfer({ uid, b, s }) {
    const { data: g } = await sb.from('golfers').select('id,name,manager_id').eq('id', b.id).maybeSingle();
    if (!g || g.manager_id !== uid) no('He isn\'t on your roster.');
    const name = clean(b.name);
    if (!name) no('Type his new name.');
    if (badName(name)) no(BAD_NAME_MSG);
    if (name === g.name) no('That\'s already his name.');
    if ((await takenNames()).has(name.toLowerCase())) no(`There's already a golfer called ${name}. Pick another name.`);
    const cost = s.rename_cost ?? 8000;
    if (cost) await cash(uid, -cost, 'rename', `Name change: ${g.name} is now ${name}`, false, g.id);
    await sb.from('golfers').update({ name }).eq('id', g.id);
    return { name };
  },
  async scout({ uid, me, b, s }) {
    // a fresh prospect only when there's none on the table (otherwise it's a scouting trip, and those are limited)
    // (none of them free if he sent a junior away since his last one: see giftAnswer)
    if (b.fresh && !me.prospect) {
      if (me.scout_owed) await sb.from('managers').update({ scout_owed: false }).eq('id', uid);
      return { prospect: await newScout(uid, me.scout_owed ? 0 : SCOUT_FREE) };
    }
    if (!me.prospect) no('Send the scouts out first.');
    if (me.rerolls <= 0) {
      // the free trips are used up: three more cost scout_pack_cost, the next three twice that, then three times, and so on until he signs somebody
      const packs = me.scout_packs || 0, cost = (s.scout_pack_cost ?? 10000) * (packs + 1);
      if (Number(b.pay) !== cost) no(`Your free scouting trips are used up. ${SCOUT_FREE} more cost ${fmt$(cost)}.`);
      if (me.cash < cost) no(`${SCOUT_FREE} more scouting trips cost ${fmt$(cost)}. Not enough money in the bank.`);
      // claimed first, so two taps can't pay twice; the first of the three is taken straight away
      const { data: got } = await sb.from('managers').update({ rerolls: SCOUT_FREE - 1, scout_packs: packs + 1 }).eq('id', uid).eq('rerolls', me.rerolls).eq('scout_packs', packs).select('id');
      if (!got?.length) no('Try that again.');
      try { await cash(uid, -cost, 'recruit', `Scouting trips: ${SCOUT_FREE} more`, false); }
      catch (e) { await sb.from('managers').update({ rerolls: 0, scout_packs: packs }).eq('id', uid); throw e; }
      return { prospect: await newScout(uid, SCOUT_FREE - 1) };
    }
    const { data: took } = await sb.from('managers').update({ rerolls: me.rerolls - 1 }).eq('id', uid).eq('rerolls', me.rerolls).select('id');
    if (!took?.length) no('Try that again.');
    return { prospect: await newScout(uid, me.rerolls - 1) };
  },
  async sign({ uid, me, b, s }) {
    { const why = await rosterFull(uid, { tour: 'jr', yr: 1 }, s); if (why) no(why); }
    const { data: sec } = await sb.from('manager_secrets').select('prospect').eq('id', uid).maybeSingle();
    const p = sec?.prospect; if (!p) no('Scout a junior first.');
    const cost = s.recruit_cost || 0;
    const country = /^[A-Z]{2,3}$/.test(String(b.country)) ? b.country : 'US';
    // every golfer's name is his own: a name already in the game is turned away before any money moves
    const taken = await takenNames();
    let name = clean(b.name);
    if (name && badName(name)) no(BAD_NAME_MSG);
    if (name && taken.has(name.toLowerCase())) no(`There's already a golfer called ${name}. Pick another name.`);
    if (!name) name = uniqueName(country, taken);
    if (cost && me.cash < cost) no(`Signing costs ${fmt$(cost)}. Not enough money in the bank.`);
    const { data: took } = await sb.from('managers').update({ prospect: null, started: true }).eq('id', uid).not('prospect', 'is', null).select('id'); // the price of more trips starts over below, once he has paid
    if (!took?.length) no('He has already signed.');
    try { if (cost) await cash(uid, -cost, 'recruit', `Signing fee: ${name}`, false); }
    catch (e) { await sb.from('managers').update({ prospect: scoutView(p) }).eq('id', uid); throw e; }
    const [id] = await insertGolfers([golferRow({ name, country, college: null, arch: p.arch, sk: p.sk, tour: 'jr', yr: 1 },
      { manager_id: uid, stable: me.name, career: true, color: E.clamp(+b.color || 0, 0, 5), sessions: s.sessions_per_day })], [{ ce: p.ce, peak: p.peak, agg: p.agg, grade: p.grade }]);
    if (cost) await sb.from('ledger').update({ golfer_id: id }).eq('manager_id', uid).eq('kind', 'recruit').eq('note', `Signing fee: ${name}`).gte('at', new Date(Date.now() - 120e3).toISOString());
    await sb.from('manager_secrets').update({ prospect: null }).eq('id', uid);
    await sb.from('managers').update({ scout_packs: 0 }).eq('id', uid);
    await sb.from('managers').update({ prospect: null }).eq('id', uid);
    await addNews(uid, [`${name} signs with you at 15 and starts on the Junior Tour.${cost ? ` Signing fee ${fmt$(cost)}.` : ''}`]);
    return { id };
  },

  // ---- the range ----
  async train({ uid, b, s }) {
    const g = await myGolfer(uid, b.id), what = String(b.what);
    if (!(what === 'rest' || E.SUB[what] || E.KEYS.includes(what))) no('Pick something to work on.');
    if (g.sessions <= 0) no(`${g.name} has had his range session today. More tomorrow.`);
    const { data: sec } = await sb.from('golfer_secrets').select('ce').eq('golfer_id', g.id).single();
    if (maxedOut(g, sec!.ce, what)) no(`That's already maxed out, so there's nothing left to gain. ${g.name} keeps his session: pick something else.`);
    const { data: claimed } = await sb.from('golfers').update({ sessions: g.sessions - 1 }).eq('id', g.id).eq('sessions', g.sessions).select('id');
    if (!claimed?.length) no('Try that again.');
    const L = await lesson(g, what, s);
    if (L.clear) g.coach_id = null;
    const before = { ...g.sk };
    const msg = trainOnce(g, sec!.ce, what, L.cm, s) + L.note;
    await sb.from('golfers').update({ sk: g.sk, fatigue: g.fatigue, carry: g.carry, trained: g.trained, coach_id: g.coach_id }).eq('id', g.id);
    await logTrain(g, what, before, L);
    return { msg };
  },
  async orders({ uid, b }) {
    const g = await myGolfer(uid, b.id);
    await sb.from('golfers').update({ orders: readOrders(b.orders) }).eq('id', g.id);
  },
  // the same for everyone on the roster, and for anyone who joins later (managers.auto_orders, given out by the trigger golfers_joined)
  async ordersAll({ uid, b }) {
    const o = readOrders(b.orders);
    const { error: e1 } = await sb.from('managers').update({ auto_orders: o }).eq('id', uid);
    const { data, error: e2 } = await sb.from('golfers').update({ orders: o }).eq('manager_id', uid).eq('retired', false).select('id');
    if (e1 || e2) no('That didn\u2019t save. Try again.');
    const n = data?.length || 0;
    return { n, msg: o ? `Auto train is set for ${n === 1 ? 'your golfer' : `all ${n} of your golfers`}.` : 'Auto train is off for everyone.' };
  },
  async coach({ uid, b }) {
    const g = await myGolfer(uid, b.id);
    if (!b.coach) { await sb.from('golfers').update({ coach_id: null }).eq('id', g.id); return {}; }
    const { data: c } = await sb.from('golfers').select('id,retired,cr').eq('id', b.coach).maybeSingle();
    if (!c?.retired || !c.cr) no("That coach isn't taking pupils.");
    await sb.from('golfers').update({ coach_id: c.id }).eq('id', g.id);
  },
  async gear({ uid, me, b }) {
    const g = await myGolfer(uid, b.id), u = String(b.u);
    if (!'smlx'.includes(u) || u.length !== 1) no('Pick a set of clubs or a caddy.');
    const lvl = (g.eq || {})[u] || 0, c = EQC[lvl]; if (c === undefined) no('Already the best available.');
    await cash(uid, -c, 'gear', `${g.name}: ${u === 'x' ? 'a new caddy' : 'new clubs'}`, false, g.id, u);
    await sb.from('golfers').update({ eq: { ...g.eq, [u]: lvl + 1 } }).eq('id', g.id);
  },
  // the store: start a Stripe Checkout for a cash pack or a club pack. Prices and contents come from the
  // settings here on the server, never from the page; the purchase is granted by the stripe function once paid.
  async checkout({ uid, me, b, s }) {
    const key = Deno.env.get('STRIPE_SECRET_KEY');
    if (!s.store_on || !key) no('The store is closed right now.');
    if (me.terms_v !== TERMS_V) no('Please read and accept the Terms of Use first.');
    if (b.ok18 !== true) no('Please confirm you are 18 or older, or have a parent or guardian\'s permission.');
    const P: Record<string, { usd: number; amt: number; name: string }> = {
      cash_s: { usd: s.store_cash_s_usd, amt: s.store_cash_s_amt, name: `${fmt$(s.store_cash_s_amt)} in game cash` },
      cash_m: { usd: s.store_cash_m_usd, amt: s.store_cash_m_amt, name: `${fmt$(s.store_cash_m_amt)} in game cash` },
      cash_l: { usd: s.store_cash_l_usd, amt: s.store_cash_l_amt, name: `${fmt$(s.store_cash_l_amt)} in game cash` },
      clubs: { usd: s.store_clubs_usd, amt: 0, name: 'Club pack' },
      bundle: { usd: s.store_bundle_usd, amt: s.store_bundle_cash, name: 'Full bag pack' },
    };
    const pid = String(b.p), pr = P[pid];
    if (!pr || !(pr.usd >= 0.5) || (pid.startsWith('cash_') && !(pr.amt > 0))) no('That item isn\'t for sale.');
    let gid: string | null = null, u: string | null = null, name = pr.name;
    if (pid === 'clubs') {
      const g = await myGolfer(uid, b.id); u = String(b.u);
      if (!['s', 'm', 'l'].includes(u)) no('Pick a set of clubs.');
      if ((g.eq?.[u] || 0) !== 0) no('A club pack is for a set that\'s still stock.');
      gid = g.id; name = `Club pack: ${g.name}'s ${({ s: 'wedges and putter', m: 'irons', l: 'driver and woods' } as any)[u]}, stock to Tour issue`;
    }
    if (pid === 'bundle') {
      const g = await myGolfer(uid, b.id);
      if (!['s', 'm', 'l', 'x'].some((k) => (g.eq?.[k] || 0) < 2)) no('His clubs and caddy are already at Tour issue or better.');
      gid = g.id; name = `Full bag pack: ${g.name}'s clubs and caddy to level 2, plus ${fmt$(pr.amt || 0)} game cash`;
    }
    const cents = Math.round(pr.usd * 100);
    const form = new URLSearchParams({
      mode: 'payment', 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': String(cents), 'line_items[0][price_data][product_data][name]': name,
      'line_items[0][price_data][product_data][description]': 'Range Rat in-game item. It stays in the game and can never be exchanged for real money.',
      success_url: `${SITE}?store=ok#store`, cancel_url: `${SITE}?store=cancel#store`, client_reference_id: uid, 'metadata[p]': pid,
    });
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.id || !j.url) { console.error('stripe checkout', r.status, j?.error?.message); no('The store couldn\'t open a checkout. Try again in a minute.'); }
    await sb.from('purchases').insert({ id: j.id, manager_id: uid, product: pid, golfer_id: gid, area: u, cents, amt: pr.amt || 0 });
    return { url: j.url };
  },
  // accept the current Terms of Use
  async acceptTerms({ uid, b }) {
    if (b.v !== TERMS_V || b.agree !== true || b.age13 !== true) no('Tick both boxes to continue.');
    await sb.from('managers').update({ terms_v: TERMS_V, terms_at: new Date().toISOString() }).eq('id', uid);
  },
  async shirt({ uid, b }) { const g = await myGolfer(uid, b.id); await sb.from('golfers').update({ color: E.clamp(+b.color || 0, 0, 5) }).eq('id', g.id); },
  // the transfer portal (rules in _shared/college.ts): half the schools that want him bid at once, the rest over the next day
  async portalIn({ uid, b }) {
    const g = await myGolfer(uid, b.id), { data: w } = await sb.from('world').select('season').single(), bad = portalNo(g, w!.season, etDate());
    if (bad) no(bad);
    const M = await portalMarket(w!.season), at = Date.now(), list = firstWave(portalBids(g, M, [], new Date(at).toISOString()));
    const offers = { tp: 1, at: new Date(at).toISOString(), end: new Date(at + PORTAL.hours * 3600e3).toISOString(), next: new Date(at + (30 + Math.random() * 60) * 60e3).toISOString(), bids: 0, list };
    const { data: ok } = await sb.from('golfers').update({ offers, xfer: { ...(g.xfer || {}), n: g.xfer?.n || 0, s: w!.season } }).eq('id', g.id).is('offers', null).select('id');
    if (!ok?.length) no('Try that again.');
    await addNews(uid, [`${g.name} enters the transfer portal.${list.length ? ` ${list.length} schools want him already: ${offerLine(list)}.` : ''}`]);
    return { msg: `${g.name} is in the transfer portal. Schools can bid for the next 24 hours.` };
  },
  async portalOut({ uid, b }) {
    const g = await myGolfer(uid, b.id);
    if (!g.offers?.tp) no("He isn't in the portal.");
    await sb.from('golfers').update({ offers: null }).eq('id', g.id).eq('offers->>at', g.offers.at);
    await addNews(uid, [`${g.name} leaves the transfer portal and stays at ${g.college}.`]);
    return { msg: `${g.name} stays at ${g.college}.` };
  },
  // pick one of his college offers and bank the NIL money
  async commit({ uid, b }) {
    const g = await myGolfer(uid, b.id), list = g.offers?.list || [], o = b.c ? list.find((x: any) => x.college === b.c) : list[+b.i]; // by name: the list can have been added to since the page was drawn
    if (!o) no('That offer has gone.');
    if (!(await joinSchool(g.id, o.college))) {
      // eight managers' golfers got there first: the offer is withdrawn
      const rest = list.filter((x: any) => x !== o);
      if (rest.length || g.offers.tp) { await sb.from('golfers').update({ offers: { ...g.offers, list: rest } }).eq('id', g.id); no(`${o.college} has just filled its last place. Pick one of his other offers.`); }
    }
    if (g.offers.tp) {
      const { data: w } = await sb.from('world').select('season').single(), was = g.college, x = g.xfer || {};
      if ((x.n || 0) >= PORTAL.moves) no('He has no transfers left.');
      const { data: ok } = await sb.from('golfers').update({ college: o.college, offers: null, xfer: { n: (x.n || 0) + 1, s: w!.season, log: [...(x.log || []), { s: w!.season, from: was, to: o.college, nil: o.nil }] } }).eq('id', g.id).eq('offers->>at', g.offers.at).select('id');
      if (!ok?.length) no('That offer has gone.');
      await spendNil(o.college, o.nil, g.name);
      await cash(uid, o.nil, 'nil', `${g.name}: NIL deal with ${o.college}`);
      await addNews(uid, [`${g.name} transfers from ${was} to ${o.college} with a ${fmt$(o.nil)} NIL deal.`]);
      return { msg: `${g.name} transfers to ${o.college}. ${fmt$(o.nil)} is in the bank, and he plays for them from their next event.` };
    }
    const { data: claimed } = await sb.from('golfers').update({ college: o.college, offers: null }).eq('id', g.id).not('offers', 'is', null).select('id');
    if (!claimed?.length) no('He has already signed.');
    await spendNil(o.college, o.nil, g.name);
    await cash(uid, o.nil, 'nil', `${g.name}: NIL deal with ${o.college}`);
    await addNews(uid, [`${g.name} commits to ${o.college} with a ${fmt$(o.nil)} NIL deal.`]);
    return { msg: `${g.name} commits to ${o.college}. ${fmt$(o.nil)} is in the bank.` };
  },
  // he stays at the school he signed for until he turns pro
  async college() { no('A golfer stays at the school he signed for until he turns pro.'); },

  // ---- events ----
  async enter({ uid, b, s }) {
    const g = await myGolfer(uid, b.id);
    const { data: ev } = await sb.from('events').select('*').eq('id', b.event).maybeSingle();
    if (!ev || ev.status !== 'open') no('Entries are closed for that event.');
    if (Date.parse(ev.starts_at) - s.deadline_min * 60e3 <= Date.now()) no('Entries are closed for that event.');
    const q = /^(qf|mp|tm|da|db|dc):/.test(String(ev.tour)), level = E.isCol(g.tour) ? 'col' : g.tour;
    if (q ? ev.tour.slice(3) !== level : ev.tour !== g.tour) no(`${g.name} doesn't play at that level.`);
    if (/^d[bc]:/.test(ev.tour) && (level === 'jr' || (level === 'col' && ev.tour.startsWith('dc:')))) no(level === 'jr' ? "Juniors can only play the smallest buy-in of the daily special." : "College players can play the two smaller buy-ins of the daily special.");
    const { data: ex } = await sb.from('entries').select('*').eq('event_id', ev.id).eq('golfer_id', g.id).maybeSingle();
    if (ex?.status === 'in') return {};
    if (q && ((await quickCounts([g.id], ev.starts_at)).get(g.id) || 0) >= (s.daily_events ?? 5)) no(`${g.name} has already played ${s.daily_events ?? 5} quick events that day. Tour events don't count, and the count starts again at midnight.`);
    let fee = ev.test ? 0 : ev.fee;
    // Team Match Play: a manager's golfers make teams of tm_size in the order they were entered, and each new team pays the fee once
    const tm = String(ev.tour).startsWith('tm:');
    if (tm) {
      const { count } = await sb.from('entries').select('golfer_id', { count: 'exact', head: true }).eq('event_id', ev.id).eq('manager_id', uid).eq('status', 'in');
      if ((count || 0) % tmSize(s)) fee = 0;
    }
    if (fee) await cash(uid, -fee, 'entry', `Entry: ${ev.name} (${tm ? 'new team' : g.name})`, false, tm ? null : g.id);
    await sb.from('entries').upsert({ event_id: ev.id, golfer_id: g.id, manager_id: uid, status: 'in', fee, created_at: new Date().toISOString() });
    if (tm) await tmRefee(ev, uid, s);
    if (q && ((await quickCounts([g.id], ev.starts_at)).get(g.id) || 0) > (s.daily_events ?? 5)) {
      await undoEntry(ev, g.id, uid, s);
      no(`${g.name} has already played ${s.daily_events ?? 5} quick events that day.`);
    }
  },
  // Enter every golfer who can play this event and isn't in yet. Stops if the money runs out.
  async enterAll({ uid, b, s }) {
    const { data: ev } = await sb.from('events').select('*').eq('id', b.event).maybeSingle();
    if (!ev || ev.status !== 'open' || Date.parse(ev.starts_at) - s.deadline_min * 60e3 <= Date.now()) no('Entries are closed for that event.');
    const q = /^(qf|mp|tm|da|db|dc):/.test(String(ev.tour)), team = String(ev.tour).startsWith('tm:');
    const { data: gs } = await sb.from('golfers').select('id,name,tour,sk').eq('manager_id', uid).eq('retired', false);
    const { data: ex } = await sb.from('entries').select('golfer_id,status').eq('event_id', ev.id).eq('manager_id', uid);
    const inn = new Set((ex || []).filter((x: any) => x.status === 'in').map((x: any) => x.golfer_id));
    let todo = (gs || []).filter((g: any) => (q ? ev.tour.slice(3) === (E.isCol(g.tour) ? 'col' : g.tour) : ev.tour === g.tour) && !inn.has(g.id));
    let capped = 0;
    if (q) { const cnt = await quickCounts(todo.map((g: any) => g.id), ev.starts_at), cap = s.daily_events ?? 5; const before = todo.length; todo = todo.filter((g: any) => (cnt.get(g.id) || 0) < cap); capped = before - todo.length; }
    // a team: the best of those not yet in, enough to finish the team being made or make a new one (one fee per team)
    const TS = tmSize(s);
    if (team) todo = todo.sort((a: any, b: any) => E.ovr(b.sk) - E.ovr(a.sk)).slice(0, TS - (inn.size % TS));
    if (!todo.length) no(capped ? `Your golfers at this level have all played ${s.daily_events ?? 5} quick events that day.` : team ? 'No more of your golfers can play at this level.' : 'All your golfers who can play are already in.');
    let fee = ev.test ? 0 : ev.fee, n = 0, short = 0, paid = 0;
    for (const g of todo) {
      const f = team && (inn.size + n) % TS ? 0 : fee;
      if (f) { try { await cash(uid, -f, 'entry', `Entry: ${ev.name} (${team ? 'new team' : g.name})`, false, team ? null : g.id); paid += f; } catch { short++; if (team) break; continue; } }
      await sb.from('entries').upsert({ event_id: ev.id, golfer_id: g.id, manager_id: uid, status: 'in', fee: f, created_at: new Date(Date.now() + n).toISOString() }); n++;
    }
    if (team) await tmRefee(ev, uid, s);
    if (q && n) { const cnt = await quickCounts(todo.map((g: any) => g.id), ev.starts_at), cap = s.daily_events ?? 5; for (const g of todo) if ((cnt.get(g.id) || 0) > cap) { await undoEntry(ev, g.id, uid, s); n--; capped++; } }
    if (team && short && !n) no(`Not enough money for the ${fmt$(fee)} team fee.`);
    return { msg: `${n} golfer${n === 1 ? '' : 's'} entered${paid ? ` for ${fmt$(paid)}` : ''}.${short && !team ? ` ${short} left out: not enough money.` : ''}${capped ? ` ${capped} left out: already played ${s.daily_events ?? 5} quick events that day.` : ''}` };
  },
  // Match Play bracket, revealed hole by hole on the clock: a match's result shows once its last hole has been played,
  // and a later-round pairing appears once both matches feeding it are decided.
  async mpBoard({ uid, b }) {
    const { data: ev } = await sb.from('events').select('*').eq('id', b.event).maybeSingle();
    if (!ev || !/^(mp|tm):/.test(String(ev.tour))) no('No such Match Play.');
    const mp = ev.meta?.mp, base = { id: ev.id, tour: ev.tour, name: ev.name, ci: ev.ci, purse: ev.purse, fee: ev.fee, status: ev.status, starts_at: ev.starts_at, field: ev.field, round_min: ev.round_min };
    if (!mp) return { board: { event: base, rounds: [] } };
    const fin = ev.status === 'final', t = (Date.now() - Date.parse(ev.starts_at)) / 1000, done = new Map<string, boolean>();
    const view = (x: any, r: number, R: any, shown: boolean, v: number) => {
      const h = shown ? x.h.slice(0, Math.max(0, v)) : [], over = shown && v >= x.h.length && (x.b === null ? t >= R.start || fin : true);
      return { a: shown ? x.a : null, b: shown ? x.b : null, h, ms: shown && x.ms ? x.ms.slice(0, h.length) : undefined, over, w: over ? x.w : null, res: over ? x.res : null };
    };
    const rounds = mp.rounds.map((R: any, r: number) => {
      const v = fin ? 1e9 : Math.max(-1, Math.floor((t - R.start) / mp.T));
      const m = R.m.map((x: any, i: number) => {
        const shown = r === 0 || (done.get(`${r - 1}:${2 * i}`) && done.get(`${r - 1}:${2 * i + 1}`));
        const o = view(x, r, R, !!shown, v); done.set(`${r}:${i}`, !!o.over); return o;
      });
      const out: any = { start: R.start, len: R.len, m };
      // third-place match: its golfers are known once both semifinals are over
      if (R.third) out.third = view(R.third, r, R, !!(done.get(`${r - 1}:0`) && done.get(`${r - 1}:1`)), v);
      return out;
    });
    // the shots for one match being watched: only holes already played on the clock, from hole `from` on
    let shots: any = null;
    if (b.watch && typeof b.watch === 'string') {
      const [rs, is] = b.watch.split(':'), r = +rs, R = mp.rounds[r], vis = rounds[r];
      const x = R && (is === 't' ? R.third : R.m[+is]), xv = vis && (is === 't' ? vis.third : vis.m[+is]);
      if (x && xv && xv.a && x.s) { const from = Math.max(0, Math.floor(+b.from || 0)); shots = { key: b.watch, from, s: x.s.slice(from, xv.h.length) }; }
    }
    const players: any = {}; for (const id in mp.players) players[id] = { ...mp.players[id], mine: mp.players[id].mid === uid };
    return { board: { event: base, rounds, players, team: !!mp.team, vsBot: !!mp.vsBot, T: mp.T, wind: mp.wind, pay: fin ? mp.pay : null, champ: fin ? mp.champ : null, places: fin ? mp.places || null : null, shots, now: new Date().toISOString() } };
  },
  async withdraw({ uid, b, s }) {
    const g = await myGolfer(uid, b.id);
    const { data: ev } = await sb.from('events').select('*').eq('id', b.event).maybeSingle();
    if (!ev || ev.status !== 'open' || Date.parse(ev.starts_at) - s.deadline_min * 60e3 <= Date.now()) no('Too late to withdraw.');
    await undoEntry(ev, g.id, uid, s, g.name);
  },
  async rule({ uid, b }) {
    const g = await myGolfer(uid, b.id);
    if (!['all', 'signature', 'none'].includes(b.rule)) no('Pick an entry rule.');
    await sb.from('golfers').update({ enter_rule: b.rule }).eq('id', g.id);
  },

  // ---- the transfer market ----
  async list({ uid, b }) {
    const g = await myGolfer(uid, b.id, false);
    if (g.retired && !g.cr) no("He's retired and isn't coaching.");
    if (!g.retired && !canSell(g)) no('Junior Tour golfers can’t be sold until they reach college.');
    const ask = Math.round(+b.ask); if (!(ask >= 1000 && ask <= 1e9)) no('Set a price of at least $1,000.');
    await sb.from('golfers').update({ ask, listed_at: new Date().toISOString() }).eq('id', g.id);
    await notifyWatchers(g.id, `${g.retired ? 'Coach ' : ''}${g.name}, on your watch list, is for sale: ${fmt$(ask)}. He's on the Market now.`, uid);
  },
  async unlist({ uid, b }) { const g = await myGolfer(uid, b.id, false); await sb.from('golfers').update({ ask: null, listed_at: null }).eq('id', g.id); },
  async quicksell({ uid, b }) {
    const g = await myGolfer(uid, b.id);
    if (!canSell(g)) no('Junior Tour golfers can’t be sold until they reach college.');
    const price = Math.round((g.val || (await aiWorth(g))) * 0.6 / 100) * 100, rival = E.pick(RIVALS);
    const { data: claimed } = await sb.from('golfers').update({ manager_id: null, stable: rival, ask: null, listed_at: null, coach_id: null, orders: null }).eq('id', g.id).eq('manager_id', uid).select('id');
    if (!claimed?.length) no('Try that again.');
    await cash(uid, price, 'transfer', `Quick sale: ${g.name} to ${rival}`);
    return { msg: `${rival} takes ${g.name} for ${fmt$(price)}.` };
  },
  async buy({ uid, b, s }) {
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,ask,retired,cr,yr').eq('id', b.id).maybeSingle();
    if (!g?.ask) no("He's no longer for sale.");
    if (g.manager_id === uid) no("He's already yours.");
    // a coach: he doesn't take a place on the roster
    if (g.retired) {
      const { data: ok, error } = await sb.rpc('transfer_coach', { gid: g.id, buyer: uid, price: g.ask });
      if (error) no(error.message.includes('insufficient_funds') ? 'Not enough money in the bank for that.' : 'That sale fell through.');
      if (!ok) no('The price changed or he was sold. Have another look.');
      if (g.manager_id) { const { data: m } = await sb.from('managers').select('name').eq('id', uid).single(); await addNews(g.manager_id, [`${m?.name || 'Another manager'} hired your coach ${g.name} for ${fmt$(g.ask)}.`]); }
      await addNews(uid, [`${g.name} now coaches for you: free lessons for your golfers, and fees from other rosters.`]);
      return { msg: `${g.name} coaches for you now.` };
    }
    // hire and retire: a golfer old enough to coach can be bought straight onto the coaching staff, so he needs no roster place
    const toCoach = !!b.retire;
    if (toCoach && g.yr < s.coach_age_yr) no(`He's too young to retire: golfers can coach from age ${ageOfYr(s.coach_age_yr)}.`);
    if (!toCoach) { const why = await rosterFull(uid, g, s); if (why) no(why); }
    const { data: ok, error } = await sb.rpc('transfer_golfer', { gid: g.id, buyer: uid, price: g.ask });
    if (error) no(error.message.includes('insufficient_funds') ? 'Not enough money in the bank for that.' : 'That sale fell through.');
    if (!ok) no('The price changed or he was sold. Have another look.');
    // a tour regular signed straight off the tour: he can train from today
    if (!g.manager_id) await sb.from('golfers').update({ sessions: s.sessions_per_day, trained: {} }).eq('id', g.id);
    if (g.manager_id) {
      const { data: m } = await sb.from('managers').select('name').eq('id', uid).single();
      await addNews(g.manager_id, [`${m?.name || 'Another manager'} signed ${g.name} from you for ${fmt$(g.ask)}.`]);
    }
    if (toCoach) {
      const r = await retireToCoach(await myGolfer(uid, g.id), s);
      await addNews(uid, [`You bought ${g.name} for ${fmt$(g.ask)} and he retired straight away to coach for you (coaching overall ${r.ovr}).`]);
      return { msg: `${g.name} signs for ${fmt$(g.ask)} and retires to coach. Coaching overall ${r.ovr}.` };
    }
    return { msg: `${g.name} signs for ${fmt$(g.ask)}.` };
  },

  // A scouting report on any active golfer: letter grades for his ceilings and how much room he has left.
  // The scouts aren't perfect, but the same scout gives the same answer about the same golfer.
  // ---- offers: for any golfer on another roster (a person's, a rival's, or a tour regular) ----
  async offer({ uid, me, b, s }) {
    const amt = Math.round(+b.amount / 100) * 100;
    if (!(amt >= 1000)) no('Offers start at $1,000.');
    if (amt > me.cash) no(`You only have ${fmt$(me.cash)} in the bank.`);
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,stable,retired,yr,tour,ask,cr').eq('id', b.id).maybeSingle();
    // a coach (a retired golfer who coaches) can be bought by offer too, listed or not; he needs no roster place
    const coach = !!(g?.retired && g.cr);
    if (!g || (g.retired && !coach)) no("He isn't playing any more.");
    if (g.manager_id === uid) no("He's already yours.");
    if (!coach && !canSell(g)) no('Juniors stay with their roster until college. Try again when he turns 18.');
    if (g.manager_id) { const { data: om } = await sb.from('managers').select('guest').eq('id', g.manager_id).maybeSingle(); if (om?.guest) no('That roster is a guest account, so it can\u2019t trade yet.'); }
    if (!coach) { const why = await rosterFull(uid, g, s); if (why) no(why); }
    const { data: mine } = await sb.from('offers').select('id,golfer_id').eq('from_mid', uid).in('status', ['open', 'countered']);
    if ((mine || []).some((o: any) => o.golfer_id === g.id)) no('You already have an offer in for him. Withdraw it first to make a new one.');
    if ((mine || []).length >= 10) no('You have 10 offers out already. Wait for some answers first.');
    let to_name = g.stable || 'the tour';
    if (g.manager_id) { const { data: m } = await sb.from('managers').select('name').eq('id', g.manager_id).single(); to_name = m?.name || 'another manager'; }
    const human = !!g.manager_id, now = Date.now();
    const row = { golfer_id: g.id, from_mid: uid, from_name: me.name, to_mid: g.manager_id, to_name, amount: amt, status: 'open',
      respond_at: human ? null : new Date(now + (5 + Math.random() * 20) * 60e3).toISOString(),
      expires_at: new Date(now + (human ? (s.offer_hours || 48) : 24) * 3600e3).toISOString() };
    const { error } = await sb.from('offers').insert(row);
    if (error) no('The offer did not go through. Try again.');
    if (human) {
      await addNews(g.manager_id, [`${me.name} offered ${fmt$(amt)} for ${g.name}. Accept or decline it on your Roster page; it lapses in ${Math.round((s.offer_hours || 48) / 24)} days.`]);
      return { msg: `Offer sent to ${to_name}. They have ${Math.round((s.offer_hours || 48) / 24)} days to answer.` };
    }
    return { msg: `Offer sent to ${to_name === 'the tour' ? `${g.name}'s people` : to_name}. Expect an answer within half an hour.` };
  },
  async offerAccept({ uid, me, b, s }) {
    const o = await offerRow(b.oid);
    if (o.to_mid === uid && o.status === 'open') {
      // you are selling: to a person or to a rival roster
      if (o.from_mid) { const { data: og } = await sb.from('golfers').select('tour,yr,retired').eq('id', o.golfer_id).single(); if (og && !og.retired && (await rosterFull(o.from_mid, og, s))) { await closeOffer(o, 'void', 'Their roster filled up.'); no(`${o.from_name} has no room for him now, so the deal is off.`); } }
      const price = o.amount;
      const { data: ok, error } = await sb.rpc('offer_transfer', { gid: o.golfer_id, seller: uid, seller_stable: null, buyer: o.from_mid, buyer_stable: o.from_mid ? null : o.from_name, price });
      if (error) { await closeOffer(o, 'void', "They couldn't pay."); no(error.message.includes('insufficient_funds') ? `${o.from_name} can't cover it any more, so the deal is off.` : 'That deal fell through.'); }
      if (!ok) { await closeOffer(o, 'void'); no("He isn't yours to sell any more."); }
      await closeOffer(o, 'accepted');
      if (!o.from_mid) await relBump(uid, o.from_name, 'deal');
      const gn = await gName(o.golfer_id);
      if (o.from_mid) await addNews(o.from_mid, [`${me.name} accepted your ${fmt$(price)} offer: ${gn} is yours.`]);
      await addNews(uid, [`You sold ${gn} to ${o.from_name} for ${fmt$(price)}.`]);
      return { msg: `Sold to ${o.from_name} for ${fmt$(price)}.` };
    }
    if (o.from_mid === uid && o.status === 'countered' && !o.to_mid && o.counter) {
      // you are buying at a rival's counter-offer
      const { data: g } = await sb.from('golfers').select('manager_id,stable,tour,yr,retired').eq('id', o.golfer_id).single();
      { const why = g && !g.retired && (await rosterFull(uid, g, s)); if (why) no(why); }
      const { data: ok, error } = await sb.rpc('offer_transfer', { gid: o.golfer_id, seller: null, seller_stable: g?.stable ?? null, buyer: uid, buyer_stable: null, price: o.counter });
      if (error) no(error.message.includes('insufficient_funds') ? 'Not enough money in the bank for that.' : 'That deal fell through.');
      if (!ok) { await closeOffer(o, 'void'); no('He has moved on to another roster, so the counter-offer is off.'); }
      await closeOffer(o, 'accepted', 'counter');
      await relBump(uid, o.to_name, 'deal');
      if (!g?.retired) await sb.from('golfers').update({ sessions: s.sessions_per_day, trained: {}, franchise: false }).eq('id', o.golfer_id);
      else await sb.from('golfers').update({ ask: null, listed_at: null }).eq('id', o.golfer_id);
      const gn = await gName(o.golfer_id);
      if (g?.retired) { await addNews(uid, [`${gn} now coaches for you, for ${fmt$(o.counter)}: free lessons for your golfers, and fees from other rosters.`]); return { msg: `${gn} coaches for you now.` }; }
      await addNews(uid, [`${gn} signs for ${fmt$(o.counter)} after ${o.to_name === 'the tour' ? 'some back and forth' : `haggling with ${o.to_name}`}.`]);
      return { msg: `${gn} is yours for ${fmt$(o.counter)}.` };
    }
    no('That offer is no longer open.');
  },
  async offerDecline({ uid, me, b }) {
    const o = await offerRow(b.oid);
    if (o.to_mid === uid && o.status === 'open') {
      await closeOffer(o, 'declined');
      if (o.from_mid) await addNews(o.from_mid, [`${me.name} turned down your ${fmt$(o.amount)} offer for ${await gName(o.golfer_id)}.`]);
      else await relBump(uid, o.from_name, 'declined');
      return { msg: 'Offer declined.' };
    }
    if (o.from_mid === uid && o.status === 'countered' && !o.to_mid) { await closeOffer(o, 'declined'); await relBump(uid, o.to_name, 'walked'); return { msg: 'You walked away.' }; }
    no('That offer is no longer open.');
  },
  async offerWithdraw({ uid, b }) {
    const o = await offerRow(b.oid);
    if (o.from_mid !== uid || o.status !== 'open') no('That offer is no longer open.');
    await closeOffer(o, 'withdrawn');
    if (o.to_mid) await addNews(o.to_mid, [`${o.from_name} withdrew their offer for ${await gName(o.golfer_id)}.`]);
    return { msg: 'Offer withdrawn.' };
  },
  // a rival roster's offer for your golfer: ask for more (how many rounds they'll put up with depends on their style)
  async offerCounter({ uid, b }) {
    const o = await offerRow(b.oid), amt = Math.round(+b.amount / 100) * 100;
    if (o.to_mid !== uid || o.from_mid || o.status !== 'open') no('You can only counter an open offer from a rival roster.');
    if ((o.rounds || 0) >= styleOf(o.from_name).patience) no(`${o.from_name} has made their final offer. Take it or leave it.`);
    if (!(amt > o.amount)) no(`Ask for more than their ${fmt$(o.amount)}.`);
    await sb.from('offers').update({ status: 'countered', counter: amt, respond_at: new Date(Date.now() + (5 + Math.random() * 20) * 60e3).toISOString() }).eq('id', o.id);
    return { msg: `You asked ${o.from_name} for ${fmt$(amt)}. They'll answer within half an hour.` };
  },
  // a rival roster countered your offer: offer again, somewhere between your last offer and their number
  async offerRaise({ uid, me, b }) {
    const o = await offerRow(b.oid), amt = Math.round(+b.amount / 100) * 100;
    if (o.from_mid !== uid || o.to_mid || o.status !== 'countered' || !o.counter) no('That offer is no longer open.');
    if (!(amt > o.amount)) no(`Offer more than your last ${fmt$(o.amount)}.`);
    if (amt >= o.counter) no(`They'd already take ${fmt$(o.counter)}: sign him at that price instead.`);
    if (amt > me.cash) no(`You only have ${fmt$(me.cash)} in the bank.`);
    const { data: ok } = await sb.from('offers').update({ status: 'open', amount: amt, rounds: (o.rounds || 0) + 1, respond_at: new Date(Date.now() + (5 + Math.random() * 20) * 60e3).toISOString() })
      .eq('id', o.id).eq('status', 'countered').select('id');
    if (!ok?.length) no('That offer is no longer open.');
    return { msg: `You offered ${fmt$(amt)}. Expect an answer within half an hour.` };
  },
  // give a golfer (or a coach) to another manager. A junior only goes once they've said yes (golfer_sends, giftAnswer).
  async gift({ uid, me, b, s }) {
    const g = await myGolfer(uid, b.id, false);
    if (b.to === uid) no("He's already yours.");
    const { data: t } = await sb.from('managers').select('id,name').eq('id', b.to).maybeSingle();
    if (!t) no('Pick a manager to send him to.');
    { const { data: tg } = await sb.from('managers').select('guest').eq('id', t.id).single(); if (tg?.guest) no('That roster is a guest account, so it can\u2019t receive golfers yet.'); }
    { const why = await rosterFull(t.id, g, s, `${t.name}'s`); if (why) no(why); }
    if (rosterGroup(g) === 'jr') {
      await sb.from('golfer_sends').delete().eq('golfer_id', g.id).lt('expires_at', new Date().toISOString());
      const { error } = await sb.from('golfer_sends').insert({ golfer_id: g.id, from_mid: uid, from_name: me.name, to_mid: t.id, to_name: t.name, expires_at: new Date(Date.now() + 48 * 3600e3).toISOString() });
      if (error) no(`${g.name} is already waiting for an answer. Call that off first.`);
      await addNews(t.id, [`${me.name} wants to transfer junior ${g.name} to you, free. Accept or turn it down on your Roster page within 2 days.`], 'offers');
      return { msg: `${t.name} has 2 days to accept ${g.name}. He stays with you until then.` };
    }
    const { data: ok } = await sb.rpc('gift_golfer', { gid: g.id, giver: uid, taker: t.id });
    if (!ok) no('That transfer fell through.');
    await addNews(t.id, [`${me.name} sent you ${g.retired ? 'their coach ' : ''}${g.name}, free. He's on your roster now.`]);
    await addNews(uid, [`You sent ${g.name} to ${t.name}.`]);
    return { msg: `${g.name} now belongs to ${t.name}.` };
  },
  // a junior someone wants to send you: take him or turn him down
  async giftAnswer({ uid, me, b, s }) {
    const { data: x } = await sb.from('golfer_sends').select('*').eq('golfer_id', b.id).maybeSingle();
    if (!x || x.to_mid !== uid) no('That transfer has been called off.');
    const drop = async () => ((await sb.from('golfer_sends').delete().eq('golfer_id', x.golfer_id).eq('to_mid', uid).eq('created_at', x.created_at).select('golfer_id')).data || []).length > 0;
    if (Date.parse(x.expires_at) < Date.now()) { await drop(); no('That transfer has lapsed.'); }
    const { data: g } = await sb.from('golfers').select('id,name,tour,yr,retired,manager_id').eq('id', x.golfer_id).maybeSingle();
    if (!g || g.manager_id !== x.from_mid) { await drop(); no('That transfer has been called off.'); }
    if (!b.yes) {
      if (!(await drop())) no('That transfer has been called off.');
      await addNews(x.from_mid, [`${me.name} turned down ${g.name}. He stays with you.`], 'offers');
      return { msg: `You turned down ${g.name}.` };
    }
    { const why = await rosterFull(uid, g, s); if (why) no(why); }
    if (!(await drop())) no('That transfer has been called off.');
    const { data: ok } = await sb.rpc('gift_golfer', { gid: g.id, giver: x.from_mid, taker: uid });
    if (!ok) no('That transfer fell through.');
    // his place is free again, but it doesn't come with free scouting: otherwise two friends could pass juniors along for ever
    if (rosterGroup(g) === 'jr') await sb.from('managers').update({ scout_owed: true }).eq('id', x.from_mid);
    await addNews(x.from_mid, [`${me.name} accepted: ${g.name} has moved to their roster.`], 'offers');
    await addNews(uid, [`${g.name} joined you from ${x.from_name}.`]);
    return { msg: `${g.name} is on your roster now.` };
  },
  async giftCancel({ uid, b }) {
    const { data: x } = await sb.from('golfer_sends').delete().eq('golfer_id', b.id).eq('from_mid', uid).select('*');
    if (!x?.length) no('There was nothing to call off.');
    if (Date.parse(x[0].expires_at) > Date.now()) await addNews(x[0].to_mid, [`${x[0].from_name} called off sending you ${await gName(b.id)}.`]);
    return { msg: 'Called off. He stays with you.' };
  },
  // the commissioner's announcement: a banner for everyone, a news item, and an alert where they asked for one
  async adminAnnounce({ b }) {
    const t = clean(b.text, 280);
    const { data: w } = await sb.from('world').select('meta').single();
    if (!t) { await sb.from('world').update({ meta: { ...(w?.meta || {}), announce: null } }).eq('id', 1); return { msg: 'Announcement cleared.' }; }
    await sb.from('world').update({ meta: { ...(w?.meta || {}), announce: { id: crypto.randomUUID(), t, at: new Date().toISOString() } } }).eq('id', 1);
    const { data: ms } = await sb.from('managers').select('id');
    for (const m of (ms || []) as any[]) await addNews(m.id, [`Announcement: ${t}`], 'announce');
    return { msg: `Announced to ${(ms || []).length} managers.` };
  },
  // apparel: buy an item once with game cash, then dress any of your golfers in it
  async buyApparel({ uid, me, b }) {
    const it = APPAREL[String(b.item)]; if (!it) no('That item isn\u2019t in the shop.');
    const own: string[] = Array.isArray(me.cosmetics?.own) ? me.cosmetics.own : [];
    if (own.includes(b.item)) no('You already own that.');
    await cash(uid, -it.price, 'apparel', `Pro shop: ${it.name}`);
    const { data: m } = await sb.from('managers').select('cosmetics').eq('id', uid).single();
    const cur = m?.cosmetics || {}, o2 = Array.isArray(cur.own) ? cur.own : [];
    await sb.from('managers').update({ cosmetics: { ...cur, own: [...new Set([...o2, b.item])] } }).eq('id', uid);
    return { msg: `${it.name} is yours. Put it on any of your golfers from his page.` };
  },
  async wearApparel({ uid, me, b }) {
    const slot = String(b.slot); if (!(SLOTS as readonly string[]).includes(slot)) no('Pick something to wear.');
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,cos').eq('id', b.id).maybeSingle();
    if (!g || g.manager_id !== uid) no('He isn\u2019t on your roster.');
    const item = b.item ? String(b.item) : null;
    if (item) { const it = APPAREL[item]; if (!it || it.slot !== slot) no('That doesn\u2019t go there.'); const own: string[] = Array.isArray(me.cosmetics?.own) ? me.cosmetics.own : []; if (!own.includes(item)) no('Buy it in the Store first.'); }
    const cos = { ...(g.cos || {}) }; if (item) cos[slot] = item; else delete cos[slot];
    await sb.from('golfers').update({ cos: Object.keys(cos).length ? cos : null }).eq('id', g.id);
    return { cos };
  },
  async bugReport({ uid, me, b }) {
    const body = String(b.body ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 2000);
    if (body.length < 5) no('Tell us a little about what went wrong.');
    const since = new Date(Date.now() - 864e5).toISOString();
    const { count } = await sb.from('bug_reports').select('id', { count: 'exact', head: true }).eq('manager_id', uid).gte('created_at', since);
    if ((count || 0) >= 5) no('Thanks, we have your reports from today. You can send more tomorrow.');
    const errs = (Array.isArray(b.errors) ? b.errors : []).slice(-8).map((e: any) => String(e).slice(0, 300));
    const { error } = await sb.from('bug_reports').insert({
      manager_id: uid, manager_name: String(me.name || '').slice(0, 40), body,
      page: String(b.page ?? '').slice(0, 120), device: String(b.device ?? '').slice(0, 200), app_v: String(b.v ?? '').slice(0, 40), errors: errs,
    });
    if (error) { console.error('bug report', error.message); no('Couldn\u2019t send that. Try again in a minute.'); }
    const { data: admins } = await sb.from('managers').select('id').eq('is_admin', true);
    for (const a of admins || []) await pushTo(a.id, 'announce', [`Problem report from ${me.name}: ${body.slice(0, 90)}`], { tag: 'bug' }).catch(() => {});
    return { msg: 'Thanks! Your report was sent. We usually look at reports within half a day.' };
  },
  async adminBugs() {
    const { data } = await sb.from('bug_reports').select('id,manager_name,created_at,body,page,status,resolution').order('created_at', { ascending: false }).limit(30);
    return { bugs: data || [] };
  },
  async pushTest({ uid }) {
    await pushTo(uid, 'announce', ['Alerts are working. You\u2019ll hear about the things you picked.']);
    return { msg: 'Test alert sent. It should arrive in a few seconds.' };
  },
  async managers({ uid }) {
    const { data } = await sb.from('managers').select('id,name').neq('id', uid).eq('guest', false).order('name');
    const { data: gs } = await sb.from('golfers').select('manager_id,tour,yr,retired').in('manager_id', (data || []).map((m: any) => m.id)).eq('retired', false);
    const n: Record<string, number> = {};
    const c: Record<string, any> = {};
    for (const g of gs || []) { const k = rosterGroup(g); (c[g.manager_id] ??= { jr: 0, col: 0, pro: 0 })[k] = (c[g.manager_id]?.[k] || 0) + 1; }
    return { managers: (data || []).map((m: any) => ({ ...m, ...(c[m.id] || { jr: 0, col: 0, pro: 0 }) })) };
  },
  async report({ uid, b }) {
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,ask,sk,retired').eq('id', b.id).maybeSingle();
    if (!g || g.retired) no('No report on him.');
    const { data: sec } = await sb.from('golfer_secrets').select('ce,grade').eq('golfer_id', g.id).single();
    // the grades are decided once and kept, so a golfer's report never changes its mind
    const { out, gr, fresh } = scoutReport(g.id, sec!.ce, g.sk, sec!.grade);
    if (fresh) await sb.from('golfer_secrets').update({ grade: gr }).eq('golfer_id', g.id);
    return { report: out };
  },

  // ---- retirement and coaching ----
  async retire({ uid, b, s }) {
    const g = await myGolfer(uid, b.id);
    if (g.yr < s.coach_age_yr) no(`He can retire to coach from age ${ageOfYr(s.coach_age_yr)}.`);
    const r = await retireToCoach(g, s);
    return { msg: `${g.name} hangs up his spikes and opens a coaching practice. Coaching overall ${r.ovr}.` };
  },
  async fee({ uid, b }) {
    const g = await myGolfer(uid, b.id, false);
    if (!g.retired || !g.cr) no("He isn't coaching.");
    const price = Math.round(+b.price / 50) * 50; if (!(price >= 50 && price <= 1e6)) no('Set a fee of at least $50.');
    await sb.from('golfers').update({ cr: { ...g.cr, price } }).eq('id', g.id);
  },

  // ---- admin ----
  async adminSet({ uid, b }) {
    const key = String(b.key);
    if (!(key in DEFAULTS)) no('Unknown setting.');
    const v = b.value; if (typeof v !== typeof DEFAULTS[key]) no('That value is the wrong kind.');
    const { data: old } = await sb.from('settings').select('value').eq('key', key).maybeSingle();
    await sb.from('settings').upsert({ key, value: v, updated_at: new Date().toISOString() });
    await sb.from('settings_log').insert({ key, old: old?.value ?? DEFAULTS[key], new: v, by: uid });
  },
  async adminLog() { const { data } = await sb.from('settings_log').select('*').order('at', { ascending: false }).limit(50); return { log: data }; },
// A custom event: any mix of tours, course, holes, rounds, field and cut. It is always a test event: no money, points, stamina or records.
  async adminCustom({ uid, b, s }) {
    const int = (v: any, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? E.clamp(n, lo, hi) : d; };
    const team = b.fmt === 'col', ORDER = ['p1', 'c1', 'p2', 'c2', 'p3', 'col0', 'jr'];
    const tours = team ? ['col0'] : ORDER.filter((t) => Array.isArray(b.tours) && b.tours.includes(t)); if (!tours.length) no('Pick at least one tour.');
    const rounds = int(b.rounds, 1, 4, 4), h = int(b.h, 1, 18, 18), start = int(b.start, 1, 18, 1), who = ['all', 'mine', 'pick'].includes(b.who) ? b.who : 'all';
    const ci = b.ci === 'r' || b.ci == null ? Math.floor(Math.random() * E.COURSES.length) : Number(b.ci); if (!Number.isInteger(ci) || !E.COURSES[ci]) no('Unknown course.');
    const ids = who === 'pick' ? [...new Set((Array.isArray(b.ids) ? b.ids : []).map(String).filter((x: string) => /^[0-9a-f-]{36}$/.test(x)))].slice(0, 156) : [];
    if (!team && who === 'pick' && !ids.length) no('Pick at least one golfer.');
    const size = int(b.size, 2, 156, 60), cut = !team && rounds > 2 ? int(b.cut, 0, 156, 0) : 0, pairs = !team && rounds > 2 && !!Number(b.pairs), fast = b.pace === 'f';
    const gust = ({ calm: [0, 3], breezy: [8, 8], strong: [18, 11] } as any)[b.wind] || null, mins = int(b.mins, Math.ceil(Number(s.deadline_min)) + 1, 1440, 5);
    const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Custom event', rm = fast ? 3 : Number(s.round_min);
    const { data: w } = await sb.from('world').select('season').single();
    const cx = { by: uid, h, start, ...(Number(b.priv) ? { priv: 1 } : {}), ...(gust ? { gust } : {}), ...(team ? { fmt: 'col' } : { tours, who, ...(ids.length ? { ids } : {}), size, fill: Number(b.fill) ? 1 : 0, cut: cut < size ? cut : 0, pairs: pairs ? 1 : 0 }) };
    const { data, error } = await sb.from('events').insert({ tour: team ? 'col0' : 'cx:' + tours[0], season: w!.season, week: 0, name, ci, type: 'Custom', purse: 0, fee: 0, pm: 0, test: true, rounds, cx,
      starts_at: new Date(Date.now() + mins * 60e3).toISOString(), round_min: rm, late_min: pairs ? (fast ? 6 : Math.max(rm, Number(s.late_min) || 0)) : null, break_s: pairs ? (fast ? 15 : 45) : null }).select('id').single();
    if (error) no(error.message);
    return { id: data!.id };
  },
  async adminCustomDel({ b }) {
    const { data, error } = await sb.from('events').delete().eq('id', String(b.id)).eq('test', true).select('id'); if (error) no(error.message);
    if (!data?.length) no('That event is already gone.');
    return {};
  },
};
