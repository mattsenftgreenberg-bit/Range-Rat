// GENERATED from js/core.js by tools/sync-engine.sh. Edit js/core.js, then re-run the script.
/* ===== CORE: skills, golfers, courses, shot simulation, tournaments, tours. No DOM in here. ===== */
const R=Math.random;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gaussR(r){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185*r())}
const gauss=()=>gaussR(R);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const pick=a=>a[Math.floor(R()*a.length)];
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sum=a=>a.reduce((x,y)=>x+y,0);

const HOLES=18,ROUNDS=4,FIELD=120,CUT=60,ZONE=Math.round(FIELD*.2);
/* FedEx Cup regular-event points: 500 to the winner. Ties split the points for the places they cover. */
const PTS=[500,300,190,135,110,100,90,85,80,75,70,65,60,57,55,53,51,49,47,45,43,41,39,37,35.5,34,32.5,31,29.5,28,26.5,25,23.5,22,21,20,19,18,17,16];
while(PTS.length<100)PTS.push(Math.max(3,PTS[PTS.length-1]-.5));
/* Prize money: the standard top-heavy tour split, 18% to the winner. */
const PAYF=(()=>{const a=[18,10.9,6.9,4.9,4.1,3.625,3.375,3.125,2.925,2.725];let v=2.5;while(a.length<CUT){a.push(v);v*=.955;}const s=sum(a);return a.map(x=>x/s);})();
const SLOTS=[{k:'Morning',t:'7:40 AM',w:.7,note:'Calmest wind'},{k:'Midday',t:'11:10 AM',w:1,note:'Typical wind'},{k:'Afternoon',t:'2:30 PM',w:1.35,note:'Windiest'}];

/* ---- skills: four umbrellas, sixteen sub-skills ---- */
const UMB={s:'Short game',m:'Irons',l:'Long game',x:'Miscellaneous'};
const UMBD={s:'Inside wedge range and on the green',m:'Approach shots',l:'Driver and woods',x:'Head, heart and feel'};
const SUB={s:['wedge','pitch','chip','bunker','sputt','lputt'],m:['iacc','idist','iwind'],l:['pow','lacc'],x:['mental','momentum','wind','attitude','clutch','iq']};
const SUBW={wedge:.15,pitch:.15,chip:.15,bunker:.1,sputt:.25,lputt:.2,iacc:.4,idist:.4,iwind:.2,pow:.5,lacc:.5,mental:1/6,momentum:1/6,wind:1/6,attitude:1/6,clutch:1/6,iq:1/6};
const SUBN={wedge:'Full wedges',pitch:'Pitches',chip:'Chips',bunker:'Bunker shots',sputt:'Short putts',lputt:'Lag putts',iacc:'Accuracy',idist:'Distance control',iwind:'Wind performance',pow:'Power',lacc:'Accuracy',mental:'Mental game',momentum:'Momentum',wind:'Wind performance',attitude:'Attitude',clutch:'Clutchness',iq:'Intelligence'};
const SUBD={wedge:'Full swings inside about 125 yards',pitch:'20 to 45 yards from the pin',chip:'Around the green',bunker:'Greenside sand',sputt:'Holing out inside ten feet',lputt:'Getting long putts close',iacc:'Starting irons on line',idist:'Pin-high or not',iwind:'Irons when it blows',pow:'Distance off the tee',lacc:'Fairways hit',mental:'How little a bad hole rattles him',momentum:'How far a good run carries him',wind:'Driver, wedges and touch in wind',attitude:'Bounce-back and work on the range',clutch:'Late on Sunday, and on the cut line',iq:'When to attack a pin and when to play safe'};
const KEYS=[].concat(SUB.s,SUB.m,SUB.l,SUB.x);
const um=(sk,u)=>SUB[u].reduce((a,k)=>a+sk[k]*SUBW[k],0);
const ovr=sk=>um(sk,'s')*.35+um(sk,'m')*.3+um(sk,'l')*.25+um(sk,'x')*.1;

/* ---- tours ---- */
const TOURS={
 col:{name:'College Circuit',mu:61,purse:60000,fee:0},
 p3:{name:'Mini Tour',mu:66,purse:150000,fee:1200},
 p2:{name:'Challenger Tour',mu:71,purse:700000,fee:2500},
 p1:{name:'Premier Tour',mu:76,purse:4000000,fee:0},
 c2:{name:'Senior Qualifying Tour',mu:65,purse:300000,fee:1500},
 c1:{name:'Champions Tour',mu:70,purse:1500000,fee:0}};
