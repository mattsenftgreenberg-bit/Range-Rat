// GENERATED from js/core.js by tools/sync-engine.sh. Edit js/core.js, then re-run the script.
/* ===== CORE: skills, golfers, courses, shot simulation, tournaments, tours. No DOM in here. ===== */
const R=Math.random;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gaussR(r){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185*r())}
const gauss=()=>gaussR(R);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>{const x=a[0]-b[0],y=a[1]-b[1];return Math.sqrt(x*x+y*y);};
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
const WEEKS=8,FIT=['m','l','s','x','m','l','x','m','s','s','x'];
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
/* A hole laid out by hand (the majors' courses): everything stands exactly where the plan says. Distances in yards.
   b  where the hole turns: [fraction of its length, new heading in degrees, right is +]
   w  water: [how far along, how far right (+) or left (-) of the middle, half-width across, half-length along]; 'sea' as a fifth entry for open sea
   s  bunkers: [how far along, right or left, radius]     g  bunkers round the green: [clock position (12 is past it, 6 short), radius]
   lt single trees: [along, right or left, size]          isl an island green: the ground's radius    fw, gr, tree  this hole's own widths */
function madeHole(rng,sp,c){
  const par=sp.par,len=sp.len,pts=[[0,0]];let a=0,s0=0;
  for(const [f,deg] of [...(sp.b||[]),[1,0]]){const s1=len*f,q=pts[pts.length-1];pts.push([q[0]+Math.sin(a)*(s1-s0),q[1]+Math.cos(a)*(s1-s0)]);s0=s1;a=deg*Math.PI/180;}
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+dist(pts[i-1],pts[i]));
  const h={par,len,pts,cum,gr:sp.gr||c.gr,fw:sp.fw||(par===3?9:c.fw),tree:sp.tree||c.tree,sand:[],water:[],trees:[]};if(c.wild)h.wild=true;if(sp.nt)h.nt=true;if(sp.isl)h.isl=sp.isl;
  h.green=pts[pts.length-1];const pa=rng()*6.283,prad=(.2+rng()*.4)*h.gr;h.pin=[h.green[0]+Math.cos(pa)*prad,h.green[1]+Math.sin(pa)*prad];
  h.fs0=par===3?len-h.gr-32:Math.min(170,len*.42);h.fs1=len-h.gr-9;
  const off=(s,o)=>{const q=pointAt(h,Math.min(s,len)),x=Math.max(0,s-len);return{p:[q.p[0]+q.d[0]*x+q.d[1]*o,q.p[1]+q.d[1]*x-q.d[0]*o],d:q.d};};
  for(const [s,o,rx,ry,sea] of sp.w||[]){const q=off(s,o);h.water.push({x:q.p[0],y:q.p[1],rx,ry,d:q.d,rot:Math.atan2(q.d[0],q.d[1]),...(sea?{sea:true}:{})});}
  // a cliff coast: little coves bitten out of the shoreline, never into the fairway or the green
  if(c.coast)for(const w of h.water.filter(w=>w.sea&&w.ry>120)){let last=-99;for(let t=-1.5;t<1.5;t+=.004){const e=[1,-1].map(k=>[w.x+w.d[0]*w.ry*Math.sin(t)+w.d[1]*w.rx*Math.cos(t)*k,w.y+w.d[1]*w.ry*Math.sin(t)-w.d[0]*w.rx*Math.cos(t)*k]).sort((a,b)=>project(h,a).d-project(h,b).d)[0],pr=project(h,e);
    if(pr.d>75||pr.s<14||Math.abs(pr.s-last)<30+rng()*26)continue;const gap=Math.min(pr.d-(pr.s>=h.fs0-6&&pr.s<=h.fs1+6?h.fw+4.5:9),dist(e,h.green)-h.gr-5);if(gap<3)continue;last=pr.s;const rr=Math.min(gap*(.75+rng()*.25),5+rng()*9);h.water.push({x:e[0],y:e[1],rx:rr,ry:rr*(1+rng()*.7),d:w.d,rot:w.rot,sea:true});}}
  // out of bounds (h.ob), buildings to play over (h.over), and a tempting line across a corner (h.cut): [along, across, half-width, half-length], [along, across]
  const rect=([s,o,hw,hl])=>{const q=off(s,o);return{x:q.p[0],y:q.p[1],hw,hl,d:q.d};};
  if(sp.ob)h.ob=sp.ob.map(rect);if(sp.over)h.over=rect(sp.over);if(sp.cut)h.cut=sp.cut.map(([s,o])=>off(s,o).p);if(sp.obt)h.obt=sp.obt;if(sp.dip)h.dip=sp.dip.map(([s,o,rr,dp])=>[...off(s,o).p,rr,dp]);if(sp.fs0)h.fs0=sp.fs0;
  for(const [s,o,rr] of sp.s||[]){const q=off(s,o);h.sand.push({x:q.p[0],y:q.p[1],r:rr});}
  const e=pointAt(h,len).d;for(const [ck,rr] of sp.g||[]){const t=ck/12*2*Math.PI,dd=h.gr+rr+1,f=Math.cos(t)*dd,o=Math.sin(t)*dd;h.sand.push({x:h.green[0]+e[0]*f+e[1]*o,y:h.green[1]+e[1]*f-e[0]*o,r:rr});}
  h.sand=h.sand.filter(b=>!wetAt(h,[b.x,b.y]));
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  const pad=h.tree+22;h.box=[x0-pad,y0-pad*.6,x1+pad,y1+pad];
  if(!c.wild&&!h.nt)for(let i=0;i<260;i++){const p=[h.box[0]+rng()*(h.box[2]-h.box[0]),h.box[1]+rng()*(h.box[3]-h.box[1])];if(project(h,p).d>h.tree+4&&!wetAt(h,p))h.trees.push([p[0],p[1],3+rng()*3]);}
  for(const [s,o,z] of sp.lt||[]){const q=off(s,o);h.trees.push([q.p[0],q.p[1],z||5]);}
  return h;
}
const wetAt=(h,p)=>!(h.isl&&dist(p,h.green)<=h.isl)&&h.water.some(w=>inEll(w,p));
function pointAt(h,s){const P=h.pts,C=h.cum;let i=0;if(s>=C[C.length-1])i=P.length-2;else if(s>0)while(C[i+1]<s)i++;
  const a=P[i],b=P[i+1],L=C[i+1]-C[i],d=[(b[0]-a[0])/L,(b[1]-a[1])/L],t=s-C[i];return{p:[a[0]+d[0]*t,a[1]+d[1]*t],d};}
function project(h,p){let bd=1e9,bs=0;const P=h.pts,C=h.cum;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=C[i+1]-C[i];
  const t=clamp(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(L*L),0,1),d=dist(p,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);if(d<bd){bd=d;bs=C[i]+t*L;}}return{d:bd,s:bs};}
const inRect=(o,p)=>{const x=p[0]-o.x,y=p[1]-o.y;return Math.abs(x*o.d[0]+y*o.d[1])<=o.hl&&Math.abs(x*o.d[1]-y*o.d[0])<=o.hw;},obAt=(h,p)=>!!h.ob&&h.ob.some(o=>inRect(o,p));
function inEll(w,p){const rx=p[0]-w.x,ry=p[1]-w.y,al=rx*w.d[0]+ry*w.d[1],la=rx*w.d[1]-ry*w.d[0];return (la*la)/(w.rx*w.rx)+(al*al)/(w.ry*w.ry)<=1;}
/* The online game draws bunkers, greens and fairways with wavy, natural outlines. With setShaped(true) (the online page and its server) the rules use those
   very outlines, so a ball that looks to be on the grass is on the grass. The solo game draws plain circles and plays them. These formulas must stay the
   same as c3Blob / c3Fairway / blobPath in src/online.src.js. */
const hRand=(h,k)=>{let x=Math.sin((h.len||1)*12.9898+(h.green?h.green[0]*78.233+h.green[1]*3.71:0)+k*37.719)*43758.5453;return x-Math.floor(x);};
let SHAPED=false;const setShaped=v=>{SHAPED=!!v;},SHP=new WeakMap();
function shapesOf(h){let s=SHP.get(h);if(!s){const b=(k,el,rot,amp)=>({ph:[0,1,2,3].map(i=>hRand(h,k*7+i)*6.28),q:Math.sqrt(el),c:Math.cos(rot),s:Math.sin(rot),amp});
  s={g:b(7,1+hRand(h,6)*.18,hRand(h,5)*3.1,.09),b:h.sand.map((_,i)=>b(50+i,1.3+hRand(h,40+i)*.5,hRand(h,30+i)*6.28,.16)),w:h.water.map((w,i)=>b(20+i,w.rx/w.ry,-w.rot,w.sea?.003:.06)),f:[hRand(h,3)*6,hRand(h,4)*6]};SHP.set(h,s);}return s;}
