import { trainWhat, maxedOut, trainOnce, E } from './src/_shared/common.ts';
const ce=Object.fromEntries(E.KEYS.map((k:string)=>[k,80])),g=(o:any)=>({name:'X',manager_id:'a',fatigue:0,sk:{...Object.fromEntries(E.KEYS.map((k:string)=>[k,70])),...o}});
const irons=Object.fromEntries(E.SUB.m.map((k:string)=>[k,79.7])),low=Object.fromEntries(E.SUB.s.map((k:string)=>[k,60]));
console.log(trainWhat(g({}),ce,'pow'),trainWhat(g({pow:79.6}),ce,'pow'),trainWhat(g({...irons,...low}),ce,'m'),trainWhat(g({...irons,...low}),ce,'auto'),trainWhat(g(Object.fromEntries(E.KEYS.map((k:string)=>[k,80]))),ce,'auto'),maxedOut(g({}),ce,'rest'),maxedOut(g(irons),ce,'m'));
{const lowc={...ce};for(const k of E.SUB.s)lowc[k]=60.2;console.log('weakest is maxed ->',trainWhat(g(low),lowc,'auto'));}
const x=g({pow:78,lacc:79.45});for(let i=0;i<8;i++)console.log(trainOnce(x,ce,'pow',1.2,{gain_mult:1}));console.log(trainOnce(x,ce,'l',1,{gain_mult:1}));
// a maxed drill is refused and costs nothing; unused sessions at midnight go somewhere useful
import { DB } from './fake.ts'; import { A } from './src/game/index.ts'; import * as C from './src/clock/index.ts'; import { settings } from './src/_shared/common.ts';
const s: any = { ...(await settings()), sessions_per_day: 3 }; DB.managers = [{ id: 'a', name: 'a', cash: 0, news: [] }];
DB.golfers = [{ ...g({ pow: 79.7 }), id: 'g1', manager_id: 'a', tour: 'p1', yr: 12, retired: false, drilled: '2026-01-01', sessions: 3, orders: { focus: 'pow', report: true }, trained: {}, stats: {}, carry: 0 }]; DB.golfer_secrets = [{ golfer_id: 'g1', ce }];
let e = ''; try { await A.train({ uid: 'a', b: { id: 'g1', what: 'pow' }, s }); } catch (x) { e = (x as Error).message; } console.log('refused:', e, '| sessions', DB.golfers[0].sessions);
console.log((await A.train({ uid: 'a', b: { id: 'g1', what: 'chip' }, s })).msg, '| sessions', DB.golfers[0].sessions); await C.dailyRefresh(s, []); console.log(DB.managers[0].news.map((n: any) => n.t), DB.golfers[0].sessions);