['Atlantic','Southern','Western'].forEach((n,i)=>TOURS['col'+i]=Object.assign({},TOURS.col,{name:n+' College Circuit'}));
const isCol=t=>!!t&&t.slice(0,3)==='col',TORDER=['col0','col1','col2','p3','p2','p1','c2','c1'];
const UP={p3:'p2',p2:'p1',c2:'c1'},DOWN={p1:'p2',p2:'p3',c1:'c2'};
const CLASS=['Freshman','Sophomore','Junior','Senior'];
const WEEKS=8,FIT=['m','l','s','x','m'];
const EVN=[['Cypress Slough Classic','Blackwater Championship','Slough Summer Open'],['Longleaf Open','Ridge Runner Classic','Longleaf Championship'],['Kettle Hollow Invitational','Sandpit Shootout','The Hollow Cup'],['Crown Point Major','Crown Point Major','Crown Point Major'],['Par 3 Challenge','Par 3 Challenge','Par 3 Challenge']];
const CALS={};
/* Each tour's season: eight events with different purses, entry fees, points and courses. Fixed per tour and season. */
function calendar(tour,season){
  const key=tour+'-'+season;if(CALS[key])return CALS[key];
  const r=mulberry32(hash('cal-'+key)),T=TOURS[tour],m=[1,.6,1,1.6,.6,1,1],used=[0,0,0],off=Math.floor(r()*3);
  for(let i=m.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[m[i],m[j]]=[m[j],m[i]];}m.push(2.2);
  return CALS[key]=m.map((mult,i)=>{const ci=(i+off+(r()<.3?1:0))%3,last=i===WEEKS-1;
    return{name:last?T.name+' Finale':EVN[ci][used[ci]++%3],ci,type:last?'Finale':mult>=1.6?'Signature':mult<1?'Small':'Standard',purse:Math.round(T.purse*mult/1000)*1000,fee:Math.round(T.fee*Math.pow(mult,1.3)/50)*50,pm:last?1.5:mult>=1.6?1.25:mult<1?.6:1};});
}
const NAMES={
US:['Cole Tucker Brady Wyatt Mason Reid Grant Hank Beau Chase Dalton Trey','Hale Mercer Dawkins Pruitt Calloway Sutter Boone Whitfield Tanner Briggs Thibodeaux Kessler'],
CA:['Liam Gus Owen Nolan Brett Carter','Halloran Tremblay MacKay Fortin Dumont Leduc'],
MX:['Diego Emilio Raul Javier Hector Ramon','Fonseca Ibarra Salazar Cordero Montoya Beltran'],
ENG:['Oliver Monty Alfie George Harry Miles','Pemberton Graves Ashdown Whitlock Fenwick Holloway'],
SCO:['Callum Wes Ewan Fraser Angus Blair','Abernathy Drummond Kinloch Sinclair Buchanan Lennox'],
IE:['Declan Finn Cormac Padraig Shane Niall','Rourke Gallagher Brennan Tierney Mulcahy Devlin'],
FR:['Fabien Luc Mathieu Remy Julien Bastien','Leclair Moreau Garnier Delmas Rousseau Chabert'],
ES:['Pablo Alvaro Ignacio Sergio Marcos Adrian','Ibanez Medina Carrasco Zubiri Olmedo Requena'],
IT:['Bing Marco Luca Matteo Enzo Dario','Castellano Bellini Ferraro Rinaldi Vitale Marchetti'],
DE:['Hugo Lukas Jonas Felix Moritz Tobias','Brandt Keller Vogel Reinhardt Lindner Hartmann'],
SE:['Viktor Emil Axel Oskar Nils Anton','Lindqvist Lindahl Sandberg Nystrom Ekstrom Hedlund'],
NO:['Lars Magnus Henrik Sindre Eirik Tor','Halvorsen Bakken Solberg Dahl Lunde Myhre'],
DK:['Mads Rasmus Soren Jeppe Mikkel Anders','Hvid Thorup Norgaard Lauritsen Skov Bruun'],
NL:['Pieter Daan Sem Joost Ruben Bram','Vos Dekker Brouwer Hendriks Postma Kuiper'],
ZA:['Thabo Odell Ruan Dewald Sipho Jaco','Nkosi Voss Botha Dlamini Venter Mokoena'],
AU:['Jack Dax Lachlan Cooper Mitch Jarrah','Tanner Renner Hollis Maddock Carew Whelan'],
NZ:['Tane Kieran Josh Wiremu Ben Hamish','Parata Ngata Tuhoe Rangi Fairlie Mackie'],
JP:['Kenji Yuto Haruki Daichi Ren Sota','Morimoto Arai Kuroda Hayashi Nomura Ogawa'],
KR:['Seo-jun Jae-won Min-ho Tae-yang Ji-hoon Dong-hyun','Bae Shin Kwon Yoon Jang Seo'],
CN:['Wei Hao Jun Lei Bo Cheng','Zhang Liu Xu Gao Tang Luo'],
TH:['Somchai Kiet Anan Preecha Narong Chai','Prasert Wongsa Charoen Suwan Thongdee Rattana'],
IN:['Arjun Rohan Kabir Vikram Aditya Nikhil','Mehta Bhatia Sandhu Rao Chopra Gill'],
CO:['Mateo Camilo Santiago Andres Felipe Julian','Quintero Restrepo Cardona Ospina Zapata Arango'],
AR:['Nico Tomas Franco Lautaro Joaquin Bruno','Santoro Paredes Ledesma Quiroga Sosa Villalba']};
for(const c in NAMES)NAMES[c]=NAMES[c].map(s=>s.split(' '));
const CN=Object.keys(NAMES);
function makeSkills(r,mu){const sk={};for(const u of'smlx'){const base=mu+gaussR(r)*(u==='x'?6:4);for(const k of SUB[u])sk[k]=Math.round(clamp(base+gaussR(r)*4,20,97));}return sk;}
/* three college circuits; a golfer's college decides which one he plays on */
const CONFS=[['Duke','North Carolina','NC State','Wake Forest','Clemson','Virginia','Georgia Tech','Notre Dame','Ohio State','Michigan','Illinois','Purdue','Northwestern','Kentucky','South Carolina','Vanderbilt'],
 ['Florida','Florida State','Georgia','Alabama','Auburn','Tennessee','LSU','Ole Miss','Arkansas','UCF','South Florida','Miami','Florida Tech','North Florida','Texas A&M','Baylor'],
 ['Oklahoma State','Texas','Stanford','Arizona State','Texas Tech','Oklahoma','Pepperdine','UCLA','USC','Oregon','Arizona','BYU','TCU','SMU','Washington','California']];
const COLLEGES=[].concat(...CONFS),confOf=c=>Math.max(0,CONFS.findIndex(x=>x.includes(c)));
const POOLS={};
/* The other 119 golfers on a tour. Built from a fixed seed, so the same rivals come back every time. College rosters turn over each year. */
function pool(tour,season){
  const col=isCol(tour),key=col?tour+season:tour;if(POOLS[key])return POOLS[key];
  const r=mulberry32(hash('range-rat-'+key)),used={},out=[];
  for(let i=0;i<FIELD-1;i++){
    const c=r()<.34?'US':CN[Math.floor(r()*CN.length)],N=NAMES[c];let name='';
    for(let t=0;t<30;t++){name=N[0][Math.floor(r()*N[0].length)]+' '+N[1][Math.floor(r()*N[1].length)];if(!used[name])break;}
    if(used[name])name+=' II';used[name]=1;
    const yr=col?1+Math.floor(r()*4):0,mu=col?56+(yr-1)*3.5:TOURS[tour].mu;
    out.push({id:i,name,country:c,yr,college:col?(CONFS[+tour[3]]||COLLEGES)[hash(name+i)%16]:null,sk:makeSkills(r,mu),peak:Math.floor(r()*3),agg:clamp(gaussR(r)*.6,-1,1),fatigue:0});
  }
  return POOLS[key]=out;
}

/* ---- courses ---- */
function buildHole(rng,sp,c){
  const par=sp.par,len=sp.len,dog=sp.dog||0,rad=d=>d*Math.PI/180,pts=[[0,0]];
  if(par===3){const a=rad(dog*10);pts.push([Math.sin(a)*len,Math.cos(a)*len]);}
  else if(par===4){const l1=len*.58,l2=len-l1,a=rad(dog*38);pts.push([0,l1]);pts.push([Math.sin(a)*l2,l1+Math.cos(a)*l2]);}
  else{const l1=len*.46,l2=len*.3,l3=len-l1-l2,a1=rad(dog*24),a2=a1+rad((sp.dog2===undefined?dog:sp.dog2)*22);pts.push([0,l1]);const p2=[Math.sin(a1)*l2,l1+Math.cos(a1)*l2];pts.push(p2);pts.push([p2[0]+Math.sin(a2)*l3,p2[1]+Math.cos(a2)*l3]);}
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+dist(pts[i-1],pts[i]));
  const h={par,len,pts,cum,gr:c.gr,fw:par===3?9:c.fw,tree:c.tree,sand:[],water:[],trees:[]};
  h.green=pts[pts.length-1];
  const pa=rng()*6.283,prad=(.2+rng()*.4)*h.gr;h.pin=[h.green[0]+Math.cos(pa)*prad,h.green[1]+Math.sin(pa)*prad];
  h.fs0=par===3?len-48:Math.min(170,len*.42);h.fs1=len-h.gr-9;
  const off=(s,o)=>{const q=pointAt(h,s);return{p:[q.p[0]+q.d[1]*o,q.p[1]-q.d[0]*o],d:q.d}};
  const addW=(s,o,rx,ry)=>{const q=off(s,o);h.water.push({x:q.p[0],y:q.p[1],rx,ry,d:q.d,rot:Math.atan2(q.d[0],q.d[1])})};
  for(const w of [].concat(sp.water||[])){
    if(w==='front')addW(len-h.gr-24,0,36,10);
    else if(w==='carry'){const a=32,b=len-h.gr-8;addW((a+b)/2,0,48,(b-a)/2);}
    else if(w==='left'||w==='right')addW(len-62,(w==='left'?-1:1)*Math.max(h.gr+22,h.fw+24),19,95);
    else if(w==='pond')addW(250,(rng()<.5?-1:1)*(h.fw+17),15,32);
  }
  const gs=sp.gs||0,a0=rng()*6.283;
  for(let i=0;i<gs;i++){const br=5+rng()*3,a=a0+i*6.283/gs+(rng()-.5)*.6,dd=h.gr+br+1;h.sand.push({x:h.green[0]+Math.cos(a)*dd,y:h.green[1]+Math.sin(a)*dd,r:br});}
  for(let i=0;i<(sp.fs||0);i++){const br=6+rng()*3;let s=(par===5&&i%2)?len-115-rng()*40:232+rng()*55;if(s>len-65)s=len-70-rng()*15;const q=off(s,(rng()<.5?-1:1)*(h.fw+br-2));h.sand.push({x:q.p[0],y:q.p[1],r:br});}
  h.sand=h.sand.filter(b=>!h.water.some(w=>inEll(w,[b.x,b.y])));
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  const pad=h.tree+22;h.box=[x0-pad,y0-pad*.6,x1+pad,y1+pad];
  for(let i=0;i<260;i++){const p=[h.box[0]+rng()*(h.box[2]-h.box[0]),h.box[1]+rng()*(h.box[3]-h.box[1])];if(project(h,p).d>h.tree+4&&!h.water.some(w=>inEll(w,p)))h.trees.push([p[0],p[1],3+rng()*3]);}
  return h;
}
function pointAt(h,s){const P=h.pts,C=h.cum;let i=0;if(s>=C[C.length-1])i=P.length-2;else if(s>0)while(C[i+1]<s)i++;
  const a=P[i],b=P[i+1],L=C[i+1]-C[i],d=[(b[0]-a[0])/L,(b[1]-a[1])/L],t=s-C[i];return{p:[a[0]+d[0]*t,a[1]+d[1]*t],d};}