// how far inside a wavy outline of size r a point is (yards; negative outside)
function inShape(o,dx,dy,r){const u=(dx*o.c+dy*o.s)/o.q,v=(dy*o.c-dx*o.s)*o.q,a=Math.atan2(v,u);return r*(1+o.amp*(.55*Math.sin(2*a+o.ph[0])+.3*Math.sin(3*a+o.ph[1])+.15*Math.sin(5*a+o.ph[2])))-Math.sqrt(u*u+v*v);}
// the water as it's drawn, wavy shoreline and all
const wetShaped=(h,p)=>!(h.isl&&dist(p,h.green)<=h.isl)&&h.water.some((w,i)=>{const dx=p[0]-w.x,dy=p[1]-w.y,m=Math.max(w.rx,w.ry)*1.12+1;return dx*dx+dy*dy<m*m&&inShape(shapesOf(h).w[i],dx,dy,Math.sqrt(w.rx*w.ry))>=0;});
function fwHalf(h,s){const f=shapesOf(h).f,e=Math.min(1,(s-h.fs0)/18,(h.fs1-s)/18);return h.fw*(1+.16*Math.sin(s/31+f[0])+.08*Math.sin(s/13+f[1]))*(.55+.45*e);}
function lieShaped(h,p){const S=shapesOf(h),dg=dist(p,h.green);
  for(let i=0;i<h.sand.length;i++){const b=h.sand[i],dx=p[0]-b.x,dy=p[1]-b.y;if(dx*dx+dy*dy<b.r*b.r*2.6&&inShape(S.b[i],dx,dy,b.r*.98)>=0)return'sand';}
  if(dg<=h.gr*1.3+4){const d=inShape(S.g,p[0]-h.green[0],p[1]-h.green[1],h.gr);if(d>=0)return'green';if(d>=-3)return'fringe';}
  const pr=project(h,p);
  if(pr.s<10&&pr.d<6)return'tee';
  if(h.isl&&dg<=h.isl)return'fringe'; // the shaved bank
  if(pr.s>=h.fs0&&pr.s<=h.fs1&&pr.d<=fwHalf(h,pr.s))return'fairway';
  if(pr.d>h.tree&&dg>h.tree)return h.wild||h.nt?'fescue':'trees';
  return'rough';
}
function lieAt(h,p){
  if(h.ob&&obAt(h,p))return'ob';
  if(h.water.length&&(SHAPED?wetShaped:wetAt)(h,p))return'water';
  if(SHAPED)return lieShaped(h,p);
  const dg=dist(p,h.green);if(dg<=h.gr)return'green';
  for(const b of h.sand)if(Math.hypot(p[0]-b.x,p[1]-b.y)<=b.r)return'sand';
  if(dg<=h.gr+3)return'fringe';
  const pr=project(h,p);
  if(pr.s<10&&pr.d<6)return'tee';
  if(pr.s>=h.fs0&&pr.s<=h.fs1&&pr.d<=h.fw)return'fairway';
  if(pr.d>h.tree&&dg>h.tree)return h.wild?'fescue':'trees';
  return'rough';
}
const COURSE_SPECS=[
 {name:'Cypress Slough',look:'slough',seed:4107,tree:40,fw:17,gr:12,blurb:'Water in play on every hole. Punishes the bold.',rewards:'Irons and nerve',
  holes:[{par:4,len:385,dog:.4,water:'right',fs:1,gs:1},{par:3,len:165,water:'carry',gs:1},{par:5,len:525,dog:-.6,water:'left',gs:2,fs:1},{par:4,len:410,water:'pond',fs:1,gs:2},{par:4,len:345,dog:.8,water:'front',gs:1},{par:3,len:190,water:'left',gs:2},{par:4,len:430,dog:-.5,water:'right',gs:1,fs:1},{par:5,len:545,dog:.5,dog2:-.8,water:'front',gs:2,fs:1},{par:4,len:400,dog:-.3,water:'left',gs:2,fs:1},
   {par:4,len:420,dog:.3,water:'left',fs:1,gs:2},{par:5,len:560,dog:-.5,dog2:.6,water:'right',gs:2,fs:1},{par:3,len:150,water:'carry',gs:2},{par:4,len:365,dog:-.7,water:'front',gs:1,fs:1},{par:4,len:445,dog:.2,water:'pond',fs:1,gs:1},{par:3,len:205,water:'right',gs:1},{par:4,len:395,dog:.6,water:'right',gs:2,fs:1},{par:5,len:515,dog:-.4,water:'front',gs:2,fs:1},{par:4,len:455,dog:-.5,water:'left',gs:2,fs:1}]},
 {name:'Longleaf Ridge',look:'ridge',seed:9231,tree:50,fw:21,gr:14,blurb:'The longest course of them all: nearly 8,000 yards up and down big hills, with long irons into raised, rolling greens. Level par is a good day here.',rewards:'Long game',
  holes:[{par:4,len:445,dog:.2,fs:1,gs:1},{par:5,len:585,dog:-.4,fs:2,gs:1},{par:3,len:215,gs:1},{par:4,len:470,dog:.5,fs:1,gs:1},{par:4,len:425,dog:-.3,fs:1,gs:2},{par:5,len:610,dog:.4,dog2:.4,fs:2,gs:2},{par:3,len:235,gs:2},{par:4,len:460,fs:2,gs:1},{par:4,len:480,dog:-.6,fs:1,gs:1,water:'pond'},
   {par:4,len:455,dog:-.3,fs:1,gs:1},{par:3,len:225,gs:2},{par:5,len:595,dog:.5,fs:2,gs:1},{par:4,len:485,dog:.3,fs:1,gs:2},{par:4,len:430,dog:-.5,fs:2,gs:1},{par:5,len:620,dog:-.4,dog2:-.3,fs:2,gs:2},{par:3,len:245,gs:1},{par:4,len:475,fs:1,gs:2},{par:4,len:495,dog:.6,fs:2,gs:2,water:'pond'}]},
 {name:'Kettle Hollow',look:'kettle',seed:5512,tree:25,fw:12,gr:8,blurb:'Short, tight and ringed with sand. Tiny greens.',rewards:'Short game',
  holes:[{par:4,len:335,dog:.7,gs:3,fs:1},{par:4,len:360,dog:-.5,gs:3,fs:1},{par:3,len:135,gs:4},{par:4,len:455,dog:.6,gs:3,fs:2},{par:4,len:310,dog:-.9,gs:3,fs:1},{par:3,len:155,gs:3},{par:4,len:375,dog:.4,gs:4,fs:1},{par:5,len:495,dog:-.7,gs:3,fs:2},{par:4,len:350,dog:.6,gs:4,fs:1,water:'front'},
   {par:4,len:345,dog:-.6,gs:3,fs:1},{par:3,len:145,gs:4},{par:4,len:385,dog:.5,gs:3,fs:2},{par:5,len:505,dog:.7,dog2:.5,gs:3,fs:2},{par:4,len:320,dog:.9,gs:4,fs:1},{par:3,len:170,gs:3,water:'front'},{par:4,len:365,dog:-.4,gs:3,fs:1},{par:4,len:440,dog:-.6,gs:4,fs:1},{par:4,len:395,dog:.3,gs:4,fs:1,water:'front'}]},
 /* online: once the majors' course, now one of the everyday four */
 {name:'Crown Point',look:'crown',seed:7741,tree:45,fw:15,gr:10,blurb:'The major championship course. Long, firm and guarded by water and sand: every part of the game gets tested.',rewards:'Nerve and an all-round game',
  holes:[{par:4,len:440,dog:.3,fs:1,gs:2},{par:5,len:575,dog:-.5,dog2:.4,water:'right',fs:2,gs:2},{par:3,len:200,water:'carry',gs:2},{par:4,len:465,dog:.6,fs:2,gs:2},{par:4,len:355,dog:-.8,water:'front',gs:3,fs:1},{par:3,len:175,gs:3},{par:4,len:480,dog:.2,water:'left',fs:1,gs:2},{par:5,len:545,dog:.6,dog2:-.5,water:'pond',fs:2,gs:2},{par:4,len:455,dog:-.4,fs:2,gs:2},
   {par:4,len:425,dog:.5,water:'right',fs:1,gs:2},{par:3,len:230,water:'left',gs:2},{par:5,len:600,dog:-.3,dog2:-.4,fs:2,gs:2},{par:4,len:390,dog:.7,gs:3,fs:1},{par:4,len:470,dog:-.2,water:'pond',fs:1,gs:2},{par:3,len:160,water:'carry',gs:3},{par:5,len:530,dog:.4,water:'front',fs:2,gs:2},{par:4,len:345,dog:-.9,water:'front',gs:3,fs:1},{par:4,len:475,dog:.3,water:'left',fs:2,gs:2}]},
 /* the Par 3 Challenge course (online): eighteen par 3s, used only for Thursday's Par 3 Challenge */
 {name:'Gull Rock',look:'cliffs',seed:3303,tree:30,fw:9,gr:10,blurb:'Eighteen par 3s on the cliffs: water, sand and small greens. From a 60-yard flick to 185 over the water, and an ace is always on.',rewards:'Wedges and short irons',
  holes:[{par:3,len:120,water:'carry',gs:2,dog:0},{par:3,len:95,gs:3,dog:.4},{par:3,len:150,water:'left',gs:2,dog:-.4},{par:3,len:80,water:'front',gs:3,dog:.2},{par:3,len:135,gs:2,dog:-.2},{par:3,len:175,water:'right',gs:2,dog:0},{par:3,len:105,water:'carry',gs:3,dog:.4},{par:3,len:60,gs:4,dog:-.4},{par:3,len:140,water:'pond',gs:2,dog:.2},{par:3,len:125,water:'front',gs:2,dog:-.2},{par:3,len:90,water:'left',gs:3,dog:0},{par:3,len:160,gs:2,dog:.4},{par:3,len:110,water:'carry',gs:2,dog:-.4},{par:3,len:70,water:'front',gs:4,dog:.2},{par:3,len:145,water:'right',gs:2,dog:-.2},{par:3,len:100,gs:3,dog:0},{par:3,len:185,water:'carry',gs:2,dog:.4},{par:3,len:130,water:'front',gs:3,dog:-.4}]},
 /* the four majors' own courses (online), laid out by hand; see madeHole for how to read them. The order is fixed: events keep the number */
 {name:'Peconic Hills',made:1,look:'dunes',wild:1,seed:1891,tree:29,fw:16,gr:9.5,gust:[9,16],blurb:'Open, windswept hills near the ocean. Generous fairways, waist-high golden grass past the rough, and small firm greens that shrug off anything less than a perfect iron.',rewards:'Long game',
  holes:[{par:4,len:399,b:[[.55,16]],s:[[262,20,8],[282,23,8],[248,-22,7]],g:[[4,6],[8,6]]},{par:3,len:252,g:[[4,7],[5.2,6],[8,7],[9.4,6]]},{par:4,len:500,b:[[.6,-5]],s:[[298,-21,8],[328,21,8]],g:[[7.6,7],[4,6]]},{par:4,len:475,b:[[.55,9]],s:[[278,19,8],[298,22,7],[384,-18,7]],g:[[8,6],[3.6,6]]},{par:5,len:589,b:[[.45,6],[.7,-5]],s:[[300,21,9],[334,-20,8],[466,18,8],[492,-17,7]],g:[[5,6],[7,6],[2,5]]},{par:4,len:491,b:[[.58,12]],w:[[392,27,15,19]],s:[[264,-20,8],[290,21,8]],g:[[8,6],[4,6]]},{par:3,len:189,g:[[7.3,8],[8.7,7],[4.2,6],[2.8,6]]},{par:4,len:439,b:[[.55,-7]],s:[[274,-19,7],[294,20,8],[312,22,7]],g:[[5,6],[9,6]]},{par:4,len:485,b:[[.55,-14]],s:[[300,-20,8]],g:[[5.4,7],[6.9,7],[3.6,6]]},
   {par:4,len:415,s:[[256,19,7]],g:[[9,6],[3,6]]},{par:3,len:159,gr:8.5,g:[[3.6,6],[5,6],[7.4,6],[9,5]]},{par:4,len:469,b:[[.5,5]],s:[[288,-20,8],[306,20,8]],g:[[4,6],[8.5,6]]},{par:4,len:374,b:[[.6,-5]],s:[[264,-19,7],[284,19,7]],g:[[5,6],[7.5,6]]},{par:4,len:519,b:[[.5,10]],s:[[300,21,8],[320,-20,8]],g:[[4,6],[8,6]]},{par:4,len:409,b:[[.55,8]],s:[[268,19,8],[285,22,8],[301,20,7]],g:[[4.6,6],[6,6],[7.4,6],[9.2,5]]},{par:5,len:616,b:[[.4,-8],[.68,6]],s:[[300,-20,8],[330,19,8],[440,-18,8],[460,17,7],[524,16,7]],g:[[5,6],[6.8,6],[8.6,6],[3.4,5]]},{par:3,len:180,g:[[6.6,6],[8,6],[9.4,6],[3.8,6]]},{par:4,len:485,b:[[.52,-15]],s:[[288,-20,8],[310,19,8]],g:[[4,7],[7.4,6],[9,6]]}]},
 {name:'Ballymorrin Links',made:1,look:'links',wild:1,seed:1862,tree:31,fw:15,gr:12,gust:[11,18],blurb:'A true seaside links on the Irish coast: tumbling dunes, deep little pot bunkers, hardly a tree, and the wind straight off the Atlantic.',rewards:'Nerve and wind play',
  holes:[{par:4,len:420,b:[[.6,6]],s:[[255,-14,4],[268,13,4],[330,-15,4]],g:[[5,4],[7,4],[9,4]]},{par:5,len:530,b:[[.5,-10],[.75,4]],s:[[262,15,4],[278,17,4],[300,-14,4],[430,12,4],[446,-13,4]],g:[[4,4],[8,4]]},{par:3,len:175,g:[[4,4],[5.4,4],[6.6,4],[8,4]]},{par:4,len:445,b:[[.55,-9]],s:[[270,-15,4],[288,-17,4],[300,14,4]],g:[[5,4],[8,4],[9.5,4]]},{par:4,len:390,b:[[.6,8]],w:[[195,-352,300,900,'sea']],s:[[240,13,4],[262,15,4]],g:[[3,4],[4.5,4],[7,4]]},{par:4,len:485,b:[[.6,5]],w:[[240,-352,300,900,'sea']],s:[[285,14,4],[305,16,4],[400,-13,4]],g:[[5,4],[7.5,4]]},{par:3,len:155,gr:10,w:[[78,-338,300,900,'sea']],g:[[2.5,4],[4,4],[5.5,4],[7,4]]},{par:5,len:555,b:[[.45,12],[.72,3]],s:[[265,-14,4],[285,15,4],[420,-13,4],[440,14,4],[470,-14,4]],g:[[5,4],[7,4],[3,4]]},{par:4,len:430,b:[[.6,-8]],w:[[360,0,60,3.5]],s:[[265,14,4],[285,-14,4]],g:[[4,4],[8,4]]},
   {par:4,len:405,b:[[.55,10]],s:[[245,15,4],[262,-14,4],[330,13,4]],g:[[5,4],[6.5,4],[9,4]]},{par:4,len:465,s:[[275,-14,4],[292,14,4],[390,12,4]],g:[[4.5,4],[7.5,4]]},{par:3,len:190,g:[[3.5,4],[5,4],[7,4],[8.5,4],[12,4]]},{par:5,len:520,b:[[.5,-12],[.7,-20]],s:[[262,-15,4],[280,14,4],[405,13,4],[425,-13,4]],g:[[4,4],[8,4],[6,4]]},{par:4,len:440,b:[[.6,-6]],w:[[220,352,300,900,'sea']],s:[[270,-14,4],[290,-16,4]],g:[[5,4],[8,4]]},{par:4,len:375,b:[[.58,-7]],w:[[188,350,300,900,'sea']],s:[[235,-13,4],[250,13,4],[300,-13,4]],g:[[6,4],[7.5,4],[9,4]]},{par:3,len:225,w:[[112,344,300,900,'sea']],g:[[6.5,4],[8,4],[9.5,4]]},{par:5,len:580,b:[[.45,-6],[.7,5]],w:[[290,356,300,900,'sea']],s:[[270,-15,4],[290,-14,4],[440,-13,4],[460,12,4]],g:[[7,4],[8.5,4],[4.5,4]]},{par:4,len:455,b:[[.6,4]],w:[[385,0,60,3.5]],s:[[270,14,4],[288,-15,4],[305,15,4]],g:[[5,4],[7,4],[9,4]]}]},
 {name:'Palmetto Stadium',made:1,look:'palms',seed:1980,tree:36,fw:14,gr:9.5,blurb:'Water, waste bunkers and nowhere to hide. It all builds to the island green at the 17th: 137 yards, and all of it carry.',rewards:'Irons',
  holes:[{par:4,len:423,b:[[.55,10]],w:[[140,30,11,60]],s:[[298,20,9],[322,22,9]],g:[[7,6],[9,6],[4,6]]},{par:5,len:532,b:[[.5,-16],[.75,-10]],s:[[288,19,8],[306,-19,7]],g:[[5,7],[7.5,7],[2,5]]},{par:3,len:177,g:[[6.6,7],[8.5,6],[4,5]]},{par:4,len:384,b:[[.5,-8]],w:[[356,4,32,8],[250,33,13,62]],s:[[264,-18,8]],g:[[12,5],[10,5]]},{par:4,len:471,b:[[.55,12]],s:[[254,-20,8],[271,-22,8],[288,-21,8],[305,-19,8]],g:[[4,7],[8,7]]},{par:4,len:393,b:[[.6,-6]],s:[[268,18,8],[300,-18,7]],g:[[5.4,6],[7.4,6],[3,5],[9.5,5]]},{par:4,len:442,w:[[320,-33,12,105]],s:[[288,18,9]],g:[[4,7],[8,6]]},{par:3,len:219,g:[[4.5,7],[7.5,7],[10,6],[2,6]]},{par:5,len:583,b:[[.42,10],[.7,-8]],w:[[398,0,44,6]],s:[[300,-19,8],[450,18,9]],g:[[5,6],[7,6],[10,6]]},
   {par:4,len:424,b:[[.55,-14]],s:[[260,-19,9],[278,-21,9],[296,-19,9]],g:[[4,7],[6.6,6]]},{par:5,len:558,b:[[.5,6],[.72,14]],w:[[448,31,17,72]],s:[[298,18,8]],g:[[8,8],[6.2,7],[10,6]]},{par:4,len:302,w:[[240,-29,12,60]],s:[[226,17,7],[246,18,6]],g:[[3,6]]},{par:3,len:181,w:[[120,-30,22,66],[163,-19,8,14]],g:[[3,6],[12,5]]},{par:4,len:481,w:[[225,-31,14,115]],s:[[326,18,8]],g:[[8,7],[4,6]]},{par:4,len:470,b:[[.6,8]],s:[[284,-18,8],[412,14,9]],g:[[5,7],[7.5,7]]},{par:5,len:523,b:[[.5,-14],[.7,-20]],w:[[486,31,16,80],[549,10,30,9]],s:[[298,17,8]],g:[[9,7]],lt:[[452,-14,6]]},{par:3,len:137,gr:11.5,isl:16.5,tree:46,w:[[108,0,56,84]],s:[[123.6,3,2.6]]},{par:4,len:462,b:[[.55,-13]],w:[[170,-31,14,112],[372,-32,16,108]],g:[[3.5,6],[2,5]]}]},
 {name:'Azalea Hills',made:1,look:'pines',seed:1934,tree:40,fw:20,gr:10.5,blurb:'Tall pines, white sand and azaleas in bloom. Wide off the tee and merciless at the greens, with water on five of the last eight holes to decide it on Sunday.',rewards:'Short game',
  holes:[{par:4,len:445,b:[[.5,8]],s:[[302,24,9]],g:[[9,7]]},{par:5,len:585,b:[[.42,-14],[.62,-32]],s:[[318,25,9]],g:[[4.8,8],[7.2,8]]},{par:4,len:350,s:[[284,-23,6],[296,-26,6],[307,-22,6],[318,-27,5]],g:[[7.6,7]]},{par:3,len:240,g:[[5,8],[8.6,7]]},{par:4,len:495,b:[[.55,-17]],s:[[300,-23,8],[317,-25,7]],g:[[12,6]]},{par:3,len:180,g:[[7,8]]},{par:4,len:450,fw:14,tree:30,g:[[4.8,6],[6,6],[7.2,6],[11,6],[1,6]]},{par:5,len:570,b:[[.5,5],[.72,-10]],s:[[305,23,9]]},{par:4,len:460,b:[[.55,-16]],g:[[7.8,8],[9.4,7]]},
   {par:4,len:495,b:[[.45,-26]],s:[[392,5,10]],g:[[3,8]]},{par:4,len:520,b:[[.55,-9]],w:[[516,-24,11,22]],g:[[1.5,6]]},{par:3,len:155,gr:9,w:[[125,0,60,7]],g:[[6,4],[10.8,5],[1.2,5]]},{par:5,len:545,b:[[.45,-20],[.62,-42]],w:[[521,0,34,5.5],[425,-31,6,80]],g:[[9.6,6],[11.1,6],[12.6,6],[2,6]]},{par:4,len:440,b:[[.6,-8]]},{par:5,len:550,fw:22,w:[[519,0,36,10],[588,8,32,10]],g:[[3.4,7]]},{par:3,len:170,w:[[92,-12,26,56],[150,-26,11,24]],g:[[2.5,7],[4.2,7],[9.5,5]]},{par:4,len:440,g:[[5.1,7],[6.9,7]]},{par:4,len:465,b:[[.55,17]],fw:15,tree:30,s:[[298,-19,8],[317,-16,8]],g:[[7.6,7],[3.4,8]]}]},
 /* a cliff-top course in the spirit of the California coast (online). Its holes run inland to outward and back along the ocean: 4 to 10, 17 and 18 are on the water. nt = open headland, no trees */
 {name:'Cormorant Cliffs',made:1,coast:1,look:'coast',seed:1919,tree:34,fw:15,gr:8.5,gust:[7,14],blurb:'High on the cliffs above the Pacific, with the surf breaking on the rocks below. Tiny greens, nine holes along the edge, and a par 5 home around the bay.',rewards:'Short game and nerve',
  holes:[{par:4,len:380,b:[[.62,26]],s:[[238,-20,7],[262,21,6]],g:[[4.5,6],[8,6],[2,5]]},{par:5,len:516,b:[[.5,-4]],s:[[262,-20,7],[280,19,7],[424,-15,7],[430,13,7]],g:[[4,6],[8,6],[6.6,5]]},{par:4,len:404,b:[[.55,-36]],w:[[642,40,400,200,'sea']],s:[[246,21,7],[262,23,6]],g:[[5,6],[8.6,6]]},
   {par:4,len:331,gr:7.5,b:[[.6,6]],w:[[190,327,300,760,'sea']],s:[[222,-17,6],[240,-19,6],[262,-17,5]],g:[[4.4,5],[7,6],[8.8,5],[11,4]]},{par:3,len:195,w:[[110,322,300,620,'sea']],g:[[4,6],[7.6,6],[9.4,5]]},{par:5,len:523,nt:1,b:[[.6,10]],w:[[250,329,300,640,'sea']],s:[[252,-20,8],[272,-22,7],[290,-20,7]],g:[[7,6],[9,6],[4.8,5]]},
   {par:3,len:109,gr:7,nt:1,tree:30,w:[[90,318,300,300,'sea'],[228,20,240,100,'sea'],[100,-240,206,300,'sea']],g:[[1,4.5],[3.4,5],[5.2,5],[7,5],[9,5],[11,4.5]]},{par:4,len:428,gr:7.5,nt:1,b:[[.6,24]],w:[[110,328,300,260,'sea'],[400,322,300,230,'sea'],[338,34,58,45,'sea']],g:[[5.2,5],[7.6,6],[10,5],[12.4,5]]},{par:4,len:483,nt:1,b:[[.55,7]],w:[[250,328,300,900,'sea']],s:[[272,-19,7],[292,-20,7]],g:[[7.6,6],[8.9,5]]},
   {par:4,len:446,b:[[.6,8]],w:[[220,326,300,700,'sea']],s:[[262,-20,8],[284,-21,7]],g:[[8,6],[4.6,5]]},{par:4,len:384,gr:8,b:[[.55,10]],s:[[238,-19,6]],g:[[4,6],[5.4,5],[8,6],[9.6,5]]},{par:3,len:202,g:[[5,7],[7.2,7],[9.4,5],[2.8,5]]},{par:4,len:399,b:[[.6,6]],s:[[242,-19,7],[260,-21,7],[276,-19,6]],g:[[4,6],[8,6]]},{par:5,len:580,b:[[.42,20],[.74,20]],s:[[262,20,7],[455,-17,7]],g:[[6.8,8],[4.4,5]]},
   {par:4,len:397,b:[[.5,-5]],s:[[236,-19,6],[258,19,6]],g:[[4.4,6],[8,6],[9.8,5]]},{par:4,len:403,b:[[.6,15]],s:[[262,2,5]],g:[[3.6,6],[5.6,5],[8.4,6]]},{par:3,len:178,gr:9.5,nt:1,w:[[120,-326,300,520,'sea'],[336,-30,260,134,'sea']],g:[[5.2,7],[6.6,8],[8.4,6],[2.6,6]]},{par:5,len:543,b:[[.36,-13],[.66,-15]],w:[[230,-324,300,440,'sea'],[505,-319,300,170,'sea']],s:[[284,20,6],[300,21,6],[500,-14.5,5],[516,-15,5]],g:[[4.6,6],[8.6,5]],lt:[[290,6,5.5],[506,19,6]]}]},
 /* the World Team Cup's course (online), laid out after the oldest links of them all, always under our own name: out along the shore and home again, vast shared
    greens, pot bunkers in the middle of the fairways, a burn and its bridge, and a 17th played over the hotel's sheds. The town is drawn by c3Town in the page */
 {name:'Auld Grey Links',made:1,look:'auld',wild:1,seed:1552,tree:47,fw:24,gr:17,gust:[8,15],blurb:'Where it all began: a grey old town by the sea, great rolling double greens, and pot bunkers just where you want to be. The 17th dares you to drive over the hotel, and the 18th finishes in the middle of the town.',rewards:'Imagination and nerve',
  holes:[{par:4,len:376,fw:34,w:[[351,0,72,3.6]],ob:[[190,96,50,260]]},{par:4,len:452,s:[[288,-23,4],[336,21,3.6],[352,25,3.6]],g:[[3.6,4],[4.8,3.8]]},{par:4,len:398,s:[[216,19,3.6],[234,24,3.6],[253,21,3.6]],g:[[7.3,6]]},
   {par:4,len:480,s:[[252,-23,5],[332,-25,4],[347,-28,3.6],[362,-24,3.6]],g:[[4.4,4.4]]},{par:5,len:570,gr:20,s:[[258,19,3.6],[271,24,3.6],[286,20,3.6],[301,24,3.6],[316,19,3.6],[506,-9,4.2],[509,10,4.2]]},{par:4,len:414,s:[[216,-19,3.6],[232,-24,4],[250,-20,3.6],[266,-25,3.6],[242,22,3.6]]},
   {par:4,len:371,b:[[.55,16]],s:[[334,5,8],[228,-20,3.6]],g:[[4,4]]},{par:3,len:187,fw:12,g:[[7,4.6]]},{par:4,len:352,fw:27,s:[[219,-20,4],[236,-23,3.6],[228,2,3.6],[284,3,3.6]]},
   {par:4,len:386,fw:26,s:[[240,-22,4],[258,-20,3.6],[262,21,3.6]],g:[[4.4,3.8]]},{par:3,len:174,fw:12,w:[[430,20,420,214,'sea']],g:[[5.3,3.8],[8.7,5.4]]},{par:4,len:351,gr:15,s:[[172,0,3.8],[206,-9,3.6],[212,8,3.6],[223,0,4],[241,4,3.6]]},
   {par:4,len:465,s:[[255,-15,5],[268,-20,4],[283,-14,4.6],[312,-9,3.6],[332,8,3.6]],g:[[6.6,3.8]]},{par:5,len:614,ob:[[170,74,48,210]],s:[[262,-15,4.6],[274,-20,3.6],[285,-16,3.6],[292,-22,3.6],[500,-9,10],[548,-3,3.6]]},{par:4,len:455,s:[[254,-20,5],[302,3,3.6],[352,-18,4]],g:[[7.6,4]]},
   {par:4,len:418,ob:[[210,76,48,230]],s:[[258,2,4.2],[267,-4,3.5],[269,6,3.5],[313,1,3.7],[372,-17,4]],g:[[7.4,4.6]]},
   {par:4,len:495,b:[[.545,27]],fw:14,gr:12.5,tree:40,fs0:232,over:[122,34,29,27],cut:[[318,8],[332,11],[318,13]],obt:['Into the hotel sheds. Out of bounds.','Out of bounds, into the hotel grounds.'],ob:[[122,29,30,27],[216,74,44,67],[368,76,42,80],[492,66,40,60]],s:[[394,-23,4],[420,-21,3.6]],g:[[7.6,3.6]]},
   {par:4,len:356,fw:34,w:[[96,0,72,3.6]],ob:[[180,92,50,260]],dip:[[336,-7,9,1.5]]}]}
];
const COURSES=COURSE_SPECS.map(c=>{const rng=mulberry32(c.seed);const holes=c.holes.map(sp=>(c.made?madeHole:buildHole)(rng,sp,c));return{...(c.look?{look:c.look}:{}),...(c.gust?{gust:c.gust}:{}),name:c.name,blurb:c.blurb,rewards:c.rewards,holes,par:sum(holes.map(h=>h.par)),yards:sum(holes.map(h=>h.len))}});

