// Computer rosters buy caddies as well as clubs: levels only go up by one, never past 3, managers' golfers are left alone.
import { DB } from './fake.ts'; import * as C from './src/clock/index.ts'; import { settings } from './src/_shared/common.ts';
const s = await settings(), done: string[] = []; let bad = 0; await C.ensureWorld(s, done); DB.managers = [{ id: 'A', name: 'A', cash: 1e8, news: [] }]; DB.golfers.slice(0, 5).forEach((g) => { g.manager_id = 'A'; });
const show = (n: number) => console.log('night', n, ['p1', 'c1', 'p2', 'p3', 'col0', 'jr'].map((t) => { const L = DB.golfers.filter((g) => g.tour === t && !g.manager_id && !g.retired), a = (u: string) => (L.reduce((q, g) => q + (g.eq?.[u] || 0), 0) / (L.length || 1)).toFixed(2); return `${t} clubs ${a('l')} caddy ${a('x')}`; }).join(' | '));
for (let n = 0; n <= 10; n++) { if ([0, 1, 3, 5, 10].includes(n)) show(n); const old = new Map(DB.golfers.map((g) => [g.id, { ...(g.eq || {}) }])); await C.rivalGear(done);
  for (const g of DB.golfers) { const o: any = old.get(g.id); let up = 0; for (const u of 'smlx') { const d = (g.eq?.[u] || 0) - (o[u] || 0); up += d; if (d < 0 || d > 1 || (g.eq?.[u] || 0) > 3) bad++; } if (up > 1 || (up && g.manager_id)) bad++; } }
console.log('gear:', done.at(-1), 'problems', bad);