function project(h,p){let bd=1e9,bs=0;const P=h.pts,C=h.cum;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=C[i+1]-C[i];
  const t=clamp(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(L*L),0,1),d=dist(p,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);if(d<bd){bd=d;bs=C[i]+t*L;}}return{d:bd,s:bs};}
function inEll(w,p){const rx=p[0]-w.x,ry=p[1]-w.y,al=rx*w.d[0]+ry*w.d[1],la=rx*w.d[1]-ry*w.d[0];return (la*la)/(w.rx*w.rx)+(al*al)/(w.ry*w.ry)<=1;}
function lieAt(h,p){
  for(const w of h.water)if(inEll(w,p))return'water';
  const dg=dist(p,h.green);if(dg<=h.gr)return'green';
  for(const b of h.sand)if(Math.hypot(p[0]-b.x,p[1]-b.y)<=b.r)return'sand';
  if(dg<=h.gr+3)return'fringe';
  const pr=project(h,p);
  if(pr.s<10&&pr.d<6)return'tee';
  if(pr.s>=h.fs0&&pr.s<=h.fs1&&pr.d<=h.fw)return'fairway';
  if(pr.d>h.tree&&dg>h.tree)return'trees';
  return'rough';
}
const COURSE_SPECS=[
 {name:'Cypress Slough',seed:4107,tree:40,fw:17,gr:12,blurb:'Water in play on every hole. Punishes the bold.',rewards:'Irons and nerve',
  holes:[{par:4,len:385,dog:.4,water:'right',fs:1,gs:1},{par:3,len:165,water:'carry',gs:1},{par:5,len:525,dog:-.6,water:'left',gs:2,fs:1},{par:4,len:410,water:'pond',fs:1,gs:2},{par:4,len:345,dog:.8,water:'front',gs:1},{par:3,len:190,water:'left',gs:2},{par:4,len:430,dog:-.5,water:'right',gs:1,fs:1},{par:5,len:545,dog:.5,dog2:-.8,water:'front',gs:2,fs:1},{par:4,len:400,dog:-.3,water:'left',gs:2,fs:1},
   {par:4,len:420,dog:.3,water:'left',fs:1,gs:2},{par:5,len:560,dog:-.5,dog2:.6,water:'right',gs:2,fs:1},{par:3,len:150,water:'carry',gs:2},{par:4,len:365,dog:-.7,water:'front',gs:1,fs:1},{par:4,len:445,dog:.2,water:'pond',fs:1,gs:1},{par:3,len:205,water:'right',gs:1},{par:4,len:395,dog:.6,water:'right',gs:2,fs:1},{par:5,len:515,dog:-.4,water:'front',gs:2,fs:1},{par:4,len:455,dog:-.5,water:'left',gs:2,fs:1}]},
 {name:'Longleaf Ridge',seed:9231,tree:50,fw:21,gr:14,blurb:'Long and wide open. Room to swing, and a long way home.',rewards:'Long game',
  holes:[{par:4,len:445,dog:.2,fs:1,gs:1},{par:5,len:585,dog:-.4,fs:2,gs:1},{par:3,len:215,gs:1},{par:4,len:470,dog:.5,fs:1,gs:1},{par:4,len:425,dog:-.3,fs:1,gs:2},{par:5,len:610,dog:.4,dog2:.4,fs:2,gs:2},{par:3,len:235,gs:2},{par:4,len:460,fs:2,gs:1},{par:4,len:480,dog:-.6,fs:1,gs:1,water:'pond'},
   {par:4,len:455,dog:-.3,fs:1,gs:1},{par:3,len:225,gs:2},{par:5,len:595,dog:.5,fs:2,gs:1},{par:4,len:485,dog:.3,fs:1,gs:2},{par:4,len:430,dog:-.5,fs:2,gs:1},{par:5,len:620,dog:-.4,dog2:-.3,fs:2,gs:2},{par:3,len:245,gs:1},{par:4,len:475,fs:1,gs:2},{par:4,len:495,dog:.6,fs:2,gs:2,water:'pond'}]},
 {name:'Kettle Hollow',seed:5512,tree:25,fw:12,gr:8,blurb:'Short, tight and ringed with sand. Tiny greens.',rewards:'Short game',
  holes:[{par:4,len:335,dog:.7,gs:3,fs:1},{par:4,len:360,dog:-.5,gs:3,fs:1},{par:3,len:135,gs:4},{par:4,len:455,dog:.6,gs:3,fs:2},{par:4,len:310,dog:-.9,gs:3,fs:1},{par:3,len:155,gs:3},{par:4,len:375,dog:.4,gs:4,fs:1},{par:5,len:495,dog:-.7,gs:3,fs:2},{par:4,len:350,dog:.6,gs:4,fs:1,water:'front'},
   {par:4,len:345,dog:-.6,gs:3,fs:1},{par:3,len:145,gs:4},{par:4,len:385,dog:.5,gs:3,fs:2},{par:5,len:505,dog:.7,dog2:.5,gs:3,fs:2},{par:4,len:320,dog:.9,gs:4,fs:1},{par:3,len:170,gs:3,water:'front'},{par:4,len:365,dog:-.4,gs:3,fs:1},{par:4,len:440,dog:-.6,gs:4,fs:1},{par:4,len:395,dog:.3,gs:4,fs:1,water:'front'}]},
 /* the majors' course (online): used only for each tour's weekly major, never for everyday or quick events */
 {name:'Crown Point',seed:7741,tree:45,fw:15,gr:10,blurb:'The major championship course. Long, firm and guarded by water and sand: every part of the game gets tested.',rewards:'Nerve and an all-round game',
  holes:[{par:4,len:440,dog:.3,fs:1,gs:2},{par:5,len:575,dog:-.5,dog2:.4,water:'right',fs:2,gs:2},{par:3,len:200,water:'carry',gs:2},{par:4,len:465,dog:.6,fs:2,gs:2},{par:4,len:355,dog:-.8,water:'front',gs:3,fs:1},{par:3,len:175,gs:3},{par:4,len:480,dog:.2,water:'left',fs:1,gs:2},{par:5,len:545,dog:.6,dog2:-.5,water:'pond',fs:2,gs:2},{par:4,len:455,dog:-.4,fs:2,gs:2},
   {par:4,len:425,dog:.5,water:'right',fs:1,gs:2},{par:3,len:230,water:'left',gs:2},{par:5,len:600,dog:-.3,dog2:-.4,fs:2,gs:2},{par:4,len:390,dog:.7,gs:3,fs:1},{par:4,len:470,dog:-.2,water:'pond',fs:1,gs:2},{par:3,len:160,water:'carry',gs:3},{par:5,len:530,dog:.4,water:'front',fs:2,gs:2},{par:4,len:345,dog:-.9,water:'front',gs:3,fs:1},{par:4,len:475,dog:.3,water:'left',fs:2,gs:2}]},
 /* the Par 3 Challenge course (online): eighteen par 3s, used only for Thursday's Par 3 Challenge */
 {name:'Gull Rock',seed:3303,tree:30,fw:9,gr:10,blurb:'Eighteen par 3s on the cliffs: water, sand and small greens. Every swing is an iron into the green, and an ace is always on.',rewards:'Irons',
  holes:[{par:3,len:165,water:'carry',gs:2,dog:0},{par:3,len:140,gs:3,dog:.4},{par:3,len:205,water:'left',gs:2,dog:-.4},{par:3,len:125,water:'front',gs:3,dog:.2},{par:3,len:185,gs:2,dog:-.2},{par:3,len:230,water:'right',gs:2,dog:0},{par:3,len:150,water:'carry',gs:3,dog:.4},{par:3,len:115,gs:4,dog:-.4},{par:3,len:195,water:'pond',gs:2,dog:.2},{par:3,len:175,water:'front',gs:2,dog:-.2},{par:3,len:135,water:'left',gs:3,dog:0},{par:3,len:215,gs:2,dog:.4},{par:3,len:160,water:'carry',gs:2,dog:-.4},{par:3,len:120,water:'front',gs:4,dog:.2},{par:3,len:200,water:'right',gs:2,dog:-.2},{par:3,len:145,gs:3,dog:0},{par:3,len:235,water:'carry',gs:2,dog:.4},{par:3,len:170,water:'front',gs:3,dog:-.4}]}
];
const COURSES=COURSE_SPECS.map(c=>{const rng=mulberry32(c.seed);const holes=c.holes.map(sp=>buildHole(rng,sp,c));return{name:c.name,blurb:c.blurb,rewards:c.rewards,holes,par:sum(holes.map(h=>h.par)),yards:sum(holes.map(h=>h.len))}});