// where each major is played
/* ---------- the woods ----------
   Every tree and bush on a hole, exactly as the online page draws them, so the ones you see are the ones the ball hits. Each is
   [x, z, crown radius, height, kind, two random numbers, ...] in metres (x = yards across, z = minus yards up the map), with its colour tag in [11].
   Kinds: 0 oak, 1 tall broadleaf, 2 pine, 3 spruce, 4 bush, 5 palm, 6 cliff cypress, 7 bald cypress, 8 saguaro, 9 birch, 10 reeds. */
const YM=.9144,CROWN=[.41,.31,.27,.25,.6,.22,.5,.3,.2,.3,.5],CROWNLO=[.12,.15,.42,.05,0,.6,.45,.3,0,.2,0]; // crown radius, and where its branches start, for 1 unit of height
const WOODMIX={'Cypress Slough':[.4,.42,.18,0],'Longleaf Ridge':[.16,.08,.74,.02],'Kettle Hollow':[.5,.24,.04,.22],'Crown Point':[.42,.22,.2,.16],'Gull Rock':[.12,.02,.62,.24],'Cormorant Cliffs':[.1,.05,.8,.05],'Azalea Hills':[.1,.04,.84,.02],'Palmetto Stadium':[.34,.2,.16,0,0,.3]};
// by a course's look. mix: which trees [kind, share, height], dens how thick the woods, own the share of the hole's own trees kept, far clumps out on the dunes, gorse clumps, az azaleas, cyp share of cypresses
const WOODL={auld:{gorse:150},coast:{cyp:.72,cliff:1},links:{gorse:240},dunes:{gorse:90,far:46},pines:{az:1},slough:{mix:[[7,.66,1.2],[0,.24,1.05],[1,.1,1]],dens:1,reeds:1},ridge:{mix:[[2,.97,1.55],[3,.03,1]],dens:.8},kettle:{mix:[[0,.42,1],[1,.26,1.05],[9,.24,1.1],[3,.08,1]],dens:1},crown:{mix:[[8,.42,.62],[0,.58,.62]],dens:.3,own:.42},cliffs:{mix:[[9,.5,.62],[3,.5,.8]],dens:.16,own:.35}};
const WOODC=new WeakMap();
function woodsOf(h){let W=WOODC.get(h);if(W)return W;const crs=COURSES.find(c=>c.holes.includes(h)),K=crs&&WOODL[crs.look]||{},PL=!!K.mix,mix=WOODMIX[crs&&crs.name]||[.4,.2,.2,.2],b=h.box,wet=(p,m)=>h.water.some(w=>inEll({...w,rx:w.rx+m,ry:w.ry+m},p)),off=p=>Math.min(project(h,p).d,dist(p,h.green))-h.tree;W=[];
  // the hole's own trees, then woods further out
  const list=h.trees.filter((t,i)=>!K.own||hRand(h,7100+i)<K.own).map(t=>[t[0],t[1],t[2]]);for(let i=0;i<(h.wild?0:h.nt?260:Math.round(1700*(PL?K.dens:1)));i++){const wide=i>700*(PL?K.dens:1)||h.nt?330:80,p=[b[0]-wide+hRand(h,200+i)*(b[2]-b[0]+2*wide),b[1]-40+hRand(h,2900+i)*(b[3]-b[1]+40+wide)],pr=project(h,p);
    if(pr.d>h.tree+(h.nt?46:i>700?34:9)&&dist(p,h.green)>h.tree+9&&!wet(p,4))list.push([p[0],p[1],3.2+hRand(h,5600+i)*3.4]);}
  // dunes: a few wind-bent clumps of trees well away from play
  if(K.far)for(let i=0;i<K.far*6;i++){const g=Math.floor(i/6),a=[b[0]-190+hRand(h,300+g)*(b[2]-b[0]+380),b[1]-60+hRand(h,400+g)*(b[3]-b[1]+320)],p=[a[0]+(hRand(h,500+i)-.5)*34,a[1]+(hRand(h,900+i)-.5)*24];if(off(p)>58)list.push([p[0],p[1],2.1+hRand(h,5600+i)*1.6]);}
  list.forEach((t,i)=>{let q=hRand(h,8000+i),k=0,tl,r0=t[2]*YM*1.1;
    if(PL){let m=0;while(m<K.mix.length-1&&q>K.mix[m][1])q-=K.mix[m++][1];k=K.mix[m][0];tl=K.mix[m][2]*(k===2?1.2:k===1||k===9?1.12:k===8?.72+hRand(h,8300+i)*.6:1);}
    else{while(k<3&&q>mix[k])q-=mix[k++];if(k===3&&mix.length>4)k=5;if(K.cyp&&hRand(h,8800+i)<K.cyp)k=6;tl=k===6?.86:k===5?1.5:k===2?1.35:k===1?1.12:1;}
    const ht=r0*(2.5+hRand(h,9900+i)*.9)*tl,o=[t[0]*YM,-t[1]*YM,Math.min(r0*1.05,ht*CROWN[k]*1.15),ht,k,hRand(h,12000+i),hRand(h,14000+i)];if(PL)o[11]=['t',i];W.push(o);});
  const bush=(x,y,ht,i,g)=>W.push([x*YM,-y*YM,ht*(.55+hRand(h,23000+i)*.3),ht,4,hRand(h,24000+i),hRand(h,25000+i),,,,,['b',i,g]]);
  // gorse and scrub in clumps on the dunes
  if(K.gorse)for(let i=0;i<K.gorse*3;i++){const g=Math.floor(i/3),a=[b[0]-50+hRand(h,20000+g)*(b[2]-b[0]+100),b[1]-20+hRand(h,21000+g)*(b[3]-b[1]+90)],p=[a[0]+(hRand(h,31000+i)-.5)*7,a[1]+(hRand(h,32000+i)-.5)*7];if(off(p)<4||wet(p,7)||h.ob&&obAt(h,p))continue;bush(p[0],p[1],.8+hRand(h,22000+i)*1.1,i);}
  // azaleas: banks of them at the foot of the pines
  if(K.az)for(let i=0;i<440;i++){const g=Math.floor(i/11),ln=h.len,back=g%4===0,sd=hRand(h,34000+g)<.5?-1:1;let a;
    if(back){const u=pointAt(h,ln).d,t=(hRand(h,33000+g)-.5)*2.6,R=h.tree+5+hRand(h,35000+g)*5;a=[h.green[0]+(u[0]*Math.cos(t)+u[1]*Math.sin(t))*R,h.green[1]+(u[1]*Math.cos(t)-u[0]*Math.sin(t))*R];}
    else{const q=pointAt(h,40+hRand(h,33000+g)*(ln-60)),o=sd*(h.tree+4+hRand(h,35000+g)*6);a=[q.p[0]+q.d[1]*o,q.p[1]-q.d[0]*o];}
    const p=[a[0]+(hRand(h,31000+i)-.5)*13,a[1]+(hRand(h,32000+i)-.5)*8];if(off(p)<1.5||wet(p,4))continue;bush(p[0],p[1],1.3+hRand(h,22000+i)*1.2,i,g);}
  // undergrowth along and inside the tree line
  for(let i=0;i<(h.wild?0:h.nt?420:900);i++){const p=[b[0]-60+hRand(h,20000+i)*(b[2]-b[0]+120),b[1]-30+hRand(h,21000+i)*(b[3]-b[1]+110)],m=off(p);if(m<5||m>60||wet(p,5))continue;const ht=1.1+hRand(h,22000+i)*2.1;
    bush(p[0],p[1],ht*(K.cliff?.62:PL?K.own?.5:.9:1),i);if(!K.cliff&&!PL)W[W.length-1].length=7;}
  // reeds round the ponds, and cypresses standing in the shallows, clear of the line of play
  if(K.reeds)h.water.forEach((w,wi)=>{const N=Math.min(150,Math.round((w.rx+w.ry)*2.2));for(let i=0;i<N;i++){const a=hRand(h,45000+wi*400+i)*6.283,rd=1+(hRand(h,46000+wi*400+i)-.25)*3.4/Math.min(w.rx,w.ry),la=Math.cos(a)*w.rx*rd,al=Math.sin(a)*w.ry*rd,p=[w.x+w.d[0]*al+w.d[1]*la,w.y+w.d[1]*al-w.d[0]*la],pr=project(h,p),dg=dist(p,h.green);
    if(dg<h.gr+8||pr.s<16||pr.d<h.fw+3&&pr.s<h.len-h.gr-6||hRand(h,47000+wi*60+Math.floor(a*6))<.3)continue;const big=i%9===0&&pr.d>h.tree*.8,ht=big?11+hRand(h,48000+i)*6:1+hRand(h,48000+i);W.push([p[0]*YM,-p[1]*YM,ht*(big?CROWN[7]:.5),ht,big?7:10,hRand(h,24000+i),hRand(h,25000+i)]);}});
  // on the cliff coast nothing grows at the very edge
  if(K.cliff&&h.water.length)W=W.filter(t=>{const p=[t[0]/YM,-t[1]/YM];if(wetShaped(h,p))return false;for(let a=0;a<12;a++)for(const d of [2.4,4.8])if(wetShaped(h,[p[0]+Math.cos(a*.5236)*d,p[1]+Math.sin(a*.5236)*d]))return false;return true;});
  WOODC.set(h,W);return W;}

