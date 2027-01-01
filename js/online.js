/* Range Rat online. Built by tools/build-online.sh: helpers shared with the solo game come first. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS=['#c2362a','#1f5fa8','#e08a1a','#6b3fa0','#16806a','#333c44','#b81d6e','#0f8a9e','#7a5c1e','#5d8f1c','#d9577c','#0d1114'];
const MAP={tree:'#24492f',dot:'#1b3a25',rough:'#3d7848',fair:'#6dac5a',fringe:'#86c06a',green:'#a3d67f',sand:'#eadca6',water:'#3c8cbd',tee:'#8cc474'};
const COUNTRIES={US:'United States',AR:'Argentina',AU:'Australia',BR:'Brazil',CA:'Canada',CL:'Chile',CN:'China',CO:'Colombia',CZ:'Czechia',DK:'Denmark',ENG:'England',FI:'Finland',FR:'France',DE:'Germany',IN:'India',IE:'Ireland',IT:'Italy',JP:'Japan',MX:'Mexico',NL:'Netherlands',NZ:'New Zealand',NG:'Nigeria',NO:'Norway',PL:'Poland',SCO:'Scotland',ZA:'South Africa',KR:'South Korea',ES:'Spain',SE:'Sweden',TH:'Thailand',DZ:'Algeria',AO:'Angola',BJ:'Benin',BW:'Botswana',BF:'Burkina Faso',BI:'Burundi',CV:'Cape Verde',CM:'Cameroon',CF:'Central African Republic',TD:'Chad',KM:'Comoros',CG:'Congo',CD:'DR Congo',CI:'Côte d\'Ivoire',DJ:'Djibouti',EG:'Egypt',GQ:'Equatorial Guinea',ER:'Eritrea',SZ:'Eswatini',ET:'Ethiopia',GA:'Gabon',GM:'Gambia',GH:'Ghana',GN:'Guinea',GW:'Guinea-Bissau',KE:'Kenya',LS:'Lesotho',LR:'Liberia',LY:'Libya',MG:'Madagascar',MW:'Malawi',ML:'Mali',MR:'Mauritania',MU:'Mauritius',MA:'Morocco',MZ:'Mozambique',NA:'Namibia',NE:'Niger',RW:'Rwanda',ST:'São Tomé and Príncipe',SN:'Senegal',SC:'Seychelles',SL:'Sierra Leone',SO:'Somalia',SS:'South Sudan',SD:'Sudan',TZ:'Tanzania',TG:'Togo',TN:'Tunisia',UG:'Uganda',ZM:'Zambia',ZW:'Zimbabwe',BH:'Bahrain',IR:'Iran',IQ:'Iraq',IL:'Israel',JO:'Jordan',KW:'Kuwait',LB:'Lebanon',OM:'Oman',PS:'Palestine',QA:'Qatar',SA:'Saudi Arabia',SY:'Syria',TR:'Türkiye',AE:'United Arab Emirates',YE:'Yemen',AL:'Albania',AD:'Andorra',AM:'Armenia',AT:'Austria',AZ:'Azerbaijan',BY:'Belarus',BE:'Belgium',BA:'Bosnia and Herzegovina',BG:'Bulgaria',HR:'Croatia',CY:'Cyprus',EE:'Estonia',GE:'Georgia',GR:'Greece',HU:'Hungary',IS:'Iceland',XK:'Kosovo',LV:'Latvia',LI:'Liechtenstein',LT:'Lithuania',LU:'Luxembourg',MT:'Malta',MD:'Moldova',MC:'Monaco',ME:'Montenegro',MK:'North Macedonia',NIR:'Northern Ireland',PT:'Portugal',RO:'Romania',RU:'Russia',SM:'San Marino',RS:'Serbia',SK:'Slovakia',SI:'Slovenia',CH:'Switzerland',UA:'Ukraine',VA:'Vatican City',WAL:'Wales',AF:'Afghanistan',BD:'Bangladesh',BT:'Bhutan',BN:'Brunei',KH:'Cambodia',HK:'Hong Kong',ID:'Indonesia',KZ:'Kazakhstan',KG:'Kyrgyzstan',LA:'Laos',MY:'Malaysia',MV:'Maldives',MN:'Mongolia',MM:'Myanmar',NP:'Nepal',KP:'North Korea',PK:'Pakistan',PH:'Philippines',SG:'Singapore',LK:'Sri Lanka',TW:'Taiwan',TJ:'Tajikistan',TL:'Timor-Leste',TM:'Turkmenistan',UZ:'Uzbekistan',VN:'Vietnam',AG:'Antigua and Barbuda',BS:'Bahamas',BB:'Barbados',BZ:'Belize',BM:'Bermuda',BO:'Bolivia',CR:'Costa Rica',CU:'Cuba',DM:'Dominica',DO:'Dominican Republic',EC:'Ecuador',SV:'El Salvador',GD:'Grenada',GT:'Guatemala',GY:'Guyana',HT:'Haiti',HN:'Honduras',JM:'Jamaica',NI:'Nicaragua',PA:'Panama',PY:'Paraguay',PE:'Peru',PR:'Puerto Rico',KN:'Saint Kitts and Nevis',LC:'Saint Lucia',VC:'Saint Vincent and the Grenadines',SR:'Suriname',TT:'Trinidad and Tobago',UY:'Uruguay',VE:'Venezuela',FJ:'Fiji',KI:'Kiribati',MH:'Marshall Islands',FM:'Micronesia',NR:'Nauru',PW:'Palau',PG:'Papua New Guinea',WS:'Samoa',SB:'Solomon Islands',TO:'Tonga',TV:'Tuvalu',VU:'Vanuatu'};
const EQN={s:'Wedges and putter',m:'Irons',l:'Driver and woods'},EQL=['Stock','Fitted','Tour issue','Prototype'],EQC=[8000,40000,200000];
const TROPHY=[{n:'Trophy shelf'},{n:'Trophy room',c:40000,d:'Lists every win.'},{n:'Hall of champions',c:400000,d:'Adds season titles and stable records.'}];
const RIVALS=['Dunmore Golf Group','Halcyon Sports','Ironwood Academy','Bayshore Stable','Tenth Tee Management','Old Orchard Golf'];
function flag(c){
  if(c==='ENG'||c==='SCO')return String.fromCodePoint(0x1F3F4,...[...(c==='ENG'?'gbeng':'gbsct')].map(ch=>0xE0000+ch.charCodeAt(0)),0xE007F);
  return String.fromCodePoint(...[...c].map(ch=>0x1F1E6+ch.charCodeAt(0)-65));
}
const flagHTML=c=>{c=COUNTRIES[c]?c:'US';return `<span class="flag f-${c.toLowerCase()}" role="img" aria-label="${COUNTRIES[c]}" title="${COUNTRIES[c]}"></span>`;}; // a small picture (flags/xx.svg via a CSS class), not an emoji: emoji flags flickered as the web font swapped in and out
const fmtPar=n=>n===0?'E':n>0?'+'+n:'−'+Math.abs(n);
const fmt1=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(1);
const fmtPts=n=>(Math.round(n*10)/10).toLocaleString();
const fmt$=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString();
const initials=n=>n.trim().split(/\s+/).map(w=>w[0]||'').join('').slice(0,2).toUpperCase();
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const posWords=(pos,posN)=>(pos[0]==='T'?'tied ':'')+ord(posN);
const moodWord=m=>m>.5?'Locked in':m>.2?'Confident':m>-.2?'Steady':m>-.5?'Frustrated':'Rattled';
const fatigueWord=f=>f<25?'Fresh':f<50?'Working hard':f<75?'Tired':'Running on fumes';
const confWord=c=>c>=2?'Sky high':c>=1?'High':c>-1?'Level':'Shaken';
const collegeOf=g=>g.college||(g.college=COLLEGES[hash(g.name)%COLLEGES.length]),stam=g=>clamp(5-Math.round((g.fatigue||0)/20),0,5),CLS=['Fr','So','Jr','Sr'];
const umbOf=k=>'smlx'.split('').find(u=>SUB[u].includes(k));
/* ===== Range Rat online: the shared world =====
   Everything here reads the shared tables (read-only for players) and sends every change to the `game` server function. */
// Career years: 1-3 junior (15-17), 4-7 college (18-21), 8-23 pro (22-49), 24-33 senior (50-59).
const Y={col:4,pro:8,sen:36,last:45};
const ageOf=y=>14+y; // one season is one year at every stage
const classOf=y=>CLASS[y-Y.col]||'';
TOURS.jr={name:'Junior Tour',mu:50,purse:15000,fee:0};TOURS.col0.name='Collegiate Tour';
const TORDER_ON=['jr','col0','p3','p2','p1','c2','c1'];
const SB=window.supabase&&window.RR_CONFIG?window.supabase.createClient(RR_CONFIG.url,RR_CONFIG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
const FN=RR_CONFIG.url+'/functions/v1/game';
const CADL=['No caddy','Beginner caddy','Advanced caddy','Expert caddy'];
const DEFAULTS={contact_email:'',store_on:false,store_cash_s_usd:4.99,store_cash_s_amt:5000000,store_cash_m_usd:19.99,store_cash_m_amt:25000000,store_cash_l_usd:49.99,store_cash_l_amt:75000000,store_clubs_usd:1.99,store_bundle_usd:4.99,store_bundle_cash:100000,col_team_pct:.5,cup_on:true,cup_purse:4000000,cup_bonus:2000000,max_jr:5,max_col:5,daily_events:5,ai_lesson_share:.75,ai_lesson_cap:6,ai_lesson_power:.5,ai_market_lessons:40,ai_coach_offer_chance:.03,du_on:true,du_fee_a:5000,du_fee_b:25000,du_fee_c:150000,du_places:60,dx_fee_jr:1000,dx_fee_col:2000,dx_fee_p3:3000,dx_fee_p2:5000,dx_fee_p1:10000,dx_fee_c2:3000,dx_fee_c1:5000,ai_offer_chance:.04,offer_hours:48,ai_lessons_mult:1,mp_hole_mult:1.9,tm_on:true,tm_fee_jr:1000,tm_fee_col:2000,tm_fee_p3:4000,tm_fee_c2:5000,tm_fee_p2:8000,tm_fee_c1:12000,tm_fee_p1:20000,tm_hole_mult:4.5,tm_size:2,ace_bonus:100000,con_bonus:25000,con_bonus_jr:5000,con_bonus_col:10000,start_cash:75000,max_golfers:8,sessions_per_day:1,lessons_per_day:6,coach_max:1.5,deadline_min:5,round_min:9,late_min:18,events_per_season:8,hours:[18,19,20,21],gain_mult:1,rust_per_day:.025,recovery_per_day:15,event_fatigue:20,train_fatigue:15,purse_mult:1,fee_mult:1,sale_chance_mult:1,coach_age_yr:26,recruit_cost:5000,scout_pack_cost:10000,rename_cost:8000,mp_on:true,mp_fee_jr:250,mp_fee_col:500,mp_fee_p3:1000,mp_fee_c2:1250,mp_fee_p2:2000,mp_fee_c1:3000,mp_fee_p1:5000,mp_base:0,market_size:14,market_new:4,ai_coaches:30,market_prodigy_pct:1,weekends:true,qf_on:true,qf_every_min:20,qf_fee:200,qf_base:20000,qf_add:200,qf_bonus:1000,qf_ace:1000000};
const SETN={store_bundle_usd:'Full bag pack: price in US dollars (all clubs and caddy to level 2, plus game cash)',store_bundle_cash:'Full bag pack: game cash included',contact_email:'Contact email shown in the Terms of Use (questions, refunds, account deletion)',store_on:'Store open (real-money cash and club packs; needs Stripe connected)',store_cash_s_usd:'Small cash pack: price in US dollars',store_cash_s_amt:'Small cash pack: game cash',store_cash_m_usd:'Medium cash pack: price in US dollars',store_cash_m_amt:'Medium cash pack: game cash',store_cash_l_usd:'Large cash pack: price in US dollars',store_cash_l_amt:'Large cash pack: game cash',store_clubs_usd:'Club pack (one set, stock to Tour issue): price in US dollars',col_team_pct:'College team purse, as a share of the individual purse (0.5 = half)',cup_on:'World Team Cup on Saturdays, in place of the Premier Tour event (true or false; from the next season scheduled)',cup_purse:'World Team Cup purse',cup_bonus:'World Team Cup: bonus shared by the champion nation after the third event',max_jr:'Most juniors per roster',max_col:'Most college golfers per roster',daily_events:'Quick events (Quick-Fire, Double Up, Team) each golfer may play a day',ai_market_lessons:'Rival lessons with market coaches each hour',ai_coach_offer_chance:'Rival offers for managers\u2019 coaches: daily chance per coach',du_on:'Double Up events on',du_fee_a:'Double Up: low buy-in',du_fee_b:'Double Up: middle buy-in',du_fee_c:'Double Up: high buy-in',du_places:'Double Up: places that double (of 120)',ai_offer_chance:'Rival offers: daily chance per managed golfer (0.04 = 4%)',offer_hours:'Offers between managers: hours to answer',ai_lessons_mult:'Rival lessons with managers\u2019 coaches (1 = normal, 0 = off)',mp_hole_mult:'Match Play: hole time (times a normal hole)',tm_on:'Team Match Play on',tm_fee_jr:'Team Match Play fee: Junior',tm_fee_col:'Team Match Play fee: College',tm_fee_p3:'Team Match Play fee: Mini Tour',tm_fee_c2:'Team Match Play fee: Senior Qualifying',tm_fee_p2:'Team Match Play fee: Challenger',tm_fee_c1:'Team Match Play fee: Champions',tm_fee_p1:'Team Match Play fee: Premier',tm_hole_mult:'Team Match Play: hole time (times a normal hole)',tm_size:'Team Match Play: golfers per team',con_bonus:'Shootout: bonus for each closest to the pin and longest drive (pro tours)',con_bonus_jr:'Shootout: the same bonus for juniors',con_bonus_col:'Shootout: the same bonus for college',ace_bonus:'Hole-in-one bonus in tour events and Match Play (managers\' golfers)',mp_on:'Match Play running (true or false)',mp_fee_jr:'Match Play entry fee: Junior',mp_fee_col:'Match Play entry fee: College',mp_fee_p3:'Match Play entry fee: Mini Tour',mp_fee_c2:'Match Play entry fee: Senior Qualifying',mp_fee_p2:'Match Play entry fee: Challenger',mp_fee_c1:'Match Play entry fee: Champions',mp_fee_p1:'Match Play entry fee: Premier',mp_base:'Match Play guaranteed pot added at college (other levels scale; 0 = entry fees only)',market_prodigy_pct:'Chance a market golfer is a Prodigy (%, at most 5)',market_size:'Golfers for sale from rival coaches',market_new:'New faces on the market each hour',ai_coaches:'Computer coaches available',recruit_cost:'Cost to sign a junior',scout_pack_cost:'Three more scouting trips: first price (the next three cost twice this, then three times)',rename_cost:'Cost to change a golfer\u2019s name',qf_on:'Quick-Fire Opens running (true or false)',qf_every_min:'Minutes between Quick-Fire Opens',qf_fee:'Quick-Fire entry fee',qf_base:'Quick-Fire base pot',qf_add:'Added to the pot per entry',qf_bonus:'Most greens / up and downs / long drive bonus',qf_ace:'Hole-in-one bonus',start_cash:'Starting money for a new roster',max_golfers:'Most active golfers per roster',sessions_per_day:'Range sessions per golfer per day',lessons_per_day:'Lessons each coach gives per day',coach_max:'Best coach multiplier',deadline_min:'Entry deadline, minutes before the start',round_min:'Minutes per round',late_min:'Minutes for each of rounds 3 and 4 in tour events, played in twos (events scheduled from now on)',weekends:'Tour events on weekends too (true or false)',events_per_season:'(not used: there is now an event every night)',hours:'Start hours (New York time)',gain_mult:'Training gain multiplier',rust_per_day:'Rust per skipped day',recovery_per_day:'Fatigue recovered per day',event_fatigue:'Fatigue from playing an event',train_fatigue:'Fatigue from a range session',purse_mult:'Purse multiplier (new events)',fee_mult:'Entry fee multiplier (new events)',sale_chance_mult:'How keen rival coaches are to buy',coach_age_yr:'Career year a golfer may retire to coach'};
const ui={view:'loading',sel:null,msg:'',err:'',busy:false,auth:{mode:'in',email:'',msg:'',err:false,busy:false},tour:null,ev:null,watch:null,board:null,feed:null,pros:{name:'',country:'US',college:'',color:0},full:false};
// the watch view: the hole in 3D (default) or the flat map; remembered per browser
try{ui.w3d=localStorage.getItem('rr3d')!=='0';}catch(e){ui.w3d=true;}
const D={user:null,me:null,golfers:[],events:[],entries:[],world:null,settings:{...DEFAULTS},coaches:[],market:[],names:{}};
let poll=null,boardPoll=null;

/* ---------- small helpers ---------- */
const S=()=>D.settings;
const mine=()=>D.golfers.filter(g=>!g.retired);
// roster limits: at most max_jr juniors and max_col college golfers; pros, seniors and coaches unlimited
const grpOf=g=>g.retired?'coach':g.tour==='jr'||(g.yr||0)<=3?'jr':isCol(g.tour)||(g.yr||0)<=7?'col':'pro';
const grpCap=k=>k==='jr'?(S().max_jr??5):k==='col'?(S().max_col??5):Infinity;
const grpN=k=>mine().filter(g=>grpOf(g)===k).length;
const roomFor=g=>{const k=grpOf(g);return grpN(k)<grpCap(k);};
const fullMsg=g=>{const k=grpOf(g);return `Your roster already has ${grpN(k)} ${k==='jr'?'juniors':'college golfers'}, the most allowed. Pros and seniors are unlimited.`;};
const G=()=>D.golfers.find(g=>g.id===ui.sel)||mine()[0]||D.golfers[0];
const qfBase=lv=>Math.round(S().qf_base*TOURS[lv==='col'?'col0':lv].purse/TOURS.col0.purse/1000)*1000;
const QF='qf',isQF=e=>!!e&&String(e.tour).startsWith('qf'),DU='du',isD=e=>!!e&&/^d[abc]:/.test(String(e.tour)),isQ=e=>isQF(e)||isD(e),MP='mp',isM=e=>!!e&&String(e.tour).startsWith('mp:'),TM='tm',isT=e=>!!e&&String(e.tour).startsWith('tm:'),isB=e=>isM(e)||isT(e);
const mpBase=lv=>Math.round(S().mp_base*TOURS[lv==='col'?'col0':lv].purse/TOURS.col0.purse/100)*100;
const qLevel=g=>isCol(g.tour)?'col':g.tour,lvName=lv=>lv==='col'?'College':lv==='jr'?'Junior':(TOURS[lv]||{name:lv}).name;
/* custom events from the Admin page: tour 'cx:…', the choices in e.cx; hnum is the hole's own number on the course, nxK the hole after k, lastK the event's last */
const isCx=e=>!!e&&String(e.tour).startsWith('cx:'),cxIn=(e,g)=>{const c=e.cx||{};return !g.retired&&(c.tours||[]).includes(g.tour)&&(c.who==='all'||(g.manager_id===c.by&&(c.who==='mine'||(c.ids||[]).includes(g.id))));},cutN=e=>isCx(e)?(nR(e)>2&&e.cx&&e.cx.cut||0):CUT;
const hnum=(e,i)=>(i+((e&&e.cx&&e.cx.start||1)-1))%18+1,lastK=e=>(nR(e)-1)*18+holesIn(e)-1,nxK=(e,k)=>k<nR(e)*18&&k%18>=holesIn(e)-1?(Math.floor(k/18)+1)*18:k+1,nthK=(e,k)=>Math.floor(k/18)*holesIn(e)+k%18;
const canPlay=(e,g)=>isW(e)?false:isCx(e)?cxIn(e,g):isQ(e)||isB(e)?e.tour.slice(3)===qLevel(g):e.tour===g.tour;
const duK=k=>fmt$(S()['du_fee_'+k]||{a:5000,b:25000,c:150000}[k]).replace(/,000$/,'K');
/* the daily special: one format a day (New York time), fixed weekly schedule; mirrors DAILY_FMT in the clock */
const DAILY_FMT=['Shootout','Double Up',LMS,'Winner Take All','Par 3 Challenge','Double Up','Skins'],DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const etWd=(d=new Date())=>{const x=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short'}).format(d);return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(x);};
const fmtToday=()=>DAILY_FMT[etWd()];
const ALLF=[...DAILY_FMT,'Triple Up'],TIERF=t=>t==='Double Up'||t===LMS; // Triple Up was Tuesday's until Dec 29 2026; TIERF: formats with three buy-ins
const isL=e=>isD(e)&&e.type===LMS;
const dxFmt=e=>ALLF.includes(e&&e.type)?e.type:'Double Up';
const SMALLF=t=>t==='Winner Take All'||t==='Skins';
const DX_FEE={jr:1000,col:2000,p3:3000,p2:5000,p1:10000,c2:3000,c1:5000},dxFeeL=lv=>S()['dx_fee_'+lv]??DX_FEE[lv]??5000;
const DX_SH={10:[20,15,12,10,9,8,7,7,6,6],15:[17,12.5,10,8.5,7.5,6.5,6,5.5,5,4.5,4,3.5,3.5,3,3]};
const feeShortC=f=>f>=1000&&f%1000===0?fmt$(f).replace(/,000$/,'K'):fmt$(f);
const DXDESC={[LMS]:'19 golfers, 18 holes at Palmetto Stadium. After every hole, the worst score goes home. The final three play the last two holes together. The last nine get paid, and the last man standing wins 7 times his entry.','Double Up':'Finish in the top half and double your entry.','Triple Up':'Finish in the top third and triple your entry.','Winner Take All':'20-golfer fields. The winner takes the whole pot.','Par 3 Challenge':'Eighteen par 3s at Gull Rock. The top 15 get paid, and every hole in one hits the ace jackpot.','Skins':'20-golfer fields. Win a hole outright to take its skin; ties carry to the next hole. Win any skin and get your entry back. The last three holes count double.','Shootout':'The bottom half is cut after round 1. Survive and get your entry back, then the top 10 split the pot. Plus closest-to-the-pin and long-drive bonuses.'};
const T=t=>String(t).startsWith('cx:')?{name:'Custom event'}:t==='wc:p1'?{name:'World Team Cup'}:t===QF?{name:'Quick-Fire Opens'}:t===DU?{name:'Daily special'}:/^d[abc]:/.test(String(t))?{name:`Daily special \u00b7 ${lvName(t.slice(3))}`}:t===MP?{name:'Match Play'}:t===TM?{name:'Team Match Play'}:String(t).startsWith('tm:')?{name:'Team Match Play · '+lvName(t.slice(3))}:String(t).startsWith('qf:')?{name:'Quick-Fire · '+lvName(t.slice(3))}:String(t).startsWith('mp:')?{name:'Match Play · '+lvName(t.slice(3))}:TOURS[t]||{name:t};
const nR=e=>(e&&e.rounds)||4;
const etFmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const when=iso=>etFmt.format(new Date(iso))+' ET';
function until(iso){let s=Math.round((Date.parse(iso)-Date.now())/1000);if(s<=0)return'now';const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?`${d}d ${h}h`:h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`;}
const deadline=e=>Date.parse(e.starts_at)-S().deadline_min*60e3;
const rmin=e=>Number(e&&e.round_min)||S().round_min;
const lmin=e=>Number(e&&e.late_min)||rmin(e); // rounds 3 and 4: longer in tour events (played in twos), shorter at the World Team Cup (its matches are rounds 1 and 2)
const brk=e=>Number(e&&e.break_s)||0; // seconds before rounds 3 and 4, while the pairings go up
const durMin=e=>lmsGrp(e)?lmsEnd({...e,round_min:rmin(e)})/60:nR(e)>4?nR(e)*rmin(e)+(nR(e)-1)*brk(e)/60:(Math.min(nR(e),2)*rmin(e)+Math.max(0,nR(e)-2)*lmin(e))*holesIn(e)/18+Math.max(0,nR(e)-2)*brk(e)/60;
const endsAt=e=>Date.parse(e.starts_at)+durMin(e)*60e3;
const evNow=()=>{const d=D.events.find(x=>x.id===ui.ev),s=ui.board&&ui.board.event&&ui.board.event.id===ui.ev?ui.board.event:null;return d||s?Object.assign({},d||{},s||{}):null;};
function phase(e){if(e.status==='final')return'final';const now=Date.now();if(now<deadline(e))return'open';if(now<Date.parse(e.starts_at))return'closed';return'live';}
const entryOf=(e,g)=>D.entries.find(x=>x.event_id===e.id&&x.golfer_id===g.id);
function inField(e,g){if(isCx(e))return cxIn(e,g);const x=entryOf(e,g);if(x)return x.status==='in';if(isQ(e)||isB(e))return false;return e.test||g.enter_rule==='all'||(g.enter_rule==='signature'&&['Major','Signature','Finale'].includes(e.type));}
/* ---------- apparel: bought once with game cash, worn by any of your golfers (mirror of _shared/apparel.ts) ---------- */
const APPAREL={'tr:gold':{slot:'tr',name:'Gold tracer',c:'#f2c230',price:1000000},'tr:red':{slot:'tr',name:'Red tracer',c:'#ff3b30',price:500000},'tr:neon':{slot:'tr',name:'Neon green tracer',c:'#39ff14',price:500000},'tr:ice':{slot:'tr',name:'Ice blue tracer',c:'#7fe7ff',price:500000},'tr:pink':{slot:'tr',name:'Hot pink tracer',c:'#ff5fd2',price:500000},'tr:purple':{slot:'tr',name:'Purple tracer',c:'#a259ff',price:500000},'tr:rainbow':{slot:'tr',name:'Rainbow tracer',c:'rainbow',price:10000000},'sh:sunday':{slot:'sh',name:'Sunday Red shirt',c:'#b5121b',price:2000000},'sh:green':{slot:'sh',name:'Champion\u2019s Green shirt',c:'#0b5e3a',price:5000000},'sh:gold':{slot:'sh',name:'Gold shirt',c:'#c9a227',price:3000000},'sh:black':{slot:'sh',name:'Midnight shirt',c:'#15181c',price:1000000},'sh:white':{slot:'sh',name:'Tour White shirt',c:'#f4f4f2',price:1000000},'sh:navy':{slot:'sh',name:'Navy shirt',c:'#1c2a4a',price:1000000},'sh:pink':{slot:'sh',name:'Pink shirt',c:'#f19cbb',price:1000000},'sh:lilac':{slot:'sh',name:'Lilac shirt',c:'#b8a2e3',price:1000000},'pa:white':{slot:'pa',name:'White trousers',c:'#eeeeea',price:500000},'pa:black':{slot:'pa',name:'Black trousers',c:'#15171a',price:500000},'pa:navy':{slot:'pa',name:'Navy trousers',c:'#1f2a44',price:500000},'pa:khaki':{slot:'pa',name:'Khaki trousers',c:'#c9b68e',price:500000},'pa:red':{slot:'pa',name:'Loud red trousers',c:'#a3171b',price:1500000},'pa:check':{slot:'pa',name:'Kelly green trousers',c:'#2f8a3a',price:1500000},'cp:white':{slot:'cp',name:'White cap',c:'#f6f6f4',price:250000},'cp:black':{slot:'cp',name:'Black cap',c:'#16181b',price:250000},'cp:navy':{slot:'cp',name:'Navy cap',c:'#1f2a44',price:250000},'cp:red':{slot:'cp',name:'Red cap',c:'#c0262d',price:250000},'cp:gold':{slot:'cp',name:'Gold cap',c:'#d4a52a',price:1000000}};
// flag shirts, one per country (sh:fl-US and so on): the flag itself on the course (g3Flag); `c` is the flag's main colour, for his tracer and the flat map
const FLCOL='BHce1126 IRda0000 IQce1126 IL0038b8 JOff0000 KW00d941 LBee161f OMef2d29 PS009639 QA8d1b3d SA165d31 SY007a3d TRe30a17 AEff0000 YEf10600 ALff0000 AD0018a8 AMd90012 ATc8102e AZ00b9e4 BYce1720 BEf31830 BA000099 BG00966e HRff0000 CYd47600 EE1791ff GEff0000 GR0d5eaf HUd43516 IS003897 XK244aa5 LV981e32 LIce1126 LT006a44 LUed2939 MTcf142b MDde2110 MCf31830 MEc40308 MKd20000 NIRcc0000 PTff0000 RO00319c RU0039a6 SM19b6ef RSc6363c SKee1c25 SI0000bf CHff0000 UA0057b8 VAffe000 WAL00ab39 AF009900 BD006a4e BTffd520 BNf7e017 KH032ea1 HKec1b2e IDe70011 KZ00abc2 KGff0000 LAce1126 MYcc0000 MVd21034 MNda2032 MMfecb00 NPce0000 KPc60000 PK0c590b PHce1126 SGdf0000 LK8d2029 TWff0000 TJcc0000 TLcb000f TM00843d UZ1eb53a VNda251d AGce1126 BS08ced6 BB00267f BZ003f87 BMcf142b BOd52b1e CR0000b4 CU002a8f DM108c00 DO002d62 ECffe800 SV0f47af GDce1126 GT4997d0 GY399408 HT00209f HN18c3df JM009900 NI0067c6 PA0000ab PYd52b1e PEd91023 PRed0000 KNc70000 LC65cfff VCf4f100 SR377e3f TTe00000 UY0038a8 VEffcc00 FJ68bfe5 KIe73e2d MH3b5aa3 FM6797d6 NR002170 PW4aadd6 PGff0000 WSce1126 SB0000d6 TOc10000 TV009fca VUd21034 AOff0000 AR74acdf AU00008b BFde0000 BIcf0921 BJffd600 BR229e45 BW00cbff CAd52b1e CD007fff CFffff00 CGffff00 CIff9a00 CLd52b1e CMfcd116 CNee1c25 COffe800 CV081873 CZd7141a DEff0000 DJ00cc00 DKc8102e DZ006233 EGce1126 ENGce1124 ERbe0027 ESf1bf00 ETef2118 FI002f6c FRe1000f GAffe700 GHfcd116 GMff0000 GNff0000 GQe32118 GWfcd116 IEff7900 INff9933 ITce2b37 JPbd0430 KEbb0000 KMffff00 KRcd2e3a LRcc0000 LS00209f LYe70013 MAc1272d MGfc3d32 MLff0000 MRcd2a3e MUffcd00 MWf31509 MXce1126 MZffca00 NAc70000 NEe05206 NG008753 NLae1c28 NOed2939 NZ00247d PLdc143c RW00a1de SCd92223 SCO0065bd SDf60500 SEfecb00 SL00cd00 SNffff00 SO40a6ff SS0f47af STffce00 SZ3e5eb9 TDfecb00 TGffe300 THa51931 TNe70013 TZ0099ff UGffe700 USbd3d44 ZAe1392d ZM198a00 ZWffd200';
FLCOL.split(' ').forEach(q=>{const k=q.slice(0,-6);if(COUNTRIES[k])APPAREL['sh:fl-'+k]={slot:'sh',name:COUNTRIES[k]+' flag shirt',c:'#'+q.slice(-6),fl:k,price:1000000};});
const ASLOT={tr:'Shot tracer',sh:'Shirt',pa:'Trousers',cp:'Cap'};
// how a golfer looks: his own shirt colour unless he wears a bought one; tracer follows the shirt unless he has his own
function lookOf(g){const cos=(g&&g.cos)||{},it=k=>k&&APPAREL[k],sh=it(cos.sh),tr=it(cos.tr),pa=it(cos.pa),cp=it(cos.cp),shirt=sh?sh.c:(COLORS[g&&g.color]||'#c2362a');
  return {shirt,fl:sh&&sh.fl,tracer:tr?tr.c:shirt,custom:!!tr,pants:pa&&pa.c,cap:cp&&cp.c};}
const owned=()=>Array.isArray(D.me&&D.me.cosmetics&&D.me.cosmetics.own)?D.me.cosmetics.own:[];
const swatch=c=>`<i class="ap-sw${c==='rainbow'?' rb':''}"${c==='rainbow'?'':` style="background:${c}"`}></i>`;
// a little shirt with the flag on it, cut the same way as on the course
const flShirt=c=>{const [a,b]=FLCUT[c]||[.17,.83],w=b-a;return `<i class="ap-fl" aria-hidden="true"><i style="background-image:url(flags/${c.toLowerCase()}.svg);background-size:${(100/w).toFixed(1)}% 100%;background-position:${w>.99?0:(a/(1-w)*100).toFixed(1)}% 0"></i></i>`;};
const swIt=it=>it.fl?flShirt(it.fl):swatch(it.c);
function apparelHTML(){const own=new Set(owned()),ask=ui.apAsk;
  const item=(k,it)=>`<div class="ap-item${own.has(k)?' own':''}">${swIt(it)}<span class="ap-n"><b>${esc(it.fl?COUNTRIES[it.fl]:it.name)}</b><span class="muted small">${own.has(k)?'Owned':fmt$(it.price)}</span></span>${own.has(k)?'<span class="tag gbt">\u2713</span>':ask===k?`<span class="ap-ask"><span class="small">Buy for ${fmt$(it.price)}?</span><button class="btn xs primary" data-act="apBuy" data-v="${k}"${ui.busy||D.me.cash<it.price?' disabled':''}>Yes</button><button class="btn xs" data-act="apNo">No</button></span>`:`<button class="btn xs" data-act="apAsk" data-v="${k}"${D.me.cash<it.price?' disabled title="Not enough cash"':''}>Buy</button>`}</div>`;
  return `<section class="sec"><h2>Apparel</h2><p class="muted small">Paid with game cash. Buy an item once, then dress any of your golfers in it from his page. Everyone watching an event sees what he wears.</p>${flash()}${ui.msg&&ui.apMsg?`<p class="hand">${esc(ui.msg)}</p>`:''}
${['tr','sh','pa','cp'].map(sl=>`<h3 class="sth">${{tr:'Shot tracers',sh:'Shirts',pa:'Trousers',cp:'Caps'}[sl]}</h3><div class="ap-grid">${Object.entries(APPAREL).filter(([,it])=>it.slot===sl&&!it.fl).map(([k,it])=>item(k,it)).join('')}</div>${sl==='sh'?flagShop(own,item):''}`).join('')}</section>`;}
// 80-odd countries: the one picked from the list, then the ones he owns, then his golfers' own countries
function flagShop(own,item){const K=[...new Set([ui.flC,...[...own].filter(k=>APPAREL[k]&&APPAREL[k].fl).map(k=>APPAREL[k].fl),...mine().filter(g=>!g.retired).map(g=>g.country)].filter(c=>APPAREL['sh:fl-'+c]))],ls=Object.keys(COUNTRIES).filter(c=>APPAREL['sh:fl-'+c]).sort((a,b)=>COUNTRIES[a].localeCompare(COUNTRIES[b]));
  return `<h3 class="sth" id="flshop">Flag shirts</h3><p class="muted small">Any country\u2019s flag, front and back, at every event. ${fmt$(1000000)} each. At the World Team Cup everyone wears his own country\u2019s for free, and at college tournaments his school\u2019s colors.</p><label class="field flpick"><span>Pick a country</span><select data-change="flC"><option value="">Choose\u2026</option>${ls.map(c=>`<option value="${c}"${ui.flC===c?' selected':''}>${esc(COUNTRIES[c])}${own.has('sh:fl-'+c)?' (owned)':''}</option>`).join('')}</select></label>
${K.length?`<div class="ap-grid ap-flags">${K.map(c=>item('sh:fl-'+c,APPAREL['sh:fl-'+c])).join('')}</div>`:''}`;}
function wardrobeHTML(g){const own=owned(),cos=g.cos||{},L=lookOf(g);
  const row=sl=>{const mine=own.filter(k=>APPAREL[k]&&APPAREL[k].slot===sl),cur=cos[sl]||'';
    const dflt=sl==='tr'?'Matches his shirt':sl==='sh'?'His own colour':'Standard';
    return `<div class="wd-row"><b>${ASLOT[sl]}</b><div class="wd-chips"><button class="wd-chip${!cur?' on':''}" data-act="apWear" data-v="${sl}|"${!cur?' aria-pressed="true"':''}>${dflt}</button>${mine.map(k=>`<button class="wd-chip${cur===k?' on':''}" data-act="apWear" data-v="${sl}|${k}">${swIt(APPAREL[k])}${esc(APPAREL[k].name)}</button>`).join('')}</div></div>`;};
  return `<section class="sec"><h2>Wardrobe</h2><p class="muted small">What he wears on the course and the colour of his shot tracer. ${own.length?'':'Buy apparel in the <button class="linkbtn" data-act="go" data-v="store">Store</button>, then dress him here.'}${isCol(g.tour)&&SCHD[g.college]?` At college tournaments he wears ${esc(g.college)}\u2019s colors instead: ${scShirt(g.college)}`:''}</p>
<div class="wd-look">${L.fl?flShirt(L.fl):swatch(L.shirt)}<span class="small">Shirt</span>${L.pants?swatch(L.pants)+'<span class="small">Trousers</span>':''}${L.cap?swatch(L.cap)+'<span class="small">Cap</span>':''}${swatch(L.tracer)}<span class="small">Tracer</span></div>
${own.length?['tr','sh','pa','cp'].map(row).join(''):''}</section>`;}
const rainbowAt=(t,o=0)=>`hsl(${Math.round((t*360+o)%360)},95%,58%)`;
/* What clubs and a caddy add on the course (the engine's numbers: +1.5 a club level to every shot in that area, +1.5 a caddy level to the mental skills he helps). */
const CADDY_SK=['mental','momentum','attitude','clutch','iq'],GEARN={s:'wedges and putter',m:'irons',l:'driver and woods'};
const areaOf=k=>'smlx'.split('').find(u=>SUB[u].includes(k));
function gearBoost(g,k){const e=g.eq||{},u=areaOf(k);
  if(k==='pow'&&e.l){const v=Math.min(99,g.sk.pow+e.l*1.5)-g.sk.pow;return v>0?{v,why:'clubs'}:null;}
  if(u&&u!=='x'&&e[u]&&k!=='iwind')return {v:e[u]*1.5,why:'clubs'}; // clubs don't help in the wind
  if(CADDY_SK.includes(k)&&e.x){const v=Math.min(99,g.sk[k]+e.x*1.5)-g.sk[k];return v>0?{v,why:'caddy'}:null;}
  return null;}
const g1=v=>Math.round(v*10)/10;
/* skills with nothing left to gain (m) or very little (n), for your own golfers: my_maxed() in the database says which, never how high the ceilings are */
const maxOf=(id,k)=>{const x=ui.mx&&ui.mx[id];return x?x.m.includes(k)?'m':x.n.includes(k)?'n':'':'';};
const allMax=(id,u)=>(u?SUB[u]:KEYS).every(k=>maxOf(id,k)==='m');
async function loadMax(){if(ui.mxL)return;ui.mxL=true;const {data,error}=await SB.rpc('my_maxed');ui.mxL=false;ui.mxAt=Date.now();if(error||!data)return;const was=JSON.stringify(ui.mx||{});ui.mx=data;if(was!==JSON.stringify(data)&&(ui.view==='range'||ui.view==='golfer')&&!ui.busy)keepScroll(render);}
const mxTag=(g,k)=>{const m=g.manager_id===D.user.id&&maxOf(g.id,k);return m==='m'?' <span class="tag mx">Maxed</span>':m==='n'?' <span class="tag mxn">Nearly maxed</span>':'';};
const subRowO=(g,k,ro,kid)=>{const bo=gearBoost(g,k),base=g.sk[k],eff=bo?base+bo.v:base;const lg=!ro&&ui.view==='range'?lastG(g.id,k):null;return `<div class="sn${kid?' kid':''}">${SUBN[k]}${mxTag(g,k)}<small>${SUBD[k]}</small>${lg?`<small class="lastg">Last session ${gfmt(lg.d)} · ${tday(lg.at)}</small>`:''}${bo?`<small class="gboost">+${g1(bo.v)} from ${bo.why} (${Math.round(base)} base)</small>`:''}</div><div class="track${bo?' hasgb':''}"><i style="width:${clamp(base,0,100)}%;background:${barC(base)}"></i>${bo?`<i class="gb" style="width:${clamp(eff,0,100)-clamp(base,0,100)}%"></i>`:''}</div><div class="sv">${bo?`<span class="gbv">${g1(eff)}</span>`:Math.round(base)}</div>${ro?'':`<button class="btn xs" data-act="train" data-v="${k}" ${g.sessions>0&&maxOf(g.id,k)!=='m'?'':'disabled'}>Drill</button>`}`;};
function umbO(g,u,ro){const v=um(g.sk,u);let rows;
  if(u==='s'){const pv=(g.sk.sputt+g.sk.lputt)/2,pb=((g.eq||{}).s||0)*1.5;rows=['wedge','pitch','chip','bunker'].map(k=>subRowO(g,k,ro)).join('')+`<div class="sn grp">Putting</div><div class="track${pb?' hasgb':''}"><i style="width:${pv}%;background:${barC(pv)}"></i>${pb?`<i class="gb" style="width:${Math.min(100,pv+pb)-pv}%"></i>`:''}</div><div class="sv">${pb?`<span class="gbv">${g1(pv+pb)}</span>`:Math.round(pv)}</div>${ro?'':'<span></span>'}`+subRowO(g,'sputt',ro,1)+subRowO(g,'lputt',ro,1);}
  else rows=SUB[u].map(k=>subRowO(g,k,ro)).join('');
  const c=!ro&&g.coach_id&&D.coaches.find(x=>x.id===g.coach_id),m=c&&c.cr.o?coMultC(c.cr.o[u]):0;
  const R=!ro&&ui.view==='range'&&ui.myRep&&ui.myRep.id===g.id&&ui.myRep.r&&!ui.myRep.r.err?ui.myRep.r[u]:null;
  return `<div class="umb"><div class="uhead"><div><h2>${UMB[u]}</h2>${R?`<p class="scoutl"><b class="grade g${R.grade}">${R.grade}</b><span>Scouts: ${esc(R.room)}</span></p>`:''}<small>${UMBD[u]}${(()=>{const e=(g.eq||{})[u==='x'?'x':u]||0;return e?` <span class="tag gbt">${u==='x'?`${CADL[e]}: +${e*1.5} on the course`:`+${e*1.5} on every shot from ${EQL[e]} ${GEARN[u]}`}</span>`:'';})()}${m?(c.cr.left>0?` <span class="tag">×${m.toFixed(2)} with ${esc(c.name)}</span>`:` <span class="tag hot">Solo today: ${esc(c.name)} booked up</span>`):''}</small></div><b>${Math.round(v)}</b></div><div class="track thick"><i style="width:${v}%;background:${barC(v)}"></i></div><div class="subs${ro?' ro':''}">${rows}</div>${ro?'':(n=>`${n?`<p class="muted small mxnote">${n===SUB[u].length?`Everything here is maxed out. ${esc(g.name)} can't get any better at it.`:`${n} of ${SUB[u].length} skills here ${n===1?'is':'are'} maxed out, so a general session only lifts the rest.`}</p>`:''}<button class="btn sm" data-act="train" data-v="${u}" ${g.sessions>0&&n<SUB[u].length?'':'disabled'} style="align-self:flex-start">General ${UMB[u].toLowerCase()} session</button>`)(SUB[u].filter(k=>maxOf(g.id,k)==='m').length)}</div>`;}
const coMultC=v=>1+(S().coach_max-1)*Math.pow(clamp((v-35)/60,0,1),1.2);
const coOvrC=o=>(o.s+o.m+o.l+o.x)/4;
// what a coach is worth to buy (mirrors coachValue on the server): about 45 lessons at a fair fee for his ratings
const coachValC=o=>Math.max(5000,Math.round(350*Math.pow(1.065,coOvrC(o)-40)*45/500)*500);
const avatarO=g=>`<div class="avatar" style="--c:${COLORS[g.color]||COLORS[0]}">${esc(initials(g.name))}</div>`;
const pips=(n,of)=>`<span class="pips">${Array.from({length:of},(x,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}</span>`;
const tourOf=g=>g.retired?'Retired':isCol(g.tour)?`${g.college?esc(g.college):'Choosing a college'}, college ${classOf(g.yr).toLowerCase()}`:T(g.tour).name;

/* ---------- talking to the server ---------- */
async function call(action,args){
  const {data:{session}}=await SB.auth.getSession();if(!session){go('auth');throw new Error('Please sign in.');}
  let r;try{r=await fetch(FN,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token,apikey:RR_CONFIG.key},body:JSON.stringify({action,...(args||{})})});}catch(e){throw new Error("Couldn't reach the server. Check your connection.");}
  const j=await r.json().catch(()=>({error:'The server sent something odd. Try again.'}));if(!r.ok||j.error)throw new Error(j.error||'Something went wrong.');return j;
}
async function act(action,args,after){
  if(ui.busy)return;ui.busy=true;ui.err='';render();
  try{const r=await call(action,args);if(action==='train'&&typeof tutSet==='function')tutSet(t=>{t.train=1;});if(r.msg)ui.msg=r.msg;if(after)await after(r);await load();}
  catch(e){ui.err=e.message;}
  ui.busy=false;render();
}
const EVCOLS='id,tour,season,week,name,ci,type,purse,fee,pm,starts_at,status,rounds_done,field,test,round_min,late_min,break_s,rounds,cx';
// your golfers, without 'hist' (every event each has played: most of the bytes); a golfer's history loads when his page opens
const GCOLS='id,manager_id,stable,name,country,college,color,cos,arch,tour,pool_season,career,yr,sk,eq,fatigue,conf,carry,sessions,trained,coach_id,enter_rule,orders,stats,seasons,trophies,best,s_pts,retired,ret_age,cr,ask,listed_at,created_at,updated_at,offers,val,joined_at,xfer';
const QWIN=2*36e5; // quick events: the last two hours (your results go back further, from my_results)
// light: the 30-second background refresh, which re-reads your golfers only every two minutes
// The background refresh skips what the open page doesn't show: the news feed (only on News), the coach list
// (Range, Roster, a golfer's page, Market) and the market list (Market, a player's page), each re-read at most once a minute there.
const MECOLS='id,name,cash,cosmetics,prospect,rerolls,scout_packs,scout_owed,is_admin,created_at,terms_v,terms_at,auto_orders';
async function load(light){
  const uid=D.user.id,needG=!light||!D.gAt||Date.now()-D.gAt>120e3,v=ui.view,now=Date.now(),
    needNews=!light||v==='news'||!D.me||D.me.news===undefined,
    needCo=!light||!D.coaches||(['range','golfer','stable','market','player'].includes(v)&&now-(D.coAt||0)>60e3),
    needMk=!light||!D.market||(['market','player'].includes(v)&&now-(D.mkAt||0)>60e3);
  const [me,gs,ev,en,w,st,co,mk,qk,qe]=await Promise.all([
    SB.from('managers').select(needNews?'*':MECOLS).eq('id',uid).maybeSingle(),
    needG?SB.from('golfers').select(GCOLS).eq('manager_id',uid).order('created_at'):Promise.resolve({data:D.golfers,keep:true}),
    // tour events from the last three days, and the quick events (Quick-Fire, Match Play) only from the last six hours:
    // there are dozens of those an hour, and one shared list would crowd the Finales out
    SB.from('events').select(EVCOLS).gte('starts_at',new Date(Date.now()-3*864e5).toISOString()).not('tour','like','qf:%').not('tour','like','mp:%').not('tour','like','tm:%').not('tour','like','da:%').not('tour','like','db:%').not('tour','like','dc:%').order('starts_at').limit(400),
    // only entries for the events loaded below: a busy manager has thousands of old Quick-Fire entries,
    // and the server returns at most 1,000 rows, so loading them all used to drop the newest ones
    SB.from('entries').select('*,events!inner(starts_at,tour)').eq('manager_id',uid).gte('events.starts_at',new Date(Date.now()-3*864e5).toISOString()).not('events.tour','like','qf:%').not('events.tour','like','mp:%').not('events.tour','like','tm:%').not('events.tour','like','da:%').not('events.tour','like','db:%').not('events.tour','like','dc:%'),
    SB.from('world').select('*').maybeSingle(),
    SB.from('settings').select('key,value'),
    needCo?SB.from('golfers').select('id,name,country,manager_id,stable,cr,best,tour,stats,trophies,ret_age,color,ask,listed_at').eq('retired',true).not('cr','is',null):Promise.resolve({data:D.coaches}),
    needMk?SB.from('golfers').select('id,name,country,manager_id,stable,sk,yr,tour,college,ask,arch,stats,listed_at,color,val,eq').not('ask','is',null).eq('retired',false).order('ask'):Promise.resolve({data:D.market}),
    SB.from('events').select(EVCOLS).gte('starts_at',new Date(Date.now()-QWIN).toISOString()).or('tour.like.qf:*,tour.like.mp:*,tour.like.tm:*,tour.like.da:*,tour.like.db:*,tour.like.dc:*').order('starts_at').limit(600),
    SB.from('entries').select('*,events!inner(starts_at,tour)').eq('manager_id',uid).gte('events.starts_at',new Date(Date.now()-QWIN).toISOString()).or('tour.like.qf:*,tour.like.mp:*,tour.like.tm:*,tour.like.da:*,tour.like.db:*,tour.like.dc:*',{referencedTable:'events'}),
  ]);
  const oldNews=D.me&&D.me.news;D.me=me.data;if(D.me&&!needNews)D.me.news=oldNews;if(needCo&&!co.error)D.coAt=now;if(needMk&&!mk.error)D.mkAt=now;D.golfers=gs.data||[];if(needG&&!gs.error)D.gAt=Date.now();D.events=(ev.data||[]).concat(qk.data||[]).filter(e=>e.tour!=='col1'&&e.tour!=='col2'&&!(e.cx&&e.cx.priv&&e.cx.by!==uid)).sort((a,b)=>a.starts_at<b.starts_at?-1:a.starts_at>b.starts_at?1:0);/* the old college circuits are gone */D.entries=(en.data||[]).concat(qe.data||[]);if(en.error||qe.error){const f=await SB.from('entries').select('*').eq('manager_id',uid).order('created_at',{ascending:false}).limit(1000);D.entries=f.data||D.entries;}
  await loadOffers();
  await loadStars();
  if(D.me&&D.me.terms_v!==TERMS_V&&D.user&&D.user.user_metadata&&D.user.user_metadata.terms_v===TERMS_V&&!ui.tSync){ui.tSync=1;call('acceptTerms',{v:TERMS_V,agree:true,age13:true}).then(()=>{D.me.terms_v=TERMS_V;}).catch(()=>{ui.tSync=0;});}
  await loadQToday();
  // how many golfers other managers have entered in each open Quick-Fire and Match Play, for the Events page
  D.qIn={};const qOpen=D.events.filter(e=>(isQ(e)||isB(e))&&phase(e)==='open').map(e=>e.id);
  if(qOpen.length){const {data:qa}=await SB.from('entries').select('event_id,manager_id').in('event_id',qOpen).eq('status','in').neq('manager_id',uid);
    for(const x of qa||[]){const o=D.qIn[x.event_id]||(D.qIn[x.event_id]={n:0,m:new Set(),c:{},t:0});o.n++;o.m.add(x.manager_id);o.c[x.manager_id]=(o.c[x.manager_id]||0)+1;}
    for(const id in D.qIn){const o=D.qIn[id];o.t=Object.values(o.c).reduce((a,n)=>a+Math.ceil(n/(S().tm_size||2)),0);}}
  D.world=w.data;D.coaches=co.data||[];D.market=mk.data||[];
  D.settings={...DEFAULTS};(st.data||[]).forEach(r=>D.settings[r.key]=r.value);
  if(!D.me)ui.view='join';else{if(!isGuest())try{localStorage.setItem('rr_seen','1');}catch(e){}if(['join','pick','loading'].includes(ui.view))ui.view=firstOn()?(firstGet().step==='events'?'events':'first'):mine().length?'stable':D.me.started===false&&!D.golfers.length?'pick':'scout';}
}

/* ---------- views ---------- */
function nav(){
  const n=document.getElementById('nav');if(!n)return;
  if(ui.view==='pick'&&!D.user){n.innerHTML='<button class="btn sm" data-act="go" data-v="auth">Sign in</button>';return;}
  if(!D.me||ui.view==='auth'||ui.view==='first'){n.innerHTML='';return;}
  const nOff=offNeeds(),tabs=[['stable',nOff?`Roster · ${nOff}`:'Roster'],['range','Range'],['events','Events'],['standings','Standings'],['market','Market'],['search','Search'],['records','Records'],['store','Store'],['books','Books'],['news','News'],['league','League'],['guide','How it works']].concat(D.me.is_admin?[['admin','Admin']]:[]);
  n.innerHTML=`<span class="cash${D.me.cash<0?' red':''}">${fmt$(D.me.cash)}</span>`+tabs.map(([v,l])=>`<button class="btn sm${ui.view===v||(v==='league'&&ui.view==='mgr')||(v==='events'&&ui.view==='board')||(v==='stable'&&ui.view==='golfer')||(v==='standings'&&ui.view==='school')||(v==='search'&&(ui.view==='compare'||ui.view==='player'&&(ui.from==='search'||ui.from==='compare')))?' on':''}" data-act="go" data-v="${v}">${l}</button>`).join('')+`<button class="btn sm" data-act="signOut">Sign out</button>`;
}
function flash(){return `${ui.err?`<p class="under" role="alert">${esc(ui.err)}</p>`:''}`;}
const V={
loading:()=>`<section class="intro"><p class="lede">Loading the world…</p></section>`,
auth(){const a=ui.auth,m=a.mode;
  const head={in:'Sign in',up:'Create an account',forgot:'Reset your password',newpass:'Choose a new password'}[m];
  const lede={in:'Range Rat is now one shared world. Your golfers play in the same timed events as everyone else, on weeknight evenings.',up:'One account, one roster. Your friends sign up the same way and you meet them in the field.',forgot:"Enter your email and we'll send a link to set a new password.",newpass:'Enter a new password for your account.'}[m];
  const btn={in:'Sign in',up:'Create account',forgot:'Send reset link',newpass:'Save password'}[m];
  return `<section class="intro"><p class="eyebrow">Range Rat online</p><h1>${head}</h1><p class="lede">${lede}</p></section>
<form class="stack authform" id="authForm" novalidate>
 ${m!=='newpass'?`<label class="field" for="aEmail"><span>Email</span><input id="aEmail" type="email" autocomplete="email" required value="${esc(a.email||'')}"></label>`:''}
 ${m!=='forgot'?`<label class="field" for="aPass"><span>Password</span><input id="aPass" type="password" autocomplete="${m==='in'?'current-password':'new-password'}" minlength="8" required></label>`:''}
 ${a.msg?`<p class="${a.err?'under':'hand'}" role="status">${esc(a.msg)}</p>`:''}
 ${m==='up'?`<label class="chk"><input type="checkbox" id="tUp"> I\u2019m 13 or older and agree to the <button class="linkbtn" type="button" data-act="go" data-v="terms">Terms of Use</button>.</label>`:''}
 <div class="row" style="justify-content:flex-start"><button class="btn primary" type="submit" ${a.busy?'disabled':''}>${a.busy?'Working…':btn}</button></div>
 <div class="row" style="justify-content:flex-start">${m==='in'?'<button class="btn sm" type="button" data-act="authMode" data-v="up">Create an account</button><button class="btn sm" type="button" data-act="authMode" data-v="forgot">Forgot password</button>':m!=='newpass'?'<button class="btn sm" type="button" data-act="authMode" data-v="in">Back to sign in</button>':''}</div>
 ${m==='in'||m==='up'?`<div class="guestbox"><b>New here?</b><span class="muted small">Pick a golfer and play your first event right away, no email needed. Save your progress with an email whenever you like.</span><button class="btn" type="button" data-act="go" data-v="pick">Pick my first golfer</button></div>`:''}
 <p class="muted small"><button class="linkbtn" type="button" data-act="go" data-v="guide">How the game works</button> · Your old single-player career is still at <a href="solo/">the solo game</a>.</p>
</form>`;},
scout(){const p=D.me.prospect,sb=!D.golfers.length&&sendsIn().length?`<section class="sec deals">${sendsHTML()}${flash()}</section>`:'',full=!roomFor({tour:'jr',yr:1}),P=ui.pros;
  if(!p)return `${sb}<section class="intro"><h1>Scout a junior</h1><p class="lede">Signing a junior costs ${fmt$(S().recruit_cost)}. He starts at 15 on the Junior Tour.${D.me.scout_owed?` You sent a junior to another roster, so this search has no free extra looks: 3 more cost ${fmt$(scoutCost())}.`:' You get a first look and 3 more for free.'}</p></section><section class="sec">${flash()}<button class="btn primary" data-act="scout" data-v="fresh" ${full||ui.busy?'disabled':''}>Send the scouts out</button>${full?`<p class="muted small">${fullMsg({tour:'jr',yr:1})}</p>`:''}</section>`;
  const g={sk:p.sk,sessions:0};
  return `${sb}<section class="intro"><p class="eyebrow">Junior prospect</p><h1>${esc(p.arch)}</h1><p class="lede">Signing fee ${fmt$(S().recruit_cost)}. He starts at 15: three seasons on the Junior Tour, then college offers at 18, four college seasons, sixteen as a pro and ten on the senior circuit. One season is one week.</p></section>
<section class="sec prospect stack">
 <label class="field" for="gname"><span>Name</span><input id="gname" type="text" maxlength="22" value="${esc(P.name)}" placeholder="Leave blank for a random name"></label>
 <label class="field" for="gcountry"><span>Country</span><select id="gcountry">${Object.keys(COUNTRIES).sort((a,b)=>COUNTRIES[a].localeCompare(COUNTRIES[b])).map(c=>`<option value="${c}"${c===P.country?' selected':''}>${COUNTRIES[c]}</option>`).join('')}</select></label>
 <div class="field"><span>Shirt</span><div class="swatches">${COLORS.slice(0,6).map((c,i)=>`<button class="sw${i===P.color?' on':''}" style="background:${c}" data-act="pcolor" data-v="${i}" aria-label="Shirt colour ${i+1}"></button>`).join('')}</div></div>
 <p class="hand">Ceiling grades: short game ${p.grade.s}, irons ${p.grade.m}, long game ${p.grade.l}, the head ${p.grade.x}. The scouts have been wrong before.</p>
 ${flash()}
 <div class="row">${D.me.rerolls>0?`<button class="btn" data-act="scout" ${ui.busy?'disabled':''}>Scout another (${D.me.rerolls} ${D.me.scout_packs?'left':'free'})</button>`:`<button class="btn" data-act="scout" data-v="pay" ${ui.busy||D.me.cash<scoutCost()?'disabled':''}>3 more for ${fmt$(scoutCost())}</button>`}<button class="btn primary" data-act="sign" ${full||ui.busy||D.me.cash<S().recruit_cost?'disabled':''}>Sign him for ${fmt$(S().recruit_cost)}</button></div>
 <p class="muted small">${D.me.rerolls>0?`Then 3 more looks cost ${fmt$(scoutCost())}, and the price goes up by ${fmt$(S().scout_pack_cost??10000)} each time.`:`That buys 3 more looks, starting with the next junior. The 3 after that would cost ${fmt$(scoutCost()+(S().scout_pack_cost??10000))}.${D.me.cash<scoutCost()?' You don\u2019t have enough in the bank.':''}`} Signing a junior starts the price over.</p>
</section><section class="umbs">${'smlx'.split('').map(u=>umbO(g,u,true)).join('')}</section>`;},
stable(){
  if(!D.golfers.length)return V.scout();
  const act=mine(),coaches=D.golfers.filter(x=>x.retired);
  const card=g=>`<button class="rcard" data-act="golfer" data-v="${g.id}"><div class="rtop">${avatarO(g)}<div class="rwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span>Age ${ageOf(g.yr)} \u00b7 ${tourOf(g)}</span>${qPill(g)}</div><div class="rovr"><b>${Math.round(ovr(g.sk))}</b><span>OVR</span></div></div>
  <div class="rbars">${'smlx'.split('').map(u=>{const v=um(g.sk,u);return `<span class="rl">${UMB[u]}</span><span class="track"><i style="width:${clamp(v,0,100)}%;background:${barC(v)}"></i></span><b>${Math.round(v)}</b>`;}).join('')}</div>${gearPips(g)}
  ${offIn().some(o=>o.golfer_id===g.id&&o.status==='open')?'<span class="tag hot">Offer waiting</span> ':''}${g.offers?offTag(g):g.sessions>0?`<span class="tag">${g.sessions} range session${g.sessions>1?'s':''} left today</span>`:''}</button>`;
  const P=roPref(),co=P.m==='c'&&coaches.length>0,list=`<section class="sec rolist" id="roList">${roList(card)}</section>`,nOf=offNeeds(),dh=dealsHTML(),deals=dh?`<div id="deals">${dh}</div>`:'',jump=nOf?`<button class="rojump" data-act="roDeals"><b>${nOf} offer${nOf>1?'s':''} waiting for your answer</b><span>See ${nOf>1?'them':'it'} \u2193</span></button>`:'',urgent=`${ui.err||ui.msg?`<section class="sec">${flash()}${ui.msg?`<p class="hand">${esc(ui.msg)}</p>`:''}</section>`:''}`;
  return `<section class="intro"><p class="eyebrow">Locker room</p><h1>${esc(D.me.name)}</h1>${co?'<p class="lede">Your coaches teach your golfers for free and earn lesson fees from other rosters. Tap one for his page.</p>':`<p class="lede">${grpN('jr')} of ${grpCap('jr')} junior places and ${grpN('col')} of ${grpCap('col')} college places used; pros and seniors are unlimited. Tap a golfer for his full page.</p>`}<div class="row" style="justify-content:flex-start"><button class="btn primary sm" data-act="go" data-v="range">Range and lessons</button>${!co&&roomFor({tour:'jr',yr:1})?'<button class="btn sm" data-act="go" data-v="scout">+ Scout a junior</button>':''}</div>${co?'':autoTrainHTML()}
${coaches.length?`<div class="roseg" role="group" aria-label="Show"><button class="${co?'':'on'}" data-act="roMode" data-v="g" aria-pressed="${!co}">Golfers <b>${act.length}</b></button><button class="${co?'on':''}" data-act="roMode" data-v="c" aria-pressed="${co}">Coaches <b>${coaches.length}</b></button></div>`:''}</section>
${co?urgent+jump+list+deals:`${offersBanner()}${urgent}${jump}${recapDue()?recapHTML(true):''}${list}${deals}${alertsNudge()}\n${raceHTML()}`}`;},
golfer(){
  if(!ui.mxAt||Date.now()-ui.mxAt>5*60e3)setTimeout(loadMax,0);
  if(!D.golfers.length)return V.scout();
  const g=G();ui.sel=g.id;
  // one compact switcher (previous, a list split into golfers and coaches, next) instead of a button per golfer
  const gl=D.golfers.filter(x=>!x.retired),cl=D.golfers.filter(x=>x.retired),ord=gl.concat(cl),gi=ord.findIndex(x=>x.id===g.id),prv=ord[(gi-1+ord.length)%ord.length],nxt=ord[(gi+1)%ord.length];
  const opt=x=>`<option value="${x.id}"${x.id===g.id?' selected':''}>${esc(x.name)}${x.retired?'':` · ${esc(isCol(x.tour)?'College':T(x.tour).name)}`}</option>`;
  const picker=ord.length>1?`<div class="gpick"><button class="btn sm" data-act="sel" data-v="${prv.id}" aria-label="Previous: ${esc(prv.name)}">‹</button><label class="field" for="gPick"><span class="sr">Switch to another golfer</span><select id="gPick" data-change="gpick">${gl.length?`<optgroup label="Golfers (${gl.length})">${gl.map(opt).join('')}</optgroup>`:''}${cl.length?`<optgroup label="Coaches (${cl.length})">${cl.map(opt).join('')}</optgroup>`:''}</select></label><button class="btn sm" data-act="sel" data-v="${nxt.id}" aria-label="Next: ${esc(nxt.name)}">›</button><span class="muted small">${gi+1} of ${ord.length}</span></div>`:'';
  const head=`<section class="sec"><div class="gnav"><button class="btn sm" data-act="go" data-v="stable">\u2190 Roster</button>${picker}</div><div class="who">${avatarO(g)}<div><h1>${flagHTML(g.country)} ${esc(g.name)}</h1><p class="muted">${g.arch?esc(g.arch)+'. ':''}Age ${ageOf(g.yr)}. ${tourOf(g)}. Overall ${Math.round(ovr(g.sk))}.</p>${g.retired?'':`<p>${qPill(g)}</p>`}<button class="btn sm" data-act="bkg" data-v="${g.id}">His books: spending and earnings</button>${g.retired?'':` <button class="btn sm" data-act="cmpOpen" data-v="${g.id}">Compare him</button>`}</div></div></section>`+offersHTML(g)+schoolSec(g);
  const hisOff=offIn().filter(o=>o.golfer_id===g.id),offSec=hisOff.length?`<section class="sec deals"><h2>Offers for him</h2>${hisOff.map(dealRow).join('')}${flash()}${ui.msg?`<p class="hand">${esc(ui.msg)}</p>`:''}</section>`:'';
  if(g.retired)return head+offSec+coachMine(g)+renameHTML(g)+giftHTML(g);
  if(!ui.myRep||ui.myRep.id!==g.id)loadMyReport(g.id);
  const scout=`<section class="sec"><h2>Scouting report</h2>${reportBody(g,ui.myRep&&ui.myRep.id===g.id?ui.myRep.r:null)}</section>`;
  const ups=D.events.filter(e=>isQF(e)&&canPlay(e,g)&&phase(e)==='open').slice(0,2).concat(D.events.filter(e=>e.tour===g.tour&&e.status!=='final').slice(0,5));
  return head+offSec+scout+`
<section class="sec"><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn primary sm" data-act="go" data-v="range">Range and lessons</button><span class="muted small">${g.sessions>0?`${g.sessions} range session${g.sessions>1?'s':''} left today.`:'Done on the range for today.'} ${g.coach_id&&D.coaches.find(x=>x.id===g.coach_id)?`Coach: ${esc(D.coaches.find(x=>x.id===g.coach_id).name)}.`:'No coach.'}</span></div></section>
<section class="sec">
 <h2>His events</h2>
 <label class="field" for="eRule"><span>Enter him automatically in</span><select id="eRule" data-change="rule">${[['all','Every event'],['signature','Majors (Premier Tour) and the Finale only'],['none','Nothing: I enter him by hand']].map(([v,l])=>`<option value="${v}"${g.enter_rule===v?' selected':''}>${l}</option>`).join('')}</select></label>
 ${ups.length?`<div class="shop">${ups.map(e=>evItem(e,g)).join('')}</div>`:'<p class="muted">Nothing scheduled yet on his tour.</p>'}
 <p class="muted small">Entries close ${S().deadline_min} minutes before the start. Auto entries pay the fee when entries close.</p>
</section>
${g.retired?'':wrLine(g)}<section class="sec"><h2>Equipment and caddy</h2><p class="muted small">His clubs and caddy go with him if you sell him.</p><div class="shop">${'smlx'.split('').map(u=>{const l=(g.eq||{})[u]||0,N=u==='x'?CADL:EQL;return `<div class="item"><b>${u==='x'?'Caddy':EQN[u]}</b>${pips(l,3)}<span>Now: ${N[l]}.${l<3?` Next: ${N[l+1]}.`:''}${u==='x'?' Steadies the mental game: course management, nerve under pressure, composure and bouncing back.':''}</span>${l<3?`<button class="btn sm" data-act="gear" data-v="${u}" ${D.me.cash<EQC[l]||ui.busy?'disabled':''}>Upgrade for ${fmt$(EQC[l])}</button>`:'<span class="tag">Best available</span>'}</div>`;}).join('')}</div></section>${wardrobeHTML(g)}
<section class="sec"><h2>His career</h2>${honoursHTML(g)}${careerHTML(g)}</section>
<section class="sec"><h2>Transfer</h2>${sellHTML(g)}</section>
${g.yr>=S().coach_age_yr?`<section class="sec"><h2>Retire to coach</h2><p class="muted">He's old enough to hang up his spikes and coach. His lessons are free for your golfers, and other managers pay you to book him.</p>${ui.confirm==='retire'?`<div class="row" style="justify-content:flex-start"><button class="btn primary sm" data-act="retire">Yes, retire him</button><button class="btn sm" data-act="confirm" data-v="">Keep playing</button></div>`:'<button class="btn sm" data-act="confirm" data-v="retire">Retire him</button>'}</section>`:''}
${renameHTML(g)}${giftHTML(g)}`;},
range(){
  if(!ui.mxAt||Date.now()-ui.mxAt>5*60e3)setTimeout(loadMax,0);
  const act=mine();if(!act.length)return `<section class="intro"><h1>The range</h1><p class="lede">Sign a junior first, then bring him here to practise.</p><button class="btn primary" data-act="go" data-v="scout">Scout a junior</button></section>`;
  const g=G()&&!G().retired?G():act[0];ui.sel=g.id;
  const qd=qToday(g.id),cap=S().daily_events??5,o=g.orders||{};
  const many=act.length>1,open=many&&(ui.rgOpen??act.length>6);
  if(open)return `<section class="intro"><p class="eyebrow">Range and lessons</p><h1>Who's training?</h1><p class="lede">${rgLeftTxt(act)}</p></section><section class="sec">${flash()}${rgList(g)}</section>`;
  const picker=many?rgNav(g):'';
  return `<section class="intro"><p class="eyebrow">Range and lessons</p><h1>${flagHTML(g.country)} ${esc(g.name)}</h1><p class="muted">Age ${ageOf(g.yr)}. ${tourOf(g)}. Overall ${Math.round(ovr(g.sk))}. <button class="linkbtn" data-act="golfer" data-v="${g.id}">His page</button></p>${picker}</section>
<section class="sec">
 <h2>Today on the range</h2>
 <div class="row"><span class="meters"><span class="meter"><span class="lab">Quick events left</span>${pips(Math.max(0,cap-qd),cap)}<b>${Math.max(0,cap-qd)}/${cap}</b></span><span class="meter"><span class="lab">Range session</span>${pips(Math.max(0,g.sessions),S().sessions_per_day)}<b>${Math.max(0,g.sessions)}/${S().sessions_per_day}</b></span></span></div>
 ${(()=>{const c=g.coach_id&&D.coaches.find(x=>x.id===g.coach_id);return g.sessions>0?(c?(c.cr.left>0?`<p class="cline ok">Coached by <b>${esc(c.name)}</b>: ${c.cr.left} lesson${c.cr.left>1?'s':''} left today.</p>`:`<p class="cline out"><b>${esc(c.name)} is out of lessons today.</b> Training now means working alone. <button class="linkbtn" data-act="cpjump">Pick another coach</button></p>`):`<p class="cline">Working alone today. <button class="linkbtn" data-act="cpjump">Pick a coach</button></p>`):'';})()}
 <p class="hand trainlog">${esc(ui.msg||(g.sessions>0?(n=>`${n===1?'One session':`${['','','Two','Three','Four','Five'][n]||n} sessions`} a day. A drill pushes one skill hard; a general session lifts a whole area a little. Gains shrink as he nears his ceiling.`)(S().sessions_per_day):'He’s done on the range today. New sessions come at midnight New York time. Any you leave unused, his standing orders spend.'))}</p>
 ${flash()}
 <div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="train" data-v="rest" ${g.sessions>0&&!ui.busy?'':'disabled'}>Give him a day off</button>${S().rust_per_day>0?`<span class="muted small">Areas he doesn't work on get slightly rusty each day.</span>`:''}</div>
</section>
${coachBoard(g)}
${(()=>{if(!ui.myRep||ui.myRep.id!==g.id)loadMyReport(g.id);loadTlog(g.id);return '';})()}<section class="umbs">${'smlx'.split('').map(u=>umbO(g,u)).join('')}</section>
${many?`<section class="sec">${rgNav(g)}</section>`:''}
${tlogHTML(g)}
<section class="sec">
 <h2>Standing orders</h2>
 <p class="muted small">If his session goes unused by midnight, he follows these on his own. If what you picked is maxed out, he works on his weakest area that isn't.</p>
 <div class="row" style="justify-content:flex-start;flex-wrap:wrap">
  <label class="field" for="oFocus"><span>Work on</span><select id="oFocus">${ordOpts(o.focus,g.id)}</select></label>

 </div>
 <div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="orders" ${ui.busy?'disabled':''}>Save orders</button></div>
</section>
`;},
events:()=>eventsHTML(),
board(){const b=ui.board,e=evNow();
  if(!e)return '<section class="sec"><p class="muted">Loading the board…</p></section>';
  const back='<button class="btn sm" data-act="go" data-v="events">← Events</button>';
  const ph=phase(e);
  const head=`<section class="intro"><p class="eyebrow">${isMajor(e)?'Major championship \u00b7 ':''}${T(e.tour).name}${e.test&&!isCx(e)?' \u00b7 test event':''}</p><h1>${esc(e.name)}</h1><p class="lede">${COURSES[e.ci].name}: ${COURSES[e.ci].blurb}${e.cx&&(holesIn(e)<18||e.cx.start>1)?'':playsHTML(e.ci)} Starts ${when(e.starts_at)}. ${e.cx?cxWords(e):isT(e)?`Teams of ${(S().tm_size||2)===2?"two":S().tm_size}, best ball: each hole the team's lowest score counts. Nine holes a match, knockout. ${e.status==='open'?`Pot so far ${fmt$(e.fee*tmTeams(e).teams)}`:`Pot ${fmt$(e.purse)}`}.`:isM(e)?`Knockout match play, nine holes a match. ${e.status==='open'?`Pot so far ${fmt$((e.purse||0)+e.fee*((ui.preview&&ui.preview.eid===e.id)?ui.preview.rows.length:0))}`:`Pot ${fmt$(e.purse)}`}.`:isD(e)?`${isL(e)?'':'Two rounds. '}Buy-in ${fmt$(e.fee)}. ${DXDESC[dxFmt(e)]}`:isQ(e)?`Two rounds, no cut. ${e.status==='open'?`Pot so far ${fmt$(qfBase(e.tour.slice(3))+S().qf_add*((ui.preview&&ui.preview.eid===e.id)?ui.preview.rows.length:0))}`:`Pot ${fmt$(e.purse)}`}.`:isW(e)?`${nR(e)>4?'32 teams of four in a knockout bracket, with a different game every round.':'24 nations, four golfers each, four rounds of different games.'} Purse ${fmt$(e.purse)}.`:isCol(e.tour)?`${nR(e)*18} holes, no cut. ${e.type==='Finale'?`The top ${TM_N} schools play for the national title, team and individual.`:'Two prizes: the team title, school against school with the best four of five scores counting, and the individual title.'} Purse ${fmt$(e.purse)}, plus ${fmt$(Math.round(e.purse*(S().col_team_pct??.5)))} for the teams.`:`Purse ${fmt$(e.purse)}.`}${!isQ(e)&&!e.test&&S().ace_bonus>0?` Any hole in one by a manager's golfer earns a ${fmt$(S().ace_bonus)} bonus.`:''}</p>${back}</section>`;
  if(isB(e)&&ph!=='open')return head+mpView(e);
  if(isW(e)&&ph==='open')return head+`<section class="sec"><p>Teams are picked in ${until(new Date(deadline(e)).toISOString())}.</p></section>`+cupPreHTML(e);
  if(isW(e)&&ph==='closed')return head+`<section class="teebox"><p class="eyebrow">The teams are in</p><h2>Tees off in</h2><div class="teeclock" id="teeClock" data-at="${e.starts_at}">${clockTxt(e.starts_at)}</div></section>`+(b&&b.cup?cupHTML(b,e):'');
  if(isW(e)&&b&&b.cup)return head+(e.status==='final'?cupChampHTML(b,e):'')+watchHTML(b,e)+`<div id="boardBox">${cupHTML(b,e)}</div>`;
  if(ph==='open'&&isT(e))return head+tmOpenHTML(e);
  if(ph==='open'&&isCx(e))return head+`<section class="sec"><h2>Starts in ${until(e.starts_at)}</h2><p class="muted small">Nobody has to enter: the golfers below are in already.${e.cx.fill?` Regulars fill it up to ${e.cx.size}.`:''}</p></section>`+previewHTML(e);
  if(ph==='open'){const gs=mine().filter(g=>canPlay(e,g)),todo=gs.filter(g=>!inField(e,g)),cost=(e.test?0:e.fee)*todo.length;
    return head+`<section class="sec"><h2>Entries close in ${until(new Date(deadline(e)).toISOString())}</h2>${todo.length>1?`<div class="row" style="justify-content:flex-start;flex-wrap:wrap;margin-bottom:8px"><button class="btn primary sm" data-act="enterAll" data-v="${e.id}" ${ui.busy||D.me.cash<cost?'disabled':''}>Enter all ${todo.length}${cost?` for ${fmt$(cost)}`:''}</button>${D.me.cash<cost?'<span class="muted small">Not enough money for all of them.</span>':''}</div>`:''}${gs.length?`<div class="shop">${gs.map(g=>evItem(e,g,true)).join('')}</div>`:'<p class="muted">None of your golfers play on this tour.</p>'}${flash()}</section><div class="fieldpay">${previewHTML(e)}${isM(e)?mpPayHTML(e):payoutHTML(e)}</div>`;}
  if(ph==='closed')return head+teeHTML(e,b);
  if(!b||!b.players)return head+'<section class="sec"><p class="muted">Loading the board…</p></section>';
  if(!b.players.length)return head+`<section class="sec"><p class="muted">Setting the field. The first tee time is ${until(e.starts_at)} away.</p></section>`;
  return head+(e.status==='final'?teamChampHTML(b,e)+podiumHTML(b,e):'')+watchHTML(b,e)+`<div id="boardBox">${boxHTML(b,e)}</div>`;},
standings(){const cur=D.world?D.world.season:1,ss=ui.sseason&&ui.sseason<cur?ui.sseason:null;if(ui.wr)return stHead(cur,null,'w')+wrHTML();if(ui.tour===WC)return stHead(cur,null,'c')+cupStandHTML(cur);return stTour(cur,ss);},
market(){const full=!roomFor({tour:'jr',yr:1}),list=D.market.filter(m=>m.manager_id!==D.user.id),own=D.market.filter(m=>m.manager_id===D.user.id),cl=D.coaches.filter(c=>c.ask&&c.manager_id!==D.user.id).sort((a,b)=>a.ask-b.ask),cown=D.coaches.filter(c=>c.ask&&c.manager_id===D.user.id);
  return `<section class="intro"><h1>Transfer market</h1><p class="lede">Golfers already playing on the tours, looking for a manager, plus any listed by other managers. Buying from a manager pays them directly.</p></section>
${watchListHTML()}
${own.length||cown.length?`<section class="sec mine-list"><h2>Your listings</h2><div class="shop">${cown.map(c=>`<div class="item"><b><button class="linkbtn" data-act="golfer" data-v="${c.id}">${flagHTML(c.country)}${esc(c.name)}</button></b><span>Coach. Coaching overall ${Math.round(coOvrC(c.cr.o||{s:0,m:0,l:0,x:0}))}. Worth about ${fmt$(coachValC(c.cr.o||{s:0,m:0,l:0,x:0}))}.</span><span class="tag hot">${fmt$(c.ask)}</span><button class="btn sm" data-act="golfer" data-v="${c.id}">Change price</button></div>`).join('')}${own.map(m=>{const val=gVal(m);return `<div class="item"><b><button class="linkbtn" data-act="golfer" data-v="${m.id}">${flagHTML(m.country)}${esc(m.name)}</button></b><span>Age ${ageOf(m.yr)}. ${isCol(m.tour)?`College ${classOf(m.yr).toLowerCase()}`:T(m.tour).name}. Overall ${Math.round(ovr(m.sk))}. Market value ${fmt$(val)}.</span><span>Listed ${until(new Date(Date.now()+(Date.now()-Date.parse(m.listed_at))).toISOString())} ago. Other managers and rival coaches can see him.</span><span class="tag hot">${fmt$(m.ask)}</span><button class="btn sm" data-act="golfer" data-v="${m.id}">Change price</button><button class="btn sm" data-act="unlistid" data-v="${m.id}" ${ui.busy?'disabled':''}>Take him off</button></div>`;}).join('')}</div></section>`:''}
<section class="sec">${flash()}${ui.msg?`<p class="hand">${esc(ui.msg)}</p>`:''}
<div class="shop"><div class="item"><b>Junior prospect</b><span>${fmt$(S().recruit_cost)}. Starts at 15 on the Junior Tour and is yours to develop.</span><button class="btn sm" data-act="go" data-v="scout" ${full?'disabled':''}>Scout juniors</button></div></div>
 <div class="roster mkt">${list.map(m=>{const val=gVal(m),d=m.ask/val;return `<div class="rcard"><div class="rtop">${avatarO(m)}<div class="rwho"><b>${star(m.id)}<button class="linkbtn" data-act="player" data-v="${m.id}">${flagHTML(m.country)}${esc(m.name)}</button></b><span>Age ${ageOf(m.yr)} \u00b7 ${isCol(m.tour)?`College ${(classOf(m.yr)||'').toLowerCase()}`:T(m.tour).name}</span><span>${m.manager_id?`Sold by ${esc(m.stable||'a manager')} <span class="tag">Manager</span>`:m.stable?`Sold by ${esc(m.stable)}`:`Unsigned ${isCol(m.tour)&&m.college?esc(m.college)+' player':'tour regular'}`}</span>${gearLine(m)}</div><div class="rovr"><b>${Math.round(ovr(m.sk))}</b><span>OVR</span></div></div>
  <div class="rbars">${'smlx'.split('').map(u=>{const v=um(m.sk,u);return `<span class="rl">${UMB[u]}</span><span class="track"><i style="width:${clamp(v,0,100)}%;background:${barC(v)}"></i></span><b>${Math.round(v)}</b>`;}).join('')}</div>
  <div class="mprice"><b>${fmt$(m.ask)}</b><span class="tag${d<.93?' hot':''}">${d<.93?'Under value':d>1.1?'Over value':'Fair price'}</span></div>
  <div class="row" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn sm" data-act="player" data-v="${m.id}">Scouting report</button>${mine().length?`<button class="btn sm" data-act="cmpOpen" data-v="${m.id}">Compare</button>`:''}${buyBtn(m,!roomFor(m),'Sign him')}</div></div>`;}).join('')}</div>
<p class="muted small">Golfers aged ${ageOf(S().coach_age_yr)} or older can also be bought with <b>Hire and retire</b>: he joins your coaches instead of playing. ${grpN('jr')>=grpCap('jr')||grpN('col')>=grpCap('col')?`Rosters can hold ${grpCap('jr')} juniors and ${grpCap('col')} college golfers; pros and seniors are unlimited. ${grpN('col')>=grpCap('col')?'Your college places are full. ':''}${grpN('jr')>=grpCap('jr')?'Your junior places are full. ':''}`:''}Rival coaches buy listed golfers too, so the list changes day to day.</p></section>
<section class="sec"><h2>Coaches for sale</h2><p class="muted small">Retired players who coach. A coach doesn't take a roster place: he teaches your golfers for free and earns his lesson fee from other rosters. He'll never play again, so he costs less than a player.</p>
 ${cl.length?`<div class="cgrid">${cl.map(c=>{const o=c.cr.o||{s:0,m:0,l:0,x:0};return `<div class="ccard"><div class="chead"><b>${flagHTML(c.country)}${esc(c.name)}</b><span class="muted small">${c.manager_id?`Sold by ${esc(c.stable||'a manager')} <span class="tag">Manager</span>`:esc(c.stable||'Computer coach')}</span></div><div class="cbars">${[['s','Short'],['m','Irons'],['l','Long'],['x','Head']].map(([u,l])=>`<span>${l}</span><span class="track"><i style="width:${o[u]||0}%;background:${barC(o[u]||0)}"></i></span><b>${o[u]??'\u2013'}</b>`).join('')}</div><p class="small">Coaching overall <b>${Math.round(coOvrC(o))}</b>. Lesson fee ${fmt$(c.cr.price)}; ${c.cr.given||0} lessons given. Worth about ${fmt$(coachValC(o))}.</p><div class="cfoot"><b>${fmt$(c.ask)}</b>${buyBtn(c,false,'Hire him')}</div></div>`;}).join('')}</div>`:'<p class="muted">No coaches for sale right now. A computer coach comes up for sale most hours.</p>'}</section>`;},
guide:()=>guideHTML(),
books:()=>booksHTML(),
store:()=>storePage(),
recap:()=>recapPage(),
terms:()=>termsPage(),
league:()=>leagueHTML(),
mgr:()=>mgrHTML(),
player:()=>playerHTML(),
search:()=>searchHTML(),
school:()=>schoolHTML(),
compare:()=>cmpHTML(),
records:()=>recordsHTML(),
bug:()=>bugHTML(),
save:()=>saveHTML(),
news:()=>newsHTML(),
admin(){const s=S();
  return `<section class="intro"><p class="eyebrow">Admin</p><h1>World settings</h1><p class="lede">Changes apply from the next clock tick. Money settings apply to events scheduled after the change. Every change is logged.</p></section>
<section class="sec">${flash()}${ui.msg?`<p class="hand">${esc(ui.msg)}</p>`:''}<div class="shop">${Object.keys(DEFAULTS).map(k=>`<div class="item"><b>${SETN[k]}</b><span class="muted small">Default ${esc(JSON.stringify(DEFAULTS[k]))}</span><input type="text" id="set_${k}" value="${esc(Array.isArray(s[k])?s[k].join(', '):s[k])}"><button class="btn sm" data-act="aset" data-v="${k}">Save</button></div>`).join('')}</div></section>
<section class="sec"><h2>Announcement</h2><p class="muted small">Shows as a banner at the top of everyone's game until they dismiss it, goes into everyone's News, and sends an alert to anyone who has announcement alerts on.${D.world&&D.world.meta&&D.world.meta.announce?` Current: “${esc(D.world.meta.announce.t)}”`:''}</p><textarea id="annText" rows="3" maxlength="280" class="anntext" placeholder="e.g. New this week: Double Up events. Good luck!"></textarea><div class="row deal-b"><button class="btn sm primary" data-act="annPost">Post announcement</button><button class="btn sm" data-act="annClear">Clear banner</button></div></section>
${cxFormHTML()}
<section class="sec"><h2>Problem reports</h2><p class="muted small">Players send these from the \u201cReport a problem\u201d link at the bottom of every page. A scheduled check looks at new ones twice a day.</p><button class="btn sm" data-act="abugs">Load</button>${ui.bugs?`<div class="scroll"><table class="tbl"><tbody>${ui.bugs.map(b=>`<tr><td class="small">${when(b.created_at)}<br>${esc(b.manager_name||'')}</td><td class="small">${esc(b.body)}${b.resolution?`<br><i class="muted">${esc(b.resolution)}</i>`:''}</td><td class="small"><b>${esc(b.status)}</b></td></tr>`).join('')||'<tr><td class="muted">No reports yet.</td></tr>'}</tbody></table></div>`:''}</section>
<section class="sec"><h2>Change log</h2><button class="btn sm" data-act="alog">Load</button>${ui.log?`<div class="scroll"><table class="tbl"><tbody>${ui.log.map(l=>`<tr><td class="small">${when(l.at)}</td><td>${SETN[l.key]||l.key}</td><td class="small">${esc(JSON.stringify(l.old))} → ${esc(JSON.stringify(l.new))}</td></tr>`).join('')}</tbody></table></div>`:''}</section>`;},
};
const gVal=g=>g.val||valueOfC(g.sk,g.yr);
// his clubs and caddy (they go with him when he's sold), as a short line and as a section for his file
const gearBits=g=>{const e=g.eq||{},b='sml'.split('').filter(u=>(e[u]||0)>0).map(u=>`${EQN[u]}: ${EQL[e[u]]}`);if((e.x||0)>0)b.push(CADL[e.x]);return b;};
const GSH={s:'Short',m:'Irons',l:'Driver',x:'Caddy'};
const gearPips=g=>{const e=g.eq||{};return `<div class="gpips">${'smlx'.split('').map(u=>`<span title="${u==='x'?CADL[e[u]||0]:EQN[u]+': '+EQL[e[u]||0]}">${GSH[u]} ${pips(e[u]||0,3)}</span>`).join('')}</div>`;};
const gearLine=g=>{const b=gearBits(g);return `<span class="small gearl${b.length?' has':''}">${b.length?'Comes with '+b.join(' \u00b7 '):'Stock clubs, no caddy'}</span>`;};
function gearSec(g){const e=g.eq||{};return `<section class="sec"><h2>Equipment and caddy</h2><p class="muted small">His clubs and caddy go with him if he's sold.</p><div class="gearg">${'smlx'.split('').map(u=>{const l=e[u]||0,N=u==='x'?CADL:EQL;return `<div><span class="muted small">${u==='x'?'Caddy':EQN[u]}</span><b>${N[l]}</b>${pips(l,3)}</div>`;}).join('')}</div></section>`;}
function valueOfC(sk,yr){const o=ovr(sk),age=ageOf(yr),a=yr<=3?[.1,.14,.18][yr-1]:yr<=7?[.2,.3,.45,.7][yr-4]:age<=35?1.15-(age-22)/1.8*.02:age<=49?1-(age-35)/1.8*.07:Math.max(.04,.3-(age-50)*.03);return Math.max(1000,Math.round(50000*Math.pow(5,(o-64)/6)*a/500)*500);}
function mineIn(e){if(isW(e))return e.status==='open'?'Country against country. The best four from each are called up.':(()=>{const l=D.entries.filter(x=>x.event_id===e.id).map(x=>(D.golfers.find(g=>g.id===x.golfer_id)||{}).name).filter(Boolean);return l.length?`Called up: ${l.map(esc).join(', ')}.`:'None of yours were called up.';})();const gs=mine().filter(g=>canPlay(e,g));if(!gs.length)return'';const inn=gs.filter(g=>inField(e,g));return inn.length?`Yours in: ${inn.map(g=>esc(g.name)).join(', ')}.`:'None of yours entered.';}
// the daily special: today's format, big, and the week at a glance
/* ---------- the Events page: what's on now, then one of three lists (quick events, tour events, results) ---------- */
const pTabs=(act,cur,L)=>`<div class="cbtabs ptabs" role="group">${L.map(([k,n])=>`<button data-act="${act}" data-v="${k}" aria-pressed="${cur===k}">${n}</button>`).join('')}</div>`;
const isQk=e=>isQ(e)||isB(e),clockOf=iso=>new Date(iso).toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
const dayOf=iso=>{const d=etDay(iso),t=etDay(Date.now()),n=etDay(Date.now()+864e5);return d===t?'Today':d===n?'Tomorrow':new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});};
function eventsHTML(){if(!ui.evTab){try{ui.evTab=localStorage.getItem('rr_evtab');}catch(_){}if(!['q','t','r'].includes(ui.evTab))ui.evTab='q';}const t=ui.evTab;
  return `<section class="intro evin"><h1>Events</h1></section>${evNowHTML()}${pTabs('evTab',t,[['q','Quick events'],['t','Tour events'],['r','Results']])}
<div class="ptab">${t==='q'?quickBoard('all'):t==='t'?tourListHTML():resultsHTML()}</div>`;}
// one line for each event with yours in it right now (tour events always), or the next tour event when it's quiet
function evNowHTML(){const L=D.events.filter(e=>['live','closed'].includes(phase(e))&&e.status!=='final').map(e=>({e,n:mine().filter(g=>canPlay(e,g)&&inField(e,g)).length})).filter(x=>x.n||!isQk(x.e)).sort((a,b)=>(b.n>0)-(a.n>0)||isQk(a.e)-isQk(b.e)||(a.e.starts_at<b.e.starts_at?-1:1));
  if(!L.length){const e=D.events.filter(x=>!isQk(x)&&!x.test&&phase(x)==='open'&&(isW(x)||mine().some(g=>canPlay(x,g))))[0];if(!e)return '';return `<section class="evnow"><button class="evl" data-act="board" data-v="${e.id}"><span class="evt">Next up</span><span class="evm"><b>${esc(e.name)}</b><small>${T(e.tour).name} \u00b7 ${dayOf(e.starts_at)}, ${clockOf(e.starts_at)}</small></span><span class="evgo">See the field</span></button></section>`;}
  const all=ui.evAll||L.length<=4;
  return `<section class="evnow" aria-label="On the course now">${(all?L:L.slice(0,3)).map(({e,n})=>`<button class="evl live${n?' mine':''}" data-act="board" data-v="${e.id}"><span class="evt"><i></i>${phase(e)==='closed'?'Soon':'Live'}</span><span class="evm"><b>${esc(e.name)}</b><small>${T(e.tour).name.replace(/^(Quick-Fire|Daily special|Double Up \S+) \u00b7 /,'')}${n?` \u00b7 ${n} of yours`:''}</small></span><span class="evgo">Watch</span></button>`).join('')}${all?'':`<button class="linkbtn" data-act="evAll">${L.length-3} more on the course</button>`}</section>`;}
// tour events by day: a line each, today and tomorrow first
function tourListHTML(){const A=D.events.filter(e=>!isQk(e)&&phase(e)==='open'),tours=[...new Set(A.filter(e=>!isCx(e)).map(e=>e.tour))].sort((a,b)=>(a===WC?99:TORDER_ON.indexOf(a))-(b===WC?99:TORDER_ON.indexOf(b))),f=ui.evT&&(ui.evT==='mine'||tours.includes(ui.evT))?ui.evT:'all';
  const L=A.filter(e=>f==='all'||(f==='mine'?mine().some(g=>canPlay(e,g)&&inField(e,g)):e.tour===f)),D0=[];L.forEach(e=>{const d=etDay(e.starts_at);let x=D0.find(y=>y.d===d);if(!x)D0.push(x={d,at:e.starts_at,L:[]});x.L.push(e);});
  const all=ui.evWeek||f!=='all',days=all?D0:D0.slice(0,2),rest=D0.slice(2).reduce((a,x)=>a+x.L.length,0);
  const row=e=>{const n=mine().filter(g=>canPlay(e,g)&&inField(e,g)).length,can=mine().filter(g=>canPlay(e,g)).length,out=can-n;
    return `<button class="evl${isMajor(e)?' maj':isW(e)?' cup':''}" data-act="board" data-v="${e.id}"><span class="evt">${clockOf(e.starts_at)}</span><span class="evm"><b>${majTag(e)}${esc(e.name)}${e.test&&!isCx(e)?' <span class="tag">Test</span>':''}</b><small>${T(e.tour).name} \u00b7 ${e.test?'no prizes':fmt$(e.purse)}${e.fee?` \u00b7 entry ${fmt$(e.fee)}`:''}${isMajor(e)||isW(e)||e.type==='Finale'&&e.tour==='p1'?` \u00b7 ${COURSES[e.ci].name}`:''}</small>${n?`<small class="evy">${n} of yours in${out?`, ${out} not entered`:''}</small>`:can?`<small class="evy no">${can} of yours could play</small>`:''}</span><span class="evgo">${can&&!n?'Enter':isW(e)?'Teams':'Field'}</span></button>`;};
  return `<div class="pfil"><label for="evT">Show</label><select id="evT" data-change="evT"><option value="all">All tours</option><option value="mine"${f==='mine'?' selected':''}>Only events with my golfers</option>${tours.map(x=>`<option value="${x}"${f===x?' selected':''}>${esc(T(x).name)}</option>`).join('')}</select></div>
 ${days.length?days.map(x=>`<h3 class="evday">${dayOf(x.at)}</h3><div class="evlist">${x.L.map(row).join('')}</div>`).join(''):'<p class="muted">Nothing scheduled.</p>'}
 ${!all&&rest?`<button class="btn sm wide" data-act="evWeek">Show the rest of the week (${rest})</button>`:''}
 <details class="pmore"><summary>The majors</summary>${majorsBanner()}</details><details class="pmore"><summary>The World Team Cup</summary>${cupBanner()||'<p class="muted small">The next event is on Saturday night.</p>'}</details>
 <p class="muted small">Tour events take about ${Math.round(2*S().round_min+2*Math.max(S().round_min,S().late_min))} minutes: four rounds (three in college, about ${Math.round(3*S().round_min)}), and everyone watches the same holes at the same time. After the cut, golfers play in twos by where they stand. A tie for first goes to a playoff you can watch.</p>`;}
function specialBanner(){if(!S().du_on)return '';const d=etWd(),t=DAILY_FMT[d],ord=[1,2,3,4,5,6,0];
  return `<p class="qspec"><b>Today’s special: ${esc(t)}.</b> ${DXDESC[t]}</p><details class="pmore"><summary>This week’s specials</summary><div class="spweek">${ord.map(i=>`<span class="${i===d?'on':''}"><b>${DAYN[i].slice(0,3)}</b>${esc(DAILY_FMT[i])}</span>`).join('')}</div></details>`;}
const MAJORS=['The Crown Jewel','The National Open','The Links Championship',"The Players' Cup"],majorFor=s=>MAJORS[((s-2)%4+4)%4];
// a golfer's honours: majors by name ("2x The Crown Jewel champion"), Premier Tour Finales and season titles
const cupHon=g=>{const l=g.stats&&g.stats.wcw||[];return [...new Set(l.map(x=>x.n))].map(n=>{const k=l.filter(x=>x.n===n).length;return `<span class="hon maj">${k>1?`<b>${k}x</b> `:''}World Team Cup champion with ${esc(n)}</span>`;}).concat((k=>k?[`<span class="hon">${k>1?`<b>${k}x</b> `:''}World Team Cup event winner</span>`]:[])((g.stats&&g.stats.wce||[]).length));};
const natHon=g=>{const t=(g.stats&&g.stats.nct||[]),i=(g.trophies||[]).filter(x=>x.t==='col0'&&(x.n===NAT||x.n==='Collegiate Tour Finale')).length;return [i?`<span class="hon maj">${i>1?`<b>${i}x</b> `:''}Individual national champion</span>`:'',...[...new Set(t.map(x=>x.c))].map(c=>{const n=t.filter(x=>x.c===c).length;return `<span class="hon maj">${n>1?`<b>${n}x</b> `:''}National champion with ${esc(c)}</span>`;})];};
function honoursHTML(g){const tr=g.trophies||[],cnt={};const add=k=>cnt[k]=(cnt[k]||0)+1;
  tr.forEach(t=>{if(t.maj||(t.t==='p1'&&MAJORS.includes(t.n)))add(t.n);});const maj=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
  const fins=tr.filter(t=>t.fin&&t.t==='p1'||(t.t==='p1'&&/Finale$/.test(t.n))).length,titles={};tr.filter(t=>t.title).forEach(t=>titles[t.n]=(titles[t.n]||0)+1);
  const slam=MAJORS.every(n=>cnt[n]);
  const chips=[slam?'<span class="hon slam">\u2605 Grand Slam champion</span>':'',...maj.map(([n,k])=>`<span class="hon maj">${k>1?`<b>${k}x</b> `:''}${esc(n)} champion</span>`),...natHon(g),...cupHon(g),fins?`<span class="hon">${fins>1?`<b>${fins}x</b> `:''}Premier Tour Finale champion</span>`:'',...Object.entries(titles).map(([n,k])=>`<span class="hon">${k>1?`<b>${k}x</b> `:''}${esc(n.replace(/ season title$/,''))} season champion</span>`)].filter(Boolean);
  return chips.length?`<div class="honours">${chips.join('')}</div>`:'';}
function majorsBanner(){const now=Date.now(),ms=D.events.filter(e=>isMajor(e)&&e.status!=='final').sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
  const head=`<p class="eyebrow">Major championships</p><h2>A major every Wednesday</h2><p class="small">The Premier Tour plays one of four majors each <b>Wednesday night</b>, in turn, and each has a course of its own: ${MAJORS.map(n=>`<b>${esc(n)}</b> at ${COURSES[MAJOR_AT[n]].name}`).join(', ')}. Double the purse, more season points, and a major title on the winner's record forever.</p><p class="small">This week: <b>${esc(majorFor(D.world?D.world.season:1))}</b>. Next week: ${esc(majorFor((D.world?D.world.season:1)+1))}.</p>`;
  if(!ms.length)return `<section class="sec majbanner">${head}<p class="muted small">This week's major is done. The next one is next Wednesday.</p></section>`;
  return `<section class="sec majbanner">${head}<div class="shop">${ms.map(e=>`<div class="item major"><b><span class="tag major">Major</span> ${esc(e.name)}</b><span>${when(e.starts_at)}. Purse ${fmt$(e.purse)}${e.fee?`, entry ${fmt$(e.fee)}`:''}.</span><button class="btn sm${phase(e)==='open'?' primary':''}" data-act="board" data-v="${e.id}">${phase(e)==='open'?'Enter':'Watch'}</button></div>`).join('')}</div></section>`;}
const isMajor=e=>e&&e.type==='Major',majTag=e=>isMajor(e)?'<span class="tag major">Major</span> ':e&&e.type==='Finale'?`<span class="tag fin">${isCol(e.tour)?'Nationals':'Finale'}</span> `:'';
function evItem(e,g,full){const ph=phase(e),inn=inField(e,g),x=entryOf(e,g),qk=/^(qf|mp|tm|da|db|dc):/.test(String(e.tour))&&etDay(e.starts_at)===etDay(Date.now()),cap=S().daily_events??5,used=qToday(g.id),capd=qk&&!inn&&used>=cap;
  const state=ph!=='open'?(e.status==='final'?'Finished':'Entries closed'):inn?(x&&x.status==='in'?'Entered':'Entered automatically'):'Not entered';
  return `<div class="item${isMajor(e)?' major':''}"><b>${full?'':majTag(e)}${full?esc(g.name):esc(e.name)}${e.test?' <span class="tag">Test</span>':''}</b><span>${full?`<b class="evovr" style="color:${barC(ovr(g.sk))}">Overall ${Math.round(ovr(g.sk))}</b> · `:`${COURSES[e.ci].name}. ${when(e.starts_at)}. `}${e.type}. ${e.fee&&!e.test?`Entry ${fmt$(e.fee)}. `:'No entry fee. '}${ph==='open'?`Closes in ${until(new Date(deadline(e)).toISOString())}.`:''}</span><span class="tag${inn&&ph==='open'?' hot':''}">${state}</span>${ph==='open'&&!isCx(e)?(inn?`<button class="btn sm" data-act="withdraw" data-v="${e.id}" data-g="${g.id}" ${ui.busy?'disabled':''}>Withdraw</button>`:(capd?`<span class="tag">Played ${cap} today</span>`:`<button class="btn sm" data-act="enter" data-v="${e.id}" data-g="${g.id}" ${ui.busy?'disabled':''}>Enter</button>`)+(qk&&!capd?`<span class="muted small">${Math.max(0,cap-used)} of ${cap} quick events left today</span>`:'')):`<button class="btn sm" data-act="board" data-v="${e.id}">${e.status==='final'?'Results':'Watch'}</button>`}</div>`;}
// a golfer's event history: on the player page it comes with him; for your own golfers it loads when his page opens
async function loadHist(id){ui.hist={id,h:null};const {data}=await SB.from('golfers').select('hist').eq('id',id).maybeSingle();if(ui.hist&&ui.hist.id===id){ui.hist={id,h:(data&&data.hist)||[],at:Date.now()};if(ui.view==='golfer')keepScroll(render);}}
function histOf(g){if(g.hist)return g.hist;if(!ui.hist||ui.hist.id!==g.id||(ui.hist.at&&Date.now()-ui.hist.at>120e3&&ui.hist.h)){loadHist(g.id);return null;}return ui.hist.h;}
function careerHTML(g){const hist=histOf(g);const s=Object.assign({ev:0,cuts:0,wins:0,top10:0,earn:0,rounds:0,par:0,low:null},g.stats);
  return `${s.qf_ev?`<p class="muted small">Quick-Fire Opens: ${s.qf_ev} played, ${s.qf_wins||0} won, ${fmt$(s.qf_earn||0)} earned${s.qf_aces?`, ${s.qf_aces} hole${s.qf_aces>1?'s':''} in one`:''}. These don't count toward his career record.</p>`:''}<div class="stats"><div><b>${s.ev}</b><span>Events</span></div><div><b>${s.wins}</b><span>Wins</span></div><div><b>${s.top10}</b><span>Top tens</span></div><div><b>${s.ev?s.cuts+'/'+s.ev:'–'}</b><span>Cuts made</span></div><div><b>${s.low===null?'–':fmtPar(s.low)}</b><span>Low round</span></div><div><b>${fmt$(s.earn)}</b><span>Earned</span></div><div><b>${s.holes?Math.round(100*s.gir/s.holes)+'%':'\u2013'}</b><span>Greens in reg.</span></div><div><b>${s.fwc?Math.round(100*s.fw/s.fwc)+'%':'\u2013'}</b><span>Fairways hit</span></div><div><b>${s.holes?(s.putts/s.holes).toFixed(2):'\u2013'}</b><span>Putts per hole</span></div><div><b>${(s.aces||0)+(s.qf_aces||0)}</b><span>Holes in one</span></div></div>
  ${hist===null?'<p class="muted small">Loading his recent events\u2026</p>':(hist||[]).length?`<div class="scroll"><table class="tbl"><thead><tr><th>Event</th><th class="num">R1</th><th class="num">R2</th><th class="num">R3</th><th class="num">R4</th><th class="num">Par</th><th class="num">Pos</th><th class="num">Won</th></tr></thead><tbody>${hist.slice(0,12).map(x=>`<tr><td>${esc(x.n)}</td>${[0,1,2,3].map(j=>`<td class="num">${x.r[j]||''}</td>`).join('')}<td class="num${x.par<0?' under':''}">${fmtPar(x.par)}</td><td class="num">${x.pos}</td><td class="num">${x.pay?fmt$(x.pay):''}</td></tr>`).join('')}</tbody></table></div>`:''}`;}
function sellHTML(g){if(!canSellC(g))return '<p class="muted">Junior Tour golfers can’t be sold until they reach college at 18.</p>';const val=gVal(g);
  return g.ask?`<p>Listed at ${fmt$(g.ask)} (market value ${fmt$(val)}). Rival coaches look once a day; other managers can buy him any time.</p><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><input id="askIn" type="number" min="1000" step="500" value="${g.ask}"><button class="btn sm" data-act="list">Change price</button><button class="btn sm" data-act="unlist">Take him off the market</button></div>`
  :`<p class="muted">Market value about ${fmt$(val)}. A rival coach will take him now for ${fmt$(Math.round(val*.6/100)*100)}.</p><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><input id="askIn" type="number" min="1000" step="500" value="${val}"><button class="btn sm" data-act="list">List him</button>${ui.confirm==='qs'?'<button class="btn sm primary" data-act="quicksell">Yes, sell now</button>':'<button class="btn sm" data-act="confirm" data-v="qs">Quick sale</button>'}</div>`;}
const canSellC=g=>g.yr>=4;
function coachMine(g){const cr=g.cr;if(!cr)return '<section class="sec"><p class="muted">Retired.</p></section>';const o=cr.o||{};
  return `<section class="sec"><h2>Coaching</h2><p class="lede">${esc(g.name)} coaches for you. His lessons are free for your golfers. ${cr.given||0} lessons to other rosters so far, for ${fmt$(cr.earn||0)}.</p>
  <p>Short game ${o.s??'–'}, irons ${o.m??'–'}, long game ${o.l??'–'}, the head ${o.x??'–'}. ${cr.left} lessons left today.</p>
  <div class="row" style="justify-content:flex-start"><label class="field" for="feeIn"><span>Fee per lesson</span><input id="feeIn" type="number" min="50" step="50" value="${cr.price}"></label><button class="btn sm" data-act="fee">Set fee</button></div>${flash()}
  <p class="muted small">Other managers book him from the range for their own golfers; a fee near what he's worth books best.</p></section>
  <section class="sec"><h2>Sell him</h2>${coachSellHTML(g)}</section>`;}
function coachSellHTML(g){const val=g.cr&&g.cr.o?coachValC(g.cr.o):5000;
  return g.ask?`<p>Listed at ${fmt$(g.ask)} (worth about ${fmt$(val)} as a coach). Other managers can hire him from the transfer market any time.</p><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><input id="askIn" type="number" min="1000" step="500" value="${g.ask}"><button class="btn sm" data-act="list">Change price</button><button class="btn sm" data-act="unlist">Take him off the market</button></div>`
  :`<p class="muted">As a coach he's worth about ${fmt$(val)}: less than a player, since he'll never compete again, but he earns lesson fees from other rosters and coaches your own golfers for free. List him and other managers can buy him.</p><div class="row" style="justify-content:flex-start;flex-wrap:wrap"><input id="askIn" type="number" min="1000" step="500" value="${val}"><button class="btn sm" data-act="list">List him</button></div>`;}

// what an average Premier golfer shoots a round on each course, against par (from simulated rounds; run them again if a course's play changes). Null: not worth saying
// what each everyday course looks like online (the solo game keeps its own words)
[[0,'A misty cypress swamp: moss hanging from the trees, lily pads on dark water, and that water in play on every hole. It punishes the bold.'],[1,'Tall pines on red clay under the mountains. The longest course of them all, nearly 8,000 yards up and down big hills, with long irons into raised, rolling greens.'],[2,'New England in the fall: blazing maples and white birches round a short, tight course ringed with sand. Tiny greens.'],[3,'A ribbon of green through the desert: saguaros, red mesas and bright sand past the rough. Long, firm and guarded by water, it tests every part of the game.'],[4,'Eighteen par 3s over black lava, with black sand bunkers and snow on the peaks. Every swing is an iron into the green, and an ace is always on.']].forEach(([i,t])=>COURSES[i].blurb=t);
const COURSE_AVG=[-1.5,.5,-3,0,null,1.5,-.5,0,0,-1.2,null]; // what the real Premier field averages a round (0, 1, 2 and 5 from results to Dec 23; the rest estimated)
/* ---------- custom events: the form on the Admin page (choices kept in ui.cxf), and an event's choices in words ---------- */
const cxF=()=>ui.cxf||(ui.cxf={name:'',fmt:'stroke',tours:['p1'],ci:'r',start:1,h:18,rounds:4,who:'all',ids:[],size:60,fill:1,cut:0,pairs:0,wind:'',pace:'n',mins:5,priv:0});
const listN=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function cxWords(e){const c=e.cx,h=holesIn(e),n=nR(e),one=(c.start||1),end=hnum(e,h-1),w=c.gust?(c.gust[0]<5?'Hardly any wind.':c.gust[0]<15?'A steady breeze.':'Strong wind.'):'';
  return `${n===1?'One round':n+' rounds'} of ${h===18&&one===1?'18 holes':h===1?`one hole, the ${ordS(one)}`:`${h} holes (${one} to ${end})`}. ${c.fmt==='col'?'School against school, best four scores of five, with individuals too.':`Open to the ${listN((c.tours||[]).map(t=>T(t).name.replace(/ Tour$/,'')))} tour${(c.tours||[]).length>1?'s':''}. ${cutN(e)?`Top ${cutN(e)} and ties make the cut after round 2.`:n>2?'No cut.':''}`} ${w} No money, points or records.`;}
function cxFormHTML(){const f=cxF();if(+f.mins<=S().deadline_min)f.mins=7;const col=f.fmt==='col',nr=+f.rounds,fast=f.pace==='f',C=f.ci==='r'?null:COURSES[+f.ci],base=S(),pr=!col&&nr>2&&+f.pairs;
  const sel=(k,lab,L,off)=>`<label class="bkf"><span>${lab}</span><select id="cx_${k}" data-change="cx" data-k="${k}"${off?' disabled':''}>${L.map(([v,t])=>`<option value="${v}"${String(f[k])===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`;
  const rm=fast?3:base.round_min,fe={rounds:nr,round_min:rm,late_min:pr?(fast?6:Math.max(rm,base.late_min)):null,break_s:pr?(fast?15:45):null,cx:{h:+f.h}},dm=Math.round(durMin(fe)),pool=mine().filter(g=>f.tours.includes(g.tour)),nIn=pool.filter(g=>f.ids.includes(g.id)).length;
  const own=D.events.filter(e=>e.test&&e.status!=='final'),holes=Array.from({length:18},(_,i)=>[i+1,C?`${i+1}: par ${C.holes[i].par}`:String(i+1)]);
  return `<section class="sec cxf"><h2>Custom event</h2><p class="muted small">Set up any event you like. It pays no money or points, costs no stamina and never counts in the records.</p>
 <label class="field cxn" for="cx_name"><span>Name</span><input id="cx_name" type="text" maxlength="40" placeholder="Custom event" value="${esc(f.name)}" data-change="cx" data-k="name"></label>
 <h3>Who plays</h3><div class="bkfs">${sel('fmt','Format',[['stroke','Stroke play'],['col','College teams']])}${col?'':sel('who','Managers\u2019 golfers',[['all','Everyone\u2019s'],['mine','Only mine'],['pick','Let me pick']])}</div>
 ${col?'<p class="muted small">School against school, like a normal college event: the best four of five scores count.</p>':`<p class="small cxl">Tours, one or several:</p><div class="chips">${TORDER_ON.map(t=>`<button class="stc" data-act="cxT" data-v="${t}" aria-pressed="${f.tours.includes(t)}">${ST_SHORT[t]||T(t).name}</button>`).join('')}</div>
 ${f.who==='pick'?`<p class="small cxl">Your golfers on ${f.tours.length>1?'those tours':'that tour'}: <b>${nIn} picked</b> <button class="linkbtn" data-act="cxAll" data-v="1">All</button> <button class="linkbtn" data-act="cxAll" data-v="0">None</button></p><div class="chips cxg">${pool.length?pool.sort((a,b)=>ovr(b.sk)-ovr(a.sk)).map(g=>`<button class="stc" data-act="cxG" data-v="${g.id}" aria-pressed="${f.ids.includes(g.id)}">${esc(g.name)} ${Math.round(ovr(g.sk))}</button>`).join(''):'<span class="muted small">None of yours play there.</span>'}</div>`:''}
 <div class="bkfs">${sel('size','Most golfers',[2,4,8,12,20,30,40,60,80,100,120,144].map(x=>[x,x]))}${sel('fill','Empty places',[[1,'Fill with regulars'],[0,'Leave empty']])}</div>`}
 <h3>The course</h3><div class="bkfs">${sel('ci','Course',[['r','Surprise me'],...COURSES.map((c,i)=>[i,esc(c.name)])])}${sel('rounds','Rounds',[1,2,3,4].map(x=>[x,x]))}${sel('h','Holes a round',[1,3,6,9,12,18].map(x=>[x,x]))}${sel('start','First hole',holes)}${sel('wind','Wind',[['','Normal for the course'],['calm','Calm'],['breezy','Breezy'],['strong','Strong']])}</div>
 <h3>How it runs</h3><div class="bkfs">${col?'':sel('cut','Cut after round 2',[[0,'No cut'],...[10,20,30,40,60].filter(x=>x<+f.size||x===+f.cut).map(x=>[x,'Top '+x])],nr<3)+sel('pairs','Rounds 3 and 4',[[0,'One by one'],[1,'In twos']],nr<3)}${sel('pace','Pace',[['n','Normal'],['f','Fast']])}${sel('mins','Starts in',[3,5,7,10,15,30,60,120].filter(x=>x>base.deadline_min).map(x=>[x,x<60?x+' minutes':x/60+' hour'+(x>60?'s':'')]))}${sel('priv','Who sees it',[[0,'Everyone'],[1,'Only me']])}</div>
 <p class="small cxl">Takes about <b>${dm<1?'a minute':dm+' minute'+(dm===1?'':'s')}</b> once it starts.${fast?' At this pace the 3D view can\u2019t show every shot.':''}</p>
 <button class="btn primary" data-act="cxMake"${ui.busy||(!col&&(!f.tours.length||(f.who==='pick'&&!nIn)))?' disabled':''}>Create event</button>${ui.cxMsg?`<p class="hand">${ui.cxMsg}</p>`:''}${flash()}
 ${own.length?`<h3>Coming up and live</h3><div class="evlist">${own.map(e=>`<div class="evl cxe"><span class="evt">${phase(e)==='live'?'Live':clockOf(e.starts_at)}</span><span class="evm"><b>${esc(e.name)}</b><small>${COURSES[e.ci].name}</small></span><span class="cxb">${ui.cxDel===e.id?'':`<button class="btn xs" data-act="board" data-v="${e.id}">Open</button>`}${ui.cxDel===e.id?`<button class="btn xs" data-act="cxKill" data-v="${e.id}">Cancel it</button><button class="btn xs" data-act="cxDel">Keep</button>`:`<button class="btn xs" data-act="cxDel" data-v="${e.id}">Cancel</button>`}</span></div>`).join('')}</div>`:''}</section>`;}
function playsHTML(ci){const v=COURSE_AVG[ci];return v==null?'':` <b>${v>=1.5?'Plays very hard':v>=.5?'Plays hard':v>=-.25?'Plays a little hard':v>-2?'Plays fair':'Plays easy'}:</b> the Premier field averages about ${v?fmtPar(v):'level par'} a round here.`;}
/* ---------- the live board ---------- */
async function loadBoard(){if(!ui.ev)return;const {data,error}=await SB.rpc('event_board',{eid:ui.ev});if(!error&&data){ui.raw=data;if(data.now)ui.clk=Date.parse(data.now)-Date.now();if(ui.watch){await loadWatch();syncAnim();}ui.board=holdBoard();}}
// ---- no spoilers: while a golfer is being watched live, the board waits for the hole in the 3D view to finish ----
const srvNow=()=>Date.now()+(ui.clk||0);                                   // the server's clock
const holeMs=(e,k)=>(lmsGrp(e)?k>=LMS_G:k>=36?lmin(e):rmin(e))*60e3/18; // how long hole k (0-71) gets
// when hole k starts; holes past the last round are a playoff's, whose start times come with the board
const holeAt=(e,k)=>{const n=nR(e)*18,at=k>=n&&ui.raw&&ui.raw.po&&ui.raw.po.at;return k>=n?(at&&at[k-n]!=null?endsAt(e)+at[k-n]*1e3:Infinity):lmsGrp(e)?Date.parse(e.starts_at)+lmsT({...e,round_min:rmin(e)},k)*1e3:nR(e)>4?Date.parse(e.starts_at)+Math.floor(k/18)*(rmin(e)*60e3+brk(e)*1e3)+(k%18)*holeMs(e,0):Date.parse(e.starts_at)+(q=>Math.min(q,2*holesIn(e))*holeMs(e,0)+Math.max(0,q-2*holesIn(e))*holeMs(e,36))(nthK(e,k))+(k>=36?(Math.floor((k-36)/18)+1)*brk(e)*1e3:0);};
const isPo=x=>!ui.fplay&&!!x&&x.round>=nR(evA());                             // a playoff hole (always the 18th)
// the last hole (0-71) the board may show now; no limit unless he's being watched live and still has holes to play out
function holdCap(){const A=ui.anim;if(!ui.watch||!A||A.live===false||ui.fplay||!A.cur||!ui.feed||!ui.feed.length)return 1e9;
  const last=Math.max(...ui.feed.map(x=>hkey(x.round,x.hole)));return A.phase==='idle'&&A.shown>=last?1e9:A.shown;}
function holdBoard(){const b=ui.raw;if(!b||!b.event||!b.players)return b;const cap=holdCap(),fin=b.event.status==='final',vis=b.vis||[0,0,0,0],N=nR(b.event)*18,LK=lastK(b.event),hs=holesIn(b.event),poN=Math.max(0,cap-N+1); // poN: playoff holes that may be shown
  if(cap>=1e9||(!fin&&vis.reduce((a,x)=>a+x,0)-1<=cap&&!(b.po&&(cap<LK||b.po.holes.length>poN))))return b;
  const old=new Map(((ui.board&&ui.board.event&&ui.board.event.id===b.event.id&&ui.board.players)||[]).map(p=>[p.id,p])),V=Array.from({length:Math.max(4,nR(b.event))},(_,r)=>Math.max(0,Math.min(18,cap+1-r*18,fin?18:vis[r]||0))).map(v=>v>=hs?18:v),cut=cap>=(b.event.type==='Shootout'?17:17+hs);
  return {...b,vis:V,teams:null,po:b.po&&cap>=LK?{...b.po,holes:b.po.holes.slice(0,poN),win:null}:null,cup:b.cup?(({r2,...c})=>cap>=17?{...c,r2}:c)(b.cup):b.cup,lms:b.lms&&b.lms.filter(x=>x.h<V[0]),event:{...b.event,status:fin?'locked':b.event.status,cut_line:cut?b.event.cut_line:null},
    players:b.players.map(p=>({...p,scores:(p.scores||[]).map((x,r)=>x.slice(0,V[r])).filter(x=>x.length),cut:cut?p.cut:false,pos:null,pos_n:null,pts:null,pay:null,won:null,extra:null,live:(old.get(p.id)||{}).live||p.live}))};}
let pollT=0;
// fetch the open leaderboard again and repaint it in place (every 5 seconds, and as each hole's time runs out)
function pollBoard(){const was=ui.board&&ui.board.event&&ui.board.event.status,had=ui.board&&ui.board.players&&ui.board.players.length;return loadBoard().then(()=>paintBoard(was,had));}
function paintBoard(was,had){if(ui.view!=='board')return;const a=document.activeElement;if(a&&a.tagName==='SELECT')return;const e2=evNow(),bb=document.getElementById('boardBox');
  if(bb&&ui.board&&e2&&ui.board.event.status===was&&had){keepScroll(()=>{bb.innerHTML=boxHTML(ui.board,e2);});paintSide();}
  else{if(e2&&ui.board&&ui.board.event.status==='final'){const d=D.events.find(x=>x.id===ui.ev);if(d)d.status='final';}render();}}
// he has finished a hole: let the board catch up to him, now and again once the clock passes the hole
function letBoardOn(){if(ui.fplay||!ui.raw||!ui.board)return;const was=ui.board.event.status,had=ui.board.players&&ui.board.players.length;ui.board=holdBoard();paintBoard(was,had);
  const A=ui.anim,e=evNow();if(!A||!A.cur||!e||e.status==='final')return;const k0=hkey(A.cur.round,A.cur.hole),w=(isPo(A.cur)?holeAt(e,k0+1):holeAt(e,k0)+holeMs(e,k0))-srvNow()+700;if(w>0&&w<90e3){clearTimeout(pollT);pollT=setTimeout(()=>{if(ui.view==='board'&&ui.ev)pollBoard();},w);}}
// who he plays with in a round (from the standings before it), or null
function mateOf(id,r){const b=ui.raw,e=b&&b.event;if(!b||!b.players||!e||r<2||!pairsOn(e)||(b.vis||[])[r-1]<18)return null;const g=pairsFor(b,r).find(x=>x.includes(id));return g&&g.find(x=>x!==id)||null;}
const pairsFor=(b,r)=>pairUp(b.players.map(p=>({id:p.id,s:p.scores||[],cut:p.cut})),r);
// the World Team Cup's matches (rounds 1 and 2). They're shown shot by shot, both sides, when a hole is long enough (`cupDuo`); the match score always is
const cupDuo=e=>isW(e)&&rmin(e)>=15,isB2=b=>!!(b&&b.cup&&b.cup.v===2);
// the bracket worked out from a board's scorecards (kept with the board, as it's asked for on every frame)
const cbRuns=new WeakMap(),cbRun=b=>{let R=cbRuns.get(b);if(!R){const P=new Map(b.players.map(p=>[p.id,p.scores||[]]));R=cupRun(b.cup,id=>P.get(id),b.event.ci,b.po);cbRuns.set(b,R);}return R;};
const cbSide=(b,id,r)=>isB2(b)?cbSides(b.cup,cbRun(b),id,r):cupSides(b.cup,id,r);
function cupVs(id,r,b=ui.board){const e=b&&b.event;if(!e||!isW(e)||!b.cup||(r>1&&!isB2(b)))return null;const g=cbSide(b,id,r);if(!g)return null;const sc=i=>((((b.players||[]).find(p=>p.id===i)||{}).scores||[])[r]||[]).slice(),u=sc(g.us[0]),t=sc(g.them[0]);
  // the hole he has just finished in the 3D view counts at once: the board only has it when the hole's time is up
  if(id===ui.watch&&b===ui.board&&ui.anim)for(const x of (ui.feed||[]).filter(q=>q.round===r&&q.sc&&hkey(q.round,q.hole)<=(ui.anim.shown??-1)).sort((q,w)=>q.hole-w.hole))if(x.hole===u.length&&x.hole===t.length&&x.sc[id]&&x.sc[g.them[0]]){u.push(x.sc[id]);t.push(x.sc[g.them[0]]);}
  if(r>2){const G=g.tie,a=g.first?G.pa:G.pb,c=g.first?G.pb:G.pa,nm=l=>l.map(i=>lastN(nameIn(i)));return{...g,m:null,u,t,txt:u.length?`${g.own.n} ${r===3?a:parW(a)}, ${g.foe.n} ${r===3?c:parW(c)}`:'',vs:nm(g.them).join(' / '),full:nm(g.them).join(' and ')};}
  const m=cupMatch(u,t),nm=(l,s)=>l.map(i=>s?lastN(nameIn(i)):nameIn(i));
  return{...g,m,u,t,own:b.cup.T.find(x=>x.ids.includes(id)),txt:!m.thru?'':m.over?(m.up?`${m.up>0?'Won':'Lost'} by ${nH(Math.abs(m.up))}`:'Tied'):`${m.up?`${m.up>0?'Winning':'Losing'} by ${Math.abs(m.up)}`:'Tied'} after ${nH(m.thru)}`,vs:nm(g.them,1).join(' / '),full:nm(g.them).join(' and '),mate:g.us.filter(i=>i!==id).map(nameIn)[0]};}
// the scoreboard under the 3D view: who's winning and by how much, in words, then holes won by each side and hole by hole
const andN=(l,f=lastN)=>l.map(i=>esc(f(nameIn(i)))).join(' and ');
function cupNowHTML(){const A=ui.anim,b=ui.board,e=b&&b.event;if(A&&e&&isL(e)&&b.lms&&!ui.fplay)return lmsNowHTML(b,e);if(!A||!e||!isW(e)||!b.cup||ui.fplay)return '';const last=(ui.feed||[])[0],r=isB2(b)?Math.min(4,A.cur?A.cur.round:last?last.round:0):A.cur?A.cur.round:last?last.round:0;if(isB2(b)&&r>2)return cbNowHTML(b,e,r);
  const row=(c,name,sub,n,win,cls)=>`<div class="ms-r ${cls||''}${win?' win':''}"><span class="ms-f">${cFlag(c)}</span><span class="ms-n"><b>${name}</b><small>${sub}</small></span><strong>${n}</strong></div>`;
  if(r<2||isB2(b)){const g=cupVs(ui.watch,r);if(!g)return '';const m=g.m,H=Array.from({length:m.thru},(_,i)=>Math.sign(g.t[i]-g.u[i])),w=H.filter(x=>x>0).length,l=H.filter(x=>x<0).length,n=Math.abs(m.up),S=m.up>0?g.us:g.them,left=18-m.thru,F=S.length>1?(m.over?'won':'are winning'):(m.over?'won':'is winning');
    const head=!m.thru?'Match just starting':!m.up?(m.over?'The match is a tie':'The match is tied'):`${andN(S,S.length>1?lastN:x=>x)} ${F} by ${nH(n)}`;
    return `<section class="ms ${m.up>0?'up':m.up<0?'dn':''}"><p class="ms-h">${head}</p><p class="ms-s">${m.over&&left?`${n} ahead with only ${nH(left)} left, so the match is over.`:m.thru?`${nH(m.thru)} played, ${left} to go`:'Fewer shots on a hole wins that hole'}</p>
<div class="ms-t"><span>Holes won</span></div>${row(g.own.c,andN(g.us),esc(g.own.n),w,m.up>0,'us')}${row(g.foe.c,andN(g.them),esc(g.foe.n),l,m.up<0,'them')}
<div class="ms-d" role="img" aria-label="Who won each hole">${Array.from({length:18},(_,i)=>`<i class="${i>=H.length?(m.over?'off':''):H[i]>0?'u':H[i]<0?'t':'e'}">${i+1}</i>`).join('')}</div><p class="ms-k"><span><i class="u"></i>${andN(g.us)}</span><span><i class="t"></i>${andN(g.them)}</span><span><i class="e"></i>Tied</span></p>${isB2(b)?cbTeamLine(g):''}</section>`;}
  // rounds 3 and 4: the round's own race (it moves every hole; the points only move when places change), the points overall, and his holes
  const {S,fin}=cupLive(b,e),me=S.T.findIndex(x=>x.t.ids.includes(ui.watch));if(me<0)return '';const M=S.T[me],lo=r===3,key=lo?'s':'b',at=S.order.indexOf(me),L=S.T.filter(x=>x[key]!=null).sort((a,c)=>lo?a[key]-c[key]:c[key]-a[key]||c.tot-a.tot);
  const place=x=>1+L.filter(q=>lo?q[key]<x[key]:q[key]>x[key]).length,lev=(x)=>L.filter(q=>q[key]===x[key]).length>1,pl=x=>(lev(x)?'tied ':'')+ordS(place(x)),oPl=cupPlace(S,fin),nm=x=>esc(x.t.n),val=x=>lo?parW(x[key]):String(x[key]);
  const p=b.players.find(q=>q.id===ui.watch)||{},pars=courseOf(e).holes.map(h=>h.par),c=(watchScores()[r]||[]),D_=c.map((v,i)=>v-pars[i]),his=!c.length?'':lo?`${sum(D_)?parW(sum(D_)):'even'} par`:cupBirds(c,pars);
  const top=L[0],k=L.indexOf(M),up=L.filter(x=>lo?x[key]<M[key]:x[key]>M[key]),ahead=up[up.length-1],show=k<0?[]:[...new Set([top,ahead,M,L[k+1]].filter(Boolean))].slice(0,4).sort((a,q)=>L.indexOf(a)-L.indexOf(q)),gap=k<0?0:Math.abs(M[key]-top[key]),nx=L.find(x=>x!==M),what=lo?'round':'birdie race',un=n=>lo?`${n} shot${n===1?'':'s'}`:String(n);
  const best=S.T[S.order[0]],od=best.tot-M.tot,tiedTop=S.T.filter(x=>x.tot===best.tot);
  const head=fin?(at?`${nm(M)} finished ${ordS(at+1)}`:`${nm(M)} won!`):k<0?'Round just starting':place(M)===1?(lev(M)?`${nm(M)} is tied for the ${what} lead`:`${nm(M)} leads the ${what} by ${un(Math.abs(nx[key]-M[key]))}`):`${nm(M)} is ${pl(M)} in the ${what}, ${un(gap)} behind`;
  const over=fin?`${ptW(M.tot)}${at?`, ${ptW(od)} behind ${nm(best)}`:''}.`:`Overall: ${oPl(me)===1?(tiedTop.length>1?'tied for the lead':'in the lead'):`${ordS(oPl(me))}, ${ptW(od)} behind ${tiedTop.length>2?`${tiedTop.length} countries`:tiedTop.map(nm).join(' and ')}`}.`;
  const row2=x=>`<div class="ms-r win ${x===M?'us me':''}"><span class="ms-f">${cFlag(x.t.c)}</span><span class="ms-n"><b>${nm(x)}</b><small>${pl(x)}</small></span><strong class="wd">${val(x)}</strong><strong>${pt(x.tot)}</strong></div>`;
  const cl=d=>d===undefined?'':lo?(d<0?'u':d>0?'t':'e'):(d<0?'u':'e');
  return `<section class="ms two ${!fin&&k>=0&&place(M)===1||fin&&!at?'up':''}"><p class="ms-h">${head}</p><p class="ms-s">${over}</p>${show.length?`<div class="ms-t"><span class="wd">${lo?'This round':'Birdie total'}</span><span>Points</span></div>${show.map(row2).join('')}`:''}
<div class="ms-his"><b>${esc(p.name||'')}</b> ${his?`${his} after ${nH(c.length)}`:'about to start'}</div><div class="ms-d" role="img" aria-label="His holes this round">${Array.from({length:18},(_,i)=>`<i class="${cl(D_[i])}">${i+1}</i>`).join('')}</div><p class="ms-k"><span><i class="u"></i>Birdie or better</span>${lo?'<span><i class="e"></i>Par</span><span><i class="t"></i>Over par</span>':'<span><i class="e"></i>No birdie</span>'}</p></section>`;}
// a country's place on points: level countries share one while it's being played, the tie-breaks settle it at the end
const cupPlace=(S,fin)=>i=>fin?S.order.indexOf(i)+1:1+S.T.filter(x=>x.tot>S.T[i].tot).length;
const cupBirds=(sc,pars)=>{const c=[0,0,0];sc.forEach((q,h)=>{const d=q-pars[h];if(q===1||d<=-3)c[2]++;else if(d===-2)c[1]++;else if(d===-1)c[0]++;});return [[c[2],sc.some(q=>q===1)?'ace':'albatross'],[c[1],'eagle'],[c[0],'birdie']].filter(z=>z[0]).map(([n,l])=>`${n} ${l}${n>1?(l==='albatross'?'es':'s'):''}`).join(', ')||'No birdies';};
const paintNow=()=>{const el=document.getElementById('cupNow');if(!el)return;const H=cupNowHTML();if(el._h!==H){el._h=H;el.innerHTML=H;}};
const sideN=(x,id,s)=>((x.lab&&x.lab[id])||[id]).map(i=>s?lastN(nameIn(i)):nameIn(i)).join(' / ');
async function loadWatch(){const eid=ui.ev,gid=ui.watch,get=async id=>(await SB.rpc('event_watch',{eid,gid:id})).data||[],b=ui.raw,e=b&&b.event,po=b&&b.po,own=await get(gid);if(ui.ev!==eid||ui.watch!==gid)return;
  const n=e?nR(e):4,k=eid+gid;if(!ui.mf||ui.mf.k!==k)ui.mf={k};const M=ui.mf,mates={};
  for(const r of [2,3]){const m=e&&own.some(x=>x.round===r)?mateOf(gid,r):null;if(!m)continue;mates[r]=m;const c=M['r'+r],need=own.filter(x=>x.round===r).length;if(!c||c.length<need)M['r'+r]=(await get(m)).filter(x=>x.round===r);}
  const vs={};if(e&&b.cup&&cupDuo(e))for(const r of isB2(b)?[0,1,2,3,4]:[0,1]){const g=own.some(x=>x.round===r)&&cbSide(b,gid,r);if(!g)continue;const m=g.them[0];mates[r]=m;vs[r]={[gid]:g.us,[m]:g.them};const c=M['r'+r],need=own.filter(x=>x.round===r).length;if(!c||c.length<need)M['r'+r]=(await get(m)).filter(x=>x.round===r);}
  // Last Man Standing: the last three play the last two holes together, lowest total first off the tee
  const lg={};if(lmsGrp(e))for(const x of own.filter(q=>q.hole>=LMS_G)){const G=lmsGroup(b,x.hole);if(!G||!G.includes(gid))continue;const L=await Promise.all(G.map(async id=>{if(id===gid)return [id,x.shots];const has=()=>(M['l'+id]||[]).find(q=>q.hole===x.hole);if(!has())M['l'+id]=await get(id);const y=has();return y?[id,y.shots]:null;}));if(L.every(Boolean)&&L.length>1)lg[x.hole]=L;}
  const oth=po&&po.ids.includes(gid)?po.ids.filter(x=>x!==gid):[],pf=await Promise.all(oth.map(get));if(ui.ev!==eid||ui.watch!==gid)return;
  const out=own.filter(x=>x.round<n).map(x=>{if(lg[x.hole])return joinShots(x,lg[x.hole],e);const y=mates[x.round]&&(M['r'+x.round]||[]).find(q=>q.hole===x.hole);return y?Object.assign(joinShots(x,[[gid,x.shots],[mates[x.round],y.shots]],e),vs[x.round]?{lab:vs[x.round]}:{}):x;});
  const ph=new Map();[[gid,own],...oth.map((id,i)=>[id,pf[i]])].forEach(([id,f])=>f.filter(x=>x.round>=n).forEach(x=>{if(!ph.has(x.hole))ph.set(x.hole,[]);ph.get(x.hole).push([id,x]);}));
  [...ph.keys()].sort((a,c)=>a-c).forEach(h=>{const L=ph.get(h),me=L.find(q=>q[0]===gid);out.push(joinShots({round:n,hole:h,mood:me?me[1].mood:null,run:me?me[1].run:0,shots:me?me[1].shots:[]},L.map(q=>[q[0],q[1].shots]),e));});
  ui.feed=out;ui.feedOf=eid+gid;}
// golfers sharing a hole: everyone tees off, then whoever is farthest from the hole plays next (a penalty drop goes with the shot before it)
function joinShots(x,L,e){const pin=courseOf(e).holes[x.round>=nR(e)?holesIn(e)-1:x.hole].pin,Q=L.map(([id,sh])=>({id,sh,i:0})),out=[],sc={};
  L.forEach(([id,sh])=>{const v=madeOn({shots:sh});if(v!==null)sc[id]=v;});
  const play=q=>{do{out.push({...q.sh[q.i],by:q.sh[q.i].by||q.id,bl:q.id,n:q.i+1,v:1});q.i++;}while(q.i<q.sh.length&&q.sh[q.i].k==='drop');};
  Q.forEach(q=>q.sh.length&&play(q));for(;;){const R=Q.filter(q=>q.i<q.sh.length);if(!R.length)break;play(R.sort((a,b)=>dist(b.sh[b.i].from,pin)-dist(a.sh[a.i].from,pin))[0]);}
  return {...x,own:x.shots,shots:out,sc,with:L.map(q=>q[0])};}
function boardRows(b,e){const pars=courseOf(e).holes.map(h=>h.par);
  return b.players.map(p=>{let tot=0,thru=0,rd=0,strokes=[];(p.scores||[]).forEach((r,i)=>{r.forEach((s,h)=>tot+=s-pars[h]);if(r.length){rd=i;thru=r.length;}strokes.push(r.reduce((a,c)=>a+c,0));});return{p,tot,thru,rd,strokes};});}
const COLG='<colgroup><col style="width:2.7em"><col><col style="width:4.4em"><col style="width:2.9em"><col style="width:2.5em"></colgroup>';
const COLG10='<colgroup><col style="width:2.4em"><col><col style="width:3.9em"><col style="width:3.3em"><col style="width:2.8em"><col style="width:2.3em"></colgroup>';
// the daily special's line on the live board: what the dashed line means, and the "Top N" column
function dxBoard(e,n,b){const t=dxFmt(e),cutIn=b&&b.event&&b.event.cut_line!==null&&b.event.cut_line!==undefined;
  if(t==='Double Up'){const L=S().du_places||60;return {L,col:'Top '+L,lab:'Double-up line',inT:'Doubling up',outT:`Outside the top ${L}`,note:`Dashed line: the double-up line. Top ${L} and ties get double their entry back.`};}
  if(t==='Triple Up'){const L=Math.round(n/3);return {L,col:'Top '+L,lab:'Triple-up line',inT:'Tripling up',outT:`Outside the top ${L}`,note:`Dashed line: the triple-up line. Top ${L} and ties get three times their entry back.`};}
  if(t==='Par 3 Challenge')return {L:15,col:'Top 15',lab:'Prize line',inT:'In the money',outT:'Outside the top 15',note:'Dashed line: the top 15 get paid.'};
  if(t==='Shootout')return cutIn?{L:10,col:'Top 10',lab:'Prize line',inT:'In the money',outT:'Outside the top 10',note:'Dashed line: the top 10 split the pot.'}:{L:Math.ceil(n/2),col:'Survive',lab:'Projected cut',inT:'Inside the cut',outT:'Outside the cut',note:`Dashed line: the projected cut. The top ${Math.ceil(n/2)} and ties survive and get their entry back.`};
  return {L:0,col:'Top 3',lab:'',note:''};}
// everyone in order, with places, chances and the cut (shared by the ordinary board and the college one)
function rankBoard(b,e){const rows=boardRows(b,e),fin=e.status==='final',cutDone=fin||(b.vis&&b.vis[1]===18),dx=isD(e)?dxBoard(e,rows.length,b):null;
  const R=Math.max(0,...rows.map(r=>r.rd));
  rows.sort((a,c)=>fin?((a.p.pos_n||999)-(c.p.pos_n||999)):((a.p.cut?1:0)-(c.p.cut?1:0)||a.tot-c.tot||c.thru-a.thru));
  let pos=0;rows.forEach((r,i)=>{if(fin){r.pos=r.p.pos||'';return;}if(i===0||r.tot!==rows[i-1].tot||r.p.cut!==rows[i-1].p.cut)pos=i+1;r.pos=r.p.cut?'MC':(rows.filter(x=>!x.p.cut&&x.tot===r.tot).length>1?'T':'')+pos;});
  // skins: ranked by skin money, then everyone without one by score
  const sk=isSk(e)?skinTab(b,e):null;if(sk){rows.forEach(r=>r.sk=sk.of(r.p.id));rows.sort((a,c)=>c.sk.v-a.sk.v||a.tot-c.tot);rows.forEach(r=>{const v=r.sk.v;r.pos=v?(rows.filter(x=>x.sk.v===v).length>1?'T':'')+(1+rows.filter(x=>x.sk.v>v).length):'–';});
    ui.posMap=new Map(rows.map(r=>[r.p.id,r.sk.n?`${skN(r.sk.n)}, ${fmt$(r.sk.v)}`:'No skins']));return {rows,fin,dx,R,duL:0,proj:null,lastIn:-1,cutTxt:'',sk};}
  if(isL(e))return lmsRank(b,e,rows,fin);
  if(!fin){const act=rows.filter(r=>!r.p.cut),list=act.map(r=>({r:ratingFor(r.p,e.ci),cur:r.tot,H:Math.max(0,(nR(e)-1-r.rd)*holesIn(e)+(holesIn(e)-r.thru))}));const P=placeProbs(list,1500,dx?(dx.L||3):10);act.forEach((r,i)=>{r.odds=oddsLabel(P.win[i]);r.t10=oddsLabel(P.top[i]);});}
  const duL=dx?dx.L:0,proj=duL?(!fin&&rows.length>duL?rows[duL-1].tot:null):!isQ(e)&&!isCol(e.tour)&&!cutDone&&cutN(e)&&rows.length>cutN(e)?rows[cutN(e)-1].tot:null,lastIn=proj===null?-1:rows.filter(r=>!r.p.cut&&r.tot<=proj).length-1;
  const cutTxt=proj!==null?(duL?`${dx.lab} ${fmtPar(proj)}`:`Projected cut ${fmtPar(proj)}`):b.event&&b.event.cut_line!==null&&b.event.cut_line!==undefined?`Cut fell at ${fmtPar(b.event.cut_line)}`:'';
  ui.posMap=new Map(rows.map(r=>[r.p.id,r.p.cut?'Missed cut':`${r.pos} at ${fmtPar(r.tot)}`]));
  // where the cut line goes in the list: after this many golfers (-1: no line). Projected while it's open, then where it fell.
  const cutI=proj!==null?lastIn+1:cutTxt&&rows.some(r=>r.p.cut)?rows.filter(r=>!r.p.cut).length:-1;
  return {rows,fin,dx,R,duL,proj,lastIn,cutTxt,cutI};}
/* The cut line is a row of its own, so it's there in every view, whoever is on the list: draws `list` with `row`, and `mark` just before the first
   golfer outside the cut (or at the end when everyone shown is inside it) */
function withCut(K,list,rowOf,draw,mark){if(!(K.cutI>0)||!list.length)return list.map(x=>draw(x)).join('');let done=false;const out=list.map(x=>{const cross=!done&&K.rows.indexOf(rowOf(x))>=K.cutI;if(cross)done=true;return cross?draw(x,mark):draw(x);}).join('');return out+(done?'':mark);}
/* Every ordinary event: one board with the same tabs as the college one, My golfers and the Leaderboard (colMineHTML and colIndHTML draw both kinds) */
function boardHTML(b,e){const K=rankBoard(b,e),fin=K.fin,live=!fin&&phase(e)==='live',m=b.players.some(p=>p.mine),t=m&&(ui.cb||'m')==='m'?'m':'i',tab=(k,n)=>`<button data-act="cbTab" data-v="${k}" aria-pressed="${t===k}">${n}</button>`;
  return `<section class="board cboard"><div class="row"><h2>${fin?'Final results':K.lms&&live?(K.lms.left>1?`${K.lms.left} golfers left`:'One man standing'):live?`Round ${K.R+1} of ${nR(e)}`:'Waiting for the first tee shot'}</h2>${live?'<span class="chip">Live</span>':''}${K.cutTxt?`<span class="chip cutchip">${K.cutTxt}</span>`:''}</div>
 ${m?`<div class="cbtabs" role="group" aria-label="Choose a leaderboard">${tab('m','My golfers')}${tab('i','Leaderboard')}</div>`:''}
 ${t==='m'?colMineHTML(b,e,K):colIndHTML(b,e,K)}</section>`;}
function playoffHTML(b,e){const po=b.po;if(!po)return '';const nm=id=>b.players.find(p=>p.id===id)||{name:'?'},fin=!!po.win,live=!fin,H=po.holes||[],par=courseOf(e).holes[holesIn(e)-1].par,out=id=>H.findIndex(h=>h[id]>Math.min(...Object.values(h)));
  return `<section class="board poboard"><div class="row"><h2>Playoff</h2><span class="chip">${live?'Live':''}</span></div><p class="cbnote">${live?`Level after ${nR(e)} rounds. Sudden death on the ${ordS(hnum(e,holesIn(e)-1))}.`:`${esc(nm(po.win).name)} won it on extra hole ${H.length}.`}</p>
 <table><thead><tr><th>Golfer</th>${H.map((_,i)=>`<th class="num">${i+1}</th>`).join('')}<th></th></tr></thead><tbody>${po.ids.slice().sort((x,y)=>(y===po.win)-(x===po.win)||(out(y)<0?99:out(y))-(out(x)<0?99:out(x))).map(id=>{const p=nm(id),o=out(id);return `<tr class="${p.mine?'me':''}"><td class="nm">${flagHTML(p.country)}${esc(p.name)}</td>${H.map(h=>`<td class="num${h[id]<par?' under':''}">${h[id]??''}</td>`).join('')}<td class="num">${id===po.win?'Won':o>=0?'Out':''}</td></tr>`;}).join('')}</tbody></table>
 ${!(ui.watch&&po.ids.includes(ui.watch)&&ui.anim&&ui.anim.live!==false&&live)?`<div class="row"><button class="btn sm primary" data-act="poWatch">${live?'Watch the playoff':'Watch the last playoff hole'}</button></div>`:''}</section>`;}
// rounds 3 and 4: who plays with whom, leaders first
function pairingsHTML(b,e){if(!pairsOn(e)||e.status==='final')return '';const v=b.vis||[],r=v[2]>=18&&nR(e)>3?3:v[1]>=18?2:0;if(!r)return '';const G=pairsFor(b,r);if(!G.length)return '';const P=new Map(boardRows(b,e).map(x=>[x.p.id,x])),pars=sum(courseOf(e).holes.map(h=>h.par)),was=x=>x.p.scores.slice(0,r).reduce((a,s)=>a+sum(s)-pars,0);
  const one=g=>`<div class="prow${g.some(id=>P.get(id).p.mine)?' me':''}">${g.map(id=>{const x=P.get(id);return `<span>${flagHTML(x.p.country)}${x.p.managed?`<button class="linkbtn" data-act="watch" data-v="${id}">${esc(x.p.name)}</button>`:esc(x.p.name)} <small>${fmtPar(was(x))}</small></span>`;}).join('')}${g.length<2?'<span class="muted">plays alone</span>':''}</div>`;
  const my=G.filter((g,i)=>i&&g.some(id=>P.get(id).p.mine));
  return `<section class="sec pairs"><h2>Round ${r+1} pairings</h2><p class="muted small">In twos by where they stood after round ${r}. Scores are from the start of the round.</p><h3 class="evday">Final group</h3>${one(G[0])}${my.length?`<h3 class="evday">Your golfers' groups</h3>${my.map(one).join('')}`:''}<details class="pmore" data-k="pairs"${(ui.dOpen||{}).pairs?' open':''}><summary>All ${G.length} groups</summary>${G.map(one).join('')}</details></section>`;}
function boxHTML(b,e){return playoffHTML(b,e)+boxHTML0(b,e)+pairingsHTML(b,e);}
/* The Shootout's contests: closest to the pin and longest drive (conHoles, conShot in core.js). The server sends each one from just before its hole is played,
   so there's a mark to beat over the 3D view; the board only names a winner once the hole is over (or he has finished it, when watching live). */
const conN=k=>k==='ctp'?'Closest to the pin':'Longest drive',conV=(k,v)=>{if(k!=='ctp')return `${v.toFixed(1)} yds`;if(!v)return 'Hole in one';const i=Math.max(1,Math.round(v*12));return `${i>=12?`${Math.floor(i/12)} ft`:''}${i%12?`${i>=12?' ':''}${i%12} in`:''}`;};
const conB=e=>/:jr$/.test(e.tour)?S().con_bonus_jr:/:col$/.test(e.tour)?S().con_bonus_col:S().con_bonus; // what a contest pays at this level
function conHTML(b,e){if(!b.con||dxFmt(e)!=='Shootout')return '';const C=courseOf(e),A=[0,1].flatMap(r=>conHoles(C,r)),vis=b.vis||[],cur=vis.reduce((a,x)=>a+x,0);
  const row=c=>{const x=b.con.find(q=>q.r===c.r&&q.h===c.h),over=(vis[c.r]||0)>c.h,w=over&&x&&x.L[0],p=w&&b.players.find(q=>q.id===w[0]);
    return `<li class="${p&&p.mine?'me':''}${over?'':' muted'}"><span>R${c.r+1} #${c.h+1}</span><div>${p?`${esc(p.name)}<small>${conV(c.k,w[1])}</small>`:over?`Nobody${c.k==='ctp'?' hit the green':' found the fairway'}`:c.r*18+c.h===cur&&e.status!=='open'?'Playing now':'To come'}</div>${p?`<b>${fmt$(conB(e))}</b>`:''}</li>`;};
  return `<section class="qflive">${['ctp','ld'].map(k=>`<div class="qfcard skcard"><h3>${conN(k)}</h3><ol class="sklist">${A.filter(c=>c.k===k).map(row).join('')}</ol></div>`).join('')}</section>`;}
// the contest on the hole being watched: the mark to beat (the best of everyone else) and, once his tee shot is down, his own
function conNow(){const A=ui.anim,b=ui.raw;if(ui.fplay||!A||!A.cur||!A.cur.shots||!b||!b.con||b.event.id!==ui.ev)return null;const c=b.con.find(x=>x.r===A.cur.round&&x.h===A.cur.hole);if(!c||A.si>1)return null; // over his tee shot and the next one
  const own=c.L.find(x=>x[0]===ui.watch)||null,beat=c.L.find(x=>x[0]!==ui.watch)||null;return {c,own,beat,down:A.si>0||A.phase!=='shot',win:!!own&&c.L[0]===own};}
let conH='';
function paintCon(){const el=document.getElementById('conS');if(!el)return;const q=conNow(),end=document.getElementById('wEnd');if(!q||(end&&!end.hidden)){if(!el.hidden)el.hidden=true;return;}
  const k=q.c.k,H=`<b>${conN(k)}</b><strong>${fmt$(conB(ui.raw.event))}</strong>${q.down&&q.win?`<p>${conV(k,q.own[1])}</p><p class="cw">He wins it!</p>`:`<p>${q.beat?`To beat: <b>${conV(k,q.beat[1])}</b><br>${esc(lastN(nameIn(q.beat[0])))}`:k==='ctp'?'Hit the green to win':'Hit the fairway to win'}</p>${q.down?`<p>${q.own?`His: ${conV(k,q.own[1])}`:k==='ctp'?'He missed the green':'Not in the fairway'}</p>`:''}`}`;
  if(el.hidden)el.hidden=false;el.classList.toggle('won',q.down&&q.win);if(H!==conH||!el.firstChild){conH=H;el.innerHTML=H;}}
// the mark to beat as points on the ground (yards): a ring round the hole, or an arc across the fairway. Kept until the hole or the mark changes
let conPK='',conPP=[];
function conLine(h){const q=conNow();if(!q||!q.beat||q.beat[1]<=0||(q.c.k==='ld'&&ui.anim.si>0))return [];const k=`${q.c.r}|${q.c.h}|${q.beat[0]}`;if(k===conPK)return conPP;conPK=k;const v=q.beat[1],P=[];
  if(q.c.k==='ctp')for(let i=0;i<=72;i++){const a=i/72*2*Math.PI;P.push([h.pin[0]+Math.cos(a)*v/3,h.pin[1]+Math.sin(a)*v/3]);}
  else{const d=v,a0=Math.atan2(h.pin[1],h.pin[0]);for(let a=a0-.7;a<a0+.7;a+=1/d){const p=[Math.cos(a)*d,Math.sin(a)*d];if(lieAt(h,p)==='fairway')P.push(p);else if(P.length&&P[P.length-1])P.push(null);}}
  return conPP=P;}
// laid on the 3D ground as a gold band, wide enough to see from where the camera is
function c3Con(h,gy){const c3=C3;if(c3.con){c3.scene.remove(c3.con);c3.con.geometry.dispose();c3.con=null;}const L=conLine(h);if(L.length<2)return;const T3=c3.T3,ring=conNow().c.k==='ctp',O=ring?c3W(h.pin):c3W([0,0]),V=[],I=[];let last=-1;
  for(const p of L){if(!p){last=-1;continue;}const v=c3W(p),w=Math.min(ring?.6:2.2,Math.max(ring?.05:.35,c3.cam.position.distanceTo(v)*(ring?.0022:.008))),d=v.clone().sub(O).setY(0).normalize(),n=V.length/3;
    for(const s of [-.5,.5]){const x=v.x+d.x*w*s,z=v.z+d.z*w*s;V.push(x,c3H(c3.cur.userData,x,z)+(ring?.012:.05),z);}if(last>=0)I.push(last,last+1,n,n,last+1,n+1);last=n;}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(V,3));g.setIndex(I);c3.conM??=new T3.MeshBasicMaterial({color:new T3.Color('#ffd23f').convertSRGBToLinear(),transparent:true,opacity:.85,side:T3.DoubleSide,depthWrite:false,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  c3.con=new T3.Mesh(g,c3.conM);c3.con.renderOrder=2;c3.scene.add(c3.con);}
// the Par 3 Challenge's ace jackpot: the usual bonus at every level since Dec 31 2026, 10 times the entry before (P3_FLAT in the clock)
const p3Ace=e=>Date.parse(e.starts_at)>=Date.parse('2026-12-31T19:00:00Z')?S().ace_bonus:10*e.fee;
function boxHTML0(b,e){if(isW(e))return cupHTML(b,e);if(teamEv(b))return colBoardHTML(b,e);const t=isD(e)?dxFmt(e):'';return (isQF(e)&&e.status!=='final'?qfLiveHTML(b,e):'')+(t==='Skins'?skinsHTML(b,e):t===LMS?lmsHTML(b,e):'')+conHTML(b,e)+(!isQF(e)?aceWatchHTML(tourAces(b),t==='Par 3 Challenge'?p3Ace(e):e.test?0:S().ace_bonus,t==='Par 3 Challenge'?'Ace jackpot':''):'')+boardHTML(b,e);}
// Skins, worked out from the scorecards so far (the same rule the clock uses when it pays out)
// the last three holes are worth two skins each, and any skin brings the entry back (not in games locked before Dec 26 2026, with their 18x pot)
const skPot=e=>e.purse||27*e.fee,skNew=e=>skPot(e)>20*e.fee,skW=(e,h)=>skNew(e)&&h>=33?2:1;
function skinsOf(P,e){const per=skPot(e)/(skNew(e)?39:36),out=[];let carry=0,h=0;
  for(;h<36;h++){const v=P.map(p=>{const x=((p.scores||[])[Math.floor(h/18)]||[])[h%18];return x==null?null:x;});if(v.some(x=>x==null))break;
    const m=Math.min(...v),k=v.filter(x=>x===m).length;carry+=skW(e,h);if(k===1){out.push({h,p:P[v.indexOf(m)],n:carry,v:Math.round(carry*per)});carry=0;}}
  return {out,carry,per,done:h};}
const isSk=e=>isD(e)&&dxFmt(e)==='Skins',skN=n=>`${n} skin${n===1?'':'s'}`,skHole=h=>h>=36?'Leftover':`R${Math.floor(h/18)+1} #${h%18+1}`;
// everyone's skins so far: how many, what they're worth and the holes they came on. At the end, holes still carrying go to the low score
function skinTab(b,e){const P=b.players||[],S0=skinsOf(P,e),fin=e.status==='final',list=S0.out.slice(),w=P.find(p=>p.won)||P.find(p=>p.pos_n===1);
  if(fin&&S0.carry&&w)list.push({h:36,p:w,n:S0.carry,v:Math.round(S0.carry*S0.per)});
  const by=new Map();list.forEach(k=>{const x=by.get(k.p.id)||{n:0,v:0,k:[]};x.n+=k.n;x.v+=k.v;x.k.push(k);by.set(k.p.id,x);});
  return {...S0,list,by,of:id=>by.get(id)||{n:0,v:0,k:[]}};}
// "R1: #3 birdie, #7 eagle · R2: #12 birdie"
// what he won the hole with ("Eagle"); leftover holes at the end weren't won with a score
const skWith=(k,e)=>{if(k.h>=36)return '';const v=k.p.scores[Math.floor(k.h/18)][k.h%18],d=v-courseOf(e).holes[k.h%18].par;return v===1?'Hole in one':SCORE_NAMES[d]||fmtPar(d);};
const skWhere=(x,e)=>[0,1].map(r=>{const L=x.k.filter(k=>k.h<36&&Math.floor(k.h/18)===r);return L.length?`R${r+1}: ${L.map(k=>`#${k.h%18+1} ${skWith(k,e).toLowerCase()}`).join(', ')}`:'';}).concat(x.k.some(k=>k.h>=36)?'Leftover holes':'').filter(Boolean).join(' \u00b7 ');
function skinsHTML(b,e){const X=skinTab(b,e),fin=e.status==='final',on=X.done<36;
  return `<section class="qflive">${fin?'':`<div class="qfcard skcard"><h3>On the line</h3>${on?`<p class="skpot"><b>${fmt$(Math.round((X.carry+skW(e,X.done))*X.per))}</b> ${skHole(X.done)}</p><p class="small">${X.carry||skW(e,X.done)>1?`${skN(X.carry+skW(e,X.done))}${skW(e,X.done)>1?': a double-value hole':': this hole'}${X.carry?` plus ${skN(X.carry)} carried over`:''}.`:'One skin. A tie carries it to the next hole.'}${skNew(e)&&X.done<33?' The last three holes count double.':''}</p>`:'<p class="small">All 36 holes are in.</p>'}</div>`}
 <div class="qfcard"><h3>Skins won</h3><ol class="sklist">${X.list.length?X.list.slice().reverse().slice(0,fin?36:6).map(k=>`<li class="${k.p.mine?'me':''}"><span>${skHole(k.h)}</span><div>${esc(k.p.name||'')}<small>${[skWith(k,e),k.n>1?skN(k.n):''].filter(Boolean).join(' \u00b7 ')}</small></div><b>${fmt$(k.v)}</b></li>`).join(''):'<li class="muted">Every hole tied so far</li>'}</ol>${fin&&X.carry?'<p class="muted small">Holes still tied after the last hole went to the lowest score.</p>':''}</div></section>`;}
/* Last Man Standing: who has gone comes from the server (`b.lms`: hole, golfer, his score and how it was settled), a hole at a time and held back while someone's
   being watched, like the scores. The rules are lmsKnock in core.js. */
const andL=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
// who's still in at the start of hole h (0-17), lowest total first; null until everyone's score on the hole before is in
function lmsGroup(b,h){if(!b||!b.lms||((b.vis||[])[0]||0)<h)return null;const out=new Set(b.lms.filter(x=>x.h<h).map(x=>x.id)),pars=courseOf(b.event).holes.map(q=>q.par),t=p=>((p.scores||[])[0]||[]).slice(0,h).reduce((a,v,i)=>a+v-pars[i],0);return b.players.filter(p=>!out.has(p.id)).sort((x,y)=>t(x)-t(y)||(x.id<y.id?-1:1)).map(p=>p.id);}
// the last three (or two) are out there together now
const lmsOn=(b,e)=>{const v=(b&&b.vis||[])[0]||0;return lmsGrp(e)&&e.status!=='final'&&!!b.lms&&v>=LMS_G&&v<18;};
// over to the final group, following your own golfer if one is in it
function watchLms(){const b=ui.raw,G=b&&lmsGroup(b,b.vis[0]);if(!G||!G.length)return;ui.watch=G.find(x=>mine().some(g=>g.id===x))||G[0];ui.anim=null;loadWatch().then(()=>{syncAnim();render();const v=document.getElementById('watchBox');if(v)v.scrollIntoView({block:'start'});});}
function lmsTab(b,e){const L=b.lms||[],n=b.players.length,out=new Map(L.map((x,i)=>[x.id,{...x,place:n-i}])),thru=(b.vis||[0])[0]||0,left=n-out.size;return {L,n,out,thru,left};}
const lmsWin=(e,place)=>Math.round((LMS_PAY[place-1]||0)*e.fee),ftIn=f=>`${Number(f).toFixed(1).replace(/\.0$/,'')} ft`;
const lmsScore=(x,e)=>SCORE_NAMES[x.s-courseOf(e).holes[x.h].par]||`a ${x.s}`;
const lmsWhy=(x,e)=>x.w==='s'?`${lmsScore(x,e)}, the worst score`:x.w==='t'?`${lmsScore(x,e)}, tied for worst with the higher total`:`${lmsScore(x,e)}, then lost the chip-off (${ftIn(x.c[0][1])}, against ${ftIn(x.c[1][1])})`;
function lmsRank(b,e,rows,fin){const X=lmsTab(b,e);rows.forEach(r=>{r.out=X.out.get(r.p.id)||null;});const A=rows.filter(r=>!r.out).sort((a,c)=>a.tot-c.tot),O=rows.filter(r=>r.out).sort((a,c)=>a.out.place-c.out.place);
  A.forEach(r=>{r.pos=X.left===1?'1':(A.filter(x=>x.tot===r.tot).length>1?'T':'')+(1+A.filter(x=>x.tot<r.tot).length);});O.forEach(r=>{r.pos=String(r.out.place);});
  if(!fin&&A.length>1){const P=lmsProbs(A.map(r=>({r:ratingFor(r.p,e.ci),cur:r.tot})),X.thru,holesIn(e),900,LMS_PAY.length);A.forEach((r,i)=>{r.odds=oddsLabel(P.win[i]);r.paid=X.left<=LMS_PAY.length?1:P.top[i];});}
  const all=A.concat(O);ui.posMap=new Map(all.map(r=>[r.p.id,r.out?`Out on hole ${r.out.h+1}`:X.left===1?'Last man standing':`Still in at ${fmtPar(r.tot)}`]));
  return {rows:all,fin,dx:null,R:0,duL:0,proj:null,lastIn:-1,cutTxt:'',cutI:-1,lms:X};}
// the golfers with the highest totals: they lose any tie for worst
function lmsRisk(b,e){const X=lmsTab(b,e),A=boardRows(b,e).filter(r=>!X.out.has(r.p.id)),m=Math.max(...A.map(r=>r.tot));return {m,L:A.filter(r=>r.tot===m),n:A.length};}
function lmsHTML(b,e){const X=lmsTab(b,e),fin=e.status==='final',k=lmsRisk(b,e),nx=lmsWin(e,X.left);
  return `<section class="qflive">${fin?'':`<div class="qfcard skcard"><h3>${X.left<2?'All over':`Hole ${Math.min(18,X.thru+1)}`}</h3><p class="skpot"><b>${X.left}</b> still in</p><p class="small">${X.left<2?'He outlasted everyone. The final result is on its way.':`The worst score goes home${nx?` with <b>${fmt$(nx)}</b>`:' with nothing'}. A tie goes against the higher total${X.thru&&k.L.length<=3&&k.L.length<k.n?`, so ${andL(k.L.map(r=>esc(r.p.name)))} (${fmtPar(k.m)}) ${k.L.length>1?'are':'is'} in most danger`:''}; still level, they chip for it.`}</p>${lmsOn(b,e)&&!(ui.watch&&!X.out.has(ui.watch))?`<button class="btn sm primary" data-act="lmsWatch">Watch the final ${X.left===2?'two':'three'}</button>`:''}</div>`}
 <div class="qfcard"><h3>Knocked out</h3><ol class="sklist">${X.L.length?X.L.slice().reverse().slice(0,fin?40:5).map(x=>{const p=b.players.find(q=>q.id===x.id)||{},o=X.out.get(x.id),w=lmsWin(e,o.place);return `<li class="${p.mine?'me':''}"><span>Hole ${x.h+1}</span><div>${esc(p.name||'')}<small>${lmsWhy(x,e)}</small></div><b>${w?fmt$(w):''}</b></li>`;}).join(''):'<li class="muted">Everyone is still in</li>'}</ol></div></section>`;}
function lmsBoardHTML(b,e,K){const X=K.lms,fin=K.fin,H=courseOf(e).holes;let cut=false;
  const row=r=>{const p=r.p,o=r.out,rd=(p.scores||[])[0]||[],i=rd.length-1,d=i>=0?rd[i]-H[i].par:null,w=o||X.left===1?lmsWin(e,Number(r.pos)):0,line=o&&!cut&&!fin?(cut=true,`<tr class="cutrow"><td colspan="4"><span>Knocked out</span></td></tr>`):'';
    const sub=[p.managed&&!p.mine?esc(p.stable||''):'',o?`Out on hole ${o.h+1}: ${lmsScore(o,e).toLowerCase()}`:fin||X.left===1?'Last man standing':r.odds?`${r.odds} to win`:''].filter(Boolean).join(' \u00b7 ');
    return `${line}<tr class="${p.mine?'me':''}${o&&!fin?' lout':''}"><td class="num">${r.pos}</td><td class="nm"><div class="cbn"><span>${flagHTML(p.country)}${esc(p.name)}<small class="cbs">${sub}</small></span>${o&&!fin?'':cbWatch(p)}</div></td><td class="num${!fin&&!o?under(d):''}">${fin||o?(w?fmt$(w):'–')+(fin?aceNote(p,e):''):d===null?'–':fmtPar(d)}</td><td class="num${under(r.tot)}">${fmtPar(r.tot)}</td></tr>`;};
  return `<p class="cbnote">${fin?'In the order they went out, last man first.':'After every hole, the worst score on it goes home.'}</p>
 <table><colgroup><col style="width:2.7em"><col><col style="width:5em"><col style="width:3em"></colgroup><thead><tr><th class="num">Pos</th><th>Golfer</th><th class="num">${fin?'Won':'Hole'+(X.thru?' '+X.thru:'')}</th><th class="num">Total</th></tr></thead><tbody>${K.rows.map(row).join('')}</tbody></table>`;}
function lmsCard(b,e,K,r){const p=r.p,X=K.lms,o=r.out,w=o||X.left===1?lmsWin(e,Number(r.pos)):0,rd=(p.scores||[])[0]||[],i=rd.length-1,won=!o&&X.left===1;
  return `<article class="${o&&!K.fin?'lout':''}"><header>${flagHTML(p.country)}<b>${esc(p.name)}</b>${cbWatch(p)}</header><div class="cbtwo"><div><small>${o?`Out on hole ${o.h+1}`:won?'Last man standing':`Still in, ${X.left} left`}</small><b>${o?ordS(o.place):won?'1st':r.pos}</b><span class="${under(r.tot)}">${fmtPar(r.tot)}</span><em>${o?lmsWhy(o,e):i>=0?`${SCORE_NAMES[rd[i]-courseOf(e).holes[i].par]||'A '+rd[i]} on hole ${i+1}`:'Yet to start'}</em></div>${o||won?`<div><small>Won</small><b>${w?fmt$(w):'Nothing'}</b><em>${w===e.fee?'Entry back':''}${aceNote(p,e)}</em></div>`:`<div><small>Chance to win</small><b>${r.odds||'–'}</b><em>${r.paid>=1?`Sure of ${fmt$(lmsWin(e,X.left))}`:r.paid!=null?`${Math.round(r.paid*100)}% to get paid`:''}</em></div>`}</div></article>`;}
// under the 3D view: is he still in, how safe is he, and what's he playing for
function lmsNowHTML(b,e){const X=lmsTab(b,e),p=b.players.find(q=>q.id===ui.watch);if(!p)return '';const o=X.out.get(p.id),K=boardRows(b,e),me=K.find(r=>r.p.id===p.id),A=K.filter(r=>!X.out.has(r.p.id)),won=!o&&X.left===1,worse=A.filter(r=>r.tot>me.tot).length,lev=A.filter(r=>r.tot===me.tot).length-1,H=o?o.h:X.thru;
  const last=X.L.filter(x=>x.h===X.thru-1).map(x=>x.id),head=won?`${esc(p.name)} is the last man standing!`:o?`${esc(p.name)} is out`:X.thru?`Still in: ${X.left} left`:`${X.left} golfers, one goes every hole`;
  const say=won?`He wins ${fmt$(lmsWin(e,1))}.`:o?`${lmsWhy(o,e)}. ${ordS(o.place)}${lmsWin(e,o.place)?`, for ${fmt$(lmsWin(e,o.place))}`:''}.`:`${last.length?`${andL(last.map(i=>esc(nameIn(i))))} went on hole ${X.thru}. `:''}${!X.thru?'The worst score on each hole goes home.':!worse?`${lev?'Nobody left has a higher total':'He has the highest total left'}, so he can't afford to tie for worst.`:`${worse} of the others ${worse===1?'has':'have'} a higher total, and would go before him in a tie.`}`;
  return `<section class="ms ${o?'dn':'up'}"><p class="ms-h">${head}</p><p class="ms-s">${say}</p><div class="ms-d" role="img" aria-label="Holes survived">${Array.from({length:18},(_,i)=>`<i class="${o&&i===o.h?'t':i<H||won?'u':o?'off':''}">${i+1}</i>`).join('')}</div>${o||won?'':`<p class="ms-s">${X.left<=LMS_PAY.length?`Sure of ${fmt$(lmsWin(e,X.left))}. Last one more hole for ${fmt$(lmsWin(e,X.left-1))}.`:`${X.left-LMS_PAY.length} more to go before everyone left is paid.`}</p>`}</section>`;}
// over the last picture once he's gone (or has won it)
function lmsEndHTML(b,e,p,k,fin,A){const X=lmsTab(b,e),o=X.out.get(p.id),won=!o&&X.left===1,w=lmsWin(e,o?o.place:1);
  // three left (or two): they go out together. Anyone watching a man who's gone is taken along to the group
  if(!fin&&lmsOn(b,e)&&(o||k===X.thru-1)){const s=Math.ceil((holeAt(e,X.thru)-srvNow())/1000),go=o?Math.ceil(((A.poT??=srvNow()+7e3)-srvNow())/1000):0;if(o&&go<=0){A.poT=Infinity;setTimeout(watchLms,0);return null;}
    if(o||s>0)return `${o&&o.h>=X.thru-1?`<small>${esc(p.name)} is out, ${ordS(o.place)}${w?`: ${fmt$(w)}`:''}</small>`:`<small>Hole ${X.thru+1}</small>`}<b>The final ${X.left===2?'two':'three'}</b><p>${lmsGroup(b,X.thru).map(id=>`${esc(nameIn(id))} ${fmtPar(boardRows(b,e).find(r=>r.p.id===id).tot)}`).join('<br>')}</p>${o?`<div><button class="btn sm primary" data-act="lmsWatch">Watch them${isFinite(go)?` (${go})`:''}</button></div>`:`<p class="wwait">Together on the ${ordS(X.thru+1)} tee in ${s}</p>`}`;}
  if((ui.feed||[]).some(x=>hkey(x.round,x.hole)>k))return '';
  const nx=!fin&&!won&&b.players.find(q=>q.mine&&q.id!==p.id&&!X.out.has(q.id)),btn=`<div>${nx?`<button class="btn sm primary" data-act="watch" data-v="${nx.id}">Watch ${esc(nx.name)}</button>`:''}<button class="btn sm${nx?'':' primary'}" data-act="wDone">${fin?'See the full result':'See the leaderboard'}</button></div>`;
  return won?`<small>${esc(p.name)}</small><b>Last man standing!</b><p>He wins ${fmt$(w)}</p>${btn}`:o?`<small>${esc(p.name)}</small><b>Knocked out!</b><p>${lmsWhy(o,e)}</p><p>${ordS(o.place)} of ${X.n}${w?` \u00b7 ${fmt$(w)}`:''}</p>${btn}`:k>=17?`<small>${esc(p.name)}</small><b>Is it enough?</b><p class="wwait">Waiting for the last scores\u2026</p>`:'';}
function lmsPodiumHTML(b,e){const K=rankBoard(b,e),X=K.lms,w=K.rows[0],two=K.rows[1];if(!w||!X.L.length)return '';const x=two.out;
  const step=(r,n)=>r?`<div class="pod p${n}"><div class="pname">${flagHTML(r.p.country)}${esc(r.p.name)}</div><div class="psub">${r.p.managed?esc(r.p.stable||''):'Tour regular'}</div><div class="pblock"><b>${n}</b><span>${fmtPar(r.tot)}</span><small>${fmt$(lmsWin(e,n))}</small></div></div>`:'';
  const line=r=>{const v=lmsWin(e,Number(r.pos));return `<div class="item"><b>${flagHTML(r.p.country)}${esc(r.p.name)}</b><span>${r.out?`Finished ${ordS(r.out.place)}, out on hole ${r.out.h+1}: ${lmsWhy(r.out,e)}`:'Last man standing'}${r.p.odds0?`. Started at ${oddsLabel(r.p.odds0)}`:''}.</span>${v||aceNote(r.p,e)?`<span class="tag hot">${v?fmt$(v):''}${aceNote(r.p,e)?' + ace bonus':''}</span>`:''}</div>`;};
  const me=K.rows.filter(r=>r.p.mine),oth=K.rows.filter(r=>r.p.managed&&!r.p.mine),ch=X.L.filter(q=>q.w==='c');
  return `<section class="podium-wrap"><p class="eyebrow">Final</p><h2 class="champ">${flagHTML(w.p.country)}${esc(w.p.name)} is the last man standing</h2><p class="lede">He outlasted ${X.n-1} others and saw off ${esc(two.p.name)} on hole ${x.h+1} (${lmsWhy(x,e).replace(/^./,c=>c.toLowerCase())})${w.p.odds0?`, from ${oddsLabel(w.p.odds0)} at the start`:''}.${w.p.managed?` He takes ${fmt$(lmsWin(e,1))}.`:''}</p>
 <div class="podium">${step(K.rows[1],2)}${step(w,1)}${step(K.rows[2],3)}</div>
 <div class="stats"><div><b>${fmtPar(w.tot)}</b><span>The winner's round</span></div><div><b>${ch.length}</b><span>Settled by a chip-off</span></div></div>
 ${me.length?`<h3>Your golfers</h3><div class="shop">${me.map(line).join('')}</div>`:''}${oth.length?`<h3>Other managers</h3><div class="shop">${oth.map(line).join('')}</div>`:''}</section>`;}
function lmsPayHTML(e){const f=e.fee;return `<section class="sec paysec"><h2>Prize money</h2><p class="muted small">${LMS_N} golfers, one round. The worst score on every hole goes home, and the last ${LMS_PAY.length} are paid.</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Finish</th><th>Lasts until</th><th class="num">Prize</th></tr></thead><tbody>${LMS_PAY.map((m,i)=>`<tr><td>${ordS(i+1)}</td><td>${i?`Hole ${LMS_N-i}`:'The end'}</td><td class="num">${fmt$(Math.round(m*f))}${m===1?' (entry back)':''}</td></tr>`).join('')}<tr><td>${ordS(LMS_PAY.length+1)}\u2013${ordS(LMS_N)}</td><td>Hole ${LMS_N-LMS_PAY.length} or sooner</td><td class="num">Nothing</td></tr></tbody></table></div>
 <p class="muted small">If golfers tie for the worst score, the one with the higher total goes. Still level, they chip for it and the farthest from the hole goes. Entry costs ${fmt$(f)}. Plus ${fmt$(S().ace_bonus)} for a hole in one. If more than ${LMS_N} enter, two go on each of the first few holes.</p></section>`;}
// Ace watch: every hole in one so far, gold when there's one; a new one flashes the first time it appears
function tourAces(b){const out=[];(b.players||[]).forEach(p=>(p.scores||[]).forEach((rd,ri)=>rd.forEach((s,h)=>{if(s===1)out.push({p,key:p.id+':'+ri+':'+h,where:`R${ri+1} #${hnum(b.event,h)}`});})));return out;}
function aceCard(aces,bonus,title){title=title||'Ace watch';ui.aceSeen=ui.aceSeen||new Set();const fresh=aces.some(a=>!ui.aceSeen.has(a.key));aces.forEach(a=>ui.aceSeen.add(a.key));
  return `<div class="qfcard acecard${aces.length?' hot':''}${fresh&&ui.aceInit?' flash':''}"><h3>${title||'Ace watch'}</h3><p class="small${aces.length?'':' muted'}">${bonus>0?`${fmt$(bonus)} for each hole in one by a manager's golfer`:'Holes in one'}</p><ol>${aces.length?aces.map(a=>`<li class="${a.p.mine?'me':''}">${flagHTML(a.p.country)}${esc(a.p.name)}${a.p.managed?` <small>(${esc(a.p.stable||'')})</small>`:''}<b>${a.where}</b></li>`).join(''):'<li class="muted">None yet</li>'}</ol></div>`;}
function aceWatchHTML(aces,bonus,title){const h=`<section class="qflive acewatch">${aceCard(aces,bonus,title)}</section>`;ui.aceInit=true;return h;}
/* Quick-Fire: the bonus races so far (only holes already played) */
function qfLiveHTML(b,e){const P=b.players.filter(p=>p.managed),L=p=>p.live||{},aces=[];
  P.forEach(p=>(p.scores||[]).forEach((rd,ri)=>rd.forEach((s,h)=>{if(s===1)aces.push({p,ri,h});})));
  const top=(k,f)=>P.filter(p=>L(p)[k]>0).sort((a,c)=>L(c)[k]-L(a)[k]).slice(0,3).map((p,i)=>`<li class="${p.mine?'me':p.managed?'mine':''}"><span>${i+1}.</span> ${flagHTML(p.country)}${esc(p.name)}<b>${f(L(p)[k])}</b></li>`).join('');
  const dr=top('drive',v=>v+' yds'),gi=top('gir',v=>v),ud=top('ud',v=>v);
  return `<section class="qflive"><div class="qfcard"><h3>Long drive</h3><p class="muted small">${fmt$(S().qf_bonus)} bonus</p><ol>${dr||'<li class="muted">No drives yet from managers\u2019 golfers</li>'}</ol></div>
 <div class="qfcard"><h3>Greens hit</h3><p class="muted small">${fmt$(S().qf_bonus)} bonus for the most</p><ol>${gi||'<li class="muted">No greens yet from managers\u2019 golfers</li>'}</ol></div>
 <div class="qfcard"><h3>Up and downs</h3><p class="muted small">${fmt$(S().qf_bonus)} bonus for the most</p><ol>${ud||'<li class="muted">None yet</li>'}</ol></div>
 ${(()=>{const c=aceCard(aces.map(a=>({p:a.p,key:a.p.id+':'+a.ri+':'+a.h,where:`R${a.ri+1} #${a.h+1}`})),S().qf_ace,'Holes in one');ui.aceInit=true;return c;})()}</section>`;}
/* ---------- the World Team Cup: Saturday night, nations of four (the scoring is cupScore in js/core.js) ---------- */
const WC='wc:p1',isW=e=>!!e&&String(e.tour).startsWith('wc:'),CUP_SH=[.35,.2,.13,.1,.07,.06,.05,.04];
const CUPR=[['One on one','1 against 1','Each golfer plays one golfer from another country. Whoever takes fewer shots on a hole wins that hole. Win more holes and you win the match.','A win is worth 1 point, a tie \u00bd.'],['Alternate shot','2 against 2','Two teammates share one ball and take turns hitting it, against two golfers from another country. The pair that wins more holes wins the match.','A win is worth 2 points, a tie 1.'],['Birdie race','All countries at once','Birdies count 1, eagles 3 and holes in one 5. Bogeys don\u2019t hurt. All four golfers\u2019 totals are added up.','Points for the top eight: 5, 4, 3, 2, 1, 1, 1, 1.'],['Lowest score','All countries at once','Every shot counts and the lowest total wins. Each country adds up its best three scores.','Points for the top eight: 8, 6, 5, 4, 3, 2, 1, 1.']];
const cFlag=c=>c==='INT'?'<span class="cint" role="img" aria-label="International">\u{1F30D}</span>':flagHTML(c);
const pt=v=>{const w=Math.floor(v+1e-9),f=v-w;return Math.abs(f-.5)<.01?(w||'')+'\u00bd':f<.01?String(w):v.toFixed(1);};
const lastN=n=>{const p=String(n).trim().split(/\s+/);return p[p.length-1];};
function cupLive(b,e){const P=new Map(b.players.map(p=>[p.id,p])),S=cupScore(b.cup,id=>(P.get(id)||{}).scores,e.ci),v=b.vis||[0,0,0,0],fin=e.status==='final',cur=fin?3:Math.max(0,v.reduce((a,x,i)=>x>0?i:a,0));
  if(fin&&b.teams){const o=b.teams.map(t=>S.T.findIndex(x=>x.t.k===t.k));if(o.every(i=>i>=0))S.order=o;}return{S,P,cur,fin,v};}
// one board, one list at a time: My golfers, Nations, Rounds, The Cup (the three-event table)
const cupTabOf=b=>{const m=b.players.some(p=>p.mine);return ui.cupTab&&(ui.cupTab!=='m'||m)?ui.cupTab:m?'m':'n';};
const CUPN=CUPR.map(x=>x[0]);
const nH=n=>`${n} hole${n===1?'':'s'}`,ptW=v=>`${pt(v)} point${v===1?'':'s'}`,parW=v=>v===0?'Even':`${Math.abs(v)} ${v<0?'under':'over'}`;
function cupHTML(b,e){if(isB2(b))return cbHTML(b,e);if(!b||!b.cup)return '<section class="sec"><p class="muted">Setting the teams…</p></section>';const {S,P,cur,fin,v}=cupLive(b,e),hasMe=t=>t.ids.some(i=>(P.get(i)||{}).mine),started=v[0]>0||fin,rank=new Map(S.order.map(i=>[i,cupPlace(S,fin)(i)])),X={b,e,S,P,cur,fin,v,hasMe,started,rank,pars:courseOf(e).holes.map(h=>h.par)};
  ui.posMap=new Map(b.players.map(p=>{const i=S.T.findIndex(x=>x.t.k===p.team);return [p.id,i<0?'':`${S.T[i].t.n}: ${ordS(rank.get(i))}`];}));
  const t=cupTabOf(b),tab=(k,n)=>`<button data-act="cupTab" data-v="${k}" aria-pressed="${t===k}">${n}</button>`,L=cupLeg(e.season),ev=e.test?'':`Event ${L.leg} of ${CUP_LEN}`,aces=tourAces(b);
  const body=t==='m'?cupMineHTML(X):t==='n'?cupNatHTML(X):t==='r'?cupRoundHTML(X):cupOverHTML(e.season,started&&!fin?{on:!fin,teams:S.order.map((i,n)=>({k:S.T[i].t.k,n:S.T[i].t.n,c:S.T[i].t.c,ids:S.T[i].t.ids,pos:n+1,tot:S.T[i].tot}))}:null,{bare:true,P});
  return `<section class="board cboard cupb"><div class="row"><h2>${fin?'Final result':started?CUPR[cur][0]:'The teams'}</h2><span class="chip">${fin||!started?ev:`Live \u00b7 round ${cur+1} of 4`}</span></div>${cupSay(X)}
<div class="cbtabs" role="group" aria-label="Choose a leaderboard">${b.players.some(p=>p.mine)?tab('m','My golfers'):''}${tab('n','Countries')}${tab('r','Rounds')}${e.test?'':tab('c','Overall')}</div>${body}</section>${aces.length?aceWatchHTML(aces,S0ace(),''):''}`;}
// the whole story in a line: who's in front, and how close your best country is
function cupSay(X){const {S,fin,started,rank,hasMe}=X,o=S.order,A=S.T[o[0]];if(!started)return '<p class="cupsay">Four golfers a country, four rounds. The country with the most points wins.</p>';
  const lv=fin?[]:o.filter(i=>S.T[i].tot===A.tot),m=o.find(i=>hasMe(S.T[i].t)),M=m!=null&&S.T[m],gap=M?A.tot-M.tot:0;
  return `<p class="cupsay"><span>${lv.length>3?`<b>${lv.length} countries</b> are tied for the lead on ${ptW(A.tot)}.`:lv.length>1?`<b>${lv.map(i=>esc(S.T[i].t.n)).join(', ').replace(/, ([^,]*)$/,' and $1')}</b> are tied for the lead on ${ptW(A.tot)}.`:`${cFlag(A.t.c)} <b>${esc(A.t.n)}</b> ${fin?'won with':'is winning with'} ${ptW(A.tot)}.`}</span>${M&&m!==o[0]&&!lv.includes(m)?`<span>Your best: <b>${esc(M.t.n)}</b>, ${ordS(rank.get(m))}${gap?`, ${ptW(gap)} behind`:''}.</span>`:''}</p>`;}
// how a golfer did (or is doing) in round r, in plain words; s = the short form
function cupDid(X,id,r,s){const sc=((X.P.get(id)||{}).scores||[])[r]||[],N=i=>esc((X.P.get(i)||{}).name||'?');if(r<2){const g=cupVs(id,r,X.b);if(!g)return '';const m=g.m,mt=g.us.find(i=>i!==id);
    return s?(m.thru?g.txt:''):`${m.thru?`<b class="${m.up>0?'up':m.up<0?'dn':''}">${g.txt}</b><br>`:''}${mt?`With ${N(mt)}<br>`:''}Against ${g.them.map(N).join(' and ')}`;}
  if(!sc.length)return '';const th=sc.length<18?` after ${nH(sc.length)}`:'';if(r===2){const w=cupBirds(sc,X.pars);return s?w:`<b>${w}</b>${th}`;}
  const p=parW(sum(sc.map((q,h)=>q-X.pars[h])));return s?p:`<b>${p==='Even'?'Even par':p+' par'}</b>${th}`;}
// the four golfers of a country: who they are and how each is doing in round r
function cupFour(X,ids,r){const {P,started}=X,best=r===3&&ids.map(q=>[q,((P.get(q)||{}).scores||[])[3]||[]]).filter(z=>z[1].length).map(([q,c])=>[q,sum(c.map((z,h)=>z-X.pars[h]))]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(z=>z[0]);
  return `<div class="cupfour">${ids.map(q=>{const p=P.get(q)||{},w=started?cupDid(X,q,r):'';return `<div class="${p.mine?'me':''}"><span><strong>${esc(p.name||'?')}</strong>${p.mine?'<em>Yours</em>':p.managed?`<small>${esc(p.stable||'')}</small>`:''}${w?`<small>${w}${best&&best.length===3?(best.includes(q)?' \u00b7 counts':' \u00b7 not in the best three'):''}</small>`:''}</span>${started?cbWatch(p):''}</div>`;}).join('')}</div>`;}
// under a country's name: your golfers in it (or another manager's) and a button to watch one without opening the team
const cupSee=(t,P,on)=>{const L=t.ids.map(i=>P.get(i)).filter(p=>p&&p.managed),my=L.filter(p=>p.mine),l=my.length?my:L;if(!l.length)return '';const w=l.find(p=>p.id===ui.watch)||l[0];return `<small class="tyou"><span>${my.length?'Yours: ':''}${l.map(p=>esc(lastN(p.name))).join(', ')}</span>${on?cbWatch(w):''}</small>`;};
const cupName=(t,op)=>`<button class="tname" data-act="cupT" data-v="${t.k}" aria-expanded="${op}">${cFlag(t.c)}<span>${esc(t.n)}</span></button>`;
// your golfers, by country: where it stands and how each of them is doing now. Tapping the country shows all four
function cupMineHTML(X){const {b,S,P,cur,fin,started,rank,hasMe}=X;
  return `<div class="cupmy">${S.order.filter(i=>hasMe(S.T[i].t)).map(i=>{const x=S.T[i],t=x.t,T=b.teams&&b.teams.find(q=>q.k===t.k),op=ui.cupT===t.k,mates=t.ids.filter(q=>!(P.get(q)||{}).mine);
    return `<article><header>${cupName(t,op)}${started?`<span><b>${ordS(rank.get(i))}</b> ${ptW(x.tot)}</span>`:''}</header>${T&&T.each?`<p class="cupwon">Won ${fmt$(T.each)} each</p>`:''}${t.ids.filter(q=>(P.get(q)||{}).mine).map(q=>{const past=[0,1,2,3].filter(r=>fin||r<cur).map(r=>{const w=cupDid(X,q,r,1);return w?`<span>${CUPN[r]}: <b>${w}</b></span>`:'';}).join(''),now=fin?'':cupDid(X,q,cur);
      return `<div class="g"><div><strong>${esc(P.get(q).name)}</strong>${now?`<p>${now}</p>`:''}${past?`<div class="past">${past}</div>`:''}</div>${started?cbWatch(P.get(q)):''}</div>`;}).join('')}${op&&mates.length?`<div class="mates"><p>Teammates</p>${cupFour(X,mates,cur)}</div>`:''}</article>`;}).join('')}</div>`;}
const cupMore=(n,X,all='cupAll',on=ui.cupAll)=>`<button class="btn sm" data-act="${all}">${on?'Show fewer':`Show all ${n}`}</button>`,cupTap='<p class="small cupwhat">Tap a country to see who\u2019s on its team.</p>',cupGap=(gap,n)=>gap?`<tr class="gap"><td colspan="${n}">\u00b7\u00b7\u00b7</td></tr>`:'';
// every country once: place, points this round, total. Tapping one opens its four
function cupNatHTML(X){const {b,S,P,cur,fin,started,rank,hasMe,v}=X,full=ui.cupAll||!started;
  const row=({x:i,gap})=>{const x=S.T[i],t=x.t,op=ui.cupT===t.k,T=b.teams&&b.teams.find(q=>q.k===t.k),my=t.ids.filter(q=>(P.get(q)||{}).mine);
    return `${cupGap(gap,4)}<tr class="${my.length?'me':''}"><td class="num">${started?rank.get(i):''}</td><td class="nm">${cupName(t,op)}${cupSee(t,P,started)}</td><td class="num rp">${fin?(T&&T.each?fmt$(T.each):'\u2013'):started&&x.p[cur]?'+'+pt(x.p[cur]):started?'0':''}</td><td class="num tot">${started?pt(x.tot):''}</td></tr>${op?`<tr class="tdet"><td colspan="4">${started?`<p class="cuplab">Points from each round</p><div class="cupby">${CUPN.map((n,r)=>`<span><small>${n}</small><b>${v[r]>0||fin?pt(x.p[r]):'\u2013'}</b></span>`).join('')}</div>`:''}<p class="cuplab">The team</p>${cupFour(X,t.ids,cur)}</td></tr>`:''}`;};
  return `<p class="small cupwhat">${started&&!fin?`\u201cGained\u201d is points won so far in this round. `:''}Tap a country to see who\u2019s on its team.</p><table class="cupnat"><colgroup><col style="width:2em"><col><col style="width:${fin?'5em':'4.2em'}"><col style="width:3.9em"></colgroup><thead><tr><th class="num">#</th><th>Country</th><th class="num">${fin?'Prize each':started?'Gained':''}</th><th class="num">${started?'Points':''}</th></tr></thead><tbody>${cbPick(S.order,full,i=>hasMe(S.T[i].t)).map(row).join('')}</tbody></table>${started?cupMore(S.order.length,X):''}`;}
// one round at a time: how it works, then the matches (yours open, the rest a line each until tapped) or the round's own table
function cupRoundHTML(X){const {b,S,P,cur,fin,v,hasMe}=X,sel=ui.cupR==null?cur:ui.cupR,rd=CUPR[sel],soon=t=>`<p class="cupsoon">${t}</p>`;
  const nm=id=>{const p=P.get(id)||{name:'?'},n=esc(p.name);return p.mine?`<u>${n}</u>`:n;},res=g=>!g.thru?'v':!g.up?'Tied':g.over?`Won by ${Math.abs(g.up)}`:`${Math.abs(g.up)} ahead`;
  // watch a match from here: your own golfer in it if there is one, otherwise another manager's (the server keeps their matches' shots)
  const see=(g,r)=>{if(fin||r!==cur||!X.started)return '';const l=g.x.concat(g.y),id=l.find(i=>(P.get(i)||{}).mine)||l.find(i=>(P.get(i)||{}).managed);return id?`<button class="btn xs" data-act="watch" data-v="${l.includes(ui.watch)?ui.watch:id}">${l.includes(ui.watch)?'Watching':'Watch'}</button>`:'';};
  const ties=(M,r)=>M.slice().sort((x,y)=>(hasMe(S.T[y.a].t)||hasMe(S.T[y.b].t))-(hasMe(S.T[x.a].t)||hasMe(S.T[x.b].t))).map(m=>{const A=S.T[m.a].t,B=S.T[m.b].t,my=hasMe(A)||hasMe(B),k=r+A.k,op=(ui.cupM||{})[k]??my,L=m.games.find(g=>!g.over&&g.thru);
    return `<div class="cuptie${my?' mine':''}"><button class="th" data-act="cupM" data-v="${k}" data-o="${op?1:''}" aria-expanded="${op}"><span class="${m.pa>m.pb?'w':''}">${cFlag(A.c)}<em>${esc(A.n)}</em></span><b>${v[r]>0||fin?`${pt(m.pa)} \u2013 ${pt(m.pb)}`:'v'}</b><span class="${m.pb>m.pa?'w':''}"><em>${esc(B.n)}</em>${cFlag(B.c)}</span></button>${op?`${L?`<p class="thru">${nH(L.thru)} of 18 played</p>`:''}${m.games.map(g=>`<div class="tg"><span class="${g.up>0?'w':''}">${g.x.map(nm).join('<br>')}</span><i class="${g.up>0?'l':g.up<0?'r':''}">${res(g)}${see(g,r)}</i><span class="${g.up<0?'w':''}">${g.y.map(nm).join('<br>')}</span></div>`).join('')}`:''}</div>`;}).join('');
  const tie=(M,r)=>`<p class="small cupwhat">Tap a match to see who\u2019s playing. The golfer in bold is winning${X.b.players.some(p=>p.mine)?', and yours are underlined':''}.</p>${ties(M,r)}`;
  const lead=(key,lab,f,lo)=>{const r=lo?3:2,L=S.T.filter(x=>x[key]!=null).sort((a,c)=>lo?a[key]-c[key]:c[key]-a[key]);return `${cupTap}<table class="cupnat"><colgroup><col style="width:2em"><col><col style="width:5em"><col style="width:3.9em"></colgroup><thead><tr><th class="num">#</th><th>Country</th><th class="num">${lab}</th><th class="num">Points</th></tr></thead><tbody>${cbPick(L,ui.cupAll,x=>hasMe(x.t)).map(({x,gap})=>{const op=ui.cupT===x.t.k;return `${cupGap(gap,4)}<tr class="${hasMe(x.t)?'me':''}"><td class="num">${1+L.findIndex(q=>q[key]===x[key])}</td><td class="nm">${cupName(x.t,op)}${cupSee(x.t,P,true)}</td><td class="num">${f(x[key])}</td><td class="num tot">${pt(x.p[r])}</td></tr>${op?`<tr class="tdet"><td colspan="4">${cupFour(X,x.t.ids,r)}</td></tr>`:''}`;}).join('')}</tbody></table>${cupMore(L.length,X)}`;};
  return `<div class="cuprs" role="group" aria-label="Choose a round">${CUPN.map((n,i)=>`<button data-act="cupR" data-v="${i}" aria-pressed="${i===sel}"><b>${i+1}</b><small>${n}</small></button>`).join('')}</div><div class="cuprule"><b>${rd[0]}</b> <span>${rd[1]}</span><p>${rd[2]}</p><p><strong>${rd[3]}</strong></p></div>${sel===0?tie(S.m1,0):sel===1?(b.cup.r2?tie(S.m2,1):soon('The matches are set when round 1 ends. Countries with similar points meet.')):v[sel]>0||fin?(sel===2?lead('b','Total',String):lead('s','Score',parW,true)):soon('Starts when the round before it finishes.')}`;}
/* ---------- the Cup's bracket (cup.v 2): who plays whom and who goes through is worked out by cupRun in js/core.js ---------- */
const CB=[{n:'Round of 32',s:'32',g:'One on one',one:'the round of 32',d:'Four matches, golfer against golfer. The country that wins more of them goes through.',lv:'2\u20132? The country further ahead on holes goes through.'},
  {n:'Round of 16',s:'16',g:'Alternate shot',one:'the round of 16',d:'Two matches, pair against pair. Partners share one ball and take turns hitting it.',lv:'1\u20131? The country further ahead on holes goes through.'},
  {n:'Quarterfinals',s:'8',g:'Scramble',one:'the quarterfinals',d:'Two matches, pair against pair. Both partners hit every shot and carry on from the better one.',lv:'1\u20131? The country further ahead on holes goes through.'},
  {n:'Semifinals',s:'4',g:'Birdie race',one:'the semifinals',d:'Birdies count 1, eagles 3 and holes in one 5. All four golfers add up, and the higher total goes through.',lv:'Level? The lower score goes through.'},
  {n:'Final',s:'Final',g:'Lowest score',one:'the final',d:'All four golfers\u2019 scores add up. The lower total wins.',lv:'Level? The top-rated golfer from each country plays off, sudden death on the 18th.'}];
const CB_POS=[17,9,5,3,2,1],CB_SH=[0,0,.055,.115,.2,.35],CB_BY={holes:'on holes ahead',shots:'on total score',birdies:'on birdies',card:'on the best single score',seed:'as the higher seed',po:'in a playoff'};
function cbX(b,e){const R=cbRun(b),v=b.vis||[],fin=e.status==='final',N=R.rounds.length,cur=fin?N-1:Math.min(N-1,(k=>k<0?N-1:k)(Array.from({length:N},(_,r)=>v[r]||0).findIndex(x=>x<18))),P=new Map(b.players.map(p=>[p.id,p]));
  return{b,e,R,v,fin,cur,P,T:b.cup.T,on:fin||(v[0]||0)>0||Date.parse(e.starts_at)<=srvNow(),me:t=>t.ids.some(i=>(P.get(i)||{}).mine),tieOf:(i,r)=>(R.rounds[r]||[]).find(t=>t&&(t.a===i||t.b===i))};}
const cbSc=(t,x)=>t.r===4?parW(x):t.r===3?String(x):pt(x),cbPt2=(t,i)=>[t.a===i?t.pa:t.pb,t.a===i?t.pb:t.pa],cbShow=(t,i)=>{const [x,y]=cbPt2(t,i);return t.r===4?`${parW(x)} to ${parW(y)}`:`${cbSc(t,x)}\u2013${cbSc(t,y)}`;};
// how a meeting stands, seen from team i
function cbSays(X,t,i){const o=t.a===i?t.b:t.a,O=esc(X.T[o].n);if(!t.thru)return `Plays ${O}`;if(t.win!=null)return `${t.win===i?'Beat':'Lost to'} ${O} ${cbShow(t,i)}${t.by?' '+CB_BY[t.by]:''}`;const d=t.lead*(t.a===i?1:-1);return `<b class="${d>0?'up':d<0?'dn':''}">${d>0?'Ahead':d<0?'Behind':'Tied'} ${cbShow(t,i)}</b> against ${O}`;}
function cbHTML(b,e){const X=cbX(b,e),{R,T,fin,cur,me}=X,any=b.players.some(p=>p.mine),t=ui.cupTab&&['m','g','b','c'].includes(ui.cupTab)&&(ui.cupTab!=='m'||any)?ui.cupTab:any?'m':'g',tab=(k,n)=>`<button data-act="cupTab" data-v="${k}" aria-pressed="${t===k}">${n}</button>`,aces=tourAces(b),C=CB[cur];
  ui.posMap=new Map(b.players.map(p=>{const i=T.findIndex(x=>x.k===p.team);return[p.id,i<0?'':`${T[i].n}: ${R.champ===i?'champions':R.out[i]!=null?'out':C.n.toLowerCase()}`];}));
  const live=T.map((_,i)=>i).filter(i=>R.out[i]==null),mineIn_=live.filter(i=>me(T[i])),mineAll=T.filter(me).length,F=R.rounds[4]&&R.rounds[4][0];
  const say=R.champ!=null?`${cFlag(T[R.champ].c)} <b>${esc(T[R.champ].n)}</b> won the final${F.po?' in a playoff':`, ${cbShow(F,R.champ)}`} against ${esc(T[F.a===R.champ?F.b:F.a].n)}.`:`<b>${live.length} teams</b> left. The winner of each match-up goes through.${mineAll?`</span><span>${mineIn_.length?`Your golfers are still in with <b>${mineIn_.map(i=>esc(T[i].n)).join(', ').replace(/, ([^,]*)$/,' and $1')}</b>.`:'Your golfers are all out.'}`:''}`;
  return `<section class="board cboard cupb"><div class="row"><h2>${fin?'Final result':C.n}</h2><span class="chip">${fin?'':X.on?((X.v[cur]||0)>0?(F&&F.po?'Playoff':`Live \u00b7 hole ${Math.min(18,X.v[cur]+1)}`):'About to start'):'The draw'}</span></div><p class="cupsay"><span>${say}</span></p>
<div class="cbtabs" role="group" aria-label="Choose a view">${any?tab('m','My golfers'):''}${tab('g','Matches')}${tab('b','Bracket')}${e.test?'':tab('c','Overall')}</div>${t==='m'?cbMineHTML(X):t==='g'?cbTiesHTML(X):t==='b'?cbTreeHTML(X):cupOverHTML(e.season,fin||!X.on?null:{on:true,teams:T.map((t,i)=>({k:t.k,n:t.n,c:t.c,ids:t.ids,pos:99,tot:CB_PTS[R.out[i]??cur]}))},{bare:true,P:X.P})}</section>${aces.length?aceWatchHTML(aces,S0ace(),''):''}`;}
// Watch buttons: a manager's golfer in the match, or anyone from the quarterfinals on (everybody's shots are kept from there)
const cbSee=(X,ids,r)=>{if(X.fin||r!==X.cur||!X.on)return '';const p=i=>X.P.get(i)||{},id=ids.find(i=>p(i).mine)||ids.find(i=>p(i).managed)||(r>1?ids[0]:null);return id?`<button class="btn xs" data-act="watch" data-v="${ids.includes(ui.watch)?ui.watch:id}">${ids.includes(ui.watch)?'Watching':'Watch'}</button>`:'';};
// the golfers' own matches inside a meeting
function cbGames(X,t){const {T,P,b,e}=X,A=T[t.a].ids,B=T[t.b].ids,nm=i=>{const p=P.get(i)||{name:'?'};return p.mine?`<u>${esc(p.name)}</u>`:esc(p.name);},pars=courseOf(e).holes.map(h=>h.par);
  const L=cbPairs(A,t.r).map((x,i)=>{const y=cbPairs(B,t.r)[i];if(t.r<3){const g=t.games[i];return{x,y,w:g.up,txt:!g.thru?'v':!g.up?'Tied':g.over?`Won by ${Math.abs(g.up)}`:`${Math.abs(g.up)} ahead`};}
    const c=q=>((P.get(q)||{}).scores||[])[t.r]||[],f=q=>t.r===3?sum(c(q).map((s,h)=>cbBird(s,pars[h]))):sum(c(q).map((s,h)=>s-pars[h])),u=f(x[0]),v=f(y[0]);return{x,y,w:t.r===3?u-v:v-u,txt:c(x[0]).length?(t.r===3?`${u} \u2013 ${v}`:`${fmtPar(u)} v ${fmtPar(v)}`):'v'};});
  return L.map(g=>`<div class="tg"><span class="${g.w>0?'w':''}">${g.x.map(nm).join('<br>')}</span><i class="${g.w>0?'l':g.w<0?'r':''}">${g.txt}${cbSee(X,g.x.concat(g.y),t.r)}</i><span class="${g.w<0?'w':''}">${g.y.map(nm).join('<br>')}</span></div>`).join('');}
function cbTie1(X,t,open){const {T,me}=X,A=T[t.a],B=T[t.b],my=me(A)||me(B),k=t.r+A.k,op=(ui.cupM||{})[k]??open,w=t.win,lead=w!=null?(w===t.a?1:-1):t.lead,st=w!=null?`${esc(T[w].n)} ${t.r===4?'wins':'goes through'}${t.by?' '+CB_BY[t.by]:''}`:t.po?'Level: it goes to a playoff':t.thru?`After ${nH(t.thru)}`:'';
  return `<div class="cuptie${my?' mine':''}" id="tie${A.k}"><button class="th" data-act="cupM" data-v="${k}" data-o="${op?1:''}" aria-expanded="${op}"><span class="${lead>0?'w':''}${w===t.b?' lost':''}">${cFlag(A.c)}<em>${esc(A.n)}</em></span><b>${t.thru?(t.r===4?`<small>${cbSc(t,t.pa)}<br>${cbSc(t,t.pb)}</small>`:`${cbSc(t,t.pa)} \u2013 ${cbSc(t,t.pb)}`):'v'}</b><span class="${lead<0?'w':''}${w===t.a?' lost':''}"><em>${esc(B.n)}</em>${cFlag(B.c)}</span></button>${st?`<p class="thru">${st}</p>`:''}${op?cbGames(X,t):''}</div>`;}
// one round at a time: the game, then the match-ups, yours first and open
function cbTiesHTML(X){const {R,cur,me,T}=X,sel=ui.cupR==null||!CB[ui.cupR]?cur:ui.cupR,C=CB[sel],L=(R.rounds[sel]||[]).filter(Boolean),mx=t=>me(T[t.a])||me(T[t.b]);
  return `<div class="cuprs five" role="group" aria-label="Choose a round">${CB.map((c,i)=>`<button data-act="cupR" data-v="${i}" aria-pressed="${i===sel}"><b>${c.s}</b><small>${c.g}</small></button>`).join('')}</div><div class="cuprule"><b>${C.g}</b><p>${C.d}</p><p><small>${C.lv}</small></p></div>${L.length?`<p class="small cupwhat">Tap a match-up to see who\u2019s playing.</p>${L.slice().sort((a,b)=>mx(b)-mx(a)).map(t=>cbTie1(X,t,mx(t)||L.length<=4)).join('')}`:`<p class="cupsoon">The match-ups go up when ${CB[sel-1].one} ${sel===1||sel===2?'is':'are'} over.</p>`}`;}
// your golfers, by country, the ones still in first
function cbMineHTML(X){const {T,R,cur,fin,P,me,on}=X,L=T.map((t,i)=>({t,i,o:R.out[i]})).filter(x=>me(x.t)).sort((a,b)=>(b.o??9)-(a.o??9));
  return `<div class="cupmy">${L.map(({t,i,o})=>{const r=o??(R.champ===i?4:cur),tie=X.tieOf(i,r),win=R.champ===i,pr=fin&&!X.e.test?Math.round(X.e.purse*CB_SH[win?5:o]/4):0,my=t.ids.filter(q=>(P.get(q)||{}).mine),op=ui.cupT===t.k,past=Array.from({length:r},(_,q)=>X.tieOf(i,q)).filter(Boolean);
    return `<article class="${o!=null?'out':''}"><header>${cupName(t,op)}<span>${win?'<b class="up">Champions</b>':o!=null?`Out in ${CB[o].one}`:`<b>${CB[cur].n}</b>`}</span></header><div class="tieline">${tie?cbSays(X,tie,i):''}</div>${pr?`<p class="cupwon">Won ${fmt$(pr)} each</p>`:''}
${my.map(q=>{const now=o==null&&!fin?cbDid(X,q,r):'';return `<div class="g"><div><strong>${esc(P.get(q).name)}</strong>${now?`<p>${now}</p>`:''}</div>${fin||o==null&&on?cbWatch(P.get(q)):''}</div>`;}).join('')}${op?`<div class="mates"><p>The team</p>${t.ids.map(q=>`<div class="mt"><strong>${esc((P.get(q)||{}).name||'?')}</strong>${(P.get(q)||{}).stable?`<small>${esc(P.get(q).stable)}</small>`:''}</div>`).join('')}${past.length?`<p>So far</p>${past.map(z=>`<div class="mt">${CB[z.r].n}: ${cbSays(X,z,i).toLowerCase().startsWith('beat')?cbSays(X,z,i).replace('Beat','beat'):cbSays(X,z,i)}</div>`).join('')}`:''}</div>`:''}</article>`;}).join('')}</div>`;}
// what one golfer is doing in his match right now
function cbDid(X,id,r){const g=cupVs(id,r,X.b);if(!g)return '';const N=i=>esc((X.P.get(i)||{}).name||'?'),mt=g.us.find(i=>i!==id),ag=`Against ${g.them.map(N).join(' and ')}`;
  if(r<3)return `${g.m.thru?`<b class="${g.m.up>0?'up':g.m.up<0?'dn':''}">${g.txt}</b><br>`:''}${mt?`With ${N(mt)}<br>`:''}${ag}`;
  const pars=courseOf(X.e).holes.map(h=>h.par),c=g.u;return c.length?`<b>${r===3?cupBirds(c,pars):(k=>k?parW(k)+' par':'Even par')(sum(c.map((s,h)=>s-pars[h])))}</b> after ${nH(c.length)}`:ag;}
// the whole bracket, a column a round; scrolls sideways on a phone and stays where it was put
function cbTreeHTML(X){const {R,T,me,cur}=X,from=innerWidth<700&&!ui.brAll?Math.max(0,cur-1):0;queueMicrotask(()=>{const q=document.getElementById('cupTree');if(!q)return;const k=X.e.id+'|'+cur;if(ui.brK!==k){ui.brK=k;ui.brX=0;}q.scrollLeft=ui.brX||0;});
  const side=(t,i,x)=>{const lost=t.win!=null&&t.win!==i,w=t.win===i||t.win==null&&(t.a===i?t.lead>0:t.lead<0);return `<span class="${lost?'lost':w?'w':''}${me(T[i])?' my':''}">${cFlag(T[i].c)}<em>${esc(T[i].n)}</em><b>${t.thru?(t.r===4?fmtPar(x):cbSc(t,x)):''}</b></span>`;};
  return `<p class="small cupwhat">Tap a match-up for the details. ${innerWidth<700?'Swipe sideways for the later rounds.':''}</p>${innerWidth<700&&cur>1?`<button class="btn sm" data-act="cbAll">${ui.brAll?'Hide the early rounds':'Show the early rounds'}</button>`:''}<div class="cuptree" id="cupTree">${R.rounds.map((M,r)=>r<from?'':`<div class="col${r===cur?' now':''}"><h3>${CB[r].n}<small>${CB[r].g}</small></h3><div class="ts">${M.map(t=>t?`<button data-act="cbGo" data-v="${r}|${T[t.a].k}">${side(t,t.a,t.pa)}${side(t,t.b,t.pb)}</button>`:'<div class="tbd"><span>To be decided</span><span></span></div>').join('')}</div></div>`).join('')}</div>`;}
document.addEventListener('scroll',ev=>{if(ev.target&&ev.target.id==='cupTree')ui.brX=ev.target.scrollLeft;},true);
// under the match scoreboard: the countries' score
const cbTeamLine=g=>{const t=g.tie,[x,y]=g.first?[t.pa,t.pb]:[t.pb,t.pa],d=x-y;return `<div class="ms-team"><small>Country score</small><p>${cFlag(g.own.c)} <b class="${d>0?'w':''}">${esc(g.own.n)} ${pt(x)}</b> <i>\u2013</i> <b class="${d<0?'w':''}">${pt(y)} ${esc(g.foe.n)}</b> ${cFlag(g.foe.c)}</p></div>`;};
// semifinals and final: country against country, then his own holes against the man he's out with
function cbNowHTML(b,e,r){const g=cupVs(ui.watch,r);if(!g)return '';const t=g.tie,[x,y]=g.first?[t.pa,t.pb]:[t.pb,t.pa],lo=r===4,d=(g.first?1:-1)*t.lead,n=Math.abs(x-y),W=d>0?g.own:g.foe,done=t.win!=null,iw=t.win===(g.first?t.a:t.b),pars=courseOf(e).holes.map(h=>h.par),p=b.players.find(q=>q.id===ui.watch)||{},q=b.players.find(z=>z.id===g.them[0])||{},D_=g.u.map((v,i)=>v-pars[i]),one=c=>!c.length?'\u2013':lo?parW(sum(c.map((v,i)=>v-pars[i]))):String(sum(c.map((v,i)=>cbBird(v,pars[i]))));
  const head=!t.thru?`${esc(g.own.n)} v ${esc(g.foe.n)}`:done?`${esc((iw?g.own:g.foe).n)} ${t.by==='po'?'wins the playoff!':lo?'wins!':'goes through'}`:t.po?'Level: it\u2019s a playoff!':!d?'It\u2019s tied':`${esc(W.n)} is winning by ${lo?`${n} shot${n===1?'':'s'}`:n}`;
  const row=(T_,v,w)=>`<div class="ms-r${w?' win':''}"><span class="ms-f">${cFlag(T_.c)}</span><span class="ms-n"><b>${esc(T_.n)}</b></span><strong class="wd">${t.thru?cbSc(t,v):'\u2013'}</strong></div>`,cl=k=>k===undefined?'':k<0?'u':lo&&k>0?'t':'e';
  return `<section class="ms ${done?(iw?'up':'dn'):d>0?'up':d<0?'dn':''}"><p class="ms-h">${head}</p><p class="ms-s">${t.po?(q=>q.length?`Sudden death on the 18th: ${q.map(i=>esc(nameIn(i))).join(' v ')}.`:'The top-rated golfer from each side, sudden death on the 18th.')((b.po||{}).ids||[]):`${CB[r].g}: ${lo?'all four scores added up, lowest wins':'birdies 1, eagles 3, holes in one 5, all four added up'}.${t.thru?` ${nH(t.thru)} played.`:''}`}</p>${row(g.own,x,d>0)}${row(g.foe,y,d<0)}
<div class="ms-his"><b>${esc(p.name||'')}</b> ${one(g.u)} <span class="muted2">against ${esc(q.name||'')} ${one(g.t)}</span></div><div class="ms-d" role="img" aria-label="His holes this round">${Array.from({length:18},(_,i)=>`<i class="${cl(D_[i])}">${i+1}</i>`).join('')}</div><p class="ms-k"><span><i class="u"></i>Birdie or better</span><span><i class="e"></i>${lo?'Par':'No birdie'}</span>${lo?'<span><i class="t"></i>Over par</span>':''}</p></section>`;}
// over the 3D view when a round is done: through (and who's next) or out (and who else to watch)
function cbEndHTML(b,e,p,r,fin){const X=cbX(b,e),i=X.T.findIndex(t=>t.ids.includes(p.id)),t=X.tieOf(i,r);if(!t)return '';const N=esc(X.T[i].n);if(t.win==null)return `<small>${CB[r].n}</small><b>${t.po?'Playoff!':'Round over'}</b><p class="wwait">${t.po?'The scores are level. The top-rated golfer from each side goes back to the 18th.':'Adding up the scores\u2026'}</p>`;
  const o=t.a===i?t.b:t.a,won=t.win===i,line=`<p>${r===4&&won?'Beat':won?'Beat':'Lost to'} ${esc(X.T[o].n)} ${cbShow(t,i)}${t.by?' '+CB_BY[t.by]:''}</p>`;
  if(won&&r<4){const nx=X.tieOf(i,r+1),s=Math.ceil((holeAt(e,(r+1)*18)-srvNow())/1000);return `<small>${CB[r].n}</small><b>${N} goes through!</b>${line}<p>${CB[r+1].n}: ${nx?`v ${esc(X.T[nx.a===i?nx.b:nx.a].n)}, `:''}${CB[r+1].g.toLowerCase()}</p>${e.status!=='final'&&!fin?`<p class="wwait">${s>0?`On the 1st tee in ${s}`:'On the 1st tee'}</p>`:''}`;}
  const nxt=!fin&&b.players.find(q=>q.mine&&q.id!==p.id&&X.R.out[X.T.findIndex(z=>z.ids.includes(q.id))]==null)||null;
  return `<small>${CB[r].n}</small><b>${won?`${N} wins!`:`${N} is out`}</b>${line}<div>${!won&&nxt?`<button class="btn sm primary" data-act="watch" data-v="${nxt.id}">Watch ${esc(nxt.name)}</button>`:''}<button class="btn sm${!won&&nxt?'':' primary'}" data-act="wDone">See the bracket</button></div>`;}
function cbChampHTML(b,e){const t=b.teams[0],u=b.teams[1],four=b.players.filter(p=>p.team===t.k),R=cbRun(b),F=R.rounds[4][0];
  return `${cupKingHTML(e)}<section class="tchamp cupwin"><p class="eyebrow">World Team Cup \u00b7 event ${cupLeg(e.season).leg} winners</p><h2>${cFlag(t.c)} ${esc(t.n)}</h2><p>${four.map(p=>`${p.mine?'<b>':''}${esc(p.name)}${p.mine?'</b>':''}`).join(', ')}. They beat ${esc(u.n)} in the final${F.po?' in a playoff':`, ${cbShow(F,R.champ)}`}${e.test?'. This was a test, so no prizes':`, and split ${fmt$(t.pay)}: ${fmt$(t.each)} each`}.</p></section>`;}
function cbPreHTML(e){if(!ui.cp||Date.now()-ui.cp.at>120e3)setTimeout(()=>loadCupPick(e),0);const C=ui.cp,me=D.user.id,own=i=>(C.G.get(i)||{}).manager_id===me,T=C?C.T.slice().sort((a,b)=>b.ids.some(own)-a.ids.some(own)||a.sd-b.sd):[],inn=C?new Set(C.T.flatMap(t=>t.ids)):new Set(),out=C?mine().filter(g=>g.tour==='p1'&&!inn.has(g.id)):[],L=cupLeg(e.season);
  return `<section class="sec"><h2>How it works</h2><p>32 teams of four, one bracket. <b>Win and your country goes through. Lose and it\u2019s out.</b> Every round is a different game.</p><ol class="cuphow">${CB.map(c=>`<li><b>${c.n}: ${c.g.toLowerCase()}</b><br>${c.d}</li>`).join('')}</ol><p class="small">You don\u2019t enter: each country\u2019s best four are called up, for free, and the deepest countries send a second team. The best teams are kept apart in the draw, and the rest is luck.</p></section>
<section class="sec"><h2>Three events, one champion</h2><p>This is event ${L.leg} of ${CUP_LEN}. Points from all three add up, and the country on top after the third is World Team Cup champion. Everyone who played for it shares a <b>${fmt$(S().cup_bonus)}</b> bonus.</p><div class="scroll"><table class="tbl"><thead><tr><th>How far</th><th class="num">Points</th><th class="num">Each golfer wins</th></tr></thead><tbody>${[5,4,3,2,1,0].map(k=>`<tr><td>${k===5?'Win it':k===4?'Lose the final':'Out in '+CB[k].one}</td><td class="num">${CB_PTS[k]}</td><td class="num">${CB_SH[k]?fmt$(Math.round(e.purse*CB_SH[k]/4)):'\u2013'}</td></tr>`).join('')}</tbody></table></div></section>
${L.leg>1?cupOverHTML(e.season,null):''}<section class="sec"><h2>If the teams were picked now</h2>${!C?'<p class="muted">Loading\u2026</p>':`${out.length?`<p class="small">Just missing out from your Premier golfers: ${out.map(g=>`<b>${esc(g.name)}</b>`).join(', ')}.</p>`:''}<div class="cupteams">${T.map(t=>`<div class="cupteam${t.ids.some(own)?' mine':''}"><b>${cFlag(t.c)}${esc(t.n)}</b>${t.ids.map(i=>{const g=C.G.get(i),m=own(i);return `<button class="linkbtn${m?' me':''}" data-act="${m?'golfer':'player'}" data-v="${i}">${esc(g.name)}<small>${Math.round(ovr(g.sk))}${g.manager_id&&!m?` \u00b7 ${esc(g.stable||'')}`:''}</small></button>`;}).join('')}</div>`).join('')}</div>`}</section>`;}
const S0ace=()=>S().ace_bonus;
// after the third event: the champion nation, on the overall table
function cupKingHTML(e){const L=cupLeg(e.season),C=L.leg===CUP_LEN&&!e.test&&cupC(),x=C&&C.L.find(q=>q.season===e.season);return x?`<section class="tchamp nat cupwin"><p class="eyebrow">World Team Cup champions, seasons ${L.from} to ${L.to}</p><h2>${cFlag(x.flag)} ${esc(x.name)}</h2><p>${pt(Number(x.pts))} points over three events${x.runner?`, ahead of ${esc(x.runner)}`:''}. The title goes to everyone who played for them: ${(x.golfers||[]).map(g=>esc(g.n||'?')).join(', ')}.</p></section>`:'';}
function cupChampHTML(b,e){if(!b.teams||!b.teams.length)return '';if(isB2(b))return cbChampHTML(b,e);const t=b.teams[0],P=new Map(b.players.map(p=>[p.id,p])),four=b.players.filter(p=>p.team===t.k);
  return `${cupKingHTML(e)}<section class="tchamp cupwin"><p class="eyebrow">World Team Cup \u00b7 event ${cupLeg(e.season).leg} winners</p><h2>${cFlag(t.c)} ${esc(t.n)}</h2><p>${pt(t.tot)} points: ${four.map(p=>`${p.mine?'<b>':''}${esc(p.name)}${p.mine?'</b>':''}`).join(', ')}. They split ${fmt$(t.pay)}, ${fmt$(t.each)} each.${b.teams[1]?` ${esc(b.teams[1].n)} were second with ${pt(b.teams[1].tot)}.`:''}</p></section>`;}
// before entries close: who'd be picked if it started now
async function loadCupPick(e){if(ui.cpL||(ui.cp&&Date.now()-ui.cp.at<120e3))return;ui.cpL=true;if(!ui.cc)await loadCupC();const {data}=await SB.from('golfers').select('id,name,country,tour,manager_id,stable,sk,eq,conf,fatigue,s_pts,yr').in('tour',['p1','p2','p3']).eq('retired',false).limit(1000);ui.cpL=false;
  const G=data||[];ui.cp={at:Date.now(),G:new Map(G.map(g=>[g.id,g])),T:(nR(e)>4?cupPick2:cupPick)(G,e.ci,c=>COUNTRIES[c]||c,cupPrev(((ui.cc&&ui.cc.E)||[]).filter(x=>x.season>=cupLeg(e.season).from&&x.season<e.season)))};if(ui.view==='board'||ui.view==='events')keepScroll(render);}
function cupPreHTML(e){if(nR(e)>4)return cbPreHTML(e);if(!ui.cp||Date.now()-ui.cp.at>120e3)setTimeout(()=>loadCupPick(e),0);const C=ui.cp,me=D.user.id;
  const T=C?C.T.slice().sort((a,b)=>b.ids.some(i=>C.G.get(i).manager_id===me)-a.ids.some(i=>C.G.get(i).manager_id===me)):[],inn=C?new Set(C.T.flatMap(t=>t.ids)):new Set(),out=C?mine().filter(g=>g.tour==='p1'&&!inn.has(g.id)):[];
  return `<section class="sec"><h2>How it works</h2><p>Every golfer plays in his country\u2019s flag. Four rounds, four games, one points table. The nation with the most points wins the event and its prize money.</p><p><b>The Cup itself takes three events, one each season.</b> This is event ${cupLeg(e.season).leg} of ${CUP_LEN}. Points from all three add up, and the nation on top after the third is World Team Cup champion. Everyone who played for that nation in any of the three gets the title and an equal share of a <b>${fmt$(S().cup_bonus)}</b> winners\u2019 bonus, on top of the prize money for each event.</p><ol class="cuphow">${CUPR.map(([n,s,d,w])=>`<li><b>${n}</b> <span class="muted small">${s}</span><br>${d} ${w}</li>`).join('')}</ol><p class="muted small">You don\u2019t enter: each country\u2019s best four are called up, on rating and season results, Premier Tour golfers first. It\u2019s free. The USA sends two teams, and an American stays with the same one for all three events. Nations with points are always invited back, and countries without four pros share the International team. It\u2019s played in place of Saturday\u2019s Premier Tour event and gives no season points.</p></section>
${cupLeg(e.season).leg>1?cupOverHTML(e.season,null):''}<section class="sec"><h2>If the teams were picked now</h2>${!C?'<p class="muted">Loading…</p>':`${out.length?`<p class="small">Just missing out from your Premier golfers: ${out.map(g=>`<b>${esc(g.name)}</b>`).join(', ')}.</p>`:''}<div class="cupteams">${T.map(t=>`<div class="cupteam${t.ids.some(i=>C.G.get(i).manager_id===me)?' mine':''}"><b>${cFlag(t.c)}${esc(t.n)}</b>${t.ids.map(i=>{const g=C.G.get(i),m=g.manager_id===me;return `<button class="linkbtn${m?' me':''}" data-act="${m?'golfer':'player'}" data-v="${i}">${esc(g.name)}<small>${Math.round(ovr(g.sk))}${g.manager_id&&!m?` · ${esc(g.stable||'')}`:''}</small></button>`;}).join('')}</div>`).join('')}</div>`}</section>
<section class="sec paysec"><h2>Prize money</h2><p class="muted small">Purse ${fmt$(e.purse)}. Each nation\u2019s prize is split between its four.</p><div class="scroll"><table class="tbl"><thead><tr><th>Finish</th><th class="num">Nation</th><th class="num">Each golfer</th></tr></thead><tbody>${CUP_SH.map((x,i)=>`<tr><td>${ordS(i+1)}</td><td class="num">${fmt$(Math.round(e.purse*x))}</td><td class="num">${fmt$(Math.round(e.purse*x/4))}</td></tr>`).join('')}</tbody></table></div></section>`;}
function cupBanner(){const e=D.events.filter(x=>isW(x)&&x.status!=='final').sort((a,b)=>a.starts_at<b.starts_at?-1:1)[0];if(!e)return '';const ph=phase(e);
  const L=cupLeg(e.season),Tb=L.leg>1&&cupC()?cupTable(ui.cc.E.filter(x=>x.season>=L.from&&x.season<e.season)):[];
  return `<section class="sec cupban"><p class="eyebrow">Saturday night \u00b7 Premier Tour \u00b7 Event ${L.leg} of ${CUP_LEN}</p><h2>World Team Cup</h2><p class="small">Country against country, four golfers a side, in a knockout bracket of 32. Every round is a different game, and the winner goes through. ${when(e.starts_at)}. Purse ${fmt$(e.purse)}.${L.leg===CUP_LEN?' <b>This is the last of the three: the champion nation is crowned at the end and shares a ${fmt$(S().cup_bonus)} bonus.</b>':''}${Tb.length?` Leading overall: <b>${esc(Tb[0].n)}</b> with ${pt(Tb[0].tot)}.`:''}</p><div class="row" style="justify-content:flex-start"><button class="btn sm primary" data-act="board" data-v="${e.id}">${ph==='open'?'See the teams':'Watch'}</button><button class="btn sm" data-act="wgo">Overall standings</button></div></section>`;}
// the record books, Premier tab: champion nations
async function loadCupC(){if(ui.ccL||(ui.cc&&Date.now()-ui.cc.at<60e3))return;ui.ccL=true;const [a,b]=await Promise.all([SB.from('cup_champs').select('*').order('season',{ascending:false}),SB.from('cup_legs').select('season,series,leg,event_id,teams').order('season',{ascending:false}).limit(60)]);ui.ccL=false;if(a.error||b.error){if(!ui.cc)ui.cc={at:Date.now(),L:[],E:[]};return;}ui.cc={at:Date.now(),L:a.data||[],E:b.data||[]};if(['records','standings','events'].includes(ui.view))keepScroll(render);else if(ui.view==='board')paintCup();}
const cupC=()=>{if(!ui.cc||Date.now()-ui.cc.at>60e3)setTimeout(loadCupC,0);return ui.cc;};
const paintCup=()=>{const bb=document.getElementById('boardBox'),e=evNow();if(!e||!isW(e))return;if(bb&&ui.board&&ui.board.cup&&e.status!=='final')keepScroll(()=>{bb.innerHTML=boxHTML(ui.board,e);});else keepScroll(render);};
/* ---------- the overall table: a World Team Cup is three events, one a season, and the points add up ---------- */
// live: this event's teams with their points so far, counted in as things stand
function cupOverHTML(season,live,o={}){const L=cupLeg(season),C=cupC();if(!C)return '<section class="sec"><p class="muted">Loading…</p></section>';
  const legs=C.E.filter(x=>x.season>=L.from&&x.season<=(o.all?L.to:season)&&!(live&&x.season===season)).map(x=>({season:x.season,teams:x.teams}));if(live)legs.push({season,teams:live.teams});
  const Tb=cupTable(legs),SS=Array.from({length:CUP_LEN},(_,i)=>L.from+i),shown=SS.filter(x=>legs.some(l=>l.season===x)),cols=shown.length>1?shown:[],me=new Set(mine().map(g=>g.id)),has=t=>t.ids.some(i=>me.has(i)),done=legs.filter(x=>!(live&&live.on&&x.season===season)).length,over=done>=CUP_LEN;
  const who=i=>(o.P&&o.P.get(i))||(D.golfers||[]).find(g=>g.id===i)||(ui.cupNm||{})[i],need=Tb.filter(t=>ui.cupT===t.k).flatMap(t=>t.ids).filter(i=>!who(i));if(need.length&&!ui.cupNL){ui.cupNL=true;SB.from('golfers').select('id,name,stable,manager_id').in('id',need).then(q=>{ui.cupNL=false;ui.cupNm={...(ui.cupNm||{}),...Object.fromEntries(need.map(i=>[i,{name:'Retired golfer'}])),...Object.fromEntries((q.data||[]).map(g=>[g.id,g]))};ui.view==='board'?paintCup():keepScroll(render);});}
  const row=({x:t,gap})=>{const op=ui.cupT===t.k;return `${cupGap(gap,3+cols.length)}<tr class="${has(t)?'me':''}"><td class="num">${1+Tb.indexOf(t)}</td><td class="nm">${cupName(t,op)}${o.P?cupSee(t,o.P,!!live):''}</td>${cols.map(x=>`<td class="num rp">${t.e[x]===undefined?'\u2013':pt(t.e[x])}</td>`).join('')}<td class="num tot">${pt(t.tot)}</td></tr>${op?`<tr class="tdet"><td colspan="${3+cols.length}"><p class="cuplab">Who has played for them</p><div class="cupfour">${t.ids.map(i=>{const g=who(i)||{},m=me.has(i);return `<div class="${m?'me':''}"><span><strong>${esc(g.name||'\u2026')}</strong>${m?'<em>Yours</em>':g.stable?`<small>${esc(g.stable)}</small>`:''}</span>${live&&o.P&&o.P.has(i)?cbWatch(o.P.get(i)):''}</div>`;}).join('')}</div></td></tr>`:''}`;};
  const steps=`<ol class="cupsteps">${SS.map((x,i)=>{const l=legs.find(q=>q.season===x),on=live&&live.on&&x===season,w=l&&!on&&(l.teams.find(t=>t.pos===1)||l.teams[0]);return `<li class="${on?'on':w?'done':''}"><small>Event ${i+1} \u00b7 S${x}</small><b>${on?'Live now':w?`${cFlag(w.c)}${esc(w.n)}`:'To come'}</b></li>`;}).join('')}</ol>`;
  const inner=`${steps}<p class="small cupwhat">${over?`${esc(Tb[0].n)} are the champions.`:'Three events, one each season. The points add up, and the country on top after the third is champion.'}</p>${Tb.length?cupTap:''}
${!Tb.length?'<p class="small cupwhat">No points yet.</p>':`<table class="cupnat"><colgroup><col style="width:2em"><col>${cols.map(()=>'<col style="width:3.9em">').join('')}<col style="width:3.9em"></colgroup><thead><tr><th class="num">#</th><th>Country</th>${cols.map(x=>`<th class="num">Event ${x-L.from+1}</th>`).join('')}<th class="num">Points</th></tr></thead><tbody>${cbPick(Tb,ui.cupOv,has).map(row).join('')}</tbody></table>${Tb.length>10?cupMore(Tb.length,0,'cupOv',ui.cupOv):''}`}`;
  return o.bare?inner:`<section class="board cboard cupb"><div class="row"><h2>The Cup so far</h2><span class="chip">${over?'Final':`${done} of ${CUP_LEN} played`}</span></div>${inner}</section>`;}
// Standings page
function cupStandHTML(cur){const e=D.events.filter(isW).filter(x=>x.season===cur&&!x.test)[0],L=cupLeg(cur);
  return `<div class="cupst">${cupOverHTML(cur,null,{all:true})}</div>${e?`<section class="sec"><p class="small">Event ${L.leg} of ${CUP_LEN}: ${e.status==='final'?'finished':when(e.starts_at)}. Every event pays its own prize money, whoever leads overall.</p><button class="btn sm" data-act="board" data-v="${e.id}">${e.status==='final'?'See the result':phase(e)==='open'?'See the teams':'Watch'}</button></section>`:''}`;}
function cupRecHTML(){const C=cupC();if(!C)return '';const L=C.L,by=new Map(),me=new Set((D.golfers||[]).map(g=>g.id)),at=(k,x)=>{if(!by.has(k))by.set(k,{name:x.name||x.n,flag:x.flag||x.c,s:[],w:0});return by.get(k);},span=x=>{const l=cupLeg(x.season);return `S${l.from}\u2013${l.to}`;};
  L.forEach(x=>at(x.nation,x).s.push(x));C.E.forEach(l=>{const w=l.teams.find(t=>t.pos===1);if(w)at(w.k,w).w++;});const R=[...by.values()].sort((a,b)=>b.s.length-a.s.length||b.w-a.w);
  return `<section class="sec"><h2>World Team Cup</h2>${!R.length?'<p class="muted small">Not played yet. The first event is on Saturday night, and the first champion nation is crowned after three.</p>':`<div class="scroll"><table class="tbl ctbl"><thead><tr><th class="num">#</th><th>Nation</th><th class="num">Titles</th><th class="num">Event wins</th></tr></thead><tbody>${R.map((x,i)=>`<tr><td class="num">${i+1}</td><td>${cFlag(x.flag)}${esc(x.name)}</td><td class="num">${x.s.length?`<b>${x.s.length}</b><small class="age">${x.s.slice().reverse().map(span).join(', ')}</small>`:'–'}</td><td class="num">${x.w||'–'}</td></tr>`).join('')}</tbody></table></div>${L.length?`<h3>Champions</h3><div class="scroll"><table class="tbl nchamp"><tbody>${L.map(x=>`<tr><td>${span(x)}</td><td><b>${cFlag(x.flag)}${esc(x.name)}</b><small class="age">${pt(Number(x.pts))} points${x.runner?`, ahead of ${esc(x.runner)}`:''}</small></td><td>${(x.golfers||[]).map(g=>`<button class="linkbtn${me.has(g.id)?' me':''}" data-act="${me.has(g.id)?'golfer':'player'}" data-v="${g.id}">${esc(g.n||'?')}</button>`).join(', ')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted small">No champion yet: a Cup is three events, one each season.</p>'}`}</section>`;}
/* ---------- college golf by school ----------
   Each school sends its best five; the best four scores count each round. The team leaderboard is worked out here from the same
   hole-by-hole scores as the individual one; the server settles it at the end (_shared/college.ts) and sends b.teams. */
const NAT='National Championship',TM_SHARE=[.5,.2,.13,.1,.07],TM_N=30,TM_CAP=8;
const teamEv=b=>!!(b&&b.players&&b.players.some(p=>p.team));
const schoolBtn=(c,cls)=>c?`<button class="linkbtn${cls?' '+cls:''}" data-act="school" data-v="${esc(c)}">${esc(c)}</button>`:'';
function teamRows(b,e){const pars=courseOf(e).holes.map(h=>h.par),fin=e.status==='final',by=new Map();
  b.players.forEach(p=>{if(p.team){if(!by.has(p.team))by.set(p.team,[]);by.get(p.team).push(p);}});
  const R=Math.max(0,...b.players.map(p=>(p.scores||[]).filter(r=>r.length).length));
  const T=[...by].map(([school,ps])=>{const M=ps.map(p=>({p,r:(p.scores||[]).map(r=>r.length?r.reduce((a,s,h)=>a+s-pars[h],0):null),c:[]}));let tot=0,rest=0,today=null;
    for(let r=0;r<R;r++){const s=M.filter(m=>m.r[r]!=null).sort((a,c)=>a.r[r]-c.r[r]);s.forEach((m,i)=>m.c[r]=i<4);const n=sum(s.slice(0,4).map(m=>m.r[r]));tot+=n;rest+=sum(s.slice(4).map(m=>m.r[r]));if(r===R-1)today=n;}
    M.forEach(m=>m.tot=sum(m.r.map(x=>x||0)));M.sort((a,c)=>a.tot-c.tot);const last=(ps[0].scores||[])[R-1]||[];return {school,M,tot,rest,today,thru:last.length,mine:ps.some(p=>p.mine),man:ps.some(p=>p.managed)};});
  T.sort((a,c)=>a.tot-c.tot||a.rest-c.rest);const F=new Map((b.teams||[]).map(t=>[t.school,t]));if(fin&&F.size)T.sort((a,c)=>(F.get(a.school)||{pos:99}).pos-(F.get(c.school)||{pos:99}).pos);
  T.forEach((t,i)=>{t.f=F.get(t.school);t.pos=fin?String(i+1):(T.filter(x=>x.tot===t.tot).length>1?'T':'')+(1+T.findIndex(x=>x.tot===t.tot));});return {T,R};}
/* One board, one list at a time: My golfers, Teams, Individuals. Teams and Individuals have the same columns; every name appears once,
   and yours are highlighted where they stand (or below a gap when they're outside the top 10). */
const colTab=b=>{const m=b.players.some(p=>p.mine);return ui.cb&&(ui.cb!=='m'||m)?ui.cb:m?'m':'t';};
function colBoardHTML(b,e){const K=rankBoard(b,e),X=teamRows(b,e),t=colTab(b),fin=K.fin,live=!fin&&phase(e)==='live',aces=tourAces(b),m=b.players.some(p=>p.mine);
  const tab=(k,n)=>`<button data-act="cbTab" data-v="${k}" aria-pressed="${t===k}">${n}</button>`;
  return `<section class="board cboard"><div class="row"><h2>${fin?'Final results':live?`Round ${K.R+1} of ${nR(e)}`:'Leaderboard'}</h2><span class="chip">${live?'Live':''}</span></div>
 <div class="cbtabs" role="group" aria-label="Choose a leaderboard">${m?tab('m','My golfers'):''}${tab('t','Teams')}${tab('i','Individuals')}</div>
 ${t==='m'?colMineHTML(b,e,K,X):t==='t'?colTeamsHTML(b,e,X):colIndHTML(b,e,K)}</section>${aces.length?aceWatchHTML(aces,e.test?0:S().ace_bonus,''):''}`;}
const cbHead=(what,fin)=>`<colgroup><col style="width:2.7em"><col><col style="width:${fin?'5.4em':'3.4em'}"><col style="width:3em">${fin?'':'<col style="width:2.7em">'}</colgroup><thead><tr><th class="num">Pos</th><th>${what}</th><th class="num">${fin?'Won':'Today'}</th><th class="num">Total</th>${fin?'':'<th class="num">Thru</th>'}</tr></thead>`;
const cbWatch=p=>p.managed?`<button class="btn xs" data-act="watch" data-v="${p.id}">${ui.watch===p.id?'Watching':'Watch'}</button>`:'';
// the first ten, then only yours from further down
const cbPick=(L,full,isMine)=>{if(full)return L.map(x=>({x}));const top=L.slice(0,10).map(x=>({x})),low=L.slice(10).filter(isMine).map((x,i)=>({x,gap:i===0}));return top.concat(low);};
const cbGap=fin=>`<tr class="gap"><td colspan="${fin?4:5}">\u2022 \u2022 \u2022</td></tr>`;
const under=v=>v<0?' under':'';
function colMineHTML(b,e,K,X){const fin=K.fin,R=X?X.R:rdsOf(b);
  const card=r=>{const p=r.p,tm=X&&p.team&&X.T.find(t=>t.school===p.team),me=tm&&tm.M.find(m=>m.p.id===p.id),on=me&&me.r[R-1]!=null,td=toPar(p,e,R-1);
    const cell=(lab,pos,tot,sub)=>`<div><small>${lab}</small><b>${pos}</b><span class="${under(tot)}">${fmtPar(tot)}</span><em>${sub}</em></div>`;
    if(K.lms)return lmsCard(b,e,K,r);
    if(K.sk)return `<article><header>${flagHTML(p.country)}<b>${esc(p.name)}</b>${cbWatch(p)}</header><div class="cbtwo"><div><small>Skins${r.sk.n?` \u00b7 ${r.pos}`:''}</small><b>${r.sk.n}</b><span>${r.sk.v?fmt$(r.sk.v):''}</span><em>${r.sk.n?skWhere(r.sk,e)+(skNew(e)?' \u00b7 entry back':''):fin?'Didn\u2019t win a hole':'None yet'}${aceNote(p,e)}</em></div><div><small>Score</small><b class="${under(r.tot)}">${fmtPar(r.tot)}</b><em>${fin?'Two rounds':td===null?'Yet to start':`Today ${fmtPar(td)}, thru ${r.thru}`}</em></div></div></article>`;
    if(!X){const i=K.rows.indexOf(r),st=p.cut?'Missed the cut':fin||K.proj===null?'':i>K.lastIn?(K.duL?K.dx.outT:'Outside the cut'):(K.duL?K.dx.inT:'Inside the cut');
      return `<article><header>${flagHTML(p.country)}<b>${esc(p.name)}</b>${cbWatch(p)}</header><div class="cbtwo">${cell(fin?'Finished':'Place',r.pos||'–',r.tot,fin?`${r.strokes.reduce((x,c)=>x+c,0)||'–'} strokes`:p.cut?'Missed the cut':td===null?'Yet to start':`Today ${fmtPar(td)}, thru ${r.thru}`)}
 ${fin?`<div><small>Won</small><b>${p.pay?fmt$(p.pay):'Nothing'}</b><em>${[p.pts?`${fmtPts(p.pts)} pts`:'',p.cut?'Missed the cut':''].filter(Boolean).join(' \u00b7 ')}${aceNote(p,e)}</em></div>`:p.cut?'<div class="none"><em>His week is over.</em></div>':`<div><small>Chance to win</small><b>${r.odds||'–'}</b><em>${[r.t10?`${K.dx?K.dx.col:'Top 10'}: ${r.t10}`:'',st].filter(Boolean).join(' \u00b7 ')}</em></div>`}</div></article>`;}
    return `<article><header>${flagHTML(p.country)}<b>${esc(p.name)}<small class="cbs">${[esc(p.team||p.college||''),gradeOf(p.yr)].filter(Boolean).join(' \u00b7 ')}</small></b>${cbWatch(p)}</header><div class="cbtwo">${cell('On his own',r.pos||'–',r.tot,fin?(p.pay?fmt$(p.pay):'No prize')+(p.pts?` \u00b7 ${fmtPts(p.pts)} pts`:'')+aceNote(p,e):`${td===null?'Yet to start':`Today ${fmtPar(td)}, thru ${r.thru}`}${r.odds?` \u00b7 ${r.odds} to win`:''}`)}
 ${tm?cell(esc(tm.school),tm.pos,tm.tot,fin?(p.extra&&p.extra.tpay?`${fmt$(p.extra.tpay)} team share`:'No team prize'):on?(me.c[R-1]?'His round is counting':'His round isn\u2019t counting'):'Best 4 of 5 count'):`<div class="none"><small>Team</small><em>Playing as an individual, so he\u2019s only in the running for his own title.</em></div>`}</div></article>`;};
  return `<div class="cbmine">${withCut(K,K.rows.filter(r=>r.p.mine),r=>r,(r,m='')=>(m||'')+card(r),`<div class="cutrow"><span>${K.cutTxt}</span></div>`)}</div>`;}
const rdsOf=b=>Math.max(0,...b.players.map(p=>(p.scores||[]).filter(r=>r.length).length)); // rounds begun
const toPar=(p,e,r)=>{const x=(p.scores||[])[r];return x&&x.length?x.reduce((a,s,h)=>a+s-courseOf(e).holes[h].par,0):null;};
function colTeamsHTML(b,e,{T,R}){const fin=e.status==='final',full=ui.tmFull;
  const row=t=>{const op=ui.tmOpen===t.school;return `<tr class="${t.mine?'me':''} trow"><td class="num">${t.pos}</td><td class="nm"><button class="tname" data-act="tmOpen" data-v="${esc(t.school)}" aria-expanded="${op}">${esc(t.school)}</button>${t.mine?`<small class="tyou">${t.M.filter(m=>m.p.mine).map(m=>esc(m.p.name)).join(', ')}</small>`:''}</td><td class="num${fin?'':under(t.today)}">${fin?(t.f&&t.f.pay?fmt$(t.f.pay):''):t.today===null?'–':fmtPar(t.today)}</td><td class="num${under(t.tot)}">${fmtPar(t.tot)}</td>${fin?'':`<td class="num">${t.thru===holesIn(e)?'F':t.thru||'–'}</td>`}</tr>${op?`<tr class="tdet"><td colspan="${fin?4:5}"><div class="tfive"><div class="th"><span></span>${Array.from({length:R},(_,i)=>`<span>R${i+1}</span>`).join('')}<span>Tot</span></div>${t.M.map(m=>`<div class="${m.p.mine?'me':''}"><span>${flagHTML(m.p.country)}${esc(m.p.name)}<small class="cbs">${[gradeOf(m.p.yr,1),m.p.managed&&!m.p.mine?esc(m.p.stable||''):''].filter(Boolean).join(' \u00b7 ')}</small></span>${Array.from({length:R},(_,i)=>`<span class="${m.c[i]?'':'drop'}">${m.r[i]==null?'–':fmtPar(m.r[i])}</span>`).join('')}<b>${fmtPar(m.tot)}</b></div>`).join('')}</div><p class="muted small"><s>Crossed out</s> rounds don't count. <button class="linkbtn" data-act="school" data-v="${esc(t.school)}">${esc(t.school)} page</button></p></td></tr>`:''}`;};
  return `<p class="cbnote">School against school. Each round, a school's best four scores of five are added up. Tap a school to see its five.</p>
 <table>${cbHead('School',fin)}<tbody>${cbPick(T,full,t=>t.mine).map(({x,gap})=>(gap?cbGap(fin):'')+row(x)).join('')}</tbody></table>
 <div class="row"><button class="btn sm" data-act="tmFull">${full?'Show top 10':'Show all '+T.length+' schools'}</button></div>`;}
/* Skins: the whole field on one list, skins and score side by side */
function skBoardHTML(b,e,K){const fin=K.fin,R=rdsOf(b);
  const row=r=>{const p=r.p,k=r.sk;return `<tr class="${p.mine?'me':''}${k.n?' skw':''}"><td class="num">${r.pos}</td><td class="nm"><div class="cbn"><span>${flagHTML(p.country)}${esc(p.name)}<small class="cbs">${[p.managed&&!p.mine?esc(p.stable||''):'',k.n?skWhere(k,e):''].filter(Boolean).join(' \u00b7 ')}</small></span>${cbWatch(p)}</div></td><td class="num skc">${k.n?`<b>${k.n}</b><small>${fmt$(k.v)}</small>`:'\u2013'}</td><td class="num${under(r.tot)}">${fmtPar(r.tot)}</td>${fin?'':`<td class="num">${r.thru===holesIn(e)&&r.rd===R-1?'F':r.thru||'\u2013'}</td>`}</tr>`;};
  return `<p class="cbnote">Ranked by skin money. Golfers without a skin are in order of score.</p>
 <table>${fin?'<colgroup><col style="width:2.7em"><col><col style="width:5em"><col style="width:3.2em"></colgroup>':'<colgroup><col style="width:2.3em"><col><col style="width:4.4em"><col style="width:3.5em"><col style="width:3em"></colgroup>'}<thead><tr><th></th><th>Golfer</th><th class="num">Skins</th><th class="num">Score</th>${fin?'':'<th class="num">Thru</th>'}</tr></thead><tbody>${K.rows.map(row).join('')}</tbody></table>`;}
// a college golfer's year and age: "Junior, 20" (short: "Jr, 20")
const gradeOf=(yr,short)=>{const c=yr?(short?CLS:CLASS)[yr-Y.col]:'';return c?`${c},\u00a0${ageOf(yr)}`:yr?`Age ${ageOf(yr)}`:'';};
function colIndHTML(b,e,K){if(K.sk)return skBoardHTML(b,e,K);if(K.lms)return lmsBoardHTML(b,e,K);const fin=K.fin,R=rdsOf(b),tm=teamEv(b),man=!!ui.cbMan,full=ui.full,L=man?K.rows.filter(r=>r.p.managed):K.rows,any=K.rows.some(r=>r.p.managed&&!r.p.mine);
  const sub=(r,p)=>[tm?esc(p.team||p.college||'No school'):'',tm?gradeOf(p.yr):p.managed&&!p.mine?'':`Age ${ageOf(p.yr)}`,p.managed&&!p.mine?esc(p.stable||''):'',!tm&&!fin&&!p.cut&&r.odds?`${r.odds} to win`:''].filter(Boolean).join(' \u00b7 ');
  const row=r=>{const p=r.p,td=p.cut&&!fin?null:toPar(p,e,R-1);return `<tr class="${p.mine?'me':''}"><td class="num">${r.pos}</td><td class="nm"><div class="cbn"><span>${flagHTML(p.country)}${esc(p.name)}<small class="cbs">${sub(r,p)}</small></span>${cbWatch(p)}</div></td><td class="num${fin?'':under(td)}">${fin?(p.pay?fmt$(p.pay):'')+aceNote(p,e):td===null?'–':fmtPar(td)}</td><td class="num${under(r.tot)}">${fmtPar(r.tot)}</td>${fin?'':`<td class="num">${p.cut?'':r.thru===holesIn(e)&&r.rd===R-1?'F':r.thru||'–'}</td>`}</tr>`;};
  const note=man?'Only golfers with a manager.':tm?'Every golfer for himself, whichever school he plays for.':K.proj!==null?(K.dx?K.dx.note:`Dashed line: the projected cut. Top ${cutN(e)} and ties play the weekend.`):'';
  return `${note?`<p class="cbnote">${note}</p>`:''}
 <div class="${full&&!man?'bscroll':''}" id="bscroll"><table>${cbHead('Golfer',fin)}<tbody>${withCut(K,man?L.map(x=>({x})):cbPick(L,full,r=>r.p.mine),o=>o.x,({x,gap},m='')=>(gap?cbGap(fin):'')+m+row(x),`<tr class="cutrow"><td colspan="${fin?4:5}"><span>${K.cutTxt}</span></td></tr>`)}</tbody></table></div>
 <div class="row">${man?'':`<button class="btn sm" data-act="cbFull">${full?'Show top 10':'Show all '+K.rows.length}</button>`}${any||man?`<button class="btn sm" data-act="cbMan">${man?'Show everyone':'Managers\u2019 golfers only'}</button>`:''}</div>`;}
// at the end: the team champions and the individual champion, side by side
function teamChampHTML(b,e){if(!teamEv(b))return '';const {T}=teamRows(b,e),t=T[0];if(!t)return '';const two=T[1],m=two?two.tot-t.tot:0,nat=e.type==='Finale';
  return `<section class="tchamp${nat?' nat':''}"><p class="eyebrow">${nat?'National champions':'Team champions'}</p><h2>${schoolBtn(t.school)} ${nat?'win the national title':'win'}${m>0?` by ${m}`:' on the fifth-man tiebreak'}</h2><p>${fmtPar(t.tot)} as a team: ${t.M.map(x=>`${x.p.mine?'<b>':''}${esc(x.p.name)}${x.p.mine?'</b>':''} (${fmtPar(x.tot)})`).join(', ')}.${t.f&&t.f.pay?` They split ${fmt$(t.f.pay)}, ${fmt$(t.f.each)} each.`:''}</p></section>`;}
async function loadCol(force){const season=D.world?D.world.season:1;if(ui.colL||(!force&&ui.col&&Date.now()-ui.col.at<60e3))return;ui.colL=true;
  const [c,s,h,g]=await Promise.all([SB.from('colleges').select('name,nil,wins,natties'),SB.from('college_seasons').select('*').order('season',{ascending:false}).limit(1000),SB.from('college_champs').select('*').order('season',{ascending:false}),SB.from('golfers').select('college,sk,eq,conf,fatigue').eq('tour','col0').eq('retired',false).not('college','is',null).limit(1000)]);ui.colL=false;
  // how strong each school's best five are, for schools yet to play
  const st={};(g.data||[]).forEach(x=>(st[x.college]??=[]).push(ratingFor(x,0)));for(const k in st)st[k]=sum(st[k].sort((a,b)=>b-a).slice(0,5))/5;
  ui.col={at:Date.now(),season,C:new Map((c.data||[]).map(x=>[x.name,x])),S:s.data||[],H:h.data||[],str:st};if(['standings','school','golfer','player','stable','records'].includes(ui.view))keepScroll(render);}
const teamStand=ss=>((ui.col&&ui.col.S)||[]).filter(x=>x.season===ss&&x.ev).map(x=>({...x,avg:Number(x.pts)/x.ev})).sort((a,b)=>b.avg-a.avg);
const teamRank=(c,ss)=>{const i=teamStand(ss).findIndex(x=>x.school===c);return i<0?null:i+1;};
/* a school opened in the list: its golfers, right there */
function stSchool(c,now){const L=schoolL(c),me=D.user.id;return `${!L?'<p class="muted small">Loading\u2026</p>':!L.length?'<p class="muted small">No golfers to show right now.</p>':`<div class="sths"><span>${now?'Golfers':'Golfers there now'}</span><span>OVR</span><span>Points</span></div><ul>${L.map((g,i)=>`<li class="${g.manager_id===me?'mine':''}"><span class="stn">${i<5?i+1:'\u2013'}</span><span class="stgo">${flagHTML(g.country)}<button class="linkbtn" data-act="${g.manager_id===me?'golfer':'player'}" data-v="${g.id}">${esc(g.name)}</button><small>${ageOf(g.yr)} \u00b7 ${classOf(g.yr)}${g.manager_id?` \u00b7 ${g.manager_id===me?'yours':esc(g.stable||'')}`:''}</small></span><b>${Math.round(ovr(g.sk))}</b><b>${fmtPts(g.s_pts||0)}</b></li>`).join('')}</ul>`}<p class="muted small">1 to 5 are the team's best five, counting clubs and form. <button class="linkbtn" data-act="school" data-v="${esc(c)}">NIL fund and history</button></p>`;}
function teamStandHTML(ss,cur){if(!ui.col||Date.now()-ui.col.at>60e3)setTimeout(()=>loadCol(),0);if(!ui.col)return '<p class="muted">Loading…</p>';const P=teamStand(ss),mc=new Map();mine().filter(g=>isCol(g.tour)&&g.college).forEach(g=>mc.set(g.college,[...(mc.get(g.college)||[]),g.name]));const now=ss===cur,str=ui.col.str||{};
  // everyone's listed: schools yet to play come after the ranked ones, strongest first
  const L=now?P.concat(COLLEGES.filter(c=>!P.some(x=>x.school===c)).map(c=>({school:c,ev:0,wins:0,s:str[c]||0})).sort((a,b)=>b.s-a.s)):P,fresh=now&&!P.length;if(!L.length)return '<p class="muted">No team results that season.</p>';
  return `${fresh?'<p class="muted small">No school has played as a team yet this season, so this is the preseason order: the strength of each one\u2019s best five.</p>':''}${stList(L.map((x,i)=>({n:x.ev||fresh?i+1:'–',me:now&&mc.has(x.school),top:i===0&&x.ev,open:x.school,det:ui.stOpen===x.school?stSchool(x.school,now):'',name:`${esc(x.school)}${x.natty?' <span class="tag major">Champions</span>':''}`,sub:[now&&mc.has(x.school)?mc.get(x.school).map(esc).join(', '):'',x.ev?`${x.ev} event${x.ev===1?'':'s'}`:'Yet to play',x.wins?`${x.wins} win${x.wins===1?'':'s'}`:''].filter(Boolean).join(' \u00b7 '),v:x.ev?fmtPts(Math.round(x.avg*10)/10):fresh?Math.round(x.s):'–'})),{N:TM_N,unit:fresh?'Best five':'Points an event',line:now&&!fresh&&P.length>=TM_N?{[TM_N]:`Top ${TM_N} play for the ${NAT} on Sunday`}:null})}<p class="muted small stfoot">Tap a school to see its golfers.</p>`;}
// the record books, college tab: national champions by season, and which schools have won the most
function schoolRecHTML(){if(!ui.col||Date.now()-ui.col.at>60e3)setTimeout(()=>loadCol(),0);if(!ui.col)return '<section class="sec"><h2>National champions</h2><p class="muted">Loading…</p></section>';const H=ui.col.H,me=new Set((D.golfers||[]).map(g=>g.id)),by=new Map(),at=c=>{if(!by.has(c))by.set(c,{c,t:[],i:[],w:0});return by.get(c);};
  H.forEach(x=>{if(x.team)at(x.team).t.push(x.season);if(x.school)at(x.school).i.push(x.season);});ui.col.C.forEach(x=>{if(x.wins)at(x.name).w=x.wins;});
  const L=[...by.values()].sort((a,b)=>b.t.length-a.t.length||b.i.length-a.i.length||b.w-a.w||a.c.localeCompare(b.c)),n=l=>l.length?`<b>${l.length}</b><small class="age">S${l.slice().sort((a,b)=>a-b).join(', S')}</small>`:'';
  return `<section class="sec"><h2>Schools with the most national titles</h2>${L.length?`<div class="scroll tall"><table class="tbl ctbl"><thead><tr><th class="num">#</th><th>School</th><th class="num">Team titles</th><th class="num">Indiv. titles</th><th class="num">Team wins</th></tr></thead><tbody>${L.map((x,i)=>`<tr><td class="num">${i+1}</td><td>${schoolBtn(x.c)}</td><td class="num">${n(x.t)||'–'}</td><td class="num">${n(x.i)||'–'}</td><td class="num">${x.w||'–'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">Nobody yet.</p>'}<p class="muted small">Team titles come first, then individual ones, then ordinary team wins. S is the season.</p></section>
<section class="sec"><h2>National champions by season</h2>${H.length?`<div class="scroll"><table class="tbl nchamp"><thead><tr><th>Season</th><th>Team</th><th>Individual</th></tr></thead><tbody>${H.map(x=>`<tr class="${me.has(x.golfer_id)?'me':''}"><td>${x.season}</td><td>${x.team?`${schoolBtn(x.team)}${x.team_par!=null?` <small class="age">${fmtPar(x.team_par)}</small>`:''}`:'<span class="muted">–</span>'}</td><td>${flagHTML(x.country)}<button class="linkbtn" data-act="${me.has(x.golfer_id)?'golfer':'player'}" data-v="${x.golfer_id}">${esc(x.golfer)}</button><small class="age">${esc(x.school||'')} · ${fmtPar(x.par)}</small></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">The first is crowned on Sunday.</p>'}<p class="muted small">Schools began playing as teams in season 7, so that season\u2019s Sunday crowns the first team champion. Earlier champions won the season-ending college Finale.</p></section>`;}
// one school: who's on the roster, the five who'd play, its money and its titles
async function loadSchool(c){ui.schR??={};const x=ui.schR[c];if(x&&(x.l||Date.now()-x.at<60e3))return;ui.schR[c]={...(x||{}),l:true,at:Date.now()};const [{data},{data:F}]=await Promise.all([SB.from('golfers').select('id,name,country,manager_id,stable,yr,sk,eq,conf,fatigue,s_pts,ask,color').eq('tour','col0').eq('retired',false).eq('college',c),SB.from('colleges').select('nil,log').eq('name',c).maybeSingle()]);
  ui.schR[c]={at:Date.now(),F,L:(data||[]).map(g=>({...g,_r:ratingFor(g,0)})).sort((a,b)=>b._r-a._r)};if(['school','golfer','player','standings'].includes(ui.view))keepScroll(render);}
const schoolL=c=>{const x=ui.schR&&ui.schR[c];if(!x||(!x.l&&Date.now()-x.at>60e3))setTimeout(()=>loadSchool(c),0);return x&&x.L||null;};
// a school's NIL fund: the latest money in and out (colleges.log, kept by the server), and what results pay
function nilLogHTML(c,cur){const C=ui.schR&&ui.schR[c]&&ui.schR[c].F;const L=(C&&C.log)||[];return `${L.length?`<h3>Money in and out</h3><ul class="nlog">${L.map(x=>`<li><span>${esc(x.t.replace(/^Finished (\d+) /,(m,n)=>`Finished ${ordS(+n)} `))}<small>${x.t==='Between seasons'?'Schools spend 40% of what they had, except championship money, and raise $40,000':x.s===cur?'This season':`Season ${x.s}`}</small></span><b class="${x.a>0?'up':''}">${x.a>0?'+':'\u2212'}${fmt$(Math.abs(x.a))}</b></li>`).join('')}</ul>`:''}
<p class="muted small">A win adds ${fmt$(25000)}, second ${fmt$(16000)}, down to ${fmt$(2000)} for 10th, a bit less or more at smaller and bigger events. The National Championship pays far more: ${fmt$(125000)} to the winner, and something to every team there.</p>`;}
function schoolHTML(){const c=ui.school,cur=D.world?D.world.season:1,L=schoolL(c);if(!ui.col||Date.now()-ui.col.at>60e3)setTimeout(()=>loadCol(),0);const C=ui.col&&ui.col.C.get(c),rk=ui.col?teamRank(c,cur):null,past=ui.col?ui.col.S.filter(x=>x.school===c&&x.season<cur&&x.ev):[],now=ui.col&&ui.col.S.find(x=>x.school===c&&x.season===cur),me=D.user.id;
  const row=(g,i)=>`<tr class="${g.manager_id===me?'me':g.manager_id?'now':''}"><td class="num">${i<5?i+1:'–'}</td><td><button class="linkbtn" data-act="${g.manager_id===me?'golfer':'player'}" data-v="${g.id}">${flagHTML(g.country)}${esc(g.name)}</button><small class="age">${ageOf(g.yr)} · ${classOf(g.yr)}${g.manager_id?` · ${g.manager_id===me?'yours':esc(g.stable||'')}`:''}</small></td><td class="num">${Math.round(ovr(g.sk))}</td><td class="num">${fmtPts(g.s_pts||0)}</td></tr>`;
  const sen=L?L.filter(g=>g.yr===Y.pro-1).length:0;
  return `<section class="intro"><p class="eyebrow">College golf</p><h1>${scShirt(c)} ${esc(c)}</h1><p class="lede">${rk?`Ranked ${ordS(rk)} in the country this season.`:'Yet to play this season.'} ${L?`${L.length} of ${TM_CAP} places filled${sen?`; ${sen} senior${sen>1?'s':''} leave${sen>1?'':'s'} after this season`:''}.`:''}</p><button class="btn sm" data-act="cgo">\u2190 Team standings</button></section>
<section class="sec"><div class="stats"><div><b>${now?now.wins:0}</b><span>Team wins this season</span></div><div><b>${C?C.wins:0}</b><span>Team wins ever</span></div><div><b>${C?C.natties:0}</b><span>National titles</span></div><div><b class="money">${C?fmt$(C.nil):'–'}</b><span>NIL fund</span></div></div><p class="muted small">Winning brings in NIL money. The bigger the fund, the harder ${esc(c)} can go after the best juniors when they turn 18, and the best players in the transfer portal.</p>${nilLogHTML(c,cur)}</section>
<section class="sec"><h2>Roster</h2>${!L?'<p class="muted">Loading…</p>':`<div class="scroll"><table class="tbl ctbl"><thead><tr><th class="num">Five</th><th>Golfer</th><th class="num">OVR</th><th class="num">Points</th></tr></thead><tbody>${L.map(row).join('')}</tbody></table></div><p class="muted small">Numbered golfers are the five who'd play today: the best by rating (clubs and form count), as long as their manager has entered them. The rest play as individuals.</p>`}</section>
${past.length?`<section class="sec"><h2>Past seasons</h2><div class="scroll"><table class="tbl"><thead><tr><th>Season</th><th class="num">Finish</th><th class="num">Wins</th><th></th></tr></thead><tbody>${past.map(x=>`<tr><td>Season ${x.season}</td><td class="num">${ordS(teamRank(c,x.season)||0)}</td><td class="num">${x.wins||''}</td><td>${x.natty?'<span class="tag major">National champions</span>':''}</td></tr>`).join('')}</tbody></table></div></section>`:''}`;}
// on a college golfer's page: his school, where he stands in the team, and what he's won with it
function schoolSec(g){if(!isCol(g.tour)||g.retired||!g.college)return '';const L=schoolL(g.college),i=L?L.findIndex(x=>x.id===g.id):-1,cur=D.world?D.world.season:1;if(!ui.col)setTimeout(()=>loadCol(),0);const rk=ui.col?teamRank(g.college,cur):null,mates=L?L.filter(x=>x.id!==g.id&&x.manager_id):[];
  return `<section class="sec"><h2>${scShirt(g.college)} ${esc(g.college)}</h2><p>${i<0?'':i<5?`He's <b>No. ${i+1}</b> on the team, so he plays in the five.`:`He's <b>No. ${i+1}</b> on the team. Only the best five play for ${esc(g.college)}, so for now he plays as an individual.`} ${rk?`The team is ranked ${ordS(rk)} in the country.`:''}${g.stats&&g.stats.tw?` Team titles: <b>${g.stats.tw}</b>.`:''}${mates.length?` Teammates with managers: ${mates.map(x=>`${esc(x.name)}${x.manager_id===D.user.id?'':` (${esc(x.stable||'')})`}`).join(', ')}.`:''}</p><div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="school" data-v="${esc(g.college)}">See the team</button></div>${tpAsk(g)}</section>`;}
/* the last minutes before the first tee shot */
function teeHTML(e,b){const P=b&&b.players||[],mineP=P.filter(p=>p.mine),fav=P.slice().sort((a,c)=>(c.odds0||0)-(a.odds0||0)).slice(0,5);
  const li=p=>`<li class="${p.mine?'me':p.managed?'mine':''}">${flagHTML(p.country)}${esc(p.name)}${p.managed?` <span class="muted small">${esc(p.stable||'')}</span>`:''}<b>${p.odds0?oddsLabel(p.odds0):''}</b></li>`;
  return `<section class="teebox"><p class="eyebrow">Entries are closed</p><h2>Tees off in</h2><div class="teeclock" id="teeClock" data-at="${e.starts_at}">${clockTxt(e.starts_at)}</div><p class="muted">${P.length?`${P.length} golfers in the field.`:'Setting the field…'} ${isQ(e)?`Pot ${fmt$(e.purse)}.`:e.test?'No prizes: just for fun.':`Purse ${fmt$(e.purse)}.`}</p></section>
 ${P.length?`<section class="qflive">${mineP.length?`<div class="qfcard"><h3>Your golfers</h3><p class="muted small">Starting odds</p><ol>${mineP.map(li).join('')}</ol></div>`:''}<div class="qfcard"><h3>Favourites</h3><p class="muted small">Starting odds</p><ol>${fav.map(li).join('')}</ol></div></section>`:''}`;}
function clockTxt(iso){let s=Math.max(0,Math.ceil((Date.parse(iso)-Date.now())/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
setInterval(()=>{const c=document.getElementById('teeClock');if(!c)return;c.textContent=clockTxt(c.dataset.at);if(Date.parse(c.dataset.at)<=Date.now()&&!c.dataset.done){c.dataset.done=1;setTimeout(()=>{loadBoard().then(render);},1500);}},1000);
/* the end of an event: the podium and the week in numbers */
function bonusHTML(rows){rows=rows.filter(r=>r.p.managed);const X=r=>r.p.extra||{},best=k=>{const m=Math.max(0,...rows.map(r=>X(r)[k]||0));return m?{m,w:rows.filter(r=>(X(r)[k]||0)===m)}:null;};
  const gi=best('gir'),dr=best('drive'),ud=best('ud'),aces=rows.filter(r=>X(r).aces);const nm=w=>w.map(r=>`${flagHTML(r.p.country)}${esc(r.p.name)}${r.p.managed?` <span class="muted small">(${esc(r.p.stable||'')})</span>`:''}`).join(', ');
  return `${aces.length?`<div class="ace"><b>Hole in one!</b> ${nm(aces)}${aces.some(r=>r.p.managed)?` collects ${fmt$(S().qf_ace)}.`:'.'}</div>`:''}<div class="shop">${gi?`<div class="item"><b>Most greens hit: ${gi.m} of 36</b><span>${nm(gi.w)}</span><span class="tag hot">${fmt$(S().qf_bonus)}${gi.w.length>1?' shared':''}</span></div>`:''}${ud?`<div class="item"><b>Most up and downs: ${ud.m}</b><span>${nm(ud.w)}</span><span class="tag hot">${fmt$(S().qf_bonus)}${ud.w.length>1?' shared':''}</span></div>`:''}${dr?`<div class="item"><b>Long drive: ${dr.m} yards</b><span>${nm(dr.w)}</span><span class="tag hot">${fmt$(S().qf_bonus)}${dr.w.length>1?' shared':''}</span></div>`:''}</div>`;}
// the end of a skins game: whoever won the most money is the winner, whatever he shot
function skPodiumHTML(b,e){const K=rankBoard(b,e),W=K.rows.filter(r=>r.sk.n),w=W[0];if(!w)return '';const two=W[1]&&W[1].sk.v===w.sk.v;
  const step=(r,n)=>r?`<div class="pod p${n}"><div class="pname">${flagHTML(r.p.country)}${esc(r.p.name)}</div><div class="psub">${r.p.managed?esc(r.p.stable||''):'Tour regular'}</div><div class="pblock"><b>${r.pos}</b><span>${skN(r.sk.n)}</span><small>${fmt$(r.sk.v)}</small></div></div>`:'';
  const line=r=>`<div class="item"><b>${flagHTML(r.p.country)}${esc(r.p.name)}</b><span>${r.sk.n?`${skN(r.sk.n)} (${skWhere(r.sk,e)})`:'No skins'}, shot ${fmtPar(r.tot)}.${r.sk.n&&skNew(e)?` Entry back: ${fmt$(e.fee)}.`:''}</span>${r.sk.v||aceNote(r.p,e)?`<span class="tag hot">${[r.sk.v?fmt$(r.sk.v):'',aceNote(r.p,e)?`${fmt$(aceBon(e.tour,acesIn(r.p)))} ace`:''].filter(Boolean).join(' \u00b7 ')}</span>`:''}</div>`;
  const big=K.sk.list.slice().sort((a,c)=>c.v-a.v)[0],low=K.rows.slice().sort((a,c)=>a.tot-c.tot)[0],me=K.rows.filter(r=>r.p.mine),oth=K.rows.filter(r=>r.p.managed&&!r.p.mine);
  return `<section class="podium-wrap"><p class="eyebrow">Final</p><h2 class="champ">${flagHTML(w.p.country)}${esc(w.p.name)} ${two?'ties for the most':'wins the most'}</h2><p class="lede">${skN(w.sk.n)} worth ${fmt$(w.sk.v)}. ${W.length} golfer${W.length===1?'':'s'} won at least one.</p>
 <div class="podium">${step(W[1],2)}${step(w,1)}${step(W[2],3)}</div>
 <div class="stats"><div><b>${fmt$(big.v)}</b><span>Biggest skin: ${esc(big.p.name)}, ${big.h>=36?'leftover holes':`${skHole(big.h)}, ${skWith(big,e).toLowerCase()}`}</span></div><div><b>${fmtPar(low.tot)}</b><span>Lowest score: ${esc(low.p.name)}</span></div></div>
 ${me.length?`<h3>Your golfers</h3><div class="shop">${me.map(line).join('')}</div>`:''}${oth.length?`<h3>Other managers</h3><div class="shop">${oth.map(line).join('')}</div>`:''}</section>`;}
function podiumHTML(b,e){const rows=boardRows(b,e).filter(r=>r.p.pos_n).sort((a,c)=>a.p.pos_n-c.p.pos_n);if(!rows.length)return '';if(isSk(e))return skPodiumHTML(b,e);if(isL(e))return lmsPodiumHTML(b,e);
  const par=sum(courseOf(e).holes.map(h=>h.par)),top=rows.slice(0,3),win=rows[0],second=rows[1];
  const margin=second?second.tot-win.tot:0,how=margin>0?`by ${margin} stroke${margin>1?'s':''}`:'in a playoff';
  const step=(r,place)=>r?`<div class="pod p${place}"><div class="pname">${flagHTML(r.p.country)}${esc(r.p.name)}</div><div class="psub">${r.p.managed?esc(r.p.stable||''):isCol(e.tour)?esc(r.p.college||''):'Tour regular'}</div><div class="pblock"><b>${r.p.pos}</b><span>${fmtPar(r.tot)}</span><small>${r.p.pay?fmt$(r.p.pay):''}</small></div></div>`:'';
  let low=null,best4=null;rows.forEach(r=>(r.p.scores||[]).forEach((rd,i)=>{if(rd.length!==holesIn(e))return;const s=sum(rd);if(!low||s<low.s)low={r,s,i};if(i===nR(e)-1&&(!best4||s<best4.s))best4={r,s};}));
  const bon=isQF(e)?bonusHTML(rows):'';
  const mineR=rows.filter(r=>r.p.mine),oth=rows.filter(r=>r.p.managed&&!r.p.mine),cutM=boardRows(b,e).filter(r=>r.p.managed&&r.p.cut);
  const line=r=>`<div class="item"><b>${flagHTML(r.p.country)}${esc(r.p.name)}</b><span>${r.p.cut?'Missed the cut':`Finished ${r.p.pos} at ${fmtPar(r.tot)}`}${r.p.odds0&&!r.p.cut?`, starting at ${oddsLabel(r.p.odds0)}`:''}.${r.p.team&&r.p.extra&&r.p.extra.tpos?` ${esc(r.p.team)} finished ${ordS(r.p.extra.tpos)}${r.p.extra.tpay?`: ${fmt$(r.p.extra.tpay)} team share`:''}.`:''}</span>${r.p.pay||r.p.pts||aceNote(r.p,e)?`<span class="tag hot">${[r.p.pay?fmt$(r.p.pay):'',aceNote(r.p,e)?`${fmt$(aceBon(e.tour,acesIn(r.p)))} ace`:'',r.p.pts?`${fmtPts(r.p.pts)} pts`:''].filter(Boolean).join(' · ')}</span>`:''}</div>`;
  const allMine=boardRows(b,e).filter(r=>r.p.mine).map(r=>Object.assign(r,{tot:r.tot})),allOth=boardRows(b,e).filter(r=>r.p.managed&&!r.p.mine);
  return `<section class="podium-wrap"><p class="eyebrow">${teamEv(b)?(e.type==='Finale'?'Individual national champion':'Individual champion'):'Final'}</p><h2 class="champ">${flagHTML(win.p.country)}${esc(win.p.name)} wins ${how}</h2>
 <p class="lede">${fmtPar(win.tot)}${isCx(e)?'':' for the week'}${win.p.odds0?`, from ${oddsLabel(win.p.odds0)} at the start`:''}.${win.p.pay?` He takes ${fmt$(win.p.pay)}${win.p.pts?` and ${fmtPts(win.p.pts)} points`:''}.`:''}</p>
 <div class="podium">${step(top[1],2)}${step(top[0],1)}${step(top[2],3)}</div>${bon}
 <div class="stats">${low?`<div><b>${fmtPar(low.s-par)}</b><span>Low round: ${esc(low.r.p.name)}, R${low.i+1}</span></div>`:''}${best4?`<div><b>${fmtPar(best4.s-par)}</b><span>Best final round: ${esc(best4.r.p.name)}</span></div>`:''}${b.event.cut_line!==null&&b.event.cut_line!==undefined?`<div><b>${fmtPar(b.event.cut_line)}</b><span>Cut line</span></div>`:''}</div>
 ${allMine.length&&!teamEv(b)?`<h3>Your golfers</h3><div class="shop">${allMine.sort((a,c)=>(a.p.pos_n||999)-(c.p.pos_n||999)).map(line).join('')}</div>`:''}
 ${allOth.length&&!teamEv(b)?`<h3>Other managers</h3><div class="shop">${allOth.sort((a,c)=>(a.p.pos_n||999)-(c.p.pos_n||999)).map(line).join('')}</div>`:''}
</section>`;}
// A Double Up: no prize table, just the line.
// the Shootout's bonus holes, before it starts
function conPayHTML(e){const C=courseOf(e),nos=(r,k)=>conHoles(C,r).filter(c=>c.k===k).map(c=>c.h+1).join(' and ');
  return `<h3>${fmt$(conB(e))} bonus holes</h3><div class="scroll"><table class="tbl"><thead><tr><th>Contest</th><th>Round 1</th><th>Round 2</th></tr></thead><tbody>${['ctp','ld'].map(k=>`<tr><td>${conN(k)}</td><td>${nos(0,k)}</td><td>${nos(1,k)}</td></tr>`).join('')}</tbody></table></div><p class="muted small">Every hole listed pays ${fmt$(conB(e))} to the best tee shot, even if he misses the cut. It has to finish on the green, or in the fairway for the longest drive.</p>`;}
function duPayHTML(e){const t=dxFmt(e),f=e.fee;if(t===LMS)return lmsPayHTML(e);const N=SMALLF(t)?20:FIELD,pot=e.purse||(t==='Skins'?27*f:SMALLF(t)?18*f:t==='Par 3 Challenge'?Math.round(.4*N*f/100)*100:t==='Shootout'?Math.round(.3*N*f/100)*100:0);
  const ord=i=>{const n=i+1,x=['th','st','nd','rd'][n%10>3||[11,12,13].includes(n%100)?0:n%10];return n+x;};
  const share=k=>{const a=DX_SH[k],tt=a.reduce((x,y)=>x+y,0);return a.map(x=>Math.round(pot*x/tt/100)*100);};
  // rows: [from, to, prize text]
  let rows=[],note='';
  if(t==='Double Up'||t==='Triple Up'){const L=t==='Double Up'?(S().du_places||60):Math.round(N/3),m=t==='Double Up'?2:3;rows=[[0,L-1,fmt$(m*f)],[L,N-1,'Nothing']];note=`Ties at the line all get paid.`;}
  else if(t==='Winner Take All'){rows=[[0,0,fmt$(pot)],[1,N-1,'Nothing']];note='A playoff decides a tie for first.';}
  else if(t==='Par 3 Challenge'||t==='Shootout'){const k=t==='Par 3 Challenge'?15:10,p=share(k),back=t==='Shootout'?f:0,v=i=>fmt$(p[i]+back);
    const g=ui.payAll?p.map((x,i)=>[i,i]):[[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9]].concat(k>10?[[10,14]]:[]);
    rows=g.filter(([a])=>a<k).map(([a,b])=>[a,b,a===b?v(a):`${v(b)}\u2013${v(a)}`]);
    if(t==='Shootout'){const c=Math.ceil(N/2);rows.push([k,c-1,`${fmt$(f)} (entry back)`],[c,N-1,'Cut after round 1: nothing']);note='Survive the first-round cut (top half and ties) and your entry comes back; the top 10 also split the pot. Tied golfers share the money for the places they cover.';}
    else {rows.push([k,N-1,'Nothing']);note=`Tied golfers share the money for the places they cover. <b>Ace jackpot:</b> ${fmt$(p3Ace(e))} for every hole in one by a manager's golfer, on top of his prize.`;}}
  if(t==='Skins'){const nw=pot>20*f,u=pot/(nw?39:36),m=n=>fmt$(Math.round(n*u));
    return `<section class="sec paysec"><h2>Prize money</h2><p class="muted small">Skins: ${N} golfers, two rounds, 36 holes. Pot ${fmt$(pot)}.${nw?' <b>Win any skin and your entry comes back too.</b>':''}</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Hole result</th><th class="num">Prize</th></tr></thead><tbody>
 <tr><td>Win a hole outright</td><td class="num">${m(1)}</td></tr><tr><td>Win it after 1 tied hole</td><td class="num">${m(2)}</td></tr><tr><td>Win it after 2 tied holes</td><td class="num">${m(3)}</td></tr><tr><td>Each extra tied hole</td><td class="num">+${m(1)}</td></tr>${nw?`<tr><td>Last three holes</td><td class="num">Double, ${m(2)}</td></tr><tr><td>Any skin: entry back</td><td class="num">+${fmt$(f)}</td></tr>`:''}<tr><td>Holes still tied after the last</td><td class="num">To the lowest score</td></tr></tbody></table></div>
 <p class="muted small">The lowest score on a hole, alone, wins that hole's skin. If two or more tie for low, nobody wins it and its money carries to the next hole. Entry costs ${fmt$(f)}. Plus ${fmt$(S().ace_bonus)} for a hole in one.</p></section>`;}
  const tr=([a,b,v])=>`<tr><td>${a===b?ord(a):`${ord(a)}\u2013${ord(b)}`}</td><td class="num">${v}</td></tr>`;
  const more=t==='Par 3 Challenge'||t==='Shootout';
  return `<section class="sec paysec"><h2>Prize money</h2><p class="muted small">${esc(t)}: ${N}-golfer field, two rounds.${pot?` Pot ${fmt$(pot)}.`:''}</p>
 <div class="scroll"><table class="tbl"><thead><tr><th>Finish</th><th class="num">Prize</th></tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>${t==='Shootout'?conPayHTML(e):''}
 <p class="muted small">${note} Entry costs ${fmt$(f)}.${t==='Par 3 Challenge'?'':` Plus ${fmt$(S().ace_bonus)} for a hole in one.`}${more?` <button class="linkbtn" data-act="payAll">${ui.payAll?'Show fewer places':'Show every place'}</button>`:''}</p></section>`;}
const teamPayHTML=e=>{const T=Math.round(e.purse*(S().col_team_pct??.5));return `<h3>Team prize</h3><p class="muted small">Team purse ${fmt$(T)}, split between the five who played.</p><div class="scroll"><table class="tbl"><thead><tr><th>Team finish</th><th class="num">Team</th><th class="num">Each golfer</th></tr></thead><tbody>${TM_SHARE.map((x,i)=>`<tr><td>${ordS(i+1)}</td><td class="num">${fmt$(Math.round(T*x))}</td><td class="num">${fmt$(Math.round(T*x/5))}</td></tr>`).join('')}</tbody></table></div><h3>Individual prize</h3>`;};
// What each finishing place pays, so you know what you're playing for before you enter.
function payoutHTML(e){if(isD(e))return duPayHTML(e);const q=isQ(e),n=ui.preview&&ui.preview.eid===e.id?ui.preview.rows.length:0;
  const purse=q?qfBase(e.tour.slice(3))+S().qf_add*n:e.purse,paid=q?Math.floor(FIELD/3):PAYF.length;
  const base=PAYF.slice(0,paid),tot=q?base.reduce((a,b)=>a+b,0):1,pay=i=>Math.round(purse*base[i]/tot),pts=i=>Math.round((PTS[i]||3)*e.pm*10)/10;
  const groups=ui.payAll?Array.from({length:paid},(x,i)=>[i,i]):[[0,0],[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,14],[15,19],[20,29],[30,39]].concat(q?[]:[[40,49],[50,59]]).filter(([a])=>a<paid);
  const ord=i=>{const n=i+1,s=['th','st','nd','rd'][n%10>3||[11,12,13].includes(n%100)?0:n%10];return n+s;};
  const row=([a,b])=>`<tr><td>${a===b?ord(a):`${ord(a)}\u2013${ord(b)}`}</td><td class="num">${a===b?fmt$(pay(a)):`${fmt$(pay(b))}\u2013${fmt$(pay(a))}`}</td>${q?'':`<td class="num">${a===b?fmtPts(pts(a)):`${fmtPts(pts(b))}\u2013${fmtPts(pts(a))}`}</td>`}</tr>`;
  return `<section class="sec paysec"><h2>Prize money</h2><p class="muted small">${q?`Pot so far ${fmt$(purse)}; it grows ${fmt$(S().qf_add)} with every entry. The top ${paid} get paid.`:`${isCol(e.tour)?`Individual purse ${fmt$(purse)}. No cut: everyone plays all ${nR(e)} rounds and the top ${CUT} get paid.`:`Purse ${fmt$(purse)}. The top ${CUT} and ties make the cut and get paid.`}`}</p>${!q&&isCol(e.tour)?teamPayHTML(e):''}
 <div class="scroll"><table class="tbl"><thead><tr><th>Finish</th><th class="num">Prize</th>${q?'':'<th class="num">Points</th>'}</tr></thead><tbody>${groups.map(row).join('')}</tbody></table></div>
 <p class="muted small">${q?`Plus ${fmt$(S().qf_bonus)} each for most greens, most up and downs and the long drive, and ${fmt$(S().qf_ace)} for a hole in one (managers' golfers only).`:`Tied golfers share the money for the places they cover.${isCol(e.tour)?'':' Missing the cut pays nothing.'}${e.fee?` Entry costs ${fmt$(e.fee)}.`:''}`} <button class="linkbtn" data-act="payAll">${ui.payAll?'Show fewer places':'Show every place'}</button></p></section>`;}
async function loadPreview(e){
  if(isCx(e)){const {data}=await SB.from('golfers').select('id,name,country,college,stable,manager_id,sk,yr,tour,retired').in('tour',e.cx.tours).eq('retired',false).not('manager_id','is',null);ui.preview={eid:e.id,rows:(data||[]).filter(g=>cxIn(e,g)).map(g=>({g,how:'In'})).sort((a,b)=>ovr(b.g.sk)-ovr(a.g.sk))};return;}
  if(isQ(e)||isB(e)){const en=await SB.from('entries').select('golfer_id').eq('event_id',e.id).eq('status','in');const ids=(en.data||[]).map(x=>x.golfer_id);const gs=ids.length?await SB.from('golfers').select('id,name,country,college,stable,manager_id,sk,yr,tour').in('id',ids):{data:[]};const rows=(gs.data||[]).map(g=>({g,how:'Entered'}));rows.sort((a,b)=>ovr(b.g.sk)-ovr(a.g.sk));ui.preview={eid:e.id,rows};return;}
  const [gs,en]=await Promise.all([SB.from('golfers').select('id,name,country,college,stable,manager_id,sk,yr,enter_rule').eq('tour',e.tour).eq('retired',false).not('manager_id','is',null),SB.from('entries').select('golfer_id,status').eq('event_id',e.id)]);
  const st=new Map((en.data||[]).map(x=>[x.golfer_id,x.status]));
  const rows=(gs.data||[]).map(g=>{const s=st.get(g.id),auto=e.test||g.enter_rule==='all'||(g.enter_rule==='signature'&&['Major','Signature','Finale'].includes(e.type));return{g,how:s==='in'?'Entered':s==='out'?null:auto?'Entered automatically':null};}).filter(r=>r.how);
  rows.sort((a,b)=>ovr(b.g.sk)-ovr(a.g.sk));ui.preview={eid:e.id,rows};}
function previewHTML(e){const P=ui.preview&&ui.preview.eid===e.id?ui.preview.rows:null;
  return `<section class="sec"><h2>The field so far</h2>${!P?'<p class="muted">Loading…</p>':!P.length?'<p class="muted">No managers\u2019 golfers are in yet.</p>':`<div class="scroll"><table class="tbl"><thead><tr><th>Golfer</th><th>Roster</th><th class="num">Overall</th></tr></thead><tbody>${P.map(r=>`<tr class="${r.g.manager_id===D.user.id?'me':'now'}"><td>${flagHTML(r.g.country)}${esc(r.g.name)}${ageTag(r.g.yr,r.g.tour||e.tour)}${isCol(e.tour)?` <span class="muted small">${esc(r.g.college||'')}</span>`:''}${r.how==='Entered automatically'?' <span class="muted small">(auto)</span>':''}</td><td class="small">${esc(r.g.stable||'')}</td><td class="num">${Math.round(ovr(r.g.sk))}</td></tr>`).join('')}</tbody></table></div>`}
  <p class="muted small">${P?`${P.length} golfer${P.length===1?'':'s'} from managers\u2019 rosters so far. `:''}${isCx(e)?'':isT(e)?`Each roster\u2019s golfers here pair up into teams of ${S().tm_size||2} in the order they were entered.`:isM(e)?'No tour regulars: only these golfers play.':(isCol(e.tour)?(e.type==='Finale'?`The top ${TM_N} schools qualify by average points, with their best five each, plus the 6 best individuals from the rest.`:`When entries close, each school picks its best five from the golfers entered. ${TM_N} schools play, and any other managers' golfers play as individuals.`):`When entries close, tour regulars fill the rest of the ${FIELD} spots. Auto entries can still withdraw before then.`)}</p></section>`;}
async function loadStand(t,ss){const {data}=await SB.from('standings').select('pts,wins,earn,golfers(id,name,country,stable,manager_id,yr,tour,retired,cr)').eq('tour',t).eq('season',ss||(D.world?D.world.season:1)).order('pts',{ascending:false}).limit(250);ui.stand={t,s:ss||null,rows:data||[]};if(ui.view==='standings')render();}
/* ---------- World Ranking: Premier Tour points over the last four seasons, fading with age ---------- */
async function loadWR(force){if(ui.wrL||(ui.wrD&&!force&&Date.now()-ui.wrAt<5*60e3))return;ui.wrL=true;const {data,error}=await SB.rpc('world_ranking');ui.wrL=false;
  if(error)ui.wrErr=error.message;else{ui.wrD=data;ui.wrAt=Date.now();}if(['standings','player','golfer'].includes(ui.view))keepScroll(render);}
const wrOf=id=>ui.wrD&&(ui.wrD.rows||[]).find(x=>x.id===id);
function wrMove(x){if(x.p==null)return '<span class="wr-mv new">New</span>';const d=x.p-x.r;return d>0?`<span class="wr-mv up">\u25B2${d}</span>`:d<0?`<span class="wr-mv dn">\u25BC${-d}</span>`:'<span class="wr-mv">\u2013</span>';}
function wrHTML(){if(!ui.wrD&&!ui.wrL)setTimeout(()=>loadWR(),0);const rows=ui.wrD&&ui.wrD.rows||null,me=D.user.id,num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:1});
  return `<section class="sec stsec">${!rows?`<p class="muted">${ui.wrErr?esc(ui.wrErr):'Loading\u2026'}</p>`:!rows.length?'<p class="muted">No Premier Tour results yet.</p>':stList(rows.map(x=>({n:x.r,me:x.m===me,top:x.r===1,name:`${x.m===me?'':star(x.id)}${flagHTML(x.c)}<button class="linkbtn" data-act="${x.m===me?'golfer':'player'}" data-v="${x.id}">${esc(x.n)}</button> ${wrMove(x)}`,sub:`${x.m===me?'':esc(x.st||'Tour regular')+' \u00b7 '}${x.ev} event${x.ev===1?'':'s'}${x.w?` \u00b7 ${x.w} win${x.w===1?'':'s'}`:''}`,v:num(x.pts)})),{unit:'Points'})}
 <details class="pmore" data-k="wrh"${(ui.dOpen||{}).wrh?' open':''}><summary>How the ranking works</summary><p class="muted small">Premier Tour golfers only. Every Premier Tour event adds the season points a golfer earns there. This season and last count in full, two seasons ago counts half and three seasons ago a quarter, then they drop off. The arrows show places gained or lost since the last Premier Tour event. A relegated golfer drops off and gets his points back (if they haven't faded) when he's promoted again.</p></details></section>`;}
/* ---------- the Standings page: one thing at a time. Tours, World ranking and Team Cup across the top; under Tours one tour's own list, and nothing else.
   Your golfers show where they stand (or below a gap); all of them together, with their bonuses, are on News > Season and the Roster page. ---------- */
const ST_SHORT={jr:'Junior',col0:'College',p3:'Mini',p2:'Challenger',p1:'Premier',c2:'Senior Qual.',c1:'Champions'};
function stHead(cur,ss,on){return `<section class="intro evin"><h1>Standings</h1></section>${pTabs('stTop',on,[['t','Tours'],['w','World rank'],...(S().cup_on===false?[]:[['c','Team Cup']])])}`;}
// ranked rows: the first 25, then yours from further down; `line` puts a divider after a place
function stList(L,{unit,line,N=25}={}){const full=ui.stFull||L.length<=N+5,only=ui.stMine,M=L.filter(x=>x.me),show=only?M.map((x,i)=>({x,gap:0})):full?L.map(x=>({x})):L.slice(0,N).map(x=>({x})).concat(L.slice(N).filter(x=>x.me).map((x,i)=>({x,gap:!i})));
  const row=x=>`<li class="${x.me?'me':''}${x.top?' top':''}"><span class="stn">${x.n}</span>${x.open?`<button class="stw" data-act="stOpen" data-v="${esc(x.open)}" aria-expanded="${!!x.det}"><b>${x.name}</b><small>${x.sub}</small></button>`:`<span class="stw"><b>${x.name}</b><small>${x.sub}</small></span>`}<span class="stv"><b>${x.v}</b>${x.v2?`<small>${x.v2}</small>`:''}</span></li>${x.det?`<li class="stdet">${x.det}</li>`:''}`;
  return `<div class="sthd"><span>${M.length?`<button class="linkbtn" data-act="stMine">${only?'Show everyone':`Only mine (${M.length})`}</button>`:''}</span><span>${unit||''}</span></div><ol class="stl">${show.map(({x,gap})=>(gap?'<li class="gap" aria-hidden="true">\u2022 \u2022 \u2022</li>':'')+row(x)+(!only&&line&&line[x.n]&&x.last!==false?`<li class="cut"><span>${line[x.n]}</span></li>`:'')).join('')}</ol>
 ${only||L.length<=N+5?'':`<button class="btn sm" data-act="stFull">${ui.stFull?'Show fewer':`Show all ${L.length}`}</button>`}`;}
function stTour(cur,ss){const past=!!ss,S0=ss||cur,tours=past?pastTours(ss):TORDER_ON;let t=ui.tour&&ui.tour!=='all'&&tours.includes(ui.tour)?ui.tour:(G()&&!G().retired&&tours.includes(G().tour)?G().tour:'p1');ui.tour=t;
  const col=isCol(t),schools=t==='col0'&&S0>=7,team=schools&&ui.ct!=='i',nm=past?pastTourName(t,ss):T(t).name,rows=ui.stand&&ui.stand.t===t&&(ui.stand.s||null)===ss?ui.stand.rows:null;if(!rows&&!team)loadStand(t,ss);
  const seas=[];for(let i=cur;i>=1;i--)seas.push(`<option value="${i}"${i===S0?' selected':''}>Season ${i}</option>`);
  const head=`<section class="sec stpick"><div class="chips">${tours.map(x=>`<button class="stc" data-act="stour" data-v="${x}" aria-pressed="${t===x}">${past&&ss===1&&isCol(x)?pastTourName(x,ss):ST_SHORT[x]||T(x).name}</button>`).join('')}</div></section>`;
  const title=`<div class="sttl"><h2>${nm}</h2>${cur>1?`<label class="bkf stse"><span class="vh">Season</span><select id="stS" data-change="stS">${seas.join('')}</select></label>`:''}${schools?`<div class="cbtabs ptabs stct" role="group">${[['t','Schools'],['i','Golfers']].map(([k,l])=>`<button data-act="ct" data-v="${k}" aria-pressed="${(team?'t':'i')===k}">${l}</button>`).join('')}</div>`:''}</div>`;
  let body;if(team)body=teamStandHTML(S0,cur);
  else if(!rows)body='<p class="muted">Loading\u2026</p>';else if(!rows.length)body=`<p class="muted">${past?'No results on this tour that season.':'No finished events on this tour yet this season.'}</p>`;
  else{const n=rows.length,line={};if(!past){if(col)line[ZONE]=`Top ${ZONE}: seniors turn pro on the Challenger Tour, the rest on the Mini Tour`;else if(UP[t])line[ZONE]=`Top ${ZONE} go up to the ${T(UP[t]).name}`;if(DOWN[t]&&n>=FIELD*.8)line[n-ZONE]=`Bottom ${ZONE} go down to the ${T(DOWN[t]).name}`;}
    body=stList(rows.map((r,i)=>{const g=r.golfers,mineG=!!(g&&g.manager_id===D.user.id),b=past?0:seasonBonus(t,i+1);return {n:i+1,me:mineG,top:i===0,name:g?standName(g):'?',sub:[g?(col?`${ageOf(g.yr-(cur-S0))}${CLS[g.yr-(cur-S0)-Y.col]?' \u00b7 '+CLS[g.yr-(cur-S0)-Y.col]:''}`:`Age ${ageOf(g.yr-(cur-S0))}`):'',g&&g.stable&&!mineG?esc(g.stable):'',r.wins?`${r.wins} win${r.wins===1?'':'s'}`:'',past&&g&&g.tour!==t?`now ${nowWhere(g)==='Retired'||nowWhere(g)==='Coaching'?nowWhere(g).toLowerCase():'on '+nowWhere(g)}`:''].filter(Boolean).join(' \u00b7 '),v:fmtPts(r.pts),v2:past?fmt$(r.earn):b&&g&&g.manager_id?`${fmt$(b)} bonus`:''};}),{unit:'Points',line});}
  const foot=past?(team||!rows||!rows.length?'':'<p class="muted small stfoot">Final standings, with prize money won on this tour that season. Ages are as they were then.</p>'):team?'':`<details class="pmore" data-k="sth"${(ui.dOpen||{}).sth?' open':''}><summary>Bonuses and how the season ends</summary>${bonusLadder(t)}<p class="muted small">The season ends at midnight after Sunday's Finale (New York time). Season bonuses are paid to managed golfers by where they finish, everyone ages a year, and golfers move up and down between the tours.</p></details><p class="stfoot"><button class="linkbtn" data-act="stMy">See all my golfers' places and bonuses</button></p>`;
  return stHead(cur,ss,'t')+head+`<section class="sec stsec">${title}${body}${foot}</section>`;}
const standName=g=>`${g.manager_id===D.user.id?'':star(g.id)}${flagHTML(g.country)}<button class="linkbtn" data-act="${g.manager_id===D.user.id&&!g.retired?'golfer':'player'}" data-v="${g.id}">${esc(g.name)}</button>`;
const pastTours=ss=>ss===1?['jr','col0','col1','col2','p3','p2','p1','c2','c1']:TORDER_ON;
const pastTourName=(t,ss)=>ss===1&&t==='col0'?'Atlantic College Circuit':T(t).name;
function nowWhere(g){if(!g)return '';if(g.retired)return g.cr?'Coaching':'Retired';return isCol(g.tour)?'College':T(g.tour).name;}


/* ---------- watching a golfer: the hole map, played on the clock ---------- */
// The server reveals each hole when it's reached on the clock. Live, we animate each new hole as it arrives;
// tapping a hole on the scorecard replays it.
// the holing-out line in the commentary says what it was for: "Taps in for par."
function holedFor(text,sc,par){if(sc===undefined||sc===null)return text;const d=sc-par,t=String(text).replace(/[.!]\s*$/,'');
  return `${t} ${sc===1?'for a hole in one!':d<=-3?'for albatross!':d===-2?'for eagle!':d===-1?'for birdie.':d===0?'for par.':d===1?'for bogey.':d===2?'for double bogey.':d===3?'for triple bogey.':`for a ${sc}.`}`;}
const SCORE_NAMES={'-3':'Albatross','-2':'Eagle','-1':'Birdie','0':'Par','1':'Bogey','2':'Double bogey','3':'Triple bogey'};
// each shot: a short swing by the golfer, then the ball's flight
const swingMs=s=>s.k==='full'?1500:s.k==='chip'?1000:s.k==='putt'?850:s.k==='drop'||s.k==='pick'?0:450;
// real-ish hang times: a drive is in the air ~4-5 s, a wedge ~3 s, a chip ~2 s; putts roll for 1-2.5 s
const flightMs=s=>{const d=dist(s.from,s.to);return s.k==='full'||s.k==='chip'?airMs(s)+rollOf(s).ms:s.k==='putt'?(d<1.2?950:Math.min(6000,650+1250*Math.sqrt(d))*rollOf(s).k):s.k==='drop'?500:700;};
const shotDur=s=>swingMs(s)+flightMs(s);
// the pace between shots: a moment over the ball, then a moment to see where it finished (shorter for a tap-in)
const tapIn=s=>s.k==='putt'&&dist(s.from,s.to)<1.2;
// (a hole shared by two has slightly shorter pauses, but every swing and every roll plays at its natural speed; `v` marks a shot from joinShots)
const preMs=(s,tee)=>(s.k==='drop'||s.k==='pick'?250:tapIn(s)?300:tee?1100:s.v?600:700)/(s.v||1),restMs=s=>(s.v?(s.holed?1100:s.k==='drop'?450:tapIn(s)?500:s.rl?500:850):s.holed?1300:s.k==='drop'?700:s.rl?650:1000)/(s.v||1),POSTMS=1700;
// how far through the swing (0-1) and the flight (0-1) a shot is, from its overall progress t
const shotPhase=(s,t)=>{const sw=swingMs(s),tot=sw+flightMs(s),ms=t*tot;return {sw:sw?Math.min(1,ms/sw):1,f:Math.max(0,Math.min(1,(ms-sw)/(tot-sw)))};};
const hkey=(r,h)=>r*18+h;
function watchHTML(b,e){if(!ui.watch)return '';const p=b.players.find(x=>x.id===ui.watch);if(!p)return '';const A=ui.anim||{};
  return `<section class="round" id="watchBox"><div>
  <div class="holebar"><span><b id="hTitle">${esc(p.name)}</b></span><span id="hMeta"></span><span class="wind"><i id="windArrow">↑</i><span id="windTxt"></span></span></div>
  <div class="cvw"><canvas id="cv" aria-label="The hole being played"></canvas><div class="shud" id="shud" hidden></div><div class="conS" id="conS" hidden></div><div class="wend" id="wEnd" hidden></div></div><div id="cupNow"></div>
  <div class="ctrl"><button class="btn sm" data-act="wPause" id="pauseBtn">${A.paused?'Play':'Pause'}</button>${[1,2,4].map(s=>`<button class="btn sm${(A.speed||1)===s?' on':''}" data-act="wSpeed" data-v="${s}">${s}×</button>`).join('')}<span class="sp"></span><button class="btn sm" data-act="w3d" id="w3dBtn">${ui.w3d?'Map':'3D'}</button><button class="btn sm${A.live!==false?' on':''}" data-act="wLive">Live</button><button class="btn sm" data-act="wStop">Close</button></div>
 </div><div>
  <div class="status"><span class="lab">${flagHTML(p.country)}${esc(p.name)}</span><span class="tag" id="posTag"></span><span class="tag" id="withTag" hidden></span><span class="tag" id="moodTag"></span><span id="runTag"></span></div>
  <div class="feed" id="feed" aria-live="polite"></div>
  <div id="wcard"></div>
  <p class="muted small">He plays a hole every ${Math.round(rmin(e)*60/18)} seconds${isW(e)&&lmin(e)<rmin(e)?` in the matches and every ${Math.round(lmin(e)*60/18)} in rounds 3 and 4`:lmsGrp(e)?`, and the last three play the last two holes together`:lmin(e)>rmin(e)?` (${Math.round(lmin(e)*60/18)} in rounds 3 and 4, when golfers play in twos)`:''}. While you watch live, the leaderboard waits for him to finish each hole. Tap a score to replay that hole.</p>
 </div></section>`;}
// what he made on a hole, from the shots themselves (a drop is a stroke; a pick-up is a 10)
const madeOn=x=>{const S=x.own||x.shots,l=S[S.length-1];return !l?null:l.k==='pick'?10:l.holed?S.length:null;};
const nameIn=id=>{const B=ui.board||ui.raw,p=B&&(B.players||[]).find(q=>q.id===id);return p?p.name:'';};
// his scorecard, only as far as it may be shown: up to the hole he has finished in the view, or on a replay, the board
function watchScores(){const b=ui.board,p=b&&b.players&&b.players.find(x=>x.id===ui.watch),A=ui.anim,S=p?(p.scores||[]).map(r=>r.slice()):[];
  if(!ui.fplay&&A)for(const x of (ui.feed||[]).slice().sort((a,c)=>hkey(a.round,a.hole)-hkey(c.round,c.hole))){const v=madeOn(x);if(v===null||isPo(x)||hkey(x.round,x.hole)>(A.shown??-1))continue;while(S.length<=x.round)S.push([]);if(x.hole<=S[x.round].length)S[x.round][x.hole]=v;}
  return A&&A.live!==false?S.map((r,i)=>r.filter((_,j)=>hkey(i,j)<=(A.shown??-1))):S;}
const evA=()=>D.events.find(q=>q.id===ui.ev)||ui.board&&ui.board.event||ui.raw.event;
// Live, each hole starts at its own second on the server's clock and plays at normal speed. A long hole may run a few seconds
// into the next one, and a short one makes it up; only someone three holes behind (or back from another tab) is moved on.
function syncAnim(jump){
  if(!ui.fplay&&ui.feedOf!==ui.ev+ui.watch)return; // still loading the golfer just picked: never play the last one's shots under his name
  const e=evA(),raw=ui.raw&&ui.raw.event,fin=(raw&&raw.id===ui.ev?raw:e).status==='final',now=srvNow(),
    F=(ui.feed||[]).filter(x=>fin||holeAt(e,hkey(x.round,x.hole))<=now).sort((a,b)=>hkey(a.round,a.hole)-hkey(b.round,b.hole)),last=F[F.length-1];
  let A=ui.anim;const catchUp=()=>{beginHole(last,true);if(fin)ui.anim.shown=hkey(last.round,last.hole);else seekA(Math.min(isPo(last)?12e4:holeMs(e,hkey(last.round,last.hole)),now-holeAt(e,hkey(last.round,last.hole))));};
  if(!A||A.gid!==ui.watch){A=ui.anim={gid:ui.watch,speed:1,paused:false,live:true,cur:null,phase:'idle',feed:[],trail:[],cam:null,cardR:null};
    if(last)catchUp();else{A.feed=[{text:'He hasn’t teed off yet. His first hole appears here as he plays it.',cls:''}];}}
  else if(!A.live||!last)return;
  else if(!A.cur||jump)catchUp();
  else if(A.phase==='idle'){const k=hkey(A.cur.round,A.cur.hole),nx=F.find(x=>hkey(x.round,x.hole)>k);if(nx){if(nthK(e,hkey(last.round,last.hole))-nthK(e,k)>3)catchUp();else if((lmsGrp(e)&&nx.hole>=LMS_G&&!nx.sc||cupDuo(e)&&nx.round>0&&!nx.sc)&&(lmsGrp(e)||isB2(ui.raw)||nx.round===1&&!(ui.raw&&ui.raw.cup&&ui.raw.cup.r2))&&now-holeAt(e,hkey(nx.round,nx.hole))<12e3){if(now-(ui.r2at||0)>1500){ui.r2at=now;pollBoard();}}else beginHole(nx);}}
}
// run a hole forward without drawing it, to join it where it has got to
function seekA(ms){const A=ui.anim;ROLLH=A.h;A.quiet=true;for(let t=0;t<ms&&A.phase!=='idle';t+=50)stepA(50);A.quiet=false;paintSide();}
function beginHole(x,first){const A=ui.anim,e=D.events.find(q=>q.id===ui.ev)||ui.board.event,h=courseOf(e).holes[isPo(x)?holesIn(e)-1:x.hole];
  A.cur=x;A.h=h;A.si=0;A.t=0;A.w=0;A.trail=[];A.cam=null;A.phase=x.shots.length?'shot':'idle';A.cardR=x.round;A.pre=x.shots.length?preMs(x.shots[0],true):0;
  if(first){A.feed=[];A.shown=hkey(x.round,x.hole)-1;}
  feedA(isPo(x)?`Playoff, extra hole ${x.hole+1}: the ${ordS(hnum(e,holesIn(e)-1))} again. Par ${h.par}, ${h.len} yards.`:`${ui.fplay?'Hole':`Round ${x.round+1}, hole`} ${hnum(e,x.hole)}. Par ${h.par}, ${h.len} yards.`,'big');paintHUD();paintSide();}
function feedA(text,cls){const A=ui.anim;A.feed.push({text,cls:cls||''});if(A.feed.length>6)A.feed.shift();paintFeed();}
function paintFeed(){const el=document.getElementById('feed');if(!el||!ui.anim)return;const f=ui.anim.feed;el.innerHTML=f.map((x,i)=>`<p class="${x.cls}${i===f.length-1?' now':''}">${esc(x.text)}</p>`).join('');}
const windIn=r=>{const W=ui.board&&ui.board.wind;return W&&(W[r]||(isPo({round:r})?W[W.length-1]:null));};
function paintHUD(){const A=ui.anim,x=A&&A.cur;if(!x||!document.getElementById('hTitle'))return;
  document.getElementById('hTitle').textContent=ui.fplay?`Hole ${x.hole+1} of 3`:isPo(x)?`Playoff · Hole ${x.hole+1}`:`R${x.round+1} · Hole ${hnum(evA(),x.hole)}`;document.getElementById('hMeta').textContent=`Par ${A.h.par}, ${A.h.len} yards`;
  const w=windIn(x.round);if(w){document.getElementById('windArrow').style.transform=`rotate(${w.dir}rad)`;document.getElementById('windTxt').textContent=`${Math.round(w.mph)} mph`;}}
function wcardHTML(course,scores,R){const half=(a,label)=>{const hs=course.holes.slice(a,a+9),done=scores.length>=Math.min(a+9,course.holes.length),cur=ui.anim&&ui.anim.cur;
    return `<div class="scroll"><table class="card"><tr><th>Hole</th>${hs.map((h,i)=>`<th>${(a+i+(course.st||0))%18+1}</th>`).join('')}<th>${label}</th></tr>
    <tr><td>Par</td>${hs.map(h=>`<td>${h.par}</td>`).join('')}<td>${sum(hs.map(h=>h.par))}</td></tr>
    <tr><td>Score</td>${hs.map((h,i)=>{const s=scores[a+i];if(s===undefined)return'<td></td>';const d=s-h.par,on=cur&&cur.round===R&&cur.hole===a+i;return `<td class="${d<=-2?'eg':d===-1?'bd':d===1?'bg':d>=2?'db':''}" data-act="wHole" data-v="${R}-${a+i}" style="cursor:pointer${on?';outline:2px solid var(--flag)':''}"><s>${s}</s></td>`}).join('')}<td><b>${done?sum(scores.slice(a,a+9)):''}</b></td></tr></table></div>`};
  return `<div class="cards">${course.holes.length>9?half(0,'Out')+half(9,'In'):half(0,'Total')}</div>`;}
function paintSide(){const A=ui.anim,el=document.getElementById('wcard');if(!A||!el)return;paintNow();const e=D.events.find(q=>q.id===ui.ev)||ui.board.event,sc=watchScores();
  const rounds=sc.map((r,i)=>i).filter(i=>sc[i]&&sc[i].length),R=A.cardR!==null&&A.cardR!==undefined&&!(A.cardR>=nR(e))?A.cardR:rounds[rounds.length-1]||0;
  el.innerHTML=(rounds.length>1?`<div class="ctrl">${rounds.map(i=>`<button class="btn sm${i===R?' on':''}" data-act="wRound" data-v="${i}">R${i+1}: ${sum(sc[i])}</button>`).join('')}</div>`:'')+wcardHTML(courseOf(e),A.live?(sc[R]||[]).filter((s,j)=>hkey(R,j)<=(A.shown??-1)):(sc[R]||[]),R);
  const pt=document.getElementById('posTag');if(pt)pt.textContent=ui.posMap&&ui.posMap.get(ui.watch)||'';
  const wt=document.getElementById('withTag'),cg=A.cur&&cupVs(ui.watch,A.cur.round);if(wt&&cg){wt.hidden=true;}else if(wt){const o=(A.cur&&A.cur.with||[]).filter(id=>id!==ui.watch);wt.textContent=o.length?(isPo(A.cur)?'Playoff with ':'Playing with ')+o.map(id=>{const q=nameIn(id),z=!isPo(A.cur)&&ui.posMap&&ui.posMap.get(id);return q+(z?` (${z})`:'');}).join(', '):'';wt.hidden=!o.length;}
  const x=A.cur,mt=document.getElementById('moodTag');if(mt)mt.textContent=x&&x.mood!==null&&x.mood!==undefined?moodWord(x.mood):'';
  const rt=document.getElementById('runTag');if(rt)rt.innerHTML=x&&x.run>=2?'<span class="tag hot">Hot streak</span>':x&&x.run<=-2?'<span class="tag">Gone cold</span>':'';
  const pb=document.getElementById('pauseBtn');if(pb)pb.textContent=A.paused?'Play':'Pause';
  paintFeed();}
function totThrough(r,h){const e=D.events.find(q=>q.id===ui.ev)||ui.board.event,pars=courseOf(e).holes.map(x=>x.par),sc=watchScores();let t=0;
  sc.forEach((rd,i)=>{if(i>r)return;rd.forEach((s,j)=>{if(i<r||j<=h)t+=s-pars[j];});});return t;}
function endHoleA(){const A=ui.anim,x=A.cur,s=madeOn(x)??(watchScores()[x.round]||[])[x.hole];A.shown=Math.max(A.shown??-1,hkey(x.round,x.hole));
  if(isPo(x)&&x.sc){const v=Object.values(x.sc),m=Math.min(...v),on=x.with.filter(id=>x.sc[id]===m),off=x.with.filter(id=>x.sc[id]!==m);feedA(on.length===1?`${nameIn(on[0])} wins the playoff!`:`Still level${off.length?`, but ${off.map(nameIn).join(' and ')} ${off.length>1?'are':'is'} out`:''}. Back to the ${ordS(hnum(evA(),holesIn(evA())-1))} tee.`,'big');}
  else{  if(s!==undefined&&s!==null){const d=s-A.h.par,t=totThrough(x.round,x.hole);const g=cupVs(ui.watch,x.round);if(g)feedA(`${SCORE_NAMES[d]||'A '+s} for ${g.us.map(i=>lastN(nameIn(i))).join(' and ')}.`,'big');else if(isW(evA()))feedA(`${SCORE_NAMES[d]||'A '+s}.`,'big');else feedA(`${SCORE_NAMES[d]||'A '+s}. He is ${t===0?'level par':fmtPar(t)}${x.round?isCx(evA())?' overall':' for the week':''} through ${x.hole+1}.`,'big');}
    (x.with||[]).filter(id=>id!==ui.watch&&x.sc[id]).forEach(id=>feedA(`${sideN(x,id)}: ${(SCORE_NAMES[x.sc[id]-A.h.par]||'a '+x.sc[id]).toLowerCase()}.`));
    const g=cupVs(ui.watch,x.round),a=g&&x.sc&&x.sc[ui.watch],o=g&&x.sc&&x.sc[g.them[0]];if(a&&o&&g.m&&x.hole<g.m.thru)feedA(`${a===o?'The hole is tied':`${(a<o?g.us:g.them).map(i=>lastN(nameIn(i))).join(' and ')} ${(a<o?g.us:g.them).length>1?'win':'wins'} the hole`}. ${g.m.up?`${(g.m.up>0?g.us:g.them).map(i=>lastN(nameIn(i))).join(' and ')} ahead by ${Math.abs(g.m.up)}`:'The match is tied'}.`,'big');}
  A.phase='post';A.w=0;paintSide();if(ui.fplay)fPaint();else if(A.live&&!A.quiet)letBoardOn();}
function fitCanvas(){const cv=document.getElementById('cv');if(!cv)return;const dpr=Math.min(2,window.devicePixelRatio||1),r=cv.getBoundingClientRect();cv.width=Math.max(200,Math.round(r.width*dpr));cv.height=Math.max(250,Math.round(r.height*dpr));if(ui.anim)ui.anim.cam=null;}
function camFor(A,green,cv){cv=cv||document.getElementById('cv');const W=cv.width,H=cv.height,h=A.h;
  if(green)return{x:h.green[0],y:h.green[1],s:Math.min(W,H)/110};const b=h.box;return{x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,s:Math.min(W/(b[2]-b[0]),H/(b[3]-b[1]))};}
let rafOn=false,lastTs=0;
function startLoop(){fitCanvas();paintHUD();paintSide();if(!rafOn){rafOn=true;lastTs=performance.now();requestAnimationFrame(frame);}}
// move the hole on by dt ms: over the ball, the shot, a look at the result, and a moment at the end of the hole
function stepA(dt){const A=ui.anim,sh=A.cur.shots[A.si];
  if(A.phase==='shot'){if(A.pre>0){A.pre-=dt;return;}A.t+=dt*(sh.v||1)/shotDur(sh);if(A.t>=1){A.t=1;if(sh.alt)feedA(altLine(sh));feedA(shotLine(sh));A.trail.push(sh);A.phase='wait';A.w=0;}}
  else if(A.phase==='wait'){A.w+=dt;if(A.w>restMs(sh)){A.si++;if(A.si>=A.cur.shots.length){A.si=A.cur.shots.length-1;endHoleA();}else{A.phase='shot';A.t=0;A.pre=preMs(A.cur.shots[A.si]);}}}
  else if(A.phase==='post'){A.w+=dt;if(A.w>POSTMS){A.phase='idle';if(!A.quiet){if(ui.fplay)firstDone();else if(A.live){syncAnim();if(ui.anim.phase==='idle')letBoardOn();}}}}}
// the shot in words, with who hit it when partners share a ball
// a scramble: both partners hit and the better ball is played. The view shows the better one; `alt` is where the other finished (events before Dec 27 2026 didn't keep it)
const isScr=x=>!!(x&&x.sc&&x.round===2&&isB2(ui.board)),altLine=sh=>`${lastN(nameIn(sh.alt.by))}: ${sh.alt.k==='full'?sh.alt.text.replace(/^.*? off the tee, |^.*? from \d+ yards?\. /,'').replace(/ (It dies into|The slope takes)[^.]*\./,''):sh.alt.text}`;
const scrLine=(sh,mv)=>{const A=ui.anim;if(!isScr(A.cur)||sh.k==='drop'||sh.k==='pick')return '';if(sh.alt)return mv?`<p>${esc(altLine(sh))}</p>`:`<p><b>Playing ${esc(lastN(nameIn(sh.by)))}\u2019s ball</b></p>`;return A.cur.shots.some(s=>s.alt)||tapIn(sh)?'':'<p>Both hit. This is the better ball.</p>';};
function shotLine(sh){const A=ui.anim,wh=sh.by&&ui.board&&(ui.board.players||[]).find(p=>p.id===sh.by);return (wh?lastN(wh.name)+': ':'')+(sh.holed?holedFor(sh.text,A.cur.sc&&sh.by?A.cur.sc[sh.by]:madeOn(A.cur),A.h.par):sh.text);}
// what he's hitting, as the caddie would put it
function clubOf(sh,h){const t=sh.text||'',m=t.match(/^(Driver|\d-wood|Hybrid|\d-iron|Pitching wedge|Gap wedge|Wedge)\b/i),l=lieAt(h,sh.from),d=dist(sh.from,h.pin);
  return sh.k==='putt'?'Putter':sh.k==='drop'?'Penalty drop':sh.k==='pick'?'Picks up':m?m[1]:sh.k==='chip'?(l==='sand'?'Bunker shot':d>20?'Pitch':'Chip'):/^Punch/.test(t)?'Punch out':'';}
const LIEN={tee:'on the tee',fairway:'in the fairway',rough:'in the rough',sand:'in the bunker',ob:'out of bounds',trees:'in the trees',fescue:'in the long grass',fringe:'on the fringe',green:'on the green',water:'in the water'};
const farTxt=(d,g)=>g||d<20?`${Math.max(d<.02?0:1,Math.round(d*3))} ft`:`${Math.round(d)} yds`;
// how far the shot has gone so far; it always finishes on the number in the commentary
function goneTxt(sh,f){if(sh.k==='drop'||sh.k==='pick'||f<=0)return '';const D=dist(sh.from,sh.to);if(D<.35)return '';const m=(sh.text||'').match(/off the tee, (\d+) yards/),d=dist(sh.from,shotAt(sh,f))*(m?+m[1]/D:1);return sh.k==='putt'?`${Math.round(d*3)} ft`:`${Math.round(d)} yds`;}
// the card in the corner of the 3D view: shot, par, distance to the hole, club, then what happened
let shudH='';
function paintShud(){const el=document.getElementById('shud'),A=ui.anim;if(!el)return;if(!ui.w3d||(C3&&C3.fail)||!A||!A.cur){if(!el.hidden)el.hidden=true;return;}
  const h=A.h,sh=A.cur.shots[A.si],mv=A.phase==='shot',P=mv?shotPhase(sh,A.t):{f:1},p=mv?(P.f>0?shotAt(sh,pathF(sh,P.f)):sh.from):sh.to,done=A.phase==='post'||A.phase==='idle',d=dist(p,h.pin),lie=lieAt(h,sh.from),wh=sh.by&&ui.board&&(ui.board.players||[]).find(q=>q.id===sh.by);
  let H=`<div class="sh1"><b>${done?`Hole ${isPo(A.cur)||ui.fplay?A.cur.hole+1:hnum(evA(),A.cur.hole)}`:sh.k==='drop'?'Penalty':sh.k==='pick'?'Picks up':wh?esc(lastN(wh.name)):'Shot '+(sh.n||A.si+1)}</b><span>${!done&&wh?ordS(sh.n||A.si+1)+' shot':'Par '+h.par}</span></div>`;
  if(done){const v=madeOn(A.cur),e=evA(),k=nxK(e,hkey(A.cur.round,A.cur.hole)),left=!ui.fplay&&A.live&&A.phase==='idle'&&e.status!=='final'&&k!==18*nR(e)&&(ui.feed||[]).some(x=>hkey(x.round,x.hole)===k)?Math.ceil((holeAt(e,k)-srvNow())/1000):0;
    H+=A.cur.sc?`${A.cur.with.map(id=>`<div class="sh3"><span>${esc(sideN(A.cur,id,1))}</span><b>${A.cur.sc[id]?SCORE_NAMES[A.cur.sc[id]-h.par]||'A '+A.cur.sc[id]:''}</b></div>`).join('')}${left>0?`<p>Next hole in ${left}</p>`:''}`:`<div class="sh2">${v?SCORE_NAMES[v-h.par]||'A '+v:'Done'}</div>${isL(e)&&A.live&&A.phase==='idle'&&e.status!=='final'&&A.cur.hole<17?left>0?`<p><b>He’s through!</b></p>`:'<p>Is he safe? Waiting for the others</p>':''}${left>0?`<p>Next hole in ${left}</p>`:''}`;}
  else{const inn=sh.holed&&!mv;H+=`<div class="sh2">${inn?'In the hole':`${farTxt(d,lie==='green'||sh.k==='putt')}<small>to hole</small>`}</div>`;
    const c=clubOf(sh,h);if(mv){if(c)H+=`<p><b>${c}</b>${sh.k==='drop'||sh.k==='pick'?'':' '+(LIEN[lie]||'')}</p>`;if(wh&&!sh.n)H+=`<p>${esc(lastN(wh.name))} to hit</p>`;}else H+=`<p>${esc(shotLine(sh))}</p>`;H+=scrLine(sh,mv);}
  {const g=!ui.fplay&&cupVs(ui.watch,A.cur.round);if(g)H+=`<p class="shv">${A.cur.sc&&done?'':`against ${esc(g.vs)}<br>`}<b>${g.txt||'Match just starting'}</b></p>`;}
  if(el.hidden)el.hidden=false;if(H!==shudH||!el.firstChild){shudH=H;el.innerHTML=H;}}
// over to the playoff, following your own golfer if he's in it
function watchPo(){const po=ui.raw&&ui.raw.po;if(!po)return;const id=po.ids.find(x=>mine().some(g=>g.id===x))||po.ids[0];ui.watch=id;ui.anim=null;loadWatch().then(()=>{syncAnim();render();const v=document.getElementById('watchBox');if(v)v.scrollIntoView({block:'start'});});}
// still watching an event live that hasn't had its final result yet
const watchingOn=()=>{const A=ui.anim;return !!(ui.view==='board'&&ui.watch&&!ui.fplay&&A&&A.live!==false&&!A.paused&&ui.raw&&ui.raw.event&&ui.raw.event.status!=='final');};
// when he has no more holes to play: how he did, over the last picture (his final place once the result is in)
let wendH='';
function paintEnd(){const el=document.getElementById('wEnd'),A=ui.anim,b=ui.board;if(!el)return;let H='';
  if(!ui.fplay&&A&&A.live&&A.phase==='idle'&&A.cur&&b&&b.players&&b.event){const e=evA(),p=b.players.find(x=>x.id===ui.watch),k=hkey(A.cur.round,A.cur.hole),fin=b.event.status==='final',N=18*nR(e),end=k>=lastK(e),po=b.po,inPo=po&&po.ids.includes(ui.watch);
    if(p&&po&&!fin&&!inPo&&(end||p.cut)){A.poT??=srvNow()+8e3;const s=Math.ceil((A.poT-srvNow())/1000);if(s<=0){A.poT=Infinity;setTimeout(watchPo,0);return;}
      H=`<small>${esc(p.name)} is finished</small><b>Playoff!</b><p>${po.ids.map(id=>esc(nameIn(id))).join(' v ')}</p><div><button class="btn sm primary" data-act="poWatch">Watch the playoff${isFinite(s)?` (${s})`:''}</button></div>`;}
    else if(p&&inPo&&!fin&&end){const sc=k>=N&&A.cur.sc,m=sc&&Math.min(...Object.values(sc)),on=sc?A.cur.with.filter(id=>sc[id]===m):po.ids,t=holeAt(e,nxK(e,k)),s=isFinite(t)?Math.ceil((t-srvNow())/1000):0;
      H=on.length>1?`<small>${k<N?'Level after '+nR(e)+' rounds':'Still level'}</small><b>${k<N?'Playoff!':'Again!'}</b><p>${on.map(id=>esc(nameIn(id))).join(' v ')}</p><p class="wwait">Back to the ${ordS(hnum(e,holesIn(e)-1))}${s>0?` in ${s}`:''}</p>`:`<small>Playoff over</small><b>${esc(nameIn(on[0]))} wins!</b><p class="wwait">Adding up the final results\u2026</p>`;}
    else if(p&&!fin&&!p.cut&&!end&&k>=18&&nxK(e,k)%18===0&&pairsOn(e)&&brk(e)&&holeAt(e,nxK(e,k))>srvNow()-4e3){// between rounds: who he goes out with, before they tee off
      const r=nxK(e,k)/18,m=mateOf(p.id,r),s=Math.max(0,Math.ceil((holeAt(e,nxK(e,k))-srvNow())/1000)),at=id=>{const z=ui.posMap&&ui.posMap.get(id);return z?` <small>${esc(z)}</small>`:'';},ready=(ui.raw&&ui.raw.vis||[])[r-1]>=18;
      H=`<small>${r===nR(e)-1?'The final round':'Round '+(r+1)}</small><b>${ready?'Pairing':'Making the pairings\u2026'}</b>${ready?`<p>${esc(p.name)}${at(p.id)}</p>${m?`<p>${esc(nameIn(m))}${at(m)}</p>`:'<p>plays on his own</p>'}`:''}<p class="wwait">${s>0?`On the 1st tee in ${s}`:'On the 1st tee'}</p>`;}
    else if(p&&isL(e)){H=lmsEndHTML(b,e,p,k,fin,A);if(H===null)return;}
    else if(p&&isB2(b)&&(A.cur.hole===17||isPo(A.cur))){H=cbEndHTML(b,e,p,Math.min(4,A.cur.round),fin);}
    else if(p&&(end||p.cut)&&!(ui.feed||[]).some(x=>hkey(x.round,x.hole)>k)){const pars=courseOf(e).holes.map(h=>h.par),par=q=>(q.scores||[]).reduce((a,r)=>a+r.reduce((c,v,i)=>c+v-pars[i],0),0),cup=isW(e),win=!cup&&fin&&b.players.find(q=>q.pos_n===1),won=win&&win.id===p.id,money=(Number(p.pay)||0)+(p.managed&&!e.test?aceBon(e.tour,acesIn(p)):0)+((p.extra&&Number(p.extra.tpay))||0),nx=p.cut&&!fin&&b.players.find(q=>q.mine&&!q.cut&&q.id!==p.id),now=!fin&&!p.cut&&!cup&&ui.posMap&&ui.posMap.get(p.id);
      const sk=isSk(e)&&skinTab(b,e),ks=sk&&sk.of(p.id);
      H=`<small>${esc(p.name)}</small><b>${sk?(ks.n?skN(ks.n):'No skins'):p.cut?'Missed the cut':won?(po?'He won the playoff!':'He won it!'):fin&&inPo?'Lost the playoff':fin&&!cup?`Finished ${esc(p.pos||'')}`:'Round over'}</b><p>${fmtPar(par(p))}${fin&&money&&!cup?` \u00b7 ${fmt$(money)}`:sk&&ks.v?` \u00b7 ${fmt$(ks.v)}`:''}${now&&!sk?` \u00b7 ${esc(now.replace(/ at .*$/,''))} for now`:''}</p>${win&&!won&&!sk?`<p>Won by ${esc(win.name)} at ${fmtPar(par(win))}</p>`:''}${!fin&&!p.cut?'<p class="wwait">Adding up the final results\u2026</p>':`<div>${nx?`<button class="btn sm primary" data-act="watch" data-v="${nx.id}">Watch ${esc(nx.name)}</button>`:''}<button class="btn sm${nx?'':' primary'}" data-act="wDone">${fin?'See the full result':'See the leaderboard'}</button></div>`}`;}}
  if(H!==wendH||(H&&!el.firstChild)){wendH=H;el.innerHTML=H;}if(el.hidden!==!H)el.hidden=!H;const sh=document.getElementById('shud');if(H&&sh&&!sh.hidden)sh.hidden=true;}
// the yards ticking up beside the ball as it flies
function drawGone(c,W,H,x,y,u,txt){if(!txt)return;c.save();c.font=`700 ${Math.round(u*3.3)}px 'Barlow Condensed','Arial Narrow',sans-serif`;c.textBaseline='middle';c.lineJoin='round';const w=c.measureText(txt).width,r=x+u*1.6+w<W-u?1:-1;x=Math.max(u,Math.min(W-u-w,r>0?x+u*1.6:x-u*1.6-w));y=Math.max(u*2,Math.min(H-u*2,y-u*1.2));c.lineWidth=u*.5;c.strokeStyle='rgba(10,24,17,.85)';c.fillStyle='#fff';c.textAlign='left';c.strokeText(txt,x,y);c.fillText(txt,x,y);c.restore();}
function frame(ts){const A=ui.anim;if((ui.view!=='board'&&!(ui.fplay&&ui.view==='first'))||!ui.watch||!A||!document.getElementById('cv')){rafOn=false;return;}
  const gap=ts-lastTs,dt=A.paused?0:Math.min(250,gap)*A.speed;lastTs=ts;ROLLH=A.h;
  if(gap>4000&&!A.paused&&A.live&&!ui.fplay&&A.cur){syncAnim(true);ROLLH=A.h;}// back from another tab: rejoin where he is now
  else if(A.live&&!ui.fplay&&(A.phase==='idle'||!A.cur)&&!A.paused){syncAnim();ROLLH=A.h;}
  if(A.cur&&A.cur.shots.length){
    stepA(dt);ROLLH=A.h;paintShud();paintEnd();paintCon();
    A.panel=null;let d3=false;if(ui.w3d)try{d3=drawHole3D(dt);}catch(er){console.error('3D view off: '+(er&&er.message));C3={fail:true};}if(!d3)drawMap(dt);const cvp=document.getElementById('cv');if(A.panel&&cvp&&(A.phase==='shot'||A.phase==='wait')){const q=A.panel;drawShotPanels(cvp.getContext('2d'),cvp.width,cvp.height,q.u,q.sh,q.P,q.live,q.col,q.who,q.noSwing);}
  }
  requestAnimationFrame(frame);}
/* ---------- the hole map: shapes, tracers and the golfer ---------- */
// a repeatable random number per hole and feature, so a hole always looks the same
setShaped(true); // the rules follow the outlines drawn here (hRand and the shapes' formulas are in core.js too)
// an organic outline around (cx,cy): radius r, stretched by `el` along angle `rot`, edges wobbling by `amp`
function blobPath(c,X,Y,Sc,cx,cy,r,h,k,amp,el,rot){const ph=[0,1,2,3].map(i=>hRand(h,k*7+i)*6.28),n=36;c.beginPath();
  for(let i=0;i<=n;i++){const a=i/n*6.283,w=1+amp*(.55*Math.sin(2*a+ph[0])+.3*Math.sin(3*a+ph[1])+.15*Math.sin(5*a+ph[2])),
    lx=Math.cos(a)*r*w*Math.sqrt(el||1),ly=Math.sin(a)*r*w/Math.sqrt(el||1),ca=Math.cos(rot||0),sa=Math.sin(rot||0),x=cx+lx*ca-ly*sa,y=cy+lx*sa+ly*ca;
    i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y));}c.closePath();}
// mowing stripes across whatever shape is currently the clip
function stripes(c,X,Y,Sc,cx,cy,ang,step,span,col){c.fillStyle=col;const ca=Math.cos(ang),sa=Math.sin(ang);
  for(let d=-span;d<span;d+=step*2){const p=[[d,-span],[d+step,-span],[d+step,span],[d,span]].map(([u,v])=>[cx+u*ca-v*sa,cy+u*sa+v*ca]);
    c.beginPath();p.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));c.closePath();c.fill();}}
// open sea keeps to its true line; ponds wobble a little
const wAmp=w=>w.sea?.003:.06;
const MAPW={tree:'#a8975a',rough:'#75834a'}; // links and dunes: long golden grass where other courses have woods
const MAPL={slough:{tree:'#26331f',rough:'#3f6136',fair:'#5f9a4c',water:'#33514a'},ridge:{tree:'#6b3f26',rough:'#65753a',fair:'#86a04e',sand:'#dba679'},kettle:{tree:'#8a4a22',rough:'#55763c',fair:'#74a852',water:'#2f6aa0'},crown:{tree:'#cf9a6c',rough:'#5f8a3c',fair:'#74b350',water:'#2f93a8'},cliffs:{tree:'#2d312f',rough:'#4a7a34',fair:'#68aa48',sand:'#4b4d52',water:'#2f6478'}};
const MAPT={ridge:['#3f5a2c','#4d6a34'],kettle:['#d8551f','#e8962c','#c23a22','#e0b83a','#7f8f38'],crown:['#6f8f4a','#8f9f4a','#5f7a40'],slough:['#3f5a30','#55703c'],cliffs:['#5f7f3a','#7a5cc0']};
const mapBridge=(c,X,Y,Sc,h)=>{if(c3Look(h).town&&!h.ob?.none)for(const w of h.water)if(!w.sea){const o=h.len<370?-9:-37,s=w.y,x=X(o),y=Y(s);c.fillStyle='#b5aa94';c.fillRect(x-1.6*Sc,y-7*Sc,3.2*Sc,14*Sc);c.strokeStyle='#6f675a';c.lineWidth=.8*Sc;c.strokeRect(x-1.6*Sc,y-7*Sc,3.2*Sc,14*Sc);}};
const mapOf=h=>h.wild?{...MAP,...MAPW}:MAPL[(COURSES.find(c=>c.holes.includes(h))||{}).look]?{...MAP,...MAPL[COURSES.find(c=>c.holes.includes(h)).look]}:MAP;
function drawCourse(c,W,H,h,X,Y,Sc){const MAP=mapOf(h);
  c.fillStyle=MAP.tree;c.fillRect(0,0,W,H);
  c.lineCap='round';c.lineJoin='round';
  const path=pts=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));};
  // rough corridor and the area round the green
  c.strokeStyle=MAP.rough;c.lineWidth=2*h.tree*Sc;path(h.pts);c.stroke();
  blobPath(c,X,Y,Sc,h.green[0],h.green[1],h.tree,h,1,.12,1.15,hRand(h,2)*3);c.fillStyle=MAP.rough;c.fill();
  // fairway: a ribbon whose width breathes along the hole, with mowing stripes
  const fp=[pointAt(h,h.fs0).p];for(let i=1;i<h.pts.length-1;i++)if(h.cum[i]>h.fs0&&h.cum[i]<h.fs1)fp.push(h.pts[i]);fp.push(pointAt(h,h.fs1).p);
  const L=[],Rr=[],stepY=6;for(let d=h.fs0;d<=h.fs1+.01;d+=stepY){const q=pointAt(h,Math.min(d,h.fs1)).p,q2=pointAt(h,Math.min(d+2,h.cum[h.cum.length-1])).p,dx=q2[0]-q[0],dy=q2[1]-q[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
    const ends=Math.min(1,(d-h.fs0)/18,(h.fs1-d)/18),w=h.fw*(1+.16*Math.sin(d/31+hRand(h,3)*6)+.08*Math.sin(d/13+hRand(h,4)*6))*(.55+.45*ends);
    L.push([q[0]+nx*w,q[1]+ny*w]);Rr.push([q[0]-nx*w,q[1]-ny*w]);}
  const ring=L.concat(Rr.reverse());c.beginPath();ring.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));c.closePath();c.fillStyle=MAP.fair;c.fill();
  c.save();c.clip();const mid=pointAt(h,(h.fs0+h.fs1)/2).p,end=pointAt(h,h.fs1).p,st=pointAt(h,h.fs0).p;
  stripes(c,X,Y,Sc,mid[0],mid[1],Math.atan2(end[1]-st[1],end[0]-st[0]),9,600,'rgba(255,255,255,.07)');c.restore();
  // tee box
  c.fillStyle=MAP.tee;c.beginPath();if(c.roundRect)c.roundRect(X(-6),Y(5),12*Sc,10*Sc,3*Sc);else c.rect(X(-6),Y(5),12*Sc,10*Sc);c.fill();
  c.fillStyle='rgba(255,255,255,.12)';c.fillRect(X(-6),Y(1),12*Sc,2*Sc);
  // water: an organic pond with a darker edge and a glint
  // drawn to the same ellipse the engine plays (rx across the hole, ry along it), so what looks wet is wet
  // the ocean is several shapes run together: rock and a line of foam round the lot, then one sea
  {const O=h.water.map((w,i)=>[w,i]).filter(q=>q[0].sea),ed=(wd,st,fi)=>O.forEach(([w,i])=>{blobPath(c,X,Y,Sc,w.x,w.y,Math.sqrt(w.rx*w.ry),h,20+i,wAmp(w),w.rx/w.ry,-w.rot);if(fi){c.fillStyle=fi;c.fill();}else{c.lineWidth=wd*Sc;c.strokeStyle=st;c.stroke();}});
    if(O.length){if(c3Look(h).cliff){ed(11,'#7d6c55');ed(5.5,'#d9c79c');ed(2,'#f3f8f8');}else ed(3,'rgba(10,40,70,.6)');ed(0,0,MAP.water);}}
  h.water.forEach((w,i)=>{if(w.sea)return;blobPath(c,X,Y,Sc,w.x,w.y,Math.sqrt(w.rx*w.ry),h,20+i,wAmp(w),w.rx/w.ry,-w.rot);c.fillStyle=MAP.water;c.fill();c.lineWidth=Math.max(1.5,1.6*Sc);c.strokeStyle='rgba(10,40,70,.45)';c.stroke();
    c.save();c.clip();c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.ellipse(X(w.x-w.rx*.25),Y(w.y+w.ry*.3),w.rx*.5*Sc,w.ry*.18*Sc,w.rot,0,6.3);c.fill();c.restore();});
  if(h.isl){c.fillStyle=MAP.fair;c.beginPath();c.arc(X(h.green[0]),Y(h.green[1]),h.isl*Sc,0,6.3);c.fill();c.lineWidth=Math.max(1.5,1.2*Sc);c.strokeStyle='#8a6a42';c.stroke();}
  mapBridge(c,X,Y,Sc,h);
  if(h.ob){const box=(o,fi,st,lw,k=0)=>{const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[o.x+o.d[1]*(o.hw-k)*a+o.d[0]*(o.hl-k)*b,o.y-o.d[0]*(o.hw-k)*a+o.d[1]*(o.hl-k)*b]);path(P);c.closePath();if(fi){c.fillStyle=fi;c.fill();}if(st){c.lineWidth=lw*Sc;c.strokeStyle=st;c.stroke();}};
    h.ob.forEach(o=>box(o,'#7d7a6c'));h.ob.forEach(o=>box(o,null,'rgba(255,255,255,.55)',1));h.ob.forEach(o=>box(o,'#7d7a6c',null,0,.9));if(h.over){box(h.over,'#3f5a4a','#26382e',1.5);const q=h.ob[1];box({...q,x:q.x+q.d[1]*6,y:q.y-q.d[0]*6,hw:9,hl:50},'#cfc3a8','#8a8068',1.2);}}
  // the green: fringe and putting surface, with fine stripes
  const gRot=hRand(h,5)*3.1,gEl=1+hRand(h,6)*.18;
  blobPath(c,X,Y,Sc,h.green[0],h.green[1],h.gr+3,h,7,.09,gEl,gRot);c.fillStyle=MAP.fringe;c.fill();
  blobPath(c,X,Y,Sc,h.green[0],h.green[1],h.gr,h,7,.09,gEl,gRot);c.fillStyle=MAP.green;c.fill();
  c.save();c.clip();stripes(c,X,Y,Sc,h.green[0],h.green[1],gRot+.6,2.6,h.gr*2,'rgba(255,255,255,.08)');c.restore();
  // bunkers: kidney shapes with a darker lip and a shaded face
  h.sand.forEach((bk,i)=>{const rot=hRand(h,30+i)*6.28,el=1.3+hRand(h,40+i)*.5;
    blobPath(c,X,Y,Sc,bk.x,bk.y,bk.r*1.04,h,50+i,.16,el,rot);c.fillStyle='rgba(60,50,20,.35)';c.lineWidth=Math.max(1.5,1.3*Sc);c.strokeStyle='rgba(120,100,50,.55)';c.fill();
    blobPath(c,X,Y,Sc,bk.x,bk.y,bk.r*.96,h,50+i,.16,el,rot);c.fillStyle=MAP.sand;c.fill();c.stroke();
    c.save();c.clip();c.fillStyle='rgba(150,120,60,.18)';c.beginPath();c.ellipse(X(bk.x+bk.r*.35),Y(bk.y-bk.r*.3),bk.r*.9*Sc,bk.r*.55*Sc,rot,0,6.3);c.fill();c.restore();});
  // trees: a shadow, a dark crown and a lit side
  const TD=MAPT[c3Look(h).pal&&COURSES.find(c=>c.holes.includes(h)).look];for(const t of h.trees){const r=Math.max(1.6,t[2]*Sc)*(TD===MAPT.crown?.6:1),x=X(t[0]),y=Y(t[1]);
    c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.arc(x+r*.35,y+r*.35,r,0,6.3);c.fill();
    c.fillStyle=TD?TD[Math.floor(Math.abs(t[0]*7+t[1]*3))%TD.length]:MAP.dot;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();
    c.fillStyle='rgba(120,170,90,.22)';c.beginPath();c.arc(x-r*.3,y-r*.3,r*.55,0,6.3);c.fill();}
}
// the shape of a shot seen from above: a gentle curve (draw or fade) for full shots, nearly straight for chips, straight putts
function shotCtl(sh,to){to=to||sh.to;const dx=to[0]-sh.from[0],dy=to[1]-sh.from[1],l=Math.hypot(dx,dy)||1;
  let k=Math.sin((sh.from[0]*12.99+sh.to[1]*78.23+l)*.7)*43758.55;k=k-Math.floor(k);
  const bend=sh.k==='full'?(k-.5)*(ROLLH&&ROLLH.over?.04:.22):sh.k==='chip'?(k-.5)*.06:sh.k==='putt'?ROLLH&&c3Look(ROLLH).und?puttBend({from:sh.from,to},ROLLH)/l:l>2?(k-.5)*.13:0:0; // putts take the break of the green, where it has one
  return [(sh.from[0]+to[0])/2-dy/l*bend*l,(sh.from[1]+to[1])/2+dx/l*bend*l];}
/* ---------- how the ball behaves when it comes down ----------
   The game decides where every shot finishes. This works back from there to where it must have pitched, so it can bounce and
   run out (a driver most of all), check up, or land past its spot and spin back (a well-struck wedge). Only the way it gets
   there is drawn: the finish, the score and the odds are the game's, untouched. */
let ROLLH=null;const ROLLS=new WeakMap();
/* On the ground the ball obeys the land: it is slowed by the turf, pulled down every slope, and curls most as it dies. The finish is fixed by the
   game, so the roll is worked out backwards in time from where it stopped, trying directions until it starts where (or the way) it should.
   Needs the 3D land of the hole; without it (the flat map) the ball runs straight. Slopes are eased so nothing ever rolls away. */
const landOf=h=>{const G=h&&C3&&!C3.fail&&C3.holes&&C3.holes.get(h);return G&&G.userData&&G.userData.H?G.userData:null;};
const TURF={green:.1,fringe:.16,fairway:.32,tee:.32,rough:.8,fescue:1.2,trees:.9,sand:1.2,water:1,ob:1.2};
function slopeOf(ud,x,z){const e=.7;return [(c3H(ud,x+e,z)-c3H(ud,x-e,z))/(2*e),(c3H(ud,x,z+e)-c3H(ud,x,z-e))/(2*e)];}
function rollBack(h,ud,end,D,want,start,v0){const ex=end[0]*C3K,ez=-end[1]*C3K,putt=!!start,G=9.8;
  const run=th=>{let x=ex,z=ez,vx=Math.cos(th)*v0,vz=Math.sin(th)*v0,L=0,dt=putt?.035:.025;const P=[[x,z]];
    for(let i=0;i<700;i++){const mu=putt?.058:TURF[lieAt(h,[x/C3K,-z/C3K])]||.5,cap=putt?.034:mu*.5,s=slopeOf(ud,x,z),m=Math.hypot(s[0],s[1])||1e-9,k=cap*Math.tanh(m/cap/1.4)/m;let sp=Math.hypot(vx,vz)||1e-9;
      vx+=(vx/sp*mu+s[0]*k)*G*dt;vz+=(vz/sp*mu+s[1]*k)*G*dt;const q=Math.hypot(vx,vz)||1e-9,lo=putt?.22:.1;if(q<lo&&i>4){vx*=lo/q;vz*=lo/q;}sp=Math.max(q,i>4?lo:0);x-=vx*dt;z-=vz*dt;L+=sp*dt;P.push([x,z]);
      if(putt?Math.hypot(x-ex,z-ez)>=D:L>=D)break;}
    return {P,a:Math.atan2(vz,vx),b:Math.atan2(ez-z,ex-x),T:P.length*dt};};
  const wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),goal=Math.atan2(want[1],want[0]);let th=goal,best=null,be=9;
  let g=.9,last=9,bt=th;for(let i=0;i<16;i++){const r=run(th),er=wr(goal-(putt?r.b:r.a)),m=Math.abs(er);if(m<be){be=m;best=r;bt=th;}if(m<.006)break;if(m>last*.8)g*=.55;last=m;th=(m>be*1.5?bt:th)+er*g;}
  if(!best||be>.12)return null;const P=best.P.reverse(),n=P.length-1,N=40,out=[],sx=start?start[0]*C3K-P[0][0]:0,sz=start?-start[1]*C3K-P[0][1]:0;
  for(let i=0;i<=N;i++){const q=i/N*n,j=Math.min(n-1,Math.floor(q)),t=q-j,w=1-i/N;out.push([(P[j][0]*(1-t)+P[j+1][0]*t+sx*w)/C3K,-(P[j][1]*(1-t)+P[j+1][1]*t+sz*w)/C3K]);}
  return {tb:out,T:best.T};}
const tbAt=(tb,v)=>{const q=Math.max(0,Math.min(1,v))*(tb.length-1),j=Math.min(tb.length-2,Math.floor(q)),t=q-j;return [tb[j][0]*(1-t)+tb[j+1][0]*t,tb[j][1]*(1-t)+tb[j+1][1]*t];};
/* How fast a putt is going all the way along its path: quickest off the putter and dying to its finish on level ground, slower to climb, and gaining
   speed again wherever the green falls away steeply enough to beat the grass. Worked back from the finish as the energy it must have had at each
   point, against what it would have had on the level. Gives tm (share of the time -> place along tb) and k (how long it takes against the level). */
function puttPace(ud,tb,holed){const M=64,P=[[0,0]];let L=0;for(let i=1;i<tb.length;i++){L+=dist(tb[i],tb[i-1])*C3K;P.push([L,i/(tb.length-1)]);}if(L<.5)return null;
  const at=d=>{let j=1;while(j<P.length-1&&P[j][0]<d)j++;const a=P[j-1],b=P[j];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(d-a[0])/((b[0]-a[0])||1)));},ds=L/M,Q=[],y=[];
  for(let i=0;i<=M;i++){Q.push(at(i*ds));const q=tbAt(tb,Q[i]);y.push(c3H(ud,q[0]*C3K,-q[1]*C3K));}
  const mu=.058,w=Math.max(1,Math.round(.3/ds)),v0=holed?.06:.015,V=[],end=Math.max(.7,L*.22);let E=.02,F=.02;
  for(let i=M;i>=0;i--){const rem=(M-i)*ds,a=Math.max(0,i-w),b=Math.min(M,i+w),g=(y[a]-y[b])/((b-a)*ds)*.75;let fall=.13*Math.tanh(g/.13);
    if(fall>.036)fall=.036+(fall-.036)*c3Smooth(end*.35,end*1.3,rem); // it has to be settling by the time it gets there
    if(i<M){E=Math.max(.012,E+(mu-fall)*ds);F+=mu*ds;}
    V[i]=(Math.pow(rem/L,.69)*(1-v0)+v0)*Math.sqrt(Math.max(.16,Math.min(3,E/F)));}
  const T=[0];let F0=0;for(let i=1;i<=M;i++){T.push(T[i-1]+2/(V[i]+V[i-1]));const f=j=>Math.pow((M-j)/M,.69)*(1-v0)+v0;F0+=2/(f(i)+f(i-1));}
  const tm=[];let j=1;for(let i=0;i<=80;i++){const t=i/80*T[M];while(j<M&&T[j]<t)j++;tm.push(Q[j-1]+(Q[j]-Q[j-1])*Math.max(0,Math.min(1,(t-T[j-1])/(T[j]-T[j-1]))));}tm[80]=1;
  return {tm,k:Math.max(.8,Math.min(1.45,T[M]/F0)),V};}
// a putt that misses slides by the edge of the hole, never across it (yards; the start and finish stay put)
function pastCup(tb,pin){let k=0,m=9;tb.forEach((q,i)=>{for(let u=0;u<1&&i<tb.length-1;u+=.1){const d=Math.hypot(q[0]+(tb[i+1][0]-q[0])*u-pin[0],q[1]+(tb[i+1][1]-q[1])*u-pin[1]);if(d<m){m=d;k=i;}}});const R=.125,n=tb.length-1;if(m>=R||k<1||k>=n)return tb;
  const a=tb[k-1],b=tb[Math.min(n,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,off=(a[0]-pin[0])*nx+(a[1]-pin[1])*ny,by=(off<0?-1:1)*R-off,L=[0];for(let i=1;i<=n;i++)L.push(L[i-1]+dist(tb[i],tb[i-1]));const c=L[k],w=Math.max(.35,Math.min(1.6,c*.4));
  return tb.map((q,i)=>{const d=(L[i]-c)/w,f=by*Math.exp(-d*d)*Math.min(1,L[i]/(c*.5||1))*Math.min(1,(L[n]-L[i])/((L[n]-c)*.7||1));return [q[0]+nx*f,q[1]+ny*f];});}
function rollOf(sh){const h=ROLLH,ud=landOf(h);let R=ROLLS.get(sh);if(R&&(R.g||!ud))return R;const d=dist(sh.from,sh.to),ux=(sh.to[0]-sh.from[0])/(d||1),uy=(sh.to[1]-sh.from[1])/(d||1);R={r:0,hop:0,L:sh.to,cf:1,ms:0,u:[ux,uy],g:!!ud,k:1};
  // a shot the game itself ran out over the land (runOut in core.js): draw exactly the way it went, a long run in under half the time it really takes, with a shorter pause after it (restMs), so a hole still fits its slot
  if(sh.rl&&sh.rl.length>3){const Q=sh.rl.map(q=>q.slice()),n=Q.length-1;for(let i=1;i<n;i++)for(const k of [0,1])Q[i][k]=(sh.rl[i-1][k]+2*sh.rl[i][k]+sh.rl[i+1][k])/4;Q[n]=sh.to;const tb=[];
    for(let i=0;i<=40;i++){const q=i/40*n,j=Math.min(n-1,Math.floor(q)),t=q-j,a=Q[Math.max(0,j-1)],b=Q[j],c=Q[j+1],e=Q[Math.min(n,j+2)];tb.push([0,1].map(k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-e[k]+t*(3*(b[k]-c[k])+e[k]-a[k])))));}
    R.L=Q[0];R.tb=tb;R.wet=!!h&&lieAt(h,sh.to)==='water';R.r=Math.max(.5,dist(Q[0],sh.to));R.cf=.82;R.ms=Math.min(4600,550+sh.rt*380);if(ud){const s=slopeOf(ud,Q[0][0]*C3K,-Q[0][1]*C3K);R.up=s[0]*ux-s[1]*uy;}ROLLS.set(sh,R);return R;}
  if(ud&&sh.k==='putt'&&d>.8){const q=rollBack(h,ud,sh.to,d*C3K,[ux,-uy],sh.from,sh.holed?.55:.08);if(q){R.tb=sh.holed?q.tb:pastCup(q.tb,h.pin);const c=puttPace(ud,q.tb,sh.holed);if(c){R.tm=c.tm;R.k=c.k;}}
    else{const tb=[];for(let i=0;i<=40;i++)tb.push(bez(sh,sh.to,i/40));const c=puttPace(ud,tb,sh.holed);if(c){R.tb=sh.holed?tb:pastCup(tb,h.pin);R.tm=c.tm;R.k=c.k;}}}
  if(h&&d>1&&(sh.k==='full'||sh.k==='chip')){const rnd=n=>{const v=Math.sin(sh.from[0]*12.99+sh.from[1]*4.1+sh.to[0]*37.7+sh.to[1]*78.23+n*19.19)*43758.55;return v-Math.floor(v);},t=sh.text||'',end=lieAt(h,sh.to),st=lieAt(h,sh.from),q=sh.q?sh.q[2]:75,a=rnd(1),clean=st==='tee'||st==='fairway'||st==='fringe';let r;
    if(sh.k==='chip')r=Math.min(st==='sand'?5:13,d*(st==='sand'?.16:.3+.16*a));
    else if(/^Driver/.test(t))r=13+a*13;else if(/wood/.test(t))r=9+a*8;else if(/Hybrid/.test(t))r=6+a*7;else if(/^[45]-iron/.test(t))r=4+a*6;else if(/^[67]-iron/.test(t))r=1.5+a*5;
    else{// short irons and wedges: how much it bites depends on the strike and on a clean lie
      const spin=(/wedge/i.test(t)?.62:.36)+(q-75)/60;r=clean&&end==='green'&&a<spin?-(1.2+rnd(2)*(/wedge/i.test(t)?5.2:3)):.4+rnd(2)*3.2;}
    if(!clean&&sh.k==='full')r=Math.abs(r)+1.5;if(sh.holed&&r<0&&rnd(3)<.4)r=-r;
    r*=end==='water'||end==='sand'||end==='ob'?0:end==='trees'||end==='fescue'?.15:end==='rough'?.4:1;r=Math.sign(r)*Math.min(Math.abs(r),d*.45);
    // downhill it runs on, uphill it pulls up
    let up=0;if(ud&&r){const s=slopeOf(ud,(sh.to[0]-ux*r*.6)*C3K,-(sh.to[1]-uy*r*.6)*C3K);up=s[0]*ux-s[1]*uy;r*=r>0?Math.max(.45,Math.min(1.8,1-up*4)):Math.max(.5,Math.min(1.5,1+up*4));}
    // it can't have pitched in water or sand, and it only spins back off a green
    for(let i=0;i<5&&r;i++){const l=lieAt(h,[sh.to[0]-ux*r,sh.to[1]-uy*r]);if(l==='water'||(l==='sand')||(r<0&&l!=='green'&&l!=='fringe'))r*=.55;else break;if(i===4)r=0;}
    if(Math.abs(r)>.3){R.r=r;R.hop=r<0?.7+rnd(4)*.8:0;R.L=[sh.to[0]-ux*r,sh.to[1]-uy*r];R.cf=.82;R.ms=r<0?1400+Math.abs(r)*170:sh.k==='chip'?Math.min(3400,800+r*190):end==='green'||end==='fringe'?Math.min(3200,900+r*190):650+r*52;R.up=up;
      // the way it kicks and runs over the ground, and so where it must have pitched
      if(ud){const back=r<0,D=(back?R.hop-r:r)*C3K,q=D>.8&&rollBack(h,ud,sh.to,D,back?[-ux,uy]:[ux,-uy],null,.04);
        if(q){const S=q.tb[0],L=back?[S[0]-ux*R.hop,S[1]-uy*R.hop]:S,l=lieAt(h,L);if(l!=='water'&&l!=='sand'&&dist(L,R.L)<2+Math.abs(r)*.8){R.tb=q.tb;R.L=L;}}}}}
  if(h)ROLLS.set(sh,R);return R;}
const airMs=s=>{const d=dist(s.from,s.to);return s.k==='full'?2050+d*7:1000+d*13;};
// time (0-1 of the shot after impact) to distance along its path: up to `cf` it is in the air, after that on the ground
function pathF(sh,p){
  // a putt is quickest off the putter and dies toward where it stops, a little more so than the friction alone gives, because the camera travels with it; one that drops still has a touch of pace
  if(sh.k==='putt'){const tm=rollOf(sh).tm;if(tm){const q=Math.max(0,Math.min(1,p))*(tm.length-1),j=Math.min(tm.length-2,Math.floor(q));return tm[j]+(tm[j+1]-tm[j])*(q-j);}if(!rollOf(sh).tb)return 1-Math.pow(1-p,sh.holed?2.5:2.8);const w=sh.holed?.35:.03,u=1-p;return 1-(Math.pow(u,sh.holed?1.7:1.45)*(1-w)+u*w);}
  if(sh.k!=='full'&&sh.k!=='chip')return 1-Math.pow(1-p,1.8);const R=rollOf(sh),tf=1-R.ms/(airMs(sh)+R.ms),u=Math.min(1,p/tf);return p<tf||R.cf===1?R.cf*u*(1.26-.26*u):R.cf+(1-R.cf)*(p-tf)/(1-tf);}
const bez=(sh,L,f)=>{const q=shotCtl(sh,L),a=1-f;return [a*a*sh.from[0]+2*a*f*q[0]+f*f*L[0],a*a*sh.from[1]+2*a*f*q[1]+f*f*L[1]];};
// a long run is drawn faster than life, so its last third is eased or the ball would pull up dead
const dieAt=v=>{const a=.36,g=1/(1-a/2);return v<1-a?v*g:1-(1-v)*(1-v)*g/(2*a);};
const shotAt=(sh,f)=>{const R=rollOf(sh);if(R.tb&&sh.k==='putt')return tbAt(R.tb,f);if(f<=R.cf)return bez(sh,R.L,f/R.cf);const v=Math.min(1,(f-R.cf)/(1-R.cf));if(R.tb){if(R.r>0)return tbAt(R.tb,sh.rl&&!R.wet?dieAt(v):v);if(v>.27)return tbAt(R.tb,(v-.27)/.73);const q=1-Math.pow(1-v/.27,1.6);return [R.L[0]+R.u[0]*R.hop*q,R.L[1]+R.u[1]*R.hop*q];}let s;
  if(R.r>0)s=R.r*(1-Math.pow(1-v,2.1));
  else{const sm=(a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};s=R.hop*(1-Math.pow(1-Math.min(1,v/.3),1.6))-(R.hop-R.r)*sm(.27,1);}
  return [R.L[0]+R.u[0]*s,R.L[1]+R.u[1]*s];};
// 0-1 through the air, and the height of its bounces afterwards (metres)
const airOf=(sh,f)=>Math.min(1,f/rollOf(sh).cf);
function bounceOf(sh,f){const R=rollOf(sh);if(f<=R.cf||R.cf===1)return 0;const v=(f-R.cf)/(1-R.cf),B=R.r<0?[[0,.24,.42],[.24,.33,.05]]:[[0,.24,1],[.24,.4,.36],[.4,.5,.11]],h=sh.k==='chip'?.28:R.r<0?1.1:Math.min(1.9,.55+R.r*.07)*Math.max(.6,Math.min(1.5,1+(R.up||0)*3));for(const [a,b,k] of B)if(v<b){const t=(v-a)/(b-a);return 4*t*(1-t)*h*k;}return 0;}
// how high the ball is (in screen pixels) at flight fraction f
const shotLift=(sh,f,Sc,H)=>sh.k==='putt'||sh.k==='drop'||sh.k==='pick'||f>rollOf(sh).cf?bounceOf(sh,f)*Sc*1.4:Math.sin(Math.PI*airOf(sh,f))*Math.min(H*(sh.k==='full'?.13:.05),dist(sh.from,sh.to)*Sc*(sh.k==='full'?.22:.12));
// a tracer from the start of the shot to flight fraction f: an arc through the air. Bright and glowing while live, faint afterwards
function drawTracer(c,X,Y,Sc,H,u,sh,f,col,live,custom){if(sh.k==='drop'||sh.k==='pick'||f<=0)return;const n=Math.max(4,Math.round(28*f)),pts=[];
  if(col==='rainbow'){for(let i=0;i<=n;i++){const g=f*i/n,p=shotAt(sh,g);pts.push([X(p[0]),Y(p[1])-shotLift(sh,g,Sc,H)]);}c.lineCap='round';c.lineWidth=live?Math.max(2.6,u*.34):Math.max(2,u*.26);c.save();if(live){c.shadowBlur=u*.9;}
    for(let i=1;i<pts.length;i++){const hc=rainbowAt(i/pts.length,performance.now()/8);c.strokeStyle=live?hc:'rgba(16,32,26,.35)';if(live)c.shadowColor=hc;c.beginPath();c.moveTo(pts[i-1][0],pts[i-1][1]);c.lineTo(pts[i][0],pts[i][1]);c.stroke();}c.restore();return;}
  for(let i=0;i<=n;i++){const g=f*i/n,p=shotAt(sh,g);pts.push([X(p[0]),Y(p[1])-shotLift(sh,g,Sc,H)]);}
  c.lineCap='round';c.lineJoin='round';
  if(live){c.save();c.shadowColor=col;c.shadowBlur=u*.9;}
  c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));
  c.strokeStyle=live?(custom?col:'rgba(255,255,255,.9)'):'rgba(16,32,26,.35)';c.lineWidth=live?Math.max(2.4,u*.3):Math.max(2,u*.26);c.stroke();
  c.strokeStyle=col;c.globalAlpha=live?1:.7;c.lineWidth=live?Math.max(1.4,u*.16):Math.max(1.2,u*.14);c.stroke();c.globalAlpha=1;
  if(live)c.restore();}
// ----- the swing: one timeline T from 0 (address) through the top (.58) to impact (.75) and the finish (1) -----
// keyframes: A = lead arm angle from straight down (positive = back, away from the target), W = wrist hinge,
// X = hips sliding (negative back, positive toward the target), U = shoulder turn (0-1), Hl = trail heel up (0-1)
const SWING={full:[[0,0,0,0,0,0],[.2,38,8,-1,.25,0],[.45,118,78,-3,.8,0],[.58,152,96,-3,1,0],[.62,146,98,-1,.95,0],[.7,62,96,3,.45,0],[.75,0,4,4,0,.2],[.83,-85,-15,6,-.5,.6],[.93,-195,-95,7,-1,1],[1,-205,-108,7,-1,1]],
  chip:[[0,0,0,0,0,0],[.3,30,18,0,.2,0],[.58,62,42,-1,.45,0],[.66,52,40,0,.35,0],[.75,0,0,1,0,0],[.88,-45,-10,2,-.35,.1],[1,-62,-18,2,-.45,.15]],
  putt:[[0,0,0,0,0,0],[.58,20,0,0,.08,0],[.75,0,0,0,0,0],[1,-24,0,0,-.08,0]]};
function swingPose(T,k){const K=SWING[k==='full'?'full':k==='putt'?'putt':'chip'];let i=0;while(i<K.length-2&&T>K[i+1][0])i++;
  const a=K[i],b=K[i+1],u=Math.max(0,Math.min(1,(T-a[0])/(b[0]-a[0]))),e=u*u*(3-2*u),L=j=>a[j]+(b[j]-a[j])*e;return {A:L(1),W:L(2),X:L(3),U:L(4),Hl:L(5)};}
// where a shot is on that timeline: the backswing and downswing take the swing time, the follow-through runs on as the ball leaves
const swingT=(P,live)=>!live?1:P.f<=0?P.sw*.75:.75+Math.min(1,P.f*2)*.25;
const isWood=sh=>/^(Driver|\d-wood|Hybrid)/i.test(sh.text||'');
// the golfer from above, standing beside the ball: feet, hips and shoulders turning, arms and club swinging round him
function drawGolfer(c,X,Y,u,sh,T,col,fade){if(fade<=0||sh.k==='drop'||sh.k==='pick')return;
  const dx=sh.to[0]-sh.from[0],dy=sh.to[1]-sh.from[1],a=Math.atan2(-dy,dx),P=swingPose(T,sh.k);
  const bx=X(sh.from[0]),by=Y(sh.from[1]),s=u*1.9,tx=Math.cos(a),ty=Math.sin(a),fx=-ty,fy=tx; // t: toward the target, f: from the golfer toward the ball
  const gx=bx-fx*s*.85+tx*P.X*s*.03,gy=by-fy*s*.85+ty*P.X*s*.03;c.save();c.globalAlpha=fade;
  const rot=(v,ang)=>[v[0]*Math.cos(ang)-v[1]*Math.sin(ang),v[0]*Math.sin(ang)+v[1]*Math.cos(ang)],turn=P.U*1.45;
  // shadow and feet
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(gx+s*.15,gy+s*.2,s*.62,s*.5,a,0,6.3);c.fill();
  c.fillStyle='#222';for(const sd of [-1,1]){c.beginPath();c.ellipse(gx+tx*sd*s*.32+fx*s*.12,gy+ty*sd*s*.32+fy*s*.12,s*.15,s*.09,a+Math.PI/2*.15,0,6.3);c.fill();}
  // hips (trousers) then shoulders (shirt), each turned by the swing
  const hp=rot([tx,ty],-turn*.45),sp=rot([tx,ty],-turn);
  c.strokeStyle='#2d3436';c.lineWidth=s*.34;c.lineCap='round';c.beginPath();c.moveTo(gx-hp[0]*s*.26,gy-hp[1]*s*.26);c.lineTo(gx+hp[0]*s*.26,gy+hp[1]*s*.26);c.stroke();
  c.strokeStyle=col;c.lineWidth=s*.4;c.beginPath();c.moveTo(gx-sp[0]*s*.36,gy-sp[1]*s*.36);c.lineTo(gx+sp[0]*s*.36,gy+sp[1]*s*.36);c.stroke();
  // arms and club: they hang toward the ball at address and swing round the body
  const swingAng=-(P.A+P.W*.5)*Math.PI/180*.8,lift=Math.min(.8,Math.abs(P.A)/220),dir=rot([fx,fy],swingAng);
  const hx=gx+dir[0]*s*.55*(1-lift*.4),hy=gy+dir[1]*s*.55*(1-lift*.4),cd=rot(dir,-P.W*Math.PI/180*.6),cl=s*(sh.k==='putt'?.75:isWood(sh)?1.3:1.1)*(1-lift*.55);
  c.strokeStyle='#e5c09b';c.lineWidth=s*.12;for(const sd of [-1,1]){c.beginPath();c.moveTo(gx+sp[0]*sd*s*.3,gy+sp[1]*sd*s*.3);c.lineTo(hx,hy);c.stroke();}
  c.strokeStyle='#bfc5c9';c.lineWidth=Math.max(1,s*.06);c.beginPath();c.moveTo(hx,hy);c.lineTo(hx+cd[0]*cl,hy+cd[1]*cl);c.stroke();
  c.fillStyle='#3a3f44';c.beginPath();c.arc(hx+cd[0]*cl,hy+cd[1]*cl,Math.max(1.3,s*.09),0,6.3);c.fill();
  // head with a cap, peak pointing at the ball
  c.fillStyle='#e5c09b';c.beginPath();c.arc(gx,gy,s*.2,0,6.3);c.fill();
  c.fillStyle='#f4f4f4';c.beginPath();c.arc(gx,gy,s*.2,a+Math.PI*.15,a+Math.PI*1.85,true);c.fill();
  c.restore();}
// a panel in a corner of the map: dark glass with a small heading
function panel(c,x,y,w,h,title,u){c.save();c.fillStyle='rgba(12,22,17,.72)';c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,u*.5);else c.rect(x,y,w,h);c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,.7)';c.font=`600 ${Math.round(u*.85)}px 'Barlow Condensed','Arial Narrow',sans-serif`;c.textAlign='left';c.textBaseline='top';c.fillText(title,x+u*.5,y+u*.35);c.restore();}
// the swing camera: the golfer side-on (facing us), the full swing from address to the finish
function drawSwingCam(c,x,y,w,h,u,sh,T,col,who,ms){if(sh.k==='drop'||sh.k==='pick')return;if(drawSwing3D(c,x,y,w,h,u,sh,T,col,who,ms))return;panel(c,x,y,w,h,'SWING',u);
  const P=swingPose(T,sh.k),k=h/118,gy=y+h-8*k,cx=x+w*.5,rad=v=>v*Math.PI/180;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.lineCap='round';c.lineJoin='round';
  c.strokeStyle='rgba(140,196,116,.6)';c.lineWidth=2*k;c.beginPath();c.moveTo(x+4*k,gy);c.lineTo(x+w-4*k,gy);c.stroke();
  const hipX=cx+P.X*k,hipY=gy-44*k,shX=hipX-4*k*(1-Math.abs(P.U)*.3),shY=gy-74*k,sw=13*k*(1-Math.abs(P.U)*.55);
  // legs: trail (screen left) and lead, trail heel lifting through the finish
  c.strokeStyle='#2d3436';c.lineWidth=7*k;
  c.beginPath();c.moveTo(hipX-5*k,hipY);c.lineTo(cx-11*k+P.Hl*4*k,gy-20*k);c.lineTo(cx-14*k+P.Hl*6*k,gy-P.Hl*6*k);c.stroke();
  c.beginPath();c.moveTo(hipX+5*k,hipY);c.lineTo(cx+12*k,gy-21*k);c.lineTo(cx+14*k,gy);c.stroke();
  c.fillStyle='#222';c.beginPath();c.ellipse(cx-14*k+P.Hl*6*k,gy-P.Hl*6*k,5*k,2.2*k,P.Hl*.6,0,6.3);c.fill();c.beginPath();c.ellipse(cx+15*k,gy,5*k,2.2*k,0,0,6.3);c.fill();
  // body: hips to shoulders in the shirt colour
  c.strokeStyle=col;c.lineWidth=15*k;c.beginPath();c.moveTo(hipX,hipY-3*k);c.lineTo(shX,shY+5*k);c.stroke();
  c.lineWidth=8*k;c.beginPath();c.moveTo(shX-sw,shY);c.lineTo(shX+sw,shY);c.stroke();
  // head and cap, eyes down on the ball until after impact
  const hdX=shX-2*k+(T>.8?3*k:0),hdY=shY-12*k;c.fillStyle='#e5c09b';c.beginPath();c.arc(hdX,hdY,7*k,0,6.3);c.fill();
  c.fillStyle='#f4f4f4';c.beginPath();c.arc(hdX,hdY-1.5*k,7.2*k,Math.PI*1.02,Math.PI*1.98);c.fill();c.fillRect(hdX-(T>.8?-2:9)*k,hdY-2.5*k,7*k,2*k);
  // arms from the shoulders to the hands, then the club, hinging at the wrists
  const La=31*k,A=rad(P.A),hx=shX-Math.sin(A)*La,hy=shY+Math.cos(A)*La;
  c.strokeStyle='#e5c09b';c.lineWidth=4.5*k;c.beginPath();c.moveTo(shX-sw*.7,shY+1*k);c.lineTo(hx,hy);c.moveTo(shX+sw*.7,shY+1*k);c.lineTo(hx,hy);c.stroke();
  const Lc=(sh.k==='putt'?30:isWood(sh)?46:40)*k,C=rad(P.A+P.W),chx=hx-Math.sin(C)*Lc,chy=hy+Math.cos(C)*Lc;
  c.strokeStyle='#cfd5d9';c.lineWidth=1.8*k;c.beginPath();c.moveTo(hx,hy);c.lineTo(chx,chy);c.stroke();
  c.fillStyle='#3a3f44';c.beginPath();c.ellipse(chx,chy,(isWood(sh)?5:3.5)*k,2.6*k,C,0,6.3);c.fill();
  // the ball, sitting at address and gone after impact
  if(T<.75){c.fillStyle='#fff';c.beginPath();c.arc(shX+1*k,gy-2.2*k,2.2*k,0,6.3);c.fill();}
  else if(T<.9&&sh.k!=='putt'){const q=(T-.75)/.15;c.fillStyle='#fff';c.beginPath();c.arc(shX+1*k+q*w*.5,gy-2.2*k-q*h*(sh.k==='full'?.7:.3),2*k*(1-q*.4),0,6.3);c.fill();}
  c.restore();}
/* ---------- the swing camera in 3D: a lit, shaded golfer posed through a real swing ----------
   three.js is loaded only when someone first watches a shot. The golfer is built from simple solids; his arms
   and legs are placed with two-joint IK, so his feet stay planted and his hands follow the club through the swing.
   Units are metres. He stands at the origin facing the camera (+z), the ball in front of him, the target to his left (+x). */
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
let G3=null,g3Loading=false;
function loadThree(){if(window.THREE||g3Loading)return;g3Loading=true;const sc=document.createElement('script');sc.src=THREE_URL;sc.async=true;sc.onerror=()=>{g3Loading=false;};document.head.appendChild(sc);}
function g3Init(){if(G3)return G3;if(!window.THREE)return null;const T3=window.THREE;
  let rd;try{rd=new T3.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});}catch(e){G3={fail:true};return G3;}
  rd.setPixelRatio(1);rd.setSize(360,450,false);rd.outputEncoding=T3.sRGBEncoding;rd.toneMapping=T3.ACESFilmicToneMapping;rd.toneMappingExposure=.85;rd.shadowMap.enabled=true;rd.shadowMap.type=T3.PCFSoftShadowMap;
  const scene=new T3.Scene();scene.background=new T3.Color('#9fc4de');scene.fog=new T3.Fog('#9fc4de',9,26);
  const cam=new T3.PerspectiveCamera(27,240/300,.1,50);cam.position.set(2.2,1.5,5.5);cam.lookAt(.12,1.02,.1);
  scene.add(new T3.HemisphereLight('#dfefff','#3d6b38',.7));
  const sun=new T3.DirectionalLight('#fff4e0',.95);sun.position.set(2.5,5,3.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-2,right:2,top:2.5,bottom:-1,near:.5,far:15});sun.shadow.radius=4;scene.add(sun);
  // ground: fairway in front, with a mown stripe and a distant tree line
  const gr=new T3.Mesh(new T3.PlaneGeometry(30,30),new T3.MeshStandardMaterial({color:'#4f8f43',roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  const strip=new T3.Mesh(new T3.PlaneGeometry(30,1.6),new T3.MeshStandardMaterial({color:'#5a9b4d',roughness:1}));strip.rotation.x=-Math.PI/2;strip.position.set(0,.002,.9);strip.receiveShadow=true;scene.add(strip);
  for(let i=0;i<14;i++){const t=new T3.Mesh(new T3.SphereGeometry(.9+Math.random()*.6,10,8),new T3.MeshStandardMaterial({color:i%2?'#2f5a34':'#386a3d',roughness:1}));t.position.set(-9+i*1.4,1.3+Math.random()*.6,-9-Math.random()*2);scene.add(t);}
  const M=(c,o)=>new T3.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o||{}));
  const mat={shirt:M('#c2362a'),pants:M('#2d3436',{roughness:.85}),skin:M('#d9a57e',{roughness:.6}),shoe:M('#f2f2f2',{roughness:.5}),cap:M('#f4f4f4',{roughness:.6}),glove:M('#ffffff',{roughness:.5}),
    shaft:M('#c9ced3',{metalness:.85,roughness:.25}),head:M('#2b2f33',{metalness:.7,roughness:.3}),ball:M('#ffffff',{roughness:.35}),belt:M('#1a1a1a')};
  const add=(geo,m)=>{const x=new T3.Mesh(geo,m);x.castShadow=true;x.receiveShadow=true;scene.add(x);return x;};
  // limbs: a unit cylinder stretched between two points; joints: spheres
  const limb=(r0,r1,m)=>add(new T3.CylinderGeometry(r1,r0,1,14),m),ball=(r,m)=>add(new T3.SphereGeometry(r,16,12),m);
  const P={thighL:limb(.085,.07,mat.pants),thighR:limb(.085,.07,mat.pants),shinL:limb(.065,.05,mat.pants),shinR:limb(.065,.05,mat.pants),
    kneeL:ball(.07,mat.pants),kneeR:ball(.07,mat.pants),footL:add(new T3.BoxGeometry(.11,.08,.28),mat.shoe),footR:add(new T3.BoxGeometry(.11,.08,.28),mat.shoe),
    pelvis:add(new T3.CylinderGeometry(.16,.15,.2,16),mat.pants),belt:add(new T3.CylinderGeometry(.162,.162,.04,16),mat.belt),
    torso:add(new T3.CylinderGeometry(.2,.155,.52,18),mat.shirt),neck:limb(.055,.05,mat.skin),headM:ball(.105,mat.skin),
    cap:add(new T3.SphereGeometry(.112,16,10,0,Math.PI*2,0,Math.PI*.5),mat.cap),brim:add(new T3.CylinderGeometry(.11,.11,.012,16,1,false,-Math.PI*.5,Math.PI),mat.cap),
    upL:limb(.055,.047,mat.shirt),upR:limb(.055,.047,mat.shirt),foreL:limb(.044,.036,mat.skin),foreR:limb(.044,.036,mat.skin),
    shL:ball(.07,mat.shirt),shR:ball(.07,mat.shirt),elL:ball(.045,mat.skin),elR:ball(.045,mat.skin),hands:ball(.05,mat.glove),
    shaft:limb(.009,.006,mat.shaft),clubHead:add(new T3.BoxGeometry(.1,.05,.06),mat.head),ballM:ball(.0215,mat.ball)};
  P.torso.scale.set(1.25,1,.78);P.pelvis.scale.set(1.2,1,.85);P.belt.scale.set(1.2,1,.85);
  scene.traverse(o=>{if(o.isMesh&&!o.material._lin){o.material._lin=1;o.material.color.convertSRGBToLinear();}});scene.background.convertSRGBToLinear();scene.fog.color.convertSRGBToLinear();
  G3={T3,rd,scene,cam,P,mat,cv:rd.domElement};return G3;}
// place a unit cylinder between points a and b
function g3Seg(m,a,b){const T3=G3.T3,d=new T3.Vector3().subVectors(b,a),l=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.set(m.scale.x,l,m.scale.z);
  m.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize());}
// two-joint IK: the middle joint for a limb from a to c with segment lengths l1,l2, bending toward `hint`
function g3IK(a,c,l1,l2,hint){const T3=G3.T3,ac=new T3.Vector3().subVectors(c,a),d=Math.min(ac.length(),l1+l2-1e-4),u=ac.clone().normalize();
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),side=hint.clone().sub(u.clone().multiplyScalar(hint.dot(u))).normalize();
  return a.clone().addScaledVector(u,x).addScaledVector(side,h);}
// pose the golfer at swing time T (0 address, .58 top, .75 impact, 1 finish) for a shot of kind k
function g3Pose(T,k,wood,col){const {T3,P,mat}=G3,V=(x,y,z)=>new T3.Vector3(x,y,z),S=swingPose(T,k),putt=k==='putt',rad=Math.PI/180;
  mat.shirt.color.set(col);
  // posture: spine tilted toward the ball, knees flexed; hips and shoulders turn about the spine
  const tilt=(putt?40:k==='chip'?36:32)*rad,shift=S.X*.012,hipTurn=-S.U*45*rad,shTurn=-S.U*(putt?10:92)*rad;
  const pelvisC=V(shift,.89,-.05),feet=[V(.2,.04,.02),V(-.2,.04,.02)];
  if(S.Hl>0)feet[1].y+=S.Hl*.06;
  const hips=[0,1].map(i=>pelvisC.clone().add(V((i?-1:1)*.1,-.05,0).applyAxisAngle(V(0,1,0),hipTurn)));
  // legs
  [[hips[0],feet[0],P.thighL,P.shinL,P.kneeL,P.footL,0],[hips[1],feet[1],P.thighR,P.shinR,P.kneeR,P.footR,1]].forEach(([h,f,th,sh,kn,ft,i])=>{
    const kneeHint=V(i?-.05+S.Hl*.4:.12,0,1).normalize(),knee=g3IK(h,f.clone().add(V(0,.04,0)),.46,.46,kneeHint);
    g3Seg(th,h,knee);g3Seg(sh,knee,f.clone().add(V(0,.04,0)));kn.position.copy(knee);
    ft.position.set(f.x,f.y,f.z+.05);ft.rotation.set(i&&S.Hl>0?-S.Hl*.9:0,i?.25:-.25,0);});
  P.pelvis.position.copy(pelvisC);P.pelvis.rotation.set(0,hipTurn,0);P.belt.position.copy(pelvisC).add(V(0,.1,0));P.belt.rotation.set(0,hipTurn,0);
  // spine frame: tilt forward about x, then the shoulder turn about the tilted spine
  const qT=new T3.Quaternion().setFromAxisAngle(V(1,0,0),tilt),spineUp=V(0,1,0).applyQuaternion(qT),qS=new T3.Quaternion().setFromAxisAngle(spineUp,shTurn).multiply(qT);
  const base=pelvisC.clone().add(V(0,.1,0)),chestC=base.clone().addScaledVector(spineUp,.3);
  P.torso.position.copy(chestC);P.torso.quaternion.copy(qS);
  const neckB=base.clone().addScaledVector(spineUp,.56),headC=neckB.clone().addScaledVector(spineUp,.13).add(V(0,.02,0)).add(V(T>.82?.03:0,0,0));
  g3Seg(P.neck,neckB,headC);P.headM.position.copy(headC);P.cap.position.copy(headC).add(V(0,.02,0));
  const look=T>.82?Math.min(1,(T-.82)/.15):0;P.cap.rotation.set(tilt*.6-look*.5,look*.9,0);P.brim.position.copy(headC).add(V(look*.06,.04,.1-look*.04));P.brim.rotation.set(tilt*.4,look*1.2,0);
  const sh=[V(.19,.5,0),V(-.19,.5,0)].map(v=>base.clone().add(v.applyQuaternion(qS)));P.shL.position.copy(sh[0]);P.shR.position.copy(sh[1]);
  // the hands travel on the swing plane: a circle through the address hands, tilted to contain the target line
  const ballP=V(0,.0215,putt?.62:wood?.78:.7),C=base.clone().addScaledVector(spineUp,.42),d=ballP.clone().sub(C).normalize(),e1=V(-1,0,0);
  const armL=putt?.5:.62,cl=C.distanceTo(ballP)-armL,th=S.A*(putt?.7:S.A>0?.76:.8)*rad,ph=th+S.W*(putt||S.W<0?1:1.5)*rad;
  // the swing plane turns with the shoulders, so at the top and the finish the hands and club go round behind him
  const yAx=V(0,1,0),pr=shTurn*.5;
  const off=d.clone().multiplyScalar(Math.cos(th)*armL).addScaledVector(e1,Math.sin(th)*armL);
  if(!putt)off.addScaledVector(d,-Math.abs(Math.sin(th))*.08);off.applyAxisAngle(yAx,pr);
  const hands=C.clone().add(off);
  const sdir=d.clone().multiplyScalar(Math.cos(ph)).addScaledVector(e1,Math.sin(ph)).normalize().applyAxisAngle(yAx,pr*1.2),headP=hands.clone().addScaledVector(sdir,cl);
  P.hands.position.copy(hands);
  // arms: shoulders to hands, elbows bending down and out
  [[sh[0],P.upL,P.foreL,P.elL,1],[sh[1],P.upR,P.foreR,P.elR,-1]].forEach(([s0,up,fo,el,sd])=>{const hint=V(sd*.6,-1,.3).normalize(),elb=g3IK(s0,hands,.3,.29,hint);g3Seg(up,s0,elb);g3Seg(fo,elb,hands);el.position.copy(elb);});
  g3Seg(P.shaft,hands,headP);P.clubHead.position.copy(headP);P.clubHead.scale.set(putt?.9:wood?1.4:1,wood?1.6:1,wood?1.5:.8);P.clubHead.quaternion.copy(P.shaft.quaternion);
  // the ball: at address, then off toward the target after impact
  if(T<.75)P.ballM.position.copy(ballP);else{const q=Math.min(1,(T-.75)/.12);P.ballM.position.set(ballP.x+q*(putt?.8:3),ballP.y+q*(putt?0:k==='full'?2.2:.8),ballP.z-q*1.5);P.ballM.visible=q<1;}
  if(T<.75)P.ballM.visible=true;}
// the golfer (a Mixamo character, redressed): loaded once, the first time someone watches; the mannequin stands in until then.
// real-looking clubs, built in the club's own frame: the hosel at the origin, the shaft up +y to the butt, the face looking along +x, the toe out along +z
const G3CLUB={driver:{L:1.14,lie:45},wood:{L:1.07,lie:48},iron:{L:.96,lie:56},wedge:{L:.9,lie:59},putter:{L:.86,lie:69}};
/* a driver or wood head, shaped like one: a near-flat face with a little bulge, a domed crown that falls away to a rounded back,
   a flatter sole, and a neck that runs into the shaft. Face toward +x, toe toward +z, sole on y=0. */
function g3Wood(k,add,M,hd){const T3=G3.T3,nu=112,nv=56,P=[],ix=[[],[],[]],pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),R=[];
  for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const a=i/nv*Math.PI,b=j/nu*2*Math.PI,x=Math.sin(a)*Math.cos(b),y=Math.cos(a),z=Math.sin(a)*Math.sin(b),bk=Math.max(0,-x),fr=x>0;
    const X=fr?.016*Math.pow(x,.42)*(1-.12*z*z-.10*y*y):-.092*Math.pow(bk,.86),Z=.060*pw(z,.86)*(fr?1:1-.16*bk*bk)+(bk*.004),top=y>0,Y=top?.034*Math.pow(y,.86)*(1-.40*bk*bk):-.026*Math.pow(-y,.62)*(1-.18*bk);
    P.push((X-.002)*k,(Y+.027+(bk*bk*.006))*k,(Z-.003)*k);R.push([x,y]);}
  const face=i=>R[i][0]>.52&&Math.abs(R[i][1])<.86,W=nu+1;for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=i*W+j,b=a+1,c=a+W,d=c+1,q=[a,b,c,d],g=q.every(face)?1:(R[a][1]+R[d][1])/2<-.16?2:0;ix[g].push(a,b,c,b,d,c);}
  const all=new T3.BufferGeometry();all.setAttribute('position',new T3.Float32BufferAttribute(P,3));all.setIndex([].concat(...ix));all.computeVertexNormals();const n=all.attributes.normal;for(let i=0;i<=nv;i++){const a=i*W,b=a+nu,v=[0,1,2].map(o=>n.array[a*3+o]+n.array[b*3+o]),l=Math.hypot(...v)||1;for(let o=0;o<3;o++)n.array[a*3+o]=n.array[b*3+o]=v[o]/l;}
  const part=(id,m)=>{const g=new T3.BufferGeometry();g.setAttribute('position',all.attributes.position);g.setAttribute('normal',n);g.setIndex(ix[id]);m.side=T3.DoubleSide;return add(g,m,hd);};
  part(0,M('#15181c',{roughness:.16,metalness:.15}));part(1,M('#8d949b',{roughness:.45,metalness:.5}));part(2,M('#4a5057',{roughness:.35,metalness:.55}));
  // score lines, a sweet spot, and the little mark on the crown that lines him up
  for(let i=-2;i<=2;i++)if(i)add(new T3.BoxGeometry(.0012,.0011*k,.062*k),M('#3a3f45',{roughness:.8,metalness:0}),hd,[.0148*k,(.031+i*.0075)*k,-.003*k]);
  add(new T3.BoxGeometry(.012*k,.0012,.003*k),M('#f4f4f0',{roughness:.5,metalness:0}),hd,[-.012*k,.0605*k,-.003*k]);
  // the neck runs up the shaft's own line
  add(new T3.CylinderGeometry(.0092,.0135,.045*k,16),M('#15181c',{roughness:.2,metalness:.2}),hd.parent,[0,.068*k,0]);}
/* an iron or wedge head: a lofted face, thin along the top and thick at the sole, low at the heel and high at the toe,
   with score lines on the front and a cavity behind. Same axes as the wood. */
function g3Iron(wg,add,M,hd){const T3=G3.T3,h=wg?1.10:1,lt=Math.tan((wg?52:31)*Math.PI/180),sp=new T3.Shape();
  sp.moveTo(-.002,.006);sp.quadraticCurveTo(.004,.0008,.016,.0006);sp.quadraticCurveTo(.045,-.0012,.066,.0014);sp.quadraticCurveTo(.0815,.004,.0835,.022*h);sp.quadraticCurveTo(.0845,.046*h,.0755,.0545*h);sp.quadraticCurveTo(.071,.058*h,.064,.0555*h);sp.lineTo(.013,.0335*h);sp.quadraticCurveTo(.004,.030*h,-.002,.031*h);sp.lineTo(-.002,.006);
  const O=sp.getPoints(10),n=O.length-1,P=[],fx=y=>.002-y*lt*.92,th=y=>{const u=Math.min(1,y/(.055*h));return .0195*(1-u)*(1-u)*.75+.0065;},V=(p,k,q)=>{const cx=.042,cy=.026*h,z=cx+(p.x-cx)*q-.012,y=cy+(p.y-cy)*q;return [fx(y)-k*th(y)+.0085,y,z];};
  const tri=(a,b,c)=>P.push(...a,...b,...c),quad=(a,b,c,d)=>{tri(a,b,c);tri(b,d,c);},rings=[[0,0],[0,.965],[.10,1],[.88,1],[1,.95],[1,.80]];// [front to back, size]
  for(let r=1;r<rings.length-1;r++)for(let i=0;i<n;i++){const [k0,q0]=rings[r],[k1,q1]=rings[r+1];quad(V(O[i],k0,q0),V(O[i],k1,q1),V(O[i+1],k0,q0),V(O[i+1],k1,q1));}
  const back=[],front=[];for(let i=0;i<n;i++){const c=V({x:.042,y:.026*h},0,1);front.push(...V(O[i],0,.965),...V(O[i+1],0,.965),...c);const a=V(O[i],1,.80),b=V(O[i+1],1,.80),a2=V(O[i],.42,.74),b2=V(O[i+1],.42,.74),cb=V({x:.042,y:.026*h},.42,1);P.push(...a,...b,...a2,...b,...b2,...a2);back.push(...a2,...b2,...cb);}
  const mk=(p,m)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.computeVertexNormals();m.side=T3.DoubleSide;return add(g,m,hd);};
  const body=mk(P,M('#c3c8cd',{roughness:.24,metalness:.55}));body.geometry.computeVertexNormals();mk(front,M('#b2b7bc',{roughness:.5,metalness:.45}));mk(back,M('#41464c',{roughness:.5,metalness:.3}));
  for(let i=0;i<8;i++){const y=(.009+i*.0042)*h;const g=add(new T3.BoxGeometry(.0006,.0009,Math.min(.050,.034+i*.0026)),M('#5c6167',{roughness:.8,metalness:.1}),hd,[fx(y)+.0087,y,.029]);g.rotation.z=Math.atan(lt*.92);}}
/* a blade putter: a flat face, a flange behind with a sight line, rounded bumpers at heel and toe, and a neck near the heel */
function g3Putter(add,M,hd){const T3=G3.T3,mt=()=>M('#a9b0b7',{roughness:.3,metalness:.5}),dk=()=>M('#2a2e33',{roughness:.5,metalness:.3}),z=.018;
  add(new T3.BoxGeometry(.010,.0235,.104),mt(),hd,[.004,.0145,z]);add(new T3.BoxGeometry(.001,.017,.070),dk(),hd,[.0093,.0145,z]);
  add(new T3.BoxGeometry(.021,.0075,.060),mt(),hd,[-.0112,.0065,z]);for(const e of [-1,1]){const b=add(new T3.CylinderGeometry(.0125,.0125,.013,18),mt(),hd,[-.0085,.0092,z+e*.0385]);b.scale.set(1.05,1,1.02);}
  add(new T3.BoxGeometry(.0205,.0006,.0024),M('#ffffff',{roughness:.6,metalness:0}),hd,[-.0112,.0106,z]);add(new T3.BoxGeometry(.0085,.0006,.0022),M('#ffffff',{roughness:.6,metalness:0}),hd,[.004,.0266,z]);
  add(new T3.CylinderGeometry(.0068,.0078,.030,12),mt(),hd.parent,[0,.040,0]);}
function g3Club(type){const T3=G3.T3,c=G3CLUB[type],L=c.L,gp=new T3.Group(),M=(col,o)=>new T3.MeshStandardMaterial(Object.assign({color:c3Lin(col),roughness:.35,metalness:.85},o||{}));
  const add=(geo,m,par,pos)=>{const x=new T3.Mesh(geo,m);x.castShadow=true;if(pos)x.position.set(...pos);(par||gp).add(x);return x;};
  const steel=M('#c9ced3',{roughness:.3,metalness:.4}),chrome=M('#d7dce0',{roughness:.28,metalness:.35}),dark=M('#23272c',{roughness:.25,metalness:.25}),grip=M('#1a1a1a',{roughness:.9,metalness:0});
  add(new T3.CylinderGeometry(.0095,.006,L-.33,10),type==='driver'||type==='wood'?M('#2a2d33',{roughness:.4,metalness:.3}):steel,gp,[0,.07+(L-.33)/2,0]);
  add(new T3.CylinderGeometry(.0145,.0115,.26,14),grip,gp,[0,L-.13,0]);
  if(type==='driver'||type==='wood')add(new T3.CylinderGeometry(.0098,.0088,.06,12),dark,gp,[0,.06,0]);else{add(new T3.CylinderGeometry(.0088,.0092,.066,14),chrome,gp,[0,.043,0]);add(new T3.CylinderGeometry(.0078,.0092,.018,14),M('#111',{roughness:.4,metalness:0}),gp,[0,.085,0]);}
  const hd=new T3.Group();hd.rotation.x=(90-c.lie)*Math.PI/180;hd.scale.setScalar(type==='driver'||type==='wood'?1.12:1.18);gp.add(hd);
  if(type==='driver'||type==='wood')g3Wood(type==='driver'?1:.76,add,M,hd);
  else if(type==='putter')g3Putter(add,M,hd);
  else g3Iron(type==='wedge',add,M,hd);
  gp.visible=false;G3.M.rig.add(gp);return gp;}
/* Age and build, worked by place on the body (bind pose, metres). uKid 1 at 15 fading to 0 at 21; uOld 0 to 1 from the late thirties to 60;
   uBelly how thick he is round the middle; uGrey how grey; uBeard 0 none, 1 stubble, 2 short beard, 3 goatee. */
const AGEU='uniform float uKid,uOld,uBelly;\n',
 AGEN=`#include <beginnormal_vertex>
 {float b=exp(-pow((position.y-1.02)/.125,2.))*smoothstep(-.05,.10,position.z)*step(abs(position.x),.3)*uBelly;objectNormal=normalize(objectNormal-vec3(0.,b*.085*(-2.)*(position.y-1.02)/.0156*objectNormal.z,0.));}`,
 AGEF=`float aH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float aN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(aH(i),aH(i+vec2(1,0)),f.x),mix(aH(i+vec2(0,1)),aH(i+vec2(1,1)),f.x),f.y);}
 float aSeg(vec2 p,vec2 a,vec2 b,float w){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return smoothstep(w,w*.15,length(q-d*t))*(1.-.6*t);}
 vec3 ageFace(vec3 c,float l,vec3 v){
  if(v.y<1.49||abs(v.x)>.13)return c*(1.-.05*uOld);vec2 p=vec2(abs(v.x),v.y);float fr=smoothstep(.0,.045,v.z);
  // the hair painted on the scalp and the eyebrows take his hair colour, and grey with it
  float dk=1.-smoothstep(.012,.06,l);c=mix(c,uHair*(.7+.6*aN(v.yz*900.)),dk*max(step(1.6,v.y)*smoothstep(.045,.02,v.z),smoothstep(1.632,1.642,v.y)*smoothstep(.050,.058,p.x)*smoothstep(.085,.065,v.z))*.95);
  c=mix(c,vec3(.17,.155,.14)*(.6+.9*aN(v.xy*vec2(500.,900.))),uGrey*.55*(1.-smoothstep(.02,.075,l))*smoothstep(1.654,1.662,v.y)*smoothstep(1.692,1.684,v.y)*smoothstep(.004,.012,p.x)*smoothstep(.070,.060,p.x)*fr);
  float w=0.,wob=.0012*sin(v.x*105.+1.)+.0016*(aN(vec2(v.x*70.,3.))-.5);
  for(int i=0;i<3;i++){float fi=float(i),yy=1.6790+fi*.0074+wob*(1.+.3*fi)-.6*v.x*v.x;w+=.42*smoothstep(.0030,.0,abs(v.y-yy))*smoothstep(.050-.005*fi,.018,p.x)*(.45+.75*aN(vec2(v.x*85.,fi*7.)));}
  w+=.38*aSeg(p,vec2(.0068,1.661),vec2(.0080,1.673),.0028);
  for(int i=0;i<3;i++){float fi=float(i)-1.,a=fi*.42+.08;vec2 o=vec2(.0500,1.6495+fi*.0032);w+=.42*aSeg(p,o,o+.015*vec2(cos(a),sin(a)),.0021);}
  float e=length((p-vec2(.031,1.651))/vec2(.0200,.0130));w+=.42*smoothstep(.17,.0,abs(e-1.))*smoothstep(1.647,1.640,v.y);w+=.16*smoothstep(1.,.6,e)*smoothstep(1.647,1.641,v.y);
  vec2 q=p;q.x-=.0022*sin(clamp((1.611-v.y)/.034,0.,1.)*3.14159);w+=.62*aSeg(q,vec2(.0205,1.611),vec2(.0345,1.577),.0050);w+=.34*aSeg(p,vec2(.0290,1.572),vec2(.0305,1.558),.0034);
  w+=.22*smoothstep(.0030,.0,abs(v.y-1.536-.004*sin(v.x*60.)));
  c*=mix(vec3(1.),vec3(.50,.42,.38),min(.9,w*1.5*uOld)*fr);c=mix(c,c*vec3(1.10,.93,.88),uOld*.55*aN(v.xy*95.)*fr);
  // a boy's cheeks
  float ck=smoothstep(.022,.004,length(p-vec2(.043,1.612)));c=mix(c,c*vec3(1.16,.90,.88),ck*uKid*.55*fr);
  if(uBeard>.5){float ed=(aN(v.xy*420.)-.5)*.006,lip=smoothstep(.80,1.20,length((p-vec2(0.,1.5765))/vec2(.0290,.0092)));
   // moustache, thinning and dropping toward the corners; the chin; the jaw up to the sideburn, in front of the ear
   float mo=smoothstep(1.5985,1.592,v.y+p.x*.26+ed)*smoothstep(1.5795,1.5835,v.y+p.x*p.x*9.)*smoothstep(.038,.028,p.x);
   float co=smoothstep(.0075,.002,abs(p.x-.0305))*smoothstep(1.594,1.586,v.y)*smoothstep(1.555,1.562,v.y);
   float ch=smoothstep(.036,.022,p.x+ed)*smoothstep(1.5715,1.5640,v.y+ed);
   float top=1.571+.052*smoothstep(.092,.030,v.z),jw=smoothstep(top+.004,top-.009,v.y+ed)*smoothstep(.026,.036,p.x)*smoothstep(.018,.030,v.z);
   float m=(uBeard>2.5?max(mo,max(ch,co)):max(max(mo,co),max(ch,jw)))*lip*smoothstep(1.527,1.543,v.y+max(0.,.055-v.z)*.35);
   float n=aH(floor(vec2(v.x*1300.+v.z*900.,v.y*700.))),n2=aN(vec2(v.x*500.+v.z*300.,v.y*190.));float a=uBeard<1.5?.20+.20*n:.58+.30*n2;c=mix(c,uBCol*(.55+.45*n+.45*n2),m*a);}
  return c;}\n`,
 AGEP=`{float ax=abs(transformed.x),y=transformed.y,arm=smoothstep(.21,.27,ax)*step(1.2,y),tor=(1.-smoothstep(.12,.21,ax))*(1.-smoothstep(1.34,1.44,y)),leg=smoothstep(.95,.78,y);
  float b=exp(-pow((y-1.02)/.125,2.))*(1.-arm);transformed.z+=b*uBelly*.085*smoothstep(-.05,.10,transformed.z);transformed.x*=1.+b*uBelly*.12;
  float sl=uKid*.12;float cx=sign(transformed.x)*.115*leg;transformed.x=mix(transformed.x,cx+(transformed.x-cx)*(1.-sl),tor);transformed.z*=1.-sl*tor;
  if(arm>0.){float g=1.-uKid*.17*arm;transformed.y=1.42+(transformed.y-1.42)*g;transformed.z=-.037+(transformed.z+.037)*g;}}`;
/* The model came dressed for football: shiny long-sleeved jersey, shorts, boots. This tailors golf clothes onto the same skeleton,
   working in the bind pose (standing, arms out, metres): a polo cut from the jersey with bare forearms, long trousers, a collar, a
   fitted cap and golf shoes, a glove on the lead hand, and fingers that close round a grip. */
function g3Dress(m,U,shirt,shorts){const T3=G3.T3,V=(x,y,z)=>new T3.Vector3(x,y,z),get=n=>m.getObjectByName('mixamorig'+n),O={};m.updateMatrixWorld(true);m.traverse(o=>{if(o.isMesh){O[o.name.replace(/^.*_/,'')]=o;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;}});
  const bones=O.Body.skeleton.bones,ix={};bones.forEach((b,i)=>ix[b.name.replace('mixamorig','')]=i);const SK=new T3.Skeleton(bones,bones.map(b=>b.matrixWorld.clone().invert()));
  // every vertex of a mesh in bind-pose metres (the file stores them squeezed into whole numbers)
  const unp=(o)=>{const a=o.geometry.attributes,n=a.position.count,kp=a.position.normalized?32767:1,kn=a.normal.normalized?(a.normal.array instanceof Int8Array?127:32767):1,kw=a.skinWeight.normalized?(a.skinWeight.array instanceof Uint8Array?255:65535):1,P=new Float32Array(n*3),N=new Float32Array(n*3),W=new Float32Array(n*4),I=new Uint16Array(n*4),bm=o.skeleton.bones.map((b,i)=>new T3.Matrix4().multiplyMatrices(b.matrixWorld,o.skeleton.boneInverses[i]).multiply(o.bindMatrix)),g=['getX','getY','getZ','getW'],v=V(0,0,0);
    for(let i=0;i<n;i++)for(let k=0;k<4;k++){const w=a.skinWeight[g[k]](i)/kw,b=a.skinIndex[g[k]](i);W[i*4+k]=w;I[i*4+k]=ix[o.skeleton.bones[b].name.replace('mixamorig','')];if(!w)continue;v.set(a.position.getX(i)/kp,a.position.getY(i)/kp,a.position.getZ(i)/kp).applyMatrix4(bm[b]);P[i*3]+=v.x*w;P[i*3+1]+=v.y*w;P[i*3+2]+=v.z*w;
      const e=bm[b].elements,x=a.normal.getX(i)/kn,y=a.normal.getY(i)/kn,z=a.normal.getZ(i)/kn;N[i*3]+=(e[0]*x+e[4]*y+e[8]*z)*w;N[i*3+1]+=(e[1]*x+e[5]*y+e[9]*z)*w;N[i*3+2]+=(e[2]*x+e[6]*y+e[10]*z)*w;}
    return {P,N,W,I,n};};
  const skin=(g,mat)=>{mat.skinning=true;const o=new T3.SkinnedMesh(g,mat);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;m.add(o);o.updateMatrixWorld(true);o.bind(SK,new T3.Matrix4());return o;};
  const keep=(geo,P,f)=>{const s=geo.index.array,out=[];for(let i=0;i<s.length;i+=3)if(f(s[i])&&f(s[i+1])&&f(s[i+2]))out.push(s[i],s[i+1],s[i+2]);return out;};
  const std=(c,o)=>new T3.MeshStandardMaterial(Object.assign({color:c,roughness:1,metalness:0,envMapIntensity:.45},o||{}));
  // a tube round a line of rings: each ring has a centre, a radius for each angle, and the bones that carry it
  const tube=(rings,sg,horiz)=>{const p=[],w=[],ii=[],id=[];rings.forEach(r=>{for(let j=0;j<sg;j++){const t=j/sg*6.28318,R=r.r(t),c=Math.cos(t)*R,s=Math.sin(t)*R;horiz?p.push(r.c[0],r.c[1]+c,r.c[2]+s):p.push(r.c[0]+c,r.c[1],r.c[2]+s);const b=r.b.concat([[0,0],[0,0],[0,0]]).slice(0,4);b.forEach(q=>{ii.push(q[1]?ix[q[0]]:0);w.push(q[1]);});}});
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<sg;j++){const a=i*sg+j,b=i*sg+(j+1)%sg,c=a+sg,d=b+sg;id.push(a,b,c,b,d,c);}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('skinIndex',new T3.Uint16BufferAttribute(ii,4));g.setAttribute('skinWeight',new T3.Float32BufferAttribute(w,4));g.setIndex(id);g.computeVertexNormals();
    // normals must point out from the middle whichever way the rings were wound
    const nn=g.attributes.normal,r0=rings[1].c,k=sg;if((p[k*3]-r0[0])*nn.getX(k)+(p[k*3+1]-r0[1])*nn.getY(k)+(p[k*3+2]-r0[2])*nn.getZ(k)<0){for(let i=0;i<id.length;i+=3){const q=id[i];id[i]=id[i+1];id[i+1]=q;}g.setIndex(id);g.computeVertexNormals();}return g;};
  const mixW=(a,b,t)=>t<=0?[[a,1]]:t>=1?[[b,1]]:[[a,1-t],[b,t]],ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],curve=(T,x)=>{let i=0;while(i<T.length-2&&x>T[i+1][0])i++;const [x0,a]=T[i],[x1,b]=T[i+1],t=ss(x0,x1,x);return a+(b-a)*t;},at=n=>get(n).getWorldPosition(V(0,0,0)).toArray();
  // --- skin: the head and hands, minus the bare legs; the lead hand wears a white glove ---
  const wrist={};{const o=O.Body,u=unp(o),g=new T3.BufferGeometry(),bw=u.P.slice(),J=n=>get(n).getWorldPosition(V(0,0,0));
    // the hands can't bend on their own (the file has no finger joints left), so close them here, joint by joint, round a grip about as thick as a thumb
    for(const sd of ['Left','Right']){const k=sd==='Left'?-1:1,Z=V(0,0,k),ch=[['Index',50,78,46,Z],['Middle',58,82,50,Z],['Ring',64,84,50,Z],['Pinky',68,82,50,Z],['Thumb',34,22,14,V(0,-k*.86,k*.5).normalize()]].map(([f,a,b,c,ax])=>{const q=[1,2,3,4].map(i=>J(sd+'Hand'+f+i));return {f,q,a:[a,b,c],ax,s:[0,q[0].distanceTo(q[1]),q[0].distanceTo(q[1])+q[1].distanceTo(q[2])]};}),v=V(0,0,0),nn=V(0,0,0),d=V(0,0,0),e=V(0,0,0),rq=new T3.Quaternion();
      let x0=9;for(let i=0;i<u.n;i++)if(u.P[i*3]*-k>.6&&Math.abs(u.P[i*3])<x0)x0=Math.abs(u.P[i*3]);const wb=[9,-9,9,-9];for(let i=0;i<u.n;i++)if(u.P[i*3]*-k>.6&&Math.abs(u.P[i*3])<x0+.012){wb[0]=Math.min(wb[0],u.P[i*3+1]);wb[1]=Math.max(wb[1],u.P[i*3+1]);wb[2]=Math.min(wb[2],u.P[i*3+2]);wb[3]=Math.max(wb[3],u.P[i*3+2]);}wrist[sd]={x:x0,y:(wb[0]+wb[1])/2,z:(wb[2]+wb[3])/2,ry:(wb[1]-wb[0])/2,rz:(wb[3]-wb[2])/2};
      for(let i=0;i<u.n;i++){if(u.P[i*3]*-k<.6)continue;v.set(u.P[i*3],u.P[i*3+1],u.P[i*3+2]);nn.set(u.N[i*3],u.N[i*3+1],u.N[i*3+2]);
        let best=1e9,F=null,S=0;for(const c of ch){for(let j=0;j<3;j++){d.subVectors(c.q[j+1],c.q[j]);const L=d.length();d.divideScalar(L);e.subVectors(v,c.q[j]);let t=e.dot(d);if(j>0)t=Math.max(0,t);if(j<2)t=Math.min(L,t);const tc=Math.max(j?0:-.004,t),q=e.addScaledVector(d,-tc).lengthSq();if(q<best){best=q;F=c;S=c.s[j]+t;}}}
        for(let j=2;j>=0;j--){const wd=F.f==='Thumb'?.012:.0085,t=ss(-wd,wd,S-F.s[j]);if(!t)continue;rq.setFromAxisAngle(F.ax,F.a[j]*t*Math.PI/180);v.sub(F.q[j]).applyQuaternion(rq).add(F.q[j]);nn.applyQuaternion(rq);}
        u.P[i*3]=v.x;u.P[i*3+1]=v.y;u.P[i*3+2]=v.z;u.N[i*3]=nn.x;u.N[i*3+1]=nn.y;u.N[i*3+2]=nn.z;for(let q=0;q<4;q++){u.I[i*4+q]=ix[sd+'Hand'];u.W[i*4+q]=q?0:1;}}}
    g.setAttribute('position',new T3.BufferAttribute(u.P,3));g.setAttribute('normal',new T3.BufferAttribute(u.N,3));g.setAttribute('uv',o.geometry.attributes.uv);g.setAttribute('bw',new T3.BufferAttribute(bw,3));g.setAttribute('skinIndex',new T3.BufferAttribute(u.I,4));g.setAttribute('skinWeight',new T3.BufferAttribute(u.W,4));g.setIndex(keep(o.geometry,bw,i=>bw[i*3+1]>1));o.visible=false;const mt=o.material.clone();mt.metalness=0;mt.metalnessMap=null;mt.roughness=1;mt.envMapIntensity=.5;
    mt.onBeforeCompile=sh=>{sh.uniforms.uTone=U.skin;sh.uniforms.uHair=U.hair;Object.assign(sh.uniforms,U.age);
      // a boy's face is narrower with a softer, shorter jaw; an older man's is heavier along it
      sh.vertexShader='attribute vec3 bw;varying vec3 vB;\n'+AGEU+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vB=bw;if(abs(bw.x)<.12&&bw.y>1.5){float jw=smoothstep(1.63,1.565,bw.y)*smoothstep(1.505,1.55,bw.y);transformed.x*=1.+jw*(.025*uOld+.035*uBelly-.075*uKid);transformed.y+=jw*smoothstep(.02,.07,bw.z)*.006*uKid;transformed.z+=jw*smoothstep(.02,.07,bw.z)*(-.003*uKid);}`);
      sh.fragmentShader='uniform vec3 uTone,uHair,uBCol;uniform float uKid,uOld,uGrey,uBeard,uBelly;varying vec3 vB;\n'+AGEF+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));vec3 sk=mix(diffuseColor.rgb,uTone*min(2.2,l/.164),.9);float gl=step(.6,vB.x);sk=ageFace(sk,l,vB);diffuseColor.rgb=mix(sk,vec3(.74,.75,.76)*(.72+1.3*min(l,.25)),gl);}');};skin(g,mt);}
  // --- hair stops where the cap starts ---
  {const o=O.Hair,u=unp(o);o.geometry.setAttribute('bw',new T3.BufferAttribute(u.P,3));const mt=o.material=o.material.clone();mt.transparent=false;mt.alphaTest=.45;mt.roughness=.85;mt.metalness=0;mt.envMapIntensity=.4;mt.onBeforeCompile=sh=>{sh.uniforms.uHair=U.hair;sh.uniforms.uGrey=U.age.uGrey;sh.vertexShader='attribute vec3 bw;varying vec3 vB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=bw;');
      sh.fragmentShader='uniform vec3 uHair;uniform float uGrey;varying vec3 vB;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vB.y>1.697+vB.z*.12)discard;float gs=fract(sin(dot(floor(vB.xyz*vec3(700.,160.,700.)),vec3(12.9,78.2,37.7)))*43758.5);diffuseColor.rgb=mix(uHair,vec3(.46,.42,.37),uGrey*.45*gs);');};}
  if(O.Eyelashes){const mt=O.Eyelashes.material=O.Eyelashes.material.clone();mt.transparent=false;mt.alphaTest=.45;}
  O.Socks.visible=false;
  // --- shoes: white leather uppers on a grey sole, studs trimmed off ---
  {const o=O.Shoes,u=unp(o);o.geometry.setAttribute('bw',new T3.BufferAttribute(u.P,3));const mt=o.material=o.material.clone();mt.map=null;mt.color.set('#ffffff');mt.metalness=0;mt.metalnessMap=null;mt.roughnessMap=null;mt.roughness=.55;mt.envMapIntensity=.6;
    mt.onBeforeCompile=sh=>{sh.vertexShader='attribute vec3 bw;varying vec3 vB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=bw;');sh.fragmentShader='varying vec3 vB;\n'+sh.fragmentShader.replace('#include <map_fragment>','if(vB.y<.021)discard;diffuseColor.rgb=mix(vec3(.10,.11,.13),mix(vec3(.62),vec3(.80,.80,.78),step(.05,vB.y)),step(.031,vB.y));');};}
  // --- the polo: the jersey's body, sleeves cut above the elbow ---
  const cloth=(bp)=>{const mt=std('#ffffff',{side:T3.DoubleSide});mt.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U.age);sh.vertexShader=AGEU+'varying vec3 vB;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',AGEN).replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;'+AGEP);sh.fragmentShader='varying vec3 vB;\n'+sh.fragmentShader.replace('#include <map_fragment>',bp+'\nif(!gl_FrontFacing)diffuseColor.rgb*=.35;');};mt.customProgramCacheKey=()=>bp;return mt;};
  {const o=O.Shirt,u=unp(o),g=new T3.BufferGeometry(),CUT=.395;for(let i=0;i<u.n;i++){const x=Math.abs(u.P[i*3]);if(x>.2){// the sleeve opens out a little toward its hem
        const f=1+.3*ss(.24,CUT,x);u.P[i*3+1]=1.418+(u.P[i*3+1]-1.418)*f;u.P[i*3+2]=-.036+(u.P[i*3+2]+.036)*f;}}
    g.setAttribute('position',new T3.BufferAttribute(u.P,3));g.setAttribute('normal',new T3.BufferAttribute(u.N,3));g.setAttribute('uv',o.geometry.attributes.uv);g.setAttribute('skinIndex',new T3.BufferAttribute(u.I,4));g.setAttribute('skinWeight',new T3.BufferAttribute(u.W,4));g.setIndex(keep(o.geometry,u.P,i=>Math.abs(u.P[i*3])<CUT+.03));o.visible=false;
    // hems, a buttoned placket and a hint of the shirt's creases, all by place on the cloth
    const mt=cloth(`{float ax=abs(vB.x);if(ax>.4)discard;
      if(uFlOn>.5){float fv=clamp((vB.y-.925)/.55,.01,.99),fu=vB.x/.39;vec3 fa=texture2D(uFl,vec2(clamp(.5+fu,.012,.988),fv)).rgb,fb=texture2D(uFl,vec2(clamp(.5-fu,.012,.988),fv)).rgb;diffuseColor.rgb*=pow(vB.z<-.036&&ax<.2?fb:fa,vec3(2.2));}
      float d=1.;d*=1.-.22*smoothstep(.0022,.0,abs(ax-.378));d*=1.-.2*smoothstep(.002,.0,abs(vB.y-.925));
      if(vB.z>0.&&vB.y>1.352){float p=smoothstep(.0016,.0,abs(ax-.0135));d*=1.-.3*p;if(ax<.0135)d*=1.05;float b1=length(vec2(vB.x,vB.y-1.378)),b2=length(vec2(vB.x,vB.y-1.42));float bt=smoothstep(.0052,.0044,min(b1,b2));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82),bt);}
      if(vB.z>0.)d*=1.-.3*smoothstep(.0016,.0,abs(vB.y-1.352))*step(ax,.0135);
      d*=.97+.03*sin(vB.x*2600.)*sin(vB.y*2600.);diffuseColor.rgb*=d;}`);
    mt.normalMap=o.material.normalMap;mt.normalScale=new T3.Vector2(.55,.55);const base=mt.onBeforeCompile;mt.onBeforeCompile=sh=>{base(sh);Object.assign(sh.uniforms,U.fl);sh.fragmentShader='uniform sampler2D uFl;uniform float uFlOn;\n'+sh.fragmentShader;const ch=T3.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*(1.-step(.03,vB.x)*step(vB.x,.14)*step(1.24,vB.y)*step(vB.y,1.42)*step(0.,vB.z))*step(abs(vB.x),.3);');sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>',ch);};
    shirt.push(mt);skin(g,mt);}
  // --- bare arms, from inside the sleeve to the wrist ---
  const armM=std('#ffffff',{roughness:.62});armM.onBeforeCompile=sh=>{sh.uniforms.uTone=U.skin;Object.assign(sh.uniforms,U.age);sh.vertexShader=AGEU+'varying vec3 vB;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;{float g=1.-uKid*.17*(1.-smoothstep(.58,.65,abs(position.x)));transformed.y=1.42+(transformed.y-1.42)*g;transformed.z=-.037+(transformed.z+.037)*g;}');sh.fragmentShader='uniform vec3 uTone;varying vec3 vB;\n'+sh.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=uTone*(1.02+.08*sin(vB.x*37.)*sin(vB.z*60.));\nif(vB.x>.668)diffuseColor.rgb=vec3(.74,.75,.76)*(vB.x<.673?.55:1.);');};
  for(const sd of ['Left','Right']){const k=sd==='Left'?1:-1,A=at(sd+'Arm'),E=at(sd+'ForeArm'),H=at(sd+'Hand'),rs=[];const wr=wrist[sd],xe=wr.x+.022;for(let i=0;i<=22;i++){const x=.335+i/22*(xe-.335),t=x<Math.abs(E[0])?(x-Math.abs(A[0]))/(Math.abs(E[0])-Math.abs(A[0])):0,c=x<Math.abs(E[0])?lerp3(A,E,t):lerp3(E,H,(x-Math.abs(E[0]))/(Math.abs(H[0])-Math.abs(E[0])));
      const ry=curve([[.33,.024],[.375,.036],[.41,.04],[.455,.039],[.53,.043],[.62,.033],[wr.x-.012,wr.ry*1.03],[wr.x+.004,wr.ry*.98],[wr.x+.022,wr.ry*.8]],x),rz=curve([[.33,.024],[.375,.037],[.41,.041],[.455,.04],[.53,.046],[.62,.038],[wr.x-.012,wr.rz*1.03],[wr.x+.004,wr.rz*.98],[wr.x+.022,wr.rz*.8]],x),wt=ss(.6,wr.x-.01,x);c[1]+=(wr.y-c[1])*wt;c[2]+=(wr.z-c[2])*wt;
      rs.push({c:[k*x,c[1],c[2]],r:t2=>1/Math.sqrt(Math.pow(Math.cos(t2)/ry,2)+Math.pow(Math.sin(t2)/rz,2)),b:x<.6?mixW(sd+'Arm',sd+'ForeArm',ss(.425,.515,x)):mixW(sd+'ForeArm',sd+'Hand',ss(.635,wr.x+.004,x))});}skin(tube(rs,18,true),armM);}
  // --- long trousers: the shorts' seat, then each leg carried on down to the shoe ---
  {const o=O.Shorts,u=unp(o),g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(u.P,3));g.setAttribute('normal',new T3.BufferAttribute(u.N,3));g.setAttribute('skinIndex',new T3.BufferAttribute(u.I,4));g.setAttribute('skinWeight',new T3.BufferAttribute(u.W,4));g.setIndex(keep(o.geometry,u.P,i=>u.P[i*3+1]>.715));o.visible=false;
    const mt=cloth('diffuseColor.rgb*=.97+.03*sin(vB.x*2400.)*sin(vB.y*2400.);');shorts.push(mt);skin(g,mt);
    for(const sd of ['Left','Right']){const k=sd==='Left'?1:-1,Hp=at(sd+'UpLeg'),K=at(sd+'Leg'),F=at(sd+'Foot'),sg=28;
      // how far the shorts stand off the leg, all the way round, where the new leg begins
      const cen=y=>y>K[1]?lerp3(Hp,K,(Hp[1]-y)/(Hp[1]-K[1])):lerp3(K,F,(K[1]-y)/(K[1]-F[1])),fit=y=>{const c=cen(y),R=new Array(sg).fill(0);for(let i=0;i<u.n;i++){if(Math.abs(u.P[i*3+1]-y)>.022||u.P[i*3]*k<.004)continue;const dx=u.P[i*3]-c[0],dz=u.P[i*3+2]-c[2],j=Math.round((Math.atan2(dz,dx)+6.28318)/6.28318*sg)%sg;R[j]=Math.max(R[j],Math.hypot(dx,dz));}
        for(let q=0;q<3;q++)for(let j=0;j<sg;j++)if(!R[j]){const a=R[(j+1)%sg],b=R[(j+sg-1)%sg];if(a||b)R[j]=a&&b?(a+b)/2:a||b;}return R;},f0=fit(.76),f1=fit(.715),rs=[];
      for(let i=0;i<=30;i++){const y=.765-i/30*(.765-.062),c=cen(Math.max(y,F[1]));if(y<F[1]){c[1]=y;c[2]+=(F[1]-y)*.25;}c[1]=y;
        const rx=curve([[.06,.066],[.14,.063],[.3,.066],[.42,.071],[.52,.074],[.62,.084],[.76,.098]],y),rz=curve([[.06,.083],[.14,.074],[.3,.074],[.42,.078],[.52,.079],[.62,.09],[.76,.105]],y),blend=ss(.71,.52,y);
        rs.push({c,r:t=>{const j=Math.round(t/6.28318*sg)%sg,fr=ss(.715,.76,y),sh=(f1[j]*(1-fr)+f0[j]*fr)*(y>.735?.985:1.004),e=1/Math.sqrt(Math.pow(Math.cos(t)/rx,2)+Math.pow(Math.sin(t)/rz,2)),crease=.0035*Math.exp(-Math.pow(Math.sin((t-1.5708)/2)/.09,2)),fold=(.0022*Math.sin(y*95+Math.sin(t*2+k)*1.6)*ss(.24,.08,y)+.0016*Math.sin(y*70+t*2.2)*Math.exp(-Math.pow((y-.5)/.07,2)))*1.5;return (sh||e)*(1-blend)+e*blend+(crease+fold)*blend;},
          b:y>.3?mixW(sd+'Leg',sd+'UpLeg',ss(.445,.595,y)):mixW(sd+'Foot',sd+'Leg',ss(-.02,.15,y))});}
      skin(tube(rs,sg,false),mt);}}
  // --- the collar: a folded band, open at the throat ---
  {const p=[],w=[],ii=[],id=[],sg=30,prof=[[.0,.016,0],[.004,.034,0],[.0095,.036,0],[.017,.02,1],[.0235,.002,2]];for(let j=0;j<=sg;j++){const t=.2+(2*Math.PI-.4)*j/sg,fr=Math.pow(Math.abs(j/sg*2-1),5),ft=(Math.cos(t)+1)/2;prof.forEach(([o,y,d])=>{const R=.061+o+d*fr*.004;p.push(Math.sin(t)*R*1.04,1.494+y-ft*.047-fr*d*.012,-.024+Math.cos(t)*R*1.06);ii.push(ix.Neck,ix.Spine2,0,0);w.push(.35,.65,0,0);});}
    const n=prof.length;for(let j=0;j<sg;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+n;id.push(a,b,a+1,b,b+1,a+1);}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('skinIndex',new T3.Uint16BufferAttribute(ii,4));g.setAttribute('skinWeight',new T3.Float32BufferAttribute(w,4));g.setIndex(id);g.computeVertexNormals();const mt=std('#ffffff',{side:T3.DoubleSide});shirt.push(mt);skin(g,mt);}
  // --- the cap: a fitted dome with seams and a curved peak ---
  const capM=std('#ffffff',{roughness:.95,side:T3.DoubleSide,vertexColors:true});{const cap=new T3.Group(),rx=.0985,rz=.1135,ry=.104,p=[],c=[],id=[],U2=48,V2=12;for(let i=0;i<=V2;i++)for(let j=0;j<=U2;j++){const a=j/U2*6.28318,e=i/V2*1.5708,q=Math.pow(Math.max(0,Math.cos(e)),.82);p.push(Math.sin(a)*rx*q,Math.pow(Math.sin(e),.95)*ry,Math.cos(a)*rz*q);const sm=(j%8===0||i<1)?.72:1;c.push(sm,sm,sm);}
    for(let i=0;i<V2;i++)for(let j=0;j<U2;j++){const a=i*(U2+1)+j,b=a+U2+1;id.push(a,a+1,b,a+1,b+1,b);}const mk=(p,c,id)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();const o=new T3.Mesh(g,capM);o.castShadow=true;cap.add(o);};mk(p,c,id);
    const bp=[],bc=[],bi=[],A=20,R=7;for(const top of [1,0])for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const a=(j/A-.5)*2.7,t=i/R,s=Math.sin(a),len=.074*Math.pow(Math.max(0,Math.cos(a*.83)),.72);bp.push(s*(rx+.001)+s*len*t*.16,.004-.021*s*s*t-.013*t*t-(top?0:.0035),Math.cos(a)*(rz-.002)+len*t);const k=top?1:.45;bc.push(k,k,k);}
    const n=(R+1)*(A+1);for(let l=0;l<2;l++)for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=l*n+i*(A+1)+j,b=a+A+1;l?bi.push(a,b,a+1,a+1,b,b+1):bi.push(a,a+1,b,a+1,b+1,b);}for(let j=0;j<A;j++){const a=R*(A+1)+j,b=a+n;bi.push(a,a+1,b,a+1,b+1,b);}mk(bp,bc,bi);
    const bt=new T3.Mesh(new T3.SphereGeometry(.008,10,8),std('#ffffff'));bt.material=capM.clone();bt.material.vertexColors=false;bt.position.y=ry;bt.scale.y=.5;cap.add(bt);capM.userData.btn=bt.material;cap.position.set(0,1.693,.01);cap.rotation.x=-.12;cap.scale.set(.985,.94,.97);m.add(cap);cap.updateMatrixWorld(true);get('Head').attach(cap);}
  // --- the hands: closed round a grip about as thick as a thumb ---
  const palm={};for(const sd of ['Left','Right']){const k=sd==='Left'?-1:1,ax=V(0,0,k);const H=get(sd+'Hand'),iq=H.getWorldQuaternion(new T3.Quaternion()).invert(),hp=H.getWorldPosition(V(0,0,0)),k1=get(sd+'HandMiddle1').getWorldPosition(V(0,0,0));palm[sd]={axis:V(-k*Math.sin(.38),0,Math.cos(.38)).applyQuaternion(iq).normalize(),at:k1.sub(hp).add(V(-k*.011,-.0235,0)).applyQuaternion(iq)};}
  const rest={};PROB.forEach(n=>{const b=get(n);rest[n]={q:b.getWorldQuaternion(new T3.Quaternion()),p:b.getWorldPosition(V(0,0,0))};});return {capM,palm,rest};}
function g3LoadModel(){const g=G3;if(!g||g.fail||g.M||g.mLoading)return;const T3=g.T3;
  if(!T3.GLTFLoader){if(!g.ldr){g.ldr=1;const s=document.createElement('script');s.src='vendor/GLTFLoader-r128.js';s.onload=()=>g3LoadModel();s.onerror=()=>{g.mLoading=true;};document.head.appendChild(s);}return;}
  g.mLoading=true;const L=new T3.GLTFLoader(),get=f=>new Promise((ok,no)=>L.load('models/'+f+'.glb',ok,undefined,no));
  get('golfer').then(gl=>{
    const root=new T3.Group(),m=gl.scene,rig=new T3.Group();root.add(m);root.visible=false;rig.add(root);g.scene.add(rig);const shirt=[],shorts=[],U={skin:{value:new T3.Color()},hair:{value:new T3.Color()},age:{uKid:{value:0},uOld:{value:0},uBelly:{value:0},uGrey:{value:0},uBeard:{value:0},uBCol:{value:new T3.Color()}},fl:{uFl:{value:new T3.Texture()},uFlOn:{value:0}}};
    const D3=g3Dress(m,U,shirt,shorts),capM=D3.capM;
    g.M={root,rig,m,shirt,shorts,capM,U,palm:D3.palm,rest:D3.rest,B:n=>m.getObjectByName('mixamorig'+n)};}).catch(()=>{});}
// how a golfer looks, by where he's from: a range of skin tones and hair colours per region, the pick fixed per golfer
const G3LOOK={ea:[['#efcfb2','#e6c19f','#dcb38f'],['#14110f','#1b1612']],sea:[['#ddb08a','#cf9e76','#c08d63'],['#14110f','#1b1612']],sa:[['#c99a72','#b5845d','#9c6c48'],['#14110f','#1b1612']],
  ne:[['#f4dccb','#efd2bd','#e6c4aa'],['#c9a66b','#a87e4c','#7a5634','#4e3826','#2e231b','#9c4a28']],se:[['#ebc6a6','#e0b693','#d4a683'],['#3a2a1e','#2a1f17','#1b1612','#5a4030']],
  me:[['#dcb08b','#cc9c76','#b98862'],['#1b1612','#2a1f17']],af:[['#7a4c2e','#68401f','#8a5a3a','#553521'],['#0f0d0c','#16120f']],
  la:[['#e6bf9c','#d2a47c','#bb8a63','#8f6043'],['#1b1612','#2a1f17','#3a2a1e']],mix:[['#f2d6c2','#e6c19f','#d2a47c','#b5845d','#8a5a3a','#6e4426'],['#c9a66b','#7a5634','#3a2a1e','#1b1612','#0f0d0c']]};
const G3REG={JP:'ea',KR:'ea',CN:'ea',TW:'ea',HK:'ea',MN:'ea',TH:'sea',PH:'sea',VN:'sea',MY:'sea',ID:'sea',SG:'sea',IN:'sa',PK:'sa',BD:'sa',LK:'sa',NP:'sa',
  SE:'ne',NO:'ne',DK:'ne',FI:'ne',IS:'ne',NL:'ne',DE:'ne',BE:'ne',ENG:'ne',SCO:'ne',WAL:'ne',IE:'ne',PL:'ne',CZ:'ne',AT:'ne',CH:'ne',RU:'ne',
  ES:'se',IT:'se',FR:'se',PT:'se',GR:'se',EG:'me',DZ:'me',MA:'me',TN:'me',LY:'me',SA:'me',AE:'me',TR:'me',IL:'me',IR:'me',
  MX:'la',AR:'la',CO:'la',CL:'la',PE:'la',VE:'la',PY:'la',UY:'la',BR:'mix',US:'mix',CA:'mix',AU:'mix',NZ:'mix',ZA:'mix'};
const AFRICA='AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ GQ ER SZ ET GA GM GH GN GW KE LS LR MG MW ML MR MU MZ NA NE NG RW ST SN SC SL SO SS SD TZ TG UG ZM ZW'.split(' ');
function g3Look(who){const id=String(who&&who.id||''),reg=G3REG[who&&who.country]||(AFRICA.includes(who&&who.country)?'af':'mix'),L=G3LOOK[reg];let hs=7;for(const ch of id)hs=(hs*31+ch.charCodeAt(0))>>>0;
  return {skin:L[0][hs%L[0].length],hair:L[1][(hs>>>8)%L[1].length],shorts:['#2f3a4c','#c9b68e','#55595f','#e9e5da','#1f2328'][(hs>>>4)%5],cap:['#ffffff','#1f2328','#2f3a4c','#ffffff'][(hs>>>12)%4]};}
/* ---------- the swing, built rather than recorded ----------
   Every joint is placed from golf positions: where the hips and chest have turned to, where the hands are, which way the shaft
   and clubface point. The timing and the path of the hands and club were measured from a real driver swing filmed at 30 frames
   a second (backswing 25 frames, downswing 9). x is toward the target, y up, z toward the ball; angles in degrees; time in
   seconds from impact. Turn: minus is away from the target. */
const PROL=.65,PROG={Left:[.42,-.7],Right:[.38,0]}; // how each hand sits: the grip's slant across the palm, and how far the hand is turned round it
const PRO={driver:{
  // time, hands [x,y,z], shaft direction (grip to head), clubface direction
  club:[[-1.2,[-.101,.715,.283],[.075,-.66,.75],[.91,-.262,-.322]],[-1.13,[-.101,.715,.283],[.075,-.66,.75],[.91,-.262,-.322]],[-.97,[-.206,.736,.266],[-.22,-.655,.72],[.946,-.323,-.005]],[-.87,[-.302,.78,.235],[-.6,-.6,.53],[.791,-.346,.504]],[-.8,[-.452,.87,.197],[-.96,-.22,.1],[.171,-.324,.93]],[-.767,[-.477,.9,.176],[-.98,.08,-.18],[-.194,-.218,.956]],[-.7,[-.536,1.067,.099],[-.55,.6,-.58],[-.615,.178,.768]],[-.6,[-.539,1.301,-.024],[-.12,.8,-.59],[-.599,.415,.685]],[-.5,[-.408,1.524,-.128],[.32,.86,-.38],[-.56,.5,.66]],[-.433,[-.265,1.597,-.135],[.8,.58,-.1],[-.418,.681,.601]],[-.367,[-.158,1.606,-.106],[.97,.12,.17],[-.202,.766,.611]],[-.3,[-.122,1.598,-.083],[.95,-.1,.27],[-.099,.767,.634]],[-.2,[-.193,1.551,-.077],[.95,.18,.18],[-.257,.764,.592]],[-.167,[-.297,1.485,-.07],[.83,.54,-.06],[-.422,.711,.562]],[-.133,[-.435,1.34,-.006],[.28,.86,-.42],[-.61,.499,.616]],[-.1,[-.447,1.12,.13],[-.18,.76,-.62],[-.636,.392,.665]],[-.067,[-.317,.934,.272],[-.62,.38,-.68],[-.672,.186,.717]],[-.033,[-.095,.81,.373],[-.88,-.42,.1],[.214,-.222,.951]],[0,[.044,.796,.365],[-.005,-.7,.71],[1,-.004,.004]],[.033,[.183,.827,.336],[.5,-.62,.6],[.695,-.125,-.708]],[.067,[.343,.902,.364],[.97,-.12,.2],[.165,-.255,-.953]],[.1,[.59,1.147,.291],[.86,.46,-.2],[.04,-.46,-.887]],[.14,[.52,1.54,.09],[.15,.9,-.42],[.194,-.441,-.876]],[.18,[.36,1.7,0],[-.42,.8,-.42],[.235,-.352,-.906]],[.215,[.23,1.75,-.03],[-.8,.48,-.35],[.234,-.287,-.929]],[.25,[.13,1.75,-.04],[-.98,-.12,.12],[-.095,-.197,-.976]],[.29,[.05,1.71,-.05],[-.75,-.48,.45],[-.371,-.257,-.892]],[.33,[.01,1.67,-.05],[-.42,-.66,.62],[-.537,-.371,-.758]],[.4,[-.02,1.62,-.06],[-.1,-.66,.75],[-.607,-.555,-.569]],[.5,[-.03,1.58,-.06],[.06,-.57,.82],[-.612,-.67,-.421]],[.65,[-.03,1.56,-.06],[.09,-.54,.84],[-.611,-.694,-.381]],[1.6,[-.01,1.53,-.05],[.04,-.6,.8],[-.637,-.631,-.442]]],
  // time, hips [x,y,z] turn, bend, lean | chest turn, bend, lean | head turn, bend, lean
  body:[[-1.20,0,.862,-.075,0,20,1,2,38,9,0,38,5],[-1.13,0,.862,-.075,0,20,1,2,38,9,0,38,5],[-.87,-.012,.861,-.07,-9,20,1,-28,37,6,-3,38,4],[-.70,-.018,.859,-.06,-24,19,0,-62,34,1,-9,36,2],[-.50,-.015,.857,-.05,-38,18,-1,-86,33,-1,-15,36,1],[-.36,.0,.855,-.045,-43,18,-1,-95,33,-1,-18,36,2],[-.28,.018,.853,-.045,-38,19,0,-95,33,1,-19,36,4],[-.20,.045,.850,-.045,-22,19,2,-84,34,5,-19,36,7],[-.133,.065,.856,-.045,0,18,4,-58,34,9,-17,36,10],[-.067,.080,.872,-.045,24,14,5,-24,36,16,-13,38,14],[0,.092,.888,-.035,40,9,5,10,36,20,-8,38,16],
    [.067,.10,.894,-.02,53,7,4,38,34,17,-2,38,16],[.133,.108,.898,-.005,66,6,3,62,32,12,8,36,13],[.20,.115,.902,.01,77,5,2,82,28,12,30,31,11],[.30,.125,.905,.02,87,4,1,103,21,7,60,21,7],[.45,.13,.905,.025,93,3,1,118,14,4,82,10,3],[.60,.132,.905,.025,94,2,0,120,11,3,86,7,2],[1.6,.132,.905,.025,92,2,0,114,9,2,86,5,1]],
  // time, trail heel lift, trail foot turn, lead foot turn
  feet:[[-1.2,0,0,0],[-.2,0,0,0],[-.10,3,2,0],[-.033,10,5,0],[0,15,8,0],[.067,25,16,0],[.133,36,28,2],[.25,54,48,6],[.45,72,66,10],[.7,76,70,10],[1.6,76,70,10]],
  turn:[[-1.2,0],[-1.13,0],[-.97,10],[-.87,30],[-.80,52],[-.767,60],[-.70,72],[-.60,80],[-.50,82],[-.20,82],[-.10,78],[-.067,68],[-.033,40],[0,0],[.033,-36],[.067,-58],[.10,-70],[.14,-78],[.215,-84],[.33,-90],[1.6,-92]],stance:.235,ballX:.115},iron:{
  club:[[-1.2,[.022,.729,.3],[-.06,-.82,.57],[.946,-.229,-.23]],[-1.13,[.022,.729,.3],[-.06,-.82,.57],[.946,-.229,-.23]],[-.97,[-.101,.726,.303],[-.38,-.74,.55],[.913,-.396,.098]],[-.87,[-.26,.752,.264],[-.68,-.56,.47],[.723,-.414,.553]],[-.8,[-.459,.878,.192],[-.97,-.02,.12],[.124,-.234,.964]],[-.75,[-.528,.991,.148],[-.93,.28,-.22],[-.238,-.029,.971]],[-.68,[-.562,1.17,.07],[-.52,.66,-.54],[-.467,.31,.828]],[-.59,[-.526,1.351,-.002],[-.05,.88,-.47],[-.408,.412,.815]],[-.5,[-.432,1.506,-.087],[.22,.88,-.42],[-.37,.474,.799]],[-.42,[-.324,1.593,-.123],[.5,.78,-.36],[-.331,.562,.758]],[-.34,[-.267,1.617,-.127],[.64,.7,-.3],[-.305,.597,.742]],[-.28,[-.259,1.609,-.129],[.64,.7,-.3],[-.305,.597,.742]],[-.2,[-.347,1.525,-.095],[.4,.85,-.34],[-.377,.492,.785]],[-.15,[-.435,1.381,-.022],[.12,.9,-.42],[-.423,.429,.798]],[-.11,[-.466,1.175,.086],[-.28,.8,-.52],[-.441,.376,.815]],[-.08,[-.407,.998,.197],[-.62,.52,-.58],[-.494,.315,.81]],[-.05,[-.247,.82,.313],[-.98,-.02,-.1],[-.101,-.012,.995]],[-.025,[-.031,.759,.358],[-.78,-.55,.28],[.488,-.269,.83]],[0,[.163,.763,.326],[-.21,-.84,.5],[.978,-.18,.107]],[.03,[.287,.827,.307],[.25,-.8,.54],[.822,-.119,-.557]],[.06,[.368,.879,.287],[.72,-.55,.42],[.443,-.1,-.891]],[.09,[.494,.989,.296],[.98,-.08,.1],[.082,-.215,-.973]],[.125,[.58,1.32,.17],[.86,.48,-.18],[.013,-.371,-.928]],[.17,[.5,1.53,.07],[.42,.86,-.3],[.115,-.377,-.919]],[.22,[.36,1.66,0],[-.15,.9,-.41],[.166,-.386,-.908]],[.27,[.22,1.7,-.04],[-.68,.65,-.34],[.175,-.306,-.936]],[.32,[.1,1.68,-.05],[-.95,.1,.02],[-.04,-.183,-.982]],[.38,[.04,1.64,-.05],[-.8,-.42,.42],[-.366,-.209,-.907]],[.46,[0,1.59,-.05],[-.42,-.62,.66],[-.571,-.385,-.725]],[.6,[-.02,1.55,-.05],[-.1,-.62,.78],[-.643,-.557,-.525]],[1.6,[-.01,1.52,-.05],[-.04,-.66,.75],[-.674,-.536,-.508]]],
  // time, hips [x,y,z] turn, bend, lean | chest turn, bend, lean | head turn, bend, lean
  body:[[-1.20,.01,.860,-.085,0,22,1,2,40,6,0,40,3],[-1.13,.01,.860,-.085,0,22,1,2,40,6,0,40,3],[-.87,.0,.859,-.08,-8,22,1,-28,39,4,-3,40,3],[-.70,-.004,.857,-.07,-22,21,0,-62,36,1,-8,38,2],[-.50,.0,.855,-.06,-34,20,-1,-82,35,-2,-13,38,1],[-.36,.012,.853,-.055,-38,20,-1,-88,35,-3,-15,38,1],[-.28,.030,.850,-.055,-33,21,0,-87,35,-1,-16,38,2],[-.20,.056,.846,-.055,-17,21,2,-76,36,2,-16,38,4],[-.133,.078,.850,-.055,4,20,4,-52,37,6,-15,38,6],[-.067,.098,.856,-.055,26,17,5,-20,40,11,-12,40,8],[0,.114,.868,-.05,41,12,5,12,42,14,-8,41,9],
    [.067,.120,.892,-.03,54,8,4,42,38,13,-1,40,10],[.133,.126,.897,-.015,67,6,3,66,31,9,12,36,9],[.20,.132,.901,.0,78,5,2,84,27,8,32,31,8],[.30,.140,.904,.015,88,4,1,102,20,5,60,21,5],[.45,.144,.905,.02,94,3,1,115,14,3,82,11,3],[.60,.145,.905,.02,95,2,0,117,11,2,86,7,2],[1.6,.145,.905,.02,93,2,0,112,9,2,86,5,1]],
  feet:[[-1.2,0,0,0],[-.2,0,0,0],[-.10,3,2,0],[-.033,9,5,0],[0,14,8,0],[.067,25,16,0],[.133,36,28,2],[.25,54,48,6],[.45,72,66,10],[.7,76,70,10],[1.6,76,70,10]],
  turn:[[-1.2,0],[-1.13,0],[-.97,10],[-.87,30],[-.80,55],[-.75,64],[-.68,74],[-.59,80],[-.50,82],[-.20,82],[-.11,79],[-.08,74],[-.05,62],[-.025,36],[0,0],[.03,-32],[.06,-52],[.09,-66],[.125,-75],[.17,-80],[.27,-86],[.38,-90],[1.6,-92]],stance:.205,ballX:0},wood:{
  club:[[-1.2,[-.045,.728,.306],[.073,-.683,.727],[.898,-.272,-.345]],[-1.13,[-.045,.728,.306],[.073,-.683,.727],[.898,-.272,-.345]],[-.97,[-.142,.735,.306],[-.216,-.674,.707],[.94,-.339,-.036]],[-.87,[-.316,.785,.221],[-.6,-.6,.53],[.795,-.373,.478]],[-.8,[-.451,.87,.197],[-.97,-.222,.101],[.178,-.359,.916]],[-.767,[-.476,.901,.176],[-.98,.08,-.18],[-.195,-.255,.947]],[-.7,[-.533,1.068,.099],[-.55,.6,-.58],[-.636,.149,.757]],[-.6,[-.537,1.301,-.023],[-.12,.799,-.589],[-.628,.398,.668]],[-.5,[-.407,1.523,-.127],[.322,.866,-.383],[-.588,.5,.636]],[-.433,[-.264,1.596,-.134],[.805,.584,-.101],[-.434,.697,.571]],[-.367,[-.157,1.605,-.105],[.978,.121,.171],[-.199,.789,.581]],[-.3,[-.122,1.597,-.082],[.957,-.101,.272],[-.089,.79,.606]],[-.2,[-.192,1.55,-.076],[.966,.183,.183],[-.255,.787,.562]],[-.167,[-.295,1.484,-.069],[.837,.544,-.06],[-.435,.728,.53]],[-.133,[-.432,1.34,-.005],[.281,.862,-.421],[-.637,.496,.59]],[-.1,[-.444,1.121,.13],[-.181,.762,-.622],[-.664,.372,.649]],[-.067,[-.315,.936,.271],[-.623,.382,-.683],[-.687,.151,.711]],[-.033,[-.094,.812,.372],[-.89,-.445,.101],[.23,-.245,.942]],[0,[.044,.798,.364],[-.005,-.724,.69],[1,-.004,.003]],[.033,[.149,.807,.323],[.495,-.634,.594],[.7,-.114,-.705]],[.067,[.303,.877,.369],[.972,-.12,.2],[.167,-.238,-.957]],[.1,[.545,1.089,.32],[.864,.462,-.201],[.031,-.447,-.894]],[.14,[.52,1.54,.09],[.149,.896,-.418],[.177,-.44,-.88]],[.18,[.36,1.7,0],[-.422,.803,-.422],[.221,-.36,-.906]],[.215,[.23,1.75,-.03],[-.803,.482,-.351],[.224,-.301,-.927]],[.25,[.13,1.75,-.04],[-.985,-.121,.121],[-.093,-.214,-.972]],[.29,[.05,1.71,-.05],[-.752,-.481,.451],[-.361,-.271,-.892]],[.33,[.01,1.67,-.05],[-.421,-.661,.621],[-.524,-.381,-.761]],[.4,[-.02,1.62,-.06],[-.1,-.657,.747],[-.594,-.563,-.575]],[.5,[-.03,1.58,-.06],[.06,-.57,.82],[-.598,-.678,-.427]],[.65,[-.03,1.56,-.06],[.09,-.539,.838],[-.598,-.702,-.387]],[1.6,[-.01,1.53,-.05],[.04,-.6,.799],[-.625,-.639,-.449]]],
  // time, hips [x,y,z] and so on, as above
  body:[[-1.2,0,.862,-.075,0,20,1,2,38,9,0,38,5],[-1.13,0,.862,-.075,0,20,1,2,38,9,0,38,5],[-.87,-.012,.861,-.07,-9,20,1,-28,37,6,-3,38,4],[-.7,-.018,.859,-.06,-24,19,0,-62,34,1,-9,36,2],[-.5,-.015,.857,-.05,-38,18,-1,-86,33,-1,-15,36,1],[-.36,0,.855,-.045,-43,18,-1,-95,33,-1,-18,36,2],[-.28,.018,.853,-.045,-38,19,0,-95,33,1,-19,36,4],[-.2,.045,.85,-.045,-22,19,2,-84,34,5,-19,36,7],[-.133,.065,.856,-.045,0,18,4,-58,34,9,-17,36,10],[-.067,.08,.872,-.045,24,14,5,-24,36,16,-13,38,14],[0,.092,.888,-.035,40,9,5,10,36,20,-8,38,16],[.067,.1,.894,-.02,53,7,4,38,34,17,-2,38,16],[.133,.108,.898,-.005,66,6,3,62,32,12,8,36,13],[.2,.115,.902,.01,77,5,2,82,28,12,30,31,11],[.3,.125,.905,.02,87,4,1,103,21,7,60,21,7],[.45,.13,.905,.025,93,3,1,118,14,4,82,10,3],[.6,.132,.905,.025,94,2,0,120,11,3,86,7,2],[1.6,.132,.905,.025,92,2,0,114,9,2,86,5,1]],
  feet:[[-1.2,0,0,0],[-.2,0,0,0],[-.1,3,2,0],[-.033,10,5,0],[0,15,8,0],[.067,25,16,0],[.133,36,28,2],[.25,54,48,6],[.45,72,66,10],[.7,76,70,10],[1.6,76,70,10]],
  turn:[[-1.2,0],[-1.13,0],[-.97,10],[-.87,30],[-.8,52],[-.767,60],[-.7,72],[-.6,80],[-.5,82],[-.2,82],[-.1,78],[-.067,68],[-.033,40],[0,0],[.033,-36],[.067,-58],[.1,-70],[.14,-78],[.215,-84],[.33,-90],[1.6,-92]],stance:0.222,ballX:0},wedge:{
  club:[[-1.2,[.002,.724,.29],[-.058,-.835,.547],[.94,-.23,-.251]],[-1.13,[.002,.724,.29],[-.058,-.835,.547],[.94,-.23,-.251]],[-.97,[-.114,.726,.295],[-.371,-.757,.537],[.914,-.4,.068]],[-.87,[-.275,.759,.254],[-.681,-.561,.471],[.726,-.434,.533]],[-.8,[-.459,.878,.192],[-.992,-.02,.123],[.124,-.262,.957]],[-.75,[-.528,.991,.148],[-.934,.281,-.221],[-.246,-.057,.968]],[-.68,[-.56,1.17,.07],[-.521,.661,-.541],[-.487,.29,.824]],[-.59,[-.52,1.35,0],[-.05,.881,-.471],[-.435,.405,.804]],[-.5,[-.425,1.502,-.083],[.22,.88,-.42],[-.396,.474,.786]],[-.42,[-.368,1.551,-.104],[.376,.828,-.388],[-.377,.528,.761]],[-.34,[-.339,1.565,-.107],[.453,.783,-.355],[-.365,.551,.75]],[-.28,[-.333,1.56,-.107],[.453,.783,-.355],[-.365,.551,.75]],[-.2,[-.346,1.524,-.094],[.4,.851,-.34],[-.396,.495,.773]],[-.15,[-.439,1.382,-.024],[.12,.9,-.42],[-.443,.427,.789]],[-.11,[-.473,1.174,.085],[-.282,.805,-.523],[-.46,.365,.81]],[-.08,[-.413,.995,.198],[-.623,.522,-.583],[-.507,.298,.809]],[-.05,[-.25,.817,.314],[-.995,-.02,-.101],[-.1,-.035,.994]],[-.025,[-.031,.759,.358],[-.773,-.57,.278],[.501,-.28,.819]],[0,[.162,.768,.323],[-.201,-.854,.48],[.98,-.175,.098]],[.03,[.284,.836,.304],[.247,-.809,.533],[.823,-.115,-.556]],[.06,[.315,.845,.281],[.721,-.551,.421],[.447,-.095,-.89]],[.09,[.43,.934,.32],[.992,-.081,.101],[.082,-.209,-.974]],[.125,[.58,1.32,.17],[.859,.479,-.18],[.01,-.367,-.93]],[.17,[.5,1.53,.07],[.419,.857,-.299],[.11,-.375,-.921]],[.22,[.36,1.66,0],[-.15,.9,-.41],[.16,-.387,-.908]],[.27,[.22,1.7,-.04],[-.68,.65,-.34],[.171,-.311,-.935]],[.32,[.1,1.68,-.05],[-.994,.105,.021],[-.041,-.189,-.981]],[.38,[.04,1.64,-.05],[-.803,-.422,.422],[-.364,-.214,-.907]],[.46,[0,1.59,-.05],[-.421,-.621,.661],[-.566,-.389,-.726]],[.6,[-.02,1.55,-.05],[-.1,-.619,.779],[-.639,-.56,-.527]],[1.6,[-.01,1.52,-.05],[-.04,-.66,.75],[-.67,-.54,-.511]]],
  // time, hips [x,y,z] and so on, as above
  body:[[-1.2,.009,.86,-.085,0,22,1,2,40,6,0,40,3],[-1.13,.009,.86,-.085,0,22,1,2,40,6,0,40,3],[-.87,.0,.859,-.08,-8,22,1,-28,39,4,-3,40,3],[-.7,-.004,.857,-.07,-22,21,0,-62,36,1,-8,38,2],[-.5,.0,.855,-.06,-30.6,20,-1,-76.3,35,-2,-13,38,1],[-.36,.011,.853,-.055,-34.2,20,-1,-81.8,35,-3,-15,38,1],[-.28,.027,.85,-.055,-29.7,21,0,-80.9,35,-1,-16,38,2],[-.2,.05,.846,-.055,-15.3,21,2,-70.7,36,2,-16,38,4],[-.133,.07,.85,-.055,4,20,4,-52,37,6,-15,38,6],[-.067,.088,.856,-.055,26,17,5,-20,40,11,-12,40,8],[0,.103,.868,-.05,41,12,5,12,42,14,-8,41,9],[.067,.108,.892,-.03,54,8,4,42,38,13,-1,40,10],[.133,.113,.897,-.015,67,6,3,66,31,9,12,36,9],[.2,.119,.901,0,78,5,2,84,27,8,32,31,8],[.3,.126,.904,.015,88,4,1,102,20,5,60,21,5],[.45,.13,.905,.02,94,3,1,115,14,3,82,11,3],[.6,.131,.905,.02,95,2,0,117,11,2,86,7,2],[1.6,.131,.905,.02,93,2,0,112,9,2,86,5,1]],
  feet:[[-1.2,0,0,0],[-.2,0,0,0],[-.1,3,2,0],[-.033,9,5,0],[0,14,8,0],[.067,25,16,0],[.133,36,28,2],[.25,54,48,6],[.45,72,66,10],[.7,76,70,10],[1.6,76,70,10]],
  turn:[[-1.2,0],[-1.13,0],[-.97,10],[-.87,30],[-.8,55],[-.75,64],[-.68,74],[-.59,80],[-.5,82],[-.2,82],[-.11,79],[-.08,74],[-.05,62],[-.025,36],[0,0],[.03,-32],[.06,-52],[.09,-66],[.125,-75],[.17,-80],[.27,-86],[.38,-90],[1.6,-92]],stance:0.17,ballX:0},pitch:{
  club:[[-1,[.057,.719,.267],[-.1,-.85,.52],[.939,-.253,-.234]],[-.88,[.057,.719,.267],[-.1,-.85,.52],[.939,-.253,-.234]],[-.78,[-.092,.713,.272],[-.55,-.68,.48],[.832,-.492,.257]],[-.71,[-.204,.757,.257],[-.93,-.22,.28],[.355,-.661,.661]],[-.65,[-.272,.831,.232],[-.93,.35,-.05],[-.223,-.471,.853]],[-.58,[-.327,.9,.197],[-.65,.72,-.24],[-.434,-.093,.896]],[-.51,[-.374,.969,.16],[-.45,.84,-.3],[-.484,.053,.874]],[-.42,[-.412,1.062,.11],[-.25,.9,-.35],[-.483,.198,.853]],[-.32,[-.428,1.117,.077],[-.18,.92,-.35],[-.431,.246,.868]],[-.23,[-.409,1.05,.11],[-.3,.86,-.41],[-.464,.244,.852]],[-.18,[-.367,.964,.161],[-.45,.78,-.43],[-.467,.205,.86]],[-.145,[-.309,.889,.2],[-.62,.66,-.42],[-.441,.149,.885]],[-.11,[-.236,.826,.248],[-.85,.42,-.3],[-.368,-.083,.926]],[-.08,[-.152,.765,.281],[-.99,0,-.05],[-.048,-.279,.959]],[-.053,[-.054,.727,.295],[-.82,-.47,.32],[.517,-.378,.768]],[-.027,[.029,.718,.287],[-.48,-.75,.46],[.859,-.29,.423]],[0,[.1,.718,.28],[-.16,-.84,.52],[.987,-.136,.084]],[.035,[.17,.752,.273],[.18,-.82,.54],[.975,.078,-.207]],[.065,[.235,.785,.272],[.42,-.72,.55],[.885,.194,-.423]],[.1,[.329,.832,.27],[.7,-.42,.57],[.699,.263,-.665]],[.135,[.39,.911,.25],[.9,-.1,.42],[.432,.23,-.872]],[.18,[.44,1.024,.21],[.92,.32,.2],[.198,.043,-.979]],[.24,[.45,1.137,.14],[.76,.64,.06],[.131,-.063,-.989]],[.33,[.4,1.239,.03],[.48,.87,.06],[.241,-.066,-.968]],[.46,[.34,1.27,-.04],[.3,.94,.13],[.408,-.004,-.913]],[1.4,[.33,1.239,-.03],[.33,.92,.16],[.408,.012,-.913]]],
  // time, hips [x,y,z] and so on, as above
  body:[[-1.0,.02,.865,-.09,2,24,0,4,42,1,0,46,1],[-.88,.02,.865,-.09,2,24,0,4,42,1,0,46,1],[-.65,.022,.864,-.09,-5,24,0,-22,41,0,-2,46,1],[-.42,.024,.862,-.085,-12,23,-1,-44,40,-1,-6,45,1],[-.3,.028,.861,-.085,-13,23,-1,-48,40,-1,-7,45,1],[-.18,.045,.86,-.085,-4,23,0,-36,41,1,-7,45,2],[-.09,.06,.862,-.08,9,22,1,-14,41,3,-5,45,3],[0,.072,.868,-.075,22,20,2,10,41,4,-3,45,4],[.1,.084,.876,-.065,36,17,2,34,39,4,2,43,4],[.2,.095,.884,-.05,47,14,2,56,35,3,14,39,4],[.33,.106,.891,-.035,56,11,1,74,29,2,38,32,3],[.46,.112,.894,-.03,60,10,1,82,26,1,56,26,2],[1.4,.112,.894,-.03,59,10,1,79,25,1,60,23,2]],
  feet:[[-1.0,0,0,0],[-.05,0,0,0],[.0,3,2,0],[.15,14,8,2],[.46,30,18,5],[1.4,30,18,5]],
  turn:[[-1.0,0],[-.88,0],[-.71,28],[-.58,52],[-.32,62],[-.145,58],[-.08,42],[-.027,12],[0,0],[.065,-14],[.18,-38],[.46,-55],[1.4,-55]],stance:.13,tm:[-.88,-.32,.46]},chip:{
  club:[[-1,[.069,.716,.259],[-.12,-.85,.51],[.993,-.101,.065]],[-.8,[.069,.716,.259],[-.12,-.85,.51],[.993,-.101,.065]],[-.62,[-.03,.718,.26],[-.42,-.75,.5],[.904,-.312,.291]],[-.45,[-.14,.738,.255],[-.78,-.42,.42],[.606,-.551,.574]],[-.33,[-.19,.753,.25],[-.9,-.18,.35],[.393,-.588,.707]],[-.26,[-.19,.753,.25],[-.9,-.19,.35],[.394,-.621,.677]],[-.16,[-.12,.733,.26],[-.8,-.4,.42],[.586,-.599,.545]],[-.08,[-.01,.718,.265],[-.52,-.7,.49],[.854,-.408,.323]],[0,[.1,.713,.265],[-.18,-.83,.52],[.984,-.153,.096]],[.08,[.191,.751,.259],[.15,-.82,.54],[.988,.108,-.11]],[.17,[.266,.8,.245],[.48,-.68,.54],[.875,.354,-.331]],[.28,[.325,.833,.232],[.66,-.5,.54],[.744,.458,-.486]],[.42,[.352,.848,.23],[.7,-.44,.54],[.705,.441,-.555]],[1.4,[.331,.839,.23],[.68,-.48,.54],[.728,.426,-.538]]],
  // time, hips [x,y,z] and so on, as above
  body:[[-1.0,.03,.868,-.09,3,24,0,5,42,0,0,47,0],[-.8,.03,.868,-.09,3,24,0,5,42,0,0,47,0],[-.45,.03,.867,-.09,-1,24,0,-14,42,-1,-2,47,0],[-.3,.031,.867,-.09,-2,24,0,-18,42,-1,-2,47,0],[-.12,.038,.867,-.088,5,23,0,-6,42,0,-2,47,0],[0,.046,.869,-.085,12,22,1,8,42,1,-1,47,1],[.17,.057,.872,-.078,21,20,1,26,41,2,4,45,2],[.42,.064,.875,-.072,27,19,1,36,39,2,16,41,2],[1.4,.064,.875,-.072,26,19,1,34,38,2,30,33,2]],
  feet:[[-1.0,0,0,0],[0,0,0,0],[.42,7,4,0],[1.4,7,4,0]],
  turn:[[-1.0,0],[-.8,0],[-.33,12],[0,0],[.42,-10],[1.4,-10]],stance:.1,tm:[-.8,-.3,.42]},sand:{
  club:[[-1,[.019,.682,.302],[-.03,-.8,.6],[.938,-.23,-.26]],[-.88,[.019,.682,.302],[-.03,-.8,.6],[.938,-.23,-.26]],[-.81,[-.092,.695,.302],[-.42,-.72,.55],[.901,-.402,.163]],[-.75,[-.201,.715,.297],[-.84,-.28,.46],[.533,-.57,.626]],[-.7,[-.288,.772,.278],[-.96,.2,.18],[.087,-.404,.911]],[-.65,[-.364,.859,.233],[-.68,.72,-.1],[-.167,-.021,.986]],[-.6,[-.436,.963,.171],[-.42,.86,-.29],[-.224,.212,.951]],[-.55,[-.479,1.097,.097],[-.18,.92,-.35],[-.171,.321,.932]],[-.49,[-.46,1.273,.006],[.04,.93,-.37],[-.071,.371,.926]],[-.42,[-.392,1.425,-.07],[.17,.92,-.36],[-.071,.375,.924]],[-.31,[-.344,1.499,-.111],[.28,.89,-.36],[-.066,.392,.918]],[-.24,[-.367,1.448,-.071],[.2,.88,-.42],[-.052,.44,.897]],[-.185,[-.435,1.297,.004],[.05,.86,-.49],[-.043,.496,.867]],[-.155,[-.454,1.155,.072],[-.12,.84,-.52],[-.044,.521,.852]],[-.125,[-.41,.996,.172],[-.36,.77,-.52],[-.147,.505,.85]],[-.095,[-.32,.866,.248],[-.66,.62,-.42],[-.195,.4,.896]],[-.065,[-.194,.758,.314],[-.97,.15,-.05],[-.04,.072,.997]],[-.033,[-.037,.712,.328],[-.66,-.62,.43],[.625,-.131,.77]],[0,[.067,.712,.309],[-.05,-.82,.57],[.96,.118,.254]],[.03,[.145,.745,.289],[.32,-.77,.56],[.944,.31,-.113]],[.06,[.231,.784,.283],[.66,-.54,.5],[.744,.482,-.463]],[.09,[.344,.843,.275],[.9,-.18,.34],[.391,.52,-.76]],[.125,[.42,.994,.23],[.93,.3,.1],[-.016,.361,-.932]],[.17,[.47,1.172,.15],[.62,.75,-.22],[-.288,-.042,-.957]],[.23,[.46,1.34,.06],[.28,.92,-.3],[-.238,-.235,-.942]],[.3,[.38,1.45,-.02],[.05,.97,-.22],[-.069,-.217,-.974]],[.4,[.27,1.5,-.09],[-.1,.98,.05],[-.008,.05,-.999]],[.54,[.18,1.49,-.12],[-.12,.93,.33],[.058,.34,-.938]],[1.4,[.18,1.46,-.11],[-.08,.93,.34],[.052,.347,-.937]]],
  // time, hips [x,y,z] and so on, as above
  body:[[-1.0,.0,.835,-.1,4,26,0,5,44,3,0,47,2],[-.88,.0,.835,-.1,4,26,0,5,44,3,0,47,2],[-.65,.004,.834,-.1,-8,26,0,-32,43,1,-3,47,2],[-.45,.006,.832,-.095,-22,25,-1,-66,40,-1,-9,46,2],[-.31,.01,.83,-.09,-26,25,-1,-76,40,-1,-11,45,2],[-.2,.03,.83,-.09,-12,25,1,-60,41,2,-11,45,3],[-.1,.05,.832,-.085,8,24,2,-28,42,5,-8,46,4],[0,.064,.84,-.08,25,21,3,8,43,8,-5,46,6],[.09,.078,.856,-.065,42,17,3,36,40,7,0,44,6],[.17,.09,.87,-.05,56,13,2,58,36,5,10,41,6],[.27,.102,.882,-.03,68,10,2,78,29,3,32,33,5],[.4,.114,.892,-.015,78,7,1,94,21,2,62,21,3],[.54,.118,.896,-.01,82,6,1,101,17,1,78,14,2],[1.4,.118,.896,-.01,80,6,1,97,15,1,79,10,1]],
  feet:[[-1.0,0,0,0],[-.1,0,0,0],[0,4,3,0],[.09,16,10,0],[.23,38,30,4],[.4,58,50,8],[.54,64,55,8],[1.4,64,55,8]],
  turn:[[-1.0,16],[-.88,16],[-.75,42],[-.65,68],[-.49,84],[-.155,84],[-.095,72],[-.065,58],[-.033,34],[0,16],[.03,5],[.09,-14],[.17,-34],[.3,-52],[.54,-62],[1.4,-62]],stance:.2,tm:[-.88,-.31,.54]},putt:{
  club:[[-.85,[0,.742,.262],[.035,-.9353,.3521],[.999,.033,-.012]],[-.76,[0,.742,.262],[.035,-.9353,.3521],[.999,.033,-.012]],[-.66,[-.0239,.7426,.2618],[-.0173,-.9357,.3523],[1,-.016,.006]],[-.54,[-.0755,.7479,.2598],[-.1304,-.9279,.3493],[.991,-.122,.046]],[-.42,[-.1122,.7551,.2571],[-.2112,-.9148,.3444],[.977,-.198,.074]],[-.31,[-.1261,.7586,.2558],[-.2418,-.9081,.3419],[.97,-.226,.085]],[-.25,[-.123,.7578,.2561],[-.235,-.9097,.3425],[.972,-.22,.083]],[-.18,[-.0936,.751,.2586],[-.1701,-.9222,.3472],[.985,-.159,.06]],[-.1,[-.0478,.7443,.2611],[-.0696,-.9336,.3515],[.998,-.065,.025]],[0,[0,.742,.262],[.035,-.9353,.3521],[.999,.033,-.012]],[.1,[.0494,.7445,.2611],[.1427,-.9263,.3487],[.99,.134,-.05]],[.2,[.092,.7507,.2587],[.2353,-.9096,.3424],[.972,.22,-.083]],[.3,[.12,.757,.2564],[.2958,-.894,.3366],[.955,.277,-.104]],[.42,[.1322,.7603,.2551],[.3224,-.8859,.3335],[.947,.302,-.114]],[.6,[.1307,.7598,.2553],[.3191,-.887,.3339],[.948,.299,-.112]],[1.4,[.1276,.759,.2556],[.3124,-.889,.3347],[.95,.292,-.11]]],
  // time, hips [x,y,z] and so on, as above
  body:[[-.85,.01,.878,-.115,.0,30,0,.0,47,0,.0,62,0],[-.76,.01,.878,-.115,.0,30,0,.0,47,0,.0,62,0],[-.66,.01,.878,-.115,-.18,30,0,-2.76,47,0,.0,62,0],[-.54,.01,.878,-.115,-.57,30,0,-8.74,47,0,.0,62,0],[-.42,.01,.878,-.115,-.85,30,0,-13.06,47,0,.0,62,0],[-.31,.01,.878,-.115,-.96,30,0,-14.72,47,0,.0,62,0],[-.25,.01,.878,-.115,-.94,30,0,-14.35,47,0,.0,62,0],[-.18,.01,.878,-.115,-.71,30,0,-10.86,47,0,.0,62,0],[-.1,.01,.878,-.115,-.36,30,0,-5.52,47,0,.0,62,0],[0,.01,.878,-.115,.0,30,0,.0,47,0,.0,62,0],[.1,.01,.878,-.115,.37,30,0,5.7,47,0,.0,62,0],[.2,.01,.878,-.115,.7,30,0,10.67,47,0,.0,62,0],[.3,.01,.878,-.115,.91,30,0,13.98,47,0,.0,62,0],[.42,.01,.878,-.115,1.01,30,0,15.46,47,0,.0,62,0],[.6,.01,.878,-.115,1.0,30,0,15.27,47,0,.0,62,0],[1.4,.01,.878,-.115,1,30,0,14.5,46,0,26,48,-6]],
  feet:[[-1.0,0,0,0],[1.4,0,0,0]],
  turn:[[-1.0,0],[1.4,0]],stance:.15,tm:[-.76,-.29,.42],amp:1}};
// a smooth curve through keys at uneven times
function proAt(K,t,i0){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)],h=c[0]-b[0]||1,u=Math.max(0,Math.min(1,(t-b[0])/h)),u2=u*u,u3=u2*u,f=(A,B,C,D2)=>{const m1=a===b?0:((C-B)/h*(b[0]-a[0])+(B-A)/(b[0]-a[0])*h)/(c[0]-a[0]),m2=d===c?0:((D2-C)/(d[0]-c[0])*h+(C-B)/h*(d[0]-c[0]))/(d[0]-b[0]);return (2*u3-3*u2+1)*B+(u3-2*u2+u)*h*m1+(-2*u3+3*u2)*C+(u3-u2)*h*m2;};
  return i0===undefined?b.slice(1).map((_,j)=>f(a[j+1],b[j+1],c[j+1],d[j+1])):b[i0].map((_,j)=>f(a[i0][j],b[i0][j],c[i0][j],d[i0][j]));}
// a longer putt gets a longer stroke: everything is measured from the pose at the ball
const proLen=(K,t,i0,m)=>{const v=proAt(K,t,i0);if(m===1)return v;const z=proAt(K,0,i0);return v.map((x,i)=>z[i]+(x-z[i])*m);};
const PROB=['Hips','Spine','Spine1','Spine2','Neck','Head'].concat(...['Left','Right'].map(s=>['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'].map(b=>s+b)));
/* every golfer has a swing of his own, fixed by who he is: how quick he is back and through, a pause at the top, how far he turns
   and hinges, how upright he swings, how wide he stands, and whether he holds off the finish with an iron. Looks only. Older men
   turn less and swing more easily. At the ball it all comes back to the same place, so contact is never affected. */
const PROST={};
function proStyle(who){const id=String(who&&who.id||''),yr=+(who&&who.yr)||0,key=id+'|'+yr;if(PROST[key])return PROST[key];let h=2166136261;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);
  const r=()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296;},wide=()=>{const v=r()*2-1;return Math.sign(v)*Math.pow(Math.abs(v),.5);};// leans toward the ends of the range, so the differences show
  const old=yr?c3Smooth(40,60,ageOf(yr)):0,q=wide(),len=wide(),st={back:1+.19*q-.07*old,down:1+.05*q+.03*wide()-.05*old,pause:r()<.28?.05+.09*r():0,turn:(len>0?10:23)*len-6*old,hinge:(len>0?14:40)*(len*.75+wide()*.25)-6*old,plane:8*wide(),stance:1+.13*wide(),hold:r()<.3,putt:1+.16*wide(),easy:q};
  if(!id)Object.assign(st,{back:1,down:1,pause:0,turn:0,hinge:0,plane:0,stance:1,hold:false,putt:1});return PROST[key]=st;}
// his own timing: real seconds from impact in, the matching moment of the motion out. Impact is always at 0
function proTime(t,S,st,kind,room){const [t0,tp]=S.tm||[-1.13,-.3];if(t>=0){if(!st.hold||!/^(iron|wedge)$/.test(kind))return t;const a=.13,L=.115;return t<a?t:a+L*(1-Math.exp(-(t-a)/L));}
  const putt=kind==='putt',dn=putt?1+(st.down-1)*.5:st.down,D=-tp/dn;if(t>-D)return t*dn;const span=tp-t0,ps=putt?0:Math.min(st.pause,Math.max(0,room-D-span/1.25)),bk=Math.max(putt?st.putt:st.back,span/Math.max(.05,room-D-ps));
  return t>-D-ps?tp:tp+(t+D+ps)*bk;}
function g3Pro(t,S,R,M,m=1,st=null,kind=''){const T3=G3.T3,V=(x,y,z)=>new T3.Vector3(x,y,z),D=Math.PI/180,rs=M.rest,QX=(x)=>new T3.Quaternion().setFromAxisAngle(V(1,0,0),x*D),QY=x=>new T3.Quaternion().setFromAxisAngle(V(0,1,0),x*D),QZ=x=>new T3.Quaternion().setFromAxisAngle(V(0,0,1),x*D);
  
  const W={},par={},set=(n,q)=>{const b=M.B(n),w=q.clone().multiply(rs[n].q),p=par[n]||b.parent.getWorldQuaternion(new T3.Quaternion());b.quaternion.copy(p.clone().invert().multiply(w));W[n]=w;return w;},pos=n=>M.B(n).getWorldPosition(V(0,0,0));
  const chain=(n,q,p)=>{par[n]=W[p];set(n,q);},turn=(y,b,l)=>QX(b).multiply(QZ(l)).multiply(QY(y)),basis=(d,f)=>{const a=d.clone().normalize(),c=a.clone().cross(f).normalize(),e=c.clone().cross(a);return new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(a,e,c));};
  // his own length of swing: nothing at address or impact, most at the top
  const [s0,tp]=S.tm||[-1.13,-.3],full=/^(driver|wood|iron|wedge)$/.test(kind),sw=st&&kind!=='putt'?c3Smooth(s0+.12,tp-.04,t)*(1-c3Smooth(tp+.03,-.055,t))*(full?1:.45):0,xT=sw?st.turn*sw:0,xH=sw?st.hinge*sw*(kind==='driver'||kind==='wood'||st.hinge<0?1:1.3):0,xP=sw?st.plane*sw:0;
  const bv=proLen(S.body,t,undefined,m);if(xT){bv[6]-=xT;bv[3]-=xT*.35;}const [hx,hy,hz,py,pb,pl,cy,cb,cl,ny,nb,nl]=bv,qp=turn(py,pb,pl),qc=turn(cy,cb,cl),qh=turn(ny,nb,nl);
  // hips, spine and head
  const H=M.B('Hips');H.position.copy(H.parent.worldToLocal(V(hx,hy,hz)));set('Hips',qp);[['Spine',.2,'Hips'],['Spine1',.6,'Spine'],['Spine2',1,'Spine1']].forEach(([n,k,p])=>chain(n,qp.clone().slerp(qc,k),p));chain('Neck',qc.clone().slerp(qh,.45),'Spine2');chain('Head',qh,'Neck');M.root.updateMatrixWorld(true);
  // two joints between a and c: returns the turn for each bone, the middle joint pushed toward `pole`
  const two=(a,c,l1,l2,pole,rd1,rd2,rp)=>{const ac=c.clone().sub(a),d=Math.min(ac.length(),(l1+l2)*.9995),u=ac.normalize(),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),m=a.clone().addScaledVector(u,x).addScaledVector(p,h),e=a.clone().addScaledVector(u,d),d1=m.clone().sub(a),d2=e.clone().sub(m);return {q1:basis(d1,p).multiply(basis(rd1,rp).invert()),q2:basis(d2,p).multiply(basis(rd2,rp).invert()),end:e,d2:d2.normalize(),p};};
  // legs: the feet stay where they were put; the trail foot rolls up onto its toe
  const [lift,tf,lf]=proAt(S.feet,t);for(const sd of ['Left','Right']){const k=sd==='Left'?1:-1,r=n=>rs[sd+n].p,out=sd==='Left'?18+lf:-6+tf,yq=QY(out),toe=V(k*S.stance*(st&&kind!=='putt'?st.stance:1),0,0).add(r('ToeBase').clone().sub(r('Foot')).applyQuaternion(yq)).add(V(0,r('Foot').y-.02,-.075)),fq=yq.clone().multiply(QX(sd==='Right'?Math.max(0,lift):0));
    if(sd==='Right'){toe.x+=.035*c3Smooth(10,70,lift);toe.z+=.0*lift;}const ank=toe.clone().add(r('Foot').clone().sub(r('ToeBase')).applyQuaternion(fq)),a=pos(sd+'UpLeg'),l1=r('UpLeg').distanceTo(r('Leg')),l2=r('Leg').distanceTo(r('Foot')),fw=V(0,0,1).applyQuaternion(yq.clone().slerp(QY(py),.4)).add(V(sd==='Left'?.10:.05,0,0)),o=two(a,ank,l1,l2,fw,r('Leg').clone().sub(r('UpLeg')),r('Foot').clone().sub(r('Leg')),V(0,0,1));
    chain(sd+'UpLeg',o.q1,'Hips');chain(sd+'Leg',o.q2,sd+'UpLeg');chain(sd+'Foot',fq,sd+'Leg');chain(sd+'ToeBase',sd==='Right'?yq:fq,sd+'Foot');}
  // the club
  const grip=V(...proLen(S.club,t,1,m)),dir=V(...proLen(S.club,t,2,m)).normalize(),face=V(...proLen(S.club,t,3,m));face.addScaledVector(dir,-face.dot(dir)).normalize();
  if(sw){// arms, hands and club go round with the chest, then the wrists hinge a little more or less
    const pv=pos('Spine2'),ax=V(0,1,0).applyQuaternion(QX(cb).multiply(QZ(cl))),q=new T3.Quaternion().setFromAxisAngle(V(1,0,0),-xP*D).multiply(new T3.Quaternion().setFromAxisAngle(ax,-xT*D));grip.sub(pv).applyQuaternion(q).add(pv);dir.applyQuaternion(q);face.applyQuaternion(q);
    const d1=V(...proAt(S.club,tp-.2,2)),d2=V(...proAt(S.club,tp,2)),hq2=new T3.Quaternion().setFromAxisAngle(d1.cross(d2).normalize(),xH*D);dir.applyQuaternion(hq2);face.applyQuaternion(hq2);}
  // shoulders ride with the chest and reach a little; then arms and hands onto the grip
  const gp={Left:grip.clone().addScaledVector(dir,-.048),Right:grip.clone().addScaledVector(dir,.03)},hq={},wr={};
  const seat=(sd,roll)=>{const k=sd==='Left'?-1:1,gr=PROG[sd],ra=V(-k*Math.sin(gr[0]),0,Math.cos(gr[0])),pn=face.clone().multiplyScalar(sd==='Left'?-1:1).applyAxisAngle(dir,gr[1]+roll);hq[sd]=basis(dir,pn).multiply(basis(ra,V(0,-1,0)).invert());wr[sd]=gp[sd].clone().sub(M.palm[sd].at.clone().applyQuaternion(rs[sd+'Hand'].q).applyQuaternion(hq[sd]));};seat('Left',0);seat('Right',0);
  const lens=['Left','Right'].map(sd=>[rs[sd+'Arm'].p.distanceTo(rs[sd+'ForeArm'].p),rs[sd+'ForeArm'].p.distanceTo(rs[sd+'Hand'].p)]);M.proErr={};
  ['Left','Right'].forEach((sd,i)=>{const k=sd==='Left'?1:-1;let qs=qc.clone();chain(sd+'Shoulder',qs,'Spine2');M.B(sd+'Shoulder').updateMatrixWorld(true);const sh=pos(sd+'Shoulder');let a=pos(sd+'Arm');const L=lens[i][0]+lens[i][1],need=a.distanceTo(wr[sd])-L*.985;
    if(need>0||1){const w=wr[sd].clone().sub(sh).normalize(),v=a.clone().sub(sh).normalize(),q=new T3.Quaternion().setFromUnitVectors(v,w),g=Math.max(sd==='Left'?.10*(1-c3Smooth(-.03,.05,t)):.10,Math.min(sd==='Left'?.42:.42+.22*c3Smooth(-.04,.04,t),.10+need*3.2));qs=new T3.Quaternion().slerp(q,g).multiply(qc);chain(sd+'Shoulder',qs,'Spine2');M.B(sd+'Shoulder').updateMatrixWorld(true);a=pos(sd+'Arm');}
    const thr=c3Smooth(.05,.4,t),pole=(sd==='Left'?V(.55-.5*thr,-.8,-.35):V(-.25,-1,-.25)).applyQuaternion(qc).normalize(),arm=()=>two(a,wr[sd],lens[i][0],lens[i][1],pole,rs[sd+'ForeArm'].p.clone().sub(rs[sd+'Arm'].p),rs[sd+'Hand'].p.clone().sub(rs[sd+'ForeArm'].p),V(0,0,-1));let o=arm(),roll=0;
    // the hand settles round the grip toward the forearm, so neither wrist is forced
    seat(sd,0);const f=V(k,0,0).applyQuaternion(hq[sd]);f.addScaledVector(dir,-f.dot(dir)).normalize();
    for(let j=0;j<4;j++){const e=o.d2.clone();e.addScaledVector(dir,-e.dot(dir));const y=f.clone().cross(e).dot(dir),x=f.dot(e),z=PROL*y/Math.sqrt(x*x+y*y+.02);roll+=(z-roll)*.7;seat(sd,roll);o=arm();}
    M.proErr[sd]=+o.end.distanceTo(wr[sd]).toFixed(3);if(sw&&sd==='Left'){const e=o.end.clone().sub(wr.Left);grip.add(e);gp.Right.add(e);seat('Right',0);M.proErr.Left=0;}
    chain(sd+'Arm',o.q1,sd+'Shoulder');
    // the forearm turns with the hand, as it does in life, so the wrist only has to hinge
    const rel=hq[sd].clone().multiply(o.q2.clone().invert()),pr=o.d2,tw=new T3.Quaternion(pr.x*(rel.x*pr.x+rel.y*pr.y+rel.z*pr.z),pr.y*(rel.x*pr.x+rel.y*pr.y+rel.z*pr.z),pr.z*(rel.x*pr.x+rel.y*pr.y+rel.z*pr.z),rel.w).normalize();if(tw.w<0){tw.x*=-1;tw.y*=-1;tw.z*=-1;tw.w*=-1;}
    chain(sd+'ForeArm',new T3.Quaternion().slerp(tw,.7).multiply(o.q2),sd+'Arm');chain(sd+'Hand',hq[sd],sd+'ForeArm');});
  M.root.updateMatrixWorld(true);return {grip,dir,face,R};}
/* what his age does to him: the ages are the game's; when he greys, how he carries weight and whether he grows a beard are his own */
function ageLook(who){const age=who&&who.yr?ageOf(+who.yr):25,r=k=>{let h=2166136261^k*7919;for(const c of String(who&&who.id||''))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^(h>>>15),2246822507);h^=h>>>13;return (h>>>0)/4294967296;};
  const kid=1-c3Smooth(14.2,21,age),old=c3Smooth(33,60,age),on=39+r(1)*9,grey=c3Smooth(on,on+15,age),b=r(3),grown=age>=22+r(4)*12,beard=!grown||b<.52?0:b<.72?1:b<.88?2:3;
  return {kid,old,grey,beard,belly:kid?0:Math.min(1,(.10+.35*r(2))*c3Smooth(21,34,age)+(.15+.75*r(2))*c3Smooth(36,58,age)),size:(1-.105*kid)*(1+(r(5)-.5)*.05*(1-kid*.5))};}
/* At the World Team Cup every golfer wears his country's flag as his shirt, front and back: the picture in flags/, cut to the part named here (from, to, across the
   flag) so stars and badges keep their shape; the sleeves carry on from its edges and the collar takes its top corner's colour. Other events: his own shirt, which can be a flag shirt from the Store. */
const FLCUT={JO:[0,.88],PS:[0,.88],CU:[0,.88],PR:[0,.88],BS:[0,.88],SK:[0,.88],TL:[0,.88],VU:[0,.88],GY:[0,.88],PH:[0,.88],AE:[0,.88],KW:[0,.88],QA:[0,.88],BH:[0,.88],OM:[0,.88],BY:[0,.88],TM:[0,.88],KZ:[0,.88],GR:[0,.88],UY:[0,.88],LK:[0,.88],MN:[0,.88],SG:[0,.8],MY:[0,.8],TW:[0,.8],WS:[0,.8],TO:[0,.8],LI:[0,.8],SI:[0,.8],UZ:[0,.8],MH:[0,.8],NR:[0,.8],BA:[0,1],GE:[0,1],IR:[0,1],DM:[0,1],DO:[0,1],PA:[0,1],JM:[0,1],KN:[0,1],TT:[0,1],LC:[0,1],KI:[0,1],PG:[0,1],SB:[0,1],TV:[0,1],FJ:[0,1],BM:[0,1],NP:[0,1],BT:[0,1],BN:[0,1],ME:[0,1],MK:[0,1],MV:[0,1],GD:[0,1],AG:[0,1],BZ:[0,1],XK:[0,1],FM:[0,1],PW:[0,1],NIR:[0,1],CH:[0,1],VA:[0,1],PK:[0,1],IS:[.06,.7],PT:[.08,.76],KP:[.1,.76],
  US:[0,.88],CN:[0,.72],CL:[0,.8],LR:[0,.75],TG:[0,.75],AU:[0,1],NZ:[0,1],ZA:[0,.85],CZ:[0,1],CD:[.05,.95],DK:[.06,.7],FI:[.06,.7],SE:[.06,.7],NO:[.06,.7],ES:[.05,.68],KR:[.08,.92],BR:[.08,.92],SCO:[.1,.9],
  CG:[.1,.9],TZ:[.1,.9],NA:[0,1],SC:[0,1],ZM:[0,1],RW:[0,1],BJ:[0,1],GW:[0,.9],MG:[0,1],DJ:[0,.9],ER:[0,1],GQ:[0,.9],KM:[0,.9],MZ:[0,.9],SD:[0,.9],SS:[0,.9],ST:[0,.95],ZW:[0,.85],CF:[0,1],CV:[.1,.9],DZ:[.1,.9],BI:[.1,.9]},FLAGS=new Map();
const cupOn=()=>!!(ui.board&&isW(ui.board.event));
/* ---------- school shirts: at every college tournament a golfer wears his school's colours ----------
   Colours only, in patterns of our own: never a school's logo, letters, mascot or a copy of its real uniform (the game sells things).
   Each school: main colour, second, trim, pattern (SCPAT, drawn from the shoulders at the top to the waist). */
const SCHD={};`Duke 012169 ffffff ffffff yoke|North Carolina 7bafd4 ffffff 13294b argyle|NC State cc0000 ffffff 1f1f1f sash|Wake Forest 9e7e38 1b1b1b ffffff halves|Clemson f56600 522d80 ffffff band|Virginia 232d4b f84c1e ffffff sash|Georgia Tech b3a369 003057 ffffff hoops|Notre Dame 0c2340 c99700 ffffff centre|Ohio State bb0000 8d9498 ffffff sides|Michigan 00274c ffcb05 ffcb05 yoke|Illinois 13294b e84a27 ffffff chevron|Purdue 1c1c1c ceb888 ceb888 stripes
Northwestern 4e2a84 ffffff 1c1c1c hoops|Kentucky 0033a0 ffffff ffffff checks|South Carolina 73000a 1c1c1c ffffff halves|Vanderbilt 1c1c1c cfae70 ffffff chevron|Florida 0021a5 fa4616 ffffff band|Florida State 782f40 ceb888 1c1c1c sides|Georgia ba0c2f 1c1c1c ffffff yoke|Alabama 9e1b32 ffffff ffffff centre|Auburn 0c2340 e87722 ffffff stripes|Tennessee ff8200 ffffff ffffff checks|LSU 461d7c fdd023 ffffff hoops|Ole Miss 14213d ce1126 ffffff sash
Arkansas 9d2235 ffffff 1c1c1c band|UCF 1c1c1c ba9b37 ffffff argyle|South Florida 006747 cfc493 ffffff yoke|Miami f47321 005030 ffffff halves|Florida Tech 770000 a5a9ab 1c1c1c chevron|North Florida 0a233f a7a8a9 00b2e2 band|Texas A&M 500000 ffffff ffffff stripes|Baylor 154734 ffb81c ffffff argyle|Oklahoma State ff7300 1c1c1c ffffff chevron|Texas bf5700 ffffff ffffff yoke|Stanford 8c1515 ffffff 175e54 sides|Arizona State 8c1d40 ffc627 1c1c1c sash
Texas Tech cc0000 1c1c1c ffffff stripes|Oklahoma 841617 fdf9d8 fdf9d8 band|Pepperdine 00205b ee7624 ffffff fade|UCLA 2d68c4 f2a900 ffffff sash|USC 990000 ffc72c ffc72c hoops|Oregon 154733 fee123 fee123 fade|Arizona 003366 cc0033 ffffff centre|BYU 002e5d ffffff 0062b8 fade|TCU 4d1979 a3a9ac 1c1c1c argyle|SMU 0033a0 c8102e ffffff halves|Washington 4b2e83 e8d3a2 ffffff checks|California 003262 fdb515 ffffff centre`.split(/[|\n]/).forEach(q=>{const m=q.match(/^(.+) (\w{6}) (\w{6}) (\w{6}) (\w+)$/);SCHD[m[1]]={a:'#'+m[2],b:'#'+m[3],t:'#'+m[4],p:m[5]};});
const SCPAT={
  yoke(x,W,H,d){x.fillStyle=d.b;x.fillRect(0,0,W,H*.2);x.fillStyle=d.t===d.b?d.a:d.t;x.fillRect(0,H*.215,W,H*.015);x.fillStyle=d.b;x.fillRect(0,H*.245,W,H*.02);},
  band(x,W,H,d){x.fillStyle=d.t;x.fillRect(0,H*.27,W,H*.2);x.fillStyle=d.b;x.fillRect(0,H*.29,W,H*.16);},
  hoops(x,W,H,d){x.fillStyle=d.b;for(let i=0;i<5;i++)x.fillRect(0,H*(.1+i*.2),W,H*.1);},
  stripes(x,W,H,d){x.fillStyle=d.b;for(let i=0;i<8;i++)x.fillRect(W*(.0465+i*.125),0,W*.032,H);},
  centre(x,W,H,d){x.fillStyle=d.t;x.fillRect(W*.37,0,W*.26,H);x.fillStyle=d.b;x.fillRect(W*(d.t===d.b?.37:.4),0,W*(d.t===d.b?.26:.2),H);},
  halves(x,W,H,d){x.fillStyle=d.b;x.fillRect(W*.5,0,W*.5,H);x.fillStyle=d.t;x.fillRect(W*.49,0,W*.02,H);},
  sides(x,W,H,d){for(const m of [0,1]){x.fillStyle=d.t;x.beginPath();const X=v=>m?W-v:v;x.moveTo(X(0),H*.06);x.quadraticCurveTo(X(W*.44),H*.5,X(W*.34),H);x.lineTo(X(0),H);x.fill();x.fillStyle=d.b;x.beginPath();x.moveTo(X(0),H*.1);x.quadraticCurveTo(X(W*.4),H*.5,X(W*.3),H);x.lineTo(X(0),H);x.fill();}},
  sash(x,W,H,d){for(const [c,w] of [[d.t,.27],[d.b,.2]]){x.fillStyle=c;x.beginPath();x.moveTo(-W*.1,H*(.12-w/2));x.lineTo(W*1.1,H*(.82-w/2));x.lineTo(W*1.1,H*(.82+w/2));x.lineTo(-W*.1,H*(.12+w/2));x.fill();}},
  chevron(x,W,H,d){[[d.b,.2,.11],[d.t,.35,.03],[d.b,.42,.055]].forEach(([c,y,h])=>{x.fillStyle=c;x.beginPath();x.moveTo(0,H*y);x.lineTo(W/2,H*(y+.2));x.lineTo(W,H*y);x.lineTo(W,H*(y+h));x.lineTo(W/2,H*(y+.2+h));x.lineTo(0,H*(y+h));x.fill();});},
  checks(x,W,H,d){x.fillStyle=d.b;const n=10,q=W/n;for(let j=0;j<4;j++)for(let i=0;i<n;i++)if((i+j)%2)x.fillRect(i*q,H*.27+j*q,q+.5,q+.5);x.fillRect(0,H*.27-q*.35,W,q*.18);x.fillRect(0,H*.27+q*4.17,W,q*.18);},
  argyle(x,W,H,d){const w=W/4,h=H*.17,y=H*.36;x.fillStyle=d.b;for(let i=0;i<5;i++){x.beginPath();x.moveTo(i*w,y-h/2);x.lineTo(i*w+w/2,y);x.lineTo(i*w,y+h/2);x.lineTo(i*w-w/2,y);x.fill();}x.strokeStyle=d.t;x.lineWidth=W*.007;for(let i=-1;i<5;i++)for(const k of [1,-1]){x.beginPath();x.moveTo(i*w,y-k*h/2);x.lineTo(i*w+w,y+k*h/2);x.stroke();}x.fillStyle=d.b;x.fillRect(0,y-h*.72,W,H*.012);x.fillRect(0,y+h*.65,W,H*.012);},
  fade(x,W,H,d){const n=11;x.fillStyle=d.b;for(let i=0;i<n;i++)x.fillRect(0,H*(.42+i*.055),W,H*.055*(.1+.9*i/n));x.fillStyle=d.t;x.fillRect(0,H*.36,W,H*.014);}};
function scDraw(x,W,H,c){const d=SCHD[c];x.fillStyle=d.a;x.fillRect(0,0,W,H);SCPAT[d.p](x,W,H,d);}
const SCT=new Map(),SCI={};
function g3School(c){let f=SCT.get(c);if(f)return f;const cv=document.createElement('canvas');cv.width=384;cv.height=512;scDraw(cv.getContext('2d'),384,512,c);const t=new G3.T3.CanvasTexture(cv);t.anisotropy=4;t.needsUpdate=true;SCT.set(c,f={t,c:SCHD[c].p==='yoke'?SCHD[c].b:SCHD[c].a});return f;}
// the same shirt, small, for the pages
const scShirt=c=>{if(!SCHD[c])return '';if(!SCI[c]){const cv=document.createElement('canvas');cv.width=72;cv.height=96;scDraw(cv.getContext('2d'),72,96,c);SCI[c]=cv.toDataURL();}return `<i class="ap-fl" aria-hidden="true"><i style="background-image:url(${SCI[c]});background-size:100% 100%"></i></i>`;};
const lumOf=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255;};
// what he's wearing in the event being watched: his school's shirt, cap and trousers at a college tournament, otherwise his own clothes
const colOn=()=>!!(ui.board&&ui.board.event&&isCol(ui.board.event.tour));
function wearOf(who){const L=lookOf(who),d=colOn()&&who&&SCHD[who.college];if(!d)return L;
  return {...L,fl:null,sc:who.college,shirt:d.a,tracer:L.custom?L.tracer:lumOf(d.a)<.2&&lumOf(d.b)>lumOf(d.a)?d.b:d.a,cap:d.b==='#ffffff'?d.a:d.b,pants:lumOf(d.a)<.36?'#ebe7dd':'#23272e'};}
function g3Flag(c){c=COUNTRIES[c]?c:'US';let f=FLAGS.get(c);if(f)return f.t?f:null;FLAGS.set(c,f={});
  fetch(`flags/${c.toLowerCase()}.svg`).then(r=>r.ok?r.text():Promise.reject()).then(x=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(new Blob([/<svg[^>]*\swidth=/.test(x)?x:x.replace('<svg ','<svg width="640" height="480" ')],{type:'image/svg+xml'}));im.onload=()=>{ok(im);URL.revokeObjectURL(u);};im.onerror=no;im.src=u;})).then(im=>{
    const [a,b]=FLCUT[c]||[.17,.83],W=384,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true}),w=W/(b-a);x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,-a*w,0,w,H);
    const q=x.getImageData(5,10,1,1).data;f.c='#'+[q[0],q[1],q[2]].map(v=>v.toString(16).padStart(2,'0')).join('');const t=new G3.T3.CanvasTexture(cv);t.anisotropy=4;t.needsUpdate=true;f.t=t;}).catch(()=>{});return null;}
function g3Tint(who){const M=G3.M;const lk=g3Look(who),wl=wearOf(who);M.shorts.forEach(mt=>mt.color.copy(c3Lin(wl.pants||lk.shorts)));M.capM.color.copy(c3Lin(wl.cap||lk.cap));M.capM.userData.btn.color.copy(M.capM.color);{const v=M.U.skin.value.set(lk.skin).convertSRGBToLinear(),t=c3Smooth(.06,.5,v.r*.21+v.g*.72+v.b*.07);v.r*=1-.27*t;v.g*=1-.42*t;v.b*=1-.53*t;}M.U.hair.value.set(lk.hair).convertSRGBToLinear();
  const al=ageLook(who),ua=M.U.age,gr=new G3.T3.Color(.31,.275,.235);ua.uKid.value=al.kid;ua.uOld.value=al.old;ua.uBelly.value=al.belly;ua.uGrey.value=al.grey;ua.uBeard.value=al.beard;ua.uBCol.value.copy(M.U.hair.value).lerp(gr,al.grey*(al.beard===1?.55:.95));M.U.hair.value.lerp(gr,al.grey*.88);M.B('Head').scale.setScalar(1+.055*al.kid);M.size=al.size;}
// the tee, the ball leaving, and the rig put back where it stands
function g3PoseEnd(T,k,type,ball,rp,rq,cal){const M=G3.M,T3=G3.T3,P=G3.P;
  if(!M.tee){M.tee=new T3.Mesh(new T3.CylinderGeometry(.004,.0015,.045,8),new T3.MeshStandardMaterial({color:'#f3f0e6',roughness:.6}));M.tee.castShadow=true;M.rig.add(M.tee);}
  M.tee.visible=type==='driver';M.tee.position.set(ball.x,.0175,ball.z);
  const b=ball;if(T<.75){P.ballM.position.copy(b);P.ballM.visible=true;}else{const q=Math.min(1,(T-.75)/.12);P.ballM.position.set(b.x+q*(k==='putt'?.8:3),b.y+q*(k==='putt'?0:k==='full'?2.2:.8),b.z-q*1.5);P.ballM.visible=q<1;}
  const z=M.size||1;M.rig.scale.setScalar(z);M.rig.position.copy(rp);M.rig.quaternion.copy(rq);M.rig.updateMatrixWorld(true);if(P.ballM.visible&&P.ballM.parent!==M.rig)P.ballM.position.multiplyScalar(z);return {...cal,ball:cal.ball.clone().multiplyScalar(z)};}
// which motion a shot calls for: a bunker shot, a pitch, a little chip, a putt, or the club's own full swing
const proKind=(sh,k,type)=>k==='putt'?'putt':k==='chip'?((ROLLH?lieAt(ROLLH,sh.from)==='sand':/bunker/i.test(sh.text||''))?'sand':dist(sh.from,sh.to)>17?'pitch':'chip'):type;
const proAmp=sh=>Math.max(.30,Math.min(1.35,.16+.29*Math.sqrt(dist(sh.from,sh.to))));
function g3PoseModel(T,k,sh,col,who,ms){const g=G3,M=g.M,T3=g.T3,P=g.P;
  // everything is worked out with the rig at the origin (the swing camera's frame), then the rig is put back where it stands
  const rp=M.rig.position.clone(),rq=M.rig.quaternion.clone();M.rig.scale.setScalar(1);M.rig.position.set(0,0,0);M.rig.quaternion.identity();M.rig.updateMatrixWorld(true);
  const type=k==='putt'?'putter':k==='chip'?'wedge':/^Driver/i.test(sh.text||'')?'driver':isWood(sh)?'wood':/wedge|^PW|^SW|^LW|^GW/i.test(sh.text||'')?'wedge':'iron';
  M.clubs=M.clubs||{};const club=M.clubs[type]||(M.clubs[type]=g3Club(type));
  Object.values(M.clubs).forEach(x=>{x.visible=x===club;});P.shaft.visible=P.clubHead.visible=false;
  const kind=proKind(sh,k,type),S=PRO[kind],m=k==='putt'?proAmp(sh):1,st=proStyle(who);{
    const sw=swingMs(sh)/1000,tm=S.tm||[-1.13,-.3,.6],tt=ms!=null?proTime(ms/1000-sw,S,st,kind,sw-.01):T<=.58?tm[0]+(tm[1]-tm[0])*T/.58:T<=.75?tm[1]*(1-(T-.58)/.17):(T-.75)/.25*tm[2];
    M.root.rotation.set(0,0,0);M.root.position.set(0,0,0);M.root.updateMatrixWorld(true);if(ms!=null)T=ms/1000<sw?.74:.75+.25*Math.min(1,tt/tm[2]);const R=G3CLUB[type].L-.09,o=g3Pro(tt,S,R,M,m,st,kind),im=proAt(S.club,0,1),id=proAt(S.club,0,2),il=Math.hypot(...id);
    {const we=wearOf(who),fc=cupOn()?who.country||'US':we.fl,f=we.sc?g3School(we.sc):fc&&g3Flag(fc);M.U.fl.uFlOn.value=f?1:0;if(f)M.U.fl.uFl.value=f.t;M.shirt.forEach((mt,i)=>mt.color.copy(c3Lin(f?i?f.c:'#ffffff':col)));}g3Tint(who);const Y=o.dir.clone().negate(),X=o.face,Z=X.clone().cross(Y);club.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(X,Y,Z));club.position.copy(o.grip).addScaledVector(o.dir,R);
    const ball=new T3.Vector3(im[0]+id[0]/il*R+(type==='driver'?.052:type==='putter'?.031:.045),type==='driver'?.05:.0215,im[2]+id[2]/il*R+(type==='driver'?0:type==='putter'?.012:.030));return g3PoseEnd(T,k,type,ball,rp,rq,{ball});}}
// render the 3D swing into a panel; returns false if 3D isn't available (the flat drawing is used instead)
function drawSwing3D(c,x,y,w,h,u,sh,T,col,who,ms){loadThree();const g=g3Init();if(!g||g.fail)return false;
  g3LoadModel();const real=!!g.M;Object.keys(g.P).forEach(n=>{if(!/^(shaft|clubHead|ballM)$/.test(n))g.P[n].visible=!real;});
  if(real){g.M.root.visible=true;g.scene.add(g.M.rig);g.M.rig.visible=true;g.M.rig.position.set(0,0,0);g.M.rig.rotation.set(0,0,0);g3PoseModel(T,sh.k,sh,col,who,ms);}else{g.P.shaft.visible=g.P.clubHead.visible=true;g3Pose(T,sh.k,isWood(sh),col);}g.rd.render(g.scene,g.cam);
  c.save();c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,u*.5);else c.rect(x,y,w,h);c.clip();
  const sw=g.cv.width,shh=g.cv.height,s=Math.max(w/sw,h/shh);c.drawImage(g.cv,x+(w-sw*s)/2,y+(h-shh*s)/2,sw*s,shh*s);c.restore();
  c.save();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,u*.5);else c.rect(x,y,w,h);c.stroke();
  c.fillStyle='rgba(12,22,17,.55)';c.fillRect(x+u*.3,y+u*.25,u*3.6,u*1.2);c.fillStyle='#fff';c.font=`600 ${Math.round(u*.85)}px 'Barlow Condensed','Arial Narrow',sans-serif`;c.textBaseline='top';c.textAlign='left';c.fillText('SWING',x+u*.5,y+u*.35);c.restore();
  return true;}

// how the strike felt, in words, from where it hit the face
function strikeTag(q){const [x,y,r,f]=q;if(f==='f')return 'Fat';if(f==='w')return x>0?'Off the toe':'Shank';if(r>=92)return 'Pure';if(r>=80)return 'Flush';if(r>=65)return 'Solid';
  return Math.abs(x)>=Math.abs(y)?(x>0?'Off the toe':'Off the heel'):(y<0?'Thin':'High on the face');}
// the clubface heat map: the sweet spot glows green, cooling through yellow to red at the edges; the white mark is where it hit
function drawFaceMap(c,x,y,w,h,u,sh,show){if(!sh.q||sh.k==='putt'||sh.k==='drop'||sh.k==='pick')return;panel(c,x,y,w,h,'STRIKE',u);if(!show)return;
  const q=sh.q,wood=sh.k==='full'&&isWood(sh),fw=w*.78,fh=h*(wood?.42:.36),cx=x+w/2,cy=y+h*.48;
  c.save();c.beginPath();
  if(wood){c.ellipse(cx,cy,fw/2,fh/2,0,0,6.3);}
  else{const l=cx-fw/2,r=cx+fw/2,t=cy-fh/2,b=cy+fh/2;c.moveTo(l+fh*.25,b);c.lineTo(r-fh*.15,b);c.quadraticCurveTo(r,b,r,b-fh*.25);c.lineTo(r-fh*.1,t+fh*.05);c.quadraticCurveTo(r-fh*.2,t-fh*.08,r-fh*.5,t);c.lineTo(l+fh*.2,t+fh*.32);c.quadraticCurveTo(l,t+fh*.4,l,b-fh*.2);c.quadraticCurveTo(l,b,l+fh*.25,b);c.closePath();}
  const g=c.createRadialGradient(cx,cy,0,cx,cy,fw*.55);g.addColorStop(0,'#2fb36b');g.addColorStop(.28,'#9bd14e');g.addColorStop(.5,'#f2c84b');g.addColorStop(.75,'#f08a3c');g.addColorStop(1,'#d64533');
  c.fillStyle=g;c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.2;c.stroke();c.clip();
  if(!wood){c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(cx-fw*.4,cy+i*fh*.12);c.lineTo(cx+fw*.4,cy+i*fh*.12);c.stroke();}}
  c.restore();
  const mx=cx+q[0]*fw*.46,my=cy-q[1]*fh*.46,mr=Math.max(3,u*.42);
  c.fillStyle='rgba(255,255,255,.95)';c.strokeStyle='#10201a';c.lineWidth=1.5;c.beginPath();c.arc(mx,my,mr,0,6.3);c.fill();c.stroke();
  const tag=strikeTag(q),good=q[2]>=80,ok=q[2]>=60;c.font=`700 ${Math.round(u*1.05)}px 'Barlow Condensed','Arial Narrow',sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';
  c.fillStyle=good?'#7ee08f':ok?'#f2c84b':'#f08a6c';c.fillText(`${tag.toUpperCase()} · ${q[2]}`,cx,y+h-u*.45);}
// both panels for the shot being played: swing camera bottom left, strike map bottom right
function drawShotPanels(c,W,H,u,sh,P,live,col,who,noSwing){if(!sh||sh.k==='drop'||sh.k==='pick')return;const pw=Math.min(W*.28,H*.23),sw=Math.min(W*.34,H*.27),T=swingT(P,live);
  if(!noSwing)drawSwingCam(c,u*.5,H-sw*1.25-u*.5,sw,sw*1.25,u,sh,T,col,who,live?P.sw*swingMs(sh)+P.f*flightMs(sh):null);
  if(noSwing&&live&&P.f<=0)return;drawFaceMap(c,W-pw-u*.5,H-pw*.95-u*.5,pw,pw*.95,u,sh,!live||P.f>0);}
function drawFlag(c,px,py,u){c.strokeStyle='#10201a';c.lineWidth=Math.max(1.5,u*.14);c.beginPath();c.moveTo(px,py);c.lineTo(px,py-u*2.2);c.stroke();
  c.fillStyle='#e3b420';c.beginPath();c.moveTo(px,py-u*2.2);c.lineTo(px+u*1.3,py-u*1.75);c.lineTo(px,py-u*1.3);c.fill();}
/* ---------- the hole in 3D: a lit landscape built from the game's own shapes, the golfer on it, a broadcast camera ----------
   Course units are yards (x across, y down the hole); the 3D world is metres, x across and -z down the hole.
   How it's put together: every shape on the hole (fairway, green, sand, water, tree line) is turned into a distance map, one
   value a metre, so one ground mesh can carry them all with crisp edges and real relief. The relief is only scenery: the game
   plays on the same flat map as ever, and the ball, golfer and camera are lifted onto the ground by c3H. */
const C3K=.9144,c3W=(p,yh)=>new G3.T3.Vector3(p[0]*C3K,yh||0,-p[1]*C3K);
let C3=null;
const C3SUN=[.62,.56,.42],C3WL=-.3; // toward the sun; the water level
const c3Lin=c=>new window.THREE.Color(c).convertSRGBToLinear();
const c3GL=c=>{const q=c3Lin(c);return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`;};
const c3Smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const c3Rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
// smooth noise that repeats every `per` cells, 0..1
function c3Noise(x,y,per,k){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,m=v=>((v%per)+per)%per,H=(a,b)=>{let n=Math.imul(m(a)+k*131,374761393)+Math.imul(m(b)+k*57,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;},
  u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=H(xi,yi),b=H(xi+1,yi),c=H(xi,yi+1),d=H(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const c3Canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
// the textures everything shares: soft cloud noise, turf (short in red, long in green), a spray of leaves, a spray of needles
function c3Textures(T3,rd){const N=256,nd=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let ch=0;ch<4;ch++){let v=0,a=.5,f=ch<2?4:8;for(let o=0;o<5;o++){v+=a*c3Noise(x/N*f,y/N*f,f,ch*7+o);a*=.5;f*=2;}nd[(y*N+x)*4+ch]=Math.max(0,Math.min(255,((v/.97-.5)*1.7+.5)*255));}
  const an=Math.min(8,rd.capabilities.getMaxAnisotropy()),fin=t=>{t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.needsUpdate=true;return t;};
  const noise=fin(new T3.DataTexture(nd,N,N,T3.RGBAFormat)),S=512,r=c3Rng(77),blades=(n,len,wd,bg)=>{const c=c3Canvas(S,S),x=c.getContext('2d');x.fillStyle=`rgb(${bg},${bg},${bg})`;x.fillRect(0,0,S,S);x.lineCap='round';
    for(let i=0;i<n;i++){const px=r()*S,py=r()*S,a=-1.57+(r()-.5)*2.4,l=len*(.5+r()),g=Math.round(255*Math.min(1,.16+.84*(i/n)*(.55+.6*r()))),dx=Math.cos(a)*l,dy=Math.sin(a)*l,bend=(r()-.5)*l*.5;x.strokeStyle=`rgb(${g},${g},${g})`;x.lineWidth=wd*(.6+r()*.8);
      for(const ox of px<40?[0,S]:px>S-40?[0,-S]:[0])for(const oy of py<40?[0,S]:py>S-40?[0,-S]:[0]){x.beginPath();x.moveTo(px+ox,py+oy);x.quadraticCurveTo(px+ox+dx*.5+bend,py+oy+dy*.5,px+ox+dx,py+oy+dy);x.stroke();}}
    return x.getImageData(0,0,S,S).data;};
  const a=blades(9000,9,1.5,70),b=blades(5200,30,2.4,24),gd=new Uint8Array(S*S*4);for(let i=0;i<S*S;i++){gd[i*4]=a[i*4];gd[i*4+1]=b[i*4];gd[i*4+2]=(a[i*4]+b[i*4])>>1;gd[i*4+3]=255;}
  const turf=fin(new T3.DataTexture(gd,S,S,T3.RGBAFormat));
  const spray=(needle)=>{const Z=256,c=c3Canvas(Z,Z),x=c.getContext('2d'),q=c3Rng(needle?5:9);x.lineCap='round';
    if(needle){for(let k=0;k<30;k++){const a=q()*6.28,d=Math.sqrt(q())*66,cx=128+Math.cos(a)*d,cy=128+Math.sin(a)*d*.8,m=k/30;for(let i=0;i<34;i++){const t=q()*6.28,l=26+q()*24,g=q();x.strokeStyle=`rgb(${Math.round(42+m*46+g*26)},${Math.round(66+m*58+g*30)},${Math.round(30+m*22+g*14)})`;x.lineWidth=1.5+q()*1.3;x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo(cx+Math.cos(t)*l*.5,cy+Math.sin(t)*l*.5-4,cx+Math.cos(t)*l,cy+Math.sin(t)*l+3);x.stroke();}}}
    else for(let i=0;i<330;i++){const a=q()*6.28,d=Math.pow(q(),.62)*102,m=i/330,g=q(),px=128+Math.cos(a)*d*(1+.12*Math.sin(a*5)),py=128+Math.sin(a)*d*(1+.12*Math.cos(a*4)),l=8+q()*9;x.save();x.translate(px,py);x.rotate(q()*6.28);x.fillStyle=`rgb(${Math.round(48+m*50+g*30)},${Math.round(76+m*58+g*30)},${Math.round(26+m*22+g*12)})`;
      x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*.62,l,0);x.quadraticCurveTo(0,l*.62,-l,0);x.fill();x.restore();}
    // give the clear pixels a leaf colour, so edges don't pick up a dark or white fringe as the picture shrinks
    const im=x.getImageData(0,0,Z,Z),d=new Uint8Array(im.data);for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=62;d[i+1]=88;d[i+2]=36;}
    const t=new T3.DataTexture(d,Z,Z,T3.RGBAFormat);t.encoding=T3.sRGBEncoding;fin(t);return t;};
  return {noise,turf,leaf:spray(false),needle:spray(true)};}
// one set of colours at a time, shared by every material that needs them and changed when the hole's course changes (c3Pal)
const C3PAL={uHo:{value:null},uZe:{value:null},uCl:{value:0},uS1:{value:null},uS2:{value:null},uGd:{value:null},uHl:{value:null},uHk:{value:null},uW1:{value:null},uW2:{value:null},uLily:{value:0}};
const C3DEF={ho:'#bcd6ea',ze:'#2f74c4',cl:0,s1:'#93b0c4',s2:'#6d8f92',gd:'#5d7440',hl:[0,0,0,0],hk:[0,0,0,0],fog:'#b9cfdc',fd:.00115,sun:'#fff3df',si:1.95,hs:'#cfe2f5',hg:'#6d7a48',hi:.62,w1:'#5c6b4a',w2:'#2b5a66',lily:0,ex:.82};
function c3Pal(P){const T3=window.THREE,q={...C3DEF,...(P||{})},L=c=>{const x=c3Lin(c);return new T3.Vector3(x.r,x.g,x.b);},V=a=>new T3.Vector4(...a);
  Object.entries({uHo:L(q.ho),uZe:L(q.ze),uCl:q.cl,uS1:L(q.s1),uS2:L(q.s2),uGd:L(q.gd),uHl:V(q.hl),uHk:V(q.hk),uW1:L(q.w1),uW2:L(q.w2),uLily:q.lily}).forEach(([k,v])=>C3PAL[k].value=v);
  if(C3&&C3.scene){const c=C3;c.scene.fog.color.copy(c3Lin(q.fog));c.scene.fog.density=q.fd;c.sun.color.copy(c3Lin(q.sun));c.sun.intensity=q.si;c.hemi.color.copy(c3Lin(q.hs));c.hemi.groundColor.copy(c3Lin(q.hg));c.hemi.intensity=q.hi;c.rd.toneMappingExposure=q.ex;}}
const C3SKY=()=>`
uniform vec3 uHo,uZe;
vec3 skyC(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHo,uZe,1.-exp(-y*3.6));float s=max(dot(d,SUN),0.);return c+vec3(1.,.86,.62)*(pow(s,6.)*.10+pow(s,60.)*.22);}`;
const c3SunGL=()=>{const l=Math.hypot(...C3SUN);return `#define SUN vec3(${C3SUN.map(v=>(v/l).toFixed(5)).join(',')})\n`;};
function c3SkyMesh(T3,tex){const m=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:{uN:{value:tex.noise},uT:{value:0},uL:{value:0},...C3PAL},
  vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:c3SunGL()+'uniform sampler2D uN;uniform float uT,uL,uCl;uniform vec3 uS1,uS2,uGd;uniform vec4 uHl,uHk;varying vec3 vD;'+C3SKY()+`
float cl(vec2 p){return texture2D(uN,p).r*.55+texture2D(uN,p*2.7+.31).g*.3+texture2D(uN,p*7.1).b*.15;}
void main(){vec3 d=normalize(vD);vec3 c=skyC(d);float li=step(.5,uL)*step(uL,1.5),du=step(1.5,uL);c=mix(c,mix(${c3GL('#c9d6dc')},${c3GL('#6f93b4')},1.-exp(-max(d.y,0.)*3.)),li*.75);c=mix(c,${c3GL('#d9e2e4')},du*.35*exp(-max(d.y,0.)*5.));
  if(d.y>.005){vec2 p=d.xz/(d.y+.16)*.085+vec2(uT*.0016,.12);float n=cl(p),k=smoothstep(.44-.1*li-uCl,.66-.08*li-uCl,n)*smoothstep(.0,.12,d.y);float lit=clamp(.62+(n-cl(p+SUN.xz*.018))*3.4,.0,1.);
    c=mix(c,mix(${c3GL('#a9b9c9')},vec3(1.12,1.09,1.03),lit),k*.92);float s=max(dot(d,SUN),0.);c+=vec3(1.,.9,.7)*smoothstep(.99965,.9999,s)*9.*(1.-k);}
  // wooded hills on the skyline, blue with distance
  float a=atan(d.x,-d.z);float h1=.022+.045*texture2D(uN,vec2(a*.35,.13)).r,h2=.004+.05*texture2D(uN,vec2(a*.62,.57)).g;h1=mix(h1,.004+.085*smoothstep(.42,.75,texture2D(uN,vec2(a*.35,.13)).r),li);h2=mix(h2,mix(-.004,-.012,du)+.03*texture2D(uN,vec2(a*1.7,.57)).g,max(li,du));h1=mix(h1,.002+.014*texture2D(uN,vec2(a*.9,.13)).r,du);
  // the everyday courses' own skylines: uHk = own skyline on, ridged peaks, flat-topped mesas, snow
  float on=uHk.x,rg=1.-abs(texture2D(uN,vec2(a*.42,.31)).r*2.-1.)*1.35-abs(texture2D(uN,vec2(a*1.9,.77)).g-.5)*.5,m0=texture2D(uN,vec2(a*.62,.13)).r*.8+texture2D(uN,vec2(a*2.6,.41)).g*.2,ms=smoothstep(.47,.5,m0)*.42+smoothstep(.54,.556,m0)*.36+smoothstep(.625,.64,m0)*.22+.05*texture2D(uN,vec2(a*3.3,.9)).r;
  float n1=mix(mix(texture2D(uN,vec2(a*.35,.13)).r,max(rg,0.),uHk.y),ms,uHk.z),n2h=mix(texture2D(uN,vec2(a*.62,.57)).g,smoothstep(.55,.58,texture2D(uN,vec2(a*.9+.4,.57)).g*.75+texture2D(uN,vec2(a*4.,.2)).r*.25),uHk.z);
  h1=mix(h1,uHl.x+uHl.y*n1,on);h2=mix(h2,uHl.z+uHl.w*n2h,on);
  float j=texture2D(uN,vec2(a*9.,.3)).b*.004;vec3 cs1=mix(${c3GL('#93b0c4')},uS1,on),cs2=uS2;
  {float sn=uHk.w*smoothstep(-.012,.012,d.y-h1*.62+(texture2D(uN,vec2(a*6.,d.y*9.)).r-.5)*.05);cs1=mix(cs1,vec3(.92,.95,1.),sn*.85);float bd=uHk.z*(.5+.5*sin(d.y*520.+texture2D(uN,vec2(a*3.,.6)).r*7.));cs1*=1.-.16*bd;cs2*=1.-.2*uHk.z*(.5+.5*sin(d.y*760.+2.));}
  c=mix(c,cs1,smoothstep(.0018,-.0018,d.y-h1-j)*.85);c=mix(c,mix(mix(mix(${c3GL('#6d8f92')},${c3GL('#7f9a78')},li),${c3GL('#a5a67c')},du),cs2,on),smoothstep(.0018,-.0018,d.y-h2-j*1.4*(1.-max(li,du)))*.9);
  c=mix(c,mix(mix(${c3GL('#5d7440')},${c3GL('#a2955c')},max(li,du)),uGd,on),smoothstep(.0,-.05,d.y));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`});const s=new T3.Mesh(new T3.SphereGeometry(1,32,20),m);s.frustumCulled=false;return s;}
// ---- trees: a trunk with limbs and a crown of leaf sprays, 1 unit tall; four kinds, and a shrub ----
function c3TreeGeo(T3,kind){const r=c3Rng(400+kind*17),B={p:[],n:[],u:[],c:[],i:[]},L={p:[],n:[],u:[],c:[],i:[]},V=(x,y,z)=>new T3.Vector3(x,y,z);
  const limb=(a,b,r0,r1,sg)=>{const d=b.clone().sub(a).normalize(),x=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),e=x.clone().cross(d).normalize(),f=d.clone().cross(e),o=B.p.length/3;for(let j=0;j<2;j++)for(let i=0;i<=sg;i++){const t=i/sg*6.283,n=e.clone().multiplyScalar(Math.cos(t)).addScaledVector(f,Math.sin(t)),q=(j?b:a).clone().addScaledVector(n,j?r1:r0);B.p.push(q.x,q.y,q.z);B.n.push(n.x,n.y,n.z);B.u.push(i/sg*2,q.y*7);const s=.75+.25*r();B.c.push(s,s,s);}
    for(let i=0;i<sg;i++){const k=o+i,m=k+sg+1;B.i.push(k,k+1,m,m,k+1,m+1);}};
  // one spray: a square card at c, facing roughly `out`; lit as part of the crown's round shape
  const card=(c,out,sz,nrm,shade,up)=>{const f=out.clone().add(V((r()-.5)*1.3,(r()-.5)*1.1,(r()-.5)*1.3)).normalize(),rt=(up?V(0,1,0):V(r()-.5,r()-.2,r()-.5)).cross(f).normalize(),u2=f.clone().cross(rt),o=L.p.length/3;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{const q=c.clone().addScaledVector(rt,a*sz).addScaledVector(u2,b*sz);L.p.push(q.x,q.y,q.z);const n=nrm.clone().addScaledVector(rt,a*.25).addScaledVector(u2,b*.25).normalize();L.n.push(n.x,n.y,n.z);L.u.push(a*.5+.5,b*.5+.5);L.c.push(shade,shade,shade);});L.i.push(o,o+1,o+2,o,o+2,o+3);};
  const sph=()=>{const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z);return V(Math.cos(a)*q,z,Math.sin(a)*q);};
  if(kind<2){const tall=kind===1,cy=tall?.57:.54,rx=tall?.25:.36,ry=tall?.4:.39,fork=tall?.3:.2;limb(V(0,-.03,0),V(.01,.08,0),.036,.024,8);limb(V(.01,.08,0),V(0,fork,.01),.024,.018,8);limb(V(0,fork,.01),V(.02,.82,0),.018,.004,6);
    const C=V(0,cy,0),n=tall?13:14;for(let i=0;i<n;i++){const a=i/n*6.283*2.4+r()*.5,lv=(i+.5)/n*2-1,q=Math.sqrt(1-lv*lv*.85),R=tall?.115:.135,lc=V(Math.cos(a)*rx*.68*q,cy+lv*ry*.72,Math.sin(a)*rx*.68*q);if(i%2===0||lv<0)limb(V(0,fork+.05+Math.max(0,lv)*.25,0),lc,.011,.003,5);
      for(let k=0;k<16;k++){const s=sph();if(s.y<-.55)s.y*=-.6;const c=lc.clone().add(V(s.x*R*1.08,s.y*R*.88,s.z*R*1.08)),o=c.clone().sub(C);o.x/=rx;o.y/=ry;o.z/=rx;const dp=Math.min(1.15,o.length());card(c,s,.052+r()*.026,o.clone().normalize().multiplyScalar(.75).addScaledVector(s,.5).normalize(),.42+.58*Math.pow(dp,1.5)*(.78+.3*c3Smooth(-.9,.7,o.y))+(r()-.5)*.1);}}}
  else if(kind===4){for(let i=0;i<70;i++){const s=sph();s.y=Math.abs(s.y);const q=.55+.45*r(),c=V(s.x*.52*q,s.y*.72*q+.08,s.z*.52*q);card(c,s,.17+r()*.07,V(s.x,s.y+.35,s.z).normalize(),.38+.62*q*(.45+.55*s.y)+(r()-.5)*.1);}limb(V(0,0,0),V(0,.3,0),.02,.01,4);}
  else if(kind===5){// a cabbage palm: a bare, faintly curved trunk and a round head of fronds, old ones hanging
    limb(V(0,-.03,0),V(.012,.4,.004),.02,.016,8);limb(V(.012,.4,.004),V(0,.82,0),.016,.015,8);const top=V(0,.83,0);
    // each frond is two narrow leaves back to back, arching out and drooping at the tip
    for(let i=0;i<30;i++){const a=i*2.39996,t=i/29,el=1.2-t*1.95,ln=.2+.05*r(),h=V(Math.cos(a),0,Math.sin(a)),sd=V(-Math.sin(a),0,Math.cos(a)),P=[0,.35,.7,1].map(q=>top.clone().addScaledVector(h,Math.cos(el)*ln*q).add(V(0,Math.sin(el)*ln*q-.11*q*q*(1-.3*Math.sin(el)),0))),W=[.008,.026,.024,.003],lit=t>.82?.5:.72+.35*(1-t);
      for(const sg of [-1,1])for(let k=0;k<3;k++){const o=L.p.length/3;for(const [m,e] of [[k,0],[k,1],[k+1,1],[k+1,0]]){const q=P[m].clone();if(e)q.addScaledVector(sd,sg*W[m]).add(V(0,-W[m]*.6,0));L.p.push(q.x,q.y,q.z);const n=V(h.x*.35+sd.x*sg*.3,.85,h.z*.35+sd.z*sg*.3).normalize();L.n.push(n.x,n.y,n.z);L.u.push(.46+.08*e,.46+.08*(m-k));const c=lit*(.8+.25*m/3);L.c.push(c,c,c);}L.i.push(o,o+1,o+2,o,o+2,o+3);}}}
  else if(kind===2){// a tall pine: bare trunk, plates of needles at the ends of upturned limbs
    limb(V(0,-.03,0),V(.005,.5,0),.02,.015,8);limb(V(.005,.5,0),V(-.005,.97,.005),.015,.003,7);for(let i=0;i<13;i++){const t=i/12,y=.47+t*.45,R=(.25-.17*t*t)*(.75+r()*.4),a=i*2.4+r()*.6,e=V(Math.cos(a)*R,y+.05+r()*.04,Math.sin(a)*R);limb(V(0,y,0),e,.006,.002,4);
      for(let k=0;k<11;k++){const s=sph(),c=e.clone().multiply(V(.88,1,.88)).add(V(s.x*.085,s.y*.04+.008,s.z*.085)),nn=V(s.x*.5+Math.cos(a)*.35,.65+s.y*.5,s.z*.5+Math.sin(a)*.35).normalize();card(c,V(s.x*.5,.6+r()*.5,s.z*.5),.05+r()*.02,nn,.55+.38*(s.y*.5+.5)+.18*t);}}
    for(let k=0;k<12;k++){const s=sph();card(V(s.x*.045,.95+s.y*.035,s.z*.045),s,.045,V(s.x,.8,s.z).normalize(),1);}}
  else if(kind===6){// a Monterey cypress: a leaning, forked trunk and flat shelves of dark green, all swept one way by the sea wind
    limb(V(0,-.03,0),V(.05,.22,.01),.05,.036,8);const K=[[-.2,.6,.05,.17],[-.08,.72,-.13,.16],[.07,.82,.1,.19],[.2,.86,-.06,.2],[.34,.79,.08,.17],[.12,.66,-.2,.15],[.3,.66,.2,.14],[.44,.7,-.09,.12],[-.02,.55,.2,.13]];
    K.forEach(([x,y,z,R])=>{const m=V(.05+x*.4,.22+(y-.22)*.52,z*.4),e=V(x,y,z);limb(V(.05,.22,.01),m,.026,.016,6);limb(m,e,.016,.005,5);for(let k=0;k<20;k++){const s=sph(),q=Math.sqrt(r()),c=e.clone().add(V(s.x*R*(.5+.5*q),s.y*.042+.02,s.z*R*(.5+.5*q))),nn=V(s.x*.45,.8+s.y*.4,s.z*.45).normalize();card(c,V(s.x*.5,.55+r()*.5,s.z*.5),.055+r()*.024,nn,.4+.42*(s.y*.5+.5)+.16*c3Smooth(.5,.9,y));}});}
  else if(kind===7){// a bald cypress: a trunk that flares at the water, open flat limbs of feathery leaves, and grey moss hanging from them
    const N8=10,ring=[[-.05,.088],[.02,.06],[.07,.038],[.16,.027],[.5,.02],[.97,.004]],o=B.p.length/3;ring.forEach(([y,R])=>{for(let i=0;i<=N8;i++){const a=i/N8*6.283,k=R*(1+(y<.1?.28*Math.cos(a*5):0));B.p.push(Math.cos(a)*k,y,Math.sin(a)*k);B.n.push(Math.cos(a),.2,Math.sin(a));B.u.push(i/N8*2,y*7);const q=.7+.3*r();B.c.push(q,q,q);}});
    for(let j=0;j<ring.length-1;j++)for(let i=0;i<N8;i++){const k=o+j*(N8+1)+i,m=k+N8+1;B.i.push(k,m,k+1,k+1,m,m+1);}
    for(let i=0;i<17;i++){const t=i/16,y=.4+t*.53,R=(.28-.19*t)*(.7+r()*.45),a=i*2.4+r()*.7,e=V(Math.cos(a)*R,y+.03+r()*.02,Math.sin(a)*R);limb(V(0,y,0),e,.007,.002,4);
      for(let k=0;k<11;k++){const f=.3+.75*r(),c=V(e.x*f+(r()-.5)*.07,y+.03*f+(r()-.5)*.035+.015,e.z*f+(r()-.5)*.07);card(c,V((r()-.5)*.6,.8,(r()-.5)*.6),.042+r()*.02,V(Math.cos(a)*.4,.8,Math.sin(a)*.4).normalize(),.55+.4*r()+.12*t);}
      for(let k=0;k<4;k++){const f=.35+.65*r(),x=e.x*f,z=e.z*f,b=r()*3.14,w=.016+r()*.014,l=.07+r()*.11,yy=y+.02*f,p=L.p.length/3,sh=.6+.35*r();for(const [u,v] of [[-1,0],[1,0],[.35,1],[-.35,1]]){L.p.push(x+Math.cos(b)*w*u,yy-l*v,z+Math.sin(b)*w*u);L.n.push(Math.cos(a)*.6,.5,Math.sin(a)*.6);L.u.push(.42+.08*(u+1),.4+.2*v);L.c.push(sh*1.35,sh*.95,sh*3.1);}L.i.push(p,p+1,p+2,p,p+2,p+3);}}}
  else if(kind===8){// a saguaro: ribbed columns, a tall one with arms that turn up
    const col=(P0,rad)=>{const n=14,o=B.p.length/3;P0.forEach((q,j)=>{const R=j===P0.length-1?rad*.25:j===P0.length-2?rad*.82:rad;for(let i=0;i<=n;i++){const a=i/n*6.283,k=R*(i%2?1:.8);B.p.push(q[0]+Math.cos(a)*k,q[1],q[2]+Math.sin(a)*k);B.n.push(Math.cos(a),.15,Math.sin(a));B.u.push(i/n,q[1]*4);const c=i%2?1.12:.58;B.c.push(c,c,c);}});for(let j=0;j<P0.length-1;j++)for(let i=0;i<n;i++){const k=o+j*(n+1)+i,m=k+n+1;B.i.push(k,m,k+1,k+1,m,m+1);}};
    col([[0,-.03,0],[0,.3,0],[0,.7,0],[0,.95,0],[0,.985,0]],.05);
    for(const [dx,dz,y,t] of [[1,.15,.36,.76],[-.9,-.35,.46,.84],[.1,-1,.54,.72]]){limb(V(0,y,0),V(dx*.13,y+.03,dz*.13),.03,.034,8);col([[dx*.14,y-.005,dz*.14],[dx*.15,y+.06,dz*.15],[dx*.15,t-.04,dz*.15],[dx*.15,t,dz*.15]],.034);}
    for(let k=0;k<5;k++)card(V((r()-.5)*.03,.985,(r()-.5)*.03),V(0,1,0),.012,V(0,1,0),1.4);}
  else if(kind===10){// reeds and cattails
    for(let i=0;i<46;i++){const a=r()*6.283,d=Math.sqrt(r())*.42,x=Math.cos(a)*d,z=Math.sin(a)*d,h1=.55+.45*r(),b=r()*3.14,w=.012+r()*.01,lx=(r()-.5)*.22,lz=(r()-.5)*.22,o=L.p.length/3,c=.8+.6*r();for(const [u,v] of [[-1,0],[1,0],[.3,1],[-.3,1]]){L.p.push(x+Math.cos(b)*w*u+lx*v,h1*v,z+Math.sin(b)*w*u+lz*v);L.n.push(.2,.9,.2);L.u.push(.47+.03*u,.47+.06*v);const q=c*(.5+.6*v);L.c.push(q*1.35,q*1.1,q*.8);}L.i.push(o,o+1,o+2,o,o+2,o+3);
      if(i%5===0)limb(V(x+lx*.9,h1*.86,z+lz*.9),V(x+lx,h1*1.02,z+lz),.012,.012,5);}}
  else{const S9=kind===9;if(S9){limb(V(0,-.03,0),V(.01,.5,0),.02,.013,8);limb(V(.01,.5,0),V(0,.95,.01),.013,.003,6);for(let i=0;i<13;i++){const t=i/12,y=.3+t*.62,R=(.25-.13*Math.abs(t-.35)*1.5)*(.7+r()*.4),a=i*2.4,e=V(Math.cos(a)*R,y+.09,Math.sin(a)*R);limb(V(0,y,0),e,.006,.002,4);for(let k=0;k<17;k++){const q=sph(),c=e.clone().multiply(V(.8,1,.8)).add(V(q.x*.1,q.y*.075,q.z*.1));card(c,q,.036+r()*.018,V(q.x*.5+Math.cos(a)*.4,.4+q.y*.6,q.z*.5+Math.sin(a)*.4).normalize(),.5+.35*(q.y*.5+.5)+.2*t);}}}
    else{limb(V(0,-.03,0),V(0,.96,0),.017,.003,7);for(let i=0;i<230;i++){const t=Math.pow((i+.5)/230,.85),y=.07+t*.89,R=.235*Math.pow(1-t,.82)+.012,a=i*2.39996,q=.45+.62*r(),o=V(Math.cos(a),0,Math.sin(a)),c=o.clone().multiplyScalar(R*q).setY(y-R*.18*q);card(c,V(o.x*.55,.75,o.z*.55),.03+R*.21,V(o.x,.5,o.z).normalize(),.4+.6*Math.pow(Math.min(1,q),2.2)+(r()-.5)*.12);}}}
  const mk=q=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(q.n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(q.u,2));g.setAttribute('color',new T3.Float32BufferAttribute(q.c,3));g.setIndex(q.i);return g;};return {bark:mk(B),leaf:mk(L)};}
const C3SHAPE=[.41,.31,.27,.25,.6,.22,.5,.3,.2,.3,.5]; // each kind's crown radius for 1 unit of height
// which trees grow where: [oak, tall broadleaf, pine, spruce]
const C3WOODS={'Cypress Slough':[.4,.42,.18,0],'Longleaf Ridge':[.16,.08,.74,.02],'Kettle Hollow':[.5,.24,.04,.22],'Crown Point':[.42,.22,.2,.16],'Gull Rock':[.12,.02,.62,.24]};
Object.assign(C3WOODS,{'Cormorant Cliffs':[.1,.05,.8,.05],'Azalea Hills':[.1,.04,.84,.02],'Palmetto Stadium':[.34,.2,.16,0,0,.3]});
/* How a major's course looks. sky: 0 summer blue with wooded hills, 1 a grey-blue Atlantic sky over low hills, 2 hazy with dunes. fesc: golden
   grass past the rough. dune: how high the dunes stand (metres). straw: pine needles under the trees. white: bright quartz sand. bush: colours of
   the bushes: azaleas, gorse in flower, bayberry. */
// how the ground climbs and falls on the courses laid out after real ones: [part of the way to the green, metres above (+) or below (-) the tee,
// tilt across the hole there: metres per 30 yards, + when the right side is higher]. Straight lines between, eased.
const C3EL={
 // the hills here are most of the course: 2 drops about 90 feet, 8 climbs over 60, 10 falls over 100, 18 climbs over 50
 pines:[[[.42,-6,.5],[.68,-2],[1,2]],[[.45,-9,-1],[.75,-20,-1.4],[1,-27]],[[.6,-1],[.86,-1.5],[1,2.5]],[[.6,-6],[1,-8]],[[.5,6,-1],[1,12]],[[.55,-13],[1,-7]],[[.6,-3],[.9,0],[1,3.5]],[[.5,14,.8],[1,20]],[[.35,-9,-.8],[.68,-17,-1.4],[1,-6]],[[.3,-14,1.6],[.6,-30,2],[1,-32]],[[.45,-7,.6],[.75,-16,.8],[1,-20]],[[.5,-3],[1,-1]],[[.45,-3,1.6],[.8,-5,2],[1,0]],[[.5,2,-1.4],[1,5]],[[.5,2],[.72,-1],[.92,-10],[1,-7]],[[.6,-6],[1,-4,1]],[[.4,3],[1,6]],[[.55,6],[.8,10],[1,17]]],
 // gentle to begin with, then up and over the big ridge from the 9th to the 16th
 dunes:[[[.45,-9],[1,-6]],[[.6,1],[1,6]],[[.6,2,.6],[1,3]],[[.6,-2],[1,1.5]],[[.5,1],[1,3.5]],[[.5,3,.8],[1,-3]],[[.6,-1],[1,2,-1]],[[.6,-1.5],[1,1]],[[.45,-4,1.4],[.8,-2,1.2],[1,11]],[[.5,2],[.62,0],[.84,-11],[1,0]],[[.6,-1],[1,7]],[[.45,-12,.8],[1,-9]],[[.6,1],[1,2]],[[.4,-10,1.2],[.8,-8],[1,-4]],[[.55,-12],[1,-13]],[[.5,3],[.85,5],[1,9]],[[.6,-2],[1,-1]],[[.55,1,1],[.85,-4],[1,3]]],
 // a made-up seaside links: down through the dunes and back up on to the ridges
 links:[[[.5,-5],[1,-2]],[[.4,-4],[.7,1],[1,4]],[[.5,-5],[1,1.5]],[[.5,3],[1,-2]],[[.55,-6],[1,1]],[[.5,-4,1.2],[1,3]],[[.5,-7],[1,-4]],[[.35,4],[.7,-3],[1,3]],[[.5,-5],[1,0]],[[.5,2],[.75,-4],[1,2.5]],[[.5,-4],[1,-1]],[[.5,-4],[1,3]],[[.4,3],[.7,-3],[1,3.5]],[[.5,-6,-1.2],[1,1]],[[.55,-3],[1,4]],[[.5,-8],[1,-2]],[[.4,-5],[.75,-1],[1,3]],[[.5,-3],[1,2]]],
 // par 3s off the cliff tops, mostly down
 cliffs:[-9,3,-14,-7,2,-12,-16,0,-8,-15,-6,5,-11,-7,-13,2,-10,-18].map(v=>v?[[.45,Math.min(-3,v*.75)],[1,v]]:[[.5,-3],[1,-3.5]])/* the 60-yard 8th: a short even fall, so the whole green shows from the tee */};
/* the cliff coast (cliff: how many metres the lowest ground stands above the sea) */
C3EL.coast=[[[.6,-4],[1,-5,.6]],[[.5,-2],[.84,-5],[1,-1]],[[.55,-6],[1,-9]],[[.5,2,-.8],[1,6]],[[.5,-4,-.8],[1,1]],[[.1,-4],[.3,-9,-.8],[.56,-9,-.8],[.75,9],[1,13]],[[.1,-5],[.35,-11],[1,-13]],[[.35,6,-.6],[.6,9],[1,-3]],[[.5,-10,-1.4],[1,-17,-.8]],[[.5,-5,-1.4],[1,-9,-.8]],[[.5,5],[1,11]],[[.5,-3],[1,-1]],[[.5,4,.6],[1,9]],[[.45,2,1],[.8,6],[1,10]],[[.4,-6],[1,-8]],[[.55,-6],[.85,-11],[1,-7]],[[.5,-3],[1,-2]],[[.5,-1],[1,-1]]];
C3EL.auld=[[[.5,-1.5],[1,-2]],[[.5,1],[1,1]],[[.5,1.5],[1,0]],[[.5,-1],[1,1]],[[.5,0],[.85,1.5],[1,2]],[[.4,2.5],[1,0]],[[.4,-1],[.7,-2],[1,3]],[[.6,-1],[1,0]],[[.6,0],[1,0]],[[.5,1],[1,0]],[[.55,-4],[1,1.5]],[[.5,-1],[1,1]],[[.5,0],[.7,3],[1,1]],[[.5,1],[.8,0],[1,2]],[[.5,1.5],[1,1]],[[.6,0],[1,0]],[[.5,-1],[1,1]],[[.4,-1.5],[1,1]]];
const C3LOOKS={auld:{el:1,hill:1.6,rise:.45,und:1.25,tum:2.1,pot:2.5,sky:1,fesc:1,dune:2.6,bush:['#ffd21f','#f2c62a','#7c9a3c'],bushN:.9,gorse:150,town:1,tone:{ho:'#e6e6de',ze:'#3f7fc0',cl:-.05,fog:'#d2d6d4',fd:.00062,sun:'#ffe4b8',si:2.15,hs:'#d6e2ee',hg:'#857a50',hi:.6,s1:'#93a0a4',s2:'#8f8f6c',gd:'#a2955c',hl:[.004,.012,-.004,.012],hk:[1,0,0,0],w1:'#4a4a38',w2:'#2f3f40'}},coast:{el:1,cliff:9,hill:2,rise:.7,und:.95,tilt:.03,wsand:1,bush:['#8ea24a','#b5524d','#a8764a','#6d8a3e'],bushN:.75,cyp:.72},slough:{hill:2.4,rise:.3,und:.55},kettle:{hill:5,rise:1.5,und:.7,kettle:2.4},crown:{hill:8,rise:1.2,und:.9},cliffs:{hill:3,rise:.4,und:.6,el:1},ridge:{hill:15,rise:1.9,und:1.3,pot:1.35},pines:{el:1,hill:3.5,rise:.9,und:1.3,tilt:.03,straw:1,white:1,bush:['#ff5f9e','#ff8ec0','#ffffff','#e23b6d','#c86be0'],bushN:.62},palms:{hill:.8,rise:.7,und:1,tilt:.015,mound:4.2},links:{el:1,hill:3,rise:.5,und:.85,tum:2,pot:2,sky:1,fesc:1,dune:7.5,bush:['#ffd21f','#ffdf4a','#7c9a3c'],bushN:1,gorse:240},dunes:{el:1,hill:3,rise:1,und:.85,tilt:.028,sky:2,fesc:1,dune:3.4,bush:['#6f8a4a','#5d7a44','#86924e'],bushN:1,gorse:90,far:46}};
/* How the everyday courses stand apart (scenery only: nothing here moves the land). ho,ze sky at the horizon and overhead; cl more cloud; s1,s2 far and near skyline, hl its heights
   [far base, far height, near base, near height], hk [on, peaks, mesas, snow]; fog,fd haze; sun,si sunlight; w1,w2 water at the bank and in the middle; mix: which trees [kind, share, height], tt their colours; dens how thick the woods; bush, bn the undergrowth */
C3LOOKS.slough.pal={ho:'#e6e2c8',ze:'#6d9db5',cl:.05,s1:'#a9b8a4',s2:'#6f8468',gd:'#4a5a38',hl:[.02,.02,.012,.035],hk:[1,0,0,0],fog:'#d3d6bd',fd:.0031,sun:'#ffeec4',si:1.7,hs:'#dfe6cf',hg:'#5a6a3a',hi:.74,w1:'#3a3a22',w2:'#1d2a1e',lily:1,
  f1:'#2f3520',f2:'#44542a',fb:.42,tr:[.8,.98,.72],tf:[.84,1.02,.8],ts:[.95,.93,.86],mix:[[7,.66,1.2],[0,.24,1.05],[1,.1,1]],tt:['#5c7440','#6a7f48','#4f6b3c','#86804a'],ttn:.9,dens:1,bush:['#4f7a34','#6b8f3e','#3f6a30'],bn:.9,reeds:1};
C3LOOKS.ridge.pal={ho:'#dde7ee',ze:'#2566c0',cl:-.03,s1:'#8aa3c4',s2:'#5f7f9a',gd:'#7a6a40',hl:[.035,.115,.02,.05],hk:[1,1,0,0],fog:'#d9cdb8',fd:.0012,sun:'#ffd596',si:2.35,hs:'#cfdcf0',hg:'#8a6a40',hi:.52,
  f1:'#8e4f2c',f2:'#b3703c',fb:.5,tr:[1.1,1.02,.78],tf:[1.03,1.04,.82],ts:[1.02,.78,.56],mix:[[2,.97,1.55],[3,.03,1]],tt:['#7f9a4a','#6f8d48'],ttn:.5,dens:.8,bush:['#c9a24a','#b88a3c','#8f9a48'],bn:.95};
C3LOOKS.kettle.pal={ho:'#d3e4f2',ze:'#1f5fbe',cl:-.05,s1:'#8f9fb0',s2:'#a8663a',gd:'#8a5a32',hl:[.02,.05,.012,.05],hk:[1,.35,0,0],fog:'#cfd8dc',fd:.0009,sun:'#ffeccb',si:2.1,hs:'#cfe0f5',hg:'#8a6a48',hi:.58,w1:'#4a4a30',w2:'#1f4668',
  f1:'#6d3a1e',f2:'#a8642a',fb:.45,tr:[1.02,.98,.86],lv:.85,mix:[[0,.42,1],[1,.26,1.05],[9,.24,1.1],[3,.08,1]],tt:['#d8451f','#e8742a','#f0a02c','#f2c23c','#b52a22','#e05a24','#8a9a3c'],ttn:1,dens:1,bush:['#c8542a','#d99a34','#8a8a3a','#a83a2a'],bn:1};
C3LOOKS.crown.pal={ho:'#d6e6f0',ze:'#1c68c4',cl:-.1,s1:'#c98f78',s2:'#b9704e',gd:'#c99a6c',hl:[.004,.1,-.012,.05],hk:[1,0,1,0],fog:'#e6d6c4',fd:.0008,sun:'#fff0d2',si:2.3,hs:'#cfe2f5',hg:'#c08a5a',hi:.66,w1:'#6a7a5a',w2:'#1f7a8a',
  f1:'#b9764a',f2:'#dba878',fb:.86,peb:1,tr:[1.04,1.03,.8],tf:[.94,1.08,.8],ts:[1.12,1.06,.95],mix:[[8,.42,.62],[0,.58,.62]],tt:['#a8b04a','#8f9f4a','#b8b85a'],ttn:1,dens:.3,own:.42,bush:['#8f9a6a','#a8a870','#e0b83a','#7a8a5a'],bn:1};
C3LOOKS.cliffs.pal={ho:'#dfe5e8',ze:'#8fa8ba',cl:.03,s1:'#647a8e',s2:'#4a564c',gd:'#3a4038',hl:[.03,.12,.006,.03],hk:[1,1,0,1],fog:'#cdd6da',fd:.0015,sun:'#fff4e6',si:1.55,hs:'#e2ebf2',hg:'#4a5a40',hi:.86,w1:'#3a4a4a',w2:'#1a4a5c',
  f1:'#26282a',f2:'#5f7434',fb:.4,peb:.5,tr:[.86,1.08,.72],tf:[.86,1.1,.78],ts:[.085,.095,.125],mix:[[9,.5,.62],[3,.5,.8]],tt:['#8fae4a','#7f9f48'],ttn:.5,dens:.16,own:.35,bush:['#a07cf0','#b99af6','#8a68e0','#7f9a4a'],bn:1};
const C3LK=new WeakMap(),c3Look=h=>{let l=C3LK.get(h);if(!l){const c=COURSES.find(c=>c.holes.includes(h));l=c&&C3LOOKS[c.look]||{};C3LK.set(h,l);}return l;};
/* The shape of a green (metres up or down), at a point in the 3D world: a step between two levels that runs across it, never right at the hole, and swales.
   `und` in C3LOOKS says how much; the other courses' greens are nearly level. Scenery only, but putts are drawn bending down these slopes (puttBend). */
function grnH(h,x,z){const u=c3Look(h).und,sd=Math.floor(hRand(h,71)*900);if(!u)return (c3Noise(x/11,z/11,4096,sd+9)-.5)*.34;
  const a=hRand(h,81)*6.283,ca=Math.cos(a),sa=Math.sin(a),gx=h.green[0]*C3K,gz=-h.green[1]*C3K,pp=(h.pin[0]*C3K-gx)*ca+(-h.pin[1]*C3K-gz)*sa,t0=pp+(pp>0?-1:1)*(6+hRand(h,82)*2.2);
  const lk=c3Look(h),q=lk.tilt?pointAt(h,h.len-1).d:null,ti=q?lk.tilt*Math.max(-15,Math.min(15,(x-gx)*q[0]-(z-gz)*q[1])):0; // higher at the back
  // holes are cut where a ball can come to rest: the green eases off to a gentle slope for a few paces round the flag, and the steps and swales are elsewhere
  const f=(x,z)=>.72*(c3Smooth(-5,5,(x-gx)*ca+(z-gz)*sa-t0)-.5)+(c3Noise(x/15,z/15,4096,sd+9)-.5)*.9,px=h.pin[0]*C3K,pz=-h.pin[1]*C3K,b=f(px,pz);
  return ti+u*(b+(f(x,z)-b)*(.28+.72*c3Smooth(1.5,8.5,Math.hypot(x-px,z-pz))));}
// the climb and fall of a hole (metres), a fifth more than life, because pictures flatten hills), smooth everywhere, as a function of a point in the 3D world; level with the water where there is some
function c3Land(h){const c=COURSES.find(c=>c.holes.includes(h)),E=c&&c3Look(h).el&&C3EL[c.look]&&C3EL[c.look][c.holes.indexOf(h)];if(!E)return null;const K=[[0,0,0],...E],n=Math.max(8,Math.round(h.len/22)),S=[];
  for(let i=0;i<=n;i++){const f=i/n,q=pointAt(h,f*h.len);let k=0;while(k<K.length-2&&f>K[k+1][0])k++;const a=K[k],b=K[k+1],t=Math.max(0,Math.min(1,(f-a[0])/(b[0]-a[0]))),u=t*.5+t*t*(3-2*t)*.5;S.push([q.p[0]*C3K,-q.p[1]*C3K,(a[1]+(b[1]-a[1])*u)*1.2,((a[2]||0)*(1-u)+(b[2]||0)*u)/27,q.d[1],q.d[0]]);}
  const f=(x,z)=>{let w=0,v=0,l=0,cr=0;for(const s of S){const dx=x-s[0],dz=z-s[1],d=dx*dx+dz*dz+90,q=1/(d*d);w+=q;v+=q*s[2];l+=q*(dx*s[4]+dz*s[5]);cr+=q*s[3];}return v/w+cr/w*Math.max(-45,Math.min(45,l/w));};
  const wt=h.water.find(w=>!w.sea)||null;let z0=0;if(wt)z0=f(wt.x*C3K,-wt.y*C3K);else if(h.water.length)z0=Math.min(...K.map(k=>k[1]))*1.2-(c3Look(h).cliff||2.5);return (x,z)=>f(x,z)-z0;}
// how far to one side a putt starts so that it curls back to where the game says it finished (yards, for shotCtl)
function puttBend(sh,h){const d=dist(sh.from,sh.to);if(!h||d<.7)return 0;const ux=(sh.to[0]-sh.from[0])/d,uy=(sh.to[1]-sh.from[1])/d,nx=-uy,ny=ux;let g=0;for(const f of [.3,.55,.8]){const x=(sh.from[0]+ux*d*f)*C3K,z=-(sh.from[1]+uy*d*f)*C3K;g+=(grnH(h,x+nx*.6,z-ny*.6)-grnH(h,x-nx*.6,z+ny*.6))/1.2;}return Math.max(-.11*d,Math.min(.11*d,g/3*d*1.35));}
// the ball's cover: dimples and the player's line round it, so you can see it roll
function c3BallTex(T3){const c=c3Canvas(256,128),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='rgba(70,80,90,.16)';for(let j=1;j<12;j++){const n=Math.max(4,Math.round(26*Math.sin(j/12*Math.PI)));for(let i=0;i<n;i++){x.beginPath();x.ellipse((i+(j%2)*.5)/n*256,j/12*128,3.1/Math.max(.35,Math.sin(j/12*Math.PI)),3.1,0,0,6.3);x.fill();}}
  x.fillStyle='#1d2f6f';x.fillRect(0,60,256,8);x.fillStyle='#c8202c';x.fillRect(40,36,34,9);x.fillRect(168,84,34,9);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=4;return t;}
function c3Init(){if(C3)return C3;loadThree();const g=g3Init();if(!g||g.fail)return null;const T3=g.T3;
  let rd;try{rd=new T3.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});}catch(e){C3={fail:true};return C3;}
  if(!rd.capabilities.isWebGL2){C3={fail:true};return C3;}
  rd.setPixelRatio(1);rd.shadowMap.enabled=true;rd.shadowMap.type=T3.PCFSoftShadowMap;rd.outputEncoding=T3.sRGBEncoding;rd.toneMapping=T3.ACESFilmicToneMapping;rd.toneMappingExposure=.82;
  const scene=new T3.Scene();scene.fog=new T3.FogExp2(c3Lin('#b9cfdc'),.00115);const cam=new T3.PerspectiveCamera(42,1,.25,4000),tex=c3Textures(T3,rd);c3Pal();
  const sky=c3SkyMesh(T3,tex);sky.scale.setScalar(3000);sky.renderOrder=-1;scene.add(sky);
  // light from the sky itself on the golfer, his clubs and the ball
  const es=new T3.Scene();es.add(c3SkyMesh(T3,tex));const pm=new T3.PMREMGenerator(rd);scene.environment=pm.fromScene(es,.02,.1,10).texture;pm.dispose();
  const lights=()=>{const s=new T3.DirectionalLight(c3Lin('#fff3df'),1.95);s.position.set(...C3SUN);return [new T3.HemisphereLight(c3Lin('#cfe2f5'),c3Lin('#6d7a48'),.62),s];};
  const [hemi,sun]=lights();sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:1,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=2;scene.add(hemi,sun,sun.target);
  const std=(c,o)=>new T3.MeshStandardMaterial(Object.assign({color:c3Lin(c),roughness:1,envMapIntensity:.6},o||{}));
  const ball=new T3.Mesh(new T3.SphereGeometry(1,28,20),std('#ffffff',{roughness:.32,map:c3BallTex(T3),transparent:true}));ball.castShadow=true;ball.renderOrder=3;/* drawn after its own shadow, so the shadow never lies over it */scene.add(ball);
  // a soft dark patch where something meets the ground
  const bc=c3Canvas(64,64),bx=bc.getContext('2d'),bg=bx.createRadialGradient(32,32,2,32,32,31);bg.addColorStop(0,'rgba(0,0,0,.8)');bg.addColorStop(.5,'rgba(0,0,0,.34)');bg.addColorStop(1,'rgba(0,0,0,0)');bx.fillStyle=bg;bx.fillRect(0,0,64,64);const bt=new T3.CanvasTexture(bc);
  const blob=op=>{const m=new T3.Mesh(new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({map:bt,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));m.renderOrder=2;scene.add(m);return m;};
  // the trees: real geometry up close, a picture of the same tree further off
  const ghost=sh=>{sh.vertexShader='attribute float aGh;varying float vGh;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGh=aGh;');
    sh.fragmentShader='varying float vGh;\n'+sh.fragmentShader.replace('#include <map_fragment>','if(vGh>.01&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vGh)discard;\n#include <map_fragment>');};
  const leafM=n=>{const m=new T3.MeshLambertMaterial({map:n?tex.needle:tex.leaf,vertexColors:true,side:T3.DoubleSide,alphaTest:.42,alphaToCoverage:true});m.onBeforeCompile=sh=>{ghost(sh);sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \)/g,'( true )');};return m;};
  const lm=[leafM(0),leafM(1)],bark=c=>{const m=new T3.MeshLambertMaterial({color:c3Lin(c),vertexColors:true});m.onBeforeCompile=ghost;return m;},bm=[bark('#5b5146'),bark('#6b645a'),bark('#6a5244'),bark('#4d4037'),bark('#4d4037'),bark('#8a7a64'),bark('#8b8175'),bark('#7d7468'),bark('#6f8f52'),bark('#e9e5da'),bark('#6a4326')],kinds=[];
  const bs=new T3.Scene();lights().forEach(l=>bs.add(l));const bcam=new T3.OrthographicCamera(-.6,.6,1.08,-.02,.1,10);bcam.position.set(0,0,4);bcam.updateProjectionMatrix();
  const tm=rd.toneMapping,cc=new T3.Color();rd.toneMapping=T3.NoToneMapping;rd.setClearColor(c3Lin('#33491d'),0);
  for(let k=0;k<11;k++){const geo=c3TreeGeo(T3,k),leaf=lm[k===2||k===3||(k>4&&k!==9)?1:0],a=new T3.Mesh(geo.bark,bm[k]),b=new T3.Mesh(geo.leaf,leaf);bs.add(a,b);
    const rt=new T3.WebGLRenderTarget(384,384,{generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter,encoding:T3.sRGBEncoding});rt.texture.anisotropy=4;rd.setRenderTarget(rt);rd.clear();rd.render(bs,bcam);bs.remove(a,b);
    const im=new T3.MeshBasicMaterial({map:rt.texture,alphaTest:.38,alphaToCoverage:true,side:T3.DoubleSide}),pg=new T3.PlaneGeometry(1.2,1.1);im.onBeforeCompile=ghost;pg.translate(0,.53,0);
    const inst=(ge,ma,n)=>{const m=new T3.InstancedMesh(ge,ma,n);ge.setAttribute('aGh',m.gh=new T3.InstancedBufferAttribute(new Float32Array(n),1).setUsage(T3.DynamicDrawUsage));m.frustumCulled=false;if(ma!==bm[k])m.setColorAt(0,cc.set('#fff'));m.count=0;m.instanceMatrix.setUsage(T3.DynamicDrawUsage);scene.add(m);return m;};
    kinds.push({far:inst(pg,im,1500),bark:inst(geo.bark,bm[k],90),leaf:inst(geo.leaf,leaf,90)});}
  rd.setRenderTarget(null);rd.toneMapping=tm;
  // grass you can see: clumps of blades round the golfer
  const gp=[],gn=[],gc=[],gi=[],q=c3Rng(3);for(let b=0;b<7;b++){const a=q()*6.283,ox=(q()-.5)*.9,oz=(q()-.5)*.9,le=.5+q()*.5,w=.055+q()*.03,lx=(q()-.5)*.9,lz=(q()-.5)*.9,cx=Math.cos(a)*w,cz=Math.sin(a)*w,o=gp.length/3;
    gp.push(ox-cx,-.05,oz-cz,ox+cx,-.05,oz+cz,ox+lx*.35+cx*.7,le*.6,oz+lz*.35+cz*.7,ox+lx*.35-cx*.7,le*.6,oz+lz*.35-cz*.7,ox+lx,le,oz+lz);for(let i=0;i<5;i++)gn.push(0,1,0);gc.push(.42,.42,.42,.42,.42,.42,.92,.92,.92,.92,.92,.92,1.3,1.3,1.3);gi.push(o,o+1,o+2,o,o+2,o+3,o+3,o+2,o+4);}
  const gg=new T3.BufferGeometry();gg.setAttribute('position',new T3.Float32BufferAttribute(gp,3));gg.setAttribute('normal',new T3.Float32BufferAttribute(gn,3));gg.setAttribute('color',new T3.Float32BufferAttribute(gc,3));gg.setIndex(gi);
  const gm=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}),uT={value:0};gm.onBeforeCompile=sh=>{sh.uniforms.uT=uT;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float wv=sin(uT*2.1+instanceMatrix[3].x*.9+instanceMatrix[3].z*.7)*.5+sin(uT*3.7+instanceMatrix[3].x*2.3)*.25;transformed.x+=wv*.22*max(position.y,0.);}');sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \)/g,'( true )');};
  const tufts=new T3.InstancedMesh(gg,gm,9000);tufts.setColorAt(0,cc);tufts.count=0;tufts.receiveShadow=true;tufts.frustumCulled=false;scene.add(tufts);
  const tracerMat=new T3.MeshBasicMaterial({color:'#ffffff',toneMapped:false,fog:false});
  C3={T3,rd,scene,cam,sun,hemi,sky,tex,std,ball,ballSh:blob(.75),feet:blob(.6),tracerMat,kinds,tufts,uT,holes:new Map(),cur:null,tracer:null,cv:rd.domElement,q:0,ft:[],o:new T3.Object3D(),col:new T3.Color()};return C3;}
// the outline points of the game's shapes (the same maths the map uses), in yards
function c3Blob(h,cx,cy,r,k,amp,el,rot){const ph=[0,1,2,3].map(i=>hRand(h,k*7+i)*6.28),out=[];for(let i=0;i<48;i++){const a=i/48*6.283,w=1+amp*(.55*Math.sin(2*a+ph[0])+.3*Math.sin(3*a+ph[1])+.15*Math.sin(5*a+ph[2])),
  lx=Math.cos(a)*r*w*Math.sqrt(el||1),ly=Math.sin(a)*r*w/Math.sqrt(el||1),ca=Math.cos(rot||0),sa=Math.sin(rot||0);out.push([cx+lx*ca-ly*sa,cy+lx*sa+ly*ca]);}return out;}
function c3Fairway(h){const L=[],Rr=[];for(let d=h.fs0;d<=h.fs1+.01;d+=4){const q=pointAt(h,Math.min(d,h.fs1)).p,q2=pointAt(h,Math.min(d+2,h.cum[h.cum.length-1])).p,dx=q2[0]-q[0],dy=q2[1]-q[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  const ends=Math.min(1,(d-h.fs0)/18,(h.fs1-d)/18),w=h.fw*(1+.16*Math.sin(d/31+hRand(h,3)*6)+.08*Math.sin(d/13+hRand(h,4)*6))*(.55+.45*ends);L.push([q[0]+nx*w,q[1]+ny*w]);Rr.push([q[0]-nx*w,q[1]-ny*w]);}
  return L.concat(Rr.reverse());}
// write a shape's distance map (metres, positive inside) into channel ch, keeping the larger value where shapes meet
function c3Dist(g,arr,ch,ptsY,rng){const P=ptsY.map(p=>[p[0]*C3K,-p[1]*C3K]);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
  const i0=Math.max(0,Math.floor(x0-rng-g.x)),i1=Math.min(g.w-1,Math.ceil(x1+rng-g.x)),j0=Math.max(0,Math.floor(z0-rng-g.z)),j1=Math.min(g.h-1,Math.ceil(z1+rng-g.z)),n=P.length;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=g.x+i,z=g.z+j;let best=1e9,ins=false;for(let a=0,b=n-1;a<n;b=a++){const A=P[a],B=P[b],ex=B[0]-A[0],ez=B[1]-A[1],wx=x-A[0],wz=z-A[1];let t=(wx*ex+wz*ez)/(ex*ex+ez*ez||1);t=t<0?0:t>1?1:t;const dx=wx-ex*t,dz=wz-ez*t,d=dx*dx+dz*dz;if(d<best)best=d;
      if((A[1]>z)!==(B[1]>z)&&x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])ins=!ins;}
    const d=(ins?1:-1)*Math.min(rng,Math.sqrt(best)),k=(j*g.w+i)*4+ch;if(d>arr[k])arr[k]=d;}}
// the height of the ground (metres) at a point in the 3D world
function c3H(ud,x,z){const g=ud.grid,H=ud.H,fx=Math.max(0,Math.min(g.w-1.001,x-g.x)),fz=Math.max(0,Math.min(g.h-1.001,z-g.z)),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=j*g.w+i,y=u+v<=1?H[k]+(H[k+1]-H[k])*u+(H[k+g.w]-H[k])*v:H[k+g.w+1]+(H[k+g.w]-H[k+g.w+1])*(1-u)+(H[k+1]-H[k+g.w+1])*(1-v); // on the very triangle the ground is drawn with, so nothing sinks or floats
  // past the edge of the hole the land settles to its general level instead of carrying the edge on for ever (the sea stays the sea)
  const o=Math.max(g.x-x,x-g.x-g.w+1,g.z-z,z-g.z-g.h+1);return o<=0||ud.far==null||y<C3WL+.4||(ud.clf&&ud.A[k*4+3]>-3)?y:y+(ud.far+c3Noise(x/150,z/150,4096,7)*5-y)*c3Smooth(0,130,o);}
function c3Lie(ud,x,z){const g=ud.grid,i=Math.round(x-g.x),j=Math.round(z-g.z);if(i<0||j<0||i>=g.w||j>=g.h)return null;const k=(j*g.w+i)*4;return {fw:ud.A[k],gr:ud.A[k+1],sand:ud.A[k+2],wat:ud.A[k+3],cor:ud.B[k]};}
const c3Tee=(x,z)=>Math.min(5.5-Math.abs(x),5.2-Math.abs(z+.9)); // the tee box, metres
const CUPX=.066; // the hole, metres: a touch bigger than life so it can be seen from the camera
// the ground colours of a course (see `pal` in C3LOOKS): f1,f2 the floor past the rough, fb how flat it is lit, peb stony; tr,tf,ts multiply rough, fairway and sand; lv fallen leaves
function c3Gnd(P){const T3=C3.T3,q={f1:'#57502f',f2:'#46562a',fl:0,fb:.55,peb:0,tr:[1,1,1],tf:[1,1,1],ts:[1,1,1],lv:0,l:['#b5432a','#d98a2b','#e3b53a'],...(P||{})},L=c=>{const x=c3Lin(c);return {value:new T3.Vector3(x.r,x.g,x.b)};},V=a=>({value:new T3.Vector3(...a)});
  return {uF1:L(q.f1),uF2:L(q.f2),uFl:{value:q.fl||(P&&P.f1?1:0)},uFb:{value:q.fb},uPeb:{value:q.peb},uTr:V(q.tr),uTf:V(q.tf),uTs:V(q.ts),uLv:{value:q.lv},uL1:L(q.l[0]),uL2:L(q.l[1]),uL3:L(q.l[2])};}
function c3Ground(h,G){const LK=c3Look(h),T3=C3.T3,tex=C3.tex,ud=G.userData,b=h.box,mg=LK.cliff&&h.water.some(w=>w.sea)?56:26,g={x:Math.floor(b[0]*C3K-mg),z:Math.floor(-b[3]*C3K-mg)};g.w=Math.ceil((b[2]-b[0])*C3K+2*mg)+1;g.h=Math.ceil((b[3]-b[1])*C3K+2*mg)+1;const n=g.w*g.h,A=new Float32Array(n*4).fill(-14),B=new Float32Array(n*4),H=new Float32Array(n);
  for(let k=0;k<n;k++)A[k*4+3]=-30;
  const gRot=hRand(h,5)*3.1,gEl=1+hRand(h,6)*.18;c3Dist(g,A,0,c3Fairway(h),14);c3Dist(g,A,1,c3Blob(h,h.green[0],h.green[1],h.gr,7,.09,gEl,gRot),14);
  h.sand.forEach((bk,i)=>c3Dist(g,A,2,c3Blob(h,bk.x,bk.y,bk.r*.98,50+i,.16,1.3+hRand(h,40+i)*.5,hRand(h,30+i)*6.28),14));
  const CL=LK.cliff&&h.water.some(w=>w.sea);ud.clf=!!CL;h.water.forEach((w,i)=>c3Dist(g,A,3,c3Blob(h,w.x,w.y,Math.sqrt(w.rx*w.ry),20+i,wAmp(w),w.rx/w.ry,-w.rot),CL?64:30));
  if(CL)for(let k=0;k<n;k++)if(A[k*4+3]<-30)A[k*4+3]=-30;
  // relief: long swells in the land, a raised tee and green, bowls for the bunkers, banks down to the water
  const sd=Math.floor(hRand(h,71)*900),gx=h.green[0]*C3K,gz=-h.green[1]*C3K,land=c3Land(h),hill=(x,z)=>(c3Noise(x/92,z/92,4096,sd+41)*.72+c3Noise(x/41,z/41,4096,sd+47)*.28)*LK.hill+(land?land(x,z):0),hillG=LK.hill?hill(gx,gz):0,hillT=LK.hill?hill(0,0)+1.2:0;
  // a green by the water sits level at the height of its lowest side, instead of tipping down with the bank
  let gw=-99;if(!h.isl)for(let k=0;k<n;k++)if(A[k*4+1]>-1)gw=Math.max(gw,A[k*4+3]);const wf=w=>1-c3Smooth(-34,-3,w),gwf=wf(gw);
  // the tee is a level pad at the height of its middle, or he'd be standing on the side of the bank
  const tk=(Math.round(-g.z)*g.w+Math.round(-g.x))*4+3,twf=wf(A[tk]==null?-99:A[tk]);
  for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const k=j*g.w+i,x=g.x+i,z=g.z+j,yd=[x/C3K,-z/C3K],pr=project(h,yd),dG=Math.hypot(x-gx,z-gz)/C3K,cor=(h.tree-Math.min(pr.d,dG))*C3K;B[k*4]=Math.max(-30,cor);
    if(h.isl)A[k*4+3]=Math.min(A[k*4+3],(dG-h.isl)*C3K);
    const fw=A[k*4],gr=A[k*4+1],s=A[k*4+2],w=A[k*4+3],tee=c3Tee(x,z);
    let y=c3Noise(x/62,z/62,4096,sd)*2.6+c3Noise(x/25,z/25,4096,sd+3)*.8*(1-.75*c3Smooth(-4,5,fw))+Math.pow(c3Smooth(4,-22,cor),1.3)*2.2;
    // dunes: steep-sided humps past the rough, and a tumbling fairway between them
    if(LK.dune){const q=c3Noise(x/31,z/31,4096,sd+21),q2=c3Noise(x/13,z/13,4096,sd+27);y+=c3Smooth(3,-16,cor)*(Math.pow(c3Smooth(.3,.8,q),1.4)*LK.dune+(q2-.4)*LK.dune*.22)+c3Smooth(-2,6,fw)*(c3Noise(x/15,z/15,4096,sd+33)-.5)*(LK.tum||Math.min(1.1,LK.dune*.16));}
    // grass banks for the crowd along both sides; and kettles, hollows left in the land
    if(LK.mound)y+=LK.mound*c3Smooth(7,-3,cor)*(1-c3Smooth(-9,-26,cor)*.8)*c3Smooth(-3,-11,fw)*(.45+1.1*c3Noise(x/36,z/36,4096,sd+51))*(1-c3Smooth(-18,-4,w));
    if(h.dip)for(const [dx,dy,dr,dd] of h.dip)y-=dd*Math.exp(-(((x/C3K-dx)**2+(-z/C3K-dy)**2)/(dr*dr)));
    if(LK.kettle)y-=LK.kettle*c3Smooth(.6,.84,c3Noise(x/27,z/27,4096,sd+55))*c3Smooth(-6,-16,gr);
    if(h.len<70)y*=.3; /* no mound to hide the green on a tiny hole */
    y*=1-c3Smooth(-26,-2,w)*(CL?.55:1);const tg=c3Smooth(-13,0,gr);y=y*(1-tg*.9)+tg*(.85+grnH(h,x,z))*(1-(CL?0:.8)*c3Smooth(-5,0,w));
    const tt=c3Smooth(-5,-.2,tee);y=y*(1-tt)+.55*tt;
    if(s>-5){const pot=LK.pot||1,lip=.2*Math.exp(-Math.pow((s+1.3)/1.5,2));y+=lip*pot-(.2*c3Smooth(-1,1,s)+.6*c3Smooth(-.3,3.6/pot,s))*pot;}
    // big hills: the green stands up on a shelf of its own, the tee on a level step, and the land comes down to meet any water
    if(LK.hill){const gg=c3Smooth(-15,-1.5,gr),tt2=c3Smooth(LK.cliff?-8:-16,-1,tee);let v=hill(x,z)*(1-gg)+(hillG+LK.rise)*gg;const f=wf(w);y+=CL?v*(1-tt2)+hillT*tt2:v*(f*(1-gg)+Math.min(f,gwf)*gg)*(1-tt2)+hillT*(Math.min(f,twf)+(twf-Math.min(f,twf))*c3Smooth(-5,-.5,tee))*tt2;}
    if(CL){// the edge of the land: turf rolls over, a rock face drops to a strip of sand (or straight into the surf), then the sea bed with rocks standing out of it
      if(w>-1.5){const e=c3Noise(x/34,z/34,4096,sd+61),big=c3Noise(x/14,z/14,4096,sd+69),bw=Math.max(0,c3Smooth(.46,.68,e)*17),r1=c3Noise(x/6.5,z/6.5,4096,sd+63),r2=c3Noise(x/2.6,z/2.6,4096,sd+65),cw=2.4+Math.max(0,y)*.2+r1*2.4+big*5,sdS=w-cw-bw;
        const t=Math.max(0,Math.min(1,(w+((r1-.5)*3.4+(big-.5)*4+(r2-.5)*1.3)*c3Smooth(.3,2.4,w))/cw)),ft=c3Smooth(0,1,t)*.45+t*.55,foot=bw>1?1.15:-.4,led=(Math.sin(t*11+big*7)*.55+(r2-.5)*2.4+(r1-.5)*2.2)*c3Smooth(0,.22,t)*(1-c3Smooth(.86,1,t));
        let v=y*(1-ft)+foot*ft+led*Math.min(1,y*.12);if(w<0)v=y-.12*c3Smooth(-1.5,0,w);
        if(w>cw)v=bw>1&&sdS<0?foot+(C3WL-foot)*Math.pow((w-cw)/bw,.8)+(r2-.5)*.1:C3WL-Math.min(4,sdS*.16)-(bw>1?0:.1);
        if(sdS>-1&&sdS<46){const q=c3Noise(x/8.5,z/8.5,4096,sd+67),st=c3Smooth(.7,.86,q)*(bw>6?c3Smooth(9,17,sdS):1)*(1-c3Smooth(30,46,sdS))*c3Smooth(2,14,Math.min(i,j,g.w-1-i,g.h-1-j));v=Math.max(v,C3WL-1.4+st*(2.6+r2*2.8));}
        y=v;if(w>0)B[k*4]=-100-Math.max(-24,Math.min(70,sdS));}}
    else if(w>-3)y=y*(1-c3Smooth(-3,0,w))+C3WL*c3Smooth(-2.4,0,w)-1.5*c3Smooth(0,5,w);
    if(h.isl&&dG<h.isl+1)A[k*4]=Math.max(A[k*4],(h.isl+.6-dG)*C3K); // the bank round an island green is mown short (looks only: after the height is worked out)
    H[k]=y;}
  for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const k=j*g.w+i,l=H[j*g.w+Math.max(0,i-1)],r=H[j*g.w+Math.min(g.w-1,i+1)],u=H[Math.max(0,j-1)*g.w+i],d=H[Math.min(g.h-1,j+1)*g.w+i];B[k*4+1]=H[k];B[k*4+2]=(l-r)*.5;B[k*4+3]=(u-d)*.5;}
  {let q=0,m=0;for(let i=0;i<g.w;i+=6)for(const k of [i,(g.h-1)*g.w+i])if(H[k]>C3WL+.4){q+=H[k];m++;}for(let j=0;j<g.h;j+=6)for(const k of [j*g.w,j*g.w+g.w-1])if(H[k]>C3WL+.4){q+=H[k];m++;}ud.far=m?q/m-2.5:0;}
  Object.assign(ud,{grid:g,A,B,H});
  const half=a=>{const o=new Uint16Array(a.length),f=T3.DataUtils.toHalfFloat;for(let i=0;i<a.length;i++)o[i]=f(a[i]);const t=new T3.DataTexture(o,g.w,g.h,T3.RGBAFormat,T3.HalfFloatType);t.magFilter=t.minFilter=T3.LinearFilter;t.needsUpdate=true;return t;};
  ud.tA=half(A);ud.tB=half(B);
  // tree shadows, painted once onto a map of the hole (the sun doesn't move), with a little dapple
  const sc=2,cv=c3Canvas(g.w*sc>>0,g.h*sc>>0),x=cv.getContext('2d'),q=c3Rng(sd+5);x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);const sl=C3SUN[0]/C3SUN[1],sm=C3SUN[2]/C3SUN[1];
  for(const t of ud.trees){const px=(t[0]-g.x)*sc,pz=(t[1]-g.z)*sc,r=t[2]*sc,ht=t[3]*sc;if(px<-90||pz<-90||px>cv.width+90||pz>cv.height+90)continue;const c0=t[4]===2?.7:t[4]===3?.45:.6;
    x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=t[3]*.035*sc;x.beginPath();x.moveTo(px,pz);x.lineTo(px-sl*ht*c0,pz-sm*ht*c0);x.stroke();
    for(let i=0;i<14;i++){const a=q()*6.28,d=Math.sqrt(q())*.72,up=c0+(q()-.5)*(t[4]===3?.75:.5),nr=t[4]===3?Math.max(.15,1.15-up):1;x.fillStyle='rgba(0,0,0,.34)';x.beginPath();x.ellipse(px+Math.cos(a)*r*d*nr-sl*ht*up,pz+Math.sin(a)*r*d*nr-sm*ht*up,r*.46*nr,r*.4*nr,a,0,6.3);x.fill();}}
  const ts=new T3.CanvasTexture(cv);ts.flipY=false;ts.generateMipmaps=true;ts.minFilter=T3.LinearMipmapLinearFilter;ts.anisotropy=4;ud.tS=ts;
  // the mesh: a metre between points where the ground moves a lot, coarser elsewhere, then out to the horizon
  const lines=(o,len,hot)=>{const out=[];for(const d of [1800,900,450,240,130,70,36,16])out.push(o-d);let p=0;while(p<len-1){out.push(o+p);const near=hot.some(([a,b])=>o+p>=a-2&&o+p<=b);p+=near?1:Math.min(2,len-1-p);}out.push(o+len-1);for(const d of [16,36,70,130,240,450,900,1800])out.push(o+len-1+d);return out;};
  const hotX=[[gx-h.gr*1.4-9,gx+h.gr*1.4+9]],hotZ=[[gz-h.gr*1.4-9,gz+h.gr*1.4+9],[-7,6]];h.sand.forEach(s=>{hotX.push([s.x*C3K-9,s.x*C3K+9]);hotZ.push([-s.y*C3K-9,-s.y*C3K+9]);});
  const X=lines(g.x,g.w,hotX),Z=lines(g.z,g.h,hotZ),ps=new Float32Array(X.length*Z.length*3),ix=[];let c=0;
  for(const z of Z)for(const xx of X){ps[c++]=xx;ps[c++]=c3H(ud,xx,z);ps[c++]=z;}for(let j=0;j<Z.length-1;j++)for(let i=0;i<X.length-1;i++){const k=j*X.length+i,m=k+X.length;ix.push(k,m,k+1,k+1,m,m+1);}
  const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.BufferAttribute(ps,3));const nr=new Float32Array(ps.length);for(let i=1;i<nr.length;i+=3)nr[i]=1;geo.setAttribute('normal',new T3.BufferAttribute(nr,3));geo.setIndex(ix.length&&ps.length/3>65535?new T3.BufferAttribute(new Uint32Array(ix),1):new T3.BufferAttribute(new Uint16Array(ix),1));
  const mat=new T3.MeshPhongMaterial({shininess:14,specular:new T3.Color(0,0,0)}),end=h.pts[h.pts.length-1],ang=Math.atan2(end[0]-h.pts[0][0],end[1]-h.pts[0][1]);
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uA:{value:ud.tA},uB:{value:ud.tB},uS:{value:ts},uN:{value:tex.noise},uG:{value:tex.turf},uO:{value:new T3.Vector2(g.x-.5,g.z-.5)},uSz:{value:new T3.Vector2(g.w,g.h)},uDir:{value:new T3.Vector2(Math.cos(ang+.62),Math.sin(ang+.62))},uGD:{value:new T3.Vector2(Math.cos(gRot+.6),Math.sin(gRot+.6))},uLk:{value:new T3.Vector3(LK.fesc||(h.nt?.8:0),LK.straw||0,LK.white||LK.wsand||0)},uUn:{value:LK.und||0},uClf:{value:CL?1:0},uT:C3.uT,...c3Gnd(LK.pal),uCup:{value:new T3.Vector2(h.pin[0]*C3K,-h.pin[1]*C3K)}});
    sh.vertexShader='varying vec3 vW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
    sh.fragmentShader=`varying vec3 vW;uniform sampler2D uA,uB,uS,uN,uG;uniform vec2 uO,uSz,uDir,uGD;uniform vec3 uLk;uniform float uUn,uClf,uT,uFl,uFb,uLv,uPeb;uniform vec3 uF1,uF2,uTr,uTf,uTs,uL1,uL2,uL3;uniform vec2 uCup;float rock=0.;
float ed(float s,float w){return smoothstep(-w,w,s);}
float stripe(float v,float w){float f=abs(fract(v/w)-.5)*2.-.5,a=clamp(fwidth(v/w)*2.,.05,1.);return mix(smoothstep(-a,a,f),.5,smoothstep(.5,1.,a));}
`+sh.fragmentShader.replace('#include <map_fragment>',`
  vec2 P=vW.xz,suv=(P-uO)/uSz;if(distance(P,uCup)<${CUPX.toFixed(3)})discard; /* the hole is a real hole */ vec4 A=texture2D(uA,suv),B=texture2D(uB,suv);vec4 n1=texture2D(uN,P*.0113),n2=texture2D(uN,P*.071),n3=texture2D(uN,P*.43);
  vec4 g1=texture2D(uG,P*.52),g2=texture2D(uG,P.yx*.171+.37),g3=texture2D(uG,mat2(.8,.6,-.6,.8)*P*1.31);
  float px=max(length(dFdx(P)),length(dFdy(P)))*.5,aw=max(px,.05),wob=(n2.r-.5)*1.1+(n3.g-.5)*.8;
  float inB=step(0.,suv.x)*step(suv.x,1.)*step(0.,suv.y)*step(suv.y,1.);
  float tee=min(5.5-abs(P.x),5.2-abs(P.y+.9));
  float kC=ed(B.x+wob*5.,2.2+px)*inB,kF=ed(max(A.x,tee)+wob*.22,aw+.1),kI=ed(max(max(A.x,tee),A.y+2.7)+2.2+wob*.5,aw+.35),kR=ed(A.y+2.75,aw+.05),kG=ed(A.y,aw),kS=ed(A.z+wob*.16,aw),wet=A.w;
  // the woods floor: leaf litter, pine straw, tufts of grass
  vec3 col=mix(${c3GL('#57502f')},${c3GL('#46562a')},smoothstep(.35,.7,n2.g*.6+n1.r*.5))*(.55+.8*g2.g);
  col=mix(col,mix(${c3GL('#8a5a38')},${c3GL('#a4734a')},n2.g)*(.55+.8*g2.g),uLk.y*.85);
  // this course's own floor past the rough: swamp duff, red clay, leaves, desert sand or lava
  {vec3 fl=mix(uF1,uF2,smoothstep(.3,.7,n2.g*.6+n1.r*.42))*(uFb+(1.32-uFb)*mix(g2.g,g1.g,.4));fl*=mix(1.,.72+.28*n3.r+.3*texture2D(uN,mat2(.6,.8,-.8,.6)*P*.033).g,uPeb);fl=mix(fl,uF1*.42,uPeb*smoothstep(.70,.74,texture2D(uN,mat2(.8,.6,-.6,.8)*P*.27).b)*smoothstep(.3,.06,px));col=mix(col,fl,uFl);}
  // fescue: long, dry and golden, greener in the hollows
  {float lf=mix(mix(g2.g,g1.g,.5),.5,smoothstep(.12,.7,px));vec3 fe=mix(${c3GL('#93803f')},${c3GL('#bda55c')},n2.g*.55+n1.r*.45)*(.36+1.2*lf);fe=mix(fe,${c3GL('#6a7a38')}*(.4+1.15*lf),smoothstep(.36,.68,n1.g*.6+n2.b*.4)*.75);fe*=mix(.8,1.12,smoothstep(.3,.7,texture2D(uN,P*vec2(.05,.012)).r));col=mix(col,fe,uLk.x);}
  // rough: long and uneven; the first cut round the fairway is tidier
  float lng=mix(g2.g,g1.g,.6);vec3 ro=mix(${c3GL('#465c2e')},${c3GL('#647a40')},n1.g*.55+n2.b*.45)*(.44+1.12*lng);ro=mix(ro,${c3GL('#8a8650')}*(.6+.7*lng),smoothstep(.62,.86,n2.r)*.3);ro=mix(ro,ro*vec3(1.16,1.04,.8),uLk.x);
  col=mix(col,ro,kC);vec3 fc=mix(${c3GL('#56733a')},${c3GL('#6a8646')},n2.g)*(.62+.72*g1.g);col=mix(col,fc,kI*kC);
  // fairway: mown on the cross, each pass laid a different way
  float s1=stripe(dot(P,uDir),11.),s2=stripe(dot(P,vec2(-uDir.y,uDir.x)),11.);vec3 fa=mix(${c3GL('#50753a')},${c3GL('#739650')},s1*.5+s2*.5);fa*=mix(.9,1.1,n1.r)*mix(.94,1.07,n2.b)*(.56+.95*mix(g1.r,g3.r,.6));fa=mix(fa,${c3GL('#8c9758')},smoothstep(.66,.95,n2.r)*.22);fa=mix(fa,mix(fa,${c3GL('#9a9a5c')}*(.7+.6*g3.r),smoothstep(.35,.8,n2.r)*.55),uLk.x);
  col=mix(col,fa,kF);
  col*=mix(vec3(1.),mix(uTr,uTf,kF),kC);vec3 fr=${c3GL('#668a47')}*(.74+.52*g3.r)*uTf;col=mix(col,fr,kR);
  if(uLv>.01){// fallen leaves, thick under the trees and scattered on the grass
    vec4 l1=mix(texture2D(uN,P*.71),texture2D(uN,mat2(.8,.6,-.6,.8)*P*.83+.4),step(.5,n2.a)),l2=texture2D(uN,mat2(.6,.8,-.8,.6)*P*.93+.37);float wd=1.-kC,mk=smoothstep(.36,.62,n2.b*.55+n1.g*.45),fr2=smoothstep(.05,.24,px);
    float lm=smoothstep(.66-.17*wd,.70-.17*wd,l1.b*.55+l1.a*.45+(mk-.6)*.10);lm=mix(lm,mix(.05,.62,wd)*mk*1.2,fr2)*(1.-kF*.9)*(1.-kR);
    vec3 lc=mix(mix(uL1,uL2,smoothstep(.44,.52,l2.a)),uL3,smoothstep(.54,.6,l2.b));lc=mix(lc,(uL1+uL2*1.4+uL3*.7)*.33,fr2);col=mix(col,lc*(.5+.8*g1.g),lm*uLv);}
  // green: bent grass cut to an eighth of an inch. Mown both ways by a narrow mower, so light and dark come from which way the grass lies and change as you
  // look with it or against it; fine and even, with faint patches of another grass and a dry tinge on the high ground
  {vec2 gd=uGD,gx=vec2(-uGD.y,uGD.x),vd=normalize(cameraPosition.xz-P+.0001);float m1=stripe(dot(P,gd)+(n2.g-.5)*.12,1.12),m2=stripe(dot(P,gx)+(n2.b-.5)*.12,1.12),far=smoothstep(.02,.16,px);
    float lay=(m1-.5)*(.55+.45*abs(dot(vd,gx)))+(m2-.5)*.45*(.55+.45*abs(dot(vd,gd)));
    vec3 g4=texture2D(uG,mat2(.6,.8,-.8,.6)*P*4.3).rgb,g5=texture2D(uG,P*7.9).rgb;float fine=mix(g4.r*.55+g5.r*.45,.5,smoothstep(.006,.05,px));
    vec3 gn=mix(${c3GL('#5f8a45')},${c3GL('#79a257')},.5+lay*.62);
    gn=mix(gn,${c3GL('#8aa55a')},smoothstep(.55,.82,n2.r*.6+n3.b*.4)*.3);gn=mix(gn,${c3GL('#567f45')},smoothstep(.56,.8,n1.b*.5+n2.a*.5)*.28);
    gn*=(.8+.4*fine)*mix(.955,1.045,n3.g)*mix(.94,1.06,n1.g);col=mix(col,gn,kG);
    // the last strides round the hole are trodden a little paler, and the cut edge of the hole is dark earth
    float dc=distance(P,uCup);col=mix(col,col*vec3(1.07,1.05,.98),(1.-smoothstep(.3,1.1,dc))*.7*kG);col*=mix(.55,1.,smoothstep(${CUPX.toFixed(3)},${(1).toFixed(1)}*${CUPX.toFixed(3)}+.012+px*.6,dc));}
  col*=1.-.16*smoothstep(.5,0.,abs(A.y))*kR;
  // sand: raked, a shade darker and damper down in the bowl, with a turf lip above it
  float lipD=smoothstep(-.75,-.05,A.z)*(1.-kS);col*=1.-.42*lipD;
  float rk=sin(A.z*15.+n2.r*5.)*.5+.5;rk=mix(rk,.5,smoothstep(.06,.3,px));vec3 sa=mix(${c3GL('#e6d9b8')},${c3GL('#d3c096')},smoothstep(.2,3.5,A.z)*.6+n2.g*.35)*(.93+.1*rk)*(.95+.1*n3.r);sa=mix(sa,vec3(dot(sa,vec3(.33)))*vec3(1.2,1.19,1.16),uLk.z*.8);sa*=uTs;sa*=mix(.66,1.,smoothstep(0.,.5,A.z));col=mix(col,sa,kS);
  // the bank: grass thinning to dark wet earth at the waterline
  float bk=smoothstep(-1.1,-.05,wet+(n3.r-.5)*.8)*(1.-uClf);col=mix(col,${c3GL('#5a5636')}*(.6+.6*g1.g),bk);col*=mix(1.,.35,smoothstep(0.,2.5,wet)*(1.-uClf));
  if(uClf>.5&&wet>-7.){// the cliff: ice plant along the brow, layered rock down the face, sand and wet sand at the foot
    float st=length(B.zw),wy=vW.y,ip=smoothstep(-6.,-1.2,wet+(n2.r-.5)*7.)*(1.-kF)*(1.-kR)*(1.-kS);
    vec3 ic=mix(${c3GL('#6f8038')},${c3GL('#a5564a')},smoothstep(.46,.66,n2.b*.6+n3.g*.4));ic=mix(ic,${c3GL('#c9a24c')},smoothstep(.66,.8,n3.b)*.5);col=mix(col,ic*(.45+.95*mix(g1.g,g2.g,.5)),ip*.85);
    rock=smoothstep(.62,1.15,st+(n3.r-.5)*.5)*smoothstep(-1.,.6,wet);rock=max(rock,smoothstep(1.5,2.3,wy)*smoothstep(1.,2.4,wet)); /* sand only lies at the foot */
    float al=dot(P,vec2(.71,.7)),ac=dot(P,vec2(.7,-.71)),wp=wy+(n2.r-.5)*3.2+(n3.g-.5)*.9+al*.05;
    vec4 q1=texture2D(uN,vec2(al*.013+n2.g*.05,wp*.05)),q2=texture2D(uN,vec2((al+ac)*.052,wp*.12+.3)),q3=texture2D(uN,vec2(al*.23+wy*.09,ac*.23-wy*.19)),q4=texture2D(uN,vec2(al*.11,ac*.11)+wy*.012);
    vec3 rc=mix(${c3GL('#86755c')},${c3GL('#bfa67d')},smoothstep(.34,.68,q1.r*.55+q2.g*.45));rc=mix(rc,${c3GL('#9b8f80')},smoothstep(.45,.7,q4.b)*.6);rc=mix(rc,${c3GL('#5b5045')},smoothstep(.055,.0,abs(q2.b-.5))*.55+smoothstep(.05,0.,abs(q4.r-.5))*.5);
    rc*=(.36+1.05*q3.r)*mix(.68,1.08,q4.g);
    rc=mix(rc,${c3GL('#75783f')}*(.5+q3.g),smoothstep(.5,.72,q4.b*.6+n3.a*.4)*smoothstep(2.,7.,wy)*smoothstep(2.6,1.2,st)*.75);rc*=mix(.34,1.,smoothstep(-.4,1.9,wy+(q3.r-.5)*1.6));
    float sdS=-B.x-100.,onB=step(.5,wet)*step(-60.,sdS);vec3 be=mix(${c3GL('#dcc99c')},${c3GL('#efe2c0')},n2.g)*(.9+.16*n3.r);
    // the last wave running up the sand and draining back
    float run=1.2+3.4*(.5+.5*sin(uT*.62+n1.r*9.+dot(P,vec2(.02,.03)))),d=-sdS+(n2.b-.5)*2.2,damp=smoothstep(6.2,3.6,d);be=mix(be,be*vec3(.56,.55,.55),damp);
    float film=smoothstep(run,run-.5,d);be=mix(be,${c3GL('#8fb3b4')},film*.45);be=mix(be,vec3(.93,.96,.97),(smoothstep(.55,.0,abs(d-run+.25))*.9+film*smoothstep(.5,.72,n3.b*.6+n2.a*.4)*.6));
    col=mix(col,be,onB*(1.-rock)*smoothstep(.8,2.4,wet));col=mix(col,rc,rock);}
  float shd=mix(1.,texture2D(uS,suv+(n3.rg-.5)*.9/uSz).r,inB);shd=mix(shd,mix(.35,1.,smoothstep(.3,.62,n2.b)),(1.-kC)*.55*(1.-uLk.x)*(1.-uClf*smoothstep(-6.,-1.,wet))*(1.-uPeb*.8));col*=mix(.72,1.,shd);
  float soft=(1.-kF)*(1.-kR)*(1.-kS);diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_maps>',`{float sl=inB*(1.+uUn*(.55+1.5*smoothstep(-7.,0.,A.y))); /* slopes lit a little stronger than life, so they can be read */ vec3 wn=vec3(B.z*sl,1.,B.w*sl);wn.xz+=(n3.rg-.5)*(.1+.5*soft)+(vec2(g1.g,g2.r)-.45)*.5*soft;wn.xz+=(vec2(n3.b,n3.a)-.5)*.34*kS;if(rock>.01){vec4 k3=texture2D(uN,vec2(P.x*.19+vW.y*.11,P.y*.19-vW.y*.17));wn+=vec3(k3.r-.5,(k3.b-.5)*1.2,k3.g-.5)*rock*2.1;}normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=shd;');};
  const mesh=new T3.Mesh(geo,mat);mesh.receiveShadow=true;mesh.frustumCulled=false;G.add(mesh);
  // water: a still surface with ripples, mirroring sky and the trees behind it
  if(CL)c3Sea(h,G,g,gx,gz);else if(h.water.length){const wm=new T3.ShaderMaterial({transparent:true,uniforms:Object.assign(T3.UniformsUtils.clone(T3.UniformsLib.fog),{uA:{value:null},uN:{value:null},uT:{value:0},uSea:{value:h.wild?1:0},uO:{value:new T3.Vector2(g.x-.5,g.z-.5)},uSz:{value:new T3.Vector2(g.w,g.h)}}),fog:true,
      vertexShader:'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader:c3SunGL()+'uniform sampler2D uA,uN;uniform float uT,uSea,uLily;uniform vec3 uW1,uW2;uniform vec2 uO,uSz;varying vec3 vW;\n#include <common>\n#include <fog_pars_fragment>\n'+C3SKY()+`
void main(){vec2 P=vW.xz;float w=texture2D(uA,(P-uO)/uSz).a;vec3 V=normalize(cameraPosition-vW);float ds=length(cameraPosition-vW);
  vec2 r=(texture2D(uN,P*.052+vec2(uT*.011,uT*.007)).rg-.5)+(texture2D(uN,P*.21-vec2(uT*.021,-uT*.013)).ba-.5)*.7+(texture2D(uN,P*.83+uT*.04).rg-.5)*.4*exp(-ds*.03);
  float rk=.085/(1.+ds*.012);vec3 n=normalize(vec3(r.x*rk,1.,r.y*rk));float f=.06+.94*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y);
  float a=atan(R.x,-R.z),tl=.015+.05*texture2D(uN,vec2(a*1.1,.21)).r+.03*texture2D(uN,vec2(a*7.,.7)).b;vec3 rf=mix(mix(${c3GL('#54683c')},${c3GL('#34482a')},texture2D(uN,vec2(a*5.,.4)).r),skyC(R),smoothstep(-.045,.045,R.y-tl*(1.-uSea)));rf=mix(rf,rf*${c3GL('#c3d2da')}*1.35,uSea);
  vec3 body=mix(uW1,uW2,smoothstep(0.,5.,w));vec3 c=mix(body,rf,clamp(f*1.1+.1,0.,1.));
  c+=vec3(1.,.93,.8)*pow(max(dot(R,SUN),0.),420.)*5.;
  c=mix(c,vec3(.86,.9,.92),uSea*smoothstep(.62,.8,texture2D(uN,vec2(w*.16+uT*.03,dot(P,vec2(.7,.7))*.012)).r+.25*exp(-max(w,0.)*.3))*exp(-max(w-1.,0.)*.09)*.8);
  if(uLily>.5){// lily pads in drifts along the bank, each with its notch
    vec2 ce=floor(P/.95),fp=fract(P/.95)-.5;float h0=fract(sin(dot(ce,vec2(12.99,78.23)))*43758.55),h9=fract(h0*57.3);vec2 o=(vec2(h0,h9)-.5)*.34,q=fp-o;float ra=.24+.15*h9,dd=length(q),an=atan(q.y,q.x)+h0*6.28,pad=smoothstep(ra,ra-.05,dd)*step(.22,abs(mod(an,6.283)-3.14)+step(dd,.03));
    pad*=smoothstep(.44,.6,texture2D(uN,P*.021).g+.10*smoothstep(7.,1.5,w))*smoothstep(.5,1.4,w)*smoothstep(13.,6.,w);
    c=mix(c,mix(${c3GL('#4d7034')},${c3GL('#86a04c')},h9)*(.75+.5*dd/ra),pad*.95);float fl=step(.9,h0)*pad*smoothstep(.12,.05,dd);c=mix(c,vec3(.95,.78,.86),fl);}
  gl_FragColor=vec4(c,mix(.0,1.,smoothstep(-.35,1.1,w)));
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  #include <fog_fragment>
}`});Object.assign(wm.uniforms,C3PAL);wm.uniforms.uA.value=ud.tA;wm.uniforms.uN.value=tex.noise;ud.wat=wm;
    if(h.water.some(w=>w.sea)){const m=new T3.Mesh(new T3.PlaneGeometry(5200,5200).rotateX(-Math.PI/2).translate(gx/2,C3WL+.02,gz/2),wm);m.renderOrder=1;m.frustumCulled=false;G.add(m);}
    h.water.forEach((w,i)=>{if(w.sea)return;const pts=c3Blob(h,w.x,w.y,Math.sqrt(w.rx*w.ry)+2,20+i,wAmp(w),w.rx/w.ry,-w.rot),ge=new T3.ShapeGeometry(new T3.Shape(pts.map(p=>new T3.Vector2(p[0]*C3K,p[1]*C3K))),1);ge.rotateX(-Math.PI/2);ge.translate(0,C3WL+.02,0);const m=new T3.Mesh(ge,wm);m.renderOrder=1;G.add(m);});}}
/* The open sea under the cliffs: colour by depth, long swells that rear up, break and run in to the shore as foam, kelp further out, and spray where a
   wave meets the rocks. B.x in the ground's second map holds how far out from the waterline a point is (as -100 - metres). Everything moves with uT. */
function c3Sea(h,G,g,gx,gz){const T3=C3.T3,ud=G.userData,wm=new T3.ShaderMaterial({transparent:true,fog:true,uniforms:Object.assign(T3.UniformsUtils.clone(T3.UniformsLib.fog),{uB:{value:null},uN:{value:null},uT:{value:0},uO:{value:new T3.Vector2(g.x-.5,g.z-.5)},uSz:{value:new T3.Vector2(g.w,g.h)}}),
    vertexShader:'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:c3SunGL()+'uniform sampler2D uB,uN;uniform float uT;uniform vec2 uO,uSz;varying vec3 vW;\n#include <common>\n#include <fog_pars_fragment>\n'+C3SKY()+`
float sdA(vec2 p){float b=texture2D(uB,(p-uO)/uSz).r;return b<-60.?-b-100.:-20.;}
void main(){vec2 P=vW.xz;float d=sdA(P),ds=length(cameraPosition-vW);if(d<-19.)discard;vec3 V=normalize(cameraPosition-vW);
  vec2 q=max(vec2(0.),max(uO+1.-P,P-uO-uSz+1.));float off=length(q);d+=off*.35; /* past the edge of the map it only gets deeper */
  vec4 a1=texture2D(uN,P*.0071),a2=texture2D(uN,P*.031+vec2(uT*.004,0.)),a3=texture2D(uN,P*.17+vec2(uT*.02,-uT*.013)),a4=texture2D(uN,P*.6-uT*.03);
  vec2 gr=vec2(sdA(P+vec2(2.5,0.))-sdA(P-vec2(2.5,0.)),sdA(P+vec2(0.,2.5))-sdA(P-vec2(0.,2.5)));gr=normalize(gr+vec2(.0001,.0002));
  // waves: f runs from 0 at the crest back to 1 at the next one behind it
  float ph=d/17.+uT*.135+(a1.r-.5)*3.4+(a2.g-.5)*.5,f=fract(ph),id=floor(ph),lv=.45+.55*fract(sin(id*12.9)*43.7);float near=smoothstep(40.,9.,d)*smoothstep(-1.,2.5,d),brk=smoothstep(.3,.5,texture2D(uN,vec2(dot(P,vec2(-gr.y,gr.x))*.009+id*.37,id*.21)).g+.32*near-.1)*lv;
  float hh=exp(-f*4.2)-exp(-(1.-f)*22.)*.9;
  vec2 r=(a1.ba-.5)*.5+(a2.rg-.5)*.9*exp(-ds*.0022)+(a3.ba-.5)*.8*exp(-ds*.007)+(a4.rg-.5)*.5*exp(-ds*.03);float rk=.17/(1.+ds*.004);
  vec3 n=normalize(vec3(r*rk+gr*hh*.42*smoothstep(75.,14.,d),1.).xzy);
  float F=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y);vec3 rf=skyC(R)*${c3GL('#cfdde4')};
  vec3 bo=mix(${c3GL('#6cc0b4')},${c3GL('#1f8794')},smoothstep(0.,13.,d+(a2.r-.5)*6.));bo=mix(bo,${c3GL('#0f4f70')},smoothstep(10.,44.,d+(a1.g-.5)*22.));bo=mix(bo,${c3GL('#0b3a5c')},smoothstep(60.,260.,d));
  bo=mix(bo,${c3GL('#3a4326')},smoothstep(.6,.7,a1.b*.55+a2.b*.45)*smoothstep(16.,26.,d)*smoothstep(90.,45.,d)*.6); // kelp
  bo+=${c3GL('#4fae9c')}*max(hh,0.)*near*.5; // light through the top of a wave
  vec3 c=mix(bo,rf,clamp(F*.92,0.,1.));c+=vec3(1.,.93,.8)*pow(max(dot(R,SUN),0.),260.)*2.6;
  // foam: the breaking crest, the lace it leaves behind, and the wash at the edge
  float lace=smoothstep(.40,.62,a3.r*.55+a4.b*.45+.02),web=smoothstep(.09,.0,abs(a3.g-.5))*.8+smoothstep(.07,.0,abs(a4.r-.5))*.5;
  float cr=smoothstep(.0,.025,f)*smoothstep(.34,.08,f)*brk*near*1.25,tr=smoothstep(.05,.14,f)*exp(-f*2.)*brk*near;
  float ed=smoothstep(3.4+1.6*sin(uT*.8+a1.b*12.),.2,d);float fo=clamp(cr*(.75+.6*lace)+tr*(web*.9+lace*.35)+ed*(.35+.75*lace),0.,1.);
  fo=max(fo,smoothstep(.735,.79,a2.a*.5+a3.b*.5)*smoothstep(30.,70.,d)*.55*exp(-ds*.0016)); // whitecaps
  c=mix(c,vec3(.9,.94,.95)*(.82+.25*a4.g),fo);
  gl_FragColor=vec4(c,max(fo,smoothstep(-.4,1.6,d)));
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  #include <fog_fragment>
}`});Object.assign(wm.uniforms,C3PAL);wm.uniforms.uB.value=ud.tB;wm.uniforms.uN.value=C3.tex.noise;wm.uniforms.uT=C3.uT;
  const m=new T3.Mesh(new T3.PlaneGeometry(5200,5200).rotateX(-Math.PI/2).translate(gx/2,C3WL+.02,gz/2),wm);m.renderOrder=1;m.frustumCulled=false;G.add(m);
  // spray: bursts thrown up where deep water meets rock
  const at=[];for(let j=3;j<g.h-3;j+=2)for(let i=3;i<g.w-3;i+=2){const k=j*g.w+i,q=-ud.B[k*4]-100;if(ud.B[k*4]>-60||q<.4||q>4||ud.A[k*4+3]-q>7)continue;const x=g.x+i,z=g.z+j;if(at.every(p=>Math.hypot(p[0]-x,p[1]-z)>15)&&at.length<34)at.push([x,z]);}
  if(!at.length)return;const ge=new T3.InstancedBufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));ge.setIndex([0,1,2,0,2,3]);const I=[];at.forEach((p,i)=>{for(let k=0;k<2;k++)I.push(p[0]+k*2.2-1,p[1]+k*1.5,hRand(h,41000+i),hRand(h,42000+i*2+k));});ge.setAttribute('aP',new T3.InstancedBufferAttribute(new Float32Array(I),4));ge.instanceCount=I.length/4;
  const sm=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:{uN:{value:C3.tex.noise},uT:C3.uT},vertexShader:`attribute vec4 aP;uniform float uT;varying vec2 vU;varying float vK,vS;
void main(){float per=6.+aP.z*5.,t=fract(uT/per+aP.z*7.+aP.w*.03)*per;vK=t/2.6;vS=aP.w*9.;vU=vec2(position.x,position.y);float up=vK<1.?(1.-pow(1.-min(1.,vK*1.7),2.5)):0.,wd=(2.2+2.6*aP.w)*(.55+.75*min(1.,vK)),ht=(3.4+4.2*aP.w)*up*(1.-.35*smoothstep(.55,1.,vK));
 vec3 c=vec3(aP.x,${(C3WL-.2).toFixed(2)},aP.y);vec4 mv=viewMatrix*vec4(c,1.);vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);gl_Position=projectionMatrix*viewMatrix*vec4(c+rt*position.x*wd+vec3(0.,position.y*ht,0.),1.);if(vK>=1.)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:`uniform sampler2D uN;varying vec2 vU;varying float vK,vS;void main(){vec2 p=vec2(vU.x*.5,vU.y);
 float n=texture2D(uN,p*vec2(.3,.22)+vec2(vS,-vK*.16+vS)).r,n2=texture2D(uN,p*vec2(1.5,1.1)+vec2(vS*1.7,-vK*.5)).b,n3=texture2D(uN,p*vec2(4.2,3.)+vec2(-vS,-vK*.8)).a;
 float sh=exp(-pow(abs(vU.x)*(1.5+.5*vU.y),2.)*1.6)*smoothstep(1.,.45,vU.y+(n-.5)*.5);float a=smoothstep(.36,.95,(n*.4+n2*.35+n3*.25)*.9+sh*.6-vK*.3)*sh*(1.-smoothstep(.35,1.,vK))*1.25*smoothstep(1.,.8,abs(vU.x));if(a<.01)discard;gl_FragColor=vec4(vec3(.90,.94,.96),min(.8,a));}`});
  const sp=new T3.Mesh(ge,sm);sp.frustumCulled=false;sp.renderOrder=2;G.add(sp);}
/* ---------- the grey old town round Auld Grey Links: the clubhouse, the street beside the 18th, the hotel and its sheds on the 17th, spires, the bridge, walls and roads ----------
   Every hole knows where it stands on the ground (AULD_T: tee in yards and compass bearing; the 18th green is near 0,0 and the course runs out up the map), so the same
   town is seen from every hole at its true distance. Scenery only; what's out of bounds or gets in the way of play is in the course's own plan (js/core.js). */
const C3TF=h=>COURSES.find(c=>c.holes.includes(h)).holes.indexOf(h)<9; // white flags going out, red coming home
const AULD_T=[[22,12,2],[75,415,-3],[85,885,-2],[95,1300,-5],[80,1800,1],[110,2385,4],[165,2810,8],[255,3195,-88],[60,3225,-112],[-250,3060,68],[95,3170,92],[265,3135,200],[60,2800,183],[30,2310,181],[0,1730,181],[-20,1255,179],[0,870,177],[-38,375,178]];
function c3TownMats(){const c3=C3;if(c3.townM)return c3.townM;const T3=c3.T3,q=c3Rng(1552),cv=(w,h,f)=>{const c=c3Canvas(w,h),x=c.getContext('2d');f(x,w,h);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t;},jit=(c,k)=>{const n=c.match(/\w\w/g).map(v=>parseInt(v,16)),d=(q()-.5)*k;return `rgb(${n.map(v=>Math.max(0,Math.min(255,Math.round(v+d)))).join()})`;};
  const stone=(x,w,h,c,rows,k)=>{const rh=h/rows;for(let j=0;j<rows;j++){let i=-(q()*40);while(i<w){const bw=rh*(1.4+q()*1.6);x.fillStyle=jit(c,k);x.fillRect(i,j*rh,bw,rh);x.fillStyle='rgba(40,34,26,.28)';x.fillRect(i,j*rh,bw,1.4);x.fillRect(i,j*rh,1.4,rh);i+=bw;}}};
  // one bay of a house: 3.2 m wide, one floor high, with a sash window
  const bay=(c,k,tr)=>cv(128,128,(x,w,h)=>{stone(x,w,h,c,9,k);x.fillStyle=tr;x.fillRect(38,20,52,82);x.fillStyle='#f1efe8';x.fillRect(43,26,42,70);const g=x.createLinearGradient(0,26,0,96);g.addColorStop(0,'#8ea6b4');g.addColorStop(.5,'#3c4a55');g.addColorStop(1,'#222b33');x.fillStyle=g;x.fillRect(46,29,36,64);x.fillStyle='#f1efe8';x.fillRect(46,60,36,3.4);x.fillRect(62.5,29,3,64);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(38,102,52,3);});
  const M=(t,o)=>new T3.MeshLambertMaterial(Object.assign({map:t||null},o||{})),std=c=>new T3.MeshLambertMaterial({color:c3Lin(c)});
  const slate=cv(128,128,(x,w,h)=>{for(let j=0;j<12;j++)for(let i=-1;i<9;i++){x.fillStyle=jit('565d66',34);x.fillRect(i*16+(j%2)*8,j*10.7,15.4,10.2);}});
  return c3.townM={grey:M(bay('a39a88',34,'#8a8272')),buff:M(bay('bfa98a',34,'#a08a6c')),red:M(bay('a4604a',30,'#c08a70')),white:M(bay('e2dccd',12,'#8f8a80')),slate:M(slate,{side:T3.DoubleSide}),
    wall:M(cv(256,128,(x,w,h)=>stone(x,w,h,'8d8575',8,54))),ash:M(cv(256,256,(x,w,h)=>stone(x,w,h,'a89d88',14,26))),
    // the hotel: long balconies, one floor to a tile
    hotel:M(cv(256,128,(x,w,h)=>{x.fillStyle='#d9cdb4';x.fillRect(0,0,w,h);for(let i=0;i<2;i++){x.fillStyle='#39434a';x.fillRect(i*128+14,18,100,74);x.fillStyle='#6d8592';x.fillRect(i*128+18,22,44,66);x.fillRect(i*128+66,22,44,66);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(i*128+18,22,44,20);}x.fillStyle='#efe6d2';x.fillRect(0,92,w,30);x.fillStyle='#b9ab8e';for(let i=0;i<w;i+=8)x.fillRect(i,96,2.5,22);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,0,w,9);})),
    shed:M(cv(256,128,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=jit('4f6d5a',18);x.fillRect(i*16,0,15,h);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*16+15,0,1.5,h);}})),
    dome:std('#7fa08c'),tin:new T3.MeshLambertMaterial({color:c3Lin('#59635f'),side:T3.DoubleSide}),dark:std('#33363a'),wht:std('#f2efe6'),road:M(cv(128,128,(x,w,h)=>{x.fillStyle='#8a8781';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=jit('8a8781',60);x.fillRect(q()*w,q()*h,1.6,1.6);}}),{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),
    sign:M(cv(1024,128,(x,w,h)=>{x.fillStyle='#2f4a3c';x.fillRect(0,0,w,h);x.fillStyle='#e9dfc4';x.font="700 92px Georgia,'Times New Roman',serif";x.textAlign='center';x.textBaseline='middle';x.fillText('AULD GREY HOTEL',w/2,h/2+5,w-60);}))};}
function c3Town(h,G,ud){const T3=C3.T3,Mt=c3TownMats(),C=COURSES.find(c=>c.holes.includes(h)),hi=C.holes.indexOf(h),[tx,ty,bd]=AULD_T[hi],b0=bd*Math.PI/180,B={},g=(x,z)=>c3H(ud,x,z);
  // a point in world yards, or on one of the holes (along, across), as x,z metres in this hole's own picture
  const loc=(X,Y)=>{const dx=X-tx,dy=Y-ty;return [(dx*Math.cos(b0)-dy*Math.sin(b0))*C3K,-(dx*Math.sin(b0)+dy*Math.cos(b0))*C3K];},wd=(k,x,y)=>{const [a,b,c]=AULD_T[k],t=c*Math.PI/180;return [a+x*Math.cos(t)+y*Math.sin(t),b-x*Math.sin(t)+y*Math.cos(t)];},onH=(k,s,o)=>{const H=C.holes[k],q=pointAt(H,Math.min(s,H.len)),e=Math.max(0,s-H.len);return loc(...wd(k,q.p[0]+q.d[0]*e+q.d[1]*o,q.p[1]+q.d[1]*e-q.d[0]*o));};
  const far=p=>Math.hypot(p[0],p[1])>2350;
  const quad=(m,P,uv)=>{const q=B[m]??={p:[],n:[],u:[],i:[]},o=q.p.length/3,a=new T3.Vector3(...P[1]).sub(new T3.Vector3(...P[0])),b=new T3.Vector3(...P[P.length-1]).sub(new T3.Vector3(...P[0])),n=a.cross(b).normalize();P.forEach((v,k)=>{q.p.push(...v);q.n.push(n.x,n.y,n.z);q.u.push(...uv[k]);});for(let k=1;k<P.length-1;k++)q.i.push(o,o+k,o+k+1);};
  // a frame: centre, and the way its front faces (radians in the picture); f(a,y,b) = a to the right along the front, b back into the building
  const frame=(c,th)=>{const ca=Math.cos(th),sa=Math.sin(th);return (a,y,b)=>[c[0]+a*ca+b*sa,y,c[1]+a*sa-b*ca];};
  const box=(m,f,a0,a1,y0,y1,b0,b1,top,T=3.2)=>{const U=(l,y)=>[l/T,(y-y0)/T],F=(p,q,l)=>quad(m,[[...p,0],[...q,0]].flatMap(()=>[]).concat([f(p[0],y0,p[1]),f(q[0],y0,q[1]),f(q[0],y1,q[1]),f(p[0],y1,p[1])]),[U(0,y0),U(l,y0),U(l,y1),U(0,y1)]);
    F([a0,b0],[a1,b0],a1-a0);F([a1,b0],[a1,b1],b1-b0);F([a1,b1],[a0,b1],a1-a0);F([a0,b1],[a0,b0],b1-b0);if(top)quad(top,[f(a0,y1,b0),f(a1,y1,b0),f(a1,y1,b1),f(a0,y1,b1)],[[0,0],[(a1-a0)/2,0],[(a1-a0)/2,(b1-b0)/2],[0,(b1-b0)/2]]);};
  // a pitched roof along the front, with gable ends of the wall's own stone, or a hipped one
  const roof=(m,wm,f,a0,a1,y,rh,b0,b1,hip,ov=.35)=>{const bm=(b0+b1)/2,k=hip?Math.min((a1-a0)/2-.2,(b1-b0)/2*.9):0,sl=Math.hypot(bm-b0,rh)/2,w=(a1-a0)/2;quad(m,[f(a0-ov,y-.1,b0-ov),f(a1+ov,y-.1,b0-ov),f(a1-k,y+rh,bm),f(a0+k,y+rh,bm)],[[0,0],[w,0],[w-k/2,sl],[k/2,sl]]);quad(m,[f(a1+ov,y-.1,b1+ov),f(a0-ov,y-.1,b1+ov),f(a0+k,y+rh,bm),f(a1-k,y+rh,bm)],[[0,0],[w,0],[w-k/2,sl],[k/2,sl]]);
    for(const [a,s] of [[a0,1],[a1,-1]]){const P=hip?[f(a-s*ov,y-.1,s>0?b1+ov:b0-ov),f(a-s*ov,y-.1,s>0?b0-ov:b1+ov),f(a+s*k,y+rh,bm)]:[f(a,y,s>0?b1:b0),f(a,y,s>0?b0:b1),f(a,y+rh,bm)];quad(hip?m:wm,P,[[0,0],[(b1-b0)/3.2,0],[(b1-b0)/6.4,rh/3.2]]);}};
  const cone=(m,c,y,rad,ht,n)=>{for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;quad(m,[[c[0]+Math.cos(b)*rad,y,c[1]+Math.sin(b)*rad],[c[0]+Math.cos(a)*rad,y,c[1]+Math.sin(a)*rad],[c[0],y+ht,c[1]]],[[0,0],[1,0],[.5,1]]);}};
  const drum=(m,c,y0,y1,rad,n,dom)=>{for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,P=(t,y,q)=>[c[0]+Math.cos(t)*rad*q,y,c[1]+Math.sin(t)*rad*q],w=rad*6.283/n/3.2;quad(m,[P(b,y0,1),P(a,y0,1),P(a,y1,1),P(b,y1,1)],[[0,0],[w,0],[w,(y1-y0)/3.2],[0,(y1-y0)/3.2]]);
      if(dom)for(let j=0;j<5;j++){const e=j/5*1.5708,f=(j+1)/5*1.5708;quad(dom,[P(b,y1+Math.sin(e)*rad*1.05,Math.cos(e)),P(a,y1+Math.sin(e)*rad*1.05,Math.cos(e)),P(a,y1+Math.sin(f)*rad*1.05,Math.cos(f)*.999+.001),P(b,y1+Math.sin(f)*rad*1.05,Math.cos(f)*.999+.001)],[[0,0],[1,0],[1,1],[0,1]]);}}};
  const face=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])-Math.PI/2; // so that a building at p looks at q
  const house=(X,Y,TX,TY,w,d,fl,m,o={})=>{const p=loc(X,Y);if(far(p))return;const f=frame(p,face(p,loc(TX,TY))),y=Math.min(g(p[0],p[1]),...[[-w/2,0],[w/2,0],[0,d]].map(([a,b])=>{const v=f(a,0,b);return g(v[0],v[2]);}))-.4,H=y+fl*3.2+.4;box(m,f,-w/2,w/2,y,H,0,d,0);roof('slate',m,f,-w/2,w/2,H,o.rh||d*.42,0,d,o.hip);
    for(const a of o.ch||[-w/2+.6,w/2-.6])box('ash',f,a-.55,a+.55,H+(o.rh||d*.42)*.45,H+(o.rh||d*.42)+1.3,d/2-.5,d/2+.5,'dark',9);if(o.dorm)for(let a=-w/2+2.6;a<w/2-2;a+=3.9){box('white',f,a-.8,a+.8,H+.2,H+2.1,.5,2.6,0,2);roof('slate','white',(x,yy,b)=>f(a-(b-1.5),yy,x+1.5),-1,1.2,H+2.1,.7,.6,2.4);}return {f,y,H,p};};
  // --- the clubhouse behind the 1st tee: a grey stone block with bays to the links, a balcony and a flag
  {const W=house(30,-17,30,60,33,17,3,'buff',{hip:1,rh:4.6,ch:[-13,-5,5,13]});if(W){const {f,y,H}=W;for(const a of [-11,11]){const n=6;for(let i=0;i<n;i++){const t0=Math.PI*i/n,t1=Math.PI*(i+1)/n,P=t=>[a+Math.cos(t)*3.6,-Math.sin(t)*2.9],p=P(t1),q=P(t0),l=2.1;quad('buff',[f(p[0],y,p[1]),f(q[0],y,q[1]),f(q[0],H+1.1,q[1]),f(p[0],H+1.1,p[1])],[[.18,0],[.82,0],[.82,(H+1.1-y)/3.2],[.18,(H+1.1-y)/3.2]]);quad('slate',[f(p[0],H+1.1,p[1]),f(q[0],H+1.1,q[1]),f(a,H+4,1.5)],[[0,0],[1,0],[.5,1]]);}}
      box('ash',f,-7.2,7.2,y+3.3,y+3.65,-2.6,0,'ash');for(let a=-7;a<=7;a+=1.75)box('ash',f,a-.16,a+.16,y+.2,y+3.3,-2.5,-2.2);for(let a=-7;a<=7;a+=.7)box('wht',f,a-.05,a+.05,y+3.65,y+4.6,-2.5,-2.4);box('wht',f,-7.2,7.2,y+4.6,y+4.72,-2.55,-2.35,'wht');box('wht',f,-.07,.07,H+4,H+12,8,8.14);box('red',f,.1,2.5,H+10.4,H+11.8,8.03,8.08,0,40);
      box('buff',f,16.5,27,y,y+6.8,3,15,0);roof('slate','buff',f,16.5,27,y+6.8,3.4,3,15,1);
      // the starter's hut and the steps down to the tee
      box('wht',f,-22,-18.6,y,y+3,-6,-3,0,40);roof('slate','wht',f,-22,-18.6,y+3,1.4,-6,-3,1);}}
  // --- the tall red hall on the corner behind the 18th green, with its copper dome
  {const W=house(-34,-24,-30,40,24,19,5,'red',{hip:1,rh:4,ch:[-9,9]});if(W){const {f,H,y}=W,c=f(11,0,.6);drum('red',[c[0],c[2]],y,H+1.6,3.2,12,'dome');cone('dome',[c[0],c[2]],H+4.7,.5,2.6,8);const e=f(-11,0,.6);drum('red',[e[0],e[2]],y,H+.6,2.6,10);cone('slate',[e[0],e[2]],H+.6,3,4.6,10);}}
  // --- the street along the 18th: shops, clubs and tall narrow houses, every one its own height
  {const r=c3Rng(18);let Y=-8;const ms=['grey','buff','grey','white','buff','grey','red'];while(Y<262){const w=8+r()*7.5,fl=2+Math.floor(r()*2.4);house(-86-r()*2.5,Y+w*.547,-30,Y+w*.547,w,10+r()*3,fl,ms[Math.floor(r()*ms.length)],{dorm:r()<.55,rh:3.6+r()*1.6});Y+=w/C3K+.05;if(r()<.12)Y+=5;}}
  // --- the rest of the town climbing away behind, thinning out, with its spires and the ruined cathedral
  {const r=c3Rng(77),ms=['grey','grey','buff','white','red'];for(let i=0;i<150;i++){const row=Math.floor(i/15),X=-330+((i%15)+r()*.7)*36+(row%2)*14,Y=-62-row*34-r()*12;if(X>205-row*3)continue;house(X,Y,X+(r()-.5)*30,Y+60,9+r()*9,9+r()*3,2+Math.floor(r()*2.3),ms[Math.floor(r()*5)],{rh:3.4+r()*2});}
    for(let i=0;i<34;i++)house(-104-r()*70,-20+i*8.4+r()*4,-60,-20+i*8.4,10+r()*5,10,2+Math.floor(r()*2),ms[Math.floor(r()*5)],{});
    const sp=(X,Y,w,ht,ch,m)=>{const p=loc(X,Y);if(far(p))return;const y=g(p[0],p[1])-1,f=frame(p,b0);box(m,f,-w/2,w/2,y,y+ht,-w/2,w/2,'dark',w*1.02);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])cone('ash',(v=>[v[0],v[2]])(f(a*w*.44,0,b*w*.44)),y+ht,w*.1,w*.5,4);cone(m==='ash'?'ash':'slate',p,y+ht,w*.52,ch,8);};
    sp(-70,-300,7.5,26,18,'ash');sp(-190,-250,6.5,20,15,'ash');sp(70,-250,6,17,11,'ash');sp(10,-370,8,22,0.1,'ash');
    // the cathedral's east gable: two turrets and what's left between them
    {const p=loc(185,-390);if(!far(p)){const f=frame(p,face(p,loc(100,0))),y=g(p[0],p[1])-1;for(const a of [-6.2,6.2]){box('ash',f,a-1.5,a+1.5,y,y+30,-1.5,1.5,0,9);const v=f(a,0,0);cone('ash',[v[0],v[2]],y+30,2.1,7,8);}box('ash',f,-5,5,y,y+9,-.8,.8,'ash',9);box('ash',f,-5,5,y+23,y+26,-.8,.8,'ash',9);box('ash',f,-26,-12,y,y+7,-.7,.7,'ash',9);}}}
  // --- the hotel and its sheds inside the corner of the 17th
  {const at=(s,o)=>onH(16,s,o),p=at(212,64),q=at(212,0);if(!far(p)){const f=frame(p,face(p,q)),y=g(p[0],p[1])-.6;box('hotel',f,-46,46,y,y+17,0,15,'dark',3.4);box('hotel',f,-46,-28,y,y+13.6,-9,0,'dark',3.4);box('hotel',f,20,34,y,y+13.6,-7,0,'dark',3.4);box('white',f,-10,10,y+17,y+20,4,12,'dark',40);
      const c=at(122,29),k=frame(c,face(c,at(40,29))),y1=g(c[0],c[1])-.5;for(const a of [-18.5,0,18.5]){box('shed',k,a-8.6,a+8.6,y1,y1+4.6,-22,22,0,8);roof('tin','shed',(x,yy,b)=>k(a-b,yy,x),-22,22,y1+4.6,3.4,-8.6,8.6,0,.3);}
      quad('sign',[k(-26.8,y1+1.6,-22.12),k(26.8,y1+1.6,-22.12),k(26.8,y1+4.5,-22.12),k(-26.8,y1+4.5,-22.12)],[[0,0],[1,0],[1,1],[0,1]]);}}
  // a strip of something laid along the ground, and a wall or fence standing on it
  const strip=(m,P,w)=>{for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=Math.max(1,Math.ceil(L/3)),nx=-(b[1]-a[1])/L*w/2,nz=(b[0]-a[0])/L*w/2,v=(t,s)=>{const x=a[0]+(b[0]-a[0])*t+nx*s,z=a[1]+(b[1]-a[1])*t+nz*s;return [x,g(x,z)+.05,z];};for(let k=0;k<n;k++){const t=k/n,u=(k+1)/n;for(const [s0,s1] of [[-1,0],[0,1]])quad(m,[v(t,s1),v(u,s1),v(u,s0),v(t,s0)],[[s1*w/6,t*L/3],[s1*w/6,u*L/3],[s0*w/6,u*L/3],[s0*w/6,t*L/3]]);}}};
  const wall=(P,ht,th,m)=>{for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/6));for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],y=g(...p),y2=g(...q),l=L/n,nx=-(q[1]-p[1])/l*th/2,nz=(q[0]-p[0])/l*th/2,S=[[p[0]+nx,p[1]+nz,y],[q[0]+nx,q[1]+nz,y2],[q[0]-nx,q[1]-nz,y2],[p[0]-nx,p[1]-nz,y]],e=(A,D)=>quad(m,[[A[0],A[2]-.4,A[1]],[D[0],D[2]-.4,D[1]],[D[0],D[2]+ht,D[1]],[A[0],A[2]+ht,A[1]]],[[0,0],[l/3,0],[l/3,ht/1.6],[0,ht/1.6]]);e(S[1],S[0]);e(S[3],S[2]);quad('ash',[[S[0][0],y+ht,S[0][1]],[S[1][0],y2+ht,S[1][1]],[S[2][0],y2+ht,S[2][1]],[S[3][0],y+ht,S[3][1]]],[[0,0],[1,0],[1,.1],[0,.1]]);}}};
  const fence=P=>{for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/2.6);for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,x2=a[0]+(b[0]-a[0])*(k+1)/n,z2=a[1]+(b[1]-a[1])*(k+1)/n,y=g(x,z),y2=g(x2,z2),f=frame([x,z],0);box('wht',f,-.06,.06,y-.2,y+1.02,-.06,.06,'wht');for(const u of [.5,.92]){quad('wht',[[x,y+u,z],[x2,y2+u,z2],[x2,y2+u+.09,z2],[x,y+u+.09,z]],[[0,0],[1,0],[1,1],[0,1]]);quad('wht',[[x2,y2+u,z2],[x,y+u,z],[x,y+u+.09,z],[x2,y2+u+.09,z2]],[[0,0],[1,0],[1,1],[0,1]]);}}}};
  const run=(k,o,s0,s1)=>{const P=[];for(let s=s0;s<=s1;s+=20)P.push(onH(k,s,o));return P;};
  if(hi===17||hi===0||hi===16){strip('road',run(17,50,-30,400),7.5);fence(run(17,42,0,372));/* the lane across both fairways */strip('road',[onH(17,196,43),onH(17,204,-44)],4);if(hi!==16)strip('road',[loc(24,190),loc(68,192)],4);}
  if(hi===0)fence(run(0,46,0,430));if(hi===16||hi===17){strip('road',[...run(16,20,360,540)],5.4);strip('road',run(16,21,540,600),5.4);wall(run(16,25.6,300,560),1.25,.5,'wall');}
  if(hi===13)wall(run(13,25.5,0,380),1.3,.5,'wall');if(hi===15)fence(run(15,27.5,0,430));if(hi===16)wall(run(16,29.5,155,275),1.2,.45,'wall');
  // --- the little stone bridge over the burn: one low arch, worn smooth, no wider than two golfers
  const bridge=(k,s,o)=>{const c=onH(k,s,o),e=onH(k,s+10,o),f=frame(c,Math.atan2(e[1]-c[1],e[0]-c[0])),y=Math.max(g(...(v=>[v[0],v[2]])(f(-5.6,0,0))),g(...(v=>[v[0],v[2]])(f(5.6,0,0)))),N=22,top=a=>y+.08+1.05*Math.pow(Math.cos(a/6.4*1.5708),1.5),bot=a=>Math.abs(a)<2.7?y-1.1+1.55*Math.sqrt(1-(a/2.7)**2):y-1.6;
    for(let i=0;i<N;i++){const a=-6.2+12.4*i/N,b=-6.2+12.4*(i+1)/N;for(const [z,sg] of [[-1.25,1],[1.25,-1]]){const P=[f(a,bot(a),z),f(b,bot(b),z),f(b,top(b)+.38,z),f(a,top(a)+.38,z)],U=[[a/3,bot(a)/1.6],[b/3,bot(b)/1.6],[b/3,top(b)/1.6],[a/3,top(a)/1.6]];quad('wall',sg>0?P:P.slice().reverse(),sg>0?U:U.slice().reverse());const I=[f(b,top(b),z+sg*.32),f(a,top(a),z+sg*.32),f(a,top(a)+.38,z+sg*.32),f(b,top(b)+.38,z+sg*.32)],V=[[0,0],[.2,0],[.2,.2],[0,.2]];quad('ash',sg>0?I:I.slice().reverse(),V);const R=[f(a,top(a)+.38,z),f(b,top(b)+.38,z),f(b,top(b)+.38,z+sg*.32),f(a,top(a)+.38,z+sg*.32)];quad('ash',sg>0?R:R.slice().reverse(),V);}
      quad('ash',[f(a,top(a),-1),f(b,top(b),-1),f(b,top(b),1),f(a,top(a),1)],[[a/3,0],[b/3,0],[b/3,.7],[a/3,.7]]);if(Math.abs(a)<2.7||Math.abs(b)<2.7)quad('wall',[f(b,bot(b),-1.25),f(a,bot(a),-1.25),f(a,bot(a),1.25),f(b,bot(b),1.25)],[[0,0],[.2,0],[.2,1],[0,1]]);}};
  if(hi===17)bridge(17,96,-9);if(hi===0)bridge(0,351,-37);
  // the burn runs between stone banks
  if(hi===17||hi===0)for(const w of h.water)for(const s of [-1,1]){const P=[];for(let i=-14;i<=14;i++){const la=i/14.4*w.rx,al=s*w.ry*Math.sqrt(1-(la/w.rx)**2);P.push([(w.x+w.d[0]*al+w.d[1]*la)*C3K,-(w.y+w.d[1]*al-w.d[0]*la)*C3K]);}
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],Q=[[a[0],C3WL-.5,a[1]],[b[0],C3WL-.5,b[1]],[b[0],C3WL+.5,b[1]],[a[0],C3WL+.5,a[1]]],U=[[0,0],[1.6,0],[1.6,.6],[0,.6]];quad('wall',Q,U);quad('wall',[Q[1],Q[0],Q[3],Q[2]],U);}}
  // the other flag on a shared green
  if(![0,8,16,17].includes(hi)){const d=dist(h.pin,h.green)||1,k=-h.gr*.66/d,q=[h.green[0]+(h.pin[0]-h.green[0])*k,h.green[1]+(h.pin[1]-h.green[1])*k],x=q[0]*C3K,z=-q[1]*C3K,y=g(x,z),f=frame([x,z],0);box('wht',f,-.014,.014,y,y+2.2,-.014,.014);const m=new T3.Mesh(new T3.PlaneGeometry(.52,.34),new T3.MeshLambertMaterial({color:c3Lin(hi<9?'#c23a2a':'#f4f1e6'),side:T3.DoubleSide}));m.position.set(x+.27,y+2.02,z);m.rotation.y=.3;G.add(m);}
  for(const k in B){const q=B[k],ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute(q.p,3));ge.setAttribute('normal',new T3.Float32BufferAttribute(q.n,3));ge.setAttribute('uv',new T3.Float32BufferAttribute(q.u,2));ge.setIndex(q.i);const m=new T3.Mesh(ge,Mt[k].clone());m.frustumCulled=false;G.add(m);}}
function c3Hole(h){if(C3.holes.has(h))return C3.holes.get(h);const T3=C3.T3,G=new T3.Group(),ud=G.userData,std=C3.std,crs=COURSES.find(c=>c.holes.includes(h)),mix=C3WOODS[crs&&crs.name]||[.4,.2,.2,.2],LK=c3Look(h),wet=(p,m)=>h.water.some(w=>inEll({...w,rx:w.rx+m,ry:w.ry+m},p));
  // trees: the hole's own (where the game says they stand), plus woods further out
  const PL=LK.pal,list=h.trees.filter((t,i)=>!PL||!PL.own||hRand(h,7100+i)<PL.own).map(t=>[t[0],t[1],t[2]]),b=h.box;for(let i=0;i<(h.wild?0:h.nt?260:Math.round(1700*(LK.pal?LK.pal.dens:1)));i++){const wide=i>700*(PL?PL.dens:1)||h.nt?330:80,p=[b[0]-wide+hRand(h,200+i)*(b[2]-b[0]+2*wide),b[1]-40+hRand(h,2900+i)*(b[3]-b[1]+40+wide)],pr=project(h,p);
    if(pr.d>h.tree+(h.nt?46:i>700?34:9)&&dist(p,h.green)>h.tree+9&&!h.water.some(w=>inEll({...w,rx:w.rx+4,ry:w.ry+4},p)))list.push([p[0],p[1],3.2+hRand(h,5600+i)*3.4]);}
  // dunes: a few wind-bent clumps of trees well away from play
  if(LK.far)for(let i=0;i<LK.far*6;i++){const g=Math.floor(i/6),a=[b[0]-190+hRand(h,300+g)*(b[2]-b[0]+380),b[1]-60+hRand(h,400+g)*(b[3]-b[1]+320)],p=[a[0]+(hRand(h,500+i)-.5)*34,a[1]+(hRand(h,900+i)-.5)*24];if(Math.min(project(h,p).d,dist(p,h.green))>h.tree+58)list.push([p[0],p[1],2.1+hRand(h,5600+i)*1.6]);}
  // a course's own trees and their colours
  const tc=c=>{const q=c3Lin(c);return new T3.Color(q.r/.13*.85+.08,q.g/.13*.85+.08,q.b/.04*.6+.08);},TT=PL?PL.tt.map(tc):[],BT=PL?PL.bush.map(tc):[];
  ud.trees=list.map((t,i)=>{if(PL){let q=hRand(h,8000+i),m=0;while(m<PL.mix.length-1&&q>PL.mix[m][1])q-=PL.mix[m++][1];const [k,,hs]=PL.mix[m],r0=t[2]*C3K*1.1,ht=r0*(2.5+hRand(h,9900+i)*.9)*hs*(k===2?1.2:k===1||k===9?1.12:k===8?.72+hRand(h,8300+i)*.6:1),o=[t[0]*C3K,-t[1]*C3K,Math.min(r0*1.05,ht*C3SHAPE[k]*1.15),ht,k,hRand(h,12000+i),hRand(h,14000+i)];
      if(k!==8&&hRand(h,8600+i)<PL.ttn)o[11]=TT[Math.floor(hRand(h,8700+i)*TT.length)];return o;}
    let q=hRand(h,8000+i),k=0;while(k<3&&q>mix[k])q-=mix[k++];if(k===3&&mix.length>4)k=5;if(LK.cyp&&hRand(h,8800+i)<LK.cyp)k=6;const r0=t[2]*C3K*1.1,ht=r0*(2.5+hRand(h,9900+i)*.9)*(k===6?.86:k===5?1.5:k===2?1.35:k===1?1.12:1),r=Math.min(r0*1.05,ht*C3SHAPE[k]*1.15);return [t[0]*C3K,-t[1]*C3K,r,ht,k,hRand(h,12000+i),hRand(h,14000+i)];});
  // undergrowth along and inside the tree line
  const tint=(LK.bush||[]).map(c=>{const q=c3Lin(c);return LK.white?new T3.Color(q.r/.13+.3,q.g/.13+.5,q.b/.035+.5):new T3.Color(q.r*2.6+.25,q.g*1.7+.12,q.b*2.9+.1);}),bush=(x,y,ht,i)=>{const t=[x*C3K,-y*C3K,ht*(.55+hRand(h,23000+i)*.3),ht,4,hRand(h,24000+i),hRand(h,25000+i)];if(PL){if(hRand(h,26000+i)<PL.bn)t[11]=BT[Math.floor(hRand(h,27000+Math.floor(i/4))*BT.length)];}else if(tint.length&&hRand(h,26000+i)<LK.bushN)t[11]=tint[Math.floor(hRand(h,27000+Math.floor(i/3))*tint.length)];ud.trees.push(t);};
  // gorse and scrub in clumps on the dunes
  if(LK.gorse)for(let i=0;i<LK.gorse*3;i++){const g=Math.floor(i/3),a=[b[0]-50+hRand(h,20000+g)*(b[2]-b[0]+100),b[1]-20+hRand(h,21000+g)*(b[3]-b[1]+90)],p=[a[0]+(hRand(h,31000+i)-.5)*7,a[1]+(hRand(h,32000+i)-.5)*7],m=Math.min(project(h,p).d,dist(p,h.green))-h.tree;if(m<4||wet(p,7)||h.ob&&obAt(h,p))continue;bush(p[0],p[1],.8+hRand(h,22000+i)*1.1,i);}
  // azaleas: banks of them at the foot of the pines
  if(LK.white)for(let i=0;i<440;i++){const g=Math.floor(i/11),ln=h.len,back=g%4===0,sd=hRand(h,34000+g)<.5?-1:1;let a;
    if(back){const u=pointAt(h,ln).d,t=(hRand(h,33000+g)-.5)*2.6,R=h.tree+5+hRand(h,35000+g)*5;a=[h.green[0]+(u[0]*Math.cos(t)+u[1]*Math.sin(t))*R,h.green[1]+(u[1]*Math.cos(t)-u[0]*Math.sin(t))*R];}
    else{const q=pointAt(h,40+hRand(h,33000+g)*(ln-60)),o=sd*(h.tree+4+hRand(h,35000+g)*6);a=[q.p[0]+q.d[1]*o,q.p[1]-q.d[0]*o];}
    const p=[a[0]+(hRand(h,31000+i)-.5)*13,a[1]+(hRand(h,32000+i)-.5)*8],m=Math.min(project(h,p).d,dist(p,h.green))-h.tree;if(m<1.5||wet(p,4))continue;bush(p[0],p[1],1.3+hRand(h,22000+i)*1.2,i);const T=ud.trees[ud.trees.length-1];T[11]=tint[(g+(hRand(h,36000+i)<.2?1:0))%tint.length];}
  for(let i=0;i<(h.wild?0:h.nt?420:900);i++){const p=[b[0]-60+hRand(h,20000+i)*(b[2]-b[0]+120),b[1]-30+hRand(h,21000+i)*(b[3]-b[1]+110)],pr=project(h,p),m=Math.min(pr.d,dist(p,h.green))-h.tree;if(m<5||m>60||h.water.some(w=>inEll({...w,rx:w.rx+5,ry:w.ry+5},p)))continue;const ht=1.1+hRand(h,22000+i)*2.1;if(LK.cliff||PL){bush(p[0],p[1],ht*(PL&&PL.own?.5:LK.cliff?.62:.9),i);continue;}ud.trees.push([p[0]*C3K,-p[1]*C3K,ht*(.55+hRand(h,23000+i)*.3),ht,4,hRand(h,24000+i),hRand(h,25000+i)]);}
  // reeds round the ponds, and cypresses standing in the shallows, clear of the line of play
  if(PL&&PL.reeds)h.water.forEach((w,wi)=>{const N=Math.min(150,Math.round((w.rx+w.ry)*2.2));for(let i=0;i<N;i++){const a=hRand(h,45000+wi*400+i)*6.283,rd=1+(hRand(h,46000+wi*400+i)-.25)*3.4/Math.min(w.rx,w.ry),la=Math.cos(a)*w.rx*rd,al=Math.sin(a)*w.ry*rd,p=[w.x+w.d[0]*al+w.d[1]*la,w.y+w.d[1]*al-w.d[0]*la],pr=project(h,p),dg=dist(p,h.green);
    if(dg<h.gr+8||pr.s<16||pr.d<h.fw+3&&pr.s<h.len-h.gr-6||hRand(h,47000+wi*60+Math.floor(a*6))<.3)continue;if(i%9===0&&pr.d>h.tree*.8){const ht=11+hRand(h,48000+i)*6;ud.trees.push([p[0]*C3K,-p[1]*C3K,ht*C3SHAPE[7],ht,7,hRand(h,24000+i),hRand(h,25000+i)]);continue;}
    const ht=1+hRand(h,48000+i)*1;ud.trees.push([p[0]*C3K,-p[1]*C3K,ht*.5,ht,10,hRand(h,24000+i),hRand(h,25000+i)]);}});
  ud.wild=!!h.wild;ud.nt=!!h.nt;c3Ground(h,G);const g0=ud.grid;
  if(ud.clf)ud.trees=ud.trees.filter(t=>{const i=Math.max(0,Math.min(g0.w-1,Math.round(t[0]-g0.x))),j=Math.max(0,Math.min(g0.h-1,Math.round(t[1]-g0.z)));return ud.A[(j*g0.w+i)*4+3]<-2.5;});
  for(const t of ud.trees)t[7]=c3H(ud,t[0],t[1])-.05;
  if(LK.town)c3Town(h,G,ud);
  // the cup and flag, and the tee markers
  const pin=c3W(h.pin),py=c3H(ud,pin.x,pin.z);ud.pinY=py;const cup=new T3.Mesh(new T3.CylinderGeometry(CUPX+.006,CUPX+.006,.17,28,1,true),new T3.MeshBasicMaterial({color:c3Lin('#b9b8b0'),side:T3.BackSide})),rim=new T3.Mesh(new T3.CircleGeometry(CUPX+.006,24),new T3.MeshBasicMaterial({color:c3Lin('#15180f')})),pole=new T3.Mesh(new T3.CylinderGeometry(.011,.013,2.25,8),std('#f3efe2',{roughness:.45})),fg=new T3.PlaneGeometry(.52,.34,10,4);fg.translate(.26,0,0);
  const flag=new T3.Mesh(fg,std('#e8b71c',{side:T3.DoubleSide,roughness:.8,emissive:c3Lin('#e8b71c'),emissiveIntensity:.12}));{const e=new T3.CanvasTexture((()=>{const c=c3Canvas(4,64),x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,64);q.addColorStop(0,'#3b2f22');q.addColorStop(.16,'#4a3b2b');q.addColorStop(.17,'#ffffff');q.addColorStop(.5,'#a9a9a4');q.addColorStop(1,'#2a2a28');x.fillStyle=q;x.fillRect(0,0,4,64);return c;})());e.encoding=T3.sRGBEncoding;cup.material.map=e;}
  rim.rotation.x=-Math.PI/2;cup.position.set(pin.x,py-.079,pin.z);rim.position.set(pin.x,py-.16,pin.z); // a cut edge of soil, a white liner, dark at the bottom
  pole.position.set(pin.x,py+1.02,pin.z);flag.position.set(pin.x,py+2.06,pin.z);if(LK.town){const c=c3Lin(C3TF(h)?'#f4f1e6':'#c23a2a');flag.material.color.copy(c);flag.material.emissive.copy(c);}pole.castShadow=flag.castShadow=true;ud.flag=flag;ud.fp=fg.attributes.position.array.slice();G.add(cup,rim,pole,flag);
  const mk=std('#1f4fa3',{roughness:.3});for(const s of [-1,1]){const m=new T3.Mesh(new T3.SphereGeometry(.055,16,12),mk);m.position.set(s*2.5,c3H(ud,s*2.5,-1.5)+.045,-1.5);m.castShadow=true;G.add(m);}
  C3.holes.set(h,G);if(C3.holes.size>3){const k=C3.holes.keys().next().value,o=C3.holes.get(k);C3.holes.delete(k);o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});['tA','tB','tS'].forEach(t=>o.userData[t].dispose());}return G;}
// see through the woods: any tree or bush between the camera and what it's watching fades away, and so do those just ahead of a
// golfer playing out of the trees. `see` is a list of lines [from, to, room each side]; a tree goes if its trunk stands on a line
// or its branches hang across one, so tall pines with nothing low down stay. t[8] is how far it has faded
const C3LOW=[.12,.15,.42,.05,0,.6,.45,.3,0,.2,0]; // where each kind's branches start, for 1 unit of height
function c3Ghost(ud,see,dt){const k=dt?1-Math.exp(-dt/150):1;let ch=false;for(const t of ud.trees){let a=0;for(const [p,q,w] of see){const dx=q.x-p.x,dz=q.z-p.z,L=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((t[0]-p.x)*dx+(t[1]-p.z)*dz)/L)),d=Math.hypot(t[0]-p.x-dx*u,t[1]-p.z-dz*u);if(d>t[2]+w)continue;const y=p.y+(q.y-p.y)*u-t[7];if(y>t[3]+1)continue;if(d<w+.3||y>t[3]*C3LOW[t[4]]-.8){a=1;break;}}
    const a0=t[8]||0;if(a===a0)continue;t[8]=Math.abs(a-a0)<.03?a:a0+(a-a0)*k;ch=true;}
  if(ch)c3GhostPut(ud);}
function c3GhostPut(ud){for(const t of ud.trees){const K=C3.kinds[t[4]],i=t[10],v=t[8]||0;if(i==null)continue;if(i>=0)K.leaf.gh.array[i]=K.bark.gh.array[i]=v;else K.far.gh.array[-1-i]=v;}C3.kinds.forEach(K=>{K.leaf.gh.needsUpdate=K.bark.gh.needsUpdate=K.far.gh.needsUpdate=true;});}
// put each tree in the right list for where the camera is: real leaves nearby, a picture turned to face us further off
function c3Trees(ud){const c3=C3,cp=c3.cam.position,o=c3.o,col=c3.col,nr=c3.q?42:62;if(c3.trH===ud&&c3.trP&&c3.trP.distanceToSquared(cp)<.6)return;c3.trH=ud;c3.trP=cp.clone();const N=c3.kinds.map(()=>[0,0]);
  for(const t of ud.trees){const K=c3.kinds[t[4]],n=N[t[4]],dx=cp.x-t[0],dz=cp.z-t[1],d2=dx*dx+dz*dz,sx=t[2]/C3SHAPE[t[4]];const v=.62+.36*t[5];col.setRGB(v*(.92+.24*t[6]),v,v*(1.02-.2*t[6]));if(t[11])col.multiply(t[11]);o.position.set(t[0],t[7],t[1]);
    if(d2<(t[4]===4||t[4]===10?nr*nr*.4:nr*nr)&&n[0]<90){o.rotation.set(0,t[6]*6.28,0);o.scale.set(sx,t[3],sx);o.updateMatrix();K.bark.setMatrixAt(n[0],o.matrix);K.leaf.setMatrixAt(n[0],o.matrix);K.leaf.setColorAt(n[0],col);t[10]=n[0];n[0]++;}
    else if(n[1]<1500){o.rotation.set(0,Math.atan2(dx,dz),0);o.scale.set(t[5]>.5?sx:-sx,t[3],1);o.updateMatrix();K.far.setMatrixAt(n[1],o.matrix);K.far.setColorAt(n[1],col);t[10]=-1-n[1];n[1]++;}else t[10]=null;}
  c3GhostPut(ud);
  c3.kinds.forEach((K,k)=>{K.bark.count=K.leaf.count=N[k][0];K.far.count=N[k][1];[K.bark,K.leaf,K.far].forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;});});}
// blades of grass on the ground between the camera and the golfer, and a little beyond
function c3Grass(ud,cam,from,dir){const c3=C3,T=c3.tufts,o=c3.o,col=c3.col,r=c3Rng(Math.round(from.x*13+from.z*7)),max=[6500,3000,0][c3.q];let n=0;const rx=-dir.z,rz=dir.x;
  const PL=C3.lkH&&c3Look(C3.lkH).pal,base={fw:c3Lin('#7fa355'),ro:c3Lin('#5f7a42'),wd:c3Lin('#5a6035'),fe:c3Lin('#c4ab66'),fr:c3Lin('#769a55')};if(PL){const m=(c,a)=>{if(a){c.r*=a[0];c.g*=a[1];c.b*=a[2];}};m(base.fw,PL.tf);m(base.fr,PL.tf);m(base.ro,PL.tr);base.wd=c3Lin(PL.f2);}
  for(let i=0;i<max*1.5&&n<max;i++){const f=1.4+Math.pow(r(),1.7)*(i%3?12:30),s=(r()-.5)*(1.6+f*.62),x=cam.x+dir.x*f+rx*s,z=cam.z+dir.z*f+rz*s,q=c3Lie(ud,x,z);if(!q||q.wat>-.3||q.sand>-.12||q.gr>-.3)continue;
    const short=Math.max(q.fw,c3Tee(x,z)),coll=q.gr>-2.6;if(f>14&&(short>-.4||coll))continue;let ht,wd,b;if(coll){ht=.018;wd=.05;b=base.fr;}else if(short>0){ht=.024;wd=.06;b=base.fw;}else if(short>-2){ht=.045;wd=.075;b=base.ro;}else if((ud.wild||ud.nt)&&q.cor<=0){ht=.26+r()*.22;wd=.13;b=base.fe;if(Math.hypot(x-from.x,z-from.z)<.9)ht*=.35;}else{if(PL&&PL.peb&&q.cor<=0)continue;ht=.085+r()*.06;wd=.1;b=q.cor>0?base.ro:base.wd;}
    const dB=Math.hypot(x-from.x,z-from.z);if(dB<.3)ht*=.45;
    o.position.set(x,c3H(ud,x,z),z);o.rotation.set(0,r()*6.28,0);o.scale.set(wd*(.8+r()*.5),ht*(.7+r()*.6),wd*(.8+r()*.5));o.updateMatrix();T.setMatrixAt(n,o.matrix);const v=.72+r()*.5;col.copy(b).multiplyScalar(ht<.03?v*1.25:v);T.setColorAt(n,col);n++;}
  T.count=n;T.instanceMatrix.needsUpdate=true;T.instanceColor.needsUpdate=true;}
/* ---------- the gallery: people behind the ropes, more of them the bigger the tour ----------
   Drawing only: the game never knows they are there. One low-detail figure drawn many times; the graphics card turns each to face
   the ball and lifts their arms when something good happens. Anyone who would stand on the shot or in the camera's way steps out. */
const FANN={p1:600,c1:190,p2:140,p3:26,c2:14},FANMAX=780;
function fanCount(){const e=evNow()||(ui.board&&ui.board.event);if(!e)return C3.fanE&&C3.fanE[0]===ui.ev?C3.fanE[1]:0;const t=String(e.tour||''),quick=t.includes(':'),n=FANN[t.split(':').pop()]||0;const N=Math.min(FANMAX,Math.round(n*(quick&&!isW(e)&&!isCx(e)?.6:1)*(['Cup','Major','Signature','Finale'].includes(e.type)?1.35:1)));C3.fanE=[ui.ev,N];return N;}
function c3FanMesh(){const c3=C3;if(c3.fans)return c3.fans;const T3=c3.T3,P=[],Nn=[],pt=[],ar=[],id=[],vN=new T3.Vector3();
  // part: 0 shirt, 1 trousers, 2 skin, 3 cap or hair, 4 shoes, 5 cap's peak, 6 long hair
  const add=(g,part,arm=0)=>{const a=g.attributes.position,n=g.attributes.normal,b=P.length/3;for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));pt.push(part);ar.push(arm);}const x=g.index.array;for(let i=0;i<x.length;i++)id.push(x[i]+b);g.dispose();};
  const limb=(x0,y0,z0,x1,y1,z1,r0,r1,sg)=>{const d=vN.set(x1-x0,y1-y0,z1-z0),L=d.length(),g=new T3.CylinderGeometry(r1,r0,L,sg,1,true);g.applyMatrix4(new T3.Matrix4().makeRotationFromQuaternion(new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),d.clone().normalize())));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g;};
  for(const s of [-1,1]){add(limb(s*.10,.06,0,s*.085,.86,0,.062,.092,5),1);const f=new T3.BoxGeometry(.085,.07,.24);f.translate(s*.10,.035,.04);add(f,4);
    add(limb(s*.265,1.10,.02,s*.215,1.37,0,.05,.06,4),0,s);add(limb(s*.285,.84,.05,s*.265,1.11,.02,.032,.044,4),2,s);}
  const tr=new T3.CylinderGeometry(.205,.165,.56,7,1,false);tr.scale(1,1,.62);tr.translate(0,1.12,0);add(tr,0);add(limb(0,1.38,0,0,1.48,.01,.055,.052,5),2);
  const hd=new T3.SphereGeometry(.104,7,5);hd.scale(.92,1.2,1);hd.translate(0,1.575,.012);add(hd,2);const hat=new T3.SphereGeometry(.113,7,2,0,6.2832,0,1.45);hat.scale(.97,1.05,1.06);hat.translate(0,1.605,.004);add(hat,3);
  const pk=new T3.BoxGeometry(.15,.012,.11);pk.translate(0,1.622,.15);add(pk,5);const lh=new T3.BoxGeometry(.17,.26,.07);lh.translate(0,1.50,-.085);add(lh,6);
  const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(Nn,3));g.setAttribute('aPart',new T3.Float32BufferAttribute(pt,1));g.setAttribute('aArm',new T3.Float32BufferAttribute(ar,1));g.setIndex(id);
  const IA={};for(const k of ['aSh','aPa','aSk','aHa'])g.setAttribute(k,IA[k]=new T3.InstancedBufferAttribute(new Float32Array(FANMAX*4),4).setUsage(T3.DynamicDrawUsage));
  const U={uT:c3.uT,uBall:{value:new T3.Vector3()},uSpot:{value:new T3.Vector3()},uCheer:{value:0}},m=new T3.MeshLambertMaterial();
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    // aSh.w a number of his own, aPa.w above .5 shorts, aSk.w 0 cap / 1 bare-headed / 2 long hair, aHa.w how he celebrates
    const mv=`float fs=aSh.w,ce=uCheer*(1.-smoothstep(45.,95.,distance(instanceMatrix[3].xz,uSpot.xz)));ce=smoothstep(fs*.35,fs*.35+.5,ce);vec2 fd=uBall.xz-instanceMatrix[3].xz;float fy=atan(fd.x,fd.y)+(fract(fs*7.3)-.5)*.5;float fc=cos(fy),fz=sin(fy);`,
      pose=`vec3 q=position;if(abs(aArm)>.5){float up=ce*step(.35,aHa.w)*step(.55,uCheer),cl=ce*(1.-step(.35,aHa.w)*step(.55,uCheer));vec3 o=vec3(aArm*.215,1.36,0.);q-=o;float an=aArm*up*(2.45+.3*sin(uT*9.+fs*40.));q.xy=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xy;
        float ax=cl*1.25;q.yz=mat2(cos(ax),-sin(ax),sin(ax),cos(ax))*q.yz;q.x-=aArm*cl*smoothstep(-.1,-.5,position.y-o.y)*(.17+.05*sin(uT*17.+fs*30.));q+=o;}
        q.x+=.012*sin(uT*.9+fs*50.)*q.y;if(aSk.w>1.5)q.x*=.9;`;
    sh.vertexShader='attribute float aPart,aArm;attribute vec4 aSh,aPa,aSk,aHa;uniform float uT,uCheer;uniform vec3 uBall,uSpot;varying vec3 vF;\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+mv+'objectNormal=vec3(fc*objectNormal.x+fz*objectNormal.z,objectNormal.y,-fz*objectNormal.x+fc*objectNormal.z);')
      .replace('#include <begin_vertex>',pose+`if((aPart>4.5&&aPart<5.5&&aSk.w>.5)||(aPart>5.5&&aSk.w<1.5))q=vec3(0.,1.55,0.);
        vec3 transformed=vec3(fc*q.x+fz*q.z,q.y+ce*step(.6,aHa.w)*step(.55,uCheer)*.10*abs(sin(uT*7.+fs*20.)),-fz*q.x+fc*q.z);
        vF=aPart<.5?aSh.rgb:aPart<1.5?(aPa.w>.5&&position.y<.45?aSk.rgb:aPa.rgb):aPart<2.5?aSk.rgb:aPart<3.5||aPart>4.5?aHa.rgb:vec3(.55);`);
    sh.fragmentShader='varying vec3 vF;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vF;');};
  const me=new T3.InstancedMesh(g,m,FANMAX);me.frustumCulled=false;me.count=0;me.instanceMatrix.setUsage(T3.DynamicDrawUsage);c3.scene.add(me);
  // the shadow each throws on the grass, away from the sun
  const sg=new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),sm=new T3.MeshBasicMaterial({map:c3.feet.material.map,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),se=new T3.InstancedMesh(sg,sm,FANMAX);se.frustumCulled=false;se.count=0;se.renderOrder=2;c3.scene.add(se);
  return c3.fans={me,se,IA,U};}
// where they stand on this hole: three groups (green, tee, fairway), each person checked against the fairway, sand, water and trees
function fanSpots(h){const ud=C3.cur.userData;if(ud.fanL)return ud.fanL;const r=c3Rng(Math.round(h.len*31+h.pin[0]*97)),L=[],ln=h.cum[h.cum.length-1],ap=Math.atan2(h.pts[h.pts.length-2][0]-h.green[0],h.pts[h.pts.length-2][1]-h.green[1]);
  const inset=s=>Math.min(h.tree-3.5,s<150?9.5+(h.fw+6.5-9.5)*c3Smooth(20,150,s):h.fw+6.5);// how far the rope stands off the middle of the hole
  const ok=(p,g)=>{const pr=project(h,p),dg=dist(p,h.green);if(dg<h.gr+7.5||(!g&&pr.s>14&&pr.s<ln-h.gr-6&&pr.d<inset(pr.s)-.4))return false;if(Math.min(pr.d,dg)>h.tree+2||h.ob&&obAt(h,p))return false;if(h.sand.some(b=>Math.hypot(p[0]-b.x,p[1]-b.y)<b.r*1.4+2.2)||h.water.some(w=>inEll({...w,rx:w.rx+3,ry:w.ry+3},p)))return false;
    const x=p[0]*C3K,z=-p[1]*C3K,l=c3Lie(ud,x,z);if(l.sand>-.6||l.wat>-1||l.fw>-1||l.gr>-3)return false;return !ud.trees.some(t=>{const dx=x-t[0],dz=z-t[1],R=Math.min(1.3,t[2]*.5);return dx*dx+dz*dz<R*R;});};
  const put=(p,g)=>{if(ok(p,g)&&!L.some(q=>Math.abs(q[0]-p[0])<.62&&Math.abs(q[1]-p[1])<.62))L.push([p[0],p[1],r(),r(),r(),r(),r(),r(),r()]);};
  const crowd=(s)=>.25+.75*Math.pow(c3Smooth(.25,.85,c3Noise(s/26,3,64,Math.round(h.len))),1.2)+(h.par>3?1.1*Math.exp(-Math.pow((s-255)/45,2)):0)+.9*Math.exp(-Math.pow((s-ln+45)/35,2));
  for(let i=0;i<14000&&L.length<FANMAX;i++){const k=r();
    if(k<.42){const a=ap+.62+r()*(6.2832-1.24),R=h.gr+8.2+Math.pow(r(),1.6)*5;put([h.green[0]+Math.sin(a)*R,h.green[1]+Math.cos(a)*R],1);}
    else if(k<.53){const s=r()<.5?-1:1,y=-6+r()*22;put([s*(8.6+Math.pow(r(),1.5)*3.2),y],0);}
    else{const s=16+r()*(ln-h.gr-22),q=pointAt(h,Math.max(1,s)),sd=r()<.5?-1:1;if(r()*2.2>crowd(s))continue;const o=inset(s)+Math.pow(r(),1.7)*4.2;put([q.p[0]+q.d[1]*o*sd,q.p[1]-q.d[0]*o*sd],0);}}
  ud.fanIn=inset;return ud.fanL=L;}
// the ropes and their stakes, one mesh a hole
function fanRope(h){const ud=C3.cur.userData;if(ud.rope)return ud.rope;fanSpots(h);const T3=C3.T3,P=[],C=[],id=[],ln=h.cum[h.cum.length-1],w=c3Lin('#e9e6d6'),g=c3Lin('#2f5a3a');
  const quad=(a,b,c,d,k)=>{const n=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)C.push(k.r,k.g,k.b);id.push(n,n+1,n+2,n+1,n+3,n+2);};
  const bad=p=>h.ob&&obAt(h,p)||h.sand.some(b=>Math.hypot(p[0]-b.x,p[1]-b.y)<b.r*1.4+1)||h.water.some(q=>inEll({...q,rx:q.rx+2,ry:q.ry+2},p));
  const run=pts=>{let pv=null;for(const p of pts){if(!p||bad(p)){pv=null;continue;}const x=p[0]*C3K,z=-p[1]*C3K,y=c3H(ud,x,z);for(const [dx,dz] of [[.022,0],[0,.022]])quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x-dx,y+.86,z-dz],[x+dx,y+.86,z+dz],g);
      if(pv){const sag=.09,mx=(x+pv[0])/2,mz=(z+pv[2])/2,my=(y+pv[1])/2+.80-sag;quad([pv[0],pv[1]+.785,pv[2]],[mx,my-.015,mz],[pv[0],pv[1]+.815,pv[2]],[mx,my+.015,mz],w);quad([mx,my-.015,mz],[x,y+.785,z],[mx,my+.015,mz],[x,y+.815,z],w);}pv=[x,y,z];}};
  for(const sd of [-1,1]){const L=[];for(let s=4;s<ln-h.gr-9;s+=7){const q=pointAt(h,s),o=ud.fanIn(s)-1.1,p=[q.p[0]+q.d[1]*o*sd,q.p[1]-q.d[0]*o*sd];L.push(project(h,p).d>o-1.2&&dist(p,h.green)>h.gr+7?p:null);}run(L);}
  {const L=[],ap=Math.atan2(h.pts[h.pts.length-2][0]-h.green[0],h.pts[h.pts.length-2][1]-h.green[1]),R=h.gr+7.2;for(let a=.6;a<=6.2832-.6+.01;a+=.36)L.push([h.green[0]+Math.sin(ap+a)*R,h.green[1]+Math.cos(ap+a)*R]);run(L);}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(P,3));G.setAttribute('color',new T3.Float32BufferAttribute(C,3));G.setIndex(id);const m=new T3.Mesh(G,new T3.MeshBasicMaterial({vertexColors:true,side:T3.DoubleSide}));C3.cur.add(m);return ud.rope=m;}
const FANSH=['#f4f4f0','#dfe6ee','#2d4a7c','#8fb4d9','#c8443c','#2f7a53','#e6c24a','#5b5f66','#1f2430','#e79bb0','#7d5ba6','#f0a35c','#b9d7c2','#9a2f3c'],FANPA=['#c9b68e','#2b3140','#4d5258','#e8e4da','#6b5a45','#8d99a8'],FANSK=['#f0d0b8','#e3b996','#cc9a72','#a8754e','#7a4c2e','#5a3622'],FANHA=['#ffffff','#e8e2d2','#1f2430','#2d4a7c','#b9382f','#2f5a3a'],FANHR=['#1b1612','#3a2a1e','#6b4a2e','#a88455','#8f8c86'];
// who is out today, less anyone in the way of this shot or the camera
function c3Fans(h,key,from,to,cam,dir){const n=fanCount(),c3=C3,ud=c3.cur.userData;if(!n){if(c3.fans)c3.fans.me.count=c3.fans.se.count=0;if(ud.rope)ud.rope.visible=false;c3.fanK=null;return;}
  const k=key+'|'+n+'|'+c3.q;if(c3.fanK===k)return;c3.fanK=k;const F=c3FanMesh(),L=fanSpots(h),N=Math.min(L.length,Math.round(n*[1,.72,.48][c3.q])),o=c3.o,sl=Math.hypot(C3SUN[0],C3SUN[2]),sy=Math.atan2(C3SUN[0],C3SUN[2]);
  if(!c3.fanC)c3.fanC=[FANSH,FANPA,FANSK,FANHA,FANHR].map(a=>a.map(c3Lin));const [SH,PA,SK,HA,HR]=c3.fanC,rope=n>=60;if(rope)fanRope(h).visible=true;else if(ud.rope)ud.rope.visible=false;
  let m=0;const seg=(x,z,a,bx,bz)=>{const dx=bx-a.x,dz=bz-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a.x-dx*t,z-a.z-dz*t);};
  for(let i=0;i<N;i++){const q=L[i],x=q[0]*C3K,z=-q[1]*C3K;if(seg(x,z,cam,from.x,from.z)<3.4||seg(x,z,from,from.x+dir.x*45,from.z+dir.z*45)<3.2||Math.hypot(x-to.x,z-to.z)<4||Math.hypot(x-cam.x,z-cam.z)<4.5)continue;
    const y=c3H(ud,x,z),ht=.93+q[2]*.14,kd=q[3]<.06?.72:1;o.position.set(x,y-.01,z);o.rotation.set(0,0,0);o.scale.set(ht*kd*(.95+q[4]*.16),ht*kd,ht*kd*(.95+q[4]*.16));o.updateMatrix();F.me.setMatrixAt(m,o.matrix);
    const S1=1.9*sl/C3SUN[1]*ht*kd;o.position.set(x-Math.sin(sy)*S1*.42,y+.02,z-Math.cos(sy)*S1*.42);o.rotation.set(0,sy,0);o.scale.set(.75,1,S1*1.15);o.updateMatrix();F.se.setMatrixAt(m,o.matrix);
    const w=q[5]<.36?2:q[5]<.52?1:0,p=(a,v)=>a[Math.floor(v*.9999*a.length)],set=(A,c,e)=>A.setXYZW(m,c.r,c.g,c.b,e);set(F.IA.aSh,p(SH,q[4]),q[6]);set(F.IA.aPa,p(PA,q[7]),q[8]<.45?1:0);set(F.IA.aSk,p(SK,(q[2]*7)%1),w);set(F.IA.aHa,w?p(HR,(q[3]*5)%1):p(HA,(q[3]*5)%1),(q[6]*3.7)%1);m++;}
  F.me.count=F.se.count=m;F.me.instanceMatrix.needsUpdate=F.se.instanceMatrix.needsUpdate=true;for(const a in F.IA)F.IA[a].needsUpdate=true;}
// the ball's height above the ground (metres) at flight fraction f
const c3Lift=(sh,f)=>sh.k==='putt'||sh.k==='drop'||sh.k==='pick'?0:f>rollOf(sh).cf?bounceOf(sh,f):Math.sin(Math.PI*Math.pow(airOf(sh,f),1.25))*Math.min(sh.k==='full'?38:14,dist(sh.from,sh.to)*C3K*(sh.k==='full'?.16:.22));
function c3BallAt(sh,f){const ud=C3.cur.userData,p=c3W(shotAt(sh,f)),y=c3H(ud,p.x,p.z),l=c3Lift(sh,f);if((sh.k==='full'||sh.k==='chip')&&f>rollOf(sh).cf)p.y=y+l;else if(sh.k==='full'||sh.k==='chip'){f=airOf(sh,f);const a=c3W(sh.from),b=c3W(rollOf(sh).L),ya=c3H(ud,a.x,a.z),yb=c3H(ud,b.x,b.z);p.y=Math.max(y,ya+(yb-ya)*f+l);}else p.y=y;return p;}
// the line a putt has taken so far, laid on the green behind the ball
function c3PuttLine(sh,f,mat,r){const ud=C3.cur.userData,n=Math.max(3,Math.round(26*f)),P=[];for(let i=0;i<=n;i++){const v=c3W(shotAt(sh,f*i/n));v.y=c3H(ud,v.x,v.z)+.002;if(!P.length||v.distanceToSquared(P[P.length-1])>1e-4)P.push(v);}
  if(P.length<3)return null;const m=new C3.T3.Mesh(new C3.T3.TubeGeometry(new C3.T3.CatmullRomCurve3(P),Math.min(60,P.length*2),Math.max(.007,Math.min(.03,r)),5,false),mat);m.frustumCulled=false;return m;}
function c3Tube(sh,f,mat,r){const T3=C3.T3,L=dist(sh.from,sh.to)*C3K||1,cf=rollOf(sh).cf;f=Math.min(f,cf);const f0=Math.min(f*.5,9/L*cf);const n=Math.max(3,Math.round(32*(f-f0))),pts=[];for(let i=0;i<=n;i++){const p=c3BallAt(sh,f0+(f-f0)*i/n).add(new T3.Vector3(0,.05,0));if(i<n-1&&p.distanceTo(C3.cam.position)<8)pts.length=0;else pts.push(p);}
  return new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts),Math.max(4,n*2),r,6,false),mat);}
const C3PUFF={sand:['#ead9ac',64,2.9],water:['#f4fafc',64,4.6],rough:['#5d6b33',22,1.6],fairway:['#6b6a3a',26,1.7],green:['#6f8a4c',8,.7],fringe:['#6f8a4c',10,.8],tee:['#7a6a45',16,1.3],trees:['#6b5a38',22,1.5],fescue:['#b39a58',26,1.6]};
function c3Puff(ev,gy){const c3=C3,T3=c3.T3;if(!c3.puff){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(64*3),3));c3.puff=new T3.Points(g,new T3.PointsMaterial({map:c3.puffT=(()=>{const c=c3Canvas(32,32),x=c.getContext('2d'),q=x.createRadialGradient(16,16,2,16,16,15);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.6,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32);return new T3.CanvasTexture(c);})(),transparent:true,depthWrite:false}));c3.puff.frustumCulled=false;c3.puff.renderOrder=3;c3.scene.add(c3.puff);}
  c3.puff.visible=!!ev;if(!ev)return;const K=C3PUFF[ev.l]||C3PUFF.rough,t=ev.a/1000,P=c3.puff.geometry.attributes.position,y0=gy(ev.p),r=c3Rng(Math.round(ev.p.x*31+ev.p.z*17)),y1=ev.l==='water'?C3WL:y0;for(let i=0;i<64;i++){const a=r()*6.283,s=Math.sqrt(r())*K[2]*.42*ev.pw,v=(.45+r()*.75)*K[2]*Math.sqrt(ev.pw),fx=ev.d?ev.d.x*K[2]*ev.pw*(.5+r()):0,fz=ev.d?ev.d.z*K[2]*ev.pw*(.5+r()):0;P.setXYZ(i,ev.p.x+(Math.cos(a)*s+fx)*t,i<K[1]?Math.max(y1-.05,y1+v*t-4.9*t*t):-99,ev.p.z+(Math.sin(a)*s+fz)*t);}
  P.needsUpdate=true;const m=c3.puff.material;m.color.copy(c3Lin(K[0]));m.size=(ev.l==='water'?.17:ev.l==='sand'?.12:.07)*(c3.cam.position.distanceTo(ev.p)>14?2.2:1);m.opacity=Math.max(0,1-Math.pow(t/(ev.d?.9:1.1),3));}
// if the phone can't keep up, draw fewer pixels and less grass (never the other way, so it doesn't flicker between the two)
function c3Pace(){const c3=C3,n=performance.now(),d=n-(c3.lt||n);c3.lt=n;if(d<=0||d>3000)return;c3.ft.push(d);if(c3.ft.length<30)return;const s=c3.ft.slice().sort((a,b)=>a-b)[15];c3.ft=[];if(s>30&&c3.q<2){c3.q++;c3.trP=null;c3.gK=null;}}
const whoIs=id=>D.golfers.find(g=>g.id===id)||(ui.board&&(ui.board.players||[]).find(p=>p.id===id))||{};
// where the balls of the others on this hole lie while somebody else plays (not once they're holed or in the water)
function restBalls(A){const S=A.cur&&A.cur.shots,sh=S&&S[Math.min(A.si,S.length-1)];if(!sh||!sh.n)return [];const last=new Map();for(let i=0;i<Math.min(A.si,S.length);i++)last.set(S[i].bl||S[i].by,S[i]);last.delete(sh.bl||sh.by);const L=[...last.values()].filter(x=>!x.holed&&x.k!=='pick').map(x=>x.to);if(sh.alt&&!/water|ob/.test(lieAt(A.h,sh.alt.to)))L.push(sh.alt.to);return L;}
// draw the hole in 3D onto the watch canvas; false if 3D isn't ready (the map is drawn instead)
// turn the ball the way it's going (slowed when it's quick, or it would only shimmer)
function c3Spin(bp,br,sh,on){const c3=C3,b=c3.ball,l=c3.spP;if(l&&on&&c3.spS===sh){const dx=bp.x-l.x,dz=bp.z-l.z,d=Math.hypot(dx,dz);if(d>1e-5&&d<3){const q=new c3.T3.Quaternion().setFromAxisAngle(new c3.T3.Vector3(dz/d,0,-dx/d),Math.min(.55,d/br*.6));b.quaternion.premultiply(q);}}
  else if(c3.spS!==sh)b.quaternion.setFromAxisAngle(new c3.T3.Vector3(1,0,0),1.2);c3.spS=sh;c3.spP=bp.clone();}
const f0Drop=(sh,e)=>sh.k!=='putt'&&e<rollOf(sh).cf; // still in the air
const FADE=420; // ms for one shot's picture to melt into the next
function drawHole3D(dt){const A=ui.anim,cv=document.getElementById('cv');if(!cv||!A.h)return false;const c3=c3Init();if(!c3||c3.fail||!G3||G3.fail)return false;g3LoadModel();
  const T3=c3.T3,W=cv.width,H=cv.height,dpr=Math.min([2,1.5,1.1][c3.q],window.devicePixelRatio||1),cw=Math.round(cv.clientWidth*dpr),ch=Math.round(cv.clientHeight*dpr);
  if(c3.rd.domElement.width!==cw||c3.rd.domElement.height!==ch){c3.rd.setSize(cw,ch,false);c3.cam.aspect=cw/ch;c3.cam.updateProjectionMatrix();}
  const h=A.h,G=c3Hole(h);if(c3.cur!==G){if(c3.cur)c3.scene.remove(c3.cur);c3.scene.add(G);c3.cur=G;c3.trP=null;c3.gK=null;}
  c3Pace();const ud=G.userData,gy=v=>c3H(ud,v.x,v.z),now3=performance.now()/1000;c3.uT.value=now3;c3.sky.material.uniforms.uT.value=now3;if(c3.lkH!==h){c3.lkH=h;const lk=c3Look(h);c3.sky.material.uniforms.uL.value=lk.sky||0;c3Pal(lk.pal||lk.tone);}if(ud.wat)ud.wat.uniforms.uT.value=now3;
  const shots=A.cur.shots,si=Math.min(A.si,shots.length-1),sh=shots[si],moving=A.phase==='shot',P=moving?shotPhase(sh,A.t):{sw:1,f:1},e=pathF(sh,P.f);
  const hid=sh.by||ui.watch,wg=(D.golfers.find(g=>g.id===hid)||(ui.board&&(ui.board.players||[]).find(p=>p.id===hid))||{}),LK=wearOf(wg),gcol=LK.shirt;
  const from=c3W(sh.from),to=c3W(sh.to),pinW=c3W(h.pin);let dir=to.clone().sub(from);dir.y=0;if(dir.lengthSq()<.01)dir=pinW.clone().sub(from).setY(0);if(dir.lengthSq()<.01)dir.set(0,0,-1);dir.normalize();
  // the golfer, standing to his ball, swinging
  const M=G3.M,swingShot=sh.k!=='drop'&&sh.k!=='pick',T=moving?swingT(P,true):1;let ballLocal=null;
  if(M){c3.scene.add(M.rig);M.root.visible=true;M.rig.visible=swingShot&&(moving||A.phase==='wait');if(M.rig.visible){const cal=g3PoseModel(T,sh.k,sh,gcol,wg,moving?A.t*shotDur(sh):shotDur(sh)+(A.w||0));ballLocal=cal.ball;
      const a=Math.atan2(-dir.z,dir.x);M.rig.rotation.set(0,a,0);const off=cal.ball.clone().setY(0).applyAxisAngle(new T3.Vector3(0,1,0),a);const ft=from.clone().sub(off),y0=gy(from)+(sh.k==='putt'?0:.004),ol=off.length();
      // on a slope he stands with it: tipped about the ball so his feet and the ball are both on the ground
      if(ol>.2){const an=Math.max(-.24,Math.min(.24,Math.atan2(gy(ft)-gy(from),ol))),v=off.clone().negate(),q=new T3.Quaternion().setFromAxisAngle(v.clone().cross(new T3.Vector3(0,1,0)).normalize(),an);M.rig.quaternion.premultiply(q);v.applyQuaternion(q);M.rig.position.set(from.x+v.x,y0+v.y,from.z+v.z);}
      else M.rig.position.set(from.x-off.x,y0,from.z-off.z);M.rig.updateMatrixWorld(true);}}
  // the ball and its tracer
  const flying=moving&&P.f>0,landed=!moving,bp=flying||landed?c3BallAt(sh,landed?1:e):from.clone().setY(gy(from)+(ballLocal?ballLocal.y-.0215:0));bp.y+=.0215;
  // into the hole: it tips over the lip as it gets there, then falls to the bottom of the cup
  const cd=Math.hypot(bp.x-pinW.x,bp.z-pinW.z),fell=!sh.holed?0:landed?A.phase==='wait'?Math.min(1,(A.w||0)/260):1:0,drop=!sh.holed||!(flying||landed)||f0Drop(sh,e)?0:.02*c3Smooth(CUPX,0,cd)+.105*fell*fell,holedNow=!!sh.holed&&fell>.75;
  c3.ball.visible=true;c3.ball.position.copy(bp);
  // his partners' balls, where they lie
  {const RB=restBalls(A);c3.rb??=[];while(c3.rb.length<RB.length){const m=c3.ball.clone();c3.scene.add(m);c3.rb.push(m);}c3.rb.forEach((m,i)=>{const b=RB[i];m.visible=!!b;if(b){const v=c3W(b),r=Math.max(.0215,c3.cam.position.distanceTo(v)*.0036);m.scale.setScalar(r);m.position.set(v.x,gy(v)+r,v.z);}});}
  if(c3.tracer){c3.scene.remove(c3.tracer);c3.tracer.geometry.dispose();c3.tracer=null;}
  c3.tracerMat.color.set(LK.tracer==='rainbow'?rainbowAt(0,performance.now()/6):LK.tracer).convertSRGBToLinear();const RL0=rollOf(sh);if(sh.k==='putt'&&(flying||landed)&&dist(sh.from,sh.to)>.6){c3.tracerMat.transparent=true;c3.tracerMat.opacity=.5;c3.tracer=c3PuttLine(sh,Math.max(0,Math.min((landed?1:e)-.03/Math.max(.5,dist(sh.from,sh.to)),sh.holed?1-.1/Math.max(.5,dist(sh.from,sh.to)):1)),c3.tracerMat,c3.cam.position.distanceTo(bp)*.0012);if(c3.tracer)c3.scene.add(c3.tracer);}
  if((flying||A.phase==='wait')&&sh.k!=='putt'&&swingShot){const fd=flying?e<=RL0.cf?1:Math.max(0,1-(e-RL0.cf)/(1-RL0.cf)*3):RL0.cf<1?0:Math.max(0,1-(A.w||0)/500);c3.tracerMat.transparent=true;c3.tracerMat.opacity=fd;if(fd>0){c3.tracer=c3Tube(sh,flying?e:1,c3.tracerMat,Math.max(.018,Math.min(.075,c3.cam.position.distanceTo(bp)*.0026)));c3.scene.add(c3.tracer);}}
  // earlier shots' tracers show on the flat map only (in 3D they'd cut across the camera)
  const trailKey=A.cur.round*100+A.cur.hole+'|'+A.trail.length;
  // the camera: down the line for the swing, then behind and just above the ball all the way, facing where it's going (never up at the sky), low behind the ball on and round the green
  const shotKey=trailKey+'|'+si,nearGreen=dist(sh.from,h.green)<h.gr+18,toPin=pinW.clone().sub(bp).setY(0);if(toPin.lengthSq()<.01)toPin.copy(dir);toPin.normalize();
  const right=new T3.Vector3(-dir.z,0,dir.x),U=y=>new T3.Vector3(0,y,0),full=sh.k==='full',onGreen=sh.k==='putt'||nearGreen;let pos,look;
  // behind the ball; trees in the way are faded out below, so the camera never has to dodge them
  const inWoods=p=>project(h,p).d>h.tree-5&&dist(p,h.green)>h.tree-5,wFrom=inWoods(sh.from),wTo=inWoods(sh.to);
  const hiT=!!ud.clf&&dist(sh.from,[0,0])<8; // on the cliffs the tee view stands a little higher, to take in the coast
  const addr=onGreen?from.clone().addScaledVector(toPin,-6.5).addScaledVector(right,.6).add(U(2.1)):from.clone().addScaledVector(dir,hiT?-8.6:-7).addScaledVector(right,.5).add(U(hiT?3.1:1.9));
  const RL=rollOf(sh),land=c3W(sh.to),tfr=1-RL.ms/Math.max(1,flightMs(sh)),toGreen=dist(sh.to,h.green)<h.gr+12;
  // everything above is measured from the ground where it stands
  const pinG=pinW.clone().setY(ud.pinY),fromG=from.clone().setY(gy(from)),ay=addr.y;addr.y=Math.max(fromG.y+ay*.86,gy(addr)+ay*.8);land.y=gy(land);
  // putts: from behind and to one side of him, high enough to see the line, then easing along after the ball (well short of its own speed, so you can see it slow down) with the hole always in the picture;
  // it stays with the ball where it stops (the axis is the line to the hole he started on, so nothing swings about as the ball gets close)
  if(sh.k==='putt'){const ax=pinW.clone().sub(from).setY(0);if(ax.lengthSq()<.01)ax.copy(dir);ax.normalize();const sd=new T3.Vector3(-ax.z,0,ax.x),D0=from.distanceTo(pinW),g=bp.clone().setY(gy(bp)),rem=Math.min(26,Math.hypot(g.x-pinW.x,g.z-pinW.z)),gone=c3Smooth(0,2.5,Math.hypot(g.x-from.x,g.z-from.z));
    pos=fromG.clone().lerp(g,.62).addScaledVector(ax,-(4.6-1.5*gone+.24*rem)).addScaledVector(sd,1.15+.05*Math.min(20,D0)+.35*gone);pos.y=Math.max(gy(pos),g.y-.3)+1.75+.17*rem+.25*gone;look=g.clone().lerp(pinG,.45);look.y+=.25*(1-gone);}
  else if(!moving&&A.phase!=='wait'){pos=pinG.clone().addScaledVector(dir,-26).add(U(9));look=pinG.clone();}
  else if(!flying){pos=addr;look=onGreen?fromG.clone().addScaledVector(toPin,8):fromG.clone().addScaledVector(dir,30).add(U(1));
    // from the side of a dune the camera stands well above him: tip it down enough to keep him in the picture
    const cy=Math.max(pos.y,gy(pos)+1.1),dn=Math.atan2(cy-fromG.y-.7,Math.hypot(pos.x-fromG.x,pos.z-fromG.z))-.2,fl=Math.hypot(look.x-pos.x,look.z-pos.z);look.y=Math.min(look.y,cy-Math.tan(dn)*fl);}
  else pos=null;
  if(!pos||(A.phase==='wait'&&!holedNow&&sh.k!=='putt')){// the chase: back from the ball along the line of the shot, climbing and coming down with it
    const run=bp.clone().sub(from).dot(dir),off=bp.clone().sub(from).dot(right),D0=from.clone().sub(addr).dot(dir),D=D0+((full?wTo?13:toGreen?17:23:8)-D0)*c3Smooth(0,full?70:14,run),up=c3Smooth(0,full?26:9,run);
    pos=from.clone().addScaledVector(dir,run-D).addScaledVector(right,.5+(off+(full?1.5:.7))*up);pos.y=addr.y*(1-up)+(bp.y+(full?wTo?4.6:6:2.2))*up;
    // over the cliff: stay up at the brow, back a little, and look down as it drops to the sea
    const oob=!!h.ob&&full&&obAt(h,sh.to),over=(!!ud.clf&&full&&lieAt(h,sh.to)==='water')||oob;if(over){let br=c3.brow&&c3.brow[0]===sh?c3.brow[1]:null;if(br===null){let f=1;while(f>0&&/water|ob/.test(lieAt(h,lerp(sh.from,sh.to,f))))f-=.01;br=(oob?9:0)+gy(c3W(lerp(sh.from,sh.to,Math.max(0,f))));c3.brow=[sh,br];}
      const k=c3Smooth(.35,.8,e);pos.addScaledVector(dir,-7*k);pos.y=pos.y*(1-k)+Math.max(pos.y,br+9)*k;}
    // look past the ball toward where it comes down, level or downhill at most
    const a=bp.clone().sub(pos).normalize(),b=land.clone().sub(pos).normalize(),v=a.lerp(b,over?0:.3).normalize(),fl=Math.hypot(v.x,v.z)||1e-6;v.y=Math.max((over?-2.2:-.75)*fl,Math.min(.1*fl,v.y));look=pos.clone().addScaledVector(v,40);}
  // never inside a hillside
  pos.y=Math.max(pos.y,gy(pos)+1.1);
  if(c3.shotKey!==shotKey||!c3.camPos){// a new shot: one picture melts into the next instead of jumping
    if(c3.shotKey&&c3.camPos&&dt&&cv.width){const f=c3.fdC??=document.createElement('canvas');if(f.width!==W||f.height!==H){f.width=W;f.height=H;}f.getContext('2d').drawImage(cv,0,0);c3.fdT=FADE;}
    c3.camPos=pos.clone();c3.camLook=look.clone();c3.shotKey=shotKey;c3.ghS=1;}
  else{const k=1-Math.exp(-(dt||16)/(sh.k==='putt'?300:flying?110:350));c3.camPos.lerp(pos,k);c3.camLook.lerp(look,k);}
  c3.cam.position.copy(c3.camPos);c3.cam.position.y=Math.max(c3.cam.position.y,gy(c3.camPos)+.9);c3.cam.lookAt(c3.camLook);
  const br=Math.max(.0215,c3.cam.position.distanceTo(bp)*(flying&&sh.k==='full'&&e<RL.cf?.0068:sh.k==='putt'?.0054:.0042)*(sh.holed&&cd<.5&&(landed||sh.k==='putt')?.86+.28*cd:1));c3.ball.scale.setScalar(br);const gb=gy(bp);if(c3.ball.position.y<gb+br&&!(ballLocal&&!flying&&!landed&&ballLocal.y>.03)){const l=onGreen&&(flying||landed||sh.k==='putt')?lieAt(h,[bp.x/C3K,-bp.z/C3K]):'';c3.ball.position.y=gb+br*(l==='green'||l==='fringe'?1.01:.94);}
  if(drop)c3.ball.position.y=gb+br-drop*1.2;
  c3Spin(bp,br,sh,flying);
  // soft contact shadows: under the ball wherever it is, and under his feet
  const up=Math.max(0,bp.y-gb),bs=br*3.3*(1+up*.12),gs=slopeOf(ud,bp.x,bp.z);c3.ballSh.visible=c3.ball.visible&&!fell;c3.ballSh.position.set(bp.x-br*.45*C3SUN[0]/C3SUN[1],gb+.003,bp.z-br*.45*C3SUN[2]/C3SUN[1]);c3.ballSh.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),new T3.Vector3(-gs[0],1,-gs[1]).normalize());c3.ballSh.scale.set(bs,1,bs);c3.ballSh.material.opacity=.75/(1+up*.16);
  const gv=!!(M&&M.rig.visible);c3.feet.visible=gv;if(gv){const f=M.rig.position;c3.feet.position.set(f.x,f.y+.012,f.z);c3.feet.rotation.y=M.rig.rotation.y;c3.feet.scale.set(1.15,1,.72);}
  // the sun's sharp shadow is kept to the golfer (or the flag once the ball is down); the trees' shadows are painted on the ground
  const fc=gv?from.clone().setY(gy(from)):pinG.clone(),sl=Math.hypot(...C3SUN);c3.sun.position.copy(fc).add(new T3.Vector3(...C3SUN).multiplyScalar(30/sl));c3.sun.target.position.copy(fc);c3.sun.target.updateMatrixWorld();
  // the flag flies with the day's wind
  {const w=windIn(A.cur.round),mph=w?w.mph:8,k=Math.min(1,mph/16),p=ud.flag.geometry.attributes.position,q=ud.fp;ud.flag.rotation.y=w?Math.PI/2-w.dir:0;for(let i=0;i<p.count;i++){const x=q[i*3],y=q[i*3+1];p.setXYZ(i,x*(.7+.3*k),y-(1-k)*x*.75+Math.sin(now3*6-x*9)*x*.05,Math.sin(now3*(4+5*k)-x*11+y*2)*x*.16);}p.needsUpdate=true;ud.flag.geometry.computeVertexNormals();}
  {const cp=c3.cam.position,ey=fromG.clone().add(U(1)),see=[[cp,flying||landed?bp:ey,1.1]];if(!flying&&!landed||flying&&bp.distanceTo(from)<25)see.push([cp,ey,1.1]);
    if(wFrom&&swingShot&&(moving&&(!flying||bp.distanceTo(from)<60)))see.push([ey,ey.clone().addScaledVector(dir,Math.min(70,from.distanceTo(to))),1.6]);
    if(flying&&wTo&&P.f>.45)see.push([cp,land,1.1]);c3Ghost(ud,see,c3.ghS?0:dt||16);c3.ghS=0;}
  c3Trees(ud);if(c3.gK!==shotKey&&addr){c3.gK=shotKey;c3Grass(ud,addr,from,onGreen?toPin:dir);}
  c3Fans(h,shotKey,from,to,addr,onGreen?toPin:dir);
  if(c3.fans&&c3.fans.me.count){// everyone follows the ball; a holed shot or one stuffed close gets a cheer, a drive in the fairway some applause
    const U1=c3.fans.U,en=landed?lieAt(h,sh.to):'',near=landed?dist(sh.to,h.pin):99,want=holedNow?1:landed&&A.phase!=='shot'&&sh.k!=='putt'?(near<4.5&&en==='green'?.85:full&&en==='fairway'&&(sh.n||si+1)===1?.45:en==='green'&&full?.45:0):0;
    c3.cheer=(c3.cheer||0)+(want-(c3.cheer||0))*(1-Math.exp(-(dt||16)/(want>(c3.cheer||0)?180:700)));U1.uCheer.value=c3.cheer;if(want)U1.uSpot.value.copy(holedNow?pinG:to);
    const b0=U1.uBall.value;if(b0.distanceTo(bp)>400||c3.fanB!==shotKey){if(!c3.fanB)b0.copy(bp);c3.fanB=shotKey;}b0.lerp(flying||landed?bp:from,1-Math.exp(-(dt||16)/220));}
  // a splash of turf, sand or water where the club or the ball meets the ground
  {const now=moving?A.t*shotDur(sh):shotDur(sh)+(A.w||0),t0=now-swingMs(sh),t1=t0-tfr*flightMs(sh),st=lieAt(h,sh.from),en=lieAt(h,RL.L),hit=full||sh.k==='chip';let ev=null;
    if(hit&&t1>=0&&t1<1100)ev={p:c3W(RL.L),a:t1,l:en,pw:full?1:.4};else if(RL.wet&&t1>900&&t0>=flightMs(sh)-120&&t0<flightMs(sh)+980)ev={p:to,a:t0-flightMs(sh)+120,l:'water',pw:.55};else if(hit&&t0>=0&&t0<900&&!/^Driver/.test(sh.text||''))ev={p:from,a:t0,l:st,pw:st==='sand'?1.5:.8,d:dir};
    if(ev&&ev.l==='water'&&ud.clf&&gy(ev.p)>C3WL+.1)ev.l='sand'; /* on the beach below the cliff */c3Puff(ev,gy);if((en==='water'||en==='ob'&&h.over)&&t1>0&&hit||RL.wet&&t0>=flightMs(sh)-60){c3.ball.visible=c3.ballSh.visible=false;}}
  c3Con(h);c3.rd.render(c3.scene,c3.cam);
  const c=cv.getContext('2d');c.drawImage(c3.cv,0,0,W,H);
  if(c3.fdT>0){const q=c3.fdT/FADE;c.save();c.globalAlpha=q*q*(3-2*q);c.drawImage(c3.fdC,0,0,W,H);c.restore();c3.fdT-=dt||16;}
  const u=Math.max(W/55,5);
  if(holedNow){c.save();c.font=`700 ${Math.round(u*1.8)}px 'Barlow Condensed','Arial Narrow',sans-serif`;c.textAlign='center';c.lineWidth=u*.35;c.strokeStyle='rgba(16,32,26,.9)';c.fillStyle='#fff';c.strokeText('IN THE HOLE',W/2,H*.3);c.fillText('IN THE HOLE',W/2,H*.3);c.restore();}
  // how far it has gone, beside the ball
  if((flying||A.phase==='wait')&&!holedNow&&swingShot){const q=bp.clone().project(c3.cam);if(q.z<1)drawGone(c,W,H,(q.x+1)/2*W,(1-q.y)/2*H,u,goneTxt(sh,flying?e:1));}
  A.panel={sh,P,live:moving,col:gcol,u,who:wg,noSwing:true};return true;}
function drawMap(dt,cvx){
  const A=ui.anim,cv=cvx||document.getElementById('cv');if(!cv||!A.h)return;const c=cv.getContext('2d'),W=cv.width,H=cv.height,h=A.h,shots=A.cur.shots,sh=shots[Math.min(A.si,shots.length-1)];
  const moving=A.phase==='shot',P=moving?shotPhase(sh,A.t):{sw:1,f:1},e=pathF(sh,P.f),ball=moving?shotAt(sh,e):sh.to;
  const tgt=camFor(A,dist(moving?sh.from:sh.to,h.green)<=52,cv);
  if(!A.cam)A.cam=tgt;else{const k=1-Math.exp(-(dt||16)/260);A.cam={x:A.cam.x+(tgt.x-A.cam.x)*k,y:A.cam.y+(tgt.y-A.cam.y)*k,s:A.cam.s+(tgt.s-A.cam.s)*k};}
  const cam=A.cam,X=x=>(x-cam.x)*cam.s+W/2,Y=y=>H/2-(y-cam.y)*cam.s,Sc=cam.s;
  drawCourse(c,W,H,h,X,Y,Sc);
  const px=X(h.pin[0]),py=Y(h.pin[1]),u=Math.max(W/55,5);
  const holed=!!sh.holed,sunk=holed&&!moving,hw=sunk?(A.phase==='wait'?A.w/1000:1):0;
  c.fillStyle='#10201a';c.beginPath();c.arc(px,py,Math.max(2.5,.45*Sc),0,6.3);c.fill();
  if(sunk&&hw<1){c.strokeStyle=`rgba(255,255,255,${1-hw})`;c.lineWidth=Math.max(2,u*.22);c.beginPath();c.arc(px,py,u*(.6+hw*3.2),0,6.3);c.stroke();
    c.strokeStyle=`rgba(227,180,32,${1-hw})`;c.beginPath();c.arc(px,py,u*(.3+hw*1.8),0,6.3);c.stroke();}
  c.strokeStyle='#10201a';c.lineWidth=Math.max(1.5,u*.14);c.beginPath();c.moveTo(px,py);c.lineTo(px,py-u*2.2);c.stroke();
  c.fillStyle='#e3b420';c.beginPath();c.moveTo(px,py-u*2.2);c.lineTo(px+u*1.3,py-u*1.75);c.lineTo(px,py-u*1.3);c.fill();
  const hid=sh.by||ui.watch,wg=(D.golfers.find(g=>g.id===hid)||(ui.board&&(ui.board.players||[]).find(p=>p.id===hid))||{}),LK=wearOf(wg),gcol=LK.shirt;
  for(const s of A.trail)drawTracer(c,X,Y,Sc,H,u,s,1,s.n?wearOf(whoIs(s.by)).tracer:LK.tracer,false);
  {const L=conLine(h);if(L.length){c.strokeStyle='#ffd23f';c.lineWidth=Math.max(1.5,u*.2);c.beginPath();let up=true;for(const p of L){if(!p){up=true;continue;}up?c.moveTo(X(p[0]),Y(p[1])):c.lineTo(X(p[0]),Y(p[1]));up=false;}c.stroke();}}
  for(const b of restBalls(A)){c.fillStyle='#fff';c.strokeStyle='#10201a';c.lineWidth=Math.max(1,u*.12);c.beginPath();c.arc(X(b[0]),Y(b[1]),u*.36,0,6.3);c.fill();c.stroke();}
  if(moving){drawTracer(c,X,Y,Sc,H,u,sh,e,LK.tracer,true,LK.custom);drawGolfer(c,X,Y,u,sh,swingT(P,true),gcol,P.f<.35?1:Math.max(0,1-(P.f-.35)/.3));}
  A.panel={sh,P,live:moving,col:gcol,u,who:wg};
  if(sunk){if(hw<1){c.fillStyle=`rgba(255,255,255,${Math.min(1,2.2*(1-hw))})`;c.font=`700 ${Math.round(u*1.5)}px 'Barlow Condensed','Arial Narrow',sans-serif`;c.textAlign='center';
      c.strokeStyle=`rgba(16,32,26,${Math.min(1,2.2*(1-hw))})`;c.lineWidth=u*.3;const ty=Math.max(u*2,py-u*3.4-hw*u);c.strokeText('IN THE HOLE',px,ty);c.fillText('IN THE HOLE',px,ty);}
    return;}
  const lift=moving?shotLift(sh,e,Sc,H):0,air=lift?lift/Math.max(1,H*.13):0;
  const drop=holed&&P.f>.88?Math.max(0,1-(P.f-.88)/.12):1,br=u*.42*(1+air*.9)*drop;
  const bx=X(ball[0]),by=Y(ball[1]);if(br<=.2)return;
  const mineG=D.golfers.find(g=>g.id===ui.watch);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+lift*.3,by+u*.12,br,br*.6,0,0,6.3);c.fill();
  c.fillStyle='#fff';c.strokeStyle=gcol;c.lineWidth=Math.max(1.5,u*.16);c.beginPath();c.arc(bx,by-lift,br,0,6.3);c.fill();c.stroke();
  if((moving&&P.f>0||A.phase==='wait')&&!holed)drawGone(c,W,H,bx,by-lift,u,goneTxt(sh,moving?e:1));
}

/* ---------- the guide: how Range Rat works ---------- */
// "19 · So" for college, "Age 34" otherwise
const ageTag=(yr,tour)=>yr?`<small class="age">${isCol(tour)?`${ageOf(yr)} · ${CLS[yr-Y.col]||''}`:`Age ${ageOf(yr)}`}</small>`:'';
function guideHTML(){const s=S(),ev=Math.round(2*s.round_min+2*Math.max(s.round_min,s.late_min)),Z=Math.round(FIELD*.2),cy=s.coach_age_yr,ca=ageOf(cy);
  const stage=(cls,name,yrs,ages,body)=>`<div class="gstage ${cls}"><div class="ghead"><b>${name}</b><span>${yrs}</span><span class="gage">${ages}</span></div><div class="gbody">${body}</div></div>`;
  return `<section class="intro"><p class="eyebrow">How it works</p><h1>The game in five minutes</h1><p class="lede">Range Rat is a golf management game. You never hit a shot. You sign young golfers, decide how they train, pick their events and watch them play on the clock alongside everyone else's golfers. Each golfer has hidden ceilings, a temperament and good and bad days, so no two careers go the same way.</p>${D.me?'':'<button class="btn sm" data-act="go" data-v="auth">← Back to sign in</button>'}</section>

<section class="sec gsec"><h2>Time in Range Rat</h2>
<div class="gfacts">
 <div><b>1 week</b><span>One season, Monday to Sunday. Every golfer turns a year older each Monday.</span></div>
 <div><b>Mon–Sat</b><span>A qualifying event every night on every tour, 6 to 10pm New York time.</span></div>
 <div><b>Sunday</b><span>The Finale: bigger purse, more points. Then the season closes at midnight.</span></div>
 <div><b>~${ev} min</b><span>One event: four rounds, a hole every ${Math.round(s.round_min*60/18)} seconds (${Math.round(Math.max(s.round_min,s.late_min)*60/18)} after the cut, when golfers play in twos), live for everyone at once. A tie for first goes to a playoff.</span></div>
</div>
<p>A full career is ${Y.last} seasons (age 15 to 59), about ten and a half months of real time. Every night at midnight New York time each golfer gets new range sessions and a fresh allowance of ${S().daily_events??5} quick events (Quick-Fire, daily special and Team events; tour events don't count), and coaches open their diaries for the next day.</p></section>

<section class="sec gsec"><h2>The life of a golfer</h2><p class="muted">One season is one year of his life, so he ages a year every week.</p>
<div class="gline">
${stage('jr','Junior','Seasons 1 to 3','Ages 15 to 17',`<p>Every golfer you sign (${fmt$(s.recruit_cost)}) starts at 15 on the <b>Junior Tour</b>. You get a first look and 3 more for free; after that, 3 more looks cost ${fmt$(s.scout_pack_cost??10000)}, then ${fmt$(2*(s.scout_pack_cost??10000))}, then ${fmt$(3*(s.scout_pack_cost??10000))} and so on, until you sign one. Juniors can't be sold, and another manager has to accept one you send them. Junior events are free to enter and pay small purses, but what really counts is his <b>ranking</b>: it decides how much the colleges will offer him.</p>`)}
${stage('rec','Recruiting','End of season 3','Age 18',`<p>When he turns 18 <b>every school that wants him</b> makes an offer, each with an <b>NIL payment</b> that goes straight into your bank. The best juniors (high ranking, wins, strong ratings) hear from nearly all 48 schools and get far bigger offers; an ordinary one hears from a handful, and everyone gets at least three. The richest schools chase them hardest and pay the most, to keep winning. It's still your call: a school only gets him if you pick it. Each school has ${TM_CAP} places; if one is full, a computer player makes way. Pick one on his Roster page; if you don't within 2 days, he takes the best.</p>`)}
${stage('col','College','Seasons 4 to 7','Ages 18 to 21',`<p>He plays for the school he signed with, freshman to senior year. If it isn't working out, he can enter the <b>transfer portal</b> from his second year: every school that wants him can bid for 24 hours, with NIL money: nearly all of them for a star, a few for an ordinary player. The richest go hardest after the best players, and he takes an offer or stays. It's open Monday to Friday, once a season, and he can change schools twice in all. Every tournament has <b>two leaderboards</b>: individuals, and teams. Each school sends its best five and the best four scores count each round, so golfers from different managers can be teammates. College events are 54 holes with no cut, and Sunday's <b>National Championship</b> is 72 holes for the top ${TM_N} schools and the 6 best other individuals.</p><p>The top five teams share a team purse, split between the golfers who played. Winning also grows a school's <b>NIL fund</b>, so it can offer the next class of juniors more.</p><p>When his senior year ends, the top ${Z} in the collegiate standings turn pro on the <b>${TOURS.p2.name}</b>. Everyone else starts on the <b>${TOURS.p3.name}</b>.</p>`)}
${stage('pro','Professional',`Seasons ${Y.pro} to ${Y.sen-1}`,'Ages 22 to 49',`<p>Three tours, from bottom to top: <b>${TOURS.p3.name}</b>, <b>${TOURS.p2.name}</b> and <b>${TOURS.p1.name}</b>. At the end of every season the top ${Z} in the standings are promoted a tour and the bottom ${Z} are relegated.</p><p>From about age 40 his power and driving accuracy slowly start to fade.</p>`)}
${stage('sen','Senior',`Seasons ${Y.sen} to ${Y.last}`,'Ages 50 to 59',`<p>At 50 he moves to the senior game. Golfers coming off the ${TOURS.p1.name}, and the top ${Z} from the ${TOURS.p2.name}, start on the <b>${TOURS.c1.name}</b>. Everyone else starts on the <b>${TOURS.c2.name}</b>. The same promotion and relegation applies between the two.</p><p>His short game and irons now fade a little each season too.</p>`)}
${stage('ret','Retirement',`After season ${Y.last}`,'Age 60',`<p>At 60 he must retire, and opens a coaching practice. You can also retire him early, any time from age ${ca} (season ${cy}).</p>`)}
</div>
<div class="scroll"><table class="tbl gtable"><thead><tr><th>Tour</th><th>Level</th><th class="num">Usual purse</th><th class="num">Entry fee</th></tr></thead><tbody>
${['jr','col0','p3','p2','p1','c2','c1'].map(t=>`<tr><td>${TOURS[t].name}</td><td class="small">${{jr:'Ages 15–17',col0:'Ages 18–21',p3:'Pro, bottom',p2:'Pro, middle',p1:'Pro, top',c2:'Senior, lower',c1:'Senior, top'}[t]}</td><td class="num">${fmt$(TOURS[t].purse*s.purse_mult)}</td><td class="num">${TOURS[t].fee?fmt$(TOURS[t].fee*s.fee_mult):'Free'}</td></tr>`).join('')}
</tbody></table></div><p class="muted small">The Premier Tour plays a <b>major</b> each Wednesday, rotating through four, each on a course used for nothing else: ${MAJORS.map(n=>`${n} at ${COURSES[MAJOR_AT[n]].name}`).join(', ')}; and the Sunday Finale, always at Cormorant Cliffs, closes the season. Both pay far more than a standard event; smaller events pay less. The record books count majors and Finale wins separately.</p></section>

<section class="sec gsec"><h2>Training</h2>
<p>Each golfer gets <b>${s.sessions_per_day} range session${s.sessions_per_day>1?'s':''} a day</b>. A <b>drill</b> works one skill hard; a <b>general session</b> lifts a whole area (short game, irons, long game or the mental side) a little.${s.train_fatigue>0||s.event_fatigue>0?' A day off restores stamina.':''}</p>
<p>Every skill has a hidden <b>ceiling</b>. The scouts' grades, A down to F, hint at it, and gains shrink as he gets close.${s.rust_per_day>0?" Areas he doesn't work on get slightly rusty each day.":''}${s.train_fatigue>0||s.event_fatigue>0?' Tired golfers train and play worse, and every event costs some stamina.':' Golfers never get tired: training and events cost no stamina.'}</p>
<p><b>Standing orders</b> spend a session he didn't use by midnight, so a golfer keeps improving even on days you don't log in. Set them for everyone at once under Auto train on the Roster page.</p></section>

<section class="sec gsec"><h2>What each skill does</h2><p class="muted">Ratings run up to 99. Green is 75 and up, yellow 60 to 74, red 59 and below.</p><div class="gskills"><div><h3>Short game</h3><dl><dt>Full wedges</dt><dd>Sharper approaches from inside about 125 yards.</dd><dt>Pitches</dt><dd>Gets it close from 20 to 45 yards out.</dd><dt>Chips</dt><dd>Saves strokes when he misses a green.</dd><dt>Bunker shots</dt><dd>Gets him out of greenside sand and near the hole.</dd><dt>Short putts</dt><dd>Holes the ones inside ten feet.</dd><dt>Lag putts</dt><dd>Leaves long putts close, so fewer three-putts.</dd></dl></div><div><h3>Irons</h3><dl><dt>Accuracy</dt><dd>Keeps approach shots on line with the flag.</dd><dt>Distance control</dt><dd>Finishes approaches pin-high instead of short or long.</dd><dt>Wind performance</dt><dd>Holds his iron shots steady when it blows.</dd></dl></div><div><h3>Long game</h3><dl><dt>Power</dt><dd>More yards off the tee, so shorter clubs into greens.</dd><dt>Accuracy</dt><dd>Finds more fairways and stays out of trouble.</dd></dl></div><div><h3>Miscellaneous</h3><dl><dt>Mental game</dt><dd>Keeps a bad hole from turning into a bad round.</dd><dt>Momentum</dt><dd>Lets a good run grow into a hot streak.</dd><dt>Wind performance</dt><dd>Helps his driver, wedges and touch shots when it\u2019s windy.</dd><dt>Attitude</dt><dd>Helps him bounce back and get more out of the range.</dd><dt>Clutchness</dt><dd>Raises his game under pressure, late on Sunday and on the cut line.</dd><dt>Intelligence</dt><dd>Better decisions: when to attack, when to play safe and which club to hit.</dd></dl></div></div></section>
<section class="sec gsec"><h2>Hidden traits</h2><p>Every golfer also has two traits you can’t see on his card. You learn them by watching him play.</p><ul><li><b>Best time of day.</b> Each golfer plays his best in the morning, midday or afternoon. In his best tee-time slot he gets a solid boost; in his worst he takes a noticeable hit.</li><li><b>Aggression.</b> Some golfers are bold by nature and go at pins; others play it safe. A high Intelligence rating tones this down, so a smart golfer still picks his spots.</li></ul></section>

<section class="sec gsec"><h2>Events</h2>
<p>Enter golfers by hand, or set an automatic rule for each one (every event, or only the big ones). Entries close <b>${s.deadline_min} minutes</b> before the start, then the field is set: managers' golfers first, then tour regulars, ${FIELD} in all.</p>
<p>Four rounds (college events have their own format, above). After two, the top ${CUT} and ties make the <b>cut</b>. Finishing positions earn prize money and <b>season points</b>. After Sunday's Finale the standings decide promotion and relegation and pay a bonus to the leaders: half a standard purse for the winner, then smaller bonuses down to the top ${Z}.</p>
<p><b>World Team Cup.</b> Every Saturday night the Premier Tour stops for country against country: 32 teams of four in a knockout bracket, with a different game in every round: one on one, alternate shot, a scramble, a birdie race and, in the final, the lowest score. Win and you go through. Each country's best four are called up automatically, for free, and split the prize. The purse is ${fmt$(s.cup_purse)} every week. The Cup itself is decided over three events, one each season: the points add up, and the nation on top after the third is champion. Everyone who played for it shares a ${fmt$(s.cup_bonus)} winners' bonus. The overall standings are on the Standings page.</p>
<p><b>Team Match Play</b> runs alongside them: ${s.tm_size===2?'two':s.tm_size} of your golfers from one level make a team and play best ball (each hole the team's lowest score counts), nine holes a match, knockout between teams. Computer regulars fill any empty places. One fee per team, from ${fmt$(s.tm_fee_jr)} for juniors up to ${fmt$(s.tm_fee_p1)} on the Premier Tour; and you can enter as many teams as you have golfers for. If only your teams enter, each plays a computer team and the house matches the fee, so a win doubles it.</p>
<p><b>Holes in one.</b> Any hole in one by a manager's golfer, in a tour event or a Match Play, earns a ${fmt$(s.ace_bonus)} bonus. In a Quick-Fire Open it's worth ${fmt$(s.qf_ace)}.</p>
<p><b>Closest to the pin and longest drive.</b> In the Sunday Shootout, the two longest par 3s and two par 5s each round pay the best tee shot ${fmt$(s.con_bonus)} (${fmt$(s.con_bonus_jr)} for juniors, ${fmt$(s.con_bonus_col)} in college). It has to finish on the green, or in the fairway for the longest drive.</p>
<p><b>Quick-Fire Opens</b> run every ${s.qf_every_min} minutes, all day, one for each level: juniors, college, each pro tour and each senior tour. They're two rounds with no cut and cost ${fmt$(s.qf_fee)} to enter. Each pot is scaled like its main tour, from ${fmt$(qfBase('jr'))} for juniors and ${fmt$(qfBase('col'))} for college up to ${fmt$(qfBase('p1'))} on the ${TOURS.p1.name}, and grows with every entry, and the top third of the field get paid. There are bonuses for most greens hit, most up and downs (on the green from 40 yards or closer, then one putt), the long drive and holes in one, for managers' golfers only. They don't tire golfers or count toward their career.</p>
<p><b>Match Play</b> runs alongside them, one bracket per level: head to head over nine holes, with sudden death if it's tied, and the winner moves on until one golfer is left. Only managers' golfers play, and it needs at least two rosters to go ahead. Entry costs more the higher the level, from ${fmt$(s.mp_fee_jr)} for juniors to ${fmt$(s.mp_fee_p1)} on the Premier Tour, and the pot is made up of the entry fees. The champion takes 40%, the runner-up 20%, and the semifinalists and quarterfinalists share the rest.</p></section>

<section class="sec gsec"><h2>The tour regulars</h2>
<p>The computer golfers who fill the fields live careers of their own. Juniors and college players move up a class each season and improve as they go; the best junior seniors become college freshmen, and graduating college seniors turn pro, the top ${Math.round(FIELD*.2)} on the Challenger Tour and the rest on the Mini Tour.</p>
<p>Computer pros get a little better in their first few years, then hold steady, and from 40 they start to slip, like everyone else. They're promoted and relegated on the standings, move to the senior tours at 50 and retire at 60, like everyone else. Only as many college graduates turn pro as there's room for; the others give up the game. A dominant veteran won't stay on top forever.</p>
</section>
<section class="sec gsec"><h2>Retirement and coaching</h2>
<p>A retired golfer becomes a <b>coach</b> rated in four areas: short game, irons, long game and the head. Each area starts from his own rating there, without clubs or caddy. Luck then moves it up or down, by up to about 8 points for an area in the 60s, 6 in the 70s, 4 in the 80s and 2 in the 90s. The better he played overall, the higher his floor: a former ${TOURS.p1.name} winner is never a bad coach. Coaches can be bought and sold on the transfer market too: list yours from his page, and a few computer coaches are always for sale. A coach is priced on his coaching ratings, well below a player, since he'll never compete again.</p>
<div class="gfacts">
 <div><b>×${s.coach_max}</b><span>The most a great coach multiplies a range session by, in his best area.</span></div>
 <div><b>${s.lessons_per_day} a day</b><span>Lessons each coach gives, shared across every manager. Good coaches book up.</span></div>
 <div><b>Free</b><span>Lessons from your own retired golfers, for your own roster.</span></div>
 <div><b>You set it</b><span>The fee other managers pay to book your coaches. Other managers book him for their golfers' sessions, and the fees come to you.</span></div>
</div>
<p>Pick a coach for any golfer on his Roster page. Booking is per session: if the coach is full that day, your golfer trains alone.</p></section>

<section class="sec gsec"><h2>Money and the market</h2>
<p>New rosters start with ${fmt$(s.start_cash)} and a free first golfer, and can hold up to ${s.max_jr??5} juniors and ${s.max_col??5} college golfers; pros and seniors are unlimited. Signing a junior costs ${fmt$(s.recruit_cost)}. Money comes from prize money, season bonuses, NIL deals, coaching fees and sales. It goes on signings, entry fees, lessons and equipment (${EQC.map(fmt$).join(', ')} for each upgrade). There are three sets of clubs (wedges and putter, irons, driver and woods), each worth 1.5 rating points per level on those shots (new woods add power too, about a yard and a half a level), and a caddy: Beginner, Advanced or Expert, at the same prices. A caddy steadies the mental game, as if each level added 1.5 to course management, mental, clutch, attitude and momentum while he plays. No shot is ever played better than 99, so past that, clubs only make up for a bad day.</p>
<p>Anyone from college freshman up can be sold: list a golfer at your price for other managers and rival coaches, or take a quick sale at about 60% of his market value. Golfers you sell keep playing, so you'll meet them in the field.</p></section>
<section class="sec gsec"><h2>The rival rosters</h2><p>Sixteen computer-run rosters own the tour regulars. Each has its own style, shops for what its roster is missing, and puts golfers up for sale that don't suit it: veterans, golfers having a poor season and, early in a season, golfers who were just relegated. Prices on unsold golfers come down over time.</p>
<p>Deals take a few rounds. Make an offer and they may counter; offer again and they'll come down part of the way, until they say it's their last word. Push past that and they can walk away. When they bid for your golfers you can ask for more, and some will come up to meet you. They bid hardest after a big finish and at the start of a season, and some want an answer within two hours.</p>
<p>They remember you. Deals done make them friendlier on price; turning them down or lowballing them cools them off, and a roster you turn down three times in a row leaves your golfers alone for a few days.</p>
<div class="rstyles">${Object.entries(RSTY).map(([k,[l,d]])=>`<div><b>${l}</b><span class="muted small">${d}</span><span class="small">${Object.keys(RIVAL_STY).filter(n=>RIVAL_STY[n]===k).map(esc).join(', ')}</span></div>`).join('')}</div></section>
<section class="sec"><p class="small"><button class="linkbtn" data-act="go" data-v="terms">Terms of Use</button>: the rules of the game, including the Store.</p></section>`;}

/* ---------- season money: the bonus ladder, the race for it, last season's results, college offers ---------- */
const ordS=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
// the season bonus for a finishing place (managers' golfers only; the same rule the season rollover pays)
const seasonBonus=(t,rank)=>{const f=rank===1?.5:rank<=5?.2:rank<=10?.1:rank<=ZONE?.04:0;return Math.round(((T(t)||{}).purse||0)*(S().purse_mult||1)*f);};
// bonuses are paid at midnight New York time after Sunday's Finale
function seasonPayAt(){const e=D.world&&D.world.season_end;if(!e)return null;const d=new Date(Date.parse(e+'T12:00:00Z')),edt=/EDT/.test(d.toLocaleString('en-US',{timeZone:'America/New_York',timeZoneName:'short'}));return new Date(Date.parse(e+'T00:00:00Z')+864e5+(edt?4:5)*36e5).toISOString();}
function bonusLadder(t){const steps=[[1,'1st'],[5,'2nd–5th'],[10,'6th–10th'],[ZONE,`11th–${ordS(ZONE)}`]];
  return `<div class="bladder"><span class="bl-h">Season bonuses · ${esc(T(t).name)}</span>${steps.map(([r,l])=>`<span class="bl-s"><small>${l}</small><b>${fmt$(seasonBonus(t,r))}</b></span>`).join('')}</div>`;}
async function loadRace(force){const season=D.world?D.world.season:1,act=mine();if(!act.length)return;
  if(!force&&ui.race&&ui.race.season===season&&Date.now()-ui.race.at<120000)return;if(ui.raceLoading)return;ui.raceLoading=true;
  const tours=[...new Set(act.map(g=>g.tour))];
  try{const {data}=await SB.from('standings').select('golfer_id,pts,tour').eq('season',season).in('tour',tours).limit(3000);ui.race={at:Date.now(),season,rows:data||[]};}catch(e){ui.race={at:Date.now(),season,rows:[]};}
  ui.raceLoading=false;if(['stable','standings','news'].includes(ui.view))render();}
// where each of your golfers stands right now, and what that's worth
function raceRows(){if(!ui.race)return null;return mine().map(g=>{const rows=ui.race.rows.filter(r=>r.tour===g.tour),me=rows.find(r=>r.golfer_id===g.id),pts=me?me.pts:0,rank=1+rows.filter(r=>r.pts>pts).length,n=Math.max(rows.length,rank);
  const col=isCol(g.tour),y=g.yr;let out='';
  if(y===2)out=`Turns 18: college offers`;else if(col&&y===6)out=rank<=ZONE?'Turns pro on the Challenger Tour':'Turns pro on the Mini Tour';else if(y===22)out='Moves to the senior game';else if(UP[g.tour]&&rank<=ZONE)out=`Promotion zone (${T(UP[g.tour]).name})`;else if(DOWN[g.tour]&&rank>n-ZONE&&n>=FIELD*.8)out=`Relegation zone`;
  return {g,pts,rank,n,bonus:pts>0?seasonBonus(g.tour,rank):0,out};}).sort((a,b)=>b.bonus-a.bonus||a.rank-b.rank);}
function raceHTML(){loadRace();const R=raceRows(),pay=seasonPayAt();if(!mine().length)return '';
  const tot=R?R.reduce((a,r)=>a+r.bonus,0):0;
  return `<section class="sec race"><div class="race-h"><h2>Season bonus race</h2><span class="race-t">${R?`<b>${fmt$(tot)}</b> if the season ended now`:'Loading…'}${pay?` · paid in ${until(pay)}`:''}</span></div>
  ${R?`<div class="scroll"><table class="tbl"><thead><tr><th>Golfer</th><th class="num">Place</th><th class="num">Bonus</th><th class="num">Points</th><th>Tour</th><th>Next season</th></tr></thead><tbody>${R.map(r=>`<tr><td><button class="linkbtn" data-act="golfer" data-v="${r.g.id}">${flagHTML(r.g.country)}${esc(r.g.name)}</button></td><td class="num">${r.pts>0?`${ordS(r.rank)} <span class="muted small">of ${r.n}</span>`:'<span class="muted">–</span>'}</td><td class="num">${r.bonus?`<b class="money">${fmt$(r.bonus)}</b>`:'<span class="muted">–</span>'}</td><td class="num">${fmtPts(r.pts)}</td><td class="small">${esc(isCol(r.g.tour)?'College':T(r.g.tour).name)}</td><td class="small">${esc(r.out)}</td></tr>`).join('')}</tbody></table></div>`:''}
  <p class="muted small">Bonuses go to the top ${ZONE} on each tour (managed golfers): 1st gets half the tour's event purse, 2nd–5th a fifth, 6th–10th a tenth, 11th–${ordS(ZONE)} 4%.</p></section>`;}
async function loadRecap(){const season=D.world?D.world.season:1;if(season<2||!D.world||!D.world.season_start)return;if(ui.recap&&ui.recap.season===season||ui.recapLoading)return;ui.recapLoading=true;
  const since=new Date(Date.parse(D.world.season_start+'T00:00:00Z')-2*864e5).toISOString();
  try{const {data}=await SB.from('ledger').select('amount,kind,note,at').in('kind',['bonus','nil']).gte('at',since).order('at',{ascending:true}).limit(300);ui.recap={season,led:data||[]};}catch(e){ui.recap={season,led:[]};}
  ui.recapLoading=false;if(['stable','news'].includes(ui.view))render();}
// last season, golfer by golfer: where he finished, what it paid, where he's playing now
function recapRows(){const season=D.world?D.world.season:1,prev=season-1;if(!ui.recap)return null;const led=ui.recap.led;
  return D.golfers.map(g=>{const e=(g.seasons||[]).find(s=>s.gs===prev);if(!e)return null;
    const bl=led.find(l=>l.kind==='bonus'&&l.note.startsWith(g.name+': season bonus')),bonus=e.bonus!=null?e.bonus:bl?bl.amount:0,nl=led.find(l=>l.kind==='nil'&&l.note.startsWith(g.name+':'));
    let next;if(g.retired)next='Retired: now coaching';else if(g.tour===e.tour)next=isCol(g.tour)?`Back for his ${(classOf(g.yr)||'').toLowerCase()} year`:`Stays on the ${T(g.tour).name}`;else if(UP[e.tour]===g.tour)next=`Promoted to the ${T(g.tour).name}`;else if(DOWN[e.tour]===g.tour)next=`Relegated to the ${T(g.tour).name}`;else if(isCol(g.tour))next=g.college?`Plays for ${g.college}`:'Off to college';else next=`Now on the ${T(g.tour).name}`;
    return {g,e,bonus,nil:nl?nl.amount:0,nilNote:nl?nl.note.split('NIL deal with ')[1]||'':'',next};}).filter(Boolean).sort((a,b)=>a.e.rank-b.e.rank);}
function recapHTML(hero){loadRecap();if(!ui.rcList)loadRecaps();const R=recapRows(),season=D.world?D.world.season:1;if(!R||!R.length)return '';
  const tb=R.reduce((a,r)=>a+r.bonus,0),tn=R.reduce((a,r)=>a+r.nil,0);
  return `<section class="sec recap${hero?' hero':''}"><div class="race-h"><h2>Season ${season-1} final results</h2>${ui.rcList&&ui.rcList[0]===season-1?`<button class="btn sm primary" data-act="go" data-v="recap">Full recap</button>`:''}${hero?`<button class="btn sm" data-act="recapX" aria-label="Hide last season's results">Got it</button>`:''}</div>
  <div class="lstats"><div><b class="money">${fmt$(tb)}</b><span>Season bonuses</span></div><div><b class="money">${fmt$(tn)}</b><span>NIL deals</span></div><div><b>${R.filter(r=>r.e.rank===1&&r.e.pts>0).length}</b><span>Season titles</span></div></div>
  <div class="recap-list">${R.map(r=>`<div class="rc"><div class="rc-place"><b>${r.e.pts>0?ordS(r.e.rank):'–'}</b><span>${esc(isCol(r.e.tour)?'College':T(r.e.tour).name)}</span></div><div class="rc-who"><button class="linkbtn" data-act="golfer" data-v="${r.g.id}">${flagHTML(r.g.country)}${esc(r.g.name)}</button><span class="small muted">${fmtPts(r.e.pts)} pts · ${r.e.wins||0} win${r.e.wins===1?'':'s'} · ${fmt$(r.e.earn||0)} earned</span><span class="small">${esc(r.next)}</span></div><div class="rc-pay">${r.bonus?`<div><b class="money">+${fmt$(r.bonus)}</b><span>season bonus</span></div>`:''}${r.nil?`<div><b class="money">+${fmt$(r.nil)}</b><span>NIL${r.nilNote?' · '+esc(r.nilNote):''}</span></div>`:''}</div></div>`).join('')}</div></section>`;}
// college offers waiting: the biggest call to action in the game until it's answered
/* the transfer portal (rules in _shared/college.ts, checked again by the server) */
const inTP=g=>!!(g.offers&&g.offers.tp),tpUsed=g=>g.xfer&&g.xfer.n||0,offTag=g=>!g.offers?'':`<span class="tag hot">${inTP(g)?`In the transfer portal: ${g.offers.list.length} offer${g.offers.list.length===1?'':'s'}`:'College offers waiting'}</span>`;
function tpNo(g){const d=new Date(etDay(Date.now())+'T12:00:00Z').getUTCDay();return g.yr<=4?'He can use the transfer portal from his second year.':tpUsed(g)>=2?'He has used both of his transfers.':g.xfer&&g.xfer.s===(D.world?D.world.season:1)?'He has already been in the transfer portal this season.':d===0||d===6?'The transfer portal is open Monday to Friday.':null;}
function tpAsk(g){if(g.offers||g.manager_id!==D.user.id)return '';const no=tpNo(g),log=g.xfer&&g.xfer.log||[],hist=log.length?`<p class="muted small">Transfers: ${log.map(x=>`${esc(x.from)} to ${esc(x.to)} (season ${x.s})`).join(', ')}.</p>`:'';
  if(no)return `<p class="muted small">${no}</p>${hist}`;
  return `${ui.tpAsk===g.id?`<div class="tpask"><p><b>Put ${esc(g.name)} in the transfer portal?</b> Other schools can bid for him for 24 hours. He keeps playing for ${esc(g.college)} until you accept an offer, and he can stay if you don't like them. It's one trip a season.</p><div class="row" style="justify-content:flex-start"><button class="btn primary sm" data-act="tpIn" ${ui.busy?'disabled':''}>Enter the portal</button><button class="btn sm" data-act="tpAsk" data-v="">Not now</button></div></div>`:`<div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="tpAsk" data-v="${g.id}">Enter the transfer portal</button><span class="muted small">${2-tpUsed(g)} of 2 transfers left</span></div>`}${hist}`;}
// every school that wants him, in one list: the first eight, then Show all. Choosing takes two taps, so a slip while scrolling can't sign him
const OFS={nil:['Most money',(a,b)=>b.nil-a.nil],rank:['Best ranked schools',(a,b)=>(a.rank||99)-(b.rank||99)||b.nil-a.nil],no:['Where he would play highest',(a,b)=>(a.no||99)-(b.no||99)||b.nil-a.nil]};
function offList(g,L,verb){const k=OFS[ui.ofs]?ui.ofs:'nil',A=[...L].sort(OFS[k][1]),n=8,all=ui.ofAll===g.id||A.length<=n+1,S=all?A:A.slice(0,n);
  return `${A.length>3?`<div class="pfil"><label for="ofs">Sort by</label><select id="ofs" data-change="ofs">${Object.entries(OFS).map(([v,[t]])=>`<option value="${v}"${v===k?' selected':''}>${t}</option>`).join('')}</select></div>`:''}<div class="oflist">${S.map(x=>{const on=ui.ofPick===g.id+'|'+x.college;return `<div class="ofrow${on?' on':''}">${scShirt(x.college)}<div class="of-t"><b>${schoolBtn(x.college)}</b><span class="small muted">${[x.rank?`Ranked ${ordS(x.rank)}`:'Unranked',x.no?`No. ${x.no} there, ${x.no<=5?'in':'not in'} the five`:''].filter(Boolean).join(' · ')}</span></div><div class="of-r"><b class="money">${fmt$(x.nil)}</b>${on?'':`<button class="btn sm" data-act="ofPick" data-v="${esc(x.college)}">Choose</button>`}</div>${on?`<div class="of-ok"><span>${verb} to ${esc(x.college)} for ${fmt$(x.nil)}?</span><button class="btn primary sm" data-act="commit" data-v="${esc(x.college)}" ${ui.busy?'disabled':''}>Yes, ${verb.toLowerCase()}</button><button class="btn sm" data-act="ofPick" data-v="">Not yet</button></div>`:''}</div>`;}).join('')}</div>${all?'':`<div class="row" style="justify-content:flex-start;margin-top:8px"><button class="btn sm" data-act="ofAll">Show all ${A.length} schools</button></div>`}`;}
const offTop=L=>{const A=[...L].sort((a,b)=>b.nil-a.nil),n=A.length===4?4:3;return A.slice(0,n).map(o=>`${esc(o.college)} ${fmt$(o.nil)}`).join(' · ')+(A.length>n?` and ${A.length-n} more`:'');};
function tpHTML(g){const L=g.offers.list||[],o=g.offers;
  return `<section class="sec offers"><h2>Transfer portal</h2><p>${L.length?`${L.length} school${L.length===1?' wants':'s want'} ${esc(g.name)}.`:'No offers yet.'} ${o.next?'More schools can still come in, and the ones already in can raise.':'The bidding is done.'} Pick one within <b>${until(o.end)}</b>, or he stays at ${esc(g.college)}. He moves straight away, and has ${2-tpUsed(g)} of 2 transfers left.</p>${offList(g,L,'Transfer')}<div class="row" style="justify-content:flex-start;margin-top:10px"><button class="btn sm" data-act="tpOut" ${ui.busy?'disabled':''}>Stay at ${esc(g.college)}</button></div>${flash()}</section>`;}
function offersBanner(){const w=mine().filter(g=>g.offers&&g.offers.list&&g.offers.list.length);if(!w.length)return '';
  return `<section class="sec nilban">${w.map(g=>{const best=Math.max(...g.offers.list.map(o=>o.nil)),left=Date.parse(g.offers.at)+2*864e5;if(inTP(g))return `<div class="nb"><span class="nb-k">Portal</span><div class="nb-t"><b>${g.offers.list.length} school${g.offers.list.length===1?' wants':'s want'} ${esc(g.name)}, up to <span class="money">${fmt$(best)}</span></b><span class="small">${offTop(g.offers.list)}. Choose within ${until(g.offers.end)} or he stays at ${esc(g.college)}.</span></div><button class="btn primary sm" data-act="golfer" data-v="${g.id}">See the offers</button></div>`;return `<div class="nb"><span class="nb-k">NIL offers</span><div class="nb-t"><b>${esc(g.name)} has ${g.offers.list.length} college offers, worth up to <span class="money">${fmt$(best)}</span></b><span class="small">${offTop(g.offers.list)}. Choose within ${until(new Date(left).toISOString())} or he takes the best.</span></div><button class="btn primary sm" data-act="golfer" data-v="${g.id}">Choose a college</button></div>`;}).join('')}</section>`;}
function recapDue(){const season=D.world?D.world.season:1;if(season<2||!D.world.season_start)return false;if(Date.now()-Date.parse(D.world.season_start+'T05:00:00Z')>3*864e5)return false;try{return localStorage.getItem('rrRecap')!==String(season);}catch(e){return true;}}
// the news feed, by day, each item tagged by what it's about
function newsKind(t){return /hole in one|holes in one/i.test(t)?['Ace','hot']:/season bonus|finished \d+(st|nd|rd|th) on|promoted|relegated|turns professional|final season|season title|season \d+ is over/i.test(t)?['Season','hot']:/NIL|college|commits/i.test(t)?['College','hot']:/offer|counter|asked .* for|walked away|lapsed|sent you|sending you|to transfer junior|joined you from|moved to their roster|turned down|you sent|sold|bought|signed|transfer|listed|market|hired|met your price/i.test(t)?['Market','']:/lesson|coach|range|orders|session|\+\d+(\.\d)? *$|gear|clubs|caddy/i.test(t)?['Training','']:/won|win|place|prize|finish|missed the cut|made the cut|match play|quick-fire|double up|doubled|team|withdrew|entry is gone/i.test(t)?['Results','']:['News',''];}
const NF=[['all','All'],['Results','Results'],['Ace','Aces'],['Training','Training'],['Market','Market & offers'],['Season','Season'],['College','College'],['News','Other']];
// results from the same event are folded into one line; anything else keeps a line of its own
const newsEv=t=>{const m=/(?:\bat|\bin|\bwon) the (.+?)(?=: |, | and (?:tripled|doubled)| with |\.\s|\.$|$)/.exec(t.replace('won the team title at','finished first at'));return m?m[1]:null;};
function newsGroups(L){const out=[],by=new Map();L.forEach(n=>{const [k,c]=newsKind(n.t),ev=k==='Results'?newsEv(n.t):null;
    if(ev){const key=ev+'|'+Math.floor(Date.parse(n.at)/12e4),g=by.get(key)||by.get(ev+'|'+(Math.floor(Date.parse(n.at)/12e4)+1));if(g){g.L.push(n);return;}const x={k,c,ev,at:n.at,L:[n]};by.set(key,x);out.push(x);}else out.push({k,c,at:n.at,L:[n]});});return out;}
const newsWon=t=>{const m=/: \$([\d,]+)/.exec(t);return m?Number(m[1].replace(/,/g,'')):0;};
function newsBest(L){let b=null;L.forEach(n=>{const m=/^(.+?) (?:(won) the|finished (T?\d+)(?:st|nd|rd|th)? (?:at|in) the)/.exec(n.t);if(!m)return;const p=m[2]?1:Number(m[3].replace('T',''));if(!b||p<b.p)b={p,n:m[1],l:m[2]?'won':m[3].startsWith('T')?m[3]:ordS(p)};});return b;}
function newsFeedHTML(){const A=D.me.news||[];if(!A.length)return '<p class="muted">Nothing yet.</p>';const cnt={};A.forEach(n=>{const k=newsKind(n.t)[0];cnt[k]=(cnt[k]||0)+1;});const f=ui.nf&&cnt[ui.nf]?ui.nf:'all',G=newsGroups(f==='all'?A:A.filter(n=>newsKind(n.t)[0]===f)),lim=ui.nLim||15;
  const fil=`<div class="pfil"><label for="nf">Show</label><select id="nf" data-change="nf">${NF.filter(([k])=>k==='all'||cnt[k]).map(([k,l])=>`<option value="${k}"${f===k?' selected':''}>${k==='all'?'Everything':`${l} (${cnt[k]})`}</option>`).join('')}</select></div>`;
  let day='';const one=n=>`<p>${esc(n.t)}</p>`;
  return fil+`<div class="nlist">${G.slice(0,lim).map(g=>{const d=dayOf(g.at),h=d!==day?`<h3 class="evday">${d}</h3>`:'';day=d;const tm=`<time>${clockOf(g.at)}</time>`;
    if(g.L.length===1)return `${h}<div class="nrow k-${g.k}">${g.k==='Results'?'':`<span class="tag ${g.c}">${g.k}</span>`}${one(g.L[0])}${tm}</div>`;
    const key=g.ev+g.at,won=g.L.reduce((a,n)=>a+newsWon(n.t),0),b=newsBest(g.L),n=g.L.filter(x=>!/ as a team at | won the team title /.test(x.t)).length;
    return `${h}<details class="nrow ngrp" data-k="${esc(key)}"${(ui.dOpen||{})[key]?' open':''}><summary><span><b>${esc(g.ev)}</b><small>${n} golfer${n===1?'':'s'}${b?` \u00b7 best: ${esc(b.n)}, ${b.l}`:''}${won?` \u00b7 <span class="pos">${fmt$(won)}</span>`:''}</small></span>${tm}</summary><div>${g.L.map(one).join('')}</div></details>`;}).join('')}</div>${G.length>lim?`<button class="btn sm wide" data-act="nMore">Show more</button>`:''}`;}
function newsHTML(){const t=ui.nt||'l';return `<section class="intro evin"><h1>News</h1></section>${offersBanner()}${pTabs('nt',t,[['l','Latest'],['s','Season'],['x','Settings']])}
<div class="ptab">${t==='l'?newsFeedHTML():t==='s'?`${raceHTML()}${recapHTML(false)}${recapLink()}`:`${alertsHTML()}<section class="sec"><h2>Roster name</h2><div class="row" style="justify-content:flex-start"><input id="stName" type="text" maxlength="30" value="${esc(D.me.name)}"><button class="btn sm" data-act="rename">Rename</button></div>${flash()}</section>`}</div>`;}
function offersHTML(g){if(inTP(g))return tpHTML(g);const L=g.offers&&g.offers.list;if(!L||!L.length)return '';const left=Math.max(0,Date.parse(g.offers.at)+2*864e5-Date.now());
  return `<section class="sec offers"><h2>College offers</h2><p>${esc(g.name)} turned 18, and ${L.length} schools want him. Each offer comes with an NIL payment to you. Pick one${left?` within ${until(new Date(Date.now()+left).toISOString())}`:''}, or he takes the best. From his second year he can use the transfer portal, but look past the money: a place in the five means a share of team prizes and a shot at a national title.</p>${offList(g,L,'Commit')}${flash()}</section>`;}
// The coach desk on the range: who coaches this golfer today, whether he has lessons left, and a quick, sortable list to switch.
const CAREA=[['s','Short'],['m','Irons'],['l','Long'],['x','Head']];
const coFee=c=>c.manager_id===D.user.id?0:c.cr.price;
const coFeeTxt=c=>c.manager_id===D.user.id?'Free (yours)':fmt$(c.cr.price);
const lpips=(n,L)=>`<span class="lpips" aria-label="${n} of ${L} lessons left">${Array.from({length:L},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
// coaches worth suggesting: available today, best at what this golfer needs most (his weakest area), then cheaper
function coSuggest(g,n){const w='smlx'.split('').sort((a,b)=>um(g.sk,a)-um(g.sk,b))[0];
  return D.coaches.filter(c=>c.cr.left>0&&c.id!==g.coach_id&&c.cr.o).sort((a,b)=>(b.cr.o[w]+coOvrC(b.cr.o)*.5)-(a.cr.o[w]+coOvrC(a.cr.o)*.5)||coFee(a)-coFee(b)).slice(0,n).map(c=>({c,w}));}
function coachBoard(g){const cur=g.coach_id&&D.coaches.find(x=>x.id===g.coach_id),L=S().lessons_per_day,out=cur&&cur.cr.left<=0;
  const mults=c=>c.cr.o?CAREA.map(([u,l])=>`<span class="cm"><small>${l}</small><b>×${coMultC(c.cr.o[u]).toFixed(2)}</b></span>`).join(''):'';
  const sugg=coSuggest(g,3),sugHTML=sugg.length?`<div class="csug">${sugg.map(({c,w})=>`<button class="csb" data-act="coachpick" data-v="${c.id}" ${ui.busy?'disabled':''}><b>${flagHTML(c.country)}${esc(c.name)}</b><span>${UMB[w]} ${c.cr.o[w]} · ${coFeeTxt(c)} · ${c.cr.left} left</span><em>Use him</em></button>`).join('')}</div>`:'<p class="muted small">Every coach is booked up today. Lessons reset at midnight New York time.</p>';
  let top;
  if(!cur)top=`<div class="cdesk solo"><div class="cd-h"><span class="tag">No coach</span><b>${esc(g.name)} is working alone</b></div><p class="small">Free, but a coach multiplies every session (up to ×${S().coach_max} in his best area). Best available for him today:</p>${sugHTML}</div>`;
  else if(out)top=`<div class="cdesk out" role="alert"><div class="cd-h"><span class="tag hot">Out of lessons</span><b>${flagHTML(cur.country)}${esc(cur.name)} has no lessons left today</b></div><p class="small">If you train now, ${esc(g.name)} works <b>alone</b>. ${esc(cur.name)} is back at midnight New York time. Switch for today, or wait:</p>${sugHTML}</div>`;
  else top=`<div class="cdesk ok"><div class="cd-h"><span class="tag good">Coach</span><b>${flagHTML(cur.country)}${esc(cur.name)}</b><span class="cd-l">${lpips(cur.cr.left,L)} <b>${cur.cr.left}</b> of ${L} lessons left today</span></div><div class="cms">${mults(cur)}</div><p class="muted small">${coFeeTxt(cur)}${coFee(cur)?' a lesson':''}. Each session today uses one of his lessons.</p></div>`;
  // the full list, only when asked for; its open state and scroll survive the page refreshing itself
  const f=ui.cpf||'avail',srt=ui.cps||'best';
  const all=D.coaches.filter(c=>c.cr.o),cnt={avail:all.filter(c=>c.cr.left>0).length,all:all.length,mine:all.filter(c=>c.manager_id===D.user.id).length};
  const key=c=>srt==='fee'?-coFee(c):srt==='best'?coOvrC(c.cr.o):c.cr.o[srt];
  const list=all.filter(c=>f==='all'||(f==='mine'?c.manager_id===D.user.id:c.cr.left>0||c.id===g.coach_id)).sort((a,b)=>(b.cr.left>0)-(a.cr.left>0)||key(b)-key(a));
  const row=c=>{const on=c.id===g.coach_id,o=c.cr.o,none=c.cr.left<=0;return `<div class="cprow${on?' on':''}${none?' none':''}"><div class="cpn"><b>${flagHTML(c.country)}${esc(c.name)}</b><span class="small muted">${c.manager_id===D.user.id?'Your coach':esc(c.stable||'Computer coach')}</span></div>
    <div class="cpnums">${CAREA.map(([u,l])=>`<span class="${srt===u?'hi':''}"><small>${l}</small><b style="color:${barC(o[u])}">${o[u]}</b></span>`).join('')}</div>
    <div class="cpfee"><b>${coFeeTxt(c)}</b><span class="small muted">${none?'<span class="outtx">No lessons left</span>':`${lpips(c.cr.left,L)} ${c.cr.left} left`}</span></div>
    <div class="cpbtn">${on?`<span class="tag ${none?'hot':'good'}">${none?'Yours · out':'His coach'}</span>`:`<button class="btn sm${none?'':' primary'}" data-act="coachpick" data-v="${c.id}" ${none||ui.busy?'disabled':''}>${none?'Booked up':'Use him'}</button>`}</div></div>`;};
  return `<section class="sec coachsec"><div class="race-h"><h2>Coach</h2><div class="row" style="gap:6px">${cur?`<button class="btn sm" data-act="coachpick" data-v="" ${ui.busy?'disabled':''}>Work alone</button>`:''}<button class="btn sm${ui.cpick?' on':''}" data-act="cpick" aria-expanded="${ui.cpick?'true':'false'}">${ui.cpick?'Hide coaches':`All coaches (${cnt.avail} free today)`}</button></div></div>${top}
  ${ui.cpick?`<div class="cpbar"><div class="row" style="gap:6px;flex-wrap:wrap">${[['avail','Available now'],['all','All'],['mine','Yours']].map(([k,l])=>`<button class="btn sm${f===k?' on':''}" data-act="cpf" data-v="${k}">${l} (${cnt[k]})</button>`).join('')}</div>
   <label class="field cpsort" for="cpSort"><span>Sort by</span><select id="cpSort" data-change="cps"><option value="best"${srt==='best'?' selected':''}>Best overall</option>${CAREA.map(([u,l])=>`<option value="${u}"${srt===u?' selected':''}>Best ${l.toLowerCase()==='head'?'mental (head)':l.toLowerCase()}</option>`).join('')}<option value="fee"${srt==='fee'?' selected':''}>Cheapest</option></select></label></div>
   <div class="cplist" id="cplist">${list.length?list.map(row).join(''):'<p class="muted small" style="padding:8px">No coaches here.</p>'}</div>`:''}</section>`;}
/* ---------- Match Play: the bracket ---------- */
// Quick-Fire and Match Play side by side: one row per level, with the next event to enter and the one playing now
function staminaStrip(){const act=mine();if(!act.length)return '';const cap=S().daily_events??5;
  const can=act.filter(g=>qLeft(g)>0),n=can.reduce((a,g)=>a+qLeft(g),0);
  return `<details class="pmore qstrip" data-k="qs"${(ui.dOpen||{}).qs?' open':''}><summary>Plays left today: <b>${n}</b> <span class="muted">across ${can.length} of ${act.length} golfers</span></summary><p class="muted small">Each golfer can play ${cap} quick events a day (New York time). Tour events don't count.</p><div class="qgrid">${act.slice().sort((a,b)=>qLeft(b)-qLeft(a)).map(g=>`<button class="qg${qLeft(g)?'':' out'}" data-act="golfer" data-v="${g.id}"><span>${flagHTML(g.country)}${esc(g.name)}</span>${qPill(g)}</button>`).join('')}</div></details>`;}
function quickBoard(t){const showQ=t==='all'||t===QF,showD=t==='all'||t===DU,showM=(t==='all'&&S().mp_on)||t===MP,showT=t==='all'||t===TM;if(!showQ&&!showD&&!showM&&!showT)return '';
  const L=['jr','col','p3','p2','p1','c2','c1'],kinds=[showQ&&{k:'q',is:isQF,name:'Quick-Fire'},...(showD?(()=>{const nx=D.events.find(e=>isD(e)&&phase(e)==='open'),t=nx?dxFmt(nx):fmtToday();
   // Double Up and Last Man Standing have three buy-ins; the other formats have one buy-in per level
   return TIERF(t)?['a','b','c'].map(x=>({k:'d'+x,du:1,multi:1,is:e=>String(e.tour).startsWith('d'+x+':'),name:`${t} ${duK(x)}`,short:duK(x),fmt:t})):[{k:'da',du:1,is:isD,name:t,short:t,fmt:t}];})():[]),showM&&{k:'m',is:isM,name:'Match Play'},showT&&{k:'t',is:isT,name:'Team'}].filter(Boolean);
  const nextOf=K=>{const q=D.events.filter(e=>K.is(e)&&phase(e)==='open')[0];return q?D.events.filter(e=>K.is(e)&&e.starts_at===q.starts_at):[];};
  const nowOf=K=>D.events.filter(e=>K.is(e)&&e.status!=='final'&&['live','closed'].includes(phase(e)));
  kinds.forEach(K=>{K.next=nextOf(K);K.now=nowOf(K);});if(!kinds.some(K=>K.next.length||K.now.length))return '';
  const lv0=L.filter(lv=>kinds.some(K=>K.next.concat(K.now).some(e=>e.tour.slice(3)===lv))),myL=lv0.filter(lv=>mine().some(g=>qLevel(g)===lv)),fold=myL.length&&myL.length<lv0.length,lvs=fold&&!ui.qAll?myL:lv0;
  const short=lv=>lvName(lv).replace(/ Tour$/,'');
  const cell=(K,lv)=>{const nx=K.next.find(e=>e.tour.slice(3)===lv),lv2=K.now.filter(e=>e.tour.slice(3)===lv).pop();
    let h='',tail='';if(nx){const can=mine().filter(g=>canPlay(nx,g)),inn=can.filter(g=>{const x=entryOf(nx,g);return x&&x.status==='in';}).length;
      h+=`<button class="btn xs${can.length&&!inn?' primary':''}${inn?' on':''}" data-act="board" data-v="${nx.id}" title="${esc(lvName(lv))} ${K.name}, ${when(nx.starts_at)}">${inn?(K.k==='t'?`Teams: ${Math.ceil(inn/(S().tm_size||2))}`:`In: ${inn}`):can.length?'Enter':'Field'}</button>`;if(K.du&&!K.multi)tail=`<small class="qfee">${feeShortC(dxFeeL(lv))}</small>`;const oth=(D.qIn||{})[nx.id];if(oth&&oth.n)tail+=K.k==='t'?`<small class="qin">${oth.t} other team${oth.t>1?'s':''}</small>`:`<small class="qin" title="${oth.n} golfer${oth.n>1?'s':''} from ${oth.m.size} other roster${oth.m.size>1?'s':''}">${oth.n} other${oth.n>1?'s':''} in</small>`;}
    if(lv2){const mineN=mine().filter(g=>{const x=entryOf(lv2,g);return x&&x.status==='in';}).length;
      h+=`<button class="btn xs qlive${mineN?' mine':''}" data-act="board" data-v="${lv2.id}" title="Playing now"><i></i>${phase(lv2)==='closed'?'Soon':'Live'}</button>`;}
    return `<td>${h||'<span class="muted">–</span>'}${tail}</td>`;};
  const tbl=(KS,cap)=>{if(!KS.length)return '';const ls=lvs.filter(lv=>KS.some(K=>K.next.concat(K.now).some(e=>e.tour.slice(3)===lv)));if(!ls.length)return '';
    return `${cap?`<h3 class="qcap">${cap}</h3>`:''}<div class="scroll"><table class="qtbl"><thead><tr><th>Level</th>${KS.map(K=>`<th>${K.short||K.name}</th>`).join('')}</tr></thead><tbody>${ls.map(lv=>`<tr><th scope="row">${esc(short(lv))}</th>${KS.map(K=>cell(K,lv)).join('')}</tr>`).join('')}</tbody></table></div>`;};
  const head=K=>`<th>${K.name}</th>`,nx0=kinds.map(K=>K.next[0]).filter(Boolean).sort((a,b)=>a.starts_at<b.starts_at?-1:1)[0];
  return `<section class="qboard">
 ${nx0?`<p class="small qnext">Next round <b>${clockOf(nx0.starts_at)}</b> \u00b7 closes in <b>${until(new Date(deadline(nx0)).toISOString())}</b></p>`:''}
 ${kinds.some(K=>K.multi)?tbl(kinds.filter(K=>!K.du),'')+tbl(kinds.filter(K=>K.du),`Today's special: ${kinds.find(K=>K.du).fmt}`):tbl(kinds.slice().sort((a,b)=>(a.k==='t')-(b.k==='t')),'')}
 ${fold?`<button class="linkbtn" data-act="qAll">${ui.qAll?'Show only my golfers\u2019 levels':`Show all levels (${lv0.length-myL.length} more)`}</button>`:''}
 ${staminaStrip()}${specialBanner()}
 <details class="pmore qhow"><summary>How quick events work</summary>
 <p>A new round every ${S().qf_every_min} minutes, all day. <b>Enter</b> takes you to the next one at that level; <b>Live</b> opens the one being played now (gold when one of yours is in it). "Others in" counts golfers other managers have entered; under Team, it's other managers' teams.</p>
 ${showQ?`<p><b>Quick-Fire Open.</b> Two rounds, no cut, about ${Math.round(2*S().round_min)} minutes. ${fmt$(S().qf_fee)} to enter; each level's pot is scaled like the main tours (${fmt$(qfBase('col'))} for college) and grows ${fmt$(S().qf_add)} with every entry. The top third of the field get paid. ${fmt$(S().qf_bonus)} each for most greens hit, most up and downs (on the green from 40 yards or closer, then one putt) and the long drive, and ${fmt$(S().qf_ace)} for a hole in one. Only managers’ golfers can win the bonuses. It doesn't tire your golfers.</p>`:''}
 ${showD?`<p><b>The daily special.</b> A different format every day (New York time), teeing off with every Quick-Fire round. Double Up and Last Man Standing have three buy-ins (${['a','b','c'].map(duK).join(', ')}; juniors play only the smallest and college players the two smaller ones). Every other format has one buy-in per level: ${['jr','col','p3','p2','p1','c2','c1'].map(lv=>`${esc(lvName(lv).replace(/ Tour$/,''))} ${feeShortC(dxFeeL(lv))}`).join(', ')}. Two rounds, about ${Math.round(2*S().round_min)} minutes (Last Man Standing is one round, about 11).</p><ul class="small">${DAILY_FMT.map((t,i)=>[i,t]).slice(1).concat([[0,DAILY_FMT[0]]]).map(([i,t])=>`<li><b>${DAYN[i]}: ${t}.</b> ${DXDESC[t]}</li>`).join('')}</ul>`:''}
 ${showM?`<p><b>Match Play.</b> Head to head, nine holes a match, knockout until one golfer is left; a tie after nine goes to sudden death, and the beaten semifinalists play for third. Only managers' golfers play, and it only goes ahead if at least two rosters enter. Entry runs from ${fmt$(S().mp_fee_jr)} for juniors up to ${fmt$(S().mp_fee_p1)} on the Premier Tour. The pot is the entry fees, and most of it goes to the deep runs.</p>`:''}
 ${showT?`<p><b>Team Match Play.</b> Pairs: ${S().tm_size===2?'two':S().tm_size} of your golfers from one level play as a team, best ball: on each hole the team's lowest score counts. Nine holes a match, knockout between teams, computer regulars filling empty places. One fee per team, from ${fmt$(S().tm_fee_jr)} for juniors up to ${fmt$(S().tm_fee_p1)} on the Premier Tour. Enter as many teams as you like. If only your teams enter, each plays one match against a computer team and the house matches the fee: win and you double it.</p>`:''}
 </details></section>`;}
// The prize plan for a bracket of n golfers: who gets what share of the pot.
const MPC=['#f2c230','#5b8cff']; // top golfer gold, bottom golfer blue: tracers, balls, scorecard and bracket dots
function mpPlan(n){n=Math.max(2,n);let R=0;while((1<<R)<n)R++;
  const L=[{place:'1st',how:'Wins the final',sh:.4,c:1},{place:'2nd',how:'Loses the final',sh:.2,c:1}];
  if(R>=2){if(n>=4)L.push({place:'3rd',how:'Wins the third-place match',sh:.12,c:1},{place:'4th',how:'Loses the third-place match',sh:.08,c:1});else L.push({place:'3rd',how:'Loses in the semifinals',sh:.1,c:1});}
  if(R>=3){const q=R===3?n-4:4;if(q>0)L.push({place:q>1?`5th–${4+q}th`:'5th',how:`Loses in the quarterfinals${q>1?' (each)':''}`,sh:.05,c:q});}
  const tot=L.reduce((a,x)=>a+x.sh*x.c,0);L.forEach(x=>x.pct=x.sh/tot);return {L,paid:L.reduce((a,x)=>a+x.c,0),n};}
function mpPlanTable(n,pot){const {L,paid}=mpPlan(n);
  return `<div class="scroll"><table class="tbl mppay"><thead><tr><th>Place</th><th>How</th><th class="num">Prize</th></tr></thead><tbody>${L.map(x=>`<tr><td><b>${x.place}</b></td><td>${x.how}</td><td class="num"><b>${fmt$(Math.round(pot*x.pct))}</b>${x.c>1?'<small> each</small>':''}<small class="pct">${Math.round(x.pct*1000)/10}% of the pot</small></td></tr>`).join('')}${n>paid?`<tr class="nopay"><td>${paid+1}th–${n}th</td><td>Out before the quarterfinals</td><td class="num">$0</td></tr>`:''}</tbody></table></div>`;}
function mpPayHTML(e){const n=ui.preview&&ui.preview.eid===e.id?ui.preview.rows.length:0,base=e.purse||0;
  const k=ui.mpIf&&ui.mpIf.eid===e.id?ui.mpIf.n:Math.max(2,n),pot=base+e.fee*k;
  const opts=[...new Set([Math.max(2,n),4,8,16,32])].filter(x=>x>=Math.max(2,n)).sort((a,c)=>a-c);
  return `<section class="sec paysec"><h2>Prize money</h2>
 <p class="small"><b>Pot ${fmt$(base+e.fee*n)} right now</b>: ${base?`${fmt$(base)} guaranteed plus `:''}${fmt$(e.fee)} for each of the ${n} entr${n===1?'y':'ies'}. Every new entry adds ${fmt$(e.fee)}.</p>
 <div class="ctrl mpif"><span class="muted small">Prizes if this many play:</span>${opts.map(x=>`<button class="btn sm${x===k?' on':''}" data-act="mpIf" data-v="${e.id}|${x}">${x===Math.max(2,n)&&x===n?`${x} (now)`:x}</button>`).join('')}</div>
 ${mpPlanTable(k,pot)}
 <p class="muted small">Pot for ${k} golfers: ${fmt$(pot)}. The two beaten semifinalists play a third-place match alongside the final. Golfers from the same roster are kept apart in round one where the numbers allow. If only one roster enters, it's called off and fees are refunded.</p></section>`;}
async function loadMp(){if(!ui.ev)return;const k=ui.mpw,have=k&&ui.mps&&ui.mps.key===k?ui.mps.s.length:0;
  try{const r=await call('mpBoard',{event:ui.ev,watch:k||undefined,from:have});ui.mpb=r.board;
    const sh=r.board&&r.board.shots;if(sh&&sh.key===ui.mpw){if(!ui.mps||ui.mps.key!==sh.key)ui.mps={key:sh.key,s:[]};if(sh.from===ui.mps.s.length)ui.mps.s.push(...sh.s);}
  }catch(e){ui.mpb={err:e.message};}}
// one match out of the board by its key: "round:index", or "round:t" for the third-place match
function mpGet(b,key){if(!b||!key)return null;const [r,i]=key.split(':'),R=b.rounds&&b.rounds[+r];if(!R)return null;return i==='t'?R.third||null:R.m[+i]||null;}
const mpDiff=(h,n)=>{let d=0;h.slice(0,n).forEach(([s1,s2])=>{if(s1<s2)d++;else if(s2<s1)d--;});return d;};
const lastName=n=>String(n||'').split(' ').slice(-1)[0];
function mpStatus(P,a,b,d,n){return d===0?`All square${n?` thru ${n}`:''}`:`${esc(lastName(P[d>0?a:b].name))} ${Math.abs(d)} up thru ${n}`;}
// names in a bracket: a golfer, or a team (its roster's name, with its golfers listed small)
const pShort=p=>p?(p.team?p.name:lastName(p.name)):'';
const pFlag=p=>p&&!p.team?flagHTML(p.country):'';
const pMembers=(p,num)=>p&&p.team?`<small class="sch">${p.members.map((m,j)=>(num?`${j+1} `:'')+esc(lastName(m.name))+(m.bot?'*':'')).join(', ')}</small>`:'';
// Team Match Play before entries close: your team (up to tm_size golfers, one fee), the teams entered and the prize money
// teams entered so far: each manager's golfers make teams of tm_size in entry order
function tmTeams(e){const P=ui.preview&&ui.preview.eid===e.id?ui.preview.rows:[],TS=S().tm_size||2,c=new Map();P.forEach(r=>{const k=r.g.manager_id||r.g.stable;c.set(k,(c.get(k)||0)+1);});
  let teams=0;c.forEach(n=>teams+=Math.ceil(n/TS));return {teams,managers:c.size};}
function tmOpenHTML(e){const TS=S().tm_size||2,gs=mine().filter(g=>canPlay(e,g)),fee=e.test?0:e.fee;
  // your golfers in entry order, cut into teams
  const ins=D.entries.filter(x=>x.event_id===e.id&&x.status==='in').sort((a,b)=>String(a.created_at)<String(b.created_at)?-1:1).map(x=>gs.find(g=>g.id===x.golfer_id)).filter(Boolean);
  const teams=[];ins.forEach((g,i)=>{(teams[Math.floor(i/TS)]=teams[Math.floor(i/TS)]||[]).push(g);});
  const rest=gs.filter(g=>!ins.includes(g)),open=ins.length%TS,newTeam=!open,k=Math.min(rest.length,newTeam?TS:TS-open),cant=newTeam&&D.me.cash<fee;
  const T0=tmTeams(e),word=TS===2?'two':TS;
  const item=(g,inn)=>`<div class="item"><b>${esc(g.name)}${ageTag(g.yr,g.tour)}</b><span>Overall ${Math.round(ovr(g.sk))}.</span>${inn?`<button class="btn sm" data-act="withdraw" data-v="${e.id}" data-g="${g.id}" ${ui.busy?'disabled':''}>Take out</button>`:`<button class="btn sm" data-act="enter" data-v="${e.id}" data-g="${g.id}" ${ui.busy||cant?'disabled':''}>${newTeam?`New team${fee?` (${fmt$(fee)})`:''}`:`Add to team ${teams.length}`}</button>`}</div>`;
  return `<section class="sec"><h2>Entries close in ${until(new Date(deadline(e)).toISOString())}</h2>
 <p>Teams of ${word} of your golfers from this level, ${fee?`${fmt$(fee)} per team, paid when its first golfer goes in`:'no entry fee'}. Enter as many teams as you like: your golfers pair up in the order you add them. A team still a golfer short is made up by a computer regular from the tour.</p>
 ${!gs.length?'<p class="muted">None of your golfers play at this level.</p>':`
 ${k?`<div class="row" style="justify-content:flex-start;flex-wrap:wrap;margin-bottom:8px"><button class="btn primary sm" data-act="enterAll" data-v="${e.id}" ${ui.busy||cant?'disabled':''}>${newTeam?`${teams.length?'Enter another team':'Enter a team'}: my best ${k===1?'golfer':k}${fee?` for ${fmt$(fee)}`:''}`:`Finish team ${teams.length}: add my best ${k===1?'golfer':k}`}</button>${cant?'<span class="muted small">Not enough money for another team fee.</span>':''}</div>`:''}
 ${teams.length?teams.map((t,i)=>`<h3>Team ${i+1}${t.length<TS?` <span class="muted small">(${TS-t.length} short: a computer regular fills in unless you add one)</span>`:''}</h3><div class="shop">${t.map(g=>item(g,true)).join('')}</div>`).join(''):'<p class="muted small">No teams entered yet.</p>'}
 ${rest.length?`<h3>Not entered</h3><div class="shop">${rest.map(g=>item(g,false)).join('')}</div>`:''}
 ${teams.length?`<p class="muted small">Taking a golfer out re-pairs the rest in the order they went in; a whole team's fee comes back when you end up with one team fewer.</p>`:''}`}
 ${flash()}</section>
 <div class="fieldpay">${previewHTML(e)}<section class="sec paysec"><h2>Prize money</h2>${tmPayHTML(e,T0)}</section></div>`;}
function tmPayHTML(e,T0){const fee=e.fee,n=T0.teams;
  const solo=`<p><b>If only your teams enter:</b> each plays one nine-hole match against a team of computer regulars. The house matches the fee, so every team that wins takes ${fmt$(2*fee)}; a loss pays nothing.</p>`;
  if(T0.managers<2)return `${solo}<p class="muted small">${n?`${n} team${n>1?'s':''} entered so far, all from one roster.`:'No teams entered yet.'} Once another manager's team enters, it becomes a knockout between all the teams for the entry fees, with most of the money going to the deep runs (teams from the same roster are kept apart in round one where possible).</p>`;
  return `<p><b>Pot ${fmt$(fee*n)} right now</b>: ${n} teams at ${fmt$(fee)}. Every new team adds ${fmt$(fee)}.</p>${mpPlanTable(n,fee*n)}<p class="muted small">With ${n} teams it's a knockout; the two beaten semifinalists play for third.</p>`;}
function mpView(e){const b=ui.mpb&&ui.mpb.event&&ui.mpb.event.id===e.id?ui.mpb:null;if(!b){loadMp().then(()=>{if(ui.view==='board')render();});return '<section class="sec"><p class="muted">Loading the bracket…</p></section>';}
  if(b.err)return `<section class="sec"><p class="muted">${esc(b.err)}</p></section>`;
  if(!(b.rounds||[]).length)return `<section class="teebox"><p class="eyebrow">Entries are closed</p><h2>Drawing the bracket</h2><div class="teeclock" id="teeClock" data-at="${e.starts_at}">${clockTxt(e.starts_at)}</div></section>`;
  if(!ui.mpw&&!ui.mpwAuto){ui.mpwAuto=1;const k=mpMineLive(b);if(k){ui.mpw=k;setTimeout(()=>loadMp().then(mpPoll),50);}}
  return `<div id="mpTop" data-fin="${b.event.status==='final'?1:0}">${mpTopHTML(b,e)}</div>${mpWatchHTML(b,e)}<div id="mpBracket">${mpBracketHTML(b,e)}</div>`;}
// a live match with one of your golfers in it, to open on arrival
function mpMineLive(b){const P=b.players||{};for(let r=b.rounds.length-1;r>=0;r--){const R=b.rounds[r],all=R.m.map((x,i)=>[x,`${r}:${i}`]).concat(R.third?[[R.third,`${r}:t`]]:[]);
  for(const [x,k] of all)if(x.a&&x.b&&!x.over&&((P[x.a]||{}).mine||(P[x.b]||{}).mine))return k;}return null;}
// holes in one so far in a Match Play bracket (only holes already played)
function mpAces(b){const P=b.players||{},out=[];(b.rounds||[]).forEach((Rd,r)=>Rd.m.map((x,i)=>[x,i]).concat(Rd.third?[[Rd.third,'t']]:[]).forEach(([x,i])=>(x.h||[]).forEach((hs,h)=>[0,1].forEach(sd=>{const id=sd?x.b:x.a;if(hs[sd]===1&&P[id])out.push({p:{...P[id],id,managed:true},key:`mp:${r}:${i}:${h}:${sd}`,where:`#${h+1}`});}))));return out;}
function mpTopHTML(b,e){const P=b.players||{},fin=b.event.status==='final',started=Date.now()>=Date.parse(b.event.starts_at);
  if(!started&&!fin)return `<section class="teebox"><p class="eyebrow">The bracket is drawn</p><h2>Tees off in</h2><div class="teeclock" id="teeClock" data-at="${e.starts_at}">${clockTxt(e.starts_at)}</div><p class="muted">${Object.keys(P).length} ${b.team?'teams':'golfers'}. Pot ${fmt$(b.event.purse)}.${b.vsBot?' Against a computer team the house matches the fee: winner takes the pot.':''}</p></section>`;
  const ace=aceWatchHTML(mpAces(b),S().ace_bonus);
  if(fin)return mpResultsHTML(b,e)+ace;
  return ace+(b.vsBot?`<section class="sec"><p><b>Pot ${fmt$(b.event.purse)}</b>: your fees plus the house's match. Every team that beats its computer team takes double its fee.</p></section>`:`<details class="sec mppaybox"><summary>Prize money: pot ${fmt$(b.event.purse)}, ${Object.keys(P).length} ${b.team?'teams':'golfers'}</summary>${mpPlanTable(Object.keys(P).length,b.event.purse)}</details>`);}
// against computer teams: each of your teams' own match, and what it won
function tmBotResultsHTML(b){const P=b.players||{},ms=(b.rounds[0]||{m:[]}).m,pay=b.pay||{},won=ms.filter(x=>pay[x.a]).length,tot=Object.values(pay).reduce((a,v)=>a+v,0);
  return `<section class="podium-wrap"><p class="eyebrow">Final \u00b7 against computer teams</p><h2 class="champ">${won?`${won} of ${ms.length} won: ${fmt$(tot)}`:`${ms.length>1?'All':'Your team'} beaten this time`}</h2>
 <div class="scroll"><table class="tbl mpres"><thead><tr><th>Team</th><th>Result</th><th class="num">Prize</th></tr></thead><tbody>
 ${ms.map(x=>`<tr class="${P[x.a]&&P[x.a].mine?'me':''}${pay[x.a]?'':' nopay'}"><td>${esc(P[x.a].name)}${pMembers(P[x.a])}</td><td>${x.w===0?'Beat':'Lost to'} the ${esc(P[x.b].name)}, ${esc(x.res||'')}</td><td class="num"><b>${fmt$(pay[x.a]||0)}</b></td></tr>`).join('')}
 </tbody></table></div></section>`;}
function mpResultsHTML(b,e){if(b.vsBot)return tmBotResultsHTML(b);const P=b.players||{},ids=Object.keys(P),tl=e.tour.slice(3)==='col'?'col0':e.tour.slice(3);
  let pl=b.places;if(!pl){pl=Object.keys(b.pay||{}).sort((x,y)=>b.pay[y]-b.pay[x]).map((id,i)=>({id,place:id===b.champ?'1st':i===1?'2nd':'T3',amt:b.pay[id]}));}
  if(!pl.length)return '<section class="sec"><p class="muted">Final. Working out the prize money\u2026</p></section>';
  const paid=new Set(pl.map(x=>x.id)),R=b.rounds;
  const outIn=id=>{for(let r=0;r<R.length;r++){if(R[r].m.some(x=>x.b!==null&&x.a&&x.b&&(x.w?x.a:x.b)===id))return r;}return -1;};
  const rest=ids.filter(id=>!paid.has(id)).map(id=>({id,r:outIn(id)})).sort((x,y)=>y.r-x.r);
  const rn=r=>{const k=R[r].m.length;return k===1?'the final':k===2?'the semifinals':k===4?'the quarterfinals':`round ${r+1}`;};
  const fm=R[R.length-1].m[0],fin=fm&&fm.res?`beat ${esc(P[fm.w?fm.a:fm.b].name)} ${esc(fm.res)}${b.vsBot?'':' in the final'}`:'';
  const c=pl[0],cp=P[c.id];
  const who=id=>P[id].team?`${esc(P[id].name)}${pMembers(P[id])}`:`${flagHTML(P[id].country)}${esc(P[id].name)}${ageTag(P[id].yr,tl)}<small class="sch">${esc(P[id].stable||'')}</small>`;
  const step=(x,k)=>x?`<div class="pod p${k}"><div class="pname">${pFlag(P[x.id])}${esc(P[x.id].name)}</div><div class="psub">${P[x.id].team?(P[x.id].mid?'Team':'Computer team'):esc(P[x.id].stable||'')}</div><div class="pblock"><b>${x.place}</b><span>${fmt$(x.amt)}</span></div></div>`:'';
  const mineWon=pl.filter(x=>P[x.id].mine).reduce((a,x)=>a+x.amt,0),mineN=ids.filter(id=>P[id].mine).length;
  return `<section class="podium-wrap"><p class="eyebrow">Final · pot ${fmt$(b.event.purse)}</p><h2 class="champ">${pFlag(cp)}${esc(cp.name)} ${c.amt?`wins ${fmt$(c.amt)}`:'win'}</h2>
 <p class="lede">${cp.team?`${cp.members.map(m=>esc(m.name)).join(', ')} ${fin}.`:`${esc(cp.stable||'')}'s golfer ${fin}.`}</p>
 <div class="podium">${step(pl[1],2)}${step(pl[0],1)}${step(pl[2],3)}</div>
 ${mineN?`<p class="mpyou">${mineWon?`${b.team?'Your team':'Your golfers'} won <b>${fmt$(mineWon)}</b>${b.team?'':' between them'}.`:b.team?'Your team didn\u2019t win any money this time.':'None of your golfers reached the paying places this time.'}</p>`:''}
 <h3>Results and prize money</h3>
 <div class="scroll"><table class="tbl mpres"><thead><tr><th>Place</th><th>${b.team?'Team':'Golfer'}</th><th class="num">Prize</th></tr></thead><tbody>
 ${pl.map(x=>`<tr class="${P[x.id].mine?'me':''}"><td><b>${x.place}</b></td><td>${who(x.id)}</td><td class="num"><b>${fmt$(x.amt)}</b></td></tr>`).join('')}
 ${rest.map(x=>`<tr class="nopay${P[x.id].mine?' me':''}"><td>Out</td><td>${who(x.id)}<small class="sch">Lost in ${x.r>=0?rn(x.r):'the first round'}</small></td><td class="num">$0</td></tr>`).join('')}
 </tbody></table></div></section>`;}
function mpBracketHTML(b,e){const P=b.players||{},R=b.rounds||[],tl=e.tour.slice(3)==='col'?'col0':e.tour.slice(3);
  const nm=id=>{const p=P[id];return p?(p.team?esc(p.name):`${flagHTML(p.country)}${esc(p.name)}${ageTag(p.yr,tl)}`):'';};
  const st=id=>P[id]?(P[id].team?pMembers(P[id]):`<small class="sch">${esc(P[id].stable||'')}</small>`):'';
  const rname=r=>{const k=R[r].m.length;return b.vsBot?(k>1?'Against computer teams':'Against a computer team'):k===1?'Final':k===2?'Semifinals':k===4?'Quarterfinals':`Round ${r+1}`;};
  const match=(x,r,key,label)=>{
    if(!x.a)return `<div class="mcard wait">${label?`<p class="mlab">${label}</p>`:''}<p class="muted small">Waiting for the round before to finish.</p></div>`;
    if(x.b===null)return `<div class="mcard"><div class="mrow win${P[x.a]&&P[x.a].mine?' me':''}"><span>${nm(x.a)}${st(x.a)}</span><b>Bye</b></div></div>`;
    const n=x.h.length,d=mpDiff(x.h,n),at=Date.parse(b.event.starts_at)+R[r].start*1000;
    const status=x.over?`${esc(P[x.w?x.b:x.a].name)} wins ${esc(x.res)}`:!n?(Date.now()<at?`Tees off in ${until(new Date(at).toISOString())}`:'On the first tee'):n>=9&&d===0?`All square after ${n}: sudden death`:mpStatus(P,x.a,x.b,d,n);
    const dots=x.h.map(([s1,s2],i)=>`<i class="${s1<s2?'a':s2<s1?'b':'h'}" title="Hole ${i+1}: ${s1}-${s2}"></i>`).join('');
    const row=(id,side)=>`<div class="mrow${x.over&&((side===0)===(x.w===0))?' win':''}${P[id]&&P[id].mine?' me':''}"><span><i class="sw s${side}"></i>${nm(id)}${st(id)}</span><b>${x.h.filter(([s1,s2])=>side===0?s1<s2:s2<s1).length}</b></div>`;
    const on=ui.mpw===key,canW=Date.now()>=at||n;
    return `<div class="mcard${x.over?' done':n?' live':''}${on?' watching':''}">${label?`<p class="mlab">${label}</p>`:''}${row(x.a,0)}${row(x.b,1)}<div class="mdots">${dots}</div><div class="mfoot"><p class="mstat">${status}</p>${canW?`<button class="btn xs${on?' on':''}" data-act="mpWatch" data-v="${key}">${on?'Watching':x.over?'Replay':'Watch'}</button>`:''}</div></div>`;};
  return `${R.map((Rd,r)=>`<section class="sec mround"><h2>${Rd.third?'Final and third place':rname(r)}</h2><div class="mgrid">${Rd.m.map((x,i)=>match(x,r,`${r}:${i}`,Rd.third?'Final':'')).join('')}${Rd.third?match(Rd.third,r,`${r}:t`,'Third-place match'):''}</div></section>`).join('')}
<p class="muted small">${b.team?'* marks a computer golfer filling a place in a team. ':''}Each dot is a hole: gold for the top ${b.team?'team':'golfer'}, blue for the bottom one, grey for a half. Holes appear as they're played, about one every ${Math.round(b.T)} seconds. Tap Watch to follow a match shot by shot.</p>`;}

/* ---------- Match Play: watching one match on the hole map ---------- */
function mpWatchHTML(b,e){const k=ui.mpw,x=mpGet(b,k);if(!x||!x.a||!x.b)return '';const P=b.players||{},M=ui.ma&&ui.ma.key===k?ui.ma:{};
  const chip=(id,side)=>`<div class="mpchip s${side}"><i class="sw s${side}"></i><span>${pFlag(P[id])}<b>${esc(P[id].name)}</b>${P[id].team?pMembers(P[id],1):`<small>${esc(P[id].stable||'')}</small>`}</span></div>`;
  const [kr,ki]=k.split(':'),nR=b.rounds[+kr].m.length,lab=ki==='t'?'Third-place match':nR===1?'The final':nR===2?'Semifinal':nR===4?'Quarterfinal':`Round ${+kr+1}`;
  return `<section class="round mpwatch" id="mpWatchBox" data-k="${k}"><div>
  <p class="eyebrow mpeye">Watching \u00b7 ${lab}</p>
  <div class="holebar"><span><b id="mHole">Hole 1</b></span><span id="mMeta"></span><span class="wind"><i id="windArrow">↑</i><span id="windTxt">${b.wind?Math.round(b.wind.mph)+' mph':''}</span></span></div>
  <canvas id="mcv" aria-label="Top-down map of the hole with both golfers' shots"></canvas>
  <div class="ctrl"><button class="btn sm" data-act="mPause" id="mPauseBtn">${M.paused?'Play':'Pause'}</button>${[1,2,4].map(s=>`<button class="btn sm${(M.speed||1)===s?' on':''}" data-act="mSpeed" data-v="${s}">${s}×</button>`).join('')}<span class="sp"></span><button class="btn sm${M.live!==false?' on':''}" data-act="mLive">Live</button><button class="btn sm" data-act="mStop">Close</button></div>
 </div><div>
  <div class="mpvs">${chip(x.a,0)}<div class="mpst" id="mStat"></div>${chip(x.b,1)}</div>
  <div class="feed" id="mFeed" aria-live="polite"></div>
  <div id="mCard"></div>
  <p class="muted small">Gold is ${esc(P[x.a].name)}, blue is ${esc(P[x.b].name)}. ${b.team?'Everyone plays every hole and each team counts its best score; whoever is farthest from the hole plays first.':'The golfer farther from the hole plays first.'} Tap a hole on the card to replay it.</p>
 </div></section>`;}
// the order the shots are played on one hole: tee shots by honour, then whoever is farther from the flag
// (each ball is one golfer: two in Match Play, four in Team Match Play)
function mpOrder(balls,h,honor){const idx=balls.map(()=>0),out=[],pos=balls.map(B=>(B.shots[0]||{from:[0,0]}).from),n=balls.length;
  const tee=[...balls.keys()].filter(i=>balls[i].side===honor).concat([...balls.keys()].filter(i=>balls[i].side!==honor));
  while(idx.some((k,i)=>k<balls[i].shots.length)){let p=tee.find(i=>idx[i]===0&&balls[i].shots.length);
    if(p===undefined){let best=-1;for(let i=0;i<n;i++)if(idx[i]<balls[i].shots.length){const d=dist(pos[i],h.pin);if(best<0||d>dist(pos[best],h.pin))best=i;}p=best;}
    do{const sh=balls[p].shots[idx[p]++];out.push({p,side:balls[p].side,sh});pos[p]=sh.to;if(!(sh.k==='drop'||sh.k==='pick'))break;}while(idx[p]<balls[p].shots.length);}
  return out;}
// the pause after each shot, long enough to read it; longer in Team Match Play, where four golfers share the hole
const mWait=sh=>(ui.mpb&&ui.mpb.team?1.6:1)*(sh.holed?1000:750);
function mpBegin(i,first){const M=ui.ma,b=ui.mpb,e=b.event,x=mpGet(b,M.key),sh=ui.mps&&ui.mps.key===M.key?ui.mps.s[i]:null;if(!x||!sh)return;
  const hole=courseOf(e).holes[i%18],prev=i?x.h[i-1]:null,P=b.players;
  let honor=0;for(let j=i-1;j>=0;j--){const [p,q]=x.h[j];if(p!==q){honor=p<q?0:1;break;}}
  const balls=b.team?[0,1].flatMap(k=>(sh[k]||[]).map((shots,m)=>({side:k,mem:m,shots:shots||[]}))):[0,1].map(k=>({side:k,shots:sh[k]||[]}));
  M.balls=balls;M.i=i;M.h=ROLLH=hole;M.seq=mpOrder(balls,hole,honor);M.si=0;M.t=0;M.w=0;M.cam=null;M.trail=balls.map(()=>[]);M.holed=balls.map(()=>false);
  M.pos=balls.map(B=>(B.shots[0]||{from:[0,0]}).from);M.phase=M.seq.length?'shot':'post';
  const tot=M.seq.reduce((a,q)=>a+shotDur(q.sh)+mWait(q.sh),0)+1700;M.fit=Math.max(b.team?0.8:1,tot/(0.85*(b.T||16)*1000));
  if(first){M.shown=i-1;M.feed=[];}
  mFeed(`Hole ${i+1}${i>=9?' (sudden death)':''}. Par ${hole.par}, ${hole.len} yards. ${esc(pShort(P[honor?x.b:x.a]))} ${b.team?'have':'has'} the honour.`,'big');mHUD();mSide();}
function mFeed(text,cls,side){const M=ui.ma;M.feed.push({text,cls:cls||'',side});if(M.feed.length>7)M.feed.shift();mPaintFeed();}
function mPaintFeed(){const M=ui.ma,el=document.getElementById('mFeed');
  if(M&&el)el.innerHTML=M.feed.map((q,i)=>`<p class="${q.cls}${q.side!==undefined?' s'+q.side:''}${i===M.feed.length-1?' now':''}">${q.side!==undefined?`<i class="sw s${q.side}"></i>`:''}${q.text}</p>`).join('');}
function mHUD(){const M=ui.ma;if(!M||!M.h)return;const t=document.getElementById('mHole');if(!t)return;t.textContent=`Hole ${M.i+1}`;document.getElementById('mMeta').textContent=`Par ${M.h.par}, ${M.h.len} yards`;
  const w=ui.mpb&&ui.mpb.wind,wa=document.getElementById('windArrow');if(w&&wa)wa.style.transform=`rotate(${w.dir}rad)`;}
function mEndHole(){const M=ui.ma,b=ui.mpb,x=mpGet(b,M.key),P=b.players;if(!x)return;const [s1,s2]=x.h[M.i]||[];
  if(s1!==undefined){const A=esc(pShort(P[x.a])),B=esc(pShort(P[x.b])),d=mpDiff(x.h,M.i+1),n=M.i+1;
    const won=s1<s2?0:s2<s1?1:-1;
    mFeed(won<0?`Halved in ${s1}s. ${d===0?`All square thru ${n}`:`${d>0?A:B} ${Math.abs(d)} up thru ${n}`}.`:`${won?B:A} wins the hole, ${Math.min(s1,s2)} to ${Math.max(s1,s2)}. ${d===0?`All square thru ${n}`:`${d>0?A:B} ${Math.abs(d)} up thru ${n}`}.`,'big',won<0?undefined:won);
    if(x.over&&M.i===x.h.length-1)mFeed(`${esc(P[x.w?x.b:x.a].name)} wins the match ${esc(x.res)}.`,'big win',x.w);}
  M.phase='post';M.w=0;M.shown=Math.max(M.shown??-1,M.i);mSide();}
function mCardHTML(){const M=ui.ma,b=ui.mpb,x=mpGet(b,M.key),P=b.players,e=b.event;if(!x)return '';
  const holes=courseOf(e).holes,n=Math.max(9,x.h.length),vis=M.live?(M.shown??-1)+1:x.h.length,cols=[...Array(n).keys()];
  const cell=(i,side)=>{if(i>=vis||!x.h[i])return '<td></td>';const [s1,s2]=x.h[i],s=side?s2:s1,o=side?s1:s2,d=s-holes[i%18].par,on=M.i===i;
    return `<td class="${d<=-2?'eg':d===-1?'bd':d===1?'bg':d>=2?'db':''}${s<o?' won s'+side:''}" data-act="mHole" data-v="${i}" style="cursor:pointer${on?';outline:2px solid var(--flag)':''}"><s>${s}</s></td>`;};
  // a team's golfers under its best-ball line, the counting score marked
  const mem=(id,side)=>P[id]&&P[id].team&&x.ms?P[id].members.map((m,j)=>`<tr class="mmem"><td>${j+1} ${esc(lastName(m.name))}${m.bot?'*':''}</td>${cols.map(i=>{if(i>=vis||!x.ms[i])return '<td></td>';const v=x.ms[i][side][j];return `<td class="${v===x.h[i][side]?'best':''}">${v}</td>`;}).join('')}</tr>`).join(''):'';
  const stat=i=>{if(i>=vis||!x.h[i])return '<td></td>';const d=mpDiff(x.h,i+1);return d===0?'<td class="mst">AS</td>':`<td class="mst s${d>0?0:1}">${Math.abs(d)}<small>up</small></td>`;};
  return `<div class="scroll"><table class="card mpcard"><tr><th>Hole</th>${cols.map(i=>`<th>${i+1}</th>`).join('')}</tr>
  <tr><td>Par</td>${cols.map(i=>`<td>${holes[i%18].par}</td>`).join('')}</tr>
  <tr class="pa"><td><i class="sw s0"></i>${esc(pShort(P[x.a]))}</td>${cols.map(i=>cell(i,0)).join('')}</tr>${mem(x.a,0)}
  <tr class="pb"><td><i class="sw s1"></i>${esc(pShort(P[x.b]))}</td>${cols.map(i=>cell(i,1)).join('')}</tr>${mem(x.b,1)}
  <tr><td>Match</td>${cols.map(stat).join('')}</tr></table></div>`;}
function mSide(){const M=ui.ma,el=document.getElementById('mCard');if(!M||!el)return;el.innerHTML=mCardHTML();
  const b=ui.mpb,x=mpGet(b,M.key),st=document.getElementById('mStat');
  if(x&&st){const vis=M.live?(M.shown??-1)+1:x.h.length,d=mpDiff(x.h,vis),P=b.players;
    st.innerHTML=x.over&&vis>=x.h.length?`<b class="s${x.w}">${esc(pShort(P[x.w?x.b:x.a]))} win${P[x.a].team?'':'s'} ${esc(x.res)}</b>`:d===0?`<b>${vis?'All square':'All square'}</b><small>${vis?`thru ${vis}`:'first tee'}</small>`:`<b class="s${d>0?0:1}">${Math.abs(d)} up</b><small>${esc(pShort(P[d>0?x.a:x.b]))} thru ${vis}</small>`;}
  const pb=document.getElementById('mPauseBtn');if(pb)pb.textContent=M.paused?'Play':'Pause';}
// keep the animation in step with the holes the bracket has revealed so far
function mpSync(){const k=ui.mpw;if(!k||!document.getElementById('mcv')){return;}
  const b=ui.mpb,x=mpGet(b,k),S=ui.mps&&ui.mps.key===k?ui.mps.s:[];if(!x)return;const avail=Math.min(x.h.length,S.length);
  let M=ui.ma;
  if(!M||M.key!==k){M=ui.ma={key:k,speed:1,paused:false,live:true,feed:[],phase:'idle',i:-1,shown:-1};
    if(avail)mpBegin(x.over?0:avail-1,true);else{M.h=COURSES[b.event.ci].holes[0];M.i=0;mFeed(x.h.length?'Loading the shots…':'They haven’t teed off yet. Each hole plays out here as it happens.');mHUD();mSide();}}
  else if(M.live&&!M.seq&&avail)mpBegin(avail-1,true);
  else if(M.live&&M.phase==='idle'&&M.i+1<avail)mpBegin(M.i+1);
  mStart();}
// every five seconds: refresh the bracket and the results without touching the map
function mpPoll(){const e=evNow(),b=ui.mpb;if(ui.view!=='board'||!e||!b||!b.event||b.event.id!==e.id)return keepScroll(render);
  const top=document.getElementById('mpTop'),br=document.getElementById('mpBracket'),w=document.getElementById('mpWatchBox');
  const want=ui.mpw&&mpGet(b,ui.mpw)&&mpGet(b,ui.mpw).a?ui.mpw:null,wasFin=top&&top.dataset.fin==='1',isFin=b.event.status==='final';
  if(!top||!br||(w?w.dataset.k:null)!==want||wasFin!==isFin)return keepScroll(render);
  keepScroll(()=>{top.innerHTML=mpTopHTML(b,e);br.innerHTML=mpBracketHTML(b,e);});if(want)mpSync();}
let mRaf=false,mTs=0;
function mFit(){const cv=document.getElementById('mcv');if(!cv)return;const dpr=Math.min(2,window.devicePixelRatio||1),r=cv.getBoundingClientRect();cv.width=Math.max(200,Math.round(r.width*dpr));cv.height=Math.max(250,Math.round(r.height*dpr));if(ui.ma)ui.ma.cam=null;}
function mStart(){if(!mRaf){mFit();mRaf=true;mTs=performance.now();requestAnimationFrame(mFrame);}}
function mFrame(ts){const M=ui.ma,cv=document.getElementById('mcv');if(ui.view!=='board'||!ui.mpw||!M||!cv){mRaf=false;return;}
  const b=ui.mpb,x=mpGet(b,M.key),avail=x?Math.min(x.h.length,(ui.mps&&ui.mps.key===M.key?ui.mps.s.length:0)):0,behind=M.live&&x&&!x.over&&avail-1>M.i+1;
  const dt=M.paused?0:Math.min(60,ts-mTs)*(M.speed||1)*(M.live?(M.fit||1)*(behind?2:1):1);mTs=ts;
  if(M.seq&&M.seq.length){const q=M.seq[M.si];
    if(M.phase==='shot'){M.t+=dt/shotDur(q.sh);if(M.t>=1){M.t=1;const Bq=M.balls[q.p],tp=b.team&&b.players[Bq.side?x.b:x.a];const hs=q.sh.holed&&x?(b.team?(x.ms&&x.ms[M.i]?x.ms[M.i][q.side][Bq.mem]:undefined):(x.h[M.i]||[])[q.side]):undefined;
      mFeed(`${tp?`<b>${Bq.mem+1} ${esc(lastName(tp.members[Bq.mem].name))}:</b> `:''}${esc(q.sh.holed?holedFor(q.sh.text,hs,M.h.par):q.sh.text)}`,'',q.side);if(q.sh.k!=='drop'&&q.sh.k!=='pick')M.trail[q.p].push(q.sh);M.pos[q.p]=q.sh.to;if(q.sh.holed)M.holed[q.p]=true;M.phase='wait';M.w=0;}}
    else if(M.phase==='wait'){M.w+=dt;if(M.w>mWait(q.sh)){M.si++;if(M.si>=M.seq.length){M.si=M.seq.length-1;mEndHole();}else{M.phase='shot';M.t=0;}}}
    else if(M.phase==='post'){M.w+=dt;if(M.w>1700){M.phase='idle';if(M.live)mpSync();}}}
  else if(M.phase==='post'){M.w+=dt;if(M.w>1700){M.phase='idle';if(M.live)mpSync();}}
  mDraw(dt);if(M.panel){const q=M.panel;drawShotPanels(cv.getContext('2d'),cv.width,cv.height,q.u,q.sh,q.P,q.live,q.col,q.who);}requestAnimationFrame(mFrame);}
function mDraw(dt){const M=ui.ma,cv=document.getElementById('mcv');if(!cv||!M.h)return;const c=cv.getContext('2d'),W=cv.width,H=cv.height,h=M.h;
  if(M.h)ROLLH=M.h;const q=M.seq&&M.seq.length?M.seq[Math.min(M.si,M.seq.length-1)]:null,moving=!!q&&M.phase==='shot',P=moving?shotPhase(q.sh,M.t):{sw:1,f:1},ez=q?pathF(q.sh,P.f):1;
  const focus=q?(moving?q.sh.from:q.sh.to):[0,0],nearG=M.pos?M.pos.every((pp,p)=>M.holed[p]||dist(pp,h.green)<=52)&&dist(focus,h.green)<=52:false;
  const tgt=camFor({h},nearG,cv);if(!M.cam)M.cam=tgt;else{const k=1-Math.exp(-(dt||16)/260);M.cam={x:M.cam.x+(tgt.x-M.cam.x)*k,y:M.cam.y+(tgt.y-M.cam.y)*k,s:M.cam.s+(tgt.s-M.cam.s)*k};}
  const cam=M.cam,X=v=>(v-cam.x)*cam.s+W/2,Y=v=>H/2-(v-cam.y)*cam.s,Sc=cam.s,u=Math.max(W/55,5);
  drawCourse(c,W,H,h,X,Y,Sc);
  const px=X(h.pin[0]),py=Y(h.pin[1]);c.fillStyle='#10201a';c.beginPath();c.arc(px,py,Math.max(2.5,.45*Sc),0,6.3);c.fill();drawFlag(c,px,py,u);
  // each golfer's earlier shots as faint arcs in his side's colour; the shot in the air glows, with the golfer swinging at it
  if(M.trail)M.trail.forEach((tr,p)=>{for(const s of tr)drawTracer(c,X,Y,Sc,H,u,s,1,MPC[M.balls[p].side],false);});
  let ball=null;if(moving&&q.sh.k!=='drop'&&q.sh.k!=='pick'){ball=shotAt(q.sh,ez);drawTracer(c,X,Y,Sc,H,u,q.sh,ez,MPC[q.side],true);drawGolfer(c,X,Y,u,q.sh,swingT(P,true),MPC[q.side],P.f<.35?1:Math.max(0,1-(P.f-.35)/.3));}
  let who=null;if(q){const b=ui.mpb,x=b&&mpGet(b,M.key),pid=x&&(q.side?x.b:x.a),pp=b&&pid&&b.players[pid];who=pp&&pp.team?(pp.members||[])[(M.balls[q.p]||{}).mem]:pp?Object.assign({id:pid},pp):null;}
  M.panel=q&&(M.phase==='shot'||M.phase==='wait')?{sh:q.sh,P,live:moving,col:MPC[q.side],u,who}:null;
  if(!M.pos)return;
  for(let p=0;p<M.pos.length;p++){if(M.holed[p]&&!(moving&&q.p===p))continue;const at=moving&&q.p===p?(ball||q.sh.from):M.pos[p];
    const lift=moving&&q.p===p?shotLift(q.sh,ez,Sc,H):0,air=lift?lift/Math.max(1,H*.13):0;
    const drop=moving&&q.p===p&&q.sh.holed&&P.f>.88?Math.max(0,1-(P.f-.88)/.12):1,br=u*.42*(1+air*.9)*drop;if(br<=.2)continue;
    const bx=X(at[0]),by=Y(at[1]);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+lift*.3,by+u*.12,br,br*.6,0,0,6.3);c.fill();
    c.fillStyle='#fff';c.strokeStyle=MPC[M.balls[p].side];c.lineWidth=Math.max(2,u*.22);c.beginPath();c.arc(bx,by-lift,br,0,6.3);c.fill();c.stroke();
    // in a team match, each ball carries its golfer's number in the team (1 to 4)
    if(M.balls[p].mem!==undefined&&br>u*.3){c.fillStyle='#10201a';c.font=`700 ${Math.round(br*1.25)}px system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(String(M.balls[p].mem+1),bx,by-lift+br*.05);}}
  if(q&&q.sh.holed&&M.phase==='wait'&&M.w<1000){const hw=M.w/1000;c.strokeStyle=MPC[q.side];c.globalAlpha=1-hw;c.lineWidth=Math.max(2,u*.22);c.beginPath();c.arc(px,py,u*(.6+hw*3.2),0,6.3);c.stroke();c.globalAlpha=1;}}
// Buying takes two taps: "Sign him", then a confirm button with the price on it.
// buying asks twice. A golfer old enough to coach can also be bought onto the coaching staff ("hire and retire"), which needs no roster place.
function buyBtn(m,full,label){const poor=D.me.cash<m.ask||ui.busy,off=full||poor,canRet=!m.cr&&!m.retired&&m.yr>=S().coach_age_yr;
  if(ui.buyAsk===m.id&&!off)return `<span class="buyask"><span>${m.cr?'Hire':'Sign'} ${esc(m.name)} for <b>${fmt$(m.ask)}</b>?</span><button class="btn sm primary" data-act="buyOk" data-v="${m.id}">Confirm buy</button><button class="btn sm" data-act="buyNo">Cancel</button></span>`;
  if(ui.buyAsk==='R'+m.id&&!poor)return `<span class="buyask"><span>Buy ${esc(m.name)} for <b>${fmt$(m.ask)}</b> and retire him to coach? He won't play again: he joins your coaches, gives your golfers free lessons and earns fees from other rosters.</span><button class="btn sm primary" data-act="buyROk" data-v="${m.id}">Confirm hire and retire</button><button class="btn sm" data-act="buyNo">Cancel</button></span>`;
  return `<button class="btn sm primary" data-act="buy" data-v="${m.id}" ${off?'disabled':''}${full?' title="No room for him on your roster"':''}>${label}</button>${canRet?`<button class="btn sm" data-act="buyR" data-v="${m.id}" ${poor?'disabled':''} title="Buy him straight onto your coaching staff">Hire and retire</button>`:''}`;}
/* ---------- the league: every manager's record and roster ---------- */
async function loadLeague(){const {data}=await SB.rpc('league');ui.league=data||[];if(ui.view==='league'||ui.view==='mgr')render();}
async function loadMgr(id){ui.mgrG=null;const {data}=await SB.from('golfers').select('*').eq('manager_id',id).order('created_at');ui.mgrG=data||[];if(!ui.league)await loadLeague();ui.mgr=(ui.league||[]).find(m=>m.id===id)||null;if(ui.view==='mgr')render();}
function leagueHTML(){const L=ui.league;if(!L){loadLeague();return '<section class="sec"><p class="muted">Loading the league\u2026</p></section>';}
  return `<section class="intro"><p class="eyebrow">League</p><h1>Every manager</h1><p class="lede">Ranked by prize money won. Tap a manager to see his roster. Bank balances stay private.</p></section>
<section class="roster">${L.map((m,i)=>`<button class="rcard${m.mine?' me':''}" data-act="mgr" data-v="${m.id}"><div class="rtop"><div class="lrank">${i+1}</div><div class="rwho"><b>${esc(m.name)}${m.mine?' <span class="tag">You</span>':''}</b><span>${m.golfers} golfer${m.golfers===1?'':'s'}${m.coaches?`, ${m.coaches} coach${m.coaches>1?'es':''}`:''} \u00b7 joined ${new Date(m.joined).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span></div></div>
 <div class="lstats"><div><b>${fmt$(m.prizes)}</b><span>Prize money</span></div><div><b>${m.wins}</b><span>Tour wins</span></div><div><b>${m.qf_wins}</b><span>Quick-Fire wins</span></div><div><b>${m.top10}</b><span>Top tens</span></div><div><b>${m.events}</b><span>Events</span></div><div><b>${fmt$(m.other)}</b><span>NIL, coaching, sales</span></div></div></button>`).join('')}</section>`;}
function mgrHTML(){const m=ui.mgr,G=ui.mgrG;const back='<button class="btn sm" data-act="go" data-v="league">\u2190 League</button>';
  if(!G)return `<section class="sec">${back}<p class="muted">Loading the roster\u2026</p></section>`;
  const act=G.filter(g=>!g.retired),co=G.filter(g=>g.retired);
  const card=g=>`<button class="rcard" data-act="player" data-v="${g.id}"><div class="rtop">${avatarO(g)}<div class="rwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span>Age ${ageOf(g.yr)} \u00b7 ${tourOf(g)}</span><span>${(g.stats&&g.stats.wins)||0} wins \u00b7 ${fmt$((g.stats&&g.stats.earn)||0)} earned</span></div><div class="rovr"><b>${Math.round(ovr(g.sk))}</b><span>OVR</span></div></div>
  <div class="rbars">${'smlx'.split('').map(u=>{const v=um(g.sk,u);return `<span class="rl">${UMB[u]}</span><span class="track"><i style="width:${clamp(v,0,100)}%;background:${barC(v)}"></i></span><b>${Math.round(v)}</b>`;}).join('')}</div>${gearPips(g)}${g.ask?`<span class="tag hot">For sale: ${fmt$(g.ask)}</span>`:''}</button>`;
  return `<section class="intro"><p class="eyebrow">Roster</p><h1>${esc(m?m.name:'Manager')}</h1>${m?`<div class="lstats wide"><div><b>${fmt$(m.prizes)}</b><span>Prize money</span></div><div><b>${m.wins}</b><span>Tour wins</span></div><div><b>${m.qf_wins}</b><span>Quick-Fire wins</span></div><div><b>${m.top10}</b><span>Top tens</span></div><div><b>${m.events}</b><span>Events</span></div><div><b>${fmt$(m.other)}</b><span>NIL, coaching, sales</span></div></div>`:''}${back}</section>
<section class="roster">${act.length?act.map(card).join(''):'<p class="muted">No active golfers.</p>'}</section>
${co.length?`<section class="sec"><h2>Coaches</h2><div class="shop">${co.map(c=>`<div class="item"><b>${flagHTML(c.country)}${esc(c.name)}</b><span>${c.cr&&c.cr.o?`Short ${c.cr.o.s}, irons ${c.cr.o.m}, long ${c.cr.o.l}, head ${c.cr.o.x}. ${fmt$(c.cr.price)} a lesson.`:'Retired.'}</span></div>`).join('')}</div></section>`:''}`;}
// Scouting report: the scouts' grade for how high he can go in each area, and where he is now.
function reportBody(g,R){if(!R)return '<p class="muted">Asking the scouts\u2026</p>';if(R.err)return `<p class="muted">${esc(R.err)}</p>`;
  return `<p class="muted small">How high the scouts think he can go in each area (A is the highest, then B, C, D, and F the lowest), with his rating now. They're right most of the time.</p><div class="gfacts">${'smlx'.split('').map(u=>`<div><b class="grade g${R[u].grade}">${R[u].grade}</b><span><b style="font-size:.95rem">${UMB[u]}</b><br>Now ${Math.round(um(g.sk,u))}</span></div>`).join('')}</div>`;}
async function loadMyReport(id){ui.myRep={id,r:null};try{const r=await call('report',{id});ui.myRep={id,r:r.report};}catch(e){ui.myRep={id,r:{err:e.message}};}if(ui.view==='golfer'||ui.view==='range')keepScroll(render);}
/* ---------- training history: every session he trains, and how much each skill moved ---------- */
async function loadTlog(gid){ui.tlog=ui.tlog||{};if(ui.tlog[gid]!==undefined)return;ui.tlog[gid]=null;
  const {data}=await SB.from('train_log').select('at,what,coach,mult,auto,gains').eq('golfer_id',gid).order('at',{ascending:false}).limit(500);
  ui.tlog[gid]=data||[];if(ui.view==='range')keepScroll(render);}
const tday=at=>{const f=d=>new Date(d).toLocaleDateString('en-US',{timeZone:'America/New_York'}),t=f(at);return t===f(Date.now())?'Today':t===f(Date.now()-864e5)?'Yesterday':new Date(at).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'});};
const gfmt=d=>(d>=0?'+':'−')+Math.abs(d).toFixed(1);
// his most recent gain in one skill, for the line under it on the range
function lastG(gid,k){const L=ui.tlog&&ui.tlog[gid];if(!L)return null;const r=L.find(x=>x.gains&&x.gains[k]!=null);return r?{d:r.gains[k],at:r.at}:null;}
const tWhat=w=>SUB[w]?`General ${UMB[w].toLowerCase()} session`:`Drill: ${SUBN[w]||w}`;
function tlogHTML(g){const L=ui.tlog&&ui.tlog[g.id];if(L===undefined){loadTlog(g.id);return '';}
  const head='<h2>Training history</h2>';
  if(L===null)return `<section class="sec">${head}<p class="muted">Loading…</p></section>`;
  if(!L.length)return `<section class="sec">${head}<p class="muted">Nothing saved yet. From now on, every session ${esc(g.name)} trains is kept here, with how much each skill went up.</p></section>`;
  const first=L[L.length-1].at,rows=[];
  for(const u of 'smlx')for(const k of SUB[u]){const xs=L.filter(r=>r.gains&&r.gains[k]!=null);if(!xs.length)continue;const tot=xs.reduce((a,r)=>a+r.gains[k],0);
    rows.push(`<tr><td>${SUBN[k]}<small>${UMB[u]}</small></td><td>${xs.length}</td><td class="pos">${gfmt(tot)}</td><td>${gfmt(tot/xs.length)}</td><td>${gfmt(xs[0].gains[k])}<small>${tday(xs[0].at)}</small></td></tr>`);}
  const n=ui.tlogAll===g.id?L.length:Math.min(15,L.length);
  const list=L.slice(0,n).map(r=>{const gs=Object.entries(r.gains||{}).sort((a,b)=>b[1]-a[1]);
    return `<div class="tl"><div class="tl-h"><b>${esc(tWhat(r.what))}</b><span class="muted small">${tday(r.at)}, ${new Date(r.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})}</span></div><div class="small">${r.coach?`With ${esc(r.coach)}${r.mult?` (×${(+r.mult).toFixed(2)})`:''}`:'Worked alone'}${r.auto?' · standing orders':''}</div><div class="small">${gs.map(([k,d])=>`${SUBN[k]} <b class="${d>=0?'pos':'neg'}">${gfmt(d)}</b>`).join(', ')||'<span class="muted">No change: topped out.</span>'}</div></div>`;}).join('');
  return `<section class="sec">${head}<p class="muted small">Every session since ${tday(first).toLowerCase()==='today'?'today':tday(first)}. When a skill’s gains keep shrinking, he’s nearing his limit there.</p>
<div class="tscroll"><table class="ttab"><thead><tr><th>Skill</th><th>Sessions</th><th>Total</th><th>Average</th><th>Last</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
<h3>Session by session</h3><div class="tls">${list}</div>${L.length>n?`<button class="btn sm" data-act="tlogAll" data-v="${g.id}">Show all ${L.length}</button>`:''}</section>`;}
/* ---------- season recap page: built each Monday morning by the clock, one per season ---------- */
const RKL={purchase:'Store',rename:'Name changes',prize:'Prize money',bonus:'Season bonuses',nil:'NIL deals',coaching:'Your coaches’ lessons',transfer:'Golfers bought and sold',recruit:'Signings',entry:'Entry fees',refund:'Entry refunds',lesson:'Lessons',gear:'Gear and caddies',admin:'Adjustments'};
async function loadRecaps(s){if(ui.rcLoading)return;ui.rcLoading=true;
  try{if(!ui.rcList){const {data}=await SB.from('recaps').select('season').eq('manager_id',D.user.id).order('season',{ascending:false}).limit(60);ui.rcList=(data||[]).map(r=>r.season);}
    const want=s||ui.rs||ui.rcList[0];ui.rc=ui.rc||{};
    if(want&&!ui.rc[want]){const {data}=await SB.from('recaps').select('data').eq('manager_id',D.user.id).eq('season',want).maybeSingle();ui.rc[want]=data?data.data:null;}
    ui.rs=want||null;}catch(e){ui.rcList=ui.rcList||[];}
  ui.rcLoading=false;if(['recap','news','stable'].includes(ui.view))keepScroll(render);}
const pm$=n=>(n>=0?'+':'−')+fmt$(Math.abs(n));
function recapPage(){const R=ui.rc||{};if(!ui.rcList||(ui.rs&&R[ui.rs]===undefined)||(!ui.rs&&ui.rcList.length)){loadRecaps(ui.rs);return `<section class="intro"><h1>Season recap</h1><p class="lede">Loading…</p></section>`;}
  const season=D.world?D.world.season:1;
  if(!ui.rcList.length)return `<section class="intro"><p class="eyebrow">Season ${season}</p><h1>Season recap</h1><p class="lede">Your first recap arrives the Monday morning after this season ends, with every golfer’s results and where your money came from and went.</p></section>`;
  const x=ui.rc[ui.rs];if(!x)return `<section class="intro"><h1>Season recap</h1><p class="lede">That recap isn’t available.</p></section>`;
  const chips=ui.rcList.length>1?`<div class="row nfil">${ui.rcList.map(s=>`<button class="btn sm${s===ui.rs?' on':''}" data-act="rcS" data-v="${s}">Season ${s}</button>`).join('')}</div>`:'';
  const K=Object.entries(x.kinds||{}),inc=K.filter(([,v])=>v.inn).sort((a,b)=>b[1].inn-a[1].inn),cost=K.filter(([,v])=>v.out).sort((a,b)=>b[1].out-a[1].out);
  const mline=(k,v,c)=>`<div class="mrow"><span>${esc(RKL[k]||k)}</span><b class="${c?'cost':'money'}">${fmt$(v)}</b></div>`;
  const gcard=g=>{const m=g.main,q=g.quick;
    return `<div class="recap-g"><div class="rc-top"><div class="rc-place"><b>${g.rank&&g.pts>0?ordS(g.rank):'–'}</b><span>${esc(isCol(g.tour)?'College':T(g.tour).name)}</span></div>
    <div class="rc-who"><button class="linkbtn" data-act="golfer" data-v="${g.id}">${flagHTML(g.country)}${esc(g.name)}</button><span class="small muted">${fmtPts(g.pts||0)} pts${g.title?' · <b class="pos">Season champion</b>':''}</span><span class="small">${esc(g.next||'')}</span></div>
    <div class="rc-pay"><b class="money ${g.inn-g.out<0?'neg':''}">${pm$(g.inn-g.out)}</b><span>for the season</span></div></div>
    ${m?`<div class="rstats"><div><b>${m.n}</b><span>Events</span></div><div><b>${m.made}</b><span>Cuts made</span></div><div><b>${m.wins}</b><span>Wins</span></div><div><b>${m.top10}</b><span>Top 10s</span></div><div><b>${m.best?ordS(m.best):'–'}</b><span>Best</span></div><div><b class="money">${fmt$(m.pay)}</b><span>Prize money</span></div></div>
    <p class="small">${m.won.length?`Won the ${m.won.map(esc).join(', the ')}.`:m.best?`Best finish: ${ordS(m.best)} at the ${esc(m.best_ev)}.`:''}${g.bonus?` Season bonus ${fmt$(g.bonus)}.`:''}</p>`:'<p class="small muted">No main tour events this season.</p>'}
    ${q?`<p class="small muted">Quick events: ${q.n} played, ${q.wins} won, ${fmt$(q.pay)} in prizes${q.doubled?`, ${q.doubled} Double/Triple Up${q.doubled===1?'':'s'} cashed`:''}${q.aces?`, ${q.aces} hole${q.aces===1?'':'s'} in one`:''}.</p>`:''}
    <p class="small muted">Money in ${fmt$(g.inn)} · out ${fmt$(g.out)}</p></div>`;};
  return `<section class="intro"><p class="eyebrow">${esc(D.me.name)}</p><h1>Season ${x.season} recap</h1><p class="lede">How your golfers did, and where your money came from and went.</p>${chips}</section>
<section class="sec"><div class="lstats rc4"><div><b class="money ${x.net<0?'neg':''}">${pm$(x.net)}</b><span>Net for the season</span></div><div><b>${x.wins}</b><span>Main tour wins</span></div><div><b>${x.top10}</b><span>Top 10s</span></div><div><b>${x.titles}</b><span>Season titles</span></div></div></section>
<section class="sec"><h2>Golfer by golfer</h2><div class="recap-gs">${x.golfers.map(gcard).join('')||'<p class="muted">No golfers played this season.</p>'}</div></section>
<section class="sec"><h2>The money</h2><div class="mcols"><div><h3>Came in <span class="money">${fmt$(x.inn)}</span></h3>${inc.map(([k,v])=>mline(k,v.inn)).join('')||'<p class="muted small">Nothing.</p>'}</div><div><h3>Went out <span>${fmt$(x.out)}</span></h3>${cost.map(([k,v])=>mline(k,v.out,1)).join('')||'<p class="muted small">Nothing.</p>'}</div></div><p class="small muted">Every line is in your Books.</p></section>`;}
// a link to the latest recap, for the News page
function recapLink(){if(!ui.rcList){loadRecaps();return '';}if(!ui.rcList.length)return '';const s=ui.rcList[0],ss=D.world&&D.world.season_start,fresh=s===(D.world?D.world.season:1)-1&&ss&&Date.now()-Date.parse(ss+'T05:00:00Z')<3*864e5;
  if(!fresh)return `<section class="sec"><button class="btn sm" data-act="go" data-v="recap">Season recaps</button></section>`;
  return `<section class="sec nudge"><p><b>Your Season ${s} recap</b> is ready: every golfer’s results and the season’s money.</p><button class="btn sm primary" data-act="go" data-v="recap">See the recap</button></section>`;}
/* ---------- the books: what every golfer has cost and earned you, and the ledger behind it ---------- */
const BKA=[['s','Short game'],['m','Irons'],['l','Long game'],['x','Head']];
const BKP=[['s','This season'],['m','Last 4 seasons'],['a','All time']];
const bkSince=()=>{const p=ui.bkp||'a',ss=D.world&&D.world.season_start;if(p==='a'||!ss)return null;return new Date(Date.parse(ss+'T05:00:00Z')-(p==='m'?21*864e5:0)).toISOString();};
async function loadBooks(force){const p=ui.bkp||'a',C=ui.bkAll??={},have=C[p];ui.books=have||null;if(ui.bkLoading===p||(!force&&have&&Date.now()-have.at<60000))return;ui.bkLoading=p;
  let B;try{const {data,error}=await SB.rpc('my_books',{since:bkSince()});if(error)throw error;const gs={};(data.gs||[]).forEach(g=>gs[g.id]=g);D.golfers.forEach(g=>gs[g.id]=g);
    B={at:Date.now(),gs,ev:(data.ev||[]).map(e=>({...e,fee:+e.fee,won:+e.won,n:+e.n,w:+e.w,pd:+e.pd,hp:+e.hp})),money:(data.money||[]).map(m=>({golfer_id:m.g,kind:m.k,area:m.a,amount:+m.v}))};}
  catch(e){B=have||{at:Date.now(),err:e.message};}
  C[p]=B;if(ui.bkLoading===p)ui.bkLoading=null;if((ui.bkp||'a')===p){ui.books=B;if(ui.view==='books')render();}}
// the ledger, a page at a time, for whatever filters are on
const bkLedKey=()=>[ui.bkp||'a',ui.bkg||'',ui.bkk||'all',ui.bkc||'all'].join('|');
async function loadLed(more){const k=bkLedKey(),L=ui.bkLed&&ui.bkLed.k===k?ui.bkLed:null;if(L&&(L.busy||(!more&&Date.now()-L.at<60000)))return;
  const off=more&&L?L.rows.length:0,N=ui.bkLed={k,rows:L?L.rows:[],n:L?L.n:null,sum:L?L.sum:0,at:Date.now(),busy:true};
  const {data,error}=await SB.rpc('my_ledger',{since:bkSince(),gid:ui.bkg||null,fam:(ui.bkk||'all')==='all'?null:ui.bkk,cat:(ui.bkc||'all')==='all'?null:ui.bkc,lim:50,off});
  N.busy=false;if(error)N.err=error.message;else{const seen=new Set(off?N.rows.map(r=>r.id):[]);N.rows=off?[...N.rows,...data.rows.filter(r=>!seen.has(r.id))]:data.rows;N.n=+data.n;N.sum=+data.sum;}
  if(ui.bkLed===N&&ui.view==='books')keepScroll(render);}
// the kinds of event the books are split into (the server's bk_cat gives each ledger line its key)
const BKC=[['Daily specials',[['du','Double Up'],['lms','Last Man Standing'],['tu','Triple Up'],['wta','Winner Take All'],['so','Shootout'],['p3','Par 3 Challenge'],['sk','Skins']]],
  ['Quick events',[['qf','Quick-Fire Open'],['mp','Match Play'],['tm','Team Match Play']]],['Tour events',[['tour','Regular events'],['maj','Majors'],['fin','Finales'],['cup','World Team Cup']]]];
const bkCn=c=>{for(const [,l] of BKC)for(const [k,n] of l)if(k===c)return n;return /^du/.test(c)?`Double Up $${c.slice(2)}`:c;};
const bkIn=(c,k)=>k===c||(c==='du'&&/^du/.test(k));
const bkEv=(ev,c)=>{const z={n:0,w:0,pd:0,hp:0,fee:0,won:0};for(const e of ev)if(c==='all'||bkIn(c,e.c))for(const k in z)z[k]+=e[k];z.net=z.won-z.fee;z.avg=z.n?z.net/z.n:0;return z;};
const bkStakes=ev=>[...new Set(ev.map(e=>e.c).filter(c=>/^du./.test(c)))].sort((a,b)=>{const v=x=>parseFloat(x.slice(2))*(/M$/.test(x)?1e6:/K$/.test(x)?1e3:1);return v(a)-v(b);});
const bkLine=z=>[z.n?`${z.n.toLocaleString()} played`:'',z.hp?`paid ${Math.round(z.pd/z.hp*100)}%`:'',z.w?`${z.w.toLocaleString()} won`:''].filter(Boolean).join(' · ');
const bkRow=(act,v,name,z,cls='')=>`<button class="bkr${cls}" data-act="${act}" data-v="${v}"><span class="bkn"><b>${name}</b><small>${bkLine(z)||(z.fee>0&&!z.won?'Playing now or about to':'&nbsp;')}</small></span><span class="bkv"><b class="${z.net<0?'neg':z.net>0?'pos':''}">${z.net>0?'+':''}${fmt$(z.net)}</b>${z.n?`<small>${z.avg>0?'+':''}${fmt$(z.avg)} each</small>`:''}</span></button>`;
// one golfer's (or the whole roster's) profit and loss, from his ledger lines
function bkSum(rows){const z={buy:0,train:0,ta:{s:0,m:0,l:0,x:0,old:0},clubs:0,caddy:0,entry:0,prize:0,bonus:0,nil:0,coach:0,sold:0,other:0,n:rows.length};
  for(const r of rows){const a=r.amount;switch(r.kind){
    case 'transfer':case 'recruit':if(a<0)z.buy-=a;else z.sold+=a;break;
    case 'lesson':z.train-=a;z.ta[r.area&&z.ta[r.area]!==undefined&&r.area!=='old'?r.area:'old']-=a;break;
    case 'gear':if(r.area==='x')z.caddy-=a;else z.clubs-=a;break;
    case 'entry':case 'refund':z.entry-=a;break;/* a refund (withdrawing) takes the fee back off */
    case 'prize':z.prize+=a;break;case 'bonus':z.bonus+=a;break;case 'nil':z.nil+=a;break;case 'coaching':z.coach+=a;break;
    default:z.other+=a;}}
  z.spent=z.buy+z.train+z.clubs+z.caddy+z.entry;z.earned=z.prize+z.bonus+z.nil+z.coach+z.sold;z.net=z.earned-z.spent;return z;}
const bkNow=g=>!g?'':g.manager_id!==D.user.id?(g.retired?'Retired':`Now with ${g.stable||'another roster'}`):g.retired?'Your coach':isCol(g.tour)?'College':T(g.tour).name;
const bkMoney=(v,sign)=>v?`<span class="${sign&&v<0?'neg':sign&&v>0?'pos':''}">${sign&&v>0?'+':''}${fmt$(v)}</span>`:'<span class="muted">–</span>';
const BKK=[['all','Everything'],['train','Training'],['gear','Clubs & caddy'],['entry','Entry fees'],['win','Winnings & bonuses'],['transfer','Buying & selling'],['other','Other']];
const bkKind=r=>r.kind==='lesson'?'train':r.kind==='gear'?'gear':r.kind==='entry'?'entry':['prize','bonus','nil','coaching'].includes(r.kind)?'win':['transfer','recruit'].includes(r.kind)?'transfer':'other';
const bkLabel=r=>r.kind==='lesson'?`Lesson${r.area&&UMBK(r.area)?' · '+UMBK(r.area):''}`:r.kind==='gear'?(r.area==='x'?'Caddy':'Clubs'):{entry:'Entry fee',prize:'Prize money',bonus:'Bonus',nil:'NIL deal',coaching:'Coaching fee',transfer:'Transfer',recruit:/^Scouting/.test(r.note||'')?'Scouting':'Signing fee',refund:'Refund',admin:'Commissioner'}[r.kind]||r.kind;
const UMBK=u=>(BKA.find(x=>x[0]===u)||[])[1];
/* ---------- Terms of Use: every manager accepts the current version once before playing on ---------- */
const TERMS_V='2026-12-10';
function termsBody(){const st=S(),c=st.contact_email?`<b>${esc(st.contact_email)}</b>`:'the league commissioner (the game’s admin)';
  return `<div class="terms">
<h3>1. What Range Rat is</h3><p>Range Rat is a free online golf management game, run as a hobby for fun and entertainment. These terms are an agreement between you and the owner of Range Rat ("we"). By playing, you agree to them.</p>
<h3>2. Who can play</h3><p>You must be at least 13 years old to play. If you are under 18, you may only buy anything in the Store with the permission of a parent or guardian, who then agrees to these terms for you.</p>
<h3>3. Your account</h3><p>Keep your password to yourself; you are responsible for what happens on your account. One person, one account: running extra accounts to pass golfers, cash or anything else to yourself is not allowed.</p>
<h3>4. Game money and items have no real-world value</h3><p>Game cash, golfers, coaches, clubs, caddies and everything else in Range Rat exist only in the game. They are not money or property. You get a limited, personal right to use them while you play; they belong to the game. They can never be cashed out, refunded for real money (except as section 6 says), or exchanged for anything of real value.</p>
<h3>5. No real-money trading</h3><p>You may not buy, sell or trade accounts, golfers, game cash or any other game item for real money or anything of value outside the game, with anyone. Accounts involved can be closed and their items removed.</p>
<h3>6. Store purchases</h3><p>The Store sells game cash and club packs for real money, processed by Stripe; we never see or store your card details. Prices are in US dollars. Everything bought is a digital item delivered straight into the game, and all sales are final once it is delivered. If something you paid for never arrives, or you were charged by mistake, contact ${c} within 14 days and we will fix it or refund you. If you dispute a payment with your bank instead of asking us first, we may close the account. Purchases don't guarantee results: golf in Range Rat is simulated and involves chance.</p>
<h3>7. Contests in the game</h3><p>Entry fees, purses, prizes, Double Ups and every other contest are paid in game cash only, and their results come from a simulation with an element of chance. No contest offers, or can lead to, any prize of real-world value.</p>
<h3>8. Fair play</h3><p>Don't cheat, use bugs, scripts or automated tools, interfere with the game or other players' accounts, or post anything abusive, hateful or illegal (including in names). We may reset or remove items gained through a bug or cheating.</p>
<h3>9. Changes, outages and the end of the game</h3><p>Range Rat is a game in development. We can change, rebalance, reset, pause or shut down any part of it, including game cash, golfers and prices, at any time, with or without notice. If the whole game shuts down, game items end with it and nothing is owed for them.</p>
<h3>10. Closing accounts</h3><p>You can stop playing at any time. We can suspend or close an account that breaks these terms; any game items on it end too.</p>
<h3>11. Your information</h3><p>We keep your email address (to sign you in), your game data, and, if you turn alerts on, what your device needs to receive them. Payment details are handled by Stripe. We don't sell your information or use it for advertising. Ask ${c} to have your account and its information deleted.</p>
<h3>12. No warranty, limited liability</h3><p>The game is provided "as is", without any warranty. To the fullest extent the law allows, we are not liable for any indirect or consequential loss, and our total liability to you for anything to do with Range Rat is limited to what you paid in the Store in the 12 months before the claim.</p>
<h3>13. Law</h3><p>These terms are governed by the laws of the State of Florida, USA. If part of them can't be enforced, the rest still applies.</p>
<h3>14. Changes to these terms</h3><p>We may update these terms. If we do, you'll be asked to accept the new version before playing on.</p>
<p class="muted small">Version ${TERMS_V}.</p></div>`;}
function termsPage(){const ok=D.me&&D.me.terms_v===TERMS_V;
  if(!D.me)return `<section class="intro"><p class="eyebrow">Range Rat</p><h1>Terms of Use</h1></section><section class="sec">${termsBody()}</section><section class="sec"><button class="btn sm" data-act="go" data-v="auth">\u2190 Back</button></section>`;
  if(ok)return `<section class="intro"><p class="eyebrow">Range Rat</p><h1>Terms of Use</h1><p class="lede">The rules of the game, including the Store.</p></section>
<section class="sec">${termsBody()}</section>
<section class="sec"><p class="muted small">You accepted these terms${D.me.terms_at?' on '+new Date(D.me.terms_at).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):''}.</p><button class="btn sm" data-act="go" data-v="stable">\u2190 Back</button></section>`;
  // first visit: a short summary and the two ticks up front; the full text one tap away
  return `<section class="intro"><p class="eyebrow">One last thing</p><h1>Before you tee off</h1><p class="lede">Range Rat is a free game. Here are the ground rules in plain words.</p></section>
<section class="sec"><ul class="tsum">
<li><b>It\u2019s a game.</b> Game cash, golfers and clubs have no real-world value and can\u2019t be cashed out.</li>
<li><b>Free to play.</b> The optional Store sells game cash and club packs; purchases are final once delivered.</li>
<li><b>Play fair.</b> No cheating, bug abuse, bots or abusive names.</li>
<li><b>Your info stays private.</b> We keep only what\u2019s needed to run your account, and never sell it.</li></ul>
<details class="tfull"><summary>Read the full Terms of Use</summary>${termsBody()}</details></section>
<section class="sec tacc"><label class="chk"><input type="checkbox" id="tAgree"> I agree to the Terms of Use.</label><label class="chk"><input type="checkbox" id="tAge"> I am 13 or older.</label><button class="btn primary" data-act="tAccept"${ui.busy?' disabled':''}>Accept and start playing</button>${flash()}</section>`;}
/* ---------- the store: game cash and club packs for real money (Stripe Checkout) ---------- */
const usd=n=>'$'+(+n).toFixed(2);
function storeHTML(){const st=S();if(!st.store_on)return '';
  if(isGuest()||needsPass())return `<section class="sec"><p class="hand">The Store opens once your progress is saved with an email, so anything you buy is safe on your account.</p><div class="row"><button class="btn primary" data-act="go" data-v="save">Save my progress</button></div></section>`;
  if(D.me.terms_v!==TERMS_V)return `<section class="sec tacc"><h2>One quick thing</h2><p class="muted small">Before your first purchase, please agree to the <button class="linkbtn" data-act="go" data-v="terms">Terms of Use</button>. In short: game cash and items have no real-world value and purchases are final once delivered.</p><label class="chk"><input type="checkbox" id="tAgree"> I agree to the Terms of Use.</label><label class="chk"><input type="checkbox" id="tAge"> I am 13 or older.</label><button class="btn primary" data-act="tAccept"${ui.busy?' disabled':''}>Agree and open the Store</button>${flash()}</section>`;
  const packs=[['cash_s',st.store_cash_s_usd,st.store_cash_s_amt],['cash_m',st.store_cash_m_usd,st.store_cash_m_amt],['cash_l',st.store_cash_l_usd,st.store_cash_l_amt]];
  const gs=D.golfers.filter(g=>!g.retired&&'sml'.split('').some(u=>!((g.eq||{})[u])));
  const g0=gs.find(g=>g.id===ui.stG)||gs[0],sets=g0?'sml'.split('').filter(u=>!((g0.eq||{})[u])):[],u0=sets.includes(ui.stU)?ui.stU:sets[0];
  ui.stG=g0?g0.id:null;ui.stU=u0||null;
  const AREA={s:'Short game',m:'Irons',l:'Long game'};
  const gCard=(g,sel=g0,act='stPickG')=>{const o=Math.round(ovr(g.sk));return `<button class="stg${g===sel?' on':''}" data-act="${act}" data-v="${g.id}" aria-pressed="${g===sel}">${avatarO(g)}<span class="stgw"><b>${esc(g.name)}</b><span class="muted small">Age ${ageOf(g.yr)} \u00b7 ${T(g.tour).name}</span>${gearPips(g)}</span><span class="srovr" style="color:${barC(o)}">${o}<small>OVR</small></span></button>`;};
  const uCard=u=>{const e=(g0.eq||{})[u]||0,ok=!e,v=Math.round(um(g0.sk,u));return `<button class="stu${ok&&u===u0?' on':''}" data-act="stPickU" data-v="${u}"${ok?'':' disabled'} aria-pressed="${ok&&u===u0}"><b>${EQN[u]}</b><span class="muted small">Helps his ${AREA[u]} (<b style="color:${barC(v)}">${v}</b>)</span><span class="stlv">${ok?`${pips(0,3)} <span class="muted small">${EQL[0]}</span> \u2192 ${pips(2,3)} <b>${EQL[2]}</b>`:`${pips(e,3)} <span class="muted small">Already ${EQL[e]}</span>`}</span></button>`;};
  const bgs=D.golfers.filter(g=>!g.retired&&'smlx'.split('').some(u=>((g.eq||{})[u]||0)<2)),b0=bgs.find(g=>g.id===ui.bgG)||bgs[0];ui.bgG=b0?b0.id:null;
  const PART={s:'Wedges and putter',m:'Irons',l:'Driver and woods',x:'Caddy'};
  const bRow=u=>{const e=(b0.eq||{})[u]||0,lv=u==='x'?CADL:EQL;return `<div class="bgrow"><b>${PART[u]}</b><span class="stlv">${e<2?`${pips(e,3)} \u2192 ${pips(2,3)} <b>${lv[2]}</b>`:`${pips(e,3)} <span class="muted small">already ${lv[e]}</span>`}</span></div>`;};
  const bundle=`<div class="sitem wide bundle"><span class="tag hot">Best value</span><b>Full bag pack</b><span class="muted small">Every set of clubs <i>and</i> his caddy up to level 2 (${EQL[2]}), plus <b class="money">${fmt$(st.store_bundle_cash)}</b> game cash in your bank. Anything already at level 2 or higher stays as it is.</span>${b0?`<h3 class="sth">Pick a golfer</h3><div class="stgs">${bgs.map(g=>gCard(g,b0,'bgPick')).join('')}</div><div class="bgrows">${'smlx'.split('').map(bRow).join('')}</div>
<div class="stbuy"><span><b>Full bag</b> for <b>${esc(b0.name)}</b> + ${fmt$(st.store_bundle_cash)}</span><button class="btn primary" data-act="storeBuy" data-v="bundle"${ui.busy?' disabled':''}>Buy for ${usd(st.store_bundle_usd)}</button></div>`:'<p class="muted small">Every golfer of yours already has level 2 or better everywhere.</p>'}</div>`;
  const club=g0?`<h3 class="sth">1. Pick a golfer</h3><div class="stgs">${gs.map(g=>gCard(g)).join('')}</div>${D.golfers.filter(g=>!g.retired).length>gs.length?`<p class="muted small">Golfers whose clubs are all past stock aren\u2019t listed.</p>`:''}
<h3 class="sth">2. Pick his clubs</h3><div class="stus">${'sml'.split('').map(uCard).join('')}</div>
<div class="stbuy"><span><b>${EQL[2]} ${EQN[u0].toLowerCase()}</b> for <b>${esc(g0.name)}</b><span class="muted small"> \u00b7 worth ${fmt$(EQC[0]+EQC[1])} in game cash</span></span><button class="btn primary" data-act="storeBuy" data-v="clubs"${ui.busy?' disabled':''}>Buy for ${usd(st.store_clubs_usd)}</button></div>`:'<p class="muted small">All your golfers\u2019 clubs are already past stock.</p>';
  return `<section class="sec store" id="store"><h2>Packs</h2><p class="muted small">Pay with a card through Stripe. Everything you buy stays in the game: game cash and clubs can never be turned back into real money. All sales are final once delivered; see the <button class="linkbtn" data-act="go" data-v="terms">Terms of Use</button>.</p>
<label class="chk"><input type="checkbox" id="st18" data-change="st18"${ui.st18?' checked':''}> I am 18 or older, or have a parent's or guardian's permission to buy.</label>
<div class="storeg">${packs.map(([k,p,a])=>`<div class="sitem"><b class="money">${fmt$(a)}</b><span class="muted small">game cash</span><button class="btn sm primary" data-act="storeBuy" data-v="${k}"${ui.busy?' disabled':''}>${usd(p)}</button></div>`).join('')}
${bundle}<div class="sitem wide"><b>Club pack</b><span class="muted small">Takes one set of a golfer's clubs from ${EQL[0]} straight to ${EQL[2]}, two upgrades in one. The clubs stay with him if he's sold.</span>${club}</div></div>${flash()}</section>`;}
function storePage(){const on=S().store_on;return `<section class="intro"><p class="eyebrow">Pro shop</p><h1>Store</h1><p class="lede">Apparel for your golfers, paid with game cash${on?', plus game cash and club packs paid by card':''}.</p></section>${apparelHTML()}${on?storeHTML():''}`;}
function booksHTML(){loadBooks();const B=ui.books,intro='<section class="intro evin"><h1>Books</h1></section>';
  const per=`<label class="bkf">When<select id="bkP" data-change="bkP">${BKP.map(([k,l])=>`<option value="${k}"${(ui.bkp||'a')===k?' selected':''}>${l}</option>`).join('')}</select></label>`;
  if(!B)return intro+`<section class="sec bk-top"><div class="bkfs">${per}</div><p class="muted">Adding up your books…</p></section>`;
  if(B.err)return intro+`<section class="sec"><p class="hand">Couldn't load your books: ${esc(B.err)}</p></section>`;
  const mine=g=>g.manager_id===D.user.id,sel=ui.bkg&&(B.gs[ui.bkg]||D.golfers.find(g=>g.id===ui.bkg))?ui.bkg:null,g1=sel?B.gs[sel]||D.golfers.find(g=>g.id===sel):null;
  const nm=(a,b)=>a.name.localeCompare(b.name),all=Object.values(B.gs),grp=(t,l)=>l.length?`<optgroup label="${t}">${l.sort(nm).map(g=>`<option value="${g.id}"${g.id===sel?' selected':''}>${esc(g.name)}</option>`).join('')}</optgroup>`:'';
  const who=`<label class="bkf">Golfer<select id="bkG" data-change="bkG"><option value="">All golfers</option>${grp('On your roster',all.filter(g=>mine(g)&&!g.retired))}${grp('Your coaches',all.filter(g=>mine(g)&&g.retired))}${grp('No longer yours',all.filter(g=>!mine(g)))}</select></label>`;
  const Z=bkSum(sel?B.money.filter(m=>m.golfer_id===sel):B.money),ev=sel?B.ev.filter(e=>e.g===sel):B.ev;
  const tabs=[['e','By event'],...(sel?[]:[['g','By golfer']]),['m','In & out'],['l','Ledger']],t=tabs.some(x=>x[0]===ui.bkt)?ui.bkt:'e';
  const top=`<section class="sec bk-top"><div class="bkfs">${who}${per}</div>
  ${g1?`<div class="row bk-h"><h2>${flagHTML(g1.country)}${esc(g1.name)}</h2><span class="muted small">${esc(bkNow(g1))}</span>${mine(g1)?`<button class="btn sm" data-act="golfer" data-v="${g1.id}">His page</button>`:''}</div>`:''}
  <div class="bk-pl"><div><span>Spent</span><b class="neg">${fmtS(Z.spent)}</b></div><div><span>Brought in</span><b class="pos">${fmtS(Z.earned)}</b></div><div><span>${Z.net>=0?'Profit':'Loss'}</span><b class="${Z.net>=0?'pos':'neg'}">${Z.net>=0?'+':'−'}${fmtS(Math.abs(Z.net))}</b></div></div></section>${pTabs('bkt',t,tabs)}`;
  return intro+top+(t==='g'?bkGolfers(B):t==='m'?bkMoneyHTML(Z,g1):t==='l'?bkLedger(B,sel):bkEvents(ev,Z,sel));}
// profit and loss on every kind of event
function bkEvents(ev,Z,sel){const act=sel?'bkcl':'bkcg',st=bkStakes(ev),season=Z.prize+Z.bonus-ev.reduce((a,e)=>a+e.won,0);
  const secs=BKC.map(([h,l])=>{const rows=l.map(([c,n])=>({c,n,z:bkEv(ev,c)})).filter(x=>x.z.n||x.z.net||x.z.won),bon=h==='Tour events'&&season?season:0;if(!rows.length&&!bon)return '';
    const tot=rows.reduce((a,x)=>a+x.z.net,0)+bon;
    return `<section class="sec bksec"><div class="bksh"><h2>${h}</h2><b class="${tot<0?'neg':'pos'}">${tot>0?'+':''}${fmt$(tot)}</b></div><div class="bkl">${rows.sort((a,b)=>b.z.net-a.z.net).map(x=>bkRow(x.c==='tm'?'bkcl':act,x.c,x.n,x.z)+(x.c==='du'&&st.length>1?st.map(c=>bkRow(act,c,`$${c.slice(2)} entry`,bkEv(ev,c),' sub')).join(''):'')).join('')}${bon?`<div class="bkr flat"><span class="bkn"><b>Season bonuses</b><small>For finishing high in the season standings</small></span><span class="bkv"><b class="pos">+${fmt$(bon)}</b></span></div>`:''}</div></section>`;}).join('');
  // what he's best and worst at, by the average result, once he has played it a few times
  let tip='';if(sel){const L=BKC[0][1].map(([c,n])=>({n,z:bkEv(ev,c)})).filter(x=>x.z.n>=3&&x.z.fee>0).map(x=>({...x,r:x.z.net/x.z.fee})).sort((a,b)=>b.r-a.r);
    const say=x=>`<b>${x.n}</b> (${x.r>=0?'makes':'loses'} ${fmtC(Math.abs(x.r))} per $1 entered)`;
    if(L.length>1)tip=`<p class="bktip">Best daily special: ${say(L[0])}. Weakest: ${say(L[L.length-1])}.</p>`;}
  return (secs?tip+secs:'<section class="sec"><p class="muted">No events in this time yet.</p></section>')+`<p class="muted small bknote">Each amount is prizes minus entry fees. “Paid” is how often ${sel?'he':'your golfers'} finished in the money. Tap a row to see ${sel?'every payment behind it':'which golfers do best at it'}.</p>`;}
const fmtC=v=>v<1?Math.round(v*100)+'¢':'$'+v.toFixed(2);
// every golfer ranked, overall or on one kind of event
// after a tap in a long list, bring the tabs back to the top of the screen
const bkUp=()=>{const t=document.querySelector('.ptabs');if(t&&t.getBoundingClientRect().top<0)t.scrollIntoView();};
const BKS=[['net','Most profit'],['low','Least profit'],['avg','Best average'],['pd','Paid most often'],['n','Most played']];
function bkGolfers(B){const c=ui.bkc&&ui.bkc!=='all'&&ui.bkc!=='tm'?ui.bkc:'all',w=ui.bkw||'mine',s0=ui.bks||'net',s=c==='all'&&!['net','low'].includes(s0)?'net':s0,st=bkStakes(B.ev);
  const evs={},mon={};B.ev.forEach(e=>e.g&&(evs[e.g]??=[]).push(e));B.money.forEach(m=>m.golfer_id&&(mon[m.golfer_id]??=[]).push(m));
  const opt=(k,l)=>`<option value="${k}"${c===k?' selected':''}>${l}</option>`;
  let L=Object.values(B.gs).filter(g=>w==='all'||(g.manager_id===D.user.id)===(w==='mine')).map(g=>{const e=bkEv(evs[g.id]||[],c);if(c!=='all')return {g,z:e};const m=bkSum(mon[g.id]||[]);return {g,m,z:{...e,net:m.net}};}).filter(x=>c==='all'?x.m.n:x.z.n||x.z.fee||x.z.won);
  const F={net:x=>x.z.net,low:x=>-x.z.net,avg:x=>x.z.avg,pd:x=>x.z.hp?x.z.pd/x.z.hp:-1,n:x=>x.z.n}[s];L.sort((a,b)=>F(b)-F(a)||b.z.net-a.z.net||a.g.name.localeCompare(b.g.name));
  return `<section class="sec bksec"><div class="bkfs"><label class="bkf">Money from<select id="bkC" data-change="bkC">${opt('all','Everything')}${BKC.map(([h,l])=>`<optgroup label="${h}">${l.filter(x=>x[0]!=='tm').map(([k,n])=>opt(k,n)+(k==='du'&&st.length>1?st.map(d=>opt(d,'\u2003$'+d.slice(2)+' entry')).join(''):'')).join('')}</optgroup>`).join('')}</select></label>
  <label class="bkf">Order<select id="bkS" data-change="bkS">${BKS.filter(x=>c!=='all'||x[0]==='net'||x[0]==='low').map(([k,l])=>`<option value="${k}"${s===k?' selected':''}>${l}</option>`).join('')}</select></label>
  <label class="bkf">Show<select id="bkW" data-change="bkW">${[['mine','Your golfers'],['gone','No longer yours'],['all','Everyone']].map(([k,l])=>`<option value="${k}"${w===k?' selected':''}>${l}</option>`).join('')}</select></label></div>
  ${L.length?`<div class="bkl num">${L.map(({g,z,m})=>c==='all'?`<button class="bkr" data-act="bkg" data-v="${g.id}"><span class="bkn"><b>${flagHTML(g.country)}${esc(g.name)}</b><small>Spent ${fmtS(m.spent)} · brought in ${fmtS(m.earned)}</small></span><span class="bkv"><b class="${m.net<0?'neg':m.net>0?'pos':''}">${m.net>0?'+':''}${fmt$(m.net)}</b><small>${esc(bkNow(g))}</small></span></button>`:bkRow('bkg',g.id,flagHTML(g.country)+esc(g.name),z)).join('')}</div>`:`<p class="muted">Nobody has ${c==='all'?'any money in or out':`played ${/^du/.test(c)?'a '+bkCn(c):'one of these'}`} in this time.</p>`}
  <p class="muted small bknote">${c==='all'?'Everything: buying, training, clubs, caddies and entries against prizes, bonuses, NIL deals and sales.':'Prizes minus entry fees on these events only.'} Tap a golfer for his own books.</p></section>`;}
const fmtS=v=>v>=1e6?'$'+(v/1e6).toFixed(v>=1e7?1:2).replace(/\.?0+$/,'')+'M':v>=1e3?'$'+Math.round(v/1e3)+'K':fmt$(v);
function bkMoneyHTML(Z,g1){const tmax=Math.max(1,...BKA.map(([u])=>Z.ta[u]),Z.ta.old);
  return `<section class="sec bksec"><div class="bk-cols"><div class="bk-box"><h3>Spending</h3><dl>
   <dt>${g1?'Bought him':'Buying golfers'}</dt><dd>${bkMoney(Z.buy)}</dd><dt>Training (lessons)</dt><dd>${bkMoney(Z.train)}</dd><dt>Clubs</dt><dd>${bkMoney(Z.clubs)}</dd><dt>Caddies</dt><dd>${bkMoney(Z.caddy)}</dd><dt>Entry fees</dt><dd>${bkMoney(Z.entry)}</dd><dt class="tot">Total</dt><dd class="tot">${bkMoney(Z.spent)}</dd></dl></div>
   <div class="bk-box"><h3>Income</h3><dl><dt>Prize money</dt><dd>${bkMoney(Z.prize)}</dd><dt>Bonuses</dt><dd>${bkMoney(Z.bonus)}</dd><dt>NIL deals</dt><dd>${bkMoney(Z.nil)}</dd>${Z.coach?`<dt>Coaching fees</dt><dd>${bkMoney(Z.coach)}</dd>`:''}<dt>${g1?'Sold him':'Selling golfers'}</dt><dd>${bkMoney(Z.sold)}</dd><dt class="tot">Total</dt><dd class="tot">${bkMoney(Z.earned)}</dd></dl></div>
   <div class="bk-box"><h3>Training by area</h3><div class="bk-bars">${BKA.map(([u,l])=>`<span>${l}</span><span class="track"><i style="width:${Z.ta[u]/tmax*100}%"></i></span><b>${fmt$(Z.ta[u])}</b>`).join('')}${Z.ta.old?`<span class="muted">Before Dec 3</span><span class="track"><i class="old" style="width:${Z.ta.old/tmax*100}%"></i></span><b>${fmt$(Z.ta.old)}</b>`:''}</div>${Z.ta.old?`<p class="muted small">Lessons before Dec 3 weren't tagged by area, so they sit in their own line.</p>`:''}</div></div>
  ${Z.other?`<p class="muted small bknote">Not counted above: ${bkMoney(Z.other,true)} from the Store, apparel, name changes and commissioner changes.</p>`:''}</section>`;}
function bkLedger(B,sel){const k=ui.bkk||'all',c=ui.bkc||'all';loadLed();const L=ui.bkLed&&ui.bkLed.k===bkLedKey()?ui.bkLed:null,st=bkStakes(B.ev),opt=(v,l)=>`<option value="${v}"${c===v?' selected':''}>${l}</option>`;
  const body=!L||L.n==null?`<p class="${L&&L.err?'hand':'muted'}">${L&&L.err?esc(L.err):'Loading…'}</p>`:!L.n?'<p class="muted">Nothing here with these filters.</p>':`<p class="bktot">${L.n.toLocaleString()} payment${L.n===1?'':'s'}, ${bkMoney(L.sum,true)} in all</p><div class="bkl led">${L.rows.map(r=>`<div class="bkr flat"><span class="bkn"><b>${esc(bkLabel(r))}</b><small>${esc(r.note||'')}</small></span><span class="bkv"><b class="${r.amount<0?'neg':r.amount>0?'pos':''}">${r.amount>0?'+':''}${fmt$(r.amount)}</b><small>${new Date(r.at).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'})}</small></span></div>`).join('')}</div>${L.rows.length<L.n?`<button class="btn sm" data-act="bkmore"${L.busy?' disabled':''}>${L.busy?'Loading…':'Show 50 more'}</button>`:''}`;
  return `<section class="sec bksec"><div class="bkfs"><label class="bkf">Type<select id="bkK" data-change="bkK">${BKK.map(([v,l])=>`<option value="${v}"${k===v?' selected':''}>${l}</option>`).join('')}</select></label><label class="bkf">Event<select id="bkC" data-change="bkC">${opt('all','Any')}${BKC.map(([h,l])=>`<optgroup label="${h}">${l.map(([v,n])=>opt(v,n)+(v==='du'&&st.length>1?st.map(d=>opt(d,'\u2003$'+d.slice(2)+' entry')).join(''):'')).join('')}</optgroup>`).join('')}</select></label></div>${body}</section>`;}
/* ---------- your results: every finished event your golfers played, at a glance ---------- */
async function loadRes(force){if(ui.resL||(!force&&ui.res&&Date.now()-ui.res.at<45000))return;ui.resL=true;
  const {data,error}=await SB.rpc('my_results',{since:new Date(Date.now()-36*36e5).toISOString()});ui.resL=false;
  const by=new Map();for(const r of data||[]){if(!by.has(r.event_id))by.set(r.event_id,{id:r.event_id,name:r.name,tour:r.tour,at:r.starts_at,field:r.field,rows:[]});by.get(r.event_id).rows.push(r);}
  ui.res={at:Date.now(),err:error&&error.message,evs:[...by.values()],by};if(ui.view==='events')keepScroll(render);}
const resKind=t=>/^qf:/.test(t)?'Quick-Fire':/^d[abc]:/.test(t)?'Daily special':/^tm:/.test(t)?'Team':/^mp:/.test(t)?'Match Play':'Tour';
// tour prize money doesn't include the hole-in-one bonus (it's paid on its own), so it's added here; quick events already count it
const aceBon=(tour,n)=>n&&(!String(tour).includes(':')||/^wc:/.test(tour))?n*S().ace_bonus:0;
const acesIn=p=>(p.scores||[]).reduce((a,r)=>a+r.filter(x=>x===1).length,0);
const aceNote=(p,e)=>{const b=p.managed&&!e.test?aceBon(e.tour,acesIn(p)):0,cn=p.extra&&p.extra.con;return cn?cn.map(c=>`<small class="acep">+${fmt$(p.extra.conv/cn.length)} ${conN(c.k).toLowerCase()}</small>`).join(''):b?`<small class="acep">+${fmt$(b)} ace</small>`:'';};
function resWon(r){return (Number(r.pay)||0)+aceBon(r.tour,r.aces);}
function resLine(r){const out=r.cut?'Missed cut':r.pos||'?';const dub=/^d[abc]:/.test(r.tour);
  return `<tr class="${(dub?resWon(r)>(Number(r.fee)||0):resWon(r))?'win':''}"><td><button class="linkbtn" data-act="golfer" data-v="${r.golfer_id}">${flagHTML(r.country)}${esc(r.golfer)}</button>${r.aces?' <span class="tag hot">Ace</span>':''}</td><td class="num"><b>${esc(out)}</b></td><td class="num">${dub?(()=>{const n=resWon(r)-(Number(r.fee)||0);return n>0?`<span class="pos">+${fmt$(n)}</span>`:n<0?`<span class="neg">−${fmt$(-n)}</span>`:'<span class="muted">Even</span>';})():resWon(r)?`<span class="pos">${fmt$(resWon(r))}</span>${aceBon(r.tour,r.aces)?`<small class="muted acep">${fmt$(aceBon(r.tour,r.aces))} ace</small>`:''}`:'<span class="muted">–</span>'}</td><td class="num">${r.ev_par==null?'':fmtPar(r.ev_par)}${r.rounds&&r.rounds.length?`<small class="muted"> ${r.rounds.join('-')}</small>`:''}</td></tr>`;}
function resSummary(ev){const rs=ev.rows,best=rs.filter(r=>!r.cut&&r.pos_n).sort((a,b)=>a.pos_n-b.pos_n)[0],won=rs.reduce((a,r)=>a+resWon(r),0),fees=rs.reduce((a,r)=>a+(Number(r.fee)||0),0),net=won-fees,dub=/^d[abc]:/.test(ev.tour);
  return `${rs.length} golfer${rs.length===1?'':'s'}${best?` · best <b>${esc(best.pos)}</b>`:''}${dub?` · ${rs.filter(r=>resWon(r)>(Number(r.fee)||0)).length} of ${rs.length} in the money`:''}${won||fees?` · ${net?`<span class="${net>0?'pos':'neg'}">${net>0?'+':'−'}${fmt$(Math.abs(net))}</span>`:'broke even'}`:''}`;}
function resultsHTML(){loadRes();const R=ui.res;if(!R)return '<p class="muted">Loading your results…</p>';if(R.err)return `<p class="hand">Couldn't load your results: ${esc(R.err)}</p>`;
  const kinds=[...new Set(R.evs.map(ev=>resKind(ev.tour)))],f=kinds.includes(ui.resF)?ui.resF:'all',evs=R.evs.filter(ev=>f==='all'||resKind(ev.tour)===f),oth=D.events.filter(e=>e.status==='final'&&!isQk(e)&&!R.by.has(e.id)).reverse().slice(0,12);
  const fil=`<div class="pfil"><label for="resF">Show</label><select id="resF" data-change="resF"><option value="all">Everything</option>${kinds.map(k=>`<option value="${k}"${f===k?' selected':''}>${k==='Tour'?'Tour events':k==='Daily special'?'Daily specials':k==='Team'?'Team Match Play':k}</option>`).join('')}</select></div>`;
  const others=oth.length?`<details class="pmore"><summary>Other tour events (${oth.length})</summary><div class="evlist">${oth.map(e=>`<button class="evl" data-act="board" data-v="${e.id}"><span class="evt">${new Date(e.starts_at).toLocaleDateString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric'})}</span><span class="evm"><b>${majTag(e)}${esc(e.name)}</b><small>${T(e.tour).name}</small></span><span class="evgo">Results</span></button>`).join('')}</div></details>`:'';
  if(!evs.length)return `<p class="muted">None of your golfers have finished an event in the last day and a half.</p>${others}`;const lim=ui.resN||10,open=ui.resOpen||{};
  const tot=evs.reduce((a,ev)=>a+ev.rows.reduce((b,r)=>b+resWon(r)-(Number(r.fee)||0),0),0);
  return `<section class="res">${fil}<p class="muted small">The last day and a half, after entry fees: <b class="${tot>=0?'pos':'neg'}">${tot>=0?'+':'−'}${fmt$(Math.abs(tot))}</b>.</p>
  ${evs.slice(0,lim).map(ev=>{const mn=!ev.tour.includes(':');return `<details class="resev${mn?' main':''}"${open[ev.id]?' open':''} data-rid="${ev.id}"><summary><span class="rwhen">${dayOf(ev.at)==='Today'?'':new Date(ev.at).toLocaleDateString('en-US',{timeZone:'America/New_York',weekday:'short'})+' '}${clockOf(ev.at)}</span><span class="rname"><b>${esc(ev.name)}</b> <span class="muted small">${esc(T(ev.tour).name.replace(/^Double Up \S+ · /,''))}</span></span><span class="rsum small">${resSummary(ev)}</span></summary>
    <div class="scroll"><table class="tbl rtbl"><thead><tr><th>Golfer</th><th class="num">Pos</th><th class="num">${/^d[abc]:/.test(ev.tour)?'Result':'Won'}</th><th class="num">Score</th></tr></thead><tbody>${ev.rows.map(resLine).join('')}</tbody></table></div>
    <button class="btn sm" data-act="board" data-v="${ev.id}">Full leaderboard</button></details>`;}).join('')}
  ${evs.length>lim?`<button class="btn sm" data-act="resMore">Show ${Math.min(10,evs.length-lim)} more</button>`:''}${others}</section>`;}
/* ---------- phone and desktop alerts (web push) ---------- */
const VAPID_PUB='BGGLq5kN-J0Gpv8v_GJzKQs1I1lRBaMnZrGxs4UzCYhlthPXoWoIg-h16H610fGlPbHilqMLmmXRbTgjX9r-zZg'; // public by design
const PUSHK=[['offers','Offers for your golfers and coaches, and sales'],['watch','A golfer on your watch list goes up for sale'],['results','Your golfers’ Quick-Fire and daily special results'],['start','Your golfers’ main tour event is about to start'],['recap','Your season recap, Monday mornings'],['announce','Announcements from the commissioner']];
const PUSHDEF={offers:true,watch:true,results:false,start:true,recap:true,announce:true};
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const pushOK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function b64uToBytes(s){const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0));}
let swReg=null;
// back from the Stripe checkout page
(()=>{let q;try{q=new URLSearchParams(location.search).get('store');}catch(_){}if(!q)return;history.replaceState(null,'',location.pathname+location.hash);
  if(q==='ok'){ui.msg='Thanks! Your purchase is on its way: it shows up in your bank (or his bag) within a few seconds.';setTimeout(()=>{if(D.me)load().then(render);},6000);setTimeout(()=>{if(D.me)load().then(render);},15000);}
  else ui.msg='Checkout cancelled. Nothing was charged.';})();
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{swReg=r;r.update().catch(()=>{});}).catch(()=>{});
  // a tapped alert, with the game already open: go to the page it's about
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.go)goRoute(e.data.go);});}
function goRoute(url){let h='';try{h=new URL(url,location.href).hash;}catch(_){}if(!h)return;
  if(location.hash!==h)history.replaceState(null,'',h);if(D.me&&applyRoute())render();}
window.addEventListener('hashchange',()=>{if(D.me&&applyRoute())render();});
// where this device stands: 'ios-install' (iPhone, not on the Home Screen yet), 'unsupported', 'denied', 'off' or 'on'
async function loadPush(){if(!D.user)return;let st;
  if(!pushOK())st=isIOS()&&!isStandalone()?'ios-install':'unsupported';
  else if(Notification.permission==='denied')st='denied';
  else{const reg=swReg||await navigator.serviceWorker.ready.catch(()=>null),sub=reg&&await reg.pushManager.getSubscription().catch(()=>null);
    if(sub){const {data}=await SB.from('push_subs').select('prefs').eq('endpoint',sub.endpoint).maybeSingle();st=data?'on':'off';ui.pushPrefs=Object.assign({},PUSHDEF,data&&data.prefs||{});}else st='off';}
  ui.push=st;if(ui.view==='news'||ui.view==='stable')keepScroll(render);}
async function pushOn(){
  // the permission prompt has to come straight from the tap
  let perm;try{perm=await Notification.requestPermission();}catch(_){perm='default';}
  if(perm!=='granted'){ui.push=perm==='denied'?'denied':'off';ui.err=perm==='denied'?'Alerts are blocked for this site. Allow them in your browser or phone settings, then try again.':'Alerts weren’t turned on.';return keepScroll(render);}
  try{const reg=swReg||await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToBytes(VAPID_PUB)});
    const j=sub.toJSON(),prefs=Object.assign({},PUSHDEF,ui.pushPrefs||{});
    const {error}=await SB.from('push_subs').upsert({endpoint:j.endpoint,manager_id:D.user.id,p256dh:j.keys.p256dh,auth:j.keys.auth,prefs});
    if(error)throw error;ui.push='on';ui.pushPrefs=prefs;ui.msg='Alerts are on for this device.';
  }catch(e){ui.err='Couldn’t turn alerts on here: '+(e.message||e);}
  keepScroll(render);}
async function pushOff(){try{const reg=swReg||await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
    if(sub){await SB.from('push_subs').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe();}ui.push='off';ui.msg='Alerts are off for this device.';}
  catch(e){ui.err='Couldn’t turn alerts off: '+(e.message||e);}keepScroll(render);}
async function pushPref(k,on){ui.pushPrefs=Object.assign({},PUSHDEF,ui.pushPrefs||{},{[k]:on});
  // the same choices on every device you've turned alerts on for
  const {error}=await SB.from('push_subs').update({prefs:ui.pushPrefs}).eq('manager_id',D.user.id);if(error)ui.err='Couldn’t save that. Try again.';keepScroll(render);}
function alertsHTML(){const st=ui.push;if(st===undefined){loadPush();return '';}
  const head='<h2>Phone and desktop alerts</h2>',P=Object.assign({},PUSHDEF,ui.pushPrefs||{});
  let body;
  if(st==='ios-install')body=`<p>On iPhone, alerts work once Range Rat is on your Home Screen:</p><ol class="small steps"><li>In Safari, tap the <b>Share</b> button (the square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open Range Rat from the new icon, come back here and tap <b>Turn on alerts</b>.</li></ol><p class="muted small">Needs iOS 16.4 or newer.</p>`;
  else if(st==='unsupported')body=`<p class="muted">This browser can’t show alerts. Chrome, Edge, Firefox and Safari (on iPhone, from the Home Screen) can.</p>`;
  else if(st==='denied')body=`<p>Alerts are blocked for Range Rat in this browser. Allow notifications for this site in your browser or phone settings, then come back and tap <b>Turn on alerts</b>.</p><button class="btn sm" data-act="pushOn">Turn on alerts</button>`;
  else if(st==='off')body=`<p>Get a notification on this phone or computer, even when the game is closed, when something happens that you care about.</p><button class="btn primary" data-act="pushOn">Turn on alerts</button>`;
  else body=`<p class="small"><b class="pos">On for this device.</b> Choose what you hear about (these apply to all your devices):</p><div class="pprefs">${PUSHK.map(([k,l])=>`<label class="chk"><input type="checkbox" data-change="pushPref" data-v="${k}"${P[k]?' checked':''}> ${l}</label>`).join('')}</div><div class="row deal-b"><button class="btn sm" data-act="pushTest">Send me a test alert</button><button class="btn sm" data-act="pushOff">Turn off on this device</button></div>`;
  return `<section class="sec alerts" id="alerts">${head}${body}${flash()}${ui.msg&&ui.view==='news'?`<p class="hand">${esc(ui.msg)}</p>`:''}</section>`;}
// a one-time nudge on the Roster page, until alerts are on or it's dismissed
function alertsNudge(){if(ui.push===undefined){loadPush();return '';}if(ui.push==='on'||ui.push==='unsupported')return '';let x=false;try{x=localStorage.getItem('rr-alerts-nudge')==='x';}catch(_){}if(x)return '';
  return `<section class="sec nudge"><p><b>Get an alert on your phone</b> when someone bids on your golfer, even with the game closed.</p><div class="row deal-b"><button class="btn sm primary" data-act="newsSet">Set up alerts</button><button class="btn sm" data-act="nudgeX">No thanks</button></div></section>`;}
// the commissioner's announcement, at the top of every page until dismissed
function annBanner(){const a=D.world&&D.world.meta&&D.world.meta.announce;if(!a||!a.t)return '';let x=false;try{x=localStorage.getItem('rr-ann')===a.id;}catch(_){}if(x)return '';
  return `<div class="annb" role="status"><span><b>Announcement</b> ${esc(a.t)}</span><button class="btn xs" data-act="annX" data-v="${esc(a.id)}" aria-label="Dismiss announcement">✕</button></div>`;}
/* ---------- watch list: golfers you've starred ---------- */
/* ---------- the roster list: golfers or coaches, sorted, filtered, in short rows or full cards (remembered on this device) ---------- */
// auto train: what a golfer does with a session nobody used by midnight. One choice for the whole roster, set from the Roster page
const ordOpts=(f,id)=>`<option value="">Nothing (session is wasted)</option><option value="auto"${f==='auto'?' selected':''}>His weakest area</option>${'smlx'.split('').map(u=>`<option value="${u}"${f===u?' selected':''}>${UMB[u]} (general)${id&&allMax(id,u)?': maxed':''}</option>`).join('')}${KEYS.map(k=>`<option value="${k}"${f===k?' selected':''}>Drill: ${SUBN[k]} (${UMB[umbOf(k)]})${id&&maxOf(id,k)==='m'?': maxed':''}</option>`).join('')}<option value="rest"${f==='rest'?' selected':''}>Rest</option>`;
function autoTrainHTML(){const G=mine(),off=G.filter(g=>!g.orders),n=G.length;if(!n)return '';const cur=D.me.auto_orders?D.me.auto_orders.focus:'auto';
  return `<details class="pmore autot" data-k="autot"${(ui.dOpen||{}).autot?' open':''}><summary>Auto train <span class="${off.length?'neg':'muted'}">${off.length?`off for ${off.length} of ${n}`:`on for ${n===1?'your golfer':`all ${n}`}`}</span></summary>
 <p class="small">If a golfer misses his training by midnight, he does this on his own. If he has a coach, the lesson is paid for as usual.</p>
 <div class="autor"><label class="field" for="atFocus"><span>Work on</span><select id="atFocus">${ordOpts(cur)}</select></label><button class="btn primary sm" data-act="ordersAll" ${ui.busy?'disabled':''}>Set for ${n===1?'him':`all ${n}`}</button></div>
 <p class="muted small">This replaces what each golfer has now, and new signings get it too. You can still change one golfer on his Range page.</p></details>`;}
function roPref(){if(!ui.ro){let p={};try{p=JSON.parse(localStorage.getItem('rr_roster')||'{}');}catch(e){}ui.ro={m:'g',sg:'new',sc:'new',f:'all',v:p.v||(D.golfers.length>8?'s':'f'),q:'',...p};ui.ro.q='';}return ui.ro;}
function roSet(k,v){const p=roPref();p[k]=v;try{localStorage.setItem('rr_roster',JSON.stringify({m:p.m,sg:p.sg,sc:p.sc,f:p.f,v:p.v}));}catch(e){}}
const joinT=g=>Date.parse(g.joined_at||g.created_at||0)||0,joinTxt=g=>joinT(g)?`${g.retired?'Coaching for you':'Joined'} ${g.retired?'since ':''}${tday(g.joined_at||g.created_at).replace(/^(Today|Yesterday)$/,m=>m.toLowerCase())}`:'';
const RO_G=[['new','Newest first'],['old','Longest with you'],['o','Overall'],['s','Short game'],['m','Irons'],['l','Long game'],['x','Miscellaneous'],['tour','Tour, top first'],['young','Youngest'],['aged','Oldest'],['val','Market value'],['name','Name']];
const RO_C=[['new','Newest first'],['old','Longest with you'],['o','Coaching overall'],['s','Short game'],['m','Irons'],['l','Long game'],['x','Head'],['left','Lessons left today'],['name','Name']];
const ROF=[['all','All'],['jr','Juniors'],['col','College'],['pro','Pros'],['sen','Seniors']],roGrp=g=>g.tour==='jr'?'jr':isCol(g.tour)?'col':g.tour==='c1'||g.tour==='c2'?'sen':'pro';
const TOR=['p1','p2','p3','c1','c2','col0','jr'],roNew=(a,b)=>joinT(b)-joinT(a)||a.name.localeCompare(b.name);
function roCmp(k,v){return k==='new'?roNew:k==='old'?(a,b)=>roNew(b,a):k==='name'?(a,b)=>a.name.localeCompare(b.name):k==='tour'?(a,b)=>TOR.indexOf(a.tour)-TOR.indexOf(b.tour)||ovr(b.sk)-ovr(a.sk):k==='young'?(a,b)=>a.yr-b.yr||roNew(a,b):k==='aged'?(a,b)=>b.yr-a.yr||roNew(a,b):(a,b)=>v(b)-v(a)||roNew(a,b);}
/* ---------- the range list: who's left to train, by group (sort and filters remembered on this device) ---------- */
function rgPref(){if(!ui.rg){let p={};try{p=JSON.parse(localStorage.getItem('rr_range')||'{}');}catch(e){}ui.rg={s:'o',f:'all',t:false,...p,q:''};}return ui.rg;}
function rgSet(k,v){const p=rgPref();p[k]=v;try{localStorage.setItem('rr_range',JSON.stringify({s:p.s,f:p.f,t:p.t}));}catch(e){}}
const RG_S=RO_G.filter(([k])=>k!=='val');
// the golfers in list order: juniors, college, pros, seniors, each group sorted the chosen way
function rgOrder(all){const P=rgPref(),q=all?'':P.q.trim().toLowerCase(),f=P.f!=='all'&&mine().some(g=>roGrp(g)===P.f)?P.f:'all',cmp=roCmp(P.s,P.s==='o'?g=>ovr(g.sk):g=>um(g.sk,P.s));
  return ROF.slice(1).filter(([k])=>f==='all'||k===f).map(([k,l])=>({k,l,L:mine().filter(g=>roGrp(g)===k&&(all||!P.t||g.sessions>0)&&(!q||g.name.toLowerCase().includes(q))).sort(cmp)})).filter(x=>x.L.length);}
const rgLeftTxt=L=>{const n=L.filter(g=>g.sessions>0).length;return n?`${n} of your ${L.length} golfers still ${n===1?'has':'have'} range time today.`:'Everyone has trained today. New sessions come at midnight New York time.';};
function rgRows(cur){const Gs=rgOrder();if(!Gs.length)return `<p class="muted">${rgPref().t&&!rgPref().q?'Nobody here has range time left today.':'Nobody matches.'}</p>`;
  return Gs.map(({l,L})=>{const n=L.filter(g=>g.sessions>0).length;return `<h3 class="rgh">${l}<span>${n?`${n} to train`:'All done'}</span></h3><div class="rgl">${L.map(g=>{const c=g.coach_id&&D.coaches.find(x=>x.id===g.coach_id);return `<button class="rgr${g.sessions>0?'':' done'}${cur&&g.id===cur.id?' cur':''}" data-act="sel" data-v="${g.id}"><span class="rgw"><b>${flagHTML(g.country)}${esc(g.name)}</b><small>Age ${ageOf(g.yr)} \u00b7 ${T(g.tour).name}${c?` \u00b7 ${esc(c.name)}${c.cr.left>0?'':' (booked up)'}`:' \u00b7 No coach'}${allMax(g.id)?' \u00b7 Maxed out':''}</small></span><span class="rgs">${g.sessions>0?`${g.sessions} left`:'\u2713 Done'}</span><span class="rgo">${Math.round(ovr(g.sk))}<small>OVR</small></span></button>`;}).join('')}</div>`;}).join('');}
function rgList(cur){const P=rgPref(),all=mine(),todo=all.filter(g=>g.sessions>0).length,fs=ROF.filter(([f])=>f==='all'||all.some(g=>roGrp(g)===f)),F=fs.some(x=>x[0]===P.f)?P.f:'all';
  return `${fs.length>2?`<div class="rec-tabs">${fs.map(([f,l])=>`<button class="btn sm${F===f?' primary':''}" data-act="rgF" data-v="${f}" aria-pressed="${F===f}">${l} ${f==='all'?all.length:all.filter(g=>roGrp(g)===f).length}</button>`).join('')}</div>`:''}
<div class="robar rgbar"><label class="field"><span>Sort by</span><select id="rgSort" data-rg="s">${RG_S.map(([v,l])=>`<option value="${v}"${v===P.s?' selected':''}>${l}</option>`).join('')}</select></label>${all.length>6?`<label class="field"><span>Find</span><input id="rgQ" data-rg="q" type="text" autocomplete="off" placeholder="Name" value="${esc(P.q)}"></label>`:''}<button class="btn sm${P.t?' on':''}" data-act="rgTodo" aria-pressed="${!!P.t}">Still to train (${todo})</button></div><div id="rgRows">${rgRows(cur)}</div>`;}
document.addEventListener('input',ev=>{const k=ev.target.dataset&&ev.target.dataset.rg;if(!k)return;rgSet(k,ev.target.value);const el=document.getElementById('rgRows');if(el)el.innerHTML=rgRows(D.golfers.find(g=>g.id===ui.sel));});
// on a golfer's range page: back to the list, or straight on to the next one with range time left
function rgNav(g){let L=rgOrder(true).flatMap(x=>x.L);if(!L.includes(g))L=mine();const i=L.indexOf(g),nx=[...L.slice(i+1),...L.slice(0,i)].find(x=>x.sessions>0);
  return `<div class="rgnav"><button class="btn sm" data-act="rgOpen">\u2039 All golfers</button>${nx?`<button class="btn sm${g.sessions>0?'':' primary'}" data-act="sel" data-v="${nx.id}">Next to train: ${esc(nx.name)} \u203a</button>`:`<span class="muted small">${g.sessions>0?'He’s the last one to train today.':'Everyone has trained today.'}</span>`}</div>`;}
function roRows(){const P=roPref(),co=P.m==='c'&&D.golfers.some(g=>g.retired),q=P.q.trim().toLowerCase(),k=co?P.sc:P.sg,co_=g=>g.cr&&g.cr.o||{s:0,m:0,l:0,x:0};
  const L=D.golfers.filter(g=>!!g.retired===co&&(co||P.f==='all'||roGrp(g)===P.f)&&(!q||g.name.toLowerCase().includes(q)));
  const v=co?g=>k==='o'?coOvrC(co_(g)):k==='left'?(g.cr?g.cr.left:0):co_(g)[k]||0:g=>k==='o'?ovr(g.sk):k==='val'?gVal(g):um(g.sk,k),nw=(a,b)=>joinT(b)-joinT(a)||a.name.localeCompare(b.name);
L.sort(k==='name'||!co?roCmp(k,v):k==='new'?nw:k==='old'?(a,b)=>nw(b,a):(a,b)=>v(b)-v(a)||nw(a,b));return {L,co};}
function roCards(card){const {L,co}=roRows(),full=roPref().v==='f',c=v=>`<b style="color:${barC(v)}">${Math.round(v)}</b>`;if(!L.length)return '<p class="muted">Nobody matches.</p>';
  const nums=(l,v)=>`<span class="srsk">${l.map((n,i)=>`<span>${n} ${c(v[i])}</span>`).join('')}</span>`;
  if(co){const o=g=>g.cr&&g.cr.o||{s:0,m:0,l:0,x:0},left=g=>g.cr?`${g.cr.left} lesson${g.cr.left===1?'':'s'} left today`:'Retired';
    if(full)return `<div class="roster">${L.map(g=>`<button class="rcard" data-act="golfer" data-v="${g.id}"><div class="rtop">${avatarO(g)}<div class="rwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span>${joinTxt(g)}</span><span>${left(g)}${g.cr?` \u00b7 fee ${fmt$(g.cr.price||0)}`:''}</span></div><div class="rovr"><b>${Math.round(coOvrC(o(g)))}</b><span>COACH</span></div></div><div class="rbars">${[['s','Short game'],['m','Irons'],['l','Long game'],['x','Head']].map(([u,l])=>`<span class="rl">${l}</span><span class="track"><i style="width:${clamp(o(g)[u],0,100)}%;background:${barC(o(g)[u])}"></i></span><b>${Math.round(o(g)[u])}</b>`).join('')}</div>${g.ask?`<span class="tag hot">Listed at ${fmt$(g.ask)}</span>`:''}</button>`).join('')}</div>`;
    return `<div class="srlist rorows">${L.map(g=>`<button class="srrow" data-act="golfer" data-v="${g.id}">${avatarO(g)}<span class="srwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span class="muted small">${joinTxt(g).replace('Coaching for you since','Since')} \u00b7 ${left(g).replace(' today','')}${g.ask?` \u00b7 <span class="srsale">Listed ${fmt$(g.ask)}</span>`:''}</span></span><span class="srovr">${Math.round(coOvrC(o(g)))}<small>COACH</small></span>${nums(['SG','IR','LG','HD'],['s','m','l','x'].map(u=>o(g)[u]))}</button>`).join('')}</div>`;}
  if(full)return `<div class="roster">${L.map(card).join('')}</div>`;
  const off=new Set(offIn().filter(o=>o.status==='open').map(o=>o.golfer_id));
  return `<div class="srlist rorows">${L.map(g=>{const n=qLeft(g),fl=[off.has(g.id)?'<span class="tag hot">Offer waiting</span>':'',offTag(g),g.ask?`<span class="srsale">Listed ${fmt$(g.ask)}</span>`:'',joinTxt(g),`${g.sessions>0?`${g.sessions} range, `:''}${n} quick left`].filter(Boolean);return `<button class="srrow" data-act="golfer" data-v="${g.id}">${avatarO(g)}<span class="srwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span class="muted small">Age ${ageOf(g.yr)} \u00b7 ${isCol(g.tour)?(g.college?esc(g.college):'Choosing a college'):T(g.tour).name}</span><span class="muted small">${fl.join(' \u00b7 ')}</span></span><span class="srovr">${Math.round(ovr(g.sk))}<small>OVR</small></span>${nums(['SG','IR','LG','MS'],['s','m','l','x'].map(u=>um(g.sk,u)))}</button>`;}).join('')}</div>`;}
let roCard=null;
function roList(card){roCard=card;const P=roPref(),co=P.m==='c'&&D.golfers.some(g=>g.retired),S0=co?RO_C:RO_G,k=co?P.sc:P.sg,n=D.golfers.filter(g=>!!g.retired===co).length,fs=co?[]:ROF.filter(([f])=>f==='all'||mine().some(g=>roGrp(g)===f));
  return `<div class="robar"><label class="field"><span>Sort by</span><select id="roSort" data-ro="${co?'sc':'sg'}">${S0.map(([v,l])=>`<option value="${v}"${v===k?' selected':''}>${l}</option>`).join('')}</select></label>${n>6?`<label class="field"><span>Find</span><input id="roQ" data-ro="q" type="text" autocomplete="off" placeholder="Name" value="${esc(P.q)}"></label>`:''}<div class="roview" role="group" aria-label="View"><button class="btn sm${P.v!=='f'?' on':''}" data-act="roView" data-v="s" aria-pressed="${P.v!=='f'}">List</button><button class="btn sm${P.v==='f'?' on':''}" data-act="roView" data-v="f" aria-pressed="${P.v==='f'}">Cards</button></div></div>
${fs.length>2?`<div class="rec-tabs">${fs.map(([f,l])=>`<button class="btn sm${P.f===f?' primary':''}" data-act="roF" data-v="${f}">${l} ${f==='all'?n:mine().filter(g=>roGrp(g)===f).length}</button>`).join('')}</div>`:''}<div id="roRows">${roCards(card)}</div>`;}
const roUpd=()=>{const el=document.getElementById('roRows');if(el&&roCard)el.innerHTML=roCards(roCard);};
document.addEventListener('input',ev=>{const k=ev.target.dataset&&ev.target.dataset.ro;if(!k)return;roSet(k,ev.target.value);roUpd();});
async function loadStars(){const {data}=await SB.from('watch').select('golfer_id,created_at').eq('manager_id',D.user.id).order('created_at',{ascending:false});D.stars=new Set((data||[]).map(x=>x.golfer_id));D.starOrder=(data||[]).map(x=>x.golfer_id);}
const starred=id=>!!(D.stars&&D.stars.has(id));
const star=(id,big)=>id?`<button class="star${starred(id)?' on':''}${big?' big':''}" data-act="star" data-v="${id}" aria-pressed="${starred(id)}" aria-label="${starred(id)?'Remove from':'Add to'} your watch list" title="${starred(id)?'On your watch list (tap to remove)':'Add to your watch list'}">${starred(id)?'\u2605':'\u2606'}</button>`:'';
async function toggleStar(id){if(!D.stars)D.stars=new Set();const on=D.stars.has(id);
  if(on){D.stars.delete(id);D.starOrder=(D.starOrder||[]).filter(x=>x!==id);}else{D.stars.add(id);D.starOrder=[id,...(D.starOrder||[])];}ui.wl=null;keepScroll(render);
  const {error}=await(on?SB.from('watch').delete().eq('manager_id',D.user.id).eq('golfer_id',id):SB.from('watch').insert({manager_id:D.user.id,golfer_id:id}));
  if(error){if(on){D.stars.add(id);D.starOrder=[id,...D.starOrder];}else{D.stars.delete(id);D.starOrder=D.starOrder.filter(x=>x!==id);}ui.err="Couldn't update your watch list. Try again.";keepScroll(render);}}
async function loadWL(){const ids=D.starOrder||[];if(!ids.length){ui.wl=[];return;}ui.wlL=true;
  const {data}=await SB.from('golfers').select('id,name,country,manager_id,stable,yr,tour,ask,val,sk,retired,cr,color,arch').in('id',ids.slice(0,100));ui.wlL=false;
  const by=new Map((data||[]).map(g=>[g.id,g]));ui.wl=ids.map(id=>by.get(id)).filter(Boolean);if(ui.view==='market')keepScroll(render);}
function watchListHTML(){if(!D.stars||!D.stars.size)return `<section class="sec wl"><h2>Watch list</h2><p class="muted small">Tap the \u2606 next to any golfer in Standings, on the Market or on his player page to keep track of him here. You'll get a news alert when one of them goes up for sale.</p></section>`;
  if(!ui.wl&&!ui.wlL)loadWL();const L=ui.wl||[];
  return `<section class="sec wl"><h2>Watch list <span class="muted small">${D.stars.size}</span></h2>${!ui.wl?'<p class="muted">Loading\u2026</p>':`<div class="scroll"><table class="tbl wtbl"><thead><tr><th></th><th>Golfer</th><th class="num">OVR</th><th class="num">Value / status</th></tr></thead><tbody>${L.map(g=>{const mineG=g.manager_id===D.user.id,now=g.retired?(g.cr?'Coach':'Retired'):isCol(g.tour)?'College':T(g.tour).name;
    return `<tr class="${g.ask&&!mineG?'sale':''}"><td>${star(g.id)}</td><td><button class="linkbtn" data-act="${mineG?'golfer':'player'}" data-v="${g.id}">${flagHTML(g.country)}${esc(g.name)}</button><small class="age">Age ${ageOf(g.yr)} \u00b7 ${esc(now)} \u00b7 ${mineG?'yours':esc(g.stable||'')}</small></td><td class="num">${g.retired?'':Math.round(ovr(g.sk))}</td><td class="num small">${g.retired?'':fmt$(gVal(g))}<small class="age">${mineG?'On your roster':g.retired&&!g.cr?'Retired':g.ask?`<b class="pos">For sale ${fmt$(g.ask)}</b>`:g.yr<4?'Junior: not for sale yet':`<button class="linkbtn" data-act="player" data-v="${g.id}">Make an offer</button>`}</small></td></tr>`;}).join('')}</tbody></table></div>`}</section>`;}
/* ---------- quick events each golfer has played today (New York day, by tee time); tour events don't count ---------- */
const etDay=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
async function loadQToday(){const t0=Date.now(),{data}=await SB.from('entries').select('golfer_id,created_at,events!inner(tour,starts_at)').eq('manager_id',D.user.id).eq('status','in').gte('events.starts_at',new Date(t0-36*36e5).toISOString()).lte('events.starts_at',new Date(t0+36*36e5).toISOString());
  const today=etDay(t0),m={};for(const x of data||[]){const gq=D.golfers.find(g=>g.id===x.golfer_id),qr=Date.parse(gq&&gq.stats&&gq.stats.qr||0)||0;if(/^(qf|mp|tm|da|db|dc):/.test(x.events.tour)&&etDay(x.events.starts_at)===today&&Date.parse(x.created_at)>=qr)m[x.golfer_id]=(m[x.golfer_id]||0)+1;}D.qToday=m;}
const qToday=id=>(D.qToday||{})[id]||0;
const qLeft=g=>Math.max(0,(S().daily_events??5)-qToday(g.id));
// a small "stamina" pill: quick events this golfer can still play today
const qPill=g=>{if(!g||g.retired)return '';const n=qLeft(g),cap=S().daily_events??5;return `<span class="qpill${n?'':' out'}" title="Quick events (Quick-Fire, daily special, Team) left today; tour events don't count">${pips(n,cap)}<b>${n}/${cap}</b> today</span>`;};
/* ---------- offers between rosters, and giving a golfer away ---------- */
async function loadOffers(){const uid=D.user.id;const [{data},{data:rel},{data:snd}]=await Promise.all([SB.from('offers').select('*,golfers(id,name,country,manager_id)').or(`from_mid.eq.${uid},to_mid.eq.${uid}`).gte('created_at',new Date(Date.now()-7*864e5).toISOString()).order('created_at',{ascending:false}).limit(150),SB.from('rival_rel').select('rival,mood,deals,cooldown_until').eq('manager_id',uid),SB.from('golfer_sends').select('*,golfers(id,name,country,manager_id,sk,yr)')]);D.offers=data||[];D.sends=snd||[];D.rel={};(rel||[]).forEach(x=>{D.rel[x.rival]=x;});}
// rival rosters' styles (the same list the server uses): how they buy, sell and haggle
const RSTY={bargain:['Bargain hunter','Lowballs, haggles hard and walks away from a bad price.',3],spender:['Big spender','Pays up for stars and doesn\u2019t haggle much.',1],youth:['Youth developer','Chases college players and young pros; sells veterans.',2],winnow:['Win-now','Wants proven pros on the top tours; little time for prospects.',2],shrewd:['Shrewd negotiator','Fair opening offers, but makes you work for every dollar.',3],steady:['Steady hand','Fair prices, quick answers, no games.',2],impulsive:['Impulsive','Moves fast: big offers with short deadlines, and loses interest quickly.',1]};
const RIVAL_STY={'Halcyon Sports':'spender','Old Orchard Golf':'steady','Bayshore Stable':'bargain','Ironwood Academy':'youth','Tenth Tee Management':'shrewd','Dunmore Golf Group':'winnow','Pinecrest Athletes':'youth','Fairway Partners':'steady','Copperleaf Golf':'bargain','Redtail Management':'impulsive','Harborview Athletes':'spender','Stonebridge Golf Group':'winnow','Bluewater Sports':'shrewd','Meadowlark Stable':'youth','Summit Line Golf':'winnow','Westwind Partners':'impulsive'};
const rSty=n=>RSTY[RIVAL_STY[n]||'steady'];
const rStyTag=n=>RIVAL_STY[n]?`<span class="tag rsty" title="${esc(rSty(n)[1])}">${rSty(n)[0]}</span>`:'';
// how a rival roster feels about you, from your dealings
function relLine(n){const x=(D.rel||{})[n];if(!x)return '';const bits=[];if(x.deals)bits.push(`${x.deals} deal${x.deals===1?'':'s'} done together`);if(x.mood<=-1.5)bits.push('they\u2019re cooling on you');else if(x.mood>=1.5)bits.push('they like doing business with you');if(!bits.length)return '';const t=bits.join(' \u00b7 ');return `<span class="muted small"> ${t[0].toUpperCase()+t.slice(1)}.</span>`;}
const OPEN=o=>(o.status==='open'||o.status==='countered')&&Date.parse(o.expires_at)>Date.now();
const offIn=()=>(D.offers||[]).filter(o=>OPEN(o)&&o.to_mid===D.user.id);
const offOut=()=>(D.offers||[]).filter(o=>OPEN(o)&&o.from_mid===D.user.id);
// juniors on their way between rosters: they move only when the other manager says yes
const sendsAll=()=>(D.sends||[]).filter(x=>Date.parse(x.expires_at)>Date.now()),sendsIn=()=>sendsAll().filter(x=>x.to_mid===D.user.id),sendOf=id=>sendsAll().find(x=>x.golfer_id===id&&x.from_mid===D.user.id);
const scoutCost=()=>(S().scout_pack_cost??10000)*((D.me.scout_packs||0)+1);
function sendsHTML(){const b=ui.busy?' disabled':'',I=sendsIn(),O=sendsAll().filter(x=>x.from_mid===D.user.id);
  return `${I.length?`<h3>Juniors sent to you</h3>${I.map(x=>`<div class="deal in"><p><b>${esc(x.from_name)}</b> <span class="tag">manager</span> wants to transfer ${offG(x)} to you, free.${x.golfers&&x.golfers.sk?` Overall ${Math.round(ovr(x.golfers.sk))}, age ${ageOf(x.golfers.yr)}.`:''} <span class="muted small">${lapses(x)}.</span></p>${roomFor({tour:'jr',yr:1})?'':`<p class="muted small">${fullMsg({tour:'jr',yr:1})}</p>`}<div class="row deal-b"><button class="btn sm primary" data-act="giftYes" data-v="${x.golfer_id}"${b}>Accept him</button><button class="btn sm" data-act="giftNo" data-v="${x.golfer_id}"${b}>Turn him down</button></div></div>`).join('')}`:''}
  ${O.length?`<h3>Juniors you're sending</h3>${O.map(x=>`<div class="deal"><p>${offG(x)} to <b>${esc(x.to_name)}</b>: waiting for them to accept. <span class="muted small">${lapses(x)}.</span></p><div class="row deal-b"><button class="btn sm" data-act="giftCancel" data-v="${x.golfer_id}"${b}>Call it off</button></div></div>`).join('')}`:''}`;}
const offNeeds=()=>sendsIn().length+offIn().filter(o=>o.status==='open').length+offOut().filter(o=>o.status==='countered'&&!o.to_mid).length;
function lapses(o){const h=(Date.parse(o.expires_at)-Date.now())/36e5;return h<1?`Lapses in ${Math.max(1,Math.round(h*60))} minutes`:h<36?`Lapses in ${Math.round(h)} hour${Math.round(h)===1?'':'s'}`:`Lapses in ${Math.round(h/24)} days`;}
const dl=o=>o.note==='deadline'&&Date.parse(o.expires_at)-Date.now()<3*36e5;
const offG=o=>{const g=o.golfers||{};const mineG=g.manager_id===D.user.id;return `<button class="linkbtn" data-act="${mineG?'golfer':'player'}" data-v="${g.id}">${flagHTML(g.country)}${esc(g.name||'?')}</button>`;};
const rivalTag=o=>o.from_mid?'manager':'rival roster';
function dealRow(o){const me=D.user.id,b=ui.busy?' disabled':'';
  if(o.to_mid===me){ // someone wants your golfer
    if(o.status==='countered')return `<div class="deal"><p>You asked <b>${esc(o.from_name)}</b> for <b>${fmt$(o.counter)}</b> for ${offG(o)} (they offered ${fmt$(o.amount)}). Waiting for their answer.</p></div>`;
    const fin=!o.from_mid&&(o.rounds||0)>=rSty(o.from_name)[2];
    return `<div class="deal in${dl(o)?' rush':''}"><p><b>${esc(o.from_name)}</b> ${o.from_mid?`<span class="tag">${rivalTag(o)}</span>`:rStyTag(o.from_name)} offers <b class="money">${fmt$(o.amount)}</b> for ${offG(o)}. <span class="muted small">${o.counter?`They wouldn't go to ${fmt$(o.counter)}. `:''}${fin?'Their final offer. ':''}</span><span class="${dl(o)?'due':'muted small'}">${dl(o)?'Answer fast: ':''}${lapses(o)}.</span>${o.from_mid?'':relLine(o.from_name)}</p>
    <div class="row deal-b"><button class="btn sm primary" data-act="offerAccept" data-v="${o.id}"${b}>Accept ${fmt$(o.amount)}</button><button class="btn sm" data-act="offerDecline" data-v="${o.id}"${b}>Decline</button>
    ${!o.from_mid&&!fin?`<span class="ctr"><label class="sr" for="ctr-${o.id}">Ask for</label><input id="ctr-${o.id}" type="number" inputmode="numeric" min="${o.amount+500}" step="500" value="${Math.round(Math.max(o.amount*1.1,o.counter?(o.amount+o.counter)/2:0)/500)*500}"><button class="btn sm" data-act="offerCounter" data-v="${o.id}"${b}>Ask for more</button></span>`:''}</div></div>`;}
  // your offer
  if(o.status==='countered'){const mid=Math.round((o.amount+o.counter)/2/500)*500,last=(o.rounds||0)+1>=rSty(o.to_name)[2];
    return `<div class="deal in"><p><b>${esc(o.to_name==='the tour'?(o.golfers&&o.golfers.name||'His')+"'s people":o.to_name)}</b> ${rStyTag(o.to_name)} won't take ${fmt$(o.amount)} for ${offG(o)}, but would do <b class="money">${fmt$(o.counter)}</b>. <span class="muted small">${last?'They say that\u2019s their last word: another offer could end the talks. ':''}${lapses(o)}.</span>${relLine(o.to_name)}</p>
    <div class="row deal-b"><button class="btn sm primary" data-act="offerAccept" data-v="${o.id}"${b}${D.me.cash<o.counter?' disabled title="Not enough in the bank"':''}>Sign him for ${fmt$(o.counter)}</button><button class="btn sm" data-act="offerDecline" data-v="${o.id}"${b}>Walk away</button>
    ${mid>o.amount&&mid<o.counter?`<span class="ctr"><label class="sr" for="rz-${o.id}">Offer</label><input id="rz-${o.id}" type="number" inputmode="numeric" min="${o.amount+500}" max="${o.counter-500}" step="500" value="${mid}"><button class="btn sm" data-act="offerRaise" data-v="${o.id}"${b}>Offer again</button></span>`:''}</div>${D.me.cash<o.counter?`<p class="muted small">You have ${fmt$(D.me.cash)} in the bank.</p>`:''}</div>`;}
  return `<div class="deal"><p>Your <b>${fmt$(o.amount)}</b> offer for ${offG(o)} to ${esc(o.to_name)}: ${o.to_mid?`waiting for them to answer (${lapses(o).toLowerCase()}).`:'they’ll answer within half an hour.'}</p><div class="row deal-b"><button class="btn sm" data-act="offerWithdraw" data-v="${o.id}"${b}>Withdraw</button></div></div>`;}
const OSTAT={accepted:'Done',declined:'Turned down',withdrawn:'Withdrawn',expired:'Lapsed',void:'Called off'};
function dealsHTML(){const ins=offIn(),outs=offOut(),me=D.user.id,old=(D.offers||[]).filter(o=>!OPEN(o)&&o.decided_at&&Date.now()-Date.parse(o.decided_at)<3*864e5).slice(0,6);
  if(!ins.length&&!outs.length&&!old.length&&!sendsAll().length)return '';
  return `<section class="sec deals" id="offers"><h2>Offers</h2>${sendsHTML()}${ins.length?`<h3>For your golfers</h3>${ins.map(dealRow).join('')}`:''}${outs.length?`<h3>Your offers</h3>${outs.map(dealRow).join('')}`:''}
  ${old.length?`<details><summary class="small">Recent (${old.length})</summary><ul class="small dold">${old.map(o=>`<li><span class="tag">${OSTAT[o.status]||o.status}</span> ${o.from_mid===me?`Your offer to ${esc(o.to_name)}`:`${esc(o.from_name)}'s offer`} for ${esc(o.golfers&&o.golfers.name||'?')}: ${fmt$(o.note==='counter'?o.counter:o.amount)}</li>`).join('')}</ul></details>`:''}</section>`;}
// on a player file: make an offer, or see where yours stands
function offerBox(g){if(!g||g.manager_id===D.user.id)return '';
  if(g.retired){if(!g.cr||!g.cr.o)return '';const mineO=offOut().find(o=>o.golfer_id===g.id),val=coachValC(g.cr.o);
    const who=g.manager_id?`${esc(g.stable||'Another manager')} is a manager: they get ${Math.round((S().offer_hours||48)/24)} days to accept or decline.`:`He coaches for ${esc(g.stable||'a computer roster')}. They answer within half an hour, and may come back with a counter-offer. A coach they haven't listed costs a bit more than his value.`;
    const pre=Math.round((g.ask?Math.min(g.ask*.95,val*1.15):val*1.15)/500)*500||5000;
    return `<section class="sec"><h2>Make an offer</h2>${mineO?dealRow(mineO):`<p class="small">${who}</p><div class="row offrow"><label class="field" for="offAmt"><span>Your offer</span><input id="offAmt" type="number" inputmode="numeric" min="1000" step="500" value="${pre}"></label><button class="btn primary" data-act="offer" data-v="${g.id}"${ui.busy?' disabled':''}>Make offer</button></div><p class="muted small">Coaching value ${fmt$(val)}${g.ask?`; listed at ${fmt$(g.ask)}`:''}. You have ${fmt$(D.me.cash)}. A coach needs no roster place. The money only moves if they say yes.</p>`}</section>`;}
  const mineO=offOut().find(o=>o.golfer_id===g.id),full=!roomFor(g),val=gVal(g);
  const who=g.manager_id?`${esc(g.stable||'Another manager')} is a manager: they get ${Math.round((S().offer_hours||48)/24)} days to accept or decline.`:g.stable?`${esc(g.stable)} is a rival roster. They answer within half an hour, and may come back with a counter-offer.`:`He's a tour regular. His people answer within half an hour, and may come back with a counter-offer.`;
  let body;
  if(g.yr<4)body=`<p class="muted">Juniors stay with their roster until college. You can make offers for him from age 18.</p>`;
  else if(mineO)body=dealRow(mineO);
  else if(full)body=`<p class="muted">${fullMsg(g)} Free a place to make an offer.</p>`;
  else{const pre=Math.round((g.ask?Math.min(g.ask*.92,val*1.05):val)/500)*500||1000;
    body=`<p class="small">${who}</p><div class="row offrow"><label class="field" for="offAmt"><span>Your offer</span><input id="offAmt" type="number" inputmode="numeric" min="1000" step="500" value="${pre}"></label><button class="btn primary" data-act="offer" data-v="${g.id}"${ui.busy?' disabled':''}>Make offer</button></div><p class="muted small">Market value ${fmt$(val)}${g.ask?`; listed at ${fmt$(g.ask)}`:''}. You have ${fmt$(D.me.cash)}. The money only moves if they say yes.</p>`;}
  return `<section class="sec"><h2>Make an offer</h2>${body}</section>`;}
// his World Ranking, if he has one
function wrLine(g){if(!ui.wrD&&!ui.wrL)setTimeout(()=>loadWR(),0);const x=wrOf(g.id);if(!x)return '';return `<section class="sec"><p class="wr-line"><span class="wr-no sm">World No. ${x.r}</span> ${wrMove(x)} <span class="muted small">${Number(x.pts).toLocaleString('en-US',{maximumFractionDigits:1})} ranking points from ${x.ev} Premier Tour event${x.ev===1?'':'s'}.</span> <button class="linkbtn small" data-act="wrGo">See the ranking</button></p></section>`;}
// on a coach's player file: his coaching ratings
function coachPanel(g){const o=g.cr.o;return `<section class="sec"><h2>Coach</h2><p class="muted small">Retired${g.ret_age?` at ${g.ret_age}`:''}. Coaching overall <b>${Math.round(coOvrC(o))}</b>. Lesson fee ${fmt$(g.cr.price||0)}; ${g.cr.given||0} lessons given.${g.ask&&g.manager_id!==D.user.id?'':' Not listed for sale: make an offer below.'}</p><div class="cbars">${[['s','Short'],['m','Irons'],['l','Long'],['x','Head']].map(([u,l])=>`<span>${l}</span><span class="track"><i style="width:${o[u]||0}%;background:${barC(o[u]||0)}"></i></span><b>${o[u]??'\u2013'}</b>`).join('')}</div></section>`;}
// on your own golfer or coach: send him to another manager, free
// change a golfer's name: costs rename_cost, and the name can't belong to anyone else
function renameHTML(g){const c=S().rename_cost??8000,open=ui.rn===g.id;
  if(!open)return `<section class="sec"><h2>His name</h2><p class="muted small">Give ${esc(g.name)} a new name for ${fmt$(c)}. No two golfers can share a name.</p><button class="btn sm" data-act="rnOpen" data-v="${g.id}">Change his name</button></section>`;
  return `<section class="sec"><h2>His name</h2><div class="row offrow"><label class="field" for="rnName"><span>New name</span><input id="rnName" type="text" maxlength="22" value="${esc(g.name)}"></label></div><div class="row deal-b"><button class="btn sm primary" data-act="rnOk" data-v="${g.id}"${ui.busy||D.me.cash<c?' disabled':''}>Rename him for ${fmt$(c)}</button><button class="btn sm" data-act="rnX">Cancel</button></div>${D.me.cash<c?'<p class="muted small">Not enough money in the bank.</p>':''}${flash()}</section>`;}
function giftHTML(g){const jr=grpOf(g)==='jr',w=jr&&sendOf(g.id);
  if(w)return `<section class="sec"><h2>Send to another manager</h2><p>Waiting for <b>${esc(w.to_name)}</b> to accept ${esc(g.name)}. He stays with you until they do. <span class="muted small">${lapses(w)}.</span></p><button class="btn sm" data-act="giftCancel" data-v="${g.id}"${ui.busy?' disabled':''}>Call it off</button>${flash()}</section>`;
  const G2=ui.gift&&ui.gift.id===g.id?ui.gift:null,ms=ui.mgrs;
  if(!ms)return `<section class="sec"><h2>Send to another manager</h2><p class="muted small">Give ${esc(g.name)} to another manager for nothing. ${jr?'They have 2 days to accept him, and he stays with you until they do. If he goes, your next search for a junior has no free extra looks.':'He goes onto their roster straight away.'}</p><button class="btn sm" data-act="giftList" data-v="${g.id}">Choose a manager</button></section>`;
  const sel=G2&&G2.to||'';const t=ms.find(m=>m.id===sel);
  return `<section class="sec"><h2>Send to another manager</h2>${ms.length?`<div class="row offrow"><label class="field" for="giftTo"><span>Send ${esc(g.name)} to</span><select id="giftTo" data-change="giftTo" data-v="${g.id}"><option value="">Pick a manager</option>${ms.map(m=>{const k=grpOf(g),full=(k==='jr'||k==='col')&&m[k]!=null&&m[k]>=grpCap(k);return `<option value="${m.id}"${m.id===sel?' selected':''}${full?' disabled':''}>${esc(m.name)}${full?` (no ${k==='jr'?'junior':'college'} places)`:k==='jr'||k==='col'?` (${m[k]} of ${grpCap(k)} ${k==='jr'?'juniors':'college'})`:''}</option>`;}).join('')}</select></label></div>${grpOf(g)==='jr'||grpOf(g)==='col'?`<p class="muted small">Each roster holds at most ${grpCap(grpOf(g))} ${grpOf(g)==='jr'?'juniors':'college golfers'}. Pros, seniors and coaches are unlimited.</p>`:''}
  ${t?`<p class="hand">Send ${esc(g.name)} to ${esc(t.name)} for free? ${jr?`${esc(t.name)} has to accept him first. If he goes, your next search for a junior has no free extra looks.`:"You can't take this back."}</p><div class="row deal-b"><button class="btn sm primary" data-act="giftOk" data-v="${g.id}"${ui.busy?' disabled':''}>${jr?'Ask them':'Yes, send him'}</button><button class="btn sm" data-act="giftX">Cancel</button></div>`:''}`:'<p class="muted">There are no other managers yet.</p>'}${flash()}</section>`;}
/* ---------- a golfer's full profile: for the market (with a scouting report) or anyone you click ---------- */
const barC=v=>{v=Math.round(v);return v>=75?'var(--good)':v>=60?'var(--mid)':'var(--bad)';};
async function loadPlayer(id){ui.pl=null;ui.rep=null;const {data}=await SB.from('golfers').select('*').eq('id',id).maybeSingle();ui.pl=data;
  if(data&&!data.retired){try{const r=await call('report',{id});ui.rep=r.report;}catch(e){ui.rep={err:e.message};}}
  if(ui.view==='player')render();}
function scoringAvg(s){return s&&s.rounds?s.par/s.rounds:null;}
/* ---------- player search: every active golfer, filtered by name, tour, age, owner and ratings ---------- */
const SR0={kind:'g',q:'',tour:'',amin:'',amax:'',own:'',ovr:'',s:'',m:'',l:'',x:'',sort:'ovr',n:50};
async function loadSearch(force){
  if(!ui.sr)ui.sr={...SR0};
  if(ui.srAll&&!force&&Date.now()-ui.srAt<5*60e3)return;
  ui.srL=true;const out=[];
  for(let i=0;i<20;i++){const {data,error}=await SB.from('golfers').select('id,name,country,manager_id,stable,sk,yr,tour,college,color,ask,eq').eq('retired',false).order('id').range(i*1000,i*1000+999);
    if(error){ui.srErr=error.message;break;}out.push(...(data||[]));if(!data||data.length<1000)break;}
  ui.srAll=out.map(g=>({...g,_o:ovr(g.sk),_s:um(g.sk,'s'),_m:um(g.sk,'m'),_l:um(g.sk,'l'),_x:um(g.sk,'x'),_a:ageOf(g.yr),_n:g.name.toLowerCase()}));
  const co=[];{const {data,error}=await SB.from('golfers').select('id,name,country,manager_id,stable,yr,ret_age,ask,cr,color').eq('retired',true).not('cr','is',null).limit(2000);if(error)ui.srErr=error.message;co.push(...(data||[]).filter(c=>c.cr&&c.cr.o));}
  ui.srCo=co.map(c=>{const o=c.cr.o;return {...c,_o:coOvrC(o),_s:o.s,_m:o.m,_l:o.l,_x:o.x,_a:c.ret_age||0,_n:c.name.toLowerCase()};});
  ui.srAt=Date.now();ui.srL=false;if(ui.view==='search')render();
}
function srMatch(){const f=ui.sr,q=f.q.trim().toLowerCase(),num=v=>v===''||v==null?null:+v,mo=num(f.ovr),ms={s:num(f.s),m:num(f.m),l:num(f.l),x:num(f.x)},a0=num(f.amin),a1=num(f.amax);
  const co=f.kind==='c',pk=ui.srPick&&ui.cmp&&ui.cmp[ui.srPick==='a'?'b':'a'];
  let r=((co?ui.srCo:ui.srAll)||[]).filter(g=>(!q||g._n.includes(q))&&(co||!f.tour||g.tour===f.tour)&&(co||a0==null||g._a>=a0)&&(co||a1==null||g._a<=a1)
    &&(f.own!=='mine'||g.manager_id===D.user.id)&&(f.own!=='players'||(g.manager_id&&g.manager_id!==D.user.id))&&(f.own!=='rivals'||(!g.manager_id&&g.stable))&&(f.own!=='sale'||(g.ask&&(!ui.srPick||g.manager_id!==D.user.id)))&&(f.own!=='watch'||starred(g.id))&&(!pk||g.id!==pk)
    &&(mo==null||g._o>=mo)&&'smlx'.split('').every(u=>ms[u]==null||g['_'+u]>=ms[u]));
  const k=f.sort;r.sort(k==='name'?(a,b)=>a.name.localeCompare(b.name):k==='young'?(a,b)=>a._a-b._a||b._o-a._o:k==='old'?(a,b)=>b._a-a._a||b._o-a._o:(a,b)=>{const f=k==='ovr'?'_o':'_'+k;return b[f]-a[f]||b._o-a._o;});
  return r;}
function srRes(){if(!ui.srAll)return `<p class="muted">${ui.srErr?esc(ui.srErr):'Loading every golfer…'}</p>`;
  const r=srMatch(),f=ui.sr,sh=r.slice(0,f.n),c=v=>`<b style="color:${barC(v)}">${Math.round(v)}</b>`;
  if(f.kind==='c')return `<p class="muted small">${r.length} coach${r.length===1?'':'es'} found${r.length>sh.length?`, showing the first ${sh.length}`:''}. Tap one for his page, where you can hire him or make an offer.</p>`+(sh.length?`<div class="srlist">${sh.map(g=>`<button class="srrow" data-act="player" data-v="${g.id}">${avatarO(g)}<span class="srwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span class="muted small">Coach${g.ret_age?` · retired at ${g.ret_age}`:''} · lessons ${fmt$(g.cr.price||0)}</span><span class="muted small">${g.manager_id===D.user.id?'Your coach':esc(g.stable||'Computer coach')}${g.ask?` · <span class="srsale">For sale ${fmt$(g.ask)}</span>`:''}</span></span><span class="srovr">${Math.round(g._o)}<small>COACH</small></span><span class="srsk"><span>SG ${c(g._s)}</span><span>IR ${c(g._m)}</span><span>LG ${c(g._l)}</span><span>HD ${c(g._x)}</span></span></button>`).join('')}</div>`:'')+(r.length>sh.length?`<button class="btn sm" data-act="srMore">Show 50 more</button>`:'');
  return `<p class="muted small">${r.length} golfer${r.length===1?'':'s'} found${r.length>sh.length?`, showing the first ${sh.length}`:''}.</p>`+(sh.length?`<div class="srlist">${sh.map(g=>`<button class="srrow" data-act="${ui.srPick?'cmpSet':'player'}" data-v="${g.id}">${avatarO(g)}<span class="srwho"><b>${flagHTML(g.country)}${esc(g.name)}</b><span class="muted small">Age ${g._a} · ${T(g.tour).name}</span><span class="muted small">${g.manager_id===D.user.id?'Your roster':esc(g.stable||'Tour regular')}${g.ask?` · <span class="srsale">For sale ${fmt$(g.ask)}</span>`:''}</span></span><span class="srovr">${Math.round(g._o)}<small>OVR</small></span><span class="srsk"><span>SG ${c(g._s)}</span><span>IR ${c(g._m)}</span><span>LG ${c(g._l)}</span><span>MS ${c(g._x)}</span></span></button>`).join('')}</div>`:'')+(r.length>sh.length?`<button class="btn sm" data-act="srMore">Show 50 more</button>`:'');}
/* ---------- records: the best ever, all tours and each tour (rebuilt hourly by the clock) ---------- */
async function loadRecords(force){if(ui.recL||(ui.rec&&!force&&Date.now()-ui.recAt<10*60e3))return;ui.recL=true;
  const {data,error}=await SB.from('records_cache').select('data,at').maybeSingle();ui.recL=false;
  if(error){ui.recErr=error.message;}else{ui.rec=data;ui.recAt=Date.now();}if(ui.view==='records')render();}
const RTOURS=()=>[['all','All tours'],...['jr','col0','p3','p2','p1','c2','c1'].map(k=>[k,T(k).name])];
const parS=v=>v===0?'E':(v>0?'+':'')+v,yds=v=>`${Math.round(v)} yds`,feet=v=>`${Math.round(v)} ft`;
const RECS=[['Wins',[['wins','Most tour wins','Every tour event, majors and Finales included',v=>v],['majors','Most majors','The four Wednesday majors',v=>v],['finales','Most Finale wins','The Sunday Finale, the biggest week of the season',v=>v],['titles','Most season titles','Finished a season top of his tour',v=>v]]],
 ['Scoring',[['low_round','Lowest round','One 18-hole round in a tour event',parS],['low_total','Lowest 72-hole total','Four rounds in one event',parS],['margin','Biggest winning margin','Shots clear of second place',v=>`${v} shot${v===1?'':'s'}`]]],
 ['Shots',[['drive','Longest drive','Tee shots on par 4s and 5s, recorded since Dec 17, 2026',yds],['ace','Longest hole-in-one','Recorded since Dec 17, 2026',yds],['putt','Longest putt holed','Recorded since Dec 17, 2026',feet]]],
 ['Career',[['aces','Most hole-in-ones','Every event he has played',v=>v],['earn','Most prize money','Every event he has played',v=>fmt$(v)],['top10','Most top-10 finishes','',v=>v]]],
 ['Age',[['young','Youngest winner','Age when he won a tour event (Premier Tour only under All tours)',v=>`${v} years old`],['old','Oldest winner','Age when he won a tour event (Premier Tour only under All tours)',v=>`${v} years old`]]]];
function hofHTML(){const H=ui.rec&&ui.rec.data||{},hall=H.hall||[],watch=H.watch||[],b=H.bars||{wins:5,majors:2,titles:2,earn:10e6},mine=new Set((D.golfers||[]).map(g=>g.id));
  const pl=(n,a,b)=>n===1?a:b,chips=x=>[[x.w,pl(x.w,'tour win','tour wins')],[x.mj,pl(x.mj,'major','majors')],[x.fi,pl(x.fi,'Finale','Finales')],[x.ti,pl(x.ti,'season title','season titles')],[x.earn?fmt$(x.earn):null,'prize money'],[x.aces,pl(x.aces,'hole-in-one','hole-in-ones')],[x.t10,pl(x.t10,'top 10','top 10s')],[x.low!=null?parS(x.low):null,'best round']].filter(([v])=>v).map(([v,l])=>`<span class="hof-chip"><b>${v}</b> ${l}</span>`).join('');
  const plaque=(x,fut)=>`<div class="hof-plaque${fut?' fut':''}"><div class="hof-top">${fut?'':'<span class="hof-badge">\u2605</span>'}<div><button class="linkbtn hof-name" data-act="player" data-v="${x.id}">${x.c?flagHTML(x.c):''}${esc(x.n)}</button>${mine.has(x.id)?' <span class="tag gbt">Yours</span>':''}<div class="muted small">${fut?`Age ${x.age} \u00b7 ${esc(x.st||'Tour regular')}`:`Inducted season ${x.in}${x.age?` \u00b7 retired at ${x.age}`:''}${x.st?` \u00b7 ${esc(x.st)}`:''}`}</div></div></div>${x.slam||x.mjn&&Object.keys(x.mjn).length?`<div class="honours">${x.slam?'<span class="hon slam">\u2605 Grand Slam</span>':''}${MAJORS.concat('Premier Tour Finale').filter(n=>x.mjn&&x.mjn[n]).map(n=>`<span class="hon${MAJORS.includes(n)?' maj':''}">${x.mjn[n]>1?`<b>${x.mjn[n]}x</b> `:''}${esc(n)}</span>`).join('')}</div>`:''}<div class="hof-chips">${chips(x)}</div><p class="muted small hof-why">${fut?'Already qualifies':'Inducted for'}: ${esc(x.why.join(', '))}</p></div>`;
  return `<section class="sec"><h2>How to get in</h2><p class="muted small">Only the <b>Premier Tour</b> counts. A golfer is inducted when he retires if he reached any one of these on the Premier Tour: <b>${b.wins} wins</b>, <b>${b.majors} majors</b> (the Wednesday majors; the Finale isn't one), <b>${b.titles} season titles</b>, or <b>${fmt$(b.earn)} in prize money</b>. Junior, college and lower-tour results don't count.</p></section>
<section class="sec"><h2>The Hall</h2>${hall.length?`<div class="hof-grid">${hall.map(x=>plaque(x)).join('')}</div>`:'<p class="muted">Nobody has made it yet. The first golfer in will be remembered for good.</p>'}</section>
<section class="sec"><h2>Future Hall of Famers</h2><p class="muted small">Still playing, already past one of the bars. They go in the day they retire.</p>${watch.length?`<div class="hof-grid">${watch.map(x=>plaque(x,1)).join('')}</div>`:'<p class="muted">No active golfer has reached a bar yet.</p>'}</section>`;}
// the four majors: the Grand Slam club, then each major's most titles and its champions by season
function majRecHTML(who,mine){const M=ui.rec&&ui.rec.data&&ui.rec.data.majors||{},slam=ui.rec&&ui.rec.data&&ui.rec.data.slam||[];
  const blk=nm=>{const x=M[nm]||{champs:[],most:[]},open=ui.recOpen==='mj'+nm,lead=x.most[0];
    return `<div class="rec-card"><div class="rec-head"><b>${esc(nm)}</b><span class="muted small">${x.champs.length?`${x.champs.length} played`:'Not played yet'}</span></div>
${lead?`<div class="rec-top"><span class="rec-val">${lead.v}</span><div class="rec-whoW">${who(lead,1)}</div></div><p class="muted small">Most titles</p>`:''}
${x.champs.length?`<button class="linkbtn small" data-act="recOpen" data-v="mj${esc(nm)}">${open?'Hide the champions':'See every champion'}</button>`:''}
${open?`<ol class="rec-list mj-champs">${x.champs.map(y=>`<li${mine.has(y.id)?' class="me"':''}><span class="rec-v">S${y.s}</span><span class="rec-w">${who({...y,s:null})}</span></li>`).join('')}</ol>`:''}</div>`;};
  return `<section class="sec"><h2>The majors</h2><p class="muted small">The four Premier Tour majors, one each Wednesday in turn. Win all four in a career and you complete the <b>Grand Slam</b>.</p>
<div class="rec-card slam"><div class="rec-head"><b>\u2605 Grand Slam</b><span class="muted small">Won all four majors</span></div>${slam.length?`<ol class="rec-list">${slam.map(y=>`<li${mine.has(y.id)?' class="me"':''}><span class="rec-v">S${y.s}</span><span class="rec-w">${who({...y,s:null})}</span></li>`).join('')}</ol><p class="muted small">Season he completed it.</p>`:'<p class="muted small">Nobody yet. The first to win all four will make history.</p>'}</div>
<div class="rec-grid">${MAJORS.map(blk).join('')}</div></section>`;}
function recordsHTML(){if(!ui.rec&&!ui.recL)setTimeout(()=>loadRecords(),0);
  if(ui.recMode==='hof')return `<section class="intro"><p class="eyebrow">Legends</p><h1>Hall of Fame</h1><p class="lede">The greatest golfers to have played, honoured for good.</p><div class="rec-tabs"><button class="btn sm" data-act="recMode" data-v="rec">Records</button><button class="btn sm primary" data-act="recMode" data-v="hof">Hall of Fame</button></div></section>${ui.rec?hofHTML():'<section class="sec"><p class="muted">Loading\u2026</p></section>'}`;
  const t=ui.recT||'all',R=ui.rec&&ui.rec.data&&ui.rec.data.R&&ui.rec.data.R[t]||null,mine=new Set((D.golfers||[]).map(g=>g.id));
  const tabs=`<div class="rec-tabs">${RTOURS().map(([k,n])=>`<button class="btn sm${k===t?' primary':''}" data-act="recT" data-v="${k}">${n}</button>`).join('')}</div>`;
  const who=(x,big)=>`<span class="rec-name"><button class="linkbtn rec-who" data-act="player" data-v="${x.id}">${x.c?flagHTML(x.c):''}${esc(x.n)}</button>${mine.has(x.id)?'<span class="tag gbt">Yours</span>':''}</span><span class="muted small">${x.ret?'Retired':esc(x.st||'Tour regular')}${x.d?` \u00b7 ${esc(x.d)}`:''}${x.s?`, season ${x.s}`:''}</span>`;
  const card=([k,title,sub,f])=>{const L=R&&R[k];if(t==='all'&&['wins','majors','finales','titles'].includes(k))sub=`${T('p1').name} only`;if(t==='all'&&(k==='young'||k==='old'))sub='Pro and senior tours';if(!L||!L.length)return '';const open=ui.recOpen===t+k,x=L[0];
    return `<div class="rec-card"><div class="rec-head"><b>${title}</b>${sub?`<span class="muted small">${sub}</span>`:''}</div>
<div class="rec-top"><span class="rec-val">${f(x.v)}</span><div class="rec-whoW">${who(x,1)}</div></div>
${L.length>1?`<button class="linkbtn small" data-act="recOpen" data-v="${t+k}">${open?'Hide the top 10':'See the top 10'}</button>`:''}
${open?`<ol class="rec-list" start="2">${L.slice(1).map(y=>`<li${mine.has(y.id)?' class="me"':''}><span class="rec-v">${f(y.v)}</span><span class="rec-w">${who(y)}</span></li>`).join('')}</ol>`:''}</div>`;};
  const body=!ui.rec?`<p class="muted">${ui.recErr?esc(ui.recErr):'Loading the record books\u2026'}</p>`:!R?'<p class="muted">No records on this tour yet.</p>':RECS.map(([h,list],i)=>{const cs=list.map(card).join('');return (cs?`<section class="sec"><h2>${h}</h2><div class="rec-grid">${cs}</div></section>`:'')+(i===0&&(t==='all'||t==='p1')?majRecHTML(who,mine):'');}).join('');
  return `<section class="intro"><p class="eyebrow">The record books</p><h1>Records</h1><p class="lede">The best ever, on every tour. Tap a name for his page. Updated a few minutes after every tour event${ui.rec&&ui.rec.at?`; last updated ${tday(ui.rec.at)}`:''}.</p><div class="rec-tabs"><button class="btn sm primary" data-act="recMode" data-v="rec">Records</button><button class="btn sm" data-act="recMode" data-v="hof">Hall of Fame</button></div>${tabs}</section>${t==='col0'?schoolRecHTML():''}${body}${t==='p1'||t==='all'?cupRecHTML():''}`;}

/* ---------- problem reports: the player describes it; recent errors and the page go along with it ---------- */
var ERRS=[];function errPush(m){ERRS.push(`${new Date().toISOString().slice(11,19)} ${String(m).slice(0,280)}`);if(ERRS.length>12)ERRS.shift();}
window.addEventListener('error',e=>errPush(`${e.message||'error'} @ ${(e.filename||'').split('/').pop()}:${e.lineno||''}`));
window.addEventListener('unhandledrejection',e=>errPush(`promise: ${e.reason&&e.reason.message||e.reason}`));
function bugHTML(){return `<section class="intro"><p class="eyebrow">Help</p><h1>Report a problem</h1><p class="lede">Something broken, confusing or wrong? Tell us what you were doing and what happened. Your report goes straight to the game's maintainers, along with the page you came from and any error the game noticed.</p></section>
<section class="sec">${flash()}${ui.msg?`<p class="hand">${esc(ui.msg)}</p>`:''}<label class="field" for="bugBody"><span>What went wrong?</span><textarea id="bugBody" rows="6" maxlength="2000" placeholder="For example: I tapped Sign him on the Market and got a message about being 18 and couldn't sign him."></textarea></label>
<p class="muted small">Sent from: ${esc(ui.bugFrom||'')}${ERRS.length?` \u00b7 ${ERRS.length} recent error${ERRS.length>1?'s':''} attached`:''}</p>
<div class="row"><button class="btn primary" data-act="bugSend"${ui.busy?' disabled':''}>Send report</button><button class="btn" data-act="go" data-v="${esc(ui.bugBack||'stable')}">Back</button></div></section>`;}
function searchHTML(){if(!ui.sr)ui.sr={...SR0};if(!ui.srAll&&!ui.srL)setTimeout(()=>loadSearch(),0);const f=ui.sr,num=(id,l,ph)=>`<label class="field"><span>${l}</span><input data-sr="${id}" type="number" inputmode="numeric" min="0" max="99" placeholder="${ph||'Any'}" value="${esc(String(f[id]))}"></label>`,sel=(id,l,opts)=>`<label class="field"><span>${l}</span><select data-sr="${id}">${opts.map(([v,t])=>`<option value="${v}"${f[id]===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
  return `${ui.srPick?pickBar():`<section class="intro"><p class="eyebrow">Scouting</p><h1>Player search</h1><p class="lede">Find golfers on any tour, or coaches, by name, age, owner and ratings. Rating boxes are minimums: put 75 in Irons to see only golfers with irons of 75 or better. Tap a golfer for his page.</p></section>
<section class="sec">${srTabs(f.kind==='c'?'c':'g')}`}<div class="srform"><label class="field srq"><span>Name</span><input data-sr="q" type="text" enterkeyhint="search" placeholder="Any part of his name" value="${esc(f.q)}" autocomplete="off"></label>
${f.kind==='c'?'':sel('tour','Tour',[['','All tours'],...TORDER_ON.map(t=>[t,T(t).name])])}${sel('own','Owner',[['','Anyone'],['mine',f.kind==='c'?'My coaches':'My roster'],['players','Other managers'],['rivals',f.kind==='c'?'Computer rosters':'Rival rosters'],['watch','My watch list'],['sale','For sale only']])}
${f.kind==='c'?'':num('amin','Age from')+num('amax','Age to')}${num('ovr',f.kind==='c'?'Coaching overall':'Overall')}${num('s','Short game')}${num('m','Irons')}${num('l','Long game')}${num('x',f.kind==='c'?'Head':'Miscellaneous')}
${sel('sort','Sort by',f.kind==='c'?[['ovr','Coaching overall'],['s','Short game'],['m','Irons'],['l','Long game'],['x','Head'],['name','Name']]:[['ovr','Overall'],['s','Short game'],['m','Irons'],['l','Long game'],['x','Miscellaneous'],['young','Youngest'],['old','Oldest'],['name','Name']])}</div>
<div class="row" style="justify-content:flex-start"><button class="btn sm" data-act="srClear">Clear filters</button></div></section>
<section class="sec" id="srres">${srRes()}</section>`;}
function srUpd(){const el=document.getElementById('srres');if(el)el.innerHTML=srRes();}
document.addEventListener('input',ev=>{const n=ev.target,k=n.dataset&&n.dataset.sr;if(!k||!ui.sr)return;ui.sr[k]=n.value;ui.sr.n=50;srUpd();});
/* ---------- head to head: any two golfers side by side, and a golfer against your whole roster ----------
   ui.cmp = {a, b: golfer ids, gear: count clubs and caddy, sort}. ui.cg caches the golfers looked at. */
const cmpG=id=>id&&ui.cg&&ui.cg[id]&&ui.cg[id].g;
async function cmpLoad(id){if(!id)return;ui.cg??={};const c=ui.cg[id];if(c&&(c.l||Date.now()-c.at<60e3))return;ui.cg[id]={...(c||{}),l:true,at:Date.now()};
  const {data}=await SB.from('golfers').select('*').eq('id',id).maybeSingle();const n=ui.cg[id]={g:data,rep:c&&c.rep,at:Date.now(),none:!data};if(ui.view==='compare')keepScroll(render);
  if(data&&!data.retired&&!n.rep){try{const r=await call('report',{id});n.rep=r.report;}catch(e){}if(ui.view==='compare')keepScroll(render);}}
// open it from a golfer's page: him against the best of yours at his level (or your best, if you have nobody there)
function cmpOpen(id){const g=[ui.pl,...D.golfers,...D.market].find(x=>x&&x.id===id),own=mine().filter(x=>x.id!==id).sort((a,b)=>ovr(b.sk)-ovr(a.sk)),yours=D.golfers.some(x=>x.id===id),opp=(g&&own.find(x=>x.tour===g.tour))||own[0];
  ui.cmp={a:yours?id:opp?opp.id:null,b:yours?null:id,gear:false,sort:'o'};go('compare');}
const cmpSk=(g,k)=>{const b=ui.cmp.gear?gearBoost(g,k):null;return g.sk[k]+(b?b.v:0);};
const cmpSkAll=g=>ui.cmp.gear?Object.fromEntries(Object.keys(g.sk).map(k=>[k,cmpSk(g,k)])):g.sk;
// choosing a golfer happens on the Search page: ui.srPick says which side he's for, and tapping a result brings you back here
function cmpChoose(side){ui.cmp??={a:null,b:null,gear:false,sort:'o'};if(!ui.sr||ui.sr.kind==='c')ui.sr={...SR0};ui.srPick=side;go('search');}
function pickBar(){const C=ui.cmp||{},o=cmpG(ui.srPick==='a'?C.b:C.a),f=ui.sr;return `<section class="intro"><p class="eyebrow">Head to head</p><h1>Choose a golfer</h1><p class="lede">${o?`Who goes up against <b>${esc(o.name)}</b>? `:''}Search or filter, then tap a golfer to put him in the comparison.</p><button class="btn sm" data-act="go" data-v="compare">\u2190 Back without choosing</button></section>
<section class="sec"><div class="rec-tabs">${[['','Everyone'],['mine','My roster'],['sale','For sale'],['watch','My watch list']].map(([v,l])=>`<button class="btn sm${f.own===v?' primary':''}" data-act="srOwn" data-v="${v}">${l}</button>`).join('')}</div>`;}
const cmpPos=x=>{const n=parseInt(String(x.pos).replace(/\D/g,''),10);return n>0?n:null;};
// tour events both played: the better finish wins; if both missed the cut, the lower score does
function cmpMeet(A,B){const by=new Map((B.hist||[]).filter(x=>x.eid).map(x=>[x.eid,x]));return (A.hist||[]).filter(x=>x.eid&&by.has(x.eid)).map(x=>{const y=by.get(x.eid),p=cmpPos(x),q=cmpPos(y),w=p&&q?Math.sign(q-p):p?1:q?-1:Math.sign(y.par-x.par);return {x,y,w};});}
function cmpHTML(){const C=ui.cmp??={a:null,b:null,gear:false,sort:'o'};
  [C.a,C.b].forEach(id=>{if(id&&!cmpG(id))setTimeout(()=>cmpLoad(id),0);});const A=cmpG(C.a),B=cmpG(C.b),me=D.user.id;
  const slot=(g,id,s)=>{if(!id)return `<div class="cslot s${s} empty"><button class="btn sm" data-act="cmpPick" data-v="${'ab'[s]}">Choose a golfer</button></div>`;if(!g)return `<div class="cslot s${s}"><p class="muted small">${ui.cg&&ui.cg[id]&&ui.cg[id].none?'He can\u2019t be found.':'Loading\u2026'}</p><button class="linkbtn small" data-act="cmpPick" data-v="${'ab'[s]}">Change</button></div>`;
    const m=g.manager_id===me;return `<div class="cslot s${s}"><button class="linkbtn cname" data-act="${m?'golfer':'player'}" data-v="${g.id}">${flagHTML(g.country)}${esc(g.name)}</button><span class="covr">${Math.round(ovr(cmpSkAll(g)))}<small>OVR</small></span><span class="small muted">Age ${ageOf(g.yr)} · ${g.retired?'Retired':esc(T(g.tour).name)}</span><span class="small muted">${m?'Your roster':esc(g.stable||'Tour regular')}</span><button class="linkbtn small" data-act="cmpPick" data-v="${'ab'[s]}">Change</button></div>`;};
  const head=`<section class="intro"><p class="eyebrow">Scouting</p><h1>Head to head</h1><p class="lede">Put any two golfers side by side: ratings, potential, price, results, and how they've done against each other.</p>${srTabs('h')}</section><section class="sec"><div class="cslots">${slot(A,C.a,0)}<span class="cvs">v</span>${slot(B,C.b,1)}</div></section>`;
  if(!A||!B)return head;
  const sA=cmpSkAll(A),sB=cmpSkAll(B),nA=esc(cmpSh(A,B)),nB=esc(cmpSh(B,A)),win=(a,b,lo)=>{if(a==null||b==null||a===b)return ['',''];const w=lo?a<b:a>b;return w?['w','']:['','w'];};
  // what it comes to, in a sentence
  const oA=Math.round(ovr(sA)),oB=Math.round(ovr(sB)),up='smlx'.split('').filter(u=>Math.round(um(sA,u))>Math.round(um(sB,u))),dn='smlx'.split('').filter(u=>Math.round(um(sA,u))<Math.round(um(sB,u))),low=u=>UMB[u].toLowerCase(),and=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0];
  const better=(n,l)=>l.length?`${n} is better in ${l.length===4?'all four areas':and(l.map(low))}.`:'';
  const verdict=`<section class="sec cverd"><p><b>${oA===oB?`Level overall at ${oA}.`:`${oA>oB?nA:nB} is ${Math.abs(oA-oB)} better overall.`}</b> ${better(nA,up)} ${better(nB,dn)}</p></section>`;
  const bar=(k,l,a,b,big)=>{const ra=Math.round(a),rb=Math.round(b),[wa,wb]=win(ra,rb);return `<div class="cbar${big?' big':''}"><b class="${wa}">${ra}</b><span class="ct l"><i style="width:${clamp(a,0,100)}%"></i></span><span class="cl">${l}</span><span class="ct r"><i style="width:${clamp(b,0,100)}%"></i></span><b class="${wb}">${rb}</b></div>`;};
  const rA=ui.cg[C.a].rep,rB=ui.cg[C.b].rep;
  const skills=`<section class="sec"><h2>Ratings</h2><div class="rec-tabs"><button class="btn sm${C.gear?'':' primary'}" data-act="cmpGear" data-v="" aria-pressed="${!C.gear}">Golfer only</button><button class="btn sm${C.gear?' primary':''}" data-act="cmpGear" data-v="1" aria-pressed="${!!C.gear}">With clubs and caddy</button></div><p class="muted small">${C.gear?'What they play with on the course. Clubs and a caddy go with a golfer when he is sold.':'Their own ability, before clubs and a caddy.'}</p>
  <div class="ckey"><span>${nA}</span><span>${nB}</span></div>${bar('o','Overall',ovr(sA),ovr(sB),1)}${'smlx'.split('').map(u=>`<details class="cdet"${(ui.cmpO||{})[u]?' open':''} data-cu="${u}"><summary>${bar(u,UMB[u],um(sA,u),um(sB,u),1)}</summary>${SUB[u].map(k=>bar(k,SUBN[k],sA[k],sB[k])).join('')}</details>`).join('')}<p class="muted small">Tap an area to see each skill in it.</p></section>`;
  const GR='FDCBA',row=(l,a,b,w)=>`<div class="crow"><span class="${w[0]}">${a}</span><span class="cl">${l}</span><span class="${w[1]}">${b}</span></div>`;
  const pot=rA&&rB?`<section class="sec"><h2>Potential</h2><p class="muted small">How high the scouts think each can go. A is the highest. They're right most of the time.</p>${'smlx'.split('').map(u=>row(UMB[u],`<b class="grade g${rA[u].grade}">${rA[u].grade}</b>`,`<b class="grade g${rB[u].grade}">${rB[u].grade}</b>`,win(GR.indexOf(rA[u].grade),GR.indexOf(rB[u].grade)))).join('')}</section>`:'';
  const eq=g=>{const e=g.eq||{};return 'smlx'.split('').map(u=>`<span class="ceq">${GSH[u]} ${pips(e[u]||0,3)}</span>`).join('');};
  const price=g=>g.manager_id===me?'Yours':g.retired?'Retired':g.ask?`<b class="srsale">${fmt$(g.ask)}</b>`:'Not listed';
  const cost=`<section class="sec"><h2>Value</h2>${row('Market value',fmt$(gVal(A)),fmt$(gVal(B)),['',''])}${row('For sale at',price(A),price(B),['',''])}${row('Clubs and caddy',eq(A),eq(B),['',''])}</section>`;
  const st=g=>Object.assign({ev:0,cuts:0,wins:0,top10:0,earn:0,rounds:0,par:0,low:null},g.stats),S1=st(A),S2=st(B),pc=(a,b)=>b?100*a/b:null,P=v=>v==null?'–':Math.round(v)+'%',maj=g=>(g.trophies||[]).filter(t=>t.maj||(t.t==='p1'&&MAJORS.includes(t.n))).length;
  const stat=(l,f,fmt,lo)=>{const a=f(S1,A),b=f(S2,B);return row(l,a==null?'–':fmt(a),b==null?'–':fmt(b),win(a,b,lo));},wx=g=>{const x=wrOf(g.id);return x?x.r:null;};
  if(!ui.wrD&&!ui.wrL)setTimeout(()=>loadWR().then(()=>{if(ui.view==='compare')keepScroll(render);}),0);
  const rec=`<section class="sec"><h2>Career results</h2>${stat('World ranking',(s,g)=>wx(g),v=>'No. '+v,1)}${stat('Events',s=>s.ev,String).replace(/class="w"/g,'class=""')}${stat('Wins',s=>s.wins,String)}${stat('Majors',(s,g)=>maj(g),String)}${stat('Top tens',s=>s.top10,String)}${stat('Cuts made',s=>pc(s.cuts,s.ev),P)}${stat('Scoring average',s=>scoringAvg(s),v=>(v>=0?'+':'')+v.toFixed(1),1)}${stat('Low round',s=>s.low,fmtPar,1)}${stat('Fairways hit',s=>pc(s.fw,s.fwc),P)}${stat('Greens in reg.',s=>pc(s.gir,s.holes),P)}${stat('Putts per hole',s=>s.holes?s.putts/s.holes:null,v=>v.toFixed(2),1)}${stat('Earned',s=>s.earn,fmt$)}${stat('Earned per event',s=>s.ev?s.earn/s.ev:null,v=>fmt$(Math.round(v)))}${A.tour!==B.tour?'<p class="muted small">They play on different tours, so compare results with care: fields and purses are not the same.</p>':''}</section>`;
  const M=cmpMeet(A,B),wa=M.filter(m=>m.w>0).length,wb=M.filter(m=>m.w<0).length,ti=M.length-wa-wb;
  const meet=`<section class="sec"><h2>When they've met</h2>${M.length?`<div class="cmeet"><span class="${wa>wb?'w':''}"><b>${wa}</b>${nA}</span>${ti?`<span><b>${ti}</b>Tied</span>`:''}<span class="${wb>wa?'w':''}"><b>${wb}</b>${nB}</span></div><p class="muted small">Tour events both played, out of each one's last 40. The better finish wins it.</p><div class="scroll"><table class="tbl cmt"><thead><tr><th>Event</th><th class="num">${nA}</th><th class="num">${nB}</th></tr></thead><tbody>${M.slice(0,15).map(({x,y,w})=>`<tr><td>${esc(x.n)}<small class="age">Season ${x.gs??''} · ${esc(T(x.t).name)}</small></td><td class="num${w>0?' w':''}">${esc(String(x.pos))} <small>${fmtPar(x.par)}</small></td><td class="num${w<0?' w':''}">${esc(String(y.pos))} <small>${fmtPar(y.par)}</small></td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">They haven\u2019t played in the same tour event lately.</p>'}</section>`;
  return head+verdict+cmpRoster(A,B)+skills+pot+cost+rec+meet;}
const cmpSh=(g,o)=>{const p=g.name.trim().split(/\s+/),q=o.name.trim().split(/\s+/),l=p[p.length-1];return l===q[q.length-1]?g.name:l;};
// where a golfer who isn't yours would fit: him and your whole roster in one table; tap one of yours to put him in the head to head
function cmpRoster(A,B){const me=D.user.id,h=B.manager_id!==me&&!B.retired?B:A.manager_id!==me&&!A.retired?A:null,own=mine();if(!h||!own.length)return '';const C=ui.cmp,opp=h===B?C.a:C.b;
  const L=own.concat(h).map(g=>{const s=cmpSkAll(g);return {g,o:ovr(s),...Object.fromEntries('smlx'.split('').map(u=>[u,um(s,u)]))};}),k=C.sort;L.sort((a,b)=>Math.round(b[k])-Math.round(a[k])||b.o-a.o);
  const same=own.filter(g=>g.tour===h.tour),beat=own.filter(g=>Math.round(ovr(cmpSkAll(g)))<Math.round(ovr(cmpSkAll(h)))).length,bs=same.filter(g=>Math.round(ovr(cmpSkAll(g)))<Math.round(ovr(cmpSkAll(h)))).length;
  const hd=(x,l)=>`<th class="num" aria-sort="${k===x?'descending':'none'}"><button class="linkbtn${k===x?' on':''}" data-act="cmpSort" data-v="${x}">${l}</button></th>`;
  return `<section class="sec"><h2>Next to your roster</h2><p>${esc(h.name)} is better overall than <b>${beat} of your ${own.length}</b> golfer${own.length>1?'s':''}${same.length>1&&same.length<own.length?`, and <b>${bs} of your ${same.length}</b> on the ${esc(T(h.tour).name)}`:''}.</p><div class="scroll"><table class="tbl crt"><thead><tr><th>Golfer</th>${hd('o','OVR')}${hd('s','SG')}${hd('m','IR')}${hd('l','LG')}${hd('x','MS')}</tr></thead><tbody>${L.map(r=>`<tr class="${r.g===h?'him':r.g.id===opp?'opp':''}"><td>${r.g===h?`<b>${esc(h.name)}</b>`:`<button class="linkbtn" data-act="cmpVs" data-v="${r.g.id}">${esc(r.g.name)}</button>`}<small class="age">Age ${ageOf(r.g.yr)} · ${esc(T(r.g.tour).name)}</small></td>${['o','s','m','l','x'].map(u=>`<td class="num"${u===k?' style="font-weight:700"':''}><span style="color:${barC(r[u])}">${Math.round(r[u])}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted small">Tap one of yours to compare him. Tap a heading to sort: SG short game, IR irons, LG long game, MS miscellaneous.</p></section>`;}
const srTabs=k=>`<div class="rec-tabs sr-kind"><button class="btn sm${k==='g'?' primary':''}" data-act="srKind" data-v="g">Golfers</button><button class="btn sm${k==='c'?' primary':''}" data-act="srKind" data-v="c">Coaches</button><button class="btn sm${k==='h'?' primary':''}" data-act="go" data-v="compare">Head to head</button></div>`;
document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.dataset&&d.dataset.cu)(ui.cmpO??={})[d.dataset.cu]=d.open;},true);
function playerHTML(){const g=ui.pl;const back=ui.from==='mgr'&&ui.mid?`<button class="btn sm" data-act="mgr" data-v="${ui.mid}">← ${esc((ui.mgr&&ui.mgr.name)||'Roster')}</button>`:`<button class="btn sm" data-act="go" data-v="${ui.from||'market'}">← ${{events:'Events',league:'League',standings:'Standings',news:'News',stable:'Roster',search:'Search',records:'Records',compare:'Head to head',school:'Team',board:'Events'}[ui.from]||'Market'}</button>`;
  if(!g)return `<section class="sec">${back}<p class="muted">Loading his file…</p></section>`;
  const val=gVal(g),mineG=g.manager_id===D.user.id,full=!roomFor(g),sa=scoringAvg(g.stats),R=ui.rep;
  const seasons=(g.seasons||[]).slice().reverse();
  return `<section class="intro"><p class="eyebrow">${g.ask&&!mineG?'For sale':'Player file'}</p><div class="who">${avatarO(g)}<div><h1>${flagHTML(g.country)} ${esc(g.name)} ${mineG?'':star(g.id,1)}</h1><p class="muted">${g.arch?esc(g.arch)+'. ':''}Age ${ageOf(g.yr)}. ${tourOf(g)}. Overall ${Math.round(ovr(g.sk))}. ${esc(g.stable||'Tour regular')}.</p>${g.retired?'':`<p><button class="btn sm" data-act="cmpOpen" data-v="${g.id}">${mineG||!mine().length?'Compare him':'Compare with my golfers'}</button></p>`}${g.franchise&&!g.manager_id?`<p><span class="tag franchise">Franchise player</span> <span class="muted small">${esc(g.stable)} won't sell him for anything near his value: only a huge offer gets a hearing, and they may still say no.</span></p>`:''}</div></div>${back}</section>
${g.ask&&!mineG?`<section class="sec"><div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:12px"><b style="font-size:1.3rem">${fmt$(g.ask)}</b><span class="muted">Market value ${fmt$(val)}. ${g.ask/val<.93?'Priced under value.':g.ask/val>1.1?'Priced over value.':'A fair price.'}</span>${buyBtn(g,full,`Sign him for ${fmt$(g.ask)}`)}</div>${flash()}${ui.msg?`<p class="hand">${esc(ui.msg)}</p>`:''}</section>`:''}
${g.retired?'':wrLine(g)}${schoolSec(g)}${g.retired&&g.cr&&g.cr.o?coachPanel(g):''}
${mineG?'':`${offerBox(g)}${!g.ask?`${flash()}${ui.msg?`<section class="sec"><p class="hand">${esc(ui.msg)}</p></section>`:''}`:''}`}
${R?`<section class="sec"><h2>Scouting report</h2>${reportBody(g,R)}</section>`:''}
${g.retired?'':gearSec(g)}
<section class="sec"><h2>Record</h2>${honoursHTML(g)}<div class="stats"><div><b>${sa===null?'–':(sa>=0?'+':'')+sa.toFixed(1)}</b><span>Scoring avg (to par)</span></div><div><b>${(g.stats&&g.stats.rounds)||0}</b><span>Rounds</span></div></div>${careerHTML(g)}
${seasons.length?`<h3>Seasons</h3><div class="scroll"><table class="tbl"><thead><tr><th>Season</th><th>Tour</th><th class="num">Rank</th><th class="num">Pts</th><th class="num">Wins</th><th class="num">Earned</th></tr></thead><tbody>${seasons.map(x=>`<tr><td>${x.s} (age ${ageOf(x.s)})</td><td class="small">${T(x.tour).name}</td><td class="num">${x.rank}</td><td class="num">${fmtPts(x.pts)}</td><td class="num">${x.wins||''}</td><td class="num">${fmt$(x.earn)}</td></tr>`).join('')}</tbody></table></div>`:''}</section>
<section class="umbs">${'smlx'.split('').map(u=>umbO(g,u,true)).join('')}</section>`;}

/* ---------- render and events ---------- */
function keepScroll(fn){const bs=document.getElementById('bscroll'),top=bs?bs.scrollTop:0,y=window.scrollY,cl=document.getElementById('cplist'),ctop=cl?cl.scrollTop:0;fn();const b2=document.getElementById('bscroll');if(b2&&top)b2.scrollTop=top;const c2=document.getElementById('cplist');if(c2&&ctop)c2.scrollTop=ctop;if(Math.abs(window.scrollY-y)>2)window.scrollTo(0,y);}
function route(){const v=ui.view;if(['loading','auth','join','pick','first'].includes(v))return '';
  return '#'+(v==='board'&&ui.ev?'board/'+ui.ev+(ui.watch?'/'+ui.watch:''):(v==='golfer'||v==='range')&&ui.sel?v+'/'+ui.sel:v==='mgr'&&ui.mid?'mgr/'+ui.mid:v==='player'&&ui.pid?'player/'+ui.pid:v==='school'&&ui.school?'school/'+encodeURIComponent(ui.school):v==='compare'&&ui.cmp&&(ui.cmp.a||ui.cmp.b)?`compare/${ui.cmp.a||'-'}/${ui.cmp.b||'-'}`:v==='books'&&ui.bkg?'books/'+ui.bkg:v==='recap'&&ui.rs?'recap/'+ui.rs:(v==='standings'||v==='events')&&ui.tour?v+'/'+ui.tour:v);}
function applyRoute(){const h=decodeURIComponent(location.hash.slice(1));if(!h||h.includes('=')||!D.me||(firstOn()&&firstGet().step!=='events'))return false;const [v,a,b]=h.split('/');
  if(!V[v]||['loading','auth','join','pick','first'].includes(v)||(v==='admin'&&!D.me.is_admin))return false;
  if(v==='coaches')ui.view='range';else if(v==='stable'&&a){ui.view='golfer';ui.sel=a;}else ui.view=v;if((v==='golfer'||v==='range')&&a){ui.sel=a;if(v==='range'&&ui.rgOpen===undefined)ui.rgOpen=false;}if(v==='mgr'){if(!a)return false;ui.mid=a;loadMgr(a);}if(v==='player'){if(!a)return false;ui.pid=a;ui.from='market';loadPlayer(a);}if(v==='school'){if(!a||!COLLEGES.includes(a))return false;ui.school=a;}if(v==='compare'){const i=x=>x&&x!=='-'?x:null;ui.cmp={a:i(a),b:i(b),gear:false,sort:'o'};}if(v==='books'){ui.bkg=a||null;}if(v==='recap'){ui.rs=a?+a:null;}if((v==='standings'||v==='events')&&a)ui.tour=a;
  if(v==='board'){if(!a)return false;ui.ev=a;ui.watch=b||null;ui.anim=null;ui.board=null;
    loadBoard().then(()=>{const e=evNow();if(e&&phase(e)==='open')return loadPreview(e).then(render);render();});}
  return true;}
let lastErrShown='';
function render(){if(ui.err&&ui.err!==lastErrShown&&typeof errPush==='function')errPush(`shown on ${ui.view}: ${ui.err}`);lastErrShown=ui.err||'';nav();const v=document.getElementById('view');const f=V[ui.view]||V.loading;
  const r=route();if(r&&location.hash!==r)history.replaceState(null,'',r);
  const a=document.activeElement,id=a&&a.id,val=a&&a.value;keepScroll(()=>{if(D.user&&D.me&&['market','books'].includes(ui.view)&&tutOn())tutSet(t=>{(t.seen??={})[ui.view]=1;});
    v.innerHTML=(D.user&&D.me&&ui.view!=='first'?(firstOn()&&ui.view==='events'?firstEventsHTML():annBanner()+guestBar()+tutHTML()):'')+f()+(D.user&&D.me&&ui.view!=='bug'?`<p class="bugfoot"><button class="linkbtn" data-act="bugOpen">Report a problem</button> \u00b7 By playing you agree to the <button class="linkbtn" data-act="go" data-v="terms">Terms of Use</button></p>`:'');});
  if(id){const n=document.getElementById(id);if(n&&n!==a){n.focus();if(n.type==='text'&&val!==undefined)n.value=val;}}
  if((ui.view==='board'||ui.fplay&&ui.view==='first')&&ui.watch&&document.getElementById('cv')){startLoop();if(ui.fplay)fPaint();}
  if(ui.view==='board'&&ui.mpw&&document.getElementById('mcv')){mFit();if(ui.ma&&ui.ma.key===ui.mpw){mHUD();mSide();mPaintFeed();}mpSync();}
  const af=document.getElementById('authForm');if(af)af.onsubmit=ev=>{ev.preventDefault();submitAuth();};}
document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.matches&&d.matches('details.resev')){(ui.resOpen??={})[d.dataset.rid]=d.open;}else if(d&&d.matches&&d.matches('details[data-k]'))(ui.dOpen??={})[d.dataset.k]=d.open;},true);
function go(v){if(v!=='search')ui.srPick=null;if(v==='league')ui.league=null;const pv=ui.view;ui.view=v;if(v==='events')loadRes(true);if(v==='news'){ui.nf='all';ui.nt='l';ui.nLim=15;}if(v==='events')ui.evAll=ui.evWeek=false;ui.err='';ui.msg='';ui.confirm=null;if(v!=='board'){ui.ev=null;ui.board=null;ui.watch=null;}if(v==='market')ui.wl=null;if(v==='search')loadSearch();if(v==='records')loadRecords();if(['news','market','range','golfer','stable','player'].includes(v)&&D.user&&D.me&&!ui.busy)setTimeout(()=>load(true).then(()=>{if(ui.view===v)keepScroll(render);}).catch(()=>{}),0);if(v==='books'){ui.bkg=null;ui.bkk='all';ui.bklim=100;loadBooks(true);}if(v==='standings'){ui.stand=null;if(pv!=='player'){ui.sseason=null;ui.wr=false;}}render();window.scrollTo(0,0);}
const val=id=>{const n=document.getElementById(id);return n?n.value:'';};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='bugOpen'){ui.bugFrom=`${ui.view}${location.hash||''}`.slice(0,120);ui.bugBack=ui.view==='bug'?'stable':ui.view;return go('bug');}
  if(a==='bugSend')return act('bugReport',{body:val('bugBody'),page:ui.bugFrom||'',device:`${navigator.userAgent} ${innerWidth}x${innerHeight}`.slice(0,200),v:(document.querySelector('script[src*="online.js"]')||{}).src?.split('v=')[1]||'',errors:ERRS.slice()},r=>{ui.msg=r&&r.msg||'Sent.';ERRS.length=0;});
  if(a==='abugs')return act('adminBugs',{},r=>{ui.bugs=r.bugs;});
  if(a==='go'){ui.srPick=null;if(v==='range')ui.rgOpen=ui.view==='golfer'?false:undefined;return go(v);}
  if(a==='rgOpen'){ui.rgOpen=true;rgPref().q='';render();window.scrollTo(0,0);return;}
  if(a==='rgF'||a==='rgTodo'){rgSet(a==='rgF'?'f':'t',a==='rgF'?v:!rgPref().t);return keepScroll(render);}
  if(a==='apAsk'){ui.apAsk=v;return keepScroll(render);}
  if(a==='apNo'){ui.apAsk=null;return keepScroll(render);}
  if(a==='apBuy'){ui.apAsk=null;ui.apMsg=1;return act('buyApparel',{item:v},async()=>{const {data}=await SB.from('managers').select('cosmetics,cash').eq('id',D.user.id).single();if(data){D.me.cosmetics=data.cosmetics;D.me.cash=data.cash;}});}
  if(a==='apWear'){const [sl,k]=v.split('|'),g=D.golfers.find(x=>x.id===ui.sel);if(!g)return;return act('wearApparel',{id:g.id,slot:sl,item:k||null},r=>{g.cos=r&&r.cos&&Object.keys(r.cos).length?r.cos:null;});}
  if(a==='recMode'){ui.recMode=v;return render();}
  if(a==='recT'){ui.recT=v;ui.recOpen=null;return render();}
  if(a==='recOpen'){ui.recOpen=ui.recOpen===v?null:v;return keepScroll(render);}
  if(a==='srMore'){ui.sr.n+=50;return srUpd();}
  if(a==='srClear'){ui.sr={...SR0,kind:ui.sr.kind};return keepScroll(render);}
  if(a==='srKind'){ui.sr={...SR0,kind:v};ui.srPick=null;return ui.view==='search'?render():go('search');}
  if(a==='cmpOpen')return cmpOpen(v);
  if(a==='roMode'){roPref().q='';roSet('m',v);return keepScroll(render);}
  if(a==='roDeals'){const d=document.getElementById('deals');if(d)d.scrollIntoView({behavior:'smooth'});return;}
  if(a==='roF'){roSet('f',v);return keepScroll(render);}
  if(a==='roView'){roSet('v',v);return keepScroll(render);}
  if(a==='cbAll'){ui.brAll=!ui.brAll;return keepScroll(render);}
  if(a==='cbGo'){const [r,k]=v.split('|');ui.cupTab='g';ui.cupR=+r;(ui.cupM??={})[r+k]=true;keepScroll(render);const q=document.getElementById('tie'+k);if(q)q.scrollIntoView({block:'center'});return;}
  if(a==='cupTab'){ui.cupTab=v;return keepScroll(render);}
  if(a==='cupM'){(ui.cupM??={})[v]=!b.dataset.o;return keepScroll(render);}
  if(a==='cupR'){ui.cupR=+v;return keepScroll(render);}
  if(a==='cupT'){ui.cupT=ui.cupT===v?null:v;return keepScroll(render);}
  if(a==='cupAll'){ui.cupAll=!ui.cupAll;return keepScroll(render);}
  if(a==='school'){ui.school=v;return go('school');}
  if(a==='wgo'){ui.wr=false;ui.sseason=null;go('standings');ui.tour=WC;return render();}
  if(a==='cupOv'){ui.cupOv=!ui.cupOv;return ui.view==='board'?paintCup():keepScroll(render);}
  if(a==='cgo'){go('standings');ui.tour='col0';ui.ct='t';return render();}
  if(a==='ct'){ui.ct=v;ui.stFull=ui.stMine=false;return keepScroll(render);}
  if(a==='tmOpen'||a==='tmFull'||a==='cbTab'||a==='cbFull'||a==='cbMan'){if(a==='tmOpen')ui.tmOpen=ui.tmOpen===v?null:v;else if(a==='tmFull')ui.tmFull=!ui.tmFull;else if(a==='cbTab')ui.cb=v;else if(a==='cbFull')ui.full=!ui.full;else ui.cbMan=!ui.cbMan;
    const bb=document.getElementById('boardBox'),e2=evNow();return keepScroll(()=>{if(bb&&ui.board&&e2)bb.innerHTML=boxHTML(ui.board,e2);else render();});}
  if(a==='cmpPick')return cmpChoose(v);
  if(a==='cmpSet'){ui.cmp[ui.srPick||'a']=v;return go('compare');}
  if(a==='srOwn'){ui.sr.own=v;ui.sr.n=50;return keepScroll(render);}
  if(a==='cmpVs'){const C=ui.cmp,k=(cmpG(C.b)||{}).manager_id===D.user.id?'b':'a';C[k]=v;return keepScroll(render);}
  if(a==='cmpGear'){ui.cmp.gear=!!v;return keepScroll(render);}
  if(a==='cmpSort'){ui.cmp.sort=v;return keepScroll(render);}
  if(a==='player'){ui.from=ui.view==='player'?ui.from:ui.view;ui.pid=v;ui.view='player';ui.err='';ui.msg='';render();window.scrollTo(0,0);loadPlayer(v);return;}
  if(a==='authMode'){ui.auth={...ui.auth,mode:v,msg:'',err:false};return render();}
  if(a==='signOut'){if(isGuest()&&!ui.soOk){ui.soAsk=true;return go('save');}return signOut();}
  if(a==='signOutAnyway'){ui.soOk=true;ui.soAsk=false;return signOut();}
  if(a==='fPick')return fPick(+v);
  if(a==='fMore'){ui.pseed=null;ui.err='';render();window.scrollTo(0,0);return;}
  if(a==='fTee')return fTee();
  if(a==='fSkip')return firstDone();
  if(a==='fTrain')return fTrain(v);
  if(a==='fArea'){ui.fArea=v;return keepScroll(render);}
  if(a==='fStep'){firstSet({step:v});if(v==='events'){ui.tour=null;return go('events');}ui.err='';ui.msg='';render();window.scrollTo(0,0);return;}
  if(a==='fFin'){firstSet({step:'done'});ui.err='';render();window.scrollTo(0,0);return;}
  if(a==='fQuit')return firstEnd();
  if(a==='tutOff'){tutSet(t=>{t.off=1;});return keepScroll(render);}
  if(a==='tutAll'){ui.tutOpen=!ui.tutOpen;return keepScroll(render);}
  if(a==='saveEmail')return saveEmail();
  if(a==='savePass')return savePass();
  if(a==='saveAgain'){ui.saveSent=null;return render();}
  if(a==='mgr'){ui.mid=v;ui.view='mgr';ui.mgr=(ui.league||[]).find(m=>m.id===v)||null;render();window.scrollTo(0,0);loadMgr(v);return;}
  if(a==='golfer'){ui.sel=v;ui.view='golfer';ui.msg='';ui.err='';ui.confirm=null;render();window.scrollTo(0,0);return;}
  if(a==='cpjump'){ui.cpick=true;render();const s=document.querySelector('.coachsec');if(s)s.scrollIntoView({behavior:'smooth',block:'start'});return;}
  if(a==='cpick'){ui.cpick=!ui.cpick;return render();}
  if(a==='cpf'){ui.cpf=v;const l=document.getElementById('cplist');if(l)l.scrollTop=0;return render();}
  if(a==='coachpick'){const gg=G(),c=v&&D.coaches.find(x=>x.id===v);return act('coach',{id:gg.id,coach:v||null},()=>{ui.cpick=false;ui.msg=v?`${c?c.name:'The coach'} will coach ${gg.name}${c&&c.cr.left>0?`: ${c.cr.left} lesson${c.cr.left>1?'s':''} left today`:''}.`:`${gg.name} will work alone.`;});}
  if(a==='sel'){ui.sel=v;ui.msg='';ui.err='';ui.confirm=null;if(ui.view==='range'){ui.rgOpen=false;render();window.scrollTo(0,0);return;}return render();}
  if(a==='confirm'){ui.confirm=v||null;return render();}
  if(a==='pcolor'){ui.pros.color=+v;return render();}
  if(a==='evTab'){ui.evTab=v;try{localStorage.setItem('rr_evtab',v);}catch(_){}return keepScroll(render);}
  if(a==='nt'){ui.nt=v;ui.err='';ui.msg='';return keepScroll(render);}
  if(a==='newsSet'){go('news');ui.nt='x';return render();}
  if(a==='nMore'){ui.nLim=(ui.nLim||15)+20;return keepScroll(render);}
  if(a==='evAll'||a==='evWeek'||a==='qAll'){ui[a]=!ui[a];return keepScroll(render);}
  if(a==='stour'){ui.tour=ui.tourL=v;ui.stand=null;ui.stFull=ui.stMine=false;return keepScroll(render);}
  if(a==='stTop'){ui.stFull=ui.stMine=false;ui.wr=v==='w';if(ui.wr)loadWR(true);ui.sseason=null;ui.stand=null;if(v==='c')ui.tour=WC;else if(ui.tour===WC)ui.tour=ui.tourL||null;return render();}
  if(a==='stOpen'){ui.stOpen=ui.stOpen===v?null:v;return keepScroll(render);}
  if(a==='stFull'){ui.stFull=!ui.stFull;return keepScroll(render);}
  if(a==='stMine'){ui.stMine=!ui.stMine;return keepScroll(render);}
  if(a==='stMy'){go('news');ui.nt='s';render();return window.scrollTo(0,0);}
  if(a==='star'){toggleStar(v);return;}
  if(a==='rnOpen'){ui.rn=v;ui.err=null;return keepScroll(render);}
  if(a==='rnX'){ui.rn=null;ui.err=null;return keepScroll(render);}
  if(a==='rnOk')return act('renameGolfer',{id:v,name:val('rnName')},()=>{ui.rn=null;});
  if(a==='stPickG'){ui.stG=v;ui.stU=null;return keepScroll(render);}
  if(a==='bgPick'){ui.bgG=v;return keepScroll(render);}
  if(a==='stPickU'){ui.stU=v;return keepScroll(render);}
  if(a==='storeBuy'){const k18=document.getElementById('st18');if(!k18||!k18.checked){ui.err='Please tick the box to confirm you are 18 or older, or have permission.';return keepScroll(render);}
    const q={p:v,ok18:true};if(v==='clubs'){q.id=ui.stG||'';q.u=ui.stU||'';}if(v==='bundle')q.id=ui.bgG||'';
    return act('checkout',q,r=>{if(r&&r.url)location.href=r.url;});}
  if(a==='tAccept'){const ag=document.getElementById('tAgree'),a13=document.getElementById('tAge');if(!ag||!ag.checked||!a13||!a13.checked){ui.err='Tick both boxes to continue.';return render();}
    return act('acceptTerms',{v:TERMS_V,agree:true,age13:true},()=>{if(ui.view==='terms')ui.view='stable';});}
  if(a==='rcS'){ui.rs=+v;loadRecaps(+v);return keepScroll(render);}
  if(a==='pushOn'){pushOn();return;}
  if(a==='pushOff'){pushOff();return;}
  if(a==='pushTest')return act('pushTest',{});
  if(a==='nudgeX'){try{localStorage.setItem('rr-alerts-nudge','x');}catch(_){}return keepScroll(render);}
  if(a==='annX'){try{localStorage.setItem('rr-ann',v);}catch(_){}return keepScroll(render);}
  if(a==='annPost'){const n=document.getElementById('annText');return act('adminAnnounce',{text:n?n.value:''});}
  if(a==='annClear')return act('adminAnnounce',{text:''});
  if(a==='resMore'){ui.resN=(ui.resN||10)+10;return keepScroll(render);}
  if(a==='bkg'){ui.bkg=v||null;ui.bkk=ui.bkc='all';ui.bkt='e';if(ui.view!=='books'){ui.view='books';loadBooks(true);}render();window.scrollTo(0,0);return;}
  if(a==='bkt'){ui.bkt=v;if(v==='l')ui.bkk='all';if(v==='l'||v==='g')ui.bkc='all';return keepScroll(render);}
  if(a==='bkcg'){ui.bkt='g';ui.bkc=v;render();return bkUp();}
  if(a==='bkcl'){ui.bkt='l';ui.bkk='all';ui.bkc=v;render();return bkUp();}
  if(a==='bkmore'){loadLed(true);return keepScroll(render);}
  if(a==='wrGo'){ui.wr=true;return go('standings');}
  if(a==='payAll'){ui.payAll=!ui.payAll;return render();}
  if(a==='board'){ui.aceInit=false;ui.mpb=null;ui.mpw=null;ui.ma=null;ui.mps=null;ui.mpwAuto=0;ui.mpIf=null;ui.view='board';ui.ev=v;ui.board=null;ui.watch=null;ui.full=false;ui.preview=null;render();window.scrollTo(0,0);const e=D.events.find(x=>x.id===v);if(e&&phase(e)==='open')loadPreview(e).then(render);loadBoard().then(render);return;}
  if(a==='mpWatch'){if(ui.mpw===v)return;ui.mpw=v;ui.ma=null;ui.mps=null;loadMp().then(()=>{render();const w=document.getElementById('mpWatchBox');if(w)w.scrollIntoView({block:'start'});});return;}
  if(a==='mStop'){ui.mpw=null;ui.ma=null;ui.mps=null;return keepScroll(render);}
  if(a==='mPause'&&ui.ma){ui.ma.paused=!ui.ma.paused;return mSide();}
  if(a==='mSpeed'&&ui.ma){ui.ma.speed=+v;document.querySelectorAll('[data-act=mSpeed]').forEach(x=>x.classList.toggle('on',x.dataset.v===v));return;}
  if(a==='mLive'&&ui.ma){const M=ui.ma;M.live=true;b.classList.add('on');const x=mpGet(ui.mpb,M.key),n=x?Math.min(x.h.length,(ui.mps||{s:[]}).s.length):0;if(n){M.shown=n-2;mpBegin(n-1);}return;}
  if(a==='mHole'&&ui.ma){ui.ma.live=false;const lb=document.querySelector('[data-act=mLive]');if(lb)lb.classList.remove('on');mpBegin(+v);return;}
  if(a==='mpIf'){const [eid,n]=v.split('|');ui.mpIf={eid,n:+n};return keepScroll(render);}
  if(a==='watch'){ui.watch=v;ui.anim=null;loadWatch().then(()=>{syncAnim();render();window.scrollTo(0,0);});return;}
  if(a==='poWatch')return watchPo();
  if(a==='lmsWatch')return watchLms();
  if(a==='wDone'){ui.watch=null;ui.anim=null;if(ui.raw)ui.board=holdBoard();render();window.scrollTo(0,0);return;}
  if(a==='wStop'){ui.watch=null;ui.anim=null;if(ui.raw)ui.board=holdBoard();return render();}
  if(a==='recapX'){try{localStorage.setItem('rrRecap',String(D.world.season));}catch(e){}render();return;}
  if(a==='w3d'){ui.w3d=!ui.w3d;try{localStorage.setItem('rr3d',ui.w3d?'1':'0');}catch(e){}if(ui.anim)ui.anim.cam=null;const b=document.getElementById('w3dBtn');if(b)b.textContent=ui.w3d?'Map':'3D';return;}
  if(a==='wPause'&&ui.anim){ui.anim.paused=!ui.anim.paused;return paintSide();}
  if(a==='wSpeed'&&ui.anim){ui.anim.speed=+v;document.querySelectorAll('[data-act=wSpeed]').forEach(x=>x.classList.toggle('on',x.dataset.v===v));return;}
  if(a==='wLive'&&ui.anim){ui.anim.live=true;ui.anim.paused=false;syncAnim(true);ui.board=holdBoard();b.classList.add('on');return paintSide();}
  if(a==='wRound'&&ui.anim){ui.anim.cardR=+v;return paintSide();}
  if(a==='wHole'&&ui.anim){const [r,h]=v.split('-').map(Number),x=(ui.feed||[]).find(q=>q.round===r&&q.hole===h);if(x){ui.anim.live=false;const lb=document.querySelector('[data-act=wLive]');if(lb)lb.classList.remove('on');beginHole(x);letBoardOn();}return;}
  if(a==='scout'){keepPros();return act('scout',v==='pay'?{pay:scoutCost()}:{fresh:v==='fresh'});}
  if(a==='giftYes'||a==='giftNo')return act('giftAnswer',{id:v,yes:a==='giftYes'});
  if(a==='giftCancel')return act('giftCancel',{id:v});
  if(a==='sign'){keepPros();const P=ui.pros;return act('sign',{name:P.name||'',country:P.country,color:P.color},r=>{ui.sel=r.id;ui.pros={name:'',country:'US',college:'',color:0};ui.view='golfer';});}
  const g=G();
  if(a==='train'){ui.msg='';return act('train',{id:g.id,what:v},()=>{if(ui.tlog)delete ui.tlog[g.id];return loadMax();});}
  if(a==='tlogAll'){ui.tlogAll=v;return keepScroll(render);}
  if(a==='ordersAll'){const f=val('atFocus');return act('ordersAll',{orders:f?{focus:f,rest_below:0,report:true}:null});}
  if(a==='orders'){const f=val('oFocus');return act('orders',{id:g.id,orders:f?{focus:f,rest_below:0,report:true}:null},()=>{ui.msg='Standing orders saved.';});}
  if(a==='gear')return act('gear',{id:g.id,u:v});
  if(a==='ofPick'){ui.ofPick=v?g.id+'|'+v:null;return keepScroll(render);}
  if(a==='ofAll'){ui.ofAll=g.id;return keepScroll(render);}
  if(a==='tpAsk'){ui.tpAsk=v||null;return keepScroll(render);}
  if(a==='tpIn'){ui.tpAsk=null;return act('portalIn',{id:g.id});}
  if(a==='tpOut')return act('portalOut',{id:g.id});
  if(a==='commit')return act('commit',{id:g.id,c:v,i:((g.offers&&g.offers.list)||[]).findIndex(x=>x.college===v)},()=>{ui.ofPick=null;ui.schR={};ui.col=null;});
  if(a==='enterAll')return act('enterAll',{event:v},async()=>{const e=D.events.find(x=>x.id===v);if(e&&ui.view==='board')await loadPreview(e);});
  if(a==='enter'||a==='withdraw')return act(a,{id:b.dataset.g,event:v},async()=>{const e=D.events.find(x=>x.id===v);if(e&&ui.view==='board')await loadPreview(e);});
  if(a==='list')return act('list',{id:g.id,ask:+val('askIn')});
  if(a==='unlist')return act('unlist',{id:g.id});
  if(a==='unlistid')return act('unlist',{id:v},()=>{ui.msg='Taken off the market.';});
  if(a==='quicksell'){ui.confirm=null;return act('quicksell',{id:g.id},()=>{ui.sel=null;ui.view='stable';});}
  if(a==='buy'){ui.buyAsk=v;return keepScroll(render);}
  if(a==='buyNo'){ui.buyAsk=null;return keepScroll(render);}
  if(a==='buyOk'){ui.buyAsk=null;return act('buy',{id:v});}
  if(a==='buyR'){ui.buyAsk='R'+v;return keepScroll(render);}
  if(a==='offer'){const n=document.getElementById('offAmt');return act('offer',{id:v,amount:n?+n.value:0},()=>{if(ui.pid)loadPlayer(ui.pid);});}
  if(a==='offerAccept'||a==='offerDecline'||a==='offerWithdraw')return act(a,{oid:v});
  if(a==='offerRaise'){const n=document.getElementById('rz-'+v);return act('offerRaise',{oid:v,amount:n?+n.value:0});}
  if(a==='offerCounter'){const n=document.getElementById('ctr-'+v);return act('offerCounter',{oid:v,amount:n?+n.value:0});}
  if(a==='giftList'){ui.gift={id:v,to:''};call('managers',{}).then(r=>{ui.mgrs=r.managers||[];render();}).catch(e=>{ui.err=e.message;render();});return;}
  if(a==='giftOk'){const to=ui.gift&&ui.gift.to;ui.gift=null;return act('gift',{id:v,to},()=>{ui.view='stable';});}
  if(a==='giftX'){ui.gift=null;return keepScroll(render);}
  if(a==='buyROk'){ui.buyAsk=null;return act('buy',{id:v,retire:true});}
  if(a==='retire'){ui.confirm=null;return act('retire',{id:g.id});}
  if(a==='fee')return act('fee',{id:g.id,price:+val('feeIn')});
  if(a==='rename')return act('rename',{name:val('stName')});
  if(a==='aset'){let raw=val('set_'+v),x;const d=DEFAULTS[v];x=Array.isArray(d)?raw.split(/[ ,]+/).filter(Boolean).map(Number):typeof d==='number'?Number(raw):typeof d==='boolean'?/^(true|yes|on|1)$/i.test(raw.trim()):raw;if(Array.isArray(x)?x.some(isNaN):typeof x==='number'&&isNaN(x)){ui.err='That needs a number.';return render();}return act('adminSet',{key:v,value:x},()=>{ui.msg='Saved.';});}
  if(a==='cxT'){const f=cxF();f.tours=f.tours.includes(v)?f.tours.filter(x=>x!==v):f.tours.concat(v);return keepScroll(render);}
  if(a==='cxG'){const f=cxF();f.ids=f.ids.includes(v)?f.ids.filter(x=>x!==v):f.ids.concat(v);return keepScroll(render);}
  if(a==='cxAll'){const f=cxF();f.ids=v==='1'?mine().filter(g=>f.tours.includes(g.tour)).map(g=>g.id):[];return keepScroll(render);}
  if(a==='cxMake'){const f=cxF();ui.cxMsg='';return act('adminCustom',{...f,ids:f.who==='pick'?f.ids.filter(id=>mine().some(g=>g.id===id&&f.tours.includes(g.tour))):[]},()=>{ui.cxMsg='Your event is set up. It\u2019s in the list below and on the Events page.';});}
  if(a==='cxDel'){ui.cxDel=v||null;return keepScroll(render);}
  if(a==='cxKill'){ui.cxDel=null;return act('adminCustomDel',{id:v},()=>{ui.cxMsg='Event cancelled.';});}
  if(a==='alog')return act('adminLog',{},r=>{ui.log=r.log;});
});
document.addEventListener('change',ev=>{const n=ev.target,c=n.dataset&&n.dataset.change;if(c==='ofs'){ui.ofs=n.value;n.blur();return keepScroll(render);}if(c==='stS'){ui.sseason=+n.value;ui.stand=null;ui.stFull=ui.stMine=false;n.blur();return keepScroll(render);}
  if(['bkP','bkG','bkC','bkS','bkW','bkK'].includes(c)){const f=n.value;n.blur();if(c==='bkG'){ui.bkg=f||null;if(ui.bkt==='g'&&f)ui.bkt='e';}else ui[{bkP:'bkp',bkC:'bkc',bkS:'bks',bkW:'bkw',bkK:'bkk'}[c]]=f;return keepScroll(render);}
  if(c==='cx'){const f=cxF(),k=n.dataset.k;f[k]=n.type==='checkbox'?(n.checked?1:0):n.value;if(k==='name')return;n.blur();return keepScroll(render);}
  if(c==='flC'){ui.flC=n.value||null;ui.apAsk=null;n.blur();return keepScroll(render);}
  if(['evT','resF','nf'].includes(c)){ui[c]=n.value;ui.nLim=15;n.blur();return keepScroll(render);}
  if(n.id==='gname'||n.id==='gcountry'||n.id==='gcollege')keepPros();
  if(!c)return;const g=G();
  if(c==='st18'){ui.st18=n.checked;return;}
  if(c==='svTerms'){ui.svTerms=n.checked;return;}
  if(c==='gpick'){ui.sel=n.value;ui.msg='';ui.err='';ui.confirm=null;return render();}
  if(c==='pushPref'){pushPref(n.dataset.v,n.checked);return;}
  if(c==='giftTo'){ui.gift={id:n.dataset.v,to:n.value};return keepScroll(render);}
  if(c==='cps'){ui.cps=n.value;n.blur();const l=document.getElementById('cplist');render();const l2=document.getElementById('cplist');if(l2)l2.scrollTop=0;return;}
  if(c==='rule')act('rule',{id:g.id,rule:n.value});
});
function keepPros(){const P=ui.pros;if(document.getElementById('gname')){P.name=val('gname').trim();P.country=val('gcountry');P.college=val('gcollege');}}

/* ---------- accounts ---------- */
function friendly(m){m=String(m||'');
  if(/invalid login|invalid credentials/i.test(m))return'That email and password don’t match an account.';
  if(/not confirmed/i.test(m))return'Confirm your email first: click the link in the email we sent, then sign in.';
  if(/already registered|already been registered/i.test(m))return'That email already has an account. Sign in instead.';
  if(/rate limit|too many/i.test(m))return'Too many attempts just now. Wait a few minutes and try again.';
  if(/password/i.test(m)&&/(characters|short|weak)/i.test(m))return'Choose a longer password: at least 8 characters.';
  if(/fetch|network/i.test(m))return"Couldn't reach the server. Check your connection and try again.";
  return m||'Something went wrong. Try again.';}
async function submitAuth(){const a=ui.auth;if(a.busy)return;
  const email=(val('aEmail')||a.email||'').trim(),pass=val('aPass');a.email=email;a.busy=true;a.msg='';a.err=false;render();
  const back=location.origin+location.pathname;let r={};
  try{
    if(a.mode==='in')r=await SB.auth.signInWithPassword({email,password:pass});
    else if(a.mode==='up'){const tu=document.getElementById('tUp');if(!tu||!tu.checked)r={error:{message:'terms'}};else if(pass.length<8)r={error:{message:'password too short'}};else{r=await SB.auth.signUp({email,password:pass,options:{emailRedirectTo:back,data:{terms_v:TERMS_V,terms_at:new Date().toISOString()}}});if(!r.error&&!(r.data&&r.data.session)){a.mode='in';a.msg='Almost done. Click the confirmation link we just emailed you, then sign in here.';}}}
    else if(a.mode==='forgot'){r=await SB.auth.resetPasswordForEmail(email,{redirectTo:back});if(!r.error)a.msg='If that email has an account, a reset link is on its way.';}
    else if(a.mode==='newpass'){if(pass.length<8)r={error:{message:'password too short'}};else{r=await SB.auth.updateUser({password:pass});if(!r.error){a.mode='in';a.busy=false;await start();return;}}}
  }catch(e){r={error:e};}
  a.busy=false;if(r.error){a.err=true;a.msg=r.error.message==='terms'?'Tick the box to agree to the Terms of Use.':friendly(r.error.message);}render();}
/* ---------- getting started: a checklist for new managers that ticks itself off, plus a tip on each page ---------- */
const TUTK=()=>'rr_tut_'+(D.user?D.user.id:'');
function tutGet(){try{return JSON.parse(localStorage.getItem(TUTK())||'{}');}catch(e){return {};}}
function tutSet(f){const t=tutGet();f(t);try{localStorage.setItem(TUTK(),JSON.stringify(t));}catch(e){}}
function tutSteps(){const t=tutGet(),gs=(D.golfers||[]).filter(g=>!g.retired),g0=gs[0],per=S().sessions_per_day||3,v=t.seen||{};
  const st=[
   {k:'sign',t:'Sign your first golfer',d:'Scout a 15-year-old junior and sign him. He\u2019s yours to develop.',done:gs.length>0,go:['go','scout'],b:'Scout juniors'},
   {k:'train',t:'Give him a range session',d:`Open his page and pick something to work on. Each golfer gets ${per} session${per===1?'':'s'} a day.`,done:!!t.train||gs.some(g=>(g.sessions??per)<per),go:g0?['golfer',g0.id]:['go','scout'],b:'Open his page'},
   {k:'enter',t:'Enter him in an event',d:'Events run on weeknight evenings. Quick-Fire events run all day and only cost $100.',done:(D.entries||[]).length>0,go:['go','events'],b:'See events'},
   ...(t.auto?[{k:'name',t:'Name your roster',d:`You\u2019re playing as ${esc(D.me.name)}. Make it yours: the name shows on every leaderboard.`,done:D.me.name!==t.auto,go:['newsSet',''],b:'Choose a name'}]:[]),
   {k:'market',t:'Look around the Market',d:'Golfers and coaches for sale from other rosters. Tap a name to see his ratings.',done:!!v.market,go:['go','market'],b:'Open the Market'},
   {k:'books',t:'Check your Books',d:'Every dollar in and out: prize money, entry fees, lessons.',done:!!v.books,go:['go','books'],b:'Open the Books'}];
  if(isGuest()||needsPass())st.push({k:'save',t:'Save your progress',d:'Add an email so you never lose your roster, and unlock trading and the Store.',done:false,go:['go','save'],b:'Save my progress'});
  return st;}
function tutOn(){if(!D.me||!D.user||ui.view==='terms'||ui.view==='join'||firstOn())return false;const t=tutGet();if(t.off)return false;
  const age=Date.now()-new Date(D.me.created_at||0).getTime();return age<21*864e5;}
const TIPS={scout:'Scouting shows you a junior. Like him? Sign him. Not sure? Scout again: the first 3 extra looks are free, then they cost money.',
 golfer:'This is your golfer\u2019s page: his ratings, clubs and training. Pick an area under Today on the range to give him a session. A coach makes each session count for more.',
 events:'Pick an event that fits his tour and tap Enter. Fees come out of your bank; prize money goes back in. You can watch live while he plays.',
 market:'Everything here is for sale. Tap a golfer\u2019s name for his full ratings, or tap Make offer to haggle.',
 books:'Your profit and loss. By event shows which kinds of event make you money; By golfer ranks your golfers, overall or on one kind of event.',
 stable:'This is your roster. Tap a golfer\u2019s name to train him, or follow the Getting started steps above.'};
function tutHTML(){if(!tutOn())return '';const st=tutSteps(),n=st.filter(x=>x.done).length,nx=st.find(x=>!x.done),open=ui.tutOpen;
  const tip=TIPS[ui.view]&&nx?`<p class="tuttip"><b>Tip:</b> ${TIPS[ui.view]}</p>`:'';
  if(!nx)return `<section class="tut done"><div class="tuthead"><b>\u2713 You\u2019re all set!</b><button class="linkbtn" data-act="tutOff">Close</button></div><p class="muted small">That\u2019s the basics. The <button class="linkbtn" data-act="go" data-v="guide">How it works</button> page explains everything else.</p></section>`;
  const row=x=>`<li class="${x.done?'ok':x===nx?'now':''}"><span class="tutck">${x.done?'\u2713':''}</span><span><b>${x.t}</b>${x===nx||open?`<br><span class="muted small">${x.d}</span>`:''}</span></li>`;
  return `<section class="tut"><div class="tuthead"><b>Getting started</b><span class="muted small">${n} of ${st.length} done</span><button class="linkbtn" data-act="tutOff">Hide</button></div>
<div class="tutbar"><i style="width:${Math.round(n/st.length*100)}%"></i></div>
<ol class="tutlist">${(open?st:[nx]).map(row).join('')}</ol>
<div class="row"><button class="btn sm primary" data-act="${nx.go[0]}" data-v="${esc(nx.go[1])}">${nx.b}</button><button class="linkbtn" data-act="tutAll">${open?'Show less':'Show all steps'}</button></div>${tip}</section>`;}

/* ---------- guest accounts: play first, save with an email later ---------- */
const isGuest=()=>!!(D.user&&D.user.is_anonymous);
const needsPass=()=>!!(D.user&&!D.user.is_anonymous&&D.user.user_metadata&&D.user.user_metadata.guest&&!D.user.user_metadata.pw_set);
async function saveEmail(){const email=val('svEmail').trim();const tk=document.getElementById('svTerms');if(!tk||!tk.checked){ui.err='Tick the box to agree to the Terms of Use.';return render();}try{localStorage.setItem('rr_terms_ok',TERMS_V);}catch(e){}if(!/^\S+@\S+\.\S+$/.test(email)){ui.err='Enter a valid email address.';return render();}
  ui.busy=true;ui.err='';render();
  try{const r=await SB.auth.updateUser({email},{emailRedirectTo:location.origin+location.pathname});if(r.error)throw r.error;ui.saveSent=email;}
  catch(e){ui.err=/already|registered|exists/i.test(e.message||'')?'That email already has a Range Rat account. Use a different email, or sign out of this guest game and sign in to that account.':(e.message||'Couldn\u2019t send the email. Try again in a minute.');}
  ui.busy=false;render();}
async function savePass(){const p=val('svPass');if(p.length<8){ui.err='Use at least 8 characters.';return render();}
  ui.busy=true;ui.err='';render();
  try{let tv=null;try{tv=localStorage.getItem('rr_terms_ok');}catch(e){}const r=await SB.auth.updateUser({password:p,data:{pw_set:true,...(tv===TERMS_V?{terms_v:TERMS_V,terms_at:new Date().toISOString()}:{})}});if(r.error)throw r.error;D.user=r.data.user;ui.msg='Your account is saved. Sign in with that email and password on any device.';}
  catch(e){ui.err=e.message||'Couldn\u2019t save that password. Try again.';}
  ui.busy=false;render();}
function guestBar(){if(ui.view==='save')return '';if(isGuest())return `<div class="guestbar"><span>You\u2019re playing as a <b>guest</b>. Your progress lives on this device only.</span><button class="btn sm primary" data-act="go" data-v="save">Save my progress</button></div>`;
  if(needsPass())return `<div class="guestbar"><span>Email confirmed. One step left: choose a password.</span><button class="btn sm primary" data-act="go" data-v="save">Finish saving</button></div>`;return '';}
function saveHTML(){const g=isGuest(),pend=g&&(ui.saveSent||D.user.new_email);
  const head=`<section class="intro"><p class="eyebrow">Your account</p><h1>Save your progress</h1><p class="lede">Add an email and password to keep your roster for good, play on any device, and unlock trading with other managers, gifts and the Store.</p></section>`;
  const warn=ui.soAsk&&g?`<section class="sec"><p class="under"><b>Careful:</b> signing out of a guest game deletes it. There\u2019s no way back in without an email. Save it first, or sign out anyway.</p><div class="row"><button class="btn" data-act="signOutAnyway">Sign out and lose it</button></div></section>`:'';
  let body;
  if(g&&!pend)body=`<label class="field" for="svEmail"><span>Email</span><input id="svEmail" type="email" autocomplete="email"></label><label class="chk"><input type="checkbox" id="svTerms"${ui.svTerms?' checked':''} data-change="svTerms"> I\u2019m 13 or older and agree to the <button class="linkbtn" type="button" data-act="go" data-v="terms">Terms of Use</button>.</label>${flash()}<div class="row"><button class="btn primary" data-act="saveEmail"${ui.busy?' disabled':''}>Send confirmation link</button></div><p class="muted small">We\u2019ll email you a link. Tap it on this device and you\u2019ll come back here to choose a password.</p>`;
  else if(g)body=`<p class="hand">Check your email: we sent a link to <b>${esc(ui.saveSent||D.user.new_email)}</b>. Tap it on this device to confirm, then choose a password here.</p>${flash()}<div class="row"><button class="btn sm" data-act="saveAgain">Use a different email</button></div><p class="muted small">No email? Check spam, or wait a few minutes and try again.</p>`;
  else if(needsPass())body=`<label class="field" for="svPass"><span>Choose a password</span><input id="svPass" type="password" autocomplete="new-password" minlength="8"></label>${flash()}<div class="row"><button class="btn primary" data-act="savePass"${ui.busy?' disabled':''}>Save my account</button></div>`;
  else body=`<p class="hand">${esc(ui.msg||'Your account is saved. You can sign in with your email on any device.')}</p>`;
  return head+warn+`<section class="sec stack">${body}</section>`;}
async function signOut(){try{await SB.auth.signOut();}catch(e){}D.user=null;D.me=null;ui.auth={mode:'in',email:'',msg:'Signed out.',err:false,busy:false};go('auth');}
/* ---------- the first five minutes: pick a junior, play three holes, learn the range, then the real world ----------
   A new visitor sees the four juniors before anything else: no form, no account. Tapping one opens a guest roster and signs him.
   The Welcome Classic is played here in the browser with the game's own engine; it is an exhibition, so it pays nothing and
   touches no records. The range sessions after it are real. Progress is kept per manager in localStorage. */
const FT=()=>'rr_first_'+(D.user?D.user.id:'');
function firstGet(){if(ui.fst&&ui.fst.u===FT())return ui.fst;let f={};try{f=JSON.parse(localStorage.getItem(FT())||'{}');}catch(e){}f.u=FT();return ui.fst=f;}
function firstSet(o){const f=Object.assign(firstGet(),o);try{localStorage.setItem(FT(),JSON.stringify(f));}catch(e){}return f;}
const firstOn=()=>!!(D.user&&D.me&&firstGet().step&&firstGet().step!=='done');
const firstG=()=>D.golfers.find(g=>g.id===firstGet().id)||mine()[0];
const fName=g=>esc(String(g.name).split(' ')[0]);
// three gentle holes, one of each par, kept off the course list so nothing else shows or uses them
COURSES.first=(()=>{const c={tree:46,fw:21,gr:13},rng=mulberry32(2024),holes=[{par:3,len:146,gs:2,dog:.2},{par:4,len:372,dog:.4,fs:1,gs:1},{par:5,len:498,dog:-.4,water:'left',fs:1,gs:1}].map(h=>buildHole(rng,h,c));
  return {name:'Harbor Links',blurb:'Three holes: a par 3, a par 4 and a par 5.',rewards:'A bit of everything',holes,par:12,yards:sum(holes.map(h=>h.len))};})();
const STYLE={'Bomber':['Hits it miles','Eats up par 5s.'],'Iron player':['Flags everything','Lots of birdie putts.'],'Short-game artist':['Magic hands','Holes his putts.'],'All-rounder':['No weak spots','Grows in any direction.']};
const pickSeed=()=>ui.pseed||(ui.pseed=1+Math.floor(Math.random()*4294967290));
// fetch the 3D code and the golfer early, so the first swing isn't waiting on a download
function firstWarm(n=0){if(!ui.w3d)return;loadThree();if(window.THREE){try{if(g3Init()&&!G3.fail)g3LoadModel();}catch(e){}if(G3&&(G3.M||G3.fail))return;}if(n<60)setTimeout(()=>firstWarm(n+1),500);}
function pickHTML(){if(!ui.warm){ui.warm=1;setTimeout(firstWarm,300);}
  const L=starters(pickSeed()),b=ui.busy,bar=(l,v)=>`<span class="rl">${l}</span><span class="track"><i style="width:${v}%;background:${barC(v)}"></i></span><b>${Math.round(v)}</b>`;
  return `<section class="intro fintro"><h1>Pick your first golfer</h1><p class="lede">He\u2019s 15. You manage him. He tees off right away.</p></section>
${ui.err?`<p class="under" role="alert">${esc(ui.err)}</p>`:''}
<section class="fpick">${L.map((p,i)=>{const [t,d]=STYLE[p.arch];return `<button class="rcard fcard" data-act="fPick" data-v="${i}" ${b?'disabled':''}><div class="rtop">${avatarO(p)}<div class="rwho"><b>${esc(p.name)}</b><span>${flagHTML(p.country)}${esc(COUNTRIES[p.country]||p.country)}</span></div></div><b class="fstyle">${p.arch}</b><p class="small muted">${t}. ${d}</p><div class="rbars">${bar('Short',um(p.sk,'s'))}${bar('Irons',um(p.sk,'m'))}${bar('Long',um(p.sk,'l'))}</div><span class="btn sm primary fgo">${b&&ui.pi===i?'Signing\u2026':'Pick him'}</span></button>`;}).join('')}</section>
<div class="row fmore"><button class="btn sm" data-act="fMore" ${b?'disabled':''}>Show me four others</button>${D.user?'':'<button class="linkbtn" data-act="go" data-v="auth">Already playing? Sign in</button>'}</div>
<p class="muted small fmore">Free to play, no sign-up needed. By playing you agree to the <button class="linkbtn" data-act="go" data-v="terms">Terms of Use</button>.</p>`;}
async function fPick(i){if(ui.busy)return;ui.busy=true;ui.picking=true;ui.pi=i;ui.err='';render();
  try{if(!D.user){const r=await SB.auth.signInAnonymously({options:{data:{guest:true}}});if(r.error)throw new Error(/disabled|not enabled/i.test(r.error.message||'')?'Guest play is switched off right now. Create an account to play.':r.error.message);D.user=r.data.user;}
    const r=await call('starter',{seed:pickSeed(),i});firstSet({step:'enter',id:r.id,ren:!!r.renamed});await load();if(D.me)tutSet(t=>{t.auto=D.me.name;});ui.view='first';window.scrollTo(0,0);}
  catch(e){ui.err=e.message||'That didn\u2019t go through. Try again.';if(D.user&&!D.me)ui.view='join';}
  ui.busy=false;ui.picking=false;render();}
/* the event: twelve juniors, three holes, worked out in one go and then shown hole by hole */
const FSTEPS=[['enter','Play'],['range','Train'],['events','Compete']];
function fHead(k){const at=FSTEPS.findIndex(x=>x[0]===k);return `<ol class="fsteps" aria-label="Getting started">${FSTEPS.map(([,l],i)=>`<li class="${i<at?'ok':i===at?'now':''}"${i===at?' aria-current="step"':''}><i>${i<at?'\u2713':i+1}</i>${l}</li>`).join('')}</ol>`;}
function firstTee(){const g=firstG(),rng=Math.random,used={[g.name]:1},field=[{g:{sk:g.sk,eq:{...NOEQ,x:0,...(g.eq||{})},peak:1,agg:0,fatigue:0,conf:0,carry:0},mine:true}];
  const info=[{id:g.id,name:g.name,country:g.country,color:g.color,cos:g.cos,yr:g.yr,mine:true,managed:true}];
  while(field.length<12){const c=rng()<.4?'US':CN[Math.floor(rng()*CN.length)],N=NAMES[c],name=N[0][Math.floor(rng()*N[0].length)]+' '+N[1][Math.floor(rng()*N[1].length)];if(used[name])continue;used[name]=1;
    field.push({g:{sk:makeSkills(rng,47),eq:{...NOEQ,x:0},peak:1,agg:clamp(gauss()*.6,-1,1),fatigue:0,conf:0,carry:0}});info.push({id:'f'+field.length,name,country:c,color:field.length%6,yr:1+Math.floor(rng()*2)});}
  const ev=makeEvent('first',field);ev.last=9;ev.noCut=true;const feed=[];
  for(ev.hole=0;ev.hole<3;ev.hole++){const out=simHole(ev),p=ev.players[0],r=out.get(p);feed.push({round:0,hole:ev.hole,run:p.st.run,mood:p.st.mood,shots:r.shots});}
  ev.players.forEach((p,i)=>{info[i].scores=[p.st.scores.slice(0,3)];info[i].sk=p.g.sk;});
  ui.ev=null;ui.board={event:{id:'first',first:true,ci:'first',tour:'jr',name:'Welcome Classic',type:'Exhibition',rounds:1,round_min:5,status:'locked',starts_at:new Date().toISOString()},players:info,wind:[ev.wind]};
  ui.feed=feed;ui.watch=g.id;ui.fplay=true;
  const A=ui.anim={gid:g.id,speed:1,paused:false,live:true,cur:null,phase:'idle',feed:[],trail:[],cam:null,cardR:null};beginHole(feed[0],true);A.w=0;}
// standings after n holes, best first, ties sharing a place
function fRows(n){const par=COURSES.first.holes.map(h=>h.par),R=ui.board.players.map(p=>({id:p.id,name:p.name,country:p.country,mine:!!p.mine,tp:p.scores[0].slice(0,n).reduce((a,s,i)=>a+s-par[i],0)})).sort((a,b)=>a.tp-b.tp||(b.mine-a.mine));
  R.forEach(r=>{r.pos=1+R.filter(x=>x.tp<r.tp).length;r.tie=R.filter(x=>x.tp===r.tp).length>1;});return R;}
const fPos=r=>(r.tie?'T':'')+r.pos;
function fBoardHTML(n,all){if(!n)return '<p class="muted small">Twelve juniors, three holes. The leaderboard appears after the first hole.</p>';const R=fRows(n),L=all?R:R.filter((r,i)=>i<5||r.mine);
  return `<table class="tbl fboard"><thead><tr><th class="num">#</th><th>${n<3?`After ${n} hole${n>1?'s':''}`:'Final'}</th><th class="num">To par</th></tr></thead><tbody>${L.map(r=>`<tr class="${r.mine?'me':''}"><td class="num">${fPos(r)}</td><td>${flagHTML(r.country)}${esc(r.name)}</td><td class="num"><b>${fmtPar(r.tp)}</b></td></tr>`).join('')}</tbody></table>`;}
function fPaint(){const A=ui.anim,el=document.getElementById('fBoard');if(el&&A)el.innerHTML=fBoardHTML(Math.min(3,(A.shown??-1)+1));}
// what cost him most, from the shots he actually hit: the lesson starts there
function fNeed(feed,g){const c={s:0,m:0,l:0},par=COURSES.first.holes;feed.forEach((x,i)=>{const h=par[x.hole];let pt=0,ch=0;x.shots.forEach((s,j)=>{if(s.k==='putt')pt++;if(s.k==='chip')ch++;if(s.k==='full'){const l=lieAt(h,s.to),tee=j===0&&h.par>3,bad={water:2,trees:1.3,sand:.8,rough:.6}[l]||0;c[tee?'l':'m']+=bad;}});if(pt>2)c.s+=1.5*(pt-2);if(ch>1)c.s+=1.2*(ch-1);});
  const u=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return c[u]>=1.2&&ui.board.players[0].scores[0].reduce((a,x)=>a+x,0)>12?{u,why:{s:'dropped shots around the green',m:'missed too many greens with his irons',l:'got in trouble off the tee'}[u]}:{u:'sml'.split('').sort((a,b)=>um(g.sk,a)-um(g.sk,b))[0],why:''};}
function firstDone(){if(!ui.fplay)return;ui.fplay=false;const R=fRows(3),me=R.find(r=>r.mine),need=fNeed(ui.feed,firstG());
  firstSet({step:'result',res:{pos:me.pos,tie:me.tie,tp:me.tp,sc:ui.board.players[0].scores[0],need,rows:R.map(r=>[fPos(r),r.name,r.country,r.tp,r.mine?1:0])}});ui.anim=null;ui.watch=null;ui.board=null;ui.feed=null;render();window.scrollTo(0,0);}
function firstEnd(){ui.watch=null;ui.anim=null;ui.board=null;ui.feed=null;ui.fplay=false;firstSet({step:'done'});go('stable');}
const F1={
 enter(g){return `<section class="intro fintro"><h1>Meet ${esc(g.name)}</h1><p class="lede">He\u2019s 15, he\u2019s yours, and his first event is waiting.${firstGet().ren?' (There was already a golfer with his last name, so he goes by a new one.)':''}</p></section>
<section class="sec fev"><div class="rtop">${avatarO(g)}<div class="rwho"><b>Welcome Classic</b><span>Junior exhibition at Harbor Links</span></div></div><div class="lstats"><div><b>3</b><span>Holes: par 3, 4, 5</span></div><div><b>12</b><span>Juniors</span></div><div><b>Free</b><span>To enter</span></div></div>
<p>Your job is to pick his events and train him. He hits the shots.</p><button class="btn primary fbig" data-act="fTee" ${ui.fwait?'disabled':''}>${ui.fwait?'Walking to the first tee\u2026':`Enter ${fName(g)} and tee off`}</button></section>`;},
 play(g){const A=ui.anim||{};return `<section class="round fround" id="watchBox"><div>
  <div class="holebar"><span><b id="hTitle"></b></span><span id="hMeta"></span><span class="wind"><i id="windArrow">\u2191</i><span id="windTxt"></span></span></div>
  <div class="cvw"><canvas id="cv" aria-label="${esc(g.name)} playing the hole"></canvas><div class="shud" id="shud" hidden></div></div>
  <div class="ctrl">${[1,2,4].map(s=>`<button class="btn sm${(A.speed||1)===s?' on':''}" data-act="wSpeed" data-v="${s}">${s}\u00d7</button>`).join('')}<span class="sp"></span><button class="btn sm" data-act="fSkip">Skip to the finish</button></div>
 </div><div><div class="feed" id="feed" aria-live="polite"></div><div id="fBoard"></div><div id="wcard" class="fcardt"></div></div></section>`;},
 result(g){const r=firstGet().res,par=COURSES.first.holes.map(h=>h.par),p=ordS(r.pos),n=fName(g);
  const head=r.pos===1?(r.tie?`${n} shares the win!`:`${n} wins it!`):r.pos<=3?`${n} is on the podium`:r.pos<=6?`A solid debut for ${n}`:`${n} has work to do`;
  return `<section class="intro fintro"><h1>${head}</h1><p class="lede">${r.tie?'Tied for ':''}${p} of 12 at ${fmtPar(r.tp)}. ${par.map((q,i)=>`${{'-3':'Albatross','-2':'Eagle','-1':'Birdie','0':'Par','1':'Bogey','2':'Double bogey'}[r.sc[i]-q]||'A '+r.sc[i]} on the par ${q}`).join(', ')}.</p></section>
<section class="sec fev"><p><b>${r.need.why?`He ${r.need.why}.`:r.pos===1?'Winning gets harder from here.':'His scores will come down as his skills go up.'}</b> The range is where you fix that.</p><button class="btn primary fbig" data-act="fStep" data-v="range">Take him to the range</button></section>
<section class="sec"><h2>Final leaderboard</h2><table class="tbl fboard"><tbody>${r.rows.map(x=>`<tr class="${x[4]?'me':''}"><td class="num">${x[0]}</td><td>${flagHTML(x[2])}${esc(x[1])}</td><td class="num"><b>${fmtPar(x[3])}</b></td></tr>`).join('')}</tbody></table></section>`;},
 range(g){const f=firstGet(),need=(f.res&&f.res.need&&f.res.need.u)||'s',A=f.gen,B=f.dril,left=g.sessions>0;
  const gains=(o,big)=>`<ul class="fgain">${Object.entries(o.d).sort((a,b)=>b[1]-a[1]).map(([k,d])=>`<li><span>${SUBN[k]}</span><b class="${big?'big':''}">+${d.toFixed(1)}</b></li>`).join('')}</ul>`;
  // every choice is a card with its own Train button and none looks already chosen: the suggestion is only a label
  const opt=(k,name,sub,tip)=>`<button class="fopt" data-act="fTrain" data-v="${k}" ${ui.busy?'disabled':''}>${tip?`<i>${tip}</i>`:''}<b>${name}</b><span>${sub}</span><em class="btn sm primary">${ui.busy&&ui.fTr===k?'Training\u2026':'Train this'}</em></button>`,
    todo=t=>`<p class="ftodo"><b>Your turn:</b> ${t}</p>`;
  let body;
  if(!A&&left)body=`<h2>Session 1 of 2: a whole area</h2><p>This lifts every skill in the area a little.</p>${todo(`tap <b>Train this</b> on the area you want him to work on.`)}<div class="fopts">${'smlx'.split('').map(u=>opt(u,UMB[u],`${SUB[u].length} skills \u00b7 now ${Math.round(um(g.sk,u))}`,u===need?'Suggested':'')).join('')}</div>`;
  else if(!B&&left){const ua=ui.fArea||(A&&A.w)||need;body=`${A?`<div class="fres"><b>\u2713 Done. ${UMB[A.w]}: every skill moved a little</b>${gains(A)}</div>`:''}<h2>Session 2 of 2: a focused drill</h2><p>This puts the whole session into one skill, for a much bigger gain.</p>${todo('tap <b>Train this</b> on one skill below.')}<p class="small muted">Showing ${UMB[ua].toLowerCase()} skills. Want a different area?</p><div class="row ftabs">${'smlx'.split('').map(u=>`<button class="btn sm${u===ua?' on':''}" data-act="fArea" data-v="${u}">${UMB[u]}</button>`).join('')}</div><div class="fopts">${SUB[ua].slice().sort((a,b)=>g.sk[a]-g.sk[b]).map((k,i)=>opt(k,SUBN[k],`${SUBD[k]} \u00b7 now ${Math.round(g.sk[k])}`,i===0?'Suggested':'')).join('')}</div>`;}
  else{const mA=A?Math.max(...Object.values(A.d)):0,mB=B?Math.max(...Object.values(B.d)):0;
    body=`<h2>That\u2019s how he gets better</h2><div class="fcmp">${A?`<div><span>Whole area</span><b>${UMB[A.w]}</b>${gains(A)}</div>`:''}${B?`<div><span>Focused drill</span><b>${UMB[areaOf(B.w)]}</b>${gains(B,1)}</div>`:''}</div>${A&&B&&mB>mA?`<p>The drill moved one skill about <b>${Math.max(2,Math.round(mB/Math.max(.05,mA)))} times</b> as far. The whole-area session touched ${Object.keys(A.d).length} skills at once. Mix them however you like.</p>`:''}
<ul class="fnotes"><li>He gets <b>${S().sessions_per_day} session${S().sessions_per_day>1?'s':''} a day</b>, free. New ones arrive at midnight New York time.${left?` He still has <b>${g.sessions} left today</b>, waiting on the Range page.`:''}</li><li>A <b>coach</b> makes each session count for more. Book one on the Range page when you can afford the lesson fees.</li></ul><button class="btn primary fbig" data-act="fStep" data-v="events">Now the real thing</button>`;}
  return `<section class="intro fintro"><h1>The range</h1><p class="lede">${A||B?`${fName(g)}\u2019s first day of practice.`:`${fName(g)} gets ${g.sessions} sessions today. Let\u2019s use two of them, one of each kind.`}</p></section>${ui.err?`<p class="under" role="alert">${esc(ui.err)}</p>`:''}<section class="sec fev">${body}</section>`;}
};
function firstHTML(){const f=firstGet(),g=firstG();if(!g){firstSet({step:'done'});return V.scout();}
  if(f.step==='events'){firstSet({step:'done'});return V.stable();}
  const k=ui.fplay?'play':F1[f.step]?f.step:'enter';return `${fHead(k==='play'||k==='result'?'enter':k)}${F1[k](g)}<p class="fskip"><button class="linkbtn" data-act="fQuit">Skip the introduction</button></p>`;}
async function fTee(){if(ui.fwait||ui.fplay)return;ui.fwait=true;render();firstWarm();
  for(let i=0;i<24&&ui.w3d&&!(G3&&(G3.M||G3.fail));i++)await new Promise(r=>setTimeout(r,250));
  ui.fwait=false;if(ui.view!=='first')return;firstTee();render();window.scrollTo(0,0);}
async function fTrain(what){if(ui.busy)return;ui.fTr=what;const g=firstG(),b={...g.sk},gen=!!SUB[what];await act('train',{id:g.id,what});if(ui.err)return;const a=firstG().sk,d={};for(const k of KEYS){const x=Math.round((a[k]-b[k])*100)/100;if(x>=.05)d[k]=x;}
  if(!Object.keys(d).length)d[gen?SUB[what][0]:what]=0;firstSet(gen?{gen:{w:what,d}}:{dril:{w:what,d}});ui.msg='';ui.fArea=null;render();window.scrollTo(0,0);}
/* the last step sits on top of the real Events page: what's on today, with him one tap from being in it */
function firstEventsHTML(){const g=firstG();if(!g)return '';const n=fName(g),op=e=>phase(e)==='open'&&canPlay(e,g),mineE=D.events.filter(e=>isQF(e)&&canPlay(e,g)&&inField(e,g)&&e.status!=='final'),q=mineE[0]||D.events.find(e=>isQF(e)&&op(e)),d=D.events.find(e=>isD(e)&&op(e)&&inField(e,g))||D.events.find(e=>isD(e)&&op(e)),t=D.events.find(e=>e.tour===g.tour&&phase(e)==='open'&&!e.test);
  const btn=(e,l)=>inField(e,g)?`<span class="tag hot">He\u2019s in</span><button class="btn sm" data-act="board" data-v="${e.id}">${phase(e)==='open'?'See the field':'Watch'}</button>`:`<button class="btn sm${isQF(e)?' primary':''}" data-act="enter" data-v="${e.id}" data-g="${g.id}" ${ui.busy?'disabled':''}>${l}</button>`;
  return `<section class="tut fworld">${fHead('events')}<h2>This is the real world</h2><p>Everyone plays in these events at the same time: other managers, their golfers and yours. Results, money and records count from here.</p>
<div class="fway"><b>Quick-Fire</b><span>A short event every ${S().qf_every_min} minutes, all day. The best way to earn early on.${q?` Next one ${phase(q)==='open'?`closes in ${until(new Date(deadline(q)).toISOString())}`:'is under way'}. Entry ${fmt$(q.fee)}.`:' The next one opens shortly.'}</span><div class="row">${q?btn(q,`Enter ${n}`):''}</div></div>
<div class="fway"><b>Daily special: ${fmtToday()}</b><span>${DXDESC[fmtToday()]||'A different format every day.'}${d?` Entry ${fmt$(d.fee)}, so save it until you have some cash.`:''}</span><div class="row">${d?btn(d,`Enter for ${fmt$(d.fee)}`):''}</div></div>
<div class="fway"><b>Junior Tour, weeknights</b><span>${t?`${inField(t,g)?`${n} is already entered in the ${esc(t.name)}`:esc(t.name)}, ${when(t.starts_at)}. Juniors play free.`:`${n} is entered automatically. Juniors play free.`}</span></div>
${ui.err?`<p class="under" role="alert">${esc(ui.err)}</p>`:''}<div class="row"><button class="btn${mineE.length?' primary':''} sm" data-act="fFin">${mineE.length?'Done, let me play':'Got it, I\u2019ll look around'}</button></div></section>`;}
V.pick=V.join=pickHTML;V.first=firstHTML;
async function start(){
  const {data:{session}}=await SB.auth.getSession();D.user=session?session.user:null;
  if(!D.user){let seen=false;try{seen=localStorage.getItem('rr_seen')==='1';}catch(e){}ui.view=seen?'auth':'pick';return render();}
  try{await load();applyRoute();}catch(e){ui.err="Couldn't load the world. Refresh to try again.";}
  render();
}
if(SB){
  SB.auth.onAuthStateChange((event,session)=>{
    if(event==='PASSWORD_RECOVERY'){ui.auth.mode='newpass';ui.view='auth';render();return;}
    const u=session?session.user:null;if(u&&D.user&&D.user.id===u.id&&(event==='USER_UPDATED'||event==='TOKEN_REFRESHED'||event==='SIGNED_IN')){D.user=u;render();return;}
    if(ui.picking){if(u)D.user=u;return;}
    if(u&&(!D.user||D.user.id!==u.id)&&ui.auth.mode!=='newpass'){D.user=u;ui.view='loading';render();load().then(()=>{applyRoute();render();}).catch(()=>{});}
  });
  start();
  // keep things fresh: the world every 30 seconds, an open board every 5. Both pause in a hidden tab, and after
  // 10 minutes without a tap, click, key or scroll (30 for a leaderboard being watched); the page catches up on return.
  let lastAct=Date.now();const idleFor=m=>Date.now()-lastAct>m*60e3;
  const wake=()=>{const was=idleFor(10);lastAct=Date.now();if(was&&D.user&&D.me&&!ui.busy&&ui.view!=='first')load(true).then(()=>{if(ui.view!=='board')keepScroll(render);}).catch(()=>{});};
  ['pointerdown','keydown','wheel','touchstart','scroll'].forEach(t=>addEventListener(t,wake,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastAct=Date.now()-10*60e3-1;wake();}});
  setInterval(()=>{if(D.user&&D.me&&!ui.busy&&!['auth','join','pick','first','scout','admin','news'].includes(ui.view)&&!document.hidden&&!idleFor(10)){const a=document.activeElement;if(a&&/INPUT|SELECT/.test(a.tagName))return;load(true).then(()=>{if(ui.view!=='board')render();}).catch(()=>{});}},30000);
  // someone watching a round without touching the screen isn't idle: keep going until the result is in
  setInterval(()=>{if(ui.view!=='board'||document.hidden||(idleFor(30)&&!watchingOn()))return;const e=evNow();
    if(e&&isB(e)&&phase(e)!=='open'){loadMp().then(mpPoll);return;}
    if(e&&phase(e)==='open'){(Date.now()%15000<5000?loadPreview(e):Promise.resolve()).then(()=>{const a=document.activeElement;if(!(a&&a.tagName==='SELECT'))keepScroll(render);});return;}
    pollBoard();},5000);
}else document.getElementById('view').innerHTML='<p class="lede">Couldn’t load the game. Refresh to try again.</p>';
window.addEventListener('resize',()=>{if(document.getElementById('cv'))fitCanvas();if(document.getElementById('mcv'))mFit();});