/* ---- shots ---- */
const LIE={tee:{c:1,a:1},fairway:{c:.9,a:1},fringe:{c:.9,a:1},green:{c:.9,a:1},rough:{c:.84,a:1.3},sand:{c:.72,a:1.5},trees:{c:.5,a:1.7}};
const NOEQ={s:0,m:0,l:0},c5=v=>clamp(v,5,99);
/* A caddy (eq.x, levels 0-3, online only) lifts the mental game on the course: course management, nerve, composure, bounce-back and riding a hot streak. */
const CADDY=1.5,mentalOf=(g,k)=>Math.min(99,g.sk[k]+((g.eq&&g.eq.x)||0)*CADDY);
const driveDist=g=>205+g.sk.pow*.95;
/* Everything that moves a golfer off his ratings for one hole: form, mood, streaks, time of day, legs, pressure, confidence, equipment. */
function effective(g,st,ctx){
  const sk=g.sk,eq=g.eq||NOEQ;
  const adj=st.form+st.mood*10+(st.run>=2?2+mentalOf(g,'momentum')*.06:st.run<=-2?-(8-mentalOf(g,'mental')*.06):0)+st.timeAdj-(g.fatigue||0)*.07+(ctx.pressure?(mentalOf(g,'clutch')-50)/50*6:0)+(g.conf||0);
  return{s:adj+eq.s*1.5,m:adj+eq.m*1.5,l:adj+eq.l*1.5,mood:st.mood};
}
function swing(g,e,from,target,lie,wind,mc){
  const sk=g.sk,D=driveDist(g),L=Math.max(1,dist(from,target)),lf=LIE[lie].a;
  let type,aS,dS,wS;
  if(L>.78*D){type='l';aS=dS=c5(sk.lacc+e.l);wS=sk.wind;}
  else if(L<.5*D){type='w';aS=dS=c5(sk.wedge+e.s);wS=sk.wind;}
  else{type='m';aS=c5(sk.iacc+e.m);dS=c5(sk.idist+e.m);wS=sk.iwind;}
  const wk=1.6-wS*.012,wf=1+wind.mph/50*wk;
  const aSd=(type==='l'?7.6-.056*aS:6.4-.048*aS)*lf*wf,dSd=(type==='l'?.07-.0004*dS:.075-.0005*dS)*lf;
  const gA=gauss(),gD=gauss();let ang=gA*aSd,df=1+gD*dSd,mis=null;
  if(!mc){const pm=clamp((.065-.0005*aS)*lf+(e.mood<0?-e.mood*.04:0),.005,.25);
    if(R()<pm){if(R()<.5){df*=.5+R()*.3;mis='chunk';}else{ang=(R()<.5?-1:1)*(aSd*2.2+4+R()*5);mis='wild';}}}
  const ux=(target[0]-from[0])/L,uy=(target[1]-from[1])/L,wx=Math.sin(wind.dir)*wind.mph,wy=Math.cos(wind.dir)*wind.mph;
  const tail=wx*ux+wy*uy,cross=wx*uy-wy*ux;let lat=0;
  if(L>60){df*=1+tail*.0014*wk;lat=cross*.0016*L*wk;}
  const a=ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a),vx=ux*c+uy*s,vy=uy*c-ux*s,LL=L*df;
  return{p:[from[0]+vx*LL+uy*lat,from[1]+vy*LL-ux*lat],type,mis,L,q:strikeQ(gA,gD,mis,ang)};
}
/* Where on the clubface the ball was struck, for the shot viewer: [x heel(-1) to toe(+1), y low(-1) to high(+1), quality 0-100, 'f' fat / 'w' wild / ''].
   Made from the same random draws as the shot, so it changes nothing about how the shot plays. */
function strikeQ(z,dz,mis,ang){const r2=v=>Math.round(v*100)/100;
  if(mis==='chunk')return[r2(clamp(z/3,-.4,.4)),-.82,18,'f'];
  if(mis==='wild')return[ang>0?.92:-.92,r2(clamp(dz/3,-.4,.4)),12,'w'];
  return[r2(clamp(z/2.6,-1,1)*.85),r2(clamp(dz/2.6,-1,1)*.85),Math.round(clamp(100-22*Math.hypot(z,dz),20,100)),''];}
function puttExp(ft){return ft<3?1.04:2-1/(1+Math.pow(ft/7,2.2))+ft*.002}
function cost(h,p,risk){
  const lie=lieAt(h,p),d=dist(p,h.pin);
  if(lie==='green')return puttExp(d*3);
  const base=d<30?2.2+d*.009:2.35+d*.0042;
  if(lie==='rough')return base+.2;
  if(lie==='sand')return base+(d<40?.35:.5)*Math.sqrt(risk);
  if(lie==='trees')return base+.8*risk;
  if(lie==='water')return base+1.3*risk;
  return base;
}

/* He picks his own target. Intelligence sets how well he reads the options and whether he adapts to the leaderboard;
   a golfer who doesn't think just follows his natural lean toward attacking or playing safe. */