/* With setTrees(true) (the online server) the woods are solid. A ball in flight that meets a trunk bounces off it, and one that goes into a crown or a
   bush gets through only as far as luck allows: about THICK metres of leaves and branches on average. Flights are the ones the page draws: a bend (`b`) seen
   from above and an arc `ap` metres high. Cells of CELL yards list what stands over them, so a flight down an open fairway costs next to nothing. */
let TREES=false;const setTrees=v=>{TREES=!!v;};
const CELL=3,THICK=[1.7,1.7,2.2,1.3,.9,1.4,1.5,2.2,.5,2,6],WGRID=new WeakMap(),apexOf=(k,d)=>Math.min(k==='chip'?14:38,d*YM*(k==='chip'?.22:.16)),arc=f=>Math.sin(Math.PI*Math.pow(f,1.25));
function gridOf(h){let G=WGRID.get(h);if(G)return G;const T=woodsOf(h).filter(t=>t[4]!==10&&Math.min(project(h,[t[0]/YM,-t[1]/YM]).d,dist([t[0]/YM,-t[1]/YM],h.green))<h.tree+62),x0=h.box[0]-70,y0=h.box[1]-60,w=Math.ceil((h.box[2]-h.box[0]+140)/CELL),n=Math.ceil((h.box[3]-h.box[1]+130)/CELL),C=new Array(w*n),far=new Uint8Array(w*n);let top=0;
  // what a tree stands on, and so how high its branches and its top are
  const S=LAND&&LAND(h),L=T.map(t=>{const x=t[0]/YM,y=-t[1]/YM,g=S&&S.h?S.h(x,y):null;top=Math.max(top,t[3]);return{x,y,r:t[2]/YM*.9,g,ht:t[3],lo:t[3]*CROWNLO[t[4]],k:t[4],tr:t[4]===4?0:Math.max(.16,t[3]*(t[4]===8?.03:.019))/YM};});
  for(const t of L){const a=Math.floor((t.x-t.r-x0)/CELL),b=Math.floor((t.x+t.r-x0)/CELL),c=Math.floor((t.y-t.r-y0)/CELL),d=Math.floor((t.y+t.r-y0)/CELL);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)if(i>=0&&j>=0&&i<w&&j<n){(C[j*w+i]??=[]).push(t);}
    for(let j=c-3;j<=d+3;j++)for(let i=a-3;i<=b+3;i++)if(i>=0&&j>=0&&i<w&&j<n)far[j*w+i]=1;}
  G={C,far,x0,y0,w,n,top,L,S};WGRID.set(h,G);return G;}
const groundAt=(G,p)=>G.S&&G.S.h?G.S.h(p[0],p[1]):0;
// is there anything to hit anywhere near this line, while the ball is low enough to hit it?
function woodsNear(G,a,b,ap){const d=dist(a,b),n=Math.ceil(d/8);for(let i=0;i<=n;i++){const f=i/n,x=Math.floor((a[0]+(b[0]-a[0])*f-G.x0)/CELL),y=Math.floor((a[1]+(b[1]-a[1])*f-G.y0)/CELL);if(x>=0&&y>=0&&x<G.w&&y<G.n&&G.far[y*G.w+x]&&ap*arc(f)<G.top+12)return true;}return false;}
// how much of a crown there is at height y (0 to 1 of its full width)
const crownAt=(k,v)=>k===3?1-v*.95:k===2||k===9||k===7?Math.sqrt(Math.max(0,1-v*v*.94)):k===4?Math.sqrt(Math.max(0,1-v*v)):Math.sqrt(Math.max(0,1-Math.pow(2*v-.9,2)*.82));
/* Follow a flight from a to b. With `luck` (metres of branches he gets away with) it gives the first thing hit, or null; without it, the chance (0 to 1) of getting through. */
function fly(h,a,b,ap,bend,luck,step){const G=gridOf(h),d=dist(a,b);if(d<1)return luck===undefined?1:null;const ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,cx=(a[0]+b[0])/2-uy*bend*d,cy=(a[1]+b[1])/2+ux*bend*d,n=Math.ceil(d/(step||1)),ga=groundAt(G,a),gb=groundAt(G,b),sl=d/n*YM;let thru=0,px=a[0],py=a[1],hz=-1;
  for(let i=1;i<=n;i++){const f=i/n,q=1-f,x=q*q*a[0]+2*q*f*cx+f*f*b[0],y=q*q*a[1]+2*q*f*cy+f*f*b[1],ci=Math.floor((x-G.x0)/CELL),cj=Math.floor((y-G.y0)/CELL),L=ci>=0&&cj>=0&&ci<G.w&&cj<G.n?G.C[cj*G.w+ci]:null;
    if((luck!==undefined||ap&&ap<5)&&G.S&&f>.04&&f<.93&&(i%4===0||step===4)){const z=ga+(gb-ga)*f+ap*Math.sin(Math.PI*f);/* it climbs away quicker than it's drawn */if(z<groundAt(G,[x,y])-.5)return luck===undefined?0:{p:[x,y],z:0,f,k:'hill'};}
    if(L){const z=ga+(gb-ga)*f+ap*arc(f);for(const t of L){const y0=t.g===null?ga+(gb-ga)*f:t.g,v=z-y0;if(v>t.ht||v<-1)continue;
      const dx=t.x-px,dy=t.y-py,ex=x-px,ey=y-py,e2=ex*ex+ey*ey||1e-9,u=clamp((dx*ex+dy*ey)/e2,0,1),m=Math.sqrt((dx-ex*u)**2+(dy-ey*u)**2);
      if(t.tr&&m<t.tr*(1-.6*Math.max(0,v)/t.ht)+.03){if(luck===undefined)return 0;const s=Math.sign(dx*ey-dy*ex)||1;return{p:[px+ex*u,py+ey*u],z:Math.max(0,v),f:(i-1+u)/n,k:'trunk',side:s*Math.min(1,m/t.tr),t};}
      if(v>=t.lo-.1){const c=t.r*crownAt(t.k,clamp((v-t.lo)/(t.ht-t.lo),0,1)),md=Math.sqrt((t.x-x)**2+(t.y-y)**2);if(md<c){thru+=sl/THICK[t.k]*(1.25-.5*md/c);if(luck!==undefined&&thru>luck)return{p:[x,y],z:Math.max(0,v),f,k:t.k===4?'bush':'limb',t};}}}}
    px=x;py=y;}
  return luck===undefined?Math.exp(-thru):null;}
// a ball never comes to rest in a trunk or the middle of a bush: nudge it clear
function clearOf(h,p){const G=gridOf(h);for(let i=0;i<4;i++){const L=G.C[Math.floor((p[1]-G.y0)/CELL)*G.w+Math.floor((p[0]-G.x0)/CELL)];let m=null;if(L)for(const t of L){const R=t.k===4?t.r*.95+.35:t.tr+.7,d=dist(p,[t.x,t.y]);if(d<R){const a=d>.05?[(p[0]-t.x)/d,(p[1]-t.y)/d]:[1,0];m=[t.x+a[0]*(R+.05),t.y+a[1]*(R+.05)];break;}}if(!m)return p;if(lieAt(h,m)==='water'||lieAt(h,m)==='ob')return p;p=m;}return p;}
/* What a ball does after hitting something: off a trunk it can go anywhere, mostly back; a branch either clips it on its way or drops it straight down; a bush
   swallows it. `b` is where it was going to pitch. Gives where it finishes. */
function rebound(h,a,b,hit,low){const d=dist(a,b),u=[(b[0]-a[0])/d,(b[1]-a[1])/d],left=d*(1-hit.f),pace=clamp(left/120+.25,.25,1.25),turn=(g,l)=>{const c=Math.cos(g),s=Math.sin(g);return[hit.p[0]+(u[0]*c+u[1]*s)*l,hit.p[1]+(u[1]*c-u[0]*s)*l];};let to,say;
  if(hit.k==='hill'){to=turn(0,1+R()*2);say='It runs into the hill and stops.';}
  else if(hit.k==='trunk'){const s=Math.abs(hit.side),g=(s>.8?.5+R()*.7:2.2+R()*.9-s*.9)*(Math.sign(hit.side)||1),l=(s>.8?8+R()*22:4+R()*16)*pace;to=turn(g,l);say=s>.8?pick(['Glances off a tree trunk.','Clips a tree trunk and kicks sideways.']):pick(['Hits a tree trunk and comes back.','Smacks a tree and bounces off.']);}
  else if(hit.k==='bush'){to=turn((R()-.5)*2,R()*1.2);say='It catches a bush and drops.';}
  else if(!low&&R()<.3){to=turn(gauss()*.16,left*(.2+R()*.5));say=pick(['Clips a branch and comes up short.','Catches a few leaves on the way.']);}
  else{to=turn(gauss()*.8,(1+R()*7)*pace);say=pick(['Hits a branch and drops straight down.','Into the branches, and down it comes.','The tree knocks it down.']);}
  // it can meet another tree on the way down
  const l=dist(hit.p,to);if(l>2){const G=gridOf(h),n=Math.ceil(l);for(let i=2;i<=n;i++){const p=lerp(hit.p,to,i/n),z=hit.z*(1-(i/n)**2),L=G.C[Math.floor((p[1]-G.y0)/CELL)*G.w+Math.floor((p[0]-G.x0)/CELL)];if(L&&L.some(t=>t!==hit.t&&(dist(p,[t.x,t.y])<t.tr+.5||z>=t.lo&&z<t.ht&&dist(p,[t.x,t.y])<t.r*.55))){to=p;break;}}}
  return{to:clearOf(h,to),say};}

