// Solid trees: nothing flies through a trunk, every hit ends up somewhere legal, and golfers don't keep hitting the same wood. Prints how often it all happens.
import * as E from './src/_shared/engine.js'; import { land } from './src/_shared/land.js';
E.setShaped(true); E.setTrees(true); E.setLand(land(E.COURSES)); let bad = 0; const warn = (c: any, m: string) => { if (!c && bad++ < 10) console.log('!! ' + m); };
const P = E.pool('p1', 'T').slice(0, 50), S = { rounds: 0, woods: 0, green: 0, hits: 0, again: 0, thrice: 0, low: 0, high: 0 };
for (const ci of [0, 1, 2, 7, 8, 9]) { const ev: any = { ci, course: E.COURSES[ci], round: 0, last: 0, noCut: true, players: P.map((g: any) => ({ g, evPar: 0, rounds: [], cut: false, weekForm: 0, slot0: 1 })) }; E.beginRound(ev); S.rounds += P.length;
  for (let h = 0; h < 18; h++) { ev.hole = h; const H = ev.course.holes[h], T = E.woodsOf(H).filter((t: any) => t[4] !== 4 && t[4] !== 10);
    for (const res of E.simHole(ev).values()) { let run = 0; for (const s of res.shots) { if (s.k !== 'full' && s.k !== 'chip') continue; const l = E.lieAt(H, s.from), e = E.lieAt(H, s.to);
      if (l === 'trees' && s.k === 'full') { S.woods++; if (e === 'green') S.green++; } if (s.ap) s.ap < 5 ? S.low++ : S.high++;
      if (s.tr) { S.hits++; run++; if (run > 1) S.again++; if (run > 2) S.thrice++; warn(s.tr.f > 0 && s.tr.f <= 1 && s.tr.z >= 0 && s.to.every(Number.isFinite) && !s.rl && /\w/.test(s.text), 'hit ' + JSON.stringify(s)); } else run = 0;
      if (e !== 'water' && e !== 'ob') warn(!T.some((t: any) => Math.hypot(t[0] / .9144 - s.to[0], -t[1] / .9144 - s.to[1]) < t[3] * .019 / .9144), 'ball in a trunk ' + JSON.stringify(s));
      if (s.rl) warn(s.rl.length > 3 && E.dist(s.rl.at(-1), s.to) < .3, 'roll end'); } } } }
warn(S.again < S.hits * .2 && S.thrice < S.hits * .05, 'keeps hitting trees'); console.log('a round', Object.entries(S).slice(1).map(([k, v]) => `${k} ${(v / S.rounds).toFixed(2)}`).join(', '), '| problems', bad);