function chooseTarget(g,e,h,pos,lie,wind,st,ctx){
  const iq=mentalOf(g,'iq'),mc=driveDist(g)*LIE[lie].c,d=dist(pos,h.pin);
  let risk=Math.exp(-(g.agg||0)*.6*(1-iq/100));
  if(st.mood<-.4&&mentalOf(g,'mental')<45)risk*=.6;
  if(ctx.sit==='chase')risk*=1-.4*iq/100;else if(ctx.sit==='protect')risk*=1+.6*iq/100;
  const n=Math.round(4+iq*.1),noise=(1-iq/100)*.3,c=[];
  if(d<=mc*1.03){c.push(h.pin,lerp(h.pin,h.green,.5),h.green);}
  const pr=project(h,pos);
  for(const f of[1,.9,.8,.68,.55]){const s=pr.s+mc*f;if(s<h.len-h.gr-25)c.push(pointAt(h,s).p);}
  if(d>mc){c.push(lerp(pos,h.pin,mc/d),lerp(pos,h.pin,mc*.85/d));}
  if(!c.length)c.push(h.green);
  let best=c[0],bc=1e9;
  for(let t of c){const L=dist(pos,t);if(L>mc)t=lerp(pos,t,mc/L);let s=0;for(let i=0;i<n;i++)s+=cost(h,swing(g,e,pos,t,lie,wind,1).p,risk);s=s/n+gauss()*noise;if(s<bc){bc=s;best=t;}}
  return best;
}
function chip(g,e,from,h,lie){
  const d=dist(from,h.pin),sk=c5((lie==='sand'?g.sk.bunker:d>20?g.sk.pitch:g.sk.chip)+e.s),lf={sand:1.7,rough:1.3,trees:1.6}[lie]||1;
  if(R()<(.045-.0004*sk)*lf+(e.mood<0?-e.mood*.03:0))return{p:lerp(from,h.pin,.35+R()*.25),mis:'chunk'};
  if(R()<(.004+sk*.00025)*(d<25?1:.5)/lf)return{holed:true};
  const gz=gauss(),r=Math.abs(gz)*d*(.2-.0014*sk)*lf+.25,a=R()*6.283;
  return{p:[h.pin[0]+Math.cos(a)*r,h.pin[1]+Math.sin(a)*r],q:[Math.round(clamp(Math.cos(a)*Math.abs(gz)/2.6,-1,1)*70)/100,Math.round(clamp(Math.sin(a)*Math.abs(gz)/2.6,-1,1)*70)/100,Math.round(clamp(100-24*Math.abs(gz),25,100)),'']};
}
function putt(g,e,ft){
  const sp=c5(g.sk.sputt+e.s),lp=c5(g.sk.lputt+e.s),w=clamp((ft-8)/12,0,1),sk=sp*(1-w)+lp*w;
  const d50=3.2+sk*.05,p=ft<=1.6?.995:1/(1+Math.pow(ft/d50,2.2));
  if(R()<p)return 0;
  return Math.max(1,Math.min(Math.abs(gauss())*ft*(.13-.0008*lp)+1,ft*.8+1));
}
function clubName(g,L,lie){
  const f=L/driveDist(g);if(lie==='tee'&&f>.93)return'Driver';if(f>.86)return'3-wood';if(f>.78)return'Hybrid';
  for(const[t,n]of[[.74,'4-iron'],[.7,'5-iron'],[.66,'6-iron'],[.61,'7-iron'],[.56,'8-iron'],[.51,'9-iron'],[.45,'Pitching wedge'],[.38,'Gap wedge']])if(f>t)return n;
  return'Wedge';
}
function fullText(g,h,from,lieFrom,to,lieTo,mis,L){
  const club=clubName(g,L,lieFrom),d0=Math.round(dist(from,h.pin)),carry=Math.round(dist(from,to));
  const pre=lieFrom==='tee'&&h.par>3?`${club} off the tee, ${carry} yards.`:lieFrom==='trees'?`Punches out from the trees.`:`${club} from ${d0} yards.`;
  let post;const ft=Math.round(dist(to,h.pin)*3);
  switch(lieTo){
    case'green':post=ft<=6?`Stuffs it to ${ft} feet.`:ft<=22?`On the green, ${ft} feet away.`:`Finds the green, ${ft} feet out.`;break;
    case'fairway':post=mis==='chunk'?'Catches it heavy but stays in the fairway.':pick(['Finds the fairway.','Splits the fairway.','In the short grass.']);break;
    case'fringe':post='Just on the fringe.';break;
    case'rough':post=mis==='chunk'?'Catches it heavy. Short, in the rough.':pick(['Drifts into the rough.','Settles in the rough.']);break;
    case'sand':post=dist(to,h.green)<h.gr+18?'Finds the greenside bunker.':'Catches the fairway bunker.';break;
    case'trees':post=mis==='wild'?'Sprays it deep into the trees.':'Runs into the trees.';break;
    case'water':post='Splash. That one is wet.';break;
    default:post='Safely in play.';
  }
  return pre+' '+post;
}

