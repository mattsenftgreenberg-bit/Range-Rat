// Stripe tells the game a store purchase was paid; the game grants it, once.
// Signed by Stripe (STRIPE_WEBHOOK_SECRET); anything unsigned or stale is turned away.
import { sb, cash, addNews, fmt$, EQC } from '../_shared/common.ts';

const enc = new TextEncoder();
async function signedOk(body: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }).filter(([k]) => k === 't'));
  const t = Number(parts.t), v1s = header.split(',').filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!t || !v1s.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${body}`)));
  const hex = Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('');
  return v1s.some((v) => v.length === hex.length && [...v].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

async function fulfil(id: string) {
  // claim it: only an open purchase is granted, so a repeated message from Stripe does nothing
  const { data: rows } = await sb.from('purchases').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', id).eq('status', 'open').select('*');
  const p = rows?.[0]; if (!p) return;
  if (p.product.startsWith('cash_')) {
    await cash(p.manager_id, p.amt, 'purchase', `Store: ${fmt$(p.amt)} game cash`);
    await addNews(p.manager_id, [`Thanks for your purchase: ${fmt$(p.amt)} has been added to your bank.`]);
    return;
  }
  if (p.product === 'bundle') {
    // every set of clubs and the caddy up to level 2 (never down), plus the cash; anything that can't be fitted is paid in game cash at shop prices
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,retired,eq').eq('id', p.golfer_id).maybeSingle();
    const mine = g && g.manager_id === p.manager_id && !g.retired, eq = { ...((mine && g.eq) || {}) };
    let credit = 0;
    for (const k of ['s', 'm', 'l', 'x']) {
      const lvl = eq[k] || 0;
      if (!mine) credit += EQC[0] + EQC[1]; else if (lvl < 2) eq[k] = 2;
    }
    if (mine) await sb.from('golfers').update({ eq }).eq('id', g.id);
    const total = (p.amt || 0) + credit;
    await cash(p.manager_id, total, 'purchase', `Store: full bag pack${mine ? ` for ${g.name}` : ''}${credit ? ` (includes ${fmt$(credit)} credit)` : ''}`, true, mine ? g.id : null);
    await addNews(p.manager_id, [mine ? `Thanks for your purchase: ${g.name} has new clubs and a new caddy, and ${fmt$(p.amt || 0)} is in your bank.` : `Thanks for your purchase. That golfer is no longer on your roster, so ${fmt$(total)} has been added to your bank instead.`]);
    return;
  }
  if (p.product === 'clubs') {
    const { data: g } = await sb.from('golfers').select('id,name,manager_id,retired,eq').eq('id', p.golfer_id).maybeSingle();
    const u = p.area, lvl = g?.eq?.[u] || 0;
    if (g && g.manager_id === p.manager_id && !g.retired && lvl === 0) {
      await sb.from('golfers').update({ eq: { ...(g.eq || {}), [u]: 2 } }).eq('id', g.id);
      await cash(p.manager_id, 0, 'purchase', `Store: club pack for ${g.name}`, true, g.id, u);
      await addNews(p.manager_id, [`Thanks for your purchase: ${g.name}'s new clubs are in his bag.`]);
    } else {
      // he moved on or already upgraded them in the meantime: the in-game price of the two upgrades instead
      const v = EQC[0] + EQC[1];
      await cash(p.manager_id, v, 'purchase', `Store: club pack credit (${fmt$(v)})`);
      await addNews(p.manager_id, [`Thanks for your purchase. Those clubs couldn't be fitted any more, so ${fmt$(v)} has been added to your bank instead.`]);
    }
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('no', { status: 405 });
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  const body = await req.text();
  if (!secret || !(await signedOk(body, req.headers.get('stripe-signature'), secret))) return new Response('bad signature', { status: 400 });
  let ev: any; try { ev = JSON.parse(body); } catch (_) { return new Response('bad body', { status: 400 }); }
  const o = ev?.data?.object;
  try {
    if ((ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') && o?.payment_status === 'paid') await fulfil(String(o.id));
    if (ev.type === 'checkout.session.expired') await sb.from('purchases').update({ status: 'expired' }).eq('id', String(o.id)).eq('status', 'open');
  } catch (e) { console.error('stripe', e); return new Response('retry', { status: 500 }); }
  return new Response('ok');
});