const MAJOR_AT={'The National Open':5,'The Links Championship':6,"The Players' Cup":7,'The Crown Jewel':8};

/* ---- shots ---- */
const LIE={tee:{c:1,a:1},fairway:{c:.9,a:1},fringe:{c:.9,a:1},green:{c:.9,a:1},rough:{c:.84,a:1.3},sand:{c:.72,a:1.5},trees:{c:.5,a:1.7},fescue:{c:.66,a:1.55}};
// with solid trees a lie in the woods is only pine straw and twigs: it's what stands in the way that costs him
const LIEW={c:.74,a:1.5},lieOf=l=>TREES&&l==='trees'?LIEW:LIE[l];
const NOEQ={s:0,m:0,l:0},c5=v=>clamp(v,5,99);
/* A caddy (eq.x, levels 0-3, online only) lifts the mental game on the course: course management, nerve, composure, bounce-back and riding a hot streak. */
const CADDY=1.5,mentalOf=(g,k)=>Math.min(99,g.sk[k]+((g.eq&&g.eq.x)||0)*CADDY);
// his power with better woods: +1.5 a club level, like every other shot, and never past 99
const powOf=g=>Math.max(g.sk.pow,Math.min(99,g.sk.pow+((g.eq&&g.eq.l)||0)*1.5));
const driveDist=g=>205+powOf(g)*.95;
/* Everything that moves a golfer off his ratings for one hole: form, mood, streaks, time of day, legs, pressure, confidence, equipment. */
function effective(g,st,ctx){
  const sk=g.sk,eq=g.eq||NOEQ;
  const adj=st.form+st.mood*10+(st.run>=2?2+mentalOf(g,'momentum')*.06:st.run<=-2?-(8-mentalOf(g,'mental')*.06):0)+st.timeAdj-(g.fatigue||0)*.07+(ctx.pressure?(mentalOf(g,'clutch')-50)/50*6:0)+(g.conf||0);
  return{s:adj+eq.s*1.5,m:adj+eq.m*1.5,l:adj+eq.l*1.5,mood:st.mood};
}
function swing(g,e,from,target,lie,wind,mc,low){
  const sk=g.sk,D=driveDist(g),L=Math.max(1,dist(from,target)),lf=lieOf(lie).a*(low?.75:1);
  let type,aS,dS,wS;
  if(L>.78*D){type='l';aS=dS=c5(sk.lacc+e.l);wS=sk.wind;}
  else if(L<.5*D){type='w';aS=dS=c5(sk.wedge+e.s);wS=sk.wind;}
  else{type='m';aS=c5(sk.iacc+e.m);dS=c5(sk.idist+e.m);wS=sk.iwind;}
  const wk=1.6-wS*.012,wf=1+wind.mph/50*wk;
  const aSd=(type==='l'?7.6-.056*aS:6.4-.048*aS)*lf*wf,dSd=(type==='l'?.07-.0004*dS:.075-.0005*dS)*lf;
  const gA=gauss(),gD=gauss();let ang=gA*aSd,df=1+gD*dSd,mis=null;
  if(!mc){const pm=clamp((.065-.0005*aS)*lf+(e.mood<0?-e.mood*.04:0),.005,.25);
    if(R()<(low?pm*.5:pm)){if(R()<.5){df*=.5+R()*.3;mis='chunk';}else{ang=(R()<.5?-1:1)*(aSd*2.2+4+R()*5);mis='wild';}}}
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
  if(lie==='fescue')return base+.5*risk;
  if(lie==='water')return base+1.3*risk;
  if(lie==='ob')return base+2.1*risk;
  return base;
}

// how much he fears trouble: his temperament, his mood and where he stands
function riskOf(g,st,ctx){const iq=mentalOf(g,'iq');let risk=Math.exp(-(g.agg||0)*.6*(1-iq/100));
  if(st.mood<-.4&&mentalOf(g,'mental')<45)risk*=.6;
  if(ctx.sit==='chase')risk*=1-.4*iq/100;else if(ctx.sit==='protect')risk*=1+.6*iq/100;
  return risk;}
// where he might aim: the flag and the green if he can reach, points down the fairway, straight at it as far as he can
function targetsOf(h,pos,lie,mc){const c=[],d=dist(pos,h.pin);
  if(d<=mc*1.03){c.push(h.pin,lerp(h.pin,h.green,.5),h.green);}
  const pr=project(h,pos);
  for(const f of[1,.9,.8,.68,.55]){const s=pr.s+mc*f;if(s<h.len-h.gr-25)c.push(pointAt(h,s).p);}
  if(d>mc){c.push(lerp(pos,h.pin,mc/d),lerp(pos,h.pin,mc*.85/d));}
  if(h.cut&&lie==='tee')c.push(...h.cut); // the bold line across the corner: he takes it on if it looks worth it to him
  if(!c.length)c.push(h.green);
  return c;}
/* He picks his own target. Intelligence sets how well he reads the options and whether he adapts to the leaderboard;
   a golfer who doesn't think just follows his natural lean toward attacking or playing safe. */
function chooseTarget(g,e,h,pos,lie,wind,st,ctx){
  const iq=mentalOf(g,'iq'),mc=driveDist(g)*lieOf(lie).c,risk=riskOf(g,st,ctx);
  const n=Math.round(4+iq*.1),noise=(1-iq/100)*.3,c=targetsOf(h,pos,lie,mc);
  let best=c[0],bc=1e9;
  for(let t of c){const lean=h.cut&&h.cut.includes(t)?.32*(g.agg||0)+(driveDist(g)-275)*.004:0,L=dist(pos,t);if(L>mc)t=lerp(pos,t,mc/L);let s=0;for(let i=0;i<n;i++)s+=cost(h,swing(g,e,pos,t,lie,wind,1).p,risk);s=s/n+gauss()*noise-lean;if(s<bc){bc=s;best=t;}}
  return best;
}
/* ---------- playing with solid trees ----------
   plan() is what a real golfer works out standing over the ball. In the open it's his usual target. If something is in the way, or he's in the woods, he weighs up
   going through a gap, going high over the top with a short enough shot, and punching out low under the branches in any direction, each by what it's likely to leave
   him and by his chance of getting through. A bold golfer fancies his chances more; one who has just hit a tree plays safe. Gives {t, how: 'low'|'high'|'gap', ap(carry)}. */
const LOWAP=c=>clamp(c*YM*.035,.5,3),HIGHAP=c=>Math.min(34,Math.max(apexOf('full',c),c*YM*.3)),LOWC=.58,turnBy=(a,b,deg)=>{const g=deg*Math.PI/180,c=Math.cos(g),s=Math.sin(g),x=b[0]-a[0],y=b[1]-a[1];return[a[0]+x*c+y*s,a[1]+y*c-x*s];};
function plan(g,e,h,pos,lie,wind,st,ctx,burnt){
  const G=gridOf(h);if(lie!=='trees'){const t=chooseTarget(g,e,h,pos,lie,wind,st,ctx),ap=apexOf('full',dist(pos,t));if(!woodsNear(G,pos,t,ap)||fly(h,pos,t,ap,0,undefined,2)>.75)return{t};}
  const iq=mentalOf(g,'iq'),D=driveDist(g),mc=D*lieOf(lie).c,risk=Math.max(burnt?1.6:.45,riskOf(g,st,ctx)),noise=(1-iq/100)*.12,here=cost(h,pos,1)+.12,sd=(6.2-.046*c5(g.sk.iacc+e.m))*lieOf(lie).a;let best=null;
  const ways=[-1.1,0,1.1],wt=[.28,.44,.28],weigh=(t,ap,how,k)=>{let v=0,ok=0;ways.forEach((o,i)=>{const q=turnBy(pos,t,o*sd*k),c=how==='low'?lerp(pos,q,LOWC):q;let p=fly(h,pos,c,ap,0,undefined,2);if(how==='low'&&p>.1)p*=fly(h,c,q,0,0,undefined,2);ok+=wt[i]*p;p=Math.pow(p,risk);v+=wt[i]*(p*cost(h,q,risk)+(1-p)*here);});v+=gauss()*noise;if(!best||v<best.v)best={v,ok,t,how};};
  for(let t of targetsOf(h,pos,lie,mc)){let L=dist(pos,t);if(L>mc){t=lerp(pos,t,mc/L);L=mc;}if(L<12)continue;weigh(t,apexOf('full',L),'gap',1);if(L>=30&&L<D*.62)weigh(t,HIGHAP(L),'high',1.1);}
  if(lie!=='tee'){const A=[],a0=R()*.2;for(let i=0;i<30;i++){const a=a0+i*.20944,u=[Math.sin(a),Math.cos(a)];for(const L of [12,20,30,44,62,86,115,150]){if(L>D*.6)break;const t=[pos[0]+u[0]*L,pos[1]+u[1]*L],c=lerp(pos,t,LOWC);let p=fly(h,pos,c,LOWAP(L*LOWC),0,undefined,2);if(p>.3)p*=fly(h,c,t,0,0,undefined,2);if(p<.3)break;p=Math.pow(p,risk);A.push([p*cost(h,t,risk)+(1-p)*here,t,L]);}}
    A.sort((x,y)=>x[0]-y[0]);for(const [,t,L] of A.slice(0,6))weigh(t,LOWAP(L*LOWC),'low',.75);}
  return best||{t:h.green};}
