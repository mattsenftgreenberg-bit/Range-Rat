// Scouting: a first look and three free, then 10K, 20K, 30K for three more each, starting over with every signing. Juniors change rosters only when the other side accepts.
import { DB } from './fake.ts'; import { A } from './src/game/index.ts'; import { settings } from './src/_shared/common.ts';
const s: any = { ...(await settings()), recruit_cost: 5000, scout_pack_cost: 10000, max_jr: 5, sessions_per_day: 3 }; let bad = 0;
const mg = (id: string, cash: number) => ({ id, name: id, cash, news: [], prospect: null, rerolls: 3, scout_packs: 0, scout_owed: false, guest: false, started: true });
DB.managers = [mg('a', 200000), mg('b', 20000), mg('c', 5000)]; DB.manager_secrets = []; const M = (id: string) => DB.managers.find((x) => x.id === id);
const go = async (k: string, uid: string, b: any = {}) => { try { return { ok: true, r: await A[k]({ uid, me: structuredClone(M(uid)), b, s }) }; } catch (e) { return { ok: false, m: (e as Error).message }; } };
const chk = (t: string, ok: boolean, x: any = '') => { if (!ok) bad++; console.log(ok ? 'ok ' : '!! ', t, x); }; const PK = 'manager_secrets';
DB[PK] = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]; const up = async (f: any) => f;
let looks = 0; const pays: number[] = [];
await go('scout', 'a', { fresh: true }); looks++; for (let i = 0; i < 3; i++) { chk('free look ' + (i + 1), (await go('scout', 'a')).ok); looks++; }
chk('fourth is refused without paying', !(await go('scout', 'a')).ok && M('a').cash === 200000, (await go('scout', 'a') as any).m); chk('asking for a fresh one changes nothing', !(await go('scout', 'a', { fresh: true })).ok);
for (let k = 1; k <= 3; k++) { const c = M('a').cash; chk('wrong price', !(await go('scout', 'a', { pay: 10000 * k + 1 })).ok); chk(`pack ${k}`, (await go('scout', 'a', { pay: 10000 * k })).ok && c - M('a').cash === 10000 * k && M('a').rerolls === 2, c - M('a').cash); chk('two more on it', (await go('scout', 'a')).ok && (await go('scout', 'a')).ok && M('a').rerolls === 0); }
{ const me = structuredClone(M('a')), c = M('a').cash, t = (): Promise<any> => A.scout({ uid: 'a', me: structuredClone(me), b: { pay: 40000 }, s }).then(() => 1, () => 0); const r = await Promise.all([t(), t()]); chk('two taps pay once', r[0] + r[1] === 1 && c - M('a').cash === 40000, [r, c - M('a').cash]); }
const sg = await go('sign', 'a', { country: 'US', name: 'Test One' }) as any; chk('signed, price starts over', sg.ok && M('a').scout_packs === 0 && !M('a').prospect, sg.m); await go('scout', 'a', { fresh: true }); chk('three free again', M('a').rerolls === 3);
M('b').rerolls = 0; M('b').prospect = {}; M('b').scout_packs = 2; chk('cannot afford', !(await go('scout', 'b', { pay: 30000 })).ok && M('b').cash === 20000 && M('b').scout_packs === 2); M('b').prospect = null;
const g = DB.golfers.find((x) => x.name === 'Test One'); let r: any = await go('gift', 'a', { id: g.id, to: 'b' }); chk('asked, not moved', r.ok && g.manager_id === 'a' && DB.golfer_sends.length === 1, r.r?.msg || r.m);
for (const x of DB.golfer_sends) x.created_at ??= '2026-12-28T00:00:00Z';
chk('only one at a time', !(DB.golfer_sends.length > 1)); chk('a stranger cannot answer', !(await go('giftAnswer', 'c', { id: g.id, yes: true })).ok && !(await go('giftAnswer', 'a', { id: g.id, yes: true })).ok && g.manager_id === 'a');
r = await go('giftAnswer', 'b', { id: g.id }); chk('turned down', r.ok && g.manager_id === 'a' && !DB.golfer_sends.length && !M('a').scout_owed, r.r?.msg || r.m);
const send = async () => { await go('gift', 'a', { id: g.id, to: 'b' }); for (const x of DB.golfer_sends) x.created_at ??= '2026-12-28T00:00:00Z'; };
await send(); r = await go('giftCancel', 'a', { id: g.id }); chk('called off', r.ok && !DB.golfer_sends.length, r.m); await send(); DB.golfer_sends[0].expires_at = '2026-01-01T00:00:00Z'; chk('lapsed', !(await go('giftAnswer', 'b', { id: g.id, yes: true })).ok && g.manager_id === 'a');
await send(); r = await go('giftAnswer', 'b', { id: g.id, yes: true }); chk('accepted', r.ok && g.manager_id === 'b' && M('a').scout_owed, r.r?.msg || r.m);
M('a').prospect = null; await go('scout', 'a', { fresh: true }); chk('next search has no free ones', M('a').rerolls === 0 && !M('a').scout_owed && !(await go('scout', 'a')).ok && (await go('scout', 'a', { pay: 10000 })).ok);
const p = { ...structuredClone(g), id: 'pro', name: 'Pro', manager_id: 'a', tour: 'p1', yr: 12 }; DB.golfers.push(p); r = await go('gift', 'a', { id: 'pro', to: 'b' }); chk('a pro still goes straight away', r.ok && p.manager_id === 'b', r.m);
console.log('problems', bad, M('b').news.slice(0, 2).map((n: any) => n.t));