// ctx.duo: two golfers sharing one ball ([{g,st},{g,st}], the first tees off), hitting in turn; each shot then says who played it (by)
function playHole(g,st,h,ctx){
  const duo=ctx.duo,fx=duo&&duo.map(x=>effective(x.g,x.st,ctx)),w=ctx.wind,shots=[];let e=duo?fx[0]:effective(g,st,ctx),turn=0;
  const next=()=>{if(duo){const x=turn++%2;g=duo[x].g;st=duo[x].st;e=fx[x];}};
  if(duo)shots.push=o=>Array.prototype.push.call(shots,{...o,by:g.id});
  let pos=[0,0],lie='tee',n=0,putts=0,wet=0,holeOut=false;
  for(let guard=0;guard<40;guard++){
    if(n>=10){shots.push({k:'pick',from:pos,to:pos,text:'Picks up. Mark it a 10.'});break;}
    const d=dist(pos,h.pin);
    if(lie==='green'){
      next();const ft=Math.max(1,d*3),left=putt(g,e,ft);n++;putts++;
      if(!left){shots.push({k:'putt',from:pos,to:h.pin,holed:true,text:ft<=2.5?'Taps in.':`Holes it from ${Math.round(ft)} feet.`});if(ft>=20)holeOut=true;break;}
      const a=R()*6.283,np=[h.pin[0]+Math.cos(a)*left/3,h.pin[1]+Math.sin(a)*left/3];
      shots.push({k:'putt',from:pos,to:np,text:`Putt from ${Math.round(ft)} feet stays out. ${Math.round(left)<=1?'A foot':Math.round(left)+' feet'} left.`});pos=np;continue;
    }
    let land,text,kind,sq;
    if(d<=45&&lie!=='tee'){
      next();const c=chip(g,e,pos,h,lie);n++;kind='chip';
      if(c.holed){shots.push({k:'chip',from:pos,to:h.pin,holed:true,q:[0,0,99,''],text:lie==='sand'?'Holes the bunker shot!':'Chips in!'});holeOut=true;break;}
      land=c.p;sq=c.mis?[0,-.8,20,'f']:c.q;const nl=lieAt(h,land),ft=Math.round(dist(land,h.pin)*3);
      text=c.mis?'Chunks it. Still short.':nl==='green'?(lie==='sand'?`Splashes out to ${ft} feet.`:d>20?`Pitches to ${ft} feet.`:`Chips to ${ft} feet.`):nl==='water'?'Skulls it into the water.':`Chip runs through into the ${nl==='sand'?'bunker':nl}.`;
    }else{
      next();const t=chooseTarget(g,e,h,pos,lie,w,st,ctx),sw=swing(g,e,pos,t,lie,w);n++;kind='full';land=sw.p;
      if(dist(land,h.pin)<.35){shots.push({k:'full',from:pos,to:h.pin,holed:true,q:sw.q,text:`${clubName(g,sw.L,lie)} from ${Math.round(d)} yards. It's in the hole!`});holeOut=true;break;}
      sq=sw.q;text=fullText(g,h,pos,lie,land,lieAt(h,land),sw.mis,sw.L);
    }
    let nl=lieAt(h,land);
    if(nl==='water'){
      shots.push({k:kind,from:pos,to:land,text,q:sq});n++;wet++;
      let drop=pos;for(let t=1;t>=0;t-=.02){const q=lerp(pos,land,t);if(lieAt(h,q)!=='water'){drop=lerp(pos,land,Math.max(0,t-.02));if(lieAt(h,drop)==='water')drop=q;break;}}
      nl=lieAt(h,drop);shots.push({k:'drop',from:land,to:drop,text:'Takes a penalty drop.'});pos=drop;lie=nl==='water'?'rough':nl;continue;
    }
    shots.push({k:kind,from:pos,to:land,text,q:sq});pos=land;lie=nl;
  }
  return{score:n,shots:duo?shots.slice():shots,putts,wet,holeOut};
}
const timeAdj=(peak,slot)=>[4,-.5,-4.5][Math.abs(peak-slot)];
const formSd=g=>6-mentalOf(g,'mental')*.035;
function initState(g,slot,carry,weekForm){return{mood:clamp((carry||0)+gauss()*.12,-.6,.6),run:0,form:(weekForm||0)+gauss()*formSd(g)*.8,timeAdj:timeAdj(g.peak,slot),scores:[],total:0,toPar:0};}
function afterHole(g,st,h,res){
  const sk=g.sk,d=res.score-h.par,up=.4+mentalOf(g,'momentum')*.012,down=1.7-mentalOf(g,'mental')*.014,rec=.05+mentalOf(g,'attitude')*.004;
  let dm=d<=-2?.5:d===-1?.3:d===0?.04:d===1?-.25:d===2?-.45:-.6;
  dm*=dm>0?up:down;dm-=.1*res.wet*down;if(res.holeOut)dm+=.15*up;
  st.mood=clamp(st.mood*(1-rec)+dm,-1,1);
  if(d<0)st.run=Math.max(st.run,0)+1;else if(d>0)st.run=Math.min(st.run,0)-1;else st.run-=Math.sign(st.run)*.5;
  st.scores.push(res.score);st.total+=res.score;st.toPar+=d;
}
/* ---- tournament: four rounds, cut to the low 60 and ties after 36 holes ---- */
const windOf=(ev,p)=>({mph:ev.wind.mph*SLOTS[p.slot].w,dir:ev.wind.dir});
const evTot=(ev,p)=>p.evPar+(ev.live&&!p.cut?p.st.toPar:0);
function makeEvent(ci,entries){
  const ev={ci,course:COURSES[ci],round:0,hole:0,cutLine:null,players:entries.map(e=>({g:e.g,mine:!!e.mine,me:!!e.me}))};
  ev.players.forEach(p=>{p.weekForm=gauss()*formSd(p.g)*.9;p.evPar=0;p.rounds=[];p.cut=false;p.slot0=p.mine&&p.g.slot!==undefined?p.g.slot:Math.floor(R()*3);});
  beginRound(ev);return ev;
}
function beginRound(ev){
  ev.hole=0;ev.wind={mph:Math.round(3+R()*13),dir:R()*6.283};
  const act=ev.players.filter(p=>!p.cut);
  if(ev.round>=2){const s=act.slice().sort((a,b)=>b.evPar-a.evPar);s.forEach((p,i)=>p.slot=Math.min(2,Math.floor(i*3/s.length)));}
  else act.forEach(p=>p.slot=ev.round===0?p.slot0:2-p.slot0);
  act.forEach(p=>{p.st=initState(p.g,p.slot,p.st?p.st.mood*.3:(p.g.carry||0),p.weekForm);});
  ev.live=true;
}
function simHole(ev){
  const h=ev.course.holes[ev.hole],act=ev.players.filter(p=>!p.cut),tots=act.map(p=>evTot(ev,p)),lead=Math.min(...tots);
  const fin=ev.last??3;let cl=null;if(ev.round===1&&!ev.noCut){const s=tots.slice().sort((a,b)=>a-b);cl=s[Math.min(s.length,CUT)-1];}
  const out=new Map(),late=ev.round===fin&&ev.hole>=9,second=late?tots.slice().sort((a,b)=>a-b)[1]:0;
  act.forEach((p,i)=>{const gap=tots[i]-lead,sit=!late?null:gap>=2&&gap<=6?'chase':gap===0&&second-lead>=2?'protect':null,pressure=(ev.round===fin&&ev.hole>=9&&tots[i]-lead<=3)||(cl!==null&&ev.hole>=11&&Math.abs(tots[i]-cl)<=1);
    const res=playHole(p.g,p.st,h,{wind:windOf(ev,p),pressure,sit});afterHole(p.g,p.st,h,res);out.set(p,res);});
  return out;
}
function endRound(ev){
  const act=ev.players.filter(p=>!p.cut);
  act.forEach(p=>{p.evPar+=p.st.toPar;p.rounds.push(p.st.total);});ev.live=false;
  if(ev.round===1&&!ev.noCut){const s=act.map(p=>p.evPar).sort((a,b)=>a-b);ev.cutLine=s[Math.min(s.length,CUT)-1];act.forEach(p=>{if(p.evPar>ev.cutLine)p.cut=true;});}
}
function playRound(ev){for(;ev.hole<HOLES;ev.hole++)simHole(ev);endRound(ev);}
function finishEvent(ev){
  const act=ev.players.filter(p=>!p.cut),min=Math.min(...act.map(p=>p.evPar)),tied=act.filter(p=>p.evPar===min);ev.playoff=null;
  if(tied.length>1){let t=tied.slice();const h=ev.course.holes[HOLES-1];
    for(let i=0;i<10&&t.length>1;i++){const sc=t.map(p=>playHole(p.g,p.st,h,{wind:windOf(ev,p),pressure:true}).score),m=Math.min(...sc);t=t.filter((p,j)=>sc[j]===m);}
    t[0].won=true;ev.playoff={winner:t[0],losers:tied.filter(p=>p!==t[0])};}
  else tied[0].won=true;
  const PF=ev.payf||PAYF,order=act.slice().sort((a,b)=>(b.won?1:0)-(a.won?1:0)||a.evPar-b.evPar),last=ev.payf?0:PAYF[PAYF.length-1];
  let i=0;while(i<order.length){let j=i;if(!order[i].won)while(j+1<order.length&&order[j+1].evPar===order[i].evPar)j++;
    const k=j-i+1;let s=0,f=0;for(let q=i;q<=j;q++){s+=PTS[q]||3;f+=PF[q]||last;}
    for(let q=i;q<=j;q++){order[q].posN=i+1;order[q].pos=(k>1?'T':'')+(i+1);order[q].pts=Math.round(s/k*10)/10;order[q].payf=f/k;}i=j+1;}
  ev.players.filter(p=>p.cut).forEach(p=>{p.pos='MC';p.posN=999;p.pts=0;p.payf=0;});
  ev.order=order;ev.done=true;return order;
}
/* ---- prospects: sub-skills and hidden ceilings ---- */
function rollProspect(mu){
  const arch=[['All-rounder',32,null],['Bomber',19,'l'],['Iron player',19,'m'],['Short-game artist',19,'s'],['Head case with talent',6,null],['Prodigy',5,null]];
  let r=R()*100,a=arch[0];for(const x of arch){if(r<x[1]){a=x;break;}r-=x[1];}
  const sk={},ce={},grade={},lvl=mu||0;
  for(const u of'smlx'){
    let base=53+R()*8,cu=a[0]==='Prodigy'?86+R()*9:a[0]==='Head case with talent'?(u==='x'?58+R()*10:84+R()*9):72+R()*14;
    if(a[2]===u){base+=7;cu=86+R()*9;}if(a[0]==='Prodigy')base+=3;if(a[0]==='Head case with talent'&&u==='x')base-=8;
    for(const k of SUB[u]){ce[k]=Math.round(clamp(cu+gauss()*5,45,99));sk[k]=Math.round(clamp(base+gauss()*4,25,90));
      if(lvl)sk[k]=Math.round(clamp(lvl+(a[2]===u?4:0)+gauss()*4,30,ce[k]));
      ce[k]=Math.max(ce[k],Math.min(99,sk[k]+(lvl?3:8)));}
    const cv=um(ce,u);let gi=cv>=86?0:cv>=79?1:2;if(R()<.25)gi=clamp(gi+(R()<.5?-1:1),0,2);grade[u]='ABC'[gi];
  }
  return{arch:a[0],sk,ce,grade,peak:Math.floor(R()*3),agg:clamp(gauss()*.6,-1,1)};
}
/* ---- a new manager's first golfer (online): four juniors from one number, so the page and the server see the same four.
   Each leans a different way but all add up to the same overall, so there is no wrong pick and nothing to fish for. ---- */