// round the green: a normal chip, a high one over a bush or a low one under the branches; null if nothing will get there
function chipPlan(h,pos,lie){const d=dist(pos,h.pin),a=apexOf('chip',d),G=gridOf(h);if(d<2||!woodsNear(G,pos,h.pin,a))return{ap:0,how:''};let best=null;for(const [ap,how,w] of [[a,'',1],[Math.min(16,a*1.9),'high',.93],[Math.min(2,a*.3),'low',.9]]){const p=fly(h,pos,h.pin,ap,0,undefined,1)*w;if(!best||p>best.p)best={p,ap:how?ap:0,how};}return best.p>=.55?best:null;}
function chip(g,e,from,h,lie){
  const d=dist(from,h.pin),sk=c5((lie==='sand'?g.sk.bunker:d>20?g.sk.pitch:g.sk.chip)+e.s),lf={sand:1.7,rough:1.3,trees:TREES?1.35:1.6,fescue:1.55}[lie]||1;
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
/* The bank round an island green (online) is shaved: a ball that stops on it runs down into the water, all but once in ISL_LUCK. The bunker catches whatever runs into it.
   `run` is runOut's roll, if it had one; gives the same kind of thing with the roll carried on. */
const ISL_LUCK=20;
function islandRoll(h,from,land,run){
  if(!h.isl||!SHAPED||lieAt(h,land)!=='fringe'||R()*ISL_LUCK<1)return null;
  const r1=v=>Math.round(v*10)/10,g=h.green,L=dist(from,land)||1,u=[(land[0]-from[0])/L,(land[1]-from[1])/L],a=dist(land,g)||1,o=[(land[0]-g[0])/a,(land[1]-g[1])/a];
  let q=[o[0]+u[0]*.35,o[1]+u[1]*.35];const m=Math.hypot(q[0],q[1])||1;q=[q[0]/m,q[1]/m];if(q[0]*o[0]+q[1]*o[1]<.5)q=o; // down the bank, still leaning the way it was going
  let rl=run&&run.rl?run.rl.slice():null,rt=run&&run.rl?run.rt:0;
  if(!rl){let b=Math.min(5,L*.2);while(b>.3&&lieAt(h,[land[0]-u[0]*b,land[1]-u[1]*b])==='water')b*=.6;rl=[];for(let i=0;i<=4;i++){const f=1-Math.pow(1-i/4,1.6);rl.push([r1(land[0]-u[0]*b*(1-f)),r1(land[1]-u[1]*b*(1-f))]);}rt=1.2;}
  const dt=rt/(rl.length-1);let p=land,d=0,t=0,wet=null,sank=0;
  for(let i=0;i<80;i++){t+=.05;const s=.7*t+.8*t*t;d=s;p=[land[0]+q[0]*d,land[1]+q[1]*d];const l=lieAt(h,p);if(l==='sand')break;if(l==='water'){if(!wet){wet=1;sank=d+1.3;}if(d>=sank)break;}}
  const T=t,n=Math.max(2,Math.round(T/dt));for(let i=1;i<=n;i++){const x=i/n*T,s=Math.min(d,.7*x+.8*x*x);rl.push([r1(land[0]+q[0]*s),r1(land[1]+q[1]*s)]);}
  p=rl[rl.length-1];if(!wet)return {p,rl,rt:r1(rt+n*dt),say:'',wet:null};
  const k=Math.min(a,h.isl-1.5);return {p,rl,rt:r1(rt+n*dt),say:'',wet:[g[0]+o[0]*k,g[1]+o[1]*k]}; // he drops back up on the bank
}
function fullText(g,h,from,lieFrom,to,lieTo,mis,L,rolled,how){
  const club=clubName(g,L,lieFrom),d0=Math.round(dist(from,h.pin)),carry=Math.round(dist(from,to));
  const pre=lieFrom==='tee'&&h.par>3?`${club} off the tee, ${carry} yards.`:how==='low'?`Punches out under the branches, ${carry} yards.`:how==='high'?`${club} from ${d0} yards. Goes up over the trees.`:how==='gap'?`${club} from ${d0} yards. Takes on the gap.`:lieFrom==='trees'?`Punches out from the trees.`:`${club} from ${d0} yards.`;
  let post;const ft=Math.round(dist(to,h.pin)*3);
  switch(lieTo){
    case'green':post=ft<=6?`Stuffs it to ${ft} feet.`:ft<=22?`On the green, ${ft} feet away.`:`Finds the green, ${ft} feet out.`;break;
    case'fairway':post=mis==='chunk'?'Catches it heavy but stays in the fairway.':pick(['Finds the fairway.','Splits the fairway.','In the short grass.']);break;
    case'fringe':post=h.isl&&SHAPED?pick(['Clings to the bank. How did that stay up?','Stops on the bank, inches from the water. Lucky!']):'Just on the fringe.';break;
    case'rough':post=mis==='chunk'?'Catches it heavy. Short, in the rough.':pick(['Drifts into the rough.','Settles in the rough.']);break;
    case'sand':post=dist(to,h.green)<h.gr+18?'Finds the greenside bunker.':'Catches the fairway bunker.';break;
    case'trees':post=mis==='wild'?'Sprays it deep into the trees.':'Runs into the trees.';break;
    case'fescue':post=mis==='wild'?'Sprays it deep into the long grass.':'Runs into the long grass.';break;
    case'water':post=rolled?pick(['Rolls on down the bank and into the water.','It keeps rolling, and it\u2019s in the water.','Trickles over the edge into the water.']):'Splash. That one is wet.';break;
    case'ob':post=h.obt&&h.obt[inRect(h.ob[0],to)?0:1]||'Over the wall and out of bounds.';break;
    default:post='Safely in play.';
  }
  // over the buildings and safely back to earth
  if(h.over&&lieFrom==='tee'&&lieTo!=='ob'){let k=0;for(let t=.2;t<.7;t+=.02)if(inRect(h.over,lerp(from,to,t)))k++;if(k>2)post=pick(['Takes it right over the sheds!','Over the corner of the hotel!','Cuts the corner, over the rooftops!'])+' '+post;}
  return pre+' '+post;
}

/* ---------- the run-out ----------
   Where there is land (the server gives the engine the real shape of each hole; the solo game has none), a full shot that comes down short of the
   green rolls over it: kicked by the slope it lands on, on and on down a hill, up short against one, and never coming to rest on a slope too steep
   for the grass to hold a ball. On level ground it finishes exactly where the swing sent it. Everything in yards and seconds; TURFMU is how hard
   each lie slows a ball, which is also the steepest slope it will sit on. The path it took is kept with the shot (`rl`, equal steps of time over
   `rt` seconds) so the page draws what happened. */
const BANKV=4.2; // yards a second at the water's edge: anything quicker goes in
let LAND=null;const setLand=f=>{LAND=f;};
const TURFMU={fairway:.1,tee:.1,fringe:.13,green:.15,rough:.25,trees:.42,fescue:.42,sand:1,water:1},RUNB=.012,RUNG=10.72;
const runOf=(club,a)=>/^Driver/.test(club)?13+a*13:/wood/.test(club)?9+a*8:/Hybrid/.test(club)?6+a*7:/^[45]-iron/.test(club)?4+a*6:/^[67]-iron/.test(club)?2+a*5:1.5+a*3.5;
function runOut(h,from,to,club,lieFrom,low){
  const S=LAND&&LAND(h),end=lieAt(h,to);if(!S||end==='green'||end==='sand'||end==='water'||end==='ob')return null;
  const L=dist(from,to);if(L<(low?6:20))return null;const ux=(to[0]-from[0])/L,uy=(to[1]-from[1])/L;
  let r=runOf(club,R())*(end==='rough'?.6:end==='trees'||end==='fescue'?.25:1)*(lieFrom==='tee'||lieFrom==='fairway'||lieFrom==='fringe'?1:1.15);r=Math.min(r,L*.3);if(low)r=L*(1-LOWC)*(end==='trees'||end==='fescue'?.8:1);
  for(let i=0;i<6;i++){const l=lieAt(h,[to[0]-ux*r,to[1]-uy*r]);if(l!=='water'&&l!=='sand'&&l!=='ob')break;r=i===5?0:r*.6;}
  // the speed it lands with: what carries it exactly to `to` over level ground
  let v=0;for(let s=0;s<r;s+=.5){const m=TURFMU[lieAt(h,[to[0]-ux*s,to[1]-uy*s])]||.25;v=Math.sqrt(v*v+RUNG*(m+RUNB*v));}
  let wet=null,x=to[0]-ux*r,y=to[1]-uy*r,vx=ux*v,vy=uy*v,lie=end,far=9,t=0,gone=0;const P=[[x,y]],dt=.05;
  const near=q=>[[.7,0],[-.7,0],[0,.7],[0,-.7]].some(o=>lieAt(h,[q[0]+o[0],q[1]+o[1]])==='water');
  for(;t<16;t+=dt){
    if(far>=1){lie=lieAt(h,[x,y]);far=0;if(lie==='sand')break;}
    const s=S(x,y).map(q=>q*.85),mu=TURFMU[lie]+(gone>55?.004*(gone-55):0),sp=Math.hypot(vx,vy),sl=Math.hypot(s[0],s[1]);
    if(sp<.3&&sl<=mu)break;
    let ax=-s[0]*RUNG,ay=-s[1]*RUNG;const f=(mu+RUNB*sp)*RUNG*dt;
    vx+=ax*dt;vy+=ay*dt;const q=Math.hypot(vx,vy);if(q<=f){if(sl<=mu){break;}vx=vy=0;const k=(sl-mu)*RUNG*dt/sl;vx=-s[0]*k;vy=-s[1]*k;}else{vx*=(q-f)/q;vy*=(q-f)/q;}
    const nx=x+vx*dt,ny=y+vy*dt;if(h.water.length||h.ob){const l=lieAt(h,[nx,ny]);if(l==='ob')break; // a wall holds it
      if(l==='water'&&Math.hypot(vx,vy)<BANKV){while(P.length>4&&near(P[P.length-1]))P.pop();break;} // a slow one hangs up in the long grass on the bank
      if(l==='water'){ // over the edge and in: on a yard or so to where it sinks. He drops a couple of yards back from where it went over
        let b=P.length-1;while(b>0&&Math.hypot(P[b][0]-nx,P[b][1]-ny)<2)b--;const q=Math.hypot(vx,vy)||1;wet=P[b];for(const k of [1.6,1,.5,.25,0]){const e=[nx+vx/q*k,ny+vy/q*k].map(v=>Math.round(v*10)/10);if(k&&lieAt(h,e)!=='water')continue;const m=Math.max(4,Math.ceil(k/(q*dt)));for(let i=1;i<=m;i++)P.push([x+(e[0]-x)*i/m,y+(e[1]-y)*i/m]);t+=m*dt;break;}
        break;}}
    const d=Math.hypot(vx,vy)*dt;x=nx;y=ny;far+=d;gone+=d;P.push([x,y]);
  }
  if(P.length<4)return {p:to};
  const n=Math.min(24,Math.max(6,Math.ceil(P.length*dt/.35))),r1=v=>Math.round(v*10)/10,rl=[];for(let i=0;i<=n;i++){const q=P[Math.round(i/n*(P.length-1))];rl.push([r1(q[0]),r1(q[1])]);}
  // what the slope did to it, in words, when it did a lot
  const dx=rl[n][0]-to[0],dy=rl[n][1]-to[1],on=dx*ux+dy*uy,side=dx*uy-dy*ux,say=wet?'':on>14?'The slope takes it on.':on<-9?'It dies into the hill.':Math.abs(side)>9?`The slope takes it ${side>0?'right':'left'}.`:'';
  return {p:rl[n],rl,rt:r1(P.length*dt),say,wet};
}

// ctx.duo: two golfers sharing one ball ([{g,st},{g,st}], the first tees off), hitting in turn; each shot then says who played it (by)
// ctx.scr: a scramble, two golfers ([{g,st},{g,st}]) who both hit every shot and carry on from the better one
function playHole(g,st,h,ctx){
  const duo=ctx.duo,scr=ctx.scr,two=duo||scr,fx=two&&two.map(x=>effective(x.g,x.st,ctx)),e0=two?null:effective(g,st,ctx),shots=[];let turn=0;
  let B={pos:[0,0],lie:'tee',n:0,putts:0,wet:0,holeOut:false};
  for(let guard=0;guard<40;guard++){
    if(B.n>=10){shots.push({k:'pick',from:B.pos,to:B.pos,text:'Picks up. Mark it a 10.',...(two?{by:two[0].g.id}:{})});break;}
    let b;
    if(scr){const C=two.map((x,i)=>({...stroke(x.g,x.st,fx[i],h,B,ctx),i}));b=C.sort((x,y)=>scrLeft(x,h)-scrLeft(y,h))[0];b.shots=b.shots.map(o=>({...o,by:two[b.i].g.id}));
      const l=C[1],q=l.shots[0];if(!l.done&&!(q.k==='putt'&&dist(B.pos,h.pin)*3<5))b.shots[0].alt={by:two[l.i].g.id,k:q.k,to:q.to,text:q.text};} // the partner's ball, for the page to show (not from tap-in range)
    else if(duo){const x=turn++%2;b=stroke(duo[x].g,duo[x].st,fx[x],h,B,ctx);b.shots=b.shots.map(o=>({...o,by:duo[x].g.id}));}
    else b=stroke(g,st,e0,h,B,ctx);
    shots.push(...b.shots);B=b;if(b.done)break;
  }
  return{score:B.n,shots,putts:B.putts,wet:B.wet,holeOut:B.holeOut};
}
/* Shootout contests: closest to the pin on the course's two longest par 3s, both rounds, and longest drive on two par 5s a round (the other two in
   round 2, where a course has more than two). Tee shots only: the ball must finish on the green, or in the fairway. Page and server share these. */
/* Last Man Standing (Tuesday's special): one round, and after every hole the worst score on it goes home. Level for worst: the higher total goes; still
   level: a chip-off, farthest from the hole goes. A full field of 19 loses one a hole and is down to one man after the 18th; a bigger one loses two on the first holes. */
const LMS='Last Man Standing',LMS_N=19,LMS_CI=7,LMS_PAY=[7,4.5,3.5,2.5,2,1.75,1.5,1.25,1]; // prizes as times the entry, first place down
// The last three play the 17th and 18th together, as a group on screen, so those two holes last longer (events.late_min minutes a round) and each has a
// break of break_s seconds before it. Events without late_min have no group. lmsT = seconds from the start to hole h's first tee shot; lmsEnd = to the finish.
const LMS_G=16,lmsGrp=e=>!!e&&e.type===LMS&&!!Number(e.late_min),lmsPer=e=>(Number(e.break_s)||0)+e.late_min*60/18;
const lmsT=(e,h)=>h<LMS_G?h*e.round_min*60/18:LMS_G*e.round_min*60/18+(h-LMS_G)*lmsPer(e)+(Number(e.break_s)||0),lmsEnd=e=>LMS_G*e.round_min*60/18+(18-LMS_G)*lmsPer(e);
const lmsOuts=(left,h,H)=>left<2?0:Math.ceil((left-1)/(H-h));
// knocks out whoever goes on the hole just played (`out` is simHole's result). Gives [{h,id,s,w,c}]: s his score, w how it was settled (s score, t total, c chip-off), c the chips in feet
function lmsKnock(ev,out){
  const L=[],H=ev.course.holes.length;let A=ev.players.filter(p=>!p.cut);
  for(let k=lmsOuts(A.length,ev.hole,H);k>0;k--){
    const sc=p=>out.get(p).score,m=Math.max(...A.map(sc));let T=A.filter(p=>sc(p)===m),w='s',c=null;
    if(T.length>1){w='t';const t=Math.max(...T.map(p=>p.st.toPar));T=T.filter(p=>p.st.toPar===t);}
    if(T.length>1){w='c';c=T.map(p=>[p,Math.max(.4,(17-p.g.sk.chip*.13)*Math.sqrt(-1.2*Math.log(1-R()*.999)))]).sort((a,b)=>b[1]-a[1]);T=[c[0][0]];c=c.map(([p,f])=>[p.g.id,Math.round(f*10)/10]);if(c[0][1]===c[1][1])c[0][1]=Math.round((c[0][1]+.1)*10)/10;}
    const p=T[0];p.cut=true;p.evPar+=p.st.toPar;p.rounds.push(p.st.total);A=A.filter(x=>x!==p);L.push({h:ev.hole,id:p.g.id,s:m,w,...(c?{c}:{})});}
  return L;
}
// chances from here: list of {r: rating, cur: total so far}, `h` holes played of `H`. win = last man, top = one of the last `K`
function lmsProbs(list,h,H,N,K){
  const n=list.length,mean=avg(list.map(x=>x.r)),mu=list.map(x=>-(x.r-mean)*ODDS.k),sd=Math.sqrt(ODDS.v),win=new Array(n).fill(0),top=new Array(n).fill(0),out=new Uint8Array(n),tot=new Float64Array(n);
  for(let s=0;s<N;s++){let left=n;out.fill(0);for(let i=0;i<n;i++){tot[i]=list[i].cur;if(left<=K)top[i]++;}const f=mu.map(m=>m+gauss()*ODDS.f);
    for(let j=h;j<H&&left>1;j++){const v=[];for(let i=0;i<n;i++)if(!out[i]){v[i]=Math.round(f[i]+gauss()*sd);tot[i]+=v[i];}
      for(let k=lmsOuts(left,j,H);k>0;k--){let b=-1e9,bi=0;for(let i=0;i<n;i++)if(!out[i]){const x=v[i]*1e3+tot[i]+R()*.9;if(x>b){b=x;bi=i;}}out[bi]=1;left--;if(left===K)for(let i=0;i<n;i++)if(!out[i])top[i]++;}}
    for(let i=0;i<n;i++)if(!out[i])win[i]++;}
  return {win:win.map(x=>(x+.15)/(N+.15*n)),top:top.map(x=>(x+.15)/(N+.3))};
}
function conHoles(C,r){const H=C.holes.map((h,i)=>({h:i,par:h.par,len:h.len})),p3=H.filter(x=>x.par===3).sort((a,b)=>b.len-a.len||a.h-b.h).slice(0,2),p5=H.filter(x=>x.par===5),ld=p5.length>3?p5.filter((_,i)=>i%2===r%2):p5;
  return [...p3.map(x=>({r,h:x.h,k:'ctp'})),...ld.slice(0,2).map(x=>({r,h:x.h,k:'ld'}))].sort((a,b)=>a.h-b.h);}
// what a tee shot is worth in a contest: feet from the hole, or yards off the tee; null if it doesn't count
const conShot=(h,k,s)=>!s||s.k==='drop'||s.k==='pick'?null:k==='ctp'?(s.holed?0:lieAt(h,s.to)==='green'?dist(s.to,h.pin)*3:null):lieAt(h,s.to)==='fairway'?dist(s.from,s.to):null;
// roughly how many shots a side has used and still needs, to pick the better ball in a scramble
const scrLeft=(b,h)=>{if(b.done)return b.n-1;const d=dist(b.pos,h.pin);return b.n+(b.lie==='green'?1+Math.min(1.15,Math.pow(d*3/28,.75)*.62):2+d/190+({fairway:0,fringe:-.35,rough:.18,sand:.4,fescue:.45,trees:.55,tree:.55}[b.lie]??.25));};
/* Does this flight hit anything? If so gives where the ball ends up and what to say, and puts the hit in `x` for the page: tr = {p where, z how high above the ground there,
   f how far along its flight, L where it was going, k what it hit}; b is the bend of the flight, kept whenever there's something near enough for it to matter. */
function solid(h,a,b,ap,kind,straight,x,low){const r1=v=>Math.round(v*10)/10,r3=v=>Math.round(v*1000)/1000,G=gridOf(h),near=woodsNear(G,a,b,ap);let bend=r3((R()-.5)*(kind==='chip'?.06:straight?.02:h.over?.04:.22));const luck=-Math.log(1-R()*.9999);
  let hit=fly(h,a,b,ap,near?bend:0,luck,near?1:4);if(hit&&!straight&&kind==='full'&&hit.k!=='hill'&&R()<.7){const q=fly(h,a,b,ap,-bend,luck);if(!q){hit=null;bend=-bend;}} // he shapes it the other way round the tree
  if(near)x.b=bend;if(!hit)return null;x.b=near?bend:0;const o=rebound(h,a,b,hit,low);x.tr={p:hit.p.map(r1),z:r1(hit.z),f:r3(hit.f),L:b.map(r1),k:hit.k};return o;}
// a ball running along the ground into a tree or a bush stops there
function rollInto(h,run){const Q=run.rl;for(let i=0;i<Q.length-1;i++){if(dist(Q[i],Q[i+1])<1)continue;const k=fly(h,Q[i],Q[i+1],0,0,.6);if(!k||k.k==='hill')continue;const d=dist(Q[i],Q[i+1]),p=clearOf(h,lerp(Q[i],k.p,Math.max(0,1-.4/d))).map(v=>Math.round(v*10)/10),rl=[...Q.slice(0,i+1),p];while(rl.length<5)rl.splice(1,0,lerp(rl[0],rl[1],.5).map(v=>Math.round(v*10)/10));
  return{p,rl,rt:Math.round(run.rt*Math.max(.3,(i+1)/(Q.length-1))*10)/10,say:k.k==='bush'?'Runs into a bush.':'Runs into a tree and stops.',wet:null};}return null;}
// one swing or putt (and any penalty drop after it) from where the ball lies: the shots to show and where that leaves it
function stroke(g,st,e,h,B,ctx){
  const w=ctx.wind,shots=[];let {pos,lie,n,putts,wet,holeOut}=B,burnt=false;const ret=(p,l,done)=>({pos:p,lie:l,n,putts,wet,holeOut,burnt,done:!!done,shots});
    const d=dist(pos,h.pin);
    if(lie==='green'){
      const ft=Math.max(1,d*3),left=putt(g,e,ft);n++;putts++;
      if(!left){shots.push({k:'putt',from:pos,to:h.pin,holed:true,text:ft<=2.5?'Taps in.':`Holes it from ${Math.round(ft)} feet.`});if(ft>=20)holeOut=true;return ret(h.pin,'green',true);}
      const a=R()*6.283,np=[h.pin[0]+Math.cos(a)*left/3,h.pin[1]+Math.sin(a)*left/3];
      shots.push({k:'putt',from:pos,to:np,text:`Putt from ${Math.round(ft)} feet stays out. ${Math.round(left)<=1?'A foot':Math.round(left)+' feet'} left.`});return ret(np,'green');
    }
    let land,text,kind,sq,run=null,x={};const r3=v=>Math.round(v*1000)/1000,r1=v=>Math.round(v*10)/10,cp=TREES&&d<=45&&lie!=='tee'?chipPlan(h,pos,lie):{ap:0,how:''};
    if(d<=45&&lie!=='tee'&&cp){
      const c=chip(g,e,pos,h,lie);n++;kind='chip';if(cp.ap)x.ap=r1(cp.ap);
      if(c.holed){shots.push({k:'chip',from:pos,to:h.pin,holed:true,q:[0,0,99,''],text:lie==='sand'?'Holes the bunker shot!':'Chips in!'});holeOut=true;return ret(h.pin,'green',true);}
      land=c.p;const hit=TREES&&dist(pos,land)>1.5?solid(h,pos,land,x.ap||apexOf('chip',dist(pos,land)),'chip',false,x):null;if(hit)land=hit.to;else{run=islandRoll(h,pos,land,null);if(run)land=run.p;}sq=c.mis?[0,-.8,20,'f']:c.q;const nl=lieAt(h,land),ft=Math.round(dist(land,h.pin)*3);
      text=c.mis?'Chunks it. Still short.':nl==='green'?(lie==='sand'?`Splashes out to ${ft} feet.`:d>20?`Pitches to ${ft} feet.`:`Chips to ${ft} feet.`):nl==='water'?run&&run.wet?'Runs off the green, down the bank and into the water.':'Skulls it into the water.':nl==='ob'?'Skulls it over the green and out of bounds.':`Chip runs through into the ${nl==='sand'?'bunker':nl==='fescue'?'long grass':nl}.`;if(hit)text=`${cp.how==='low'?'Plays it low.':cp.how==='high'?'Plays it high.':'Chips.'} ${hit.say}`;
    }else{
      const P=TREES?plan(g,e,h,pos,lie,w,st,ctx,B.burnt):{t:chooseTarget(g,e,h,pos,lie,w,st,ctx)},low=P.how==='low',sw=swing(g,e,pos,P.t,lie,w,0,low);n++;kind='full';land=sw.p;
      if(!low&&dist(land,h.pin)<.35){shots.push({k:'full',from:pos,to:h.pin,holed:true,q:sw.q,text:`${clubName(g,sw.L,lie)} from ${Math.round(d)} yards. It's in the hole!`});holeOut=true;return ret(h.pin,'green',true);}
      run=runOut(h,pos,land,clubName(g,sw.L,lie),lie,low);if(run)land=run.p;let hit=null;
      if(TREES){const at=run&&run.rl?run.rl[0]:low?lerp(pos,land,LOWC):land,c=dist(pos,at);if(P.how==='low'||P.how==='high')x.ap=r1(low?LOWAP(c):HIGHAP(c));
        if(low&&!(run&&run.rl)){const k=[0,.4,.7,.9,1].map(f=>lerp(at,land,f).map(r1));if(c>4)run={p:land,rl:k,rt:1.4,say:'',wet:null};}
        hit=solid(h,pos,at,x.ap||apexOf('full',dist(pos,land)),'full',lie==='trees'||low,x,low);
        if(hit){land=hit.to;run=null;}else if(run&&run.rl){const q=rollInto(h,run);if(q){run=q;land=q.p;}}
        if(!hit&&!(run&&run.wet)){const q=clearOf(h,land);if(q!==land){land=q;if(run&&run.rl)run.rl[run.rl.length-1]=q.map(r1);}}}
      if(!hit){const b=islandRoll(h,pos,land,run);if(b){run=b;land=b.p;}}
      sq=sw.q;const end=lieAt(h,land);text=fullText(g,h,pos,lie,land,end,sw.mis,sw.L,run&&run.wet,P.how)+(run&&run.say?' '+run.say:'');
      if(hit)text=`${low?'Tries to punch out.':`${clubName(g,sw.L,lie)} ${lie==='tee'&&h.par>3?'off the tee':`from ${Math.round(d)} yards`}.`} ${hit.say}${end==='water'?' In the water.':end==='fairway'?' It ends up in the fairway!':end==='green'?' It ends up on the green!':''}`;
    }
    let nl=lieAt(h,land);burnt=!!x.tr;
    if(nl==='water'){
      shots.push({k:kind,from:pos,to:land,text,q:sq,...x,...(run&&run.rl?{rl:run.rl,rt:run.rt}:{})});n++;wet++;
      let drop=pos;if(run&&run.wet)drop=run.wet;else for(let t=1;t>=0;t-=.02){const q=lerp(pos,land,t);if(lieAt(h,q)!=='water'){drop=lerp(pos,land,Math.max(0,t-.02));if(lieAt(h,drop)==='water')drop=q;break;}}
      nl=lieAt(h,drop);shots.push({k:'drop',from:land,to:drop,text:'In the water. Takes a penalty drop.'});return ret(drop,nl==='water'?'rough':nl);
    }
    if(nl==='ob'){ // stroke and distance: he plays again from where he was
      shots.push({k:kind,from:pos,to:land,text,q:sq,...x});n++;wet++;shots.push({k:'drop',from:land,to:pos,text:'Out of bounds: a penalty shot, and he plays it again from the same spot.'});return ret(pos,lie);
    }
    shots.push({k:kind,from:pos,to:land,text,q:sq,...x,...(run&&run.rl?{rl:run.rl,rt:run.rt}:{})});return ret(land,nl);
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
  ev.hole=0;const gu=ev.gust||(ev.course&&ev.course.gust);ev.wind={mph:Math.round(gu?gu[0]+R()*(gu[1]-1):3+R()*13),dir:R()*6.283};
  const act=ev.players.filter(p=>!p.cut);
  if(ev.round>=2){const s=act.slice().sort((a,b)=>b.evPar-a.evPar);s.forEach((p,i)=>p.slot=Math.min(2,Math.floor(i*3/s.length)));}
  else act.forEach(p=>p.slot=ev.round===0?p.slot0:2-p.slot0);
  act.forEach(p=>{p.st=initState(p.g,p.slot,p.st?p.st.mood*.3:(p.g.carry||0),p.weekForm);});
  ev.live=true;
}
function simHole(ev){
  const h=ev.course.holes[ev.hole],act=ev.players.filter(p=>!p.cut),tots=act.map(p=>evTot(ev,p)),lead=Math.min(...tots);
  const fin=ev.last??3;let cl=null;if(ev.round===1&&!ev.noCut){const s=tots.slice().sort((a,b)=>a-b);cl=s[Math.min(s.length,ev.cutN||CUT)-1];}
  const n=ev.course.holes.length,late9=ev.hole>=n/2,out=new Map(),late=ev.round===fin&&late9,second=late?tots.slice().sort((a,b)=>a-b)[1]:0;
  act.forEach((p,i)=>{const gap=tots[i]-lead,sit=!late?null:gap>=2&&gap<=6?'chase':gap===0&&second-lead>=2?'protect':null,pressure=(ev.round===fin&&late9&&tots[i]-lead<=3)||(cl!==null&&n-ev.hole<=7&&Math.abs(tots[i]-cl)<=1);
    const res=playHole(p.g,p.st,h,{wind:windOf(ev,p),pressure,sit});afterHole(p.g,p.st,h,res);out.set(p,res);});
  return out;
}
function endRound(ev){
  const act=ev.players.filter(p=>!p.cut);
  act.forEach(p=>{p.evPar+=p.st.toPar;p.rounds.push(p.st.total);});ev.live=false;
  if(ev.round===1&&!ev.noCut){const s=act.map(p=>p.evPar).sort((a,b)=>a-b);ev.cutLine=s[Math.min(s.length,ev.cutN||CUT)-1];act.forEach(p=>{if(p.evPar>ev.cutLine)p.cut=true;});}
}
function playRound(ev){for(;ev.hole<HOLES;ev.hole++)simHole(ev);endRound(ev);}
/* ---- playing partners: from round 3 on, tour events with a cut send golfers out in twos by where they stand (1st with 2nd, and so on; with an odd number the last man
   plays alone). L is [{id,s:[scores by round],cut}], r the round (2 or 3). Ties go to the better last round, then the one before. Page and server both use this. ---- */
/* ---- custom events (made on the Admin page): `cx` holds the choices. h holes a round (18 unless set) starting on hole `start`; courseOf gives the
   holes in the order they're played, using the very same hole objects, so the land and the drawing still know them. ---- */
const CXC=new Map(),holesIn=e=>e&&e.cx&&e.cx.h||HOLES;
function courseOf(e){const b=COURSES[e.ci],c=e.cx;if(!b||!c)return b;const n=holesIn(e),st=(c.start||1)-1;if(n>=HOLES&&!st)return b;const k=e.ci+'|'+st+'|'+n;
  if(!CXC.has(k)){const holes=Array.from({length:n},(_,i)=>b.holes[(st+i)%b.holes.length]);CXC.set(k,{...b,holes,st,par:sum(holes.map(h=>h.par))});}return CXC.get(k);}
const pairsOn=e=>e.cx?!!e.cx.pairs&&(e.rounds||4)>2:!String(e.tour).includes(':')&&!isCol(e.tour)&&(e.rounds||4)===4;
function pairUp(L,r){
  const t=x=>(x||[]).reduce((a,v)=>a+v,0),S=L.filter(p=>!p.cut&&(p.s||[]).length>=r).map(p=>({id:p.id,b:(p.s||[]).slice(0,r).map(t)}));
  S.forEach(p=>{p.t=t(p.b);});S.sort((a,b)=>{if(a.t!==b.t)return a.t-b.t;for(let i=r-1;i>=0;i--)if(a.b[i]!==b.b[i])return a.b[i]-b.b[i];return a.id<b.id?-1:1;});
  const out=[];for(let i=0;i<S.length;i+=2)out.push(S.slice(i,i+2).map(p=>p.id));return out;
}
/* ---- sudden death on the 18th for everyone level at the top: returns each extra hole and the winner (null when nobody's tied) ---- */
function suddenDeath(ev){
  const act=ev.players.filter(p=>!p.cut),min=Math.min(...act.map(p=>p.evPar)),h=ev.course.holes[ev.course.holes.length-1],holes=[];let t=act.filter(p=>p.evPar===min);if(t.length<2)return null;
  const all=t.slice();for(let i=0;i<10&&t.length>1;i++){const res=t.map(p=>playHole(p.g,p.st,h,{wind:windOf(ev,p),pressure:true})),m=Math.min(...res.map(x=>x.score));holes.push(t.map((p,j)=>({p,res:res[j]})));t=t.filter((p,j)=>res[j].score===m);}
  return{all,holes,win:t[0]};
}
function finishEvent(ev){
  const act=ev.players.filter(p=>!p.cut),min=Math.min(...act.map(p=>p.evPar)),tied=act.filter(p=>p.evPar===min);ev.playoff=null;
  const given=tied.find(p=>p.poWin); // a playoff that has already been played out
  if(given){given.won=true;ev.playoff={winner:given,losers:tied.filter(p=>p!==given)};}
  else if(tied.length>1){let t=tied.slice();const h=ev.course.holes[ev.course.holes.length-1];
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
/* the par 3 course is nearly all short game: these weights are fitted to thousands of simulated rounds there (a club point is worth 1.5 skill points, and past 88 a better short game helps only about a third as much) */
const P3W={s:.56,m:.11,l:.015,x:.04};
// a club or caddy level counts half a point, and less for a golfer already near the top, since nothing on the course goes past 99 (fitted to simulated rounds: about two thirds at 92, under a third at 97)
function ratingFor(g,ci){const sk=g.sk,eq=g.eq||NOEQ;if(ci===4)return 20+['s','m','l','x'].reduce((a,u)=>{const v=um(sk,u)+(eq[u]||0)*1.5;return a+P3W[u]*(u==='s'&&v>88?88+(v-88)*.35:v);},0)+(g.conf||0)-(g.fatigue||0)*.07;return ovr(sk)*.75+um(sk,FIT[ci])*.25+(g.conf||0)-(g.fatigue||0)*.07+['s','m','l','x'].reduce((a,u)=>a+(eq[u]||0)*.5*clamp(1-(um(sk,u)-87)/14,.2,1),0);}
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
/* ---- the bracket (cup.v 2, from season 8): 32 teams, five rounds, a different game in each, the winner goes through.
   cup = {v:2, T:[32 teams in bracket order: 0 plays 1, 2 plays 3..., each {k,n,c,ids,sd: seed}]}. Nothing else is stored: who's through is worked
   out from the scorecards by cupRun, the same on the page and the server.
   Rounds: 0 singles, 1 two pairs sharing a ball, 2 two pairs in a scramble, 3 birdies (all four), 4 lowest total (all four). */
const CB_N=32,CB_PTS=[0,1,2,4,6,10]; // points towards the three-event Cup, by round lost in (last: champions)
function cupPick2(list,ci,nm,prev){const us=prev&&prev.us,inn=k=>!!(prev&&prev.in.has(k)),TO={p1:0,p2:1,p3:2},by=new Map(),srt=l=>l.sort((a,b)=>TO[a.tour]-TO[b.tour]||b._r-a._r);
  for(const g of list)if(TO[g.tour]!==undefined){if(!by.has(g.country))by.set(g.country,[]);by.get(g.country).push({...g,_r:cupRate(g,ci)});}
  const out=[],few=[],mk=(k,n,c,l,lv)=>{l.sort((a,b)=>b._r-a._r);out.push({k,n,c,ids:l.map(g=>g.id),str:avg(l.map(g=>g._r)),m:l.some(g=>g.manager_id),lv});};
  for(const [c,l] of by){srt(l);let rest=l,lv=1;
    if(c==='US'&&l.length>=8){const A=[],B=[],w=x=>x.reduce((a,g)=>a+g._r,0)/(x.length||1);
      if(us&&l.some(g=>us[g.id])){const over=[];for(const g of l){if(A.length>3&&B.length>3)break;const k=us[g.id];if(k){const x=k==='US1'?A:B;(x.length<4?x:over).push(g);}else (A.length>3?B:B.length>3?A:w(A)<=w(B)?A:B).push(g);}while(A.length+B.length<8)(A.length<4?A:B).push(over.shift());}
      else{A.push(...[0,3,4,7].map(i=>l[i]));B.push(...[1,2,5,6].map(i=>l[i]));}
      const inT=new Set([...A,...B]);rest=l.filter(g=>!inT.has(g));mk('US1','USA Stars','US',A,0);mk('US2','USA Stripes','US',B,0);lv=2;}
    else if(l.length>=4){mk(c,nm(c),c,l.slice(0,4),0);rest=l.slice(4);}else{few.push(...l);continue;}
    // second teams (and third, if it ever takes that many) to fill the bracket
    for(let q=lv;q<8&&rest.length>=4;q++,rest=rest.slice(4))mk(c+(q+1),`${c==='US'?'USA':nm(c)} ${'ABCDEFGH'[q]}`,c,rest.slice(0,4),q);}
  if(few.length>=4)mk('INT','International','INT',srt(few).slice(0,4),0);
  out.sort((a,b)=>a.lv-b.lv||(inn(b.k)-inn(a.k))||(b.m-a.m)||b.str-a.str);
  return cupSeed(out.slice(0,CB_N).sort((a,b)=>b.str-a.str).map(({k,n,c,ids},i)=>({k,n,c,ids,sd:i+1})));}
// the draw: the best are kept apart (1 and 2 can only meet in the final), the rest is luck, and a country's teams start in different quarters
function cupSeed(T){const n=T.length;let ord=[0];while(ord.length<n)ord=ord.flatMap(x=>[x,2*ord.length-1-x]);const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};let best=null,bs=1e9;
  for(let z=0;z<300&&bs>0;z++){const o=[];for(const [a,b] of [[0,1],[1,2],[2,4],[4,8],[8,16],[16,32]])o.push(...shuf(Array.from({length:Math.max(0,Math.min(n,b)-a)},(_,i)=>a+i)));
    const P=ord.map(x=>T[o[x]]);let c=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(P[i].c===P[j].c)c+=(i>>1)===(j>>1)?50:(i>>2)===(j>>2)?8:(i>>3)===(j>>3)?1:0;if(c<bs){bs=c;best=P;}}
  return best;}
const cbPairs=(ids,r)=>r===1||r===2?cupPairs(ids):ids.map(i=>[i]);
const cbBird=(s,p)=>{const d=s-p;return s===1||d<=-3?5:d===-2?3:d===-1?1:0;};
// one meeting. a, b: places in T. a/b score (`pa`,`pb`): matches won in rounds 0-2, birdie total, or shots to par. win: who's through, once every card is in
function cbTie(cup,r,a,b,card,pars,po){const A=cup.T[a].ids,B=cup.T[b].ids,rd=i=>(card(i)||[])[r]||[],X=cbPairs(A,r),Y=cbPairs(B,r),t={r,a,b,games:null,pa:0,pb:0,up:0,by:'',win:null,thru:0};
  const Sx=X.map(x=>rd(x[0])),Sy=Y.map(y=>rd(y[0])),par=c=>sum(c.map((s,h)=>s-pars[h])),bird=c=>sum(c.map((s,h)=>cbBird(s,pars[h])));t.thru=Math.min(...Sx.concat(Sy).map(c=>c.length));
  const sa=sum(Sx.map(par)),sb=sum(Sy.map(par)),ba=sum(Sx.map(bird)),bb=sum(Sy.map(bird));t.sa=sa;t.sb=sb;
  let L;if(r<3){t.games=X.map((x,i)=>({x,y:Y[i],...cupMatch(Sx[i],Sy[i])}));for(const g of t.games)if(g.thru){t.pa+=g.up>0?1:g.up<0?0:.5;t.pb+=g.up<0?1:g.up>0?0:.5;}t.up=sum(t.games.map(g=>g.up));L=[[t.pa-t.pb,''],[t.up,'holes'],[sb-sa,'shots'],[ba-bb,'birdies']];}
  else if(r===3){t.pa=ba;t.pb=bb;L=[[ba-bb,''],[sb-sa,'shots']];}else{t.pa=sa;t.pb=sb;L=[[sb-sa,'']];}
  // the final is never settled by a tie-break: level means a playoff between each side's top man (po: {ids, win} once it's under way or over)
  if(r===4&&t.pa===t.pb&&t.thru>=HOLES){t.lead=t.ahead=0;t.po=true;t.by='po';const w=po&&po.win;if(w)t.win=A.includes(w)?a:b;return t;}
  // still level: the best single card, then the next best, and so on; then the better seed
  const lo=Sx.map(par).sort((x,y)=>x-y),lp=Sy.map(par).sort((x,y)=>x-y);lo.forEach((v,i)=>L.push([lp[i]-v,'card']));L.push([cup.T[b].sd-cup.T[a].sd,'seed']);
  const d=L.find(q=>q[0]);t.lead=Math.sign(L[0][0]);t.ahead=Math.sign(d[0]);t.by=d[1];if(t.thru>=HOLES)t.win=d[0]>0?a:b;return t;}
// the whole bracket as it stands: rounds[r] = the meetings (null while a side isn't known), out: the round each team lost in, champ
function cupRun(cup,card,ci,po){const pars=COURSES[ci].holes.map(h=>h.par),n=cup.T.length,rounds=[],out=cup.T.map(()=>null);let P=cup.T.map((_,i)=>i),r=0;
  while(P.length>1){const M=[];for(let i=0;i<P.length;i+=2)M.push(P[i]==null||P[i+1]==null?null:cbTie(cup,r,P[i],P[i+1],card,pars,po));M.forEach(t=>{if(t&&t.win!=null)out[t.win===t.a?t.b:t.a]=r;});rounds.push(M);P=M.map(t=>t?t.win:null);r++;}
  return{rounds,out,champ:P[0],n};}
// his match in round r: his side, the other side and the two teams; null if his team isn't playing
function cbSides(cup,run,id,r){const t=cup.T.findIndex(x=>x.ids.includes(id)),m=t<0?null:(run.rounds[r]||[]).find(q=>q&&(q.a===t||q.b===t));if(!m)return null;const o=m.a===t?m.b:m.a,X=cbPairs(cup.T[t].ids,r),i=X.findIndex(x=>x.includes(id));return{us:X[i],them:cbPairs(cup.T[o].ids,r)[i],own:cup.T[t],foe:cup.T[o],tie:m,first:m.a===t};}
function cupDraw1(T){const usa=(a,b)=>T[a].c==='US'&&T[b].c==='US';for(let z=0;;z++){const o=T.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[o[i],o[j]]=[o[j],o[i]];}
  const p=[];for(let i=0;i<o.length;i+=2)p.push([o[i],o[i+1]]);if(z>50||!p.some(([a,b])=>usa(a,b)))return p;}}
// round 2: nations with similar points meet, never the same opponent twice
function cupDraw2(cup,pts){const met=new Set(cup.r1.map(([a,b])=>a<b?a+'-'+b:b+'-'+a)),o=cup.T.map((_,i)=>({i,p:pts[i],r:R()})).sort((a,b)=>b.p-a.p||a.r-b.r).map(x=>x.i),p=[];
  while(o.length){const a=o.shift();let j=o.findIndex(b=>!met.has(a<b?a+'-'+b:b+'-'+a));if(j<0)j=0;p.push([a,o.splice(j,1)[0]]);}return p;}
// alternate shot: best with fourth, second with third; they take turns on the tee and at every stroke
const cupPairs=ids=>[[ids[0],ids[3]],[ids[1],ids[2]]];
// who a golfer is out with in round r (0 singles, 1 alternate shot): his side, the other side and their team; null if there's no match
function cupSides(cup,id,r){const t=cup.T.findIndex(x=>x.ids.includes(id)),m=t>=0&&r<2&&((r?cup.r2:cup.r1)||[]).find(q=>q.includes(t));if(!m)return null;const o=m[0]===t?m[1]:m[0],sp=ids=>r?cupPairs(ids):ids.map(i=>[i]),A=sp(cup.T[t].ids),i=A.findIndex(x=>x.includes(id));return{us:A[i],them:sp(cup.T[o].ids)[i],foe:cup.T[o]};}
function cupMatch(x,y){const n=Math.min(x.length,y.length);let up=0;for(let i=0;i<n;i++){up+=Math.sign(y[i]-x[i]);const left=HOLES-1-i;if(Math.abs(up)>left)return{up,thru:i+1,over:true,res:left?`${Math.abs(up)}&${left}`:`${Math.abs(up)} up`};}
  return{up,thru:n,over:n>=HOLES,res:n>=HOLES?'tied':''};}
const cupShare=(vals,tab,lo)=>vals.map(v=>v===null?0:tab[vals.filter(q=>q!==null&&(lo?q<v:q>v)).length]||0); // level on the same place: each gets that place's points, so there are never odd fractions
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

export { lieAt, dist, R, mulberry32, gaussR, gauss, hash, clamp, avg, sum, pick, HOLES, PTS, PAYF, SLOTS, UMB, SUB, SUBW, SUBN, KEYS, um, ovr, TOURS, isCol, UP, DOWN, CLASS, WEEKS, calendar, NAMES, CN, CONFS, COLLEGES, confOf, pool, COURSES, MAJOR_AT, makeEvent, beginRound, simHole, endRound, finishEvent, pairsOn, courseOf, holesIn, pairUp, suddenDeath, initState, playHole, setLand, setShaped, setTrees, woodsOf, afterHole, windOf, rollProspect, starters, ratingFor, winProbs, oddsLabel, FIELD, CUT, CUP_N, CUP3, CUP4, cupPick, cupDraw1, cupDraw2, cupPairs, cupSides, cupPick2, cupSeed, cupRun, cbSides, cbPairs, CB_PTS, cupMatch, cupScore, cupLeg, cupTable, cupPrev, conHoles, conShot, LMS, LMS_N, LMS_CI, LMS_PAY, lmsKnock, LMS_G, lmsGrp, lmsT, lmsEnd, lmsProbs };
