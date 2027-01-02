// Apparel bought with game cash. A manager owns an item once and can dress any of their golfers in it.
import { COUNTRIES } from './countries.js';
import { COLLEGES } from './engine.js';
// Mirrored in src/online.src.js (APPAREL); keep the two lists the same.
export const APPAREL: Record<string, { slot: 'tr' | 'sh' | 'pa' | 'cp'; name: string; c: string; price: number }> = {
  // shot tracers
  'tr:gold': { slot: 'tr', name: 'Gold tracer', c: '#f2c230', price: 1_000_000 },
  'tr:red': { slot: 'tr', name: 'Red tracer', c: '#ff3b30', price: 500_000 },
  'tr:neon': { slot: 'tr', name: 'Neon green tracer', c: '#39ff14', price: 500_000 },
  'tr:ice': { slot: 'tr', name: 'Ice blue tracer', c: '#7fe7ff', price: 500_000 },
  'tr:pink': { slot: 'tr', name: 'Hot pink tracer', c: '#ff5fd2', price: 500_000 },
  'tr:purple': { slot: 'tr', name: 'Purple tracer', c: '#a259ff', price: 500_000 },
  'tr:rainbow': { slot: 'tr', name: 'Rainbow tracer', c: 'rainbow', price: 10_000_000 },
  // shirts
  'sh:sunday': { slot: 'sh', name: 'Sunday Red shirt', c: '#b5121b', price: 2_000_000 },
  'sh:green': { slot: 'sh', name: 'Champion\u2019s Green shirt', c: '#0b5e3a', price: 5_000_000 },
  'sh:gold': { slot: 'sh', name: 'Gold shirt', c: '#c9a227', price: 3_000_000 },
  'sh:black': { slot: 'sh', name: 'Midnight shirt', c: '#15181c', price: 1_000_000 },
  'sh:white': { slot: 'sh', name: 'Tour White shirt', c: '#f4f4f2', price: 1_000_000 },
  'sh:navy': { slot: 'sh', name: 'Navy shirt', c: '#1c2a4a', price: 1_000_000 },
  'sh:pink': { slot: 'sh', name: 'Pink shirt', c: '#f19cbb', price: 1_000_000 },
  'sh:lilac': { slot: 'sh', name: 'Lilac shirt', c: '#b8a2e3', price: 1_000_000 },
  // trousers
  'pa:white': { slot: 'pa', name: 'White trousers', c: '#eeeeea', price: 500_000 },
  'pa:black': { slot: 'pa', name: 'Black trousers', c: '#15171a', price: 500_000 },
  'pa:navy': { slot: 'pa', name: 'Navy trousers', c: '#1f2a44', price: 500_000 },
  'pa:khaki': { slot: 'pa', name: 'Khaki trousers', c: '#c9b68e', price: 500_000 },
  'pa:red': { slot: 'pa', name: 'Loud red trousers', c: '#a3171b', price: 1_500_000 },
  'pa:check': { slot: 'pa', name: 'Kelly green trousers', c: '#2f8a3a', price: 1_500_000 },
  // caps
  'cp:white': { slot: 'cp', name: 'White cap', c: '#f6f6f4', price: 250_000 },
  'cp:black': { slot: 'cp', name: 'Black cap', c: '#16181b', price: 250_000 },
  'cp:navy': { slot: 'cp', name: 'Navy cap', c: '#1f2a44', price: 250_000 },
  'cp:red': { slot: 'cp', name: 'Red cap', c: '#c0262d', price: 250_000 },
  'cp:gold': { slot: 'cp', name: 'Gold cap', c: '#d4a52a', price: 1_000_000 },
};
export const SLOTS = ['tr', 'sh', 'pa', 'cp'] as const;
// flag shirts: one per country, sh:fl-US and so on
for (const [k, n] of Object.entries(COUNTRIES as Record<string, string>)) APPAREL['sh:fl-' + k] = { slot: 'sh', name: n + ' flag shirt', c: '', price: 1_000_000 };
// school shirts: one per school, sh:sc-Duke and so on (the page draws them from SCHD)
for (const n of COLLEGES as string[]) APPAREL['sh:sc-' + n] = { slot: 'sh', name: n + ' school shirt', c: '', price: 1_000_000 };