function starters(seed){
  const r=mulberry32((seed>>>0)||1),kinds=[['Bomber','l'],['Iron player','m'],['Short-game artist','s'],['All-rounder',null]],used={};
  return kinds.map(([arch,u0],i)=>{
    const c=r()<.4?'US':CN[Math.floor(r()*CN.length)],N=NAMES[c];let name='';
    for(let t=0;t<20;t++){name=N[0][Math.floor(r()*N[0].length)]+' '+N[1][Math.floor(r()*N[1].length)];if(!used[name.split(' ')[0]])break;}used[name.split(' ')[0]]=1;
    const sk={};for(const u of'smlx')for(const k of SUB[u])sk[k]=50+(u===u0?9:u0&&u!=='x'?-1:0)+gaussR(r)*2.5;
    const d=52-ovr(sk);for(const k of KEYS)sk[k]=Math.round(clamp(sk[k]+d,30,75)*10)/10;
    return{arch,name,country:c,color:i,sk};});
}
/* ---- odds: a quick projection of everyone's finish from ratings, score so far and holes left ---- */
function ratingFor(g,ci){const sk=g.sk,eq=g.eq||NOEQ;return ovr(sk)*.75+um(sk,FIT[ci])*.25+(g.conf||0)-(g.fatigue||0)*.07+(eq.s+eq.m+eq.l+(eq.x||0))*.5;}
const ODDS={k:.0165,v:.52,f:.055};
function winProbs(list,N){
  const n=list.length,mean=avg(list.map(x=>x.r)),mu=list.map(x=>x.cur-(x.r-mean)*ODDS.k*x.H),sd=list.map(x=>Math.sqrt(ODDS.v*x.H+Math.pow(ODDS.f*x.H,2))),w=new Array(n).fill(0);
  N=N||400;for(let s=0;s<N;s++){let b=1e9,bi=0;for(let i=0;i<n;i++){const t=mu[i]+gauss()*sd[i]+R()*.01;if(t<b){b=t;bi=i;}}w[bi]++;}
  return w.map(x=>(x+.15)/(N+.15*n));
}
/* Win and top-K chances from the same simulated finishes (K defaults to 10). */
function placeProbs(list,N,K){
  K=K||10;const n=list.length,mean=avg(list.map(x=>x.r)),mu=list.map(x=>x.cur-(x.r-mean)*ODDS.k*x.H),sd=list.map(x=>Math.sqrt(ODDS.v*x.H+Math.pow(ODDS.f*x.H,2))),w=new Array(n).fill(0),tk=new Array(n).fill(0),t=new Array(n),ix=[...Array(n).keys()];
  N=N||400;for(let s=0;s<N;s++){for(let i=0;i<n;i++)t[i]=mu[i]+gauss()*sd[i]+R()*.01;ix.sort((a,b)=>t[a]-t[b]);w[ix[0]]++;for(let j=0;j<Math.min(K,n);j++)tk[ix[j]]++;}
  return{win:w.map(x=>(x+.15)/(N+.15*n)),top:tk.map(x=>Math.min(.995,(x+.15)/(N+.15*n/Math.min(K,n))))};
}
const LADDER=[[1,10],[1,5],[1,4],[1,3],[2,5],[1,2],[4,6],[4,5],[1,1],[6,5],[5,4],[6,4],[7,4],[2,1],[9,4],[5,2],[3,1],[7,2],[4,1],[9,2],[5,1],[6,1],[7,1],[8,1],[10,1],[12,1],[14,1],[16,1],[20,1],[25,1],[33,1],[40,1],[50,1],[66,1],[80,1],[100,1],[150,1],[200,1],[250,1],[500,1]];
function oddsLabel(p){const o=(1-p)/Math.max(p,1e-6);let best=LADDER[0],bd=1e9;for(const l of LADDER){const d=Math.abs(Math.log(l[0]/l[1])-Math.log(Math.max(o,.01)));if(d<bd){bd=d;best=l;}}return best[0]===best[1]?'Evens':best[0]+'/'+best[1];}
/* ---- the World Team Cup: nations of four, four rounds, four formats, one running points table ----
   Picking the teams, drawing the pairings and keeping score all live here, so the page and the server always agree.
   cup = {T:[{k key, n name, c flag, ids:[four golfers, best first]}], r1:[[i,j]..], r2:[[i,j]..]}: which nations meet in rounds 1 and 2. */
const CUP_N=24,CUP3=[5,4,3,2,1,1,1,1],CUP4=[8,6,5,4,3,2,1,1];
const cupRate=(g,ci)=>ratingFor(g,ci)+clamp((g.s_pts||0)/600,0,3);
// each country's best four pros, Premier golfers first; the USA sends two even teams; countries short of four pros share the International team
// The Cup runs over three seasons, one event each: points add up, and the leader after the third is the champion nation.
const CUP_S0=7,CUP_LEN=3; // the first season it was played, and how many events make a Cup
function cupLeg(season){const d=season-CUP_S0,i=Math.floor(d/CUP_LEN),from=CUP_S0+i*CUP_LEN;return{series:i+1,leg:season-from+1,from,to:from+CUP_LEN-1};}
// the overall table. legs: [{season,teams:[{k,n,c,tot,pos,ids}]}]. Level on points: more event wins, then the later events' points
function cupTable(legs){const by=new Map();
  for(const l of legs)for(const t of l.teams){if(!by.has(t.k))by.set(t.k,{k:t.k,n:t.n,c:t.c,e:{},tot:0,wins:0,ids:[]});const o=by.get(t.k);o.e[l.season]=t.tot;o.tot=Math.round((o.tot+t.tot)*100)/100;if(t.pos===1)o.wins++;for(const i of t.ids||[])if(!o.ids.includes(i))o.ids.push(i);}
  const S=[...new Set(legs.map(l=>l.season))].sort((a,b)=>b-a);return[...by.values()].sort((a,b)=>{let d=b.tot-a.tot||b.wins-a.wins;for(const x of S)d=d||(b.e[x]||0)-(a.e[x]||0);return d||(a.n<b.n?-1:1);});}
// what carries over from the earlier events of a Cup: which USA team each American plays for, and the nations with points (they're always invited back)
const cupPrev=legs=>{const m={};for(const l of legs.slice().sort((a,b)=>a.season-b.season))for(const t of l.teams)if(t.k==='US1'||t.k==='US2')for(const i of t.ids||[])m[i]=t.k;return{us:m,in:new Set(legs.flatMap(l=>l.teams.map(t=>t.k)))};};
function cupPick(list,ci,nm,prev){const us=prev&&prev.us,inn=k=>!!(prev&&prev.in.has(k));
  const TO={p1:0,p2:1,p3:2},by=new Map(),srt=l=>l.sort((a,b)=>TO[a.tour]-TO[b.tour]||b._r-a._r),P=list.filter(g=>TO[g.tour]!==undefined).map(g=>({...g,_r:cupRate(g,ci)}));
  for(const g of P){if(!by.has(g.country))by.set(g.country,[]);by.get(g.country).push(g);}
  const out=[],few=[],mk=(k,n,c,l)=>{l.sort((a,b)=>b._r-a._r);out.push({k,n,c,ids:l.map(g=>g.id),str:avg(l.map(g=>g._r)),m:l.some(g=>g.manager_id)});};
  for(const [c,l] of by){srt(l);if(c==='US'&&l.length>=8){const A=[],B=[],w=x=>x.reduce((a,g)=>a+g._r,0)/(x.length||1);
      // later events: in order of merit, each man to the team he's already played for, new men to the weaker one; a fifth for one team misses out
      if(us&&l.some(g=>us[g.id])){const over=[];for(const g of l){if(A.length>3&&B.length>3)break;const k=us[g.id];if(k){const x=k==='US1'?A:B;(x.length<4?x:over).push(g);}else (A.length>3?B:B.length>3?A:w(A)<=w(B)?A:B).push(g);}while(A.length+B.length<8)(A.length<4?A:B).push(over.shift());}
      else{A.push(...[0,3,4,7].map(i=>l[i]));B.push(...[1,2,5,6].map(i=>l[i]));}mk('US1','USA Stars','US',A);mk('US2','USA Stripes','US',B);}
    else if(l.length>=4)mk(c,nm(c),c,l.slice(0,4));else few.push(...l);}
  if(few.length>=4)mk('INT','International','INT',srt(few).slice(0,4));
  // nations already in this Cup and every nation with a manager's golfer get in, then the strongest
  out.sort((a,b)=>(inn(b.k)-inn(a.k))||(b.m-a.m)||b.str-a.str);const T=out.slice(0,Math.min(CUP_N,out.length-out.length%2));
  return T.sort((a,b)=>b.str-a.str).map(({k,n,c,ids})=>({k,n,c,ids}));
}
function cupDraw1(T){const usa=(a,b)=>T[a].c==='US'&&T[b].c==='US';for(let z=0;;z++){const o=T.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[o[i],o[j]]=[o[j],o[i]];}
  const p=[];for(let i=0;i<o.length;i+=2)p.push([o[i],o[i+1]]);if(z>50||!p.some(([a,b])=>usa(a,b)))return p;}}
// round 2: nations with similar points meet, never the same opponent twice
function cupDraw2(cup,pts){const met=new Set(cup.r1.map(([a,b])=>a<b?a+'-'+b:b+'-'+a)),o=cup.T.map((_,i)=>({i,p:pts[i],r:R()})).sort((a,b)=>b.p-a.p||a.r-b.r).map(x=>x.i),p=[];
  while(o.length){const a=o.shift();let j=o.findIndex(b=>!met.has(a<b?a+'-'+b:b+'-'+a));if(j<0)j=0;p.push([a,o.splice(j,1)[0]]);}return p;}
// alternate shot: best with fourth, second with third; they take turns on the tee and at every stroke
const cupPairs=ids=>[[ids[0],ids[3]],[ids[1],ids[2]]];
function cupMatch(x,y){const n=Math.min(x.length,y.length);let up=0;for(let i=0;i<n;i++){up+=Math.sign(y[i]-x[i]);const left=HOLES-1-i;if(Math.abs(up)>left)return{up,thru:i+1,over:true,res:left?`${Math.abs(up)}&${left}`:`${Math.abs(up)} up`};}
  return{up,thru:n,over:n>=HOLES,res:n>=HOLES?'tied':''};}
const cupShare=(vals,tab,lo)=>{const o=vals.map((v,i)=>({v,i})).filter(x=>x.v!==null).sort((a,b)=>lo?a.v-b.v:b.v-a.v),out=vals.map(()=>0);let i=0;while(i<o.length){let j=i,s=tab[i]||0;while(j+1<o.length&&o[j+1].v===o[i].v)s+=tab[++j]||0;for(let q=i;q<=j;q++)out[o[q].i]=Math.round(s/(j-i+1)*100)/100;i=j+1;}return out;};
// the score as it stands. card(id) gives a golfer's rounds so far (each a list of hole scores)
function cupScore(cup,card,ci){
  const pars=COURSES[ci].holes.map(h=>h.par),rd=(id,r)=>(card(id)||[])[r]||[],T=cup.T.map(t=>({t,p:[0,0,0,0],b:null,s:null}));
  const play=(prs,r,val)=>(prs||[]).map(([a,b])=>{const A=cup.T[a].ids,B=cup.T[b].ids,X=r?cupPairs(A):A.map(i=>[i]),Y=r?cupPairs(B):B.map(i=>[i]),games=X.map((x,i)=>({x,y:Y[i],...cupMatch(rd(x[0],r),rd(Y[i][0],r))}));let pa=0,pb=0;
    for(const g of games)if(g.thru){pa+=g.up>0?val:g.up<0?0:val/2;pb+=g.up<0?val:g.up>0?0:val/2;}T[a].p[r]=pa;T[b].p[r]=pb;return{a,b,pa,pb,games};});
  const m1=play(cup.r1,0,1),m2=play(cup.r2,1,2);
  const bird=(s,h)=>{const d=s-pars[h];return s===1||d<=-3?5:d===-2?3:d===-1?1:0;};
  for(const x of T){if(x.t.ids.some(i=>rd(i,2).length))x.b=sum(x.t.ids.map(i=>sum(rd(i,2).map(bird))));
    if(x.t.ids.some(i=>rd(i,3).length)){x.v=x.t.ids.map(i=>sum(rd(i,3).map((s,h)=>s-pars[h])));x.s=sum(x.v.slice().sort((a,b)=>a-b).slice(0,3));}}
  cupShare(T.map(x=>x.b||null),CUP3).forEach((v,i)=>T[i].p[2]=v);cupShare(T.map(x=>x.s),CUP4,true).forEach((v,i)=>T[i].p[3]=v);
  T.forEach(x=>x.tot=Math.round(sum(x.p)*100)/100);
  // level on points: the better final round, then more birdies
  const order=T.map((_,i)=>i).sort((a,b)=>T[b].tot-T[a].tot||(T[a].s??0)-(T[b].s??0)||(T[b].b||0)-(T[a].b||0)||a-b);
  return{T,m1,m2,order};
}

export { lieAt, dist, R, mulberry32, gaussR, gauss, hash, clamp, avg, sum, pick, HOLES, PTS, PAYF, SLOTS, UMB, SUB, SUBW, SUBN, KEYS, um, ovr, TOURS, isCol, UP, DOWN, CLASS, WEEKS, calendar, NAMES, CN, CONFS, COLLEGES, confOf, pool, COURSES, makeEvent, beginRound, simHole, endRound, finishEvent, initState, playHole, afterHole, windOf, rollProspect, starters, ratingFor, winProbs, oddsLabel, FIELD, CUT, CUP_N, CUP3, CUP4, cupPick, cupDraw1, cupDraw2, cupPairs, cupMatch, cupScore, cupLeg, cupTable, cupPrev };
