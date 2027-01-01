// check-total (Jan 1, 2027): all practice added up (src/home/total.js), in the workshop. Each practice finished on its own counts once, with its minutes; a flow counts once, as it ends,
// its breaks apart; left early, what was finished counts; while the tester's short timers are on nothing does; the field copy counts and shows nothing. Then the page, and both goals.
//   python3 -m http.server 8765 &   node tools/check-total.js [folder for screenshots, or - for none] [only: counts, or page]
const {chromium,devices}=require('playwright'),fs=require('fs');const OUT=process.argv[2]==='-'?'':process.argv[2],ONLY=process.argv[3]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let bad=0;const say=(ok,n,x)=>{if(!ok)bad++;console.log((ok?'ok    ':'FAIL  ')+n+(ok||x===undefined?'':': '+JSON.stringify(x)))};
const N='referent-workshop',T=N+'-total',MIN=6e4,now=Date.now(),ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
(async()=>{const b=await chromium.launch();
async function app(seed,o={}){const c=await b.newContext({...devices[o.d||'iPhone 13']}),p=await c.newPage();p.on('pageerror',e=>say(false,'an error on the page: '+e.message));const C=o.copy||'workshop',n=C==='workshop'?N:'referent-home';
  await p.goto(`http://localhost:8765/${C==='workshop'?'workshop/home':'home'}/`);await p.waitForTimeout(600);
  await p.evaluate(([n,S,H])=>{const h=JSON.parse(localStorage.getItem(n)||'{}');delete h.first;delete h.open;localStorage.setItem(n,JSON.stringify({...h,all:true,ft:true,ftField:1,opened:1,m377:1,tester:false,...H}));for(const k in S)localStorage.setItem(k,JSON.stringify(S[k]))},[n,seed||{},o.H||{}]);
  await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelectorAll('#hint').forEach(h=>h.remove()));
  return {p,c,w:ms=>p.waitForTimeout(ms),T:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),T),go:async id=>{await p.evaluate(id=>referentGo(id),id);await p.waitForTimeout(2600)},f:re=>p.frames().find(f=>re.test(f.url())),shot:n=>OUT&&p.screenshot({path:`${OUT}/${n}.png`})}}
const last=async s=>(await s.T()).log.at(-1)||{},count=async s=>(await s.T()).log.length;
let s,f,x,t0,g;if(ONLY!=='page'){s=await app();
await s.go('arrive');f=s.f(/arrive\.html/);await f.evaluate(()=>__t('beginSit()'));await s.w(800);await f.evaluate(()=>__t('t0-=180000'));await s.w(1800);
x=await last(s);say(x.k==='arrive'&&x.m===3&&await count(s)===1,'arrive: 3 minutes, once',await s.T());
await s.p.evaluate(()=>referentHome());await s.w(1500);await s.go('rest');f=s.f(/rest\.html/);
await f.evaluate(()=>{begin(12);const D=Date.now;Date.now=()=>D()+12*6e4});await s.w(1500);x=await last(s);say(x.k==='know'&&x.m===12&&await count(s)===2,'know: 12 minutes, once',await s.T());await s.c.close();
s=await app({[N+'-begin']:{start:ymd(now),lists:{[ymd(now)]:[{t:'sweep',d:false,m:false},{t:'tea',d:false,m:false}]},set:[ymd(now)],run:{d:ymd(now),i:0,t:now-30*MIN},number:1,off:0,seenHow:true,ever:true}});
await s.go('begin');await s.w(800);x=await last(s);say(x.k==='become'&&x.m===7&&await count(s)===1,'become, its time up while the app was closed: 7 minutes, once',await s.T());await s.c.close();
/* flows. One made here: arrive 3, become 7, know 12 */
const mine=[{id:100,n:'mine',two:0,b:[['arrive',3,{}],['become',7,{}],['know',12,{}]]}],flow=run=>({[N+'-flow-1']:{mine,cur:100,pick:{},run}});
t0=now-40*MIN;s=await app(flow({ord:14,f:100,size:0,tog:0,t0,rec:2,sat:{0:t0+4*MIN,1:t0+12*MIN},over:t0+24*MIN}));
await s.go('flow');f=s.f(/flow\//);await s.w(1200);say(await count(s)===0,'flow: nothing counts before the door');await f.evaluate(()=>document.getElementById('door').click());await s.w(1200);
x=await last(s);say(x.k==='mine'&&x.m===15&&x.b===7&&x.w===1&&await count(s)===1,'flow: 15 minutes, and 7 of breaks apart, counted once',await s.T());await s.c.close();
t0=now-15*MIN;s=await app(flow({ord:14,f:100,size:0,tog:0,t0,rec:2,sat:{0:t0+4*MIN,1:t0+12*MIN}}));await s.go('flow');f=s.f(/flow\//);await s.w(1200);
await f.evaluate(()=>{document.getElementById('dr').click();document.getElementById('lvGo').click()});await s.w(1000);x=await last(s);say(x.m===3&&x.b===7&&!x.w&&await count(s)===1,'left early: only what was finished, and not a whole flow',await s.T());await s.c.close();
t0=now-30*60*MIN;s=await app(flow({ord:14,f:100,size:0,tog:0,t0,rec:2,sat:{0:t0+4*MIN},wait:2}));await s.go('flow');await s.w(800);x=await last(s);say(x.m===3&&x.b===7&&!x.w,'left waiting for a day: what was finished counts, on its own day',await s.T());await s.c.close();
/* dissolve holds the real practices, which mustn't tell it themselves */
t0=now-20*MIN;s=await app({[N+'-flow-1']:{cur:5,pick:{},run:{ord:14,f:5,size:0,tog:0,t0,rec:2,ends:[]}}});await s.go('flow');f=s.f(/flow\//);await s.w(2000);g=s.f(/practice\.html/);say(!!g,'dissolve: its gaze is there');
if(g){await g.evaluate(()=>referentStart&&referentStart());await s.w(1500);await g.evaluate(()=>finishNow());await s.w(2600);say(await count(s)===0,'a practice inside a flow doesn’t count itself',await s.T())}
await f.evaluate(()=>stop());await s.w(1000);x=await last(s);say(x.m===12&&x.b===0&&await count(s)===1,'left after its gaze: 12 minutes, once',await s.T());
/* the same practice by itself */
await s.p.evaluate(()=>{const i=document.createElement('iframe');i.src='practice.html?p=wonder&alone';document.body.appendChild(i)});await s.w(1500);g=s.f(/alone/);
await g.evaluate(async()=>{cur=list.find(p=>p.id==='gaze');begin();await new Promise(r=>setTimeout(r,500));begin.t-=12*6e4;finish()});await s.w(500);x=await last(s);say(x.k==='gaze'&&x.m===12&&await count(s)===2,'gaze by itself: 12 minutes, once',await s.T());await s.c.close();
s=await app(null,{H:{tester:true}});await s.p.evaluate(()=>referentTotal.add('arrive',3));say(await count(s)===0,'with the short timers on, nothing counts');await s.c.close();
s=await app(null,{copy:'field'});say(!(await s.p.evaluate(()=>Object.keys(localStorage).some(k=>/total/.test(k)))),'the field copy keeps none of it');await s.c.close();
}
/* the page. Made-up days */
const d=(n,h)=>{const q=new Date();q.setDate(q.getDate()-n);q.setHours(h,0,0,0);return +q},F=(n,k,m,b)=>({t:d(n,1),k,m,b,f:1,w:1}),A=(n,m)=>({t:d(n,0),k:'know',m});
const log=[F(5,'wave',68,14),A(5,9),A(4,21),F(3,'clear',90,21),A(3,9),F(1,'wave',68,14),A(1,9),A(0,15)],from=ymd(d(5,12));
if(ONLY!=='counts')await Promise.all(['iPhone 13','iPhone SE'].map(async D=>{let s,f;const tag=D.replace(/\W/g,'');
  s=await app({[T]:{from,log}},{d:D});await s.go('orient');f=s.f(/orient\.html/);await s.shot(tag+'-1-list');say(await f.evaluate(()=>document.getElementById('tot').textContent)==='4h 49m',D+': the sum is on origin’s list');
  await f.click('#tot');await s.w(800);await s.shot(tag+'-2-page');const fits=()=>s.p.evaluate(()=>{const i=document.querySelector('#tot .in');return i.scrollHeight<=i.clientHeight+1&&i.scrollWidth<=i.clientWidth+1});say(await fits(),D+': the page fits');
  const text=()=>s.p.textContent('#tot .in'),off=n=>ymd(d(n,12)),all=async()=>{await s.p.click('#tot [data-a=all]');await s.w(150)},
    set=async(L,o)=>{await s.p.evaluate(([T,j])=>localStorage.setItem(T,JSON.stringify(j)),[T,{from:off(60),log:L,...o}]);for(let i=0;i<2&&await s.p.$('#tot.on');i++){await s.p.click('#tot [data-x]');await s.w(650)}await f.click('#tot');await s.w(650)};
  const H=(n,m)=>({t:d(n,0),k:'know',m}),W=(n,m=68,b=14,w=1)=>({t:d(n,1),k:'wave',m,b,f:1,w}),DN=(...a)=>Object.fromEntries(['flow60','h2d7','w3','h4d7','h10d21','h10d10','h21d21'].slice(0,a.length).map((k,i)=>[k,[off(a[i])]]));
  await set([H(1,30)],{from:off(1)});say(/1 flow, an hour long1 of 7/.test(await text())&&/any day/.test(await text()),tag+': the first goal is open',await text());
  await set([W(3,40,10),W(2,45,20),W(1,30,40,0),H(1,10)],{from:off(3)});let j=await s.T();say(j.done.flow60[0]===off(2)&&j.up===off(1)&&/2 hours in 7 days2 of 7/.test(await text())&&/40m, day 2 of 7/.test(await text()),tag+': an hour with its breaks, to the end, opens the next, from the day after; less, or left early, doesn’t',[j,await text()]);
  await set([W(0)],{from:off(0)});say(/begins tomorrow/.test(await text()),tag+': the next begins tomorrow',await text());
  await set([H(12,110),H(3,60),H(2,70),W(1)],{up:off(13),done:DN(20)});j=await s.T();say(j.done.h2d7[0]===off(2)&&/week 1 is done/.test(await text()),tag+': a missed 7 days starts again, and nothing is said',[j,await text()]);
  await set([W(20),W(6),W(1)],{up:off(21),done:DN(40,22)});say(/week 2 of 3/.test(await text())&&!(await s.T()).done.w3,tag+': a missed week starts the 3 again',await text());
  await set([W(20),W(13),W(6,20,0),H(2,130)],{up:off(20),done:DN(40,22)});j=await s.T();say(j.done.w3[0]===off(6)&&/4 hours in 7 days4 of 7/.test(await text())&&/2h 10m, day 6 of 7/.test(await text()),tag+': 3 weeks with a flow in each, then 4 hours',[j,await text()]);
  await s.shot(tag+'-3-now');await all();await s.shot(tag+'-4-all');say(await fits()&&/21 hours in 21 days/.test(await text()),tag+': all 7 fit');
  await s.p.click('#tot [data-p=h2d7]');await s.w(150);say(/again: 0m, day 1 of 7/.test(await text())&&await fits(),tag+': a finished one is begun again, and it fits',await text());await s.shot(tag+'-5-again');
  await s.p.click('#tot [data-p=h2d7]');say(!(await s.T()).again&&(await s.T()).done.h2d7.length===1,tag+': and let go, still done');
  await set([H(1,130)],{up:off(1),done:DN(40,22,6),again:{p:'h2d7',from:off(2)}});await all();j=await s.T();say(j.done.h2d7.length===2&&!j.again&&/2 times/.test(await text())&&/2h 10m, day 2 of 7/.test(await text()),tag+': done twice, and it counts for the open one too',[j,await text()]);
  await set([1,2,3,4,5,6,7,8,9,10].map(n=>H(n,61)),{up:off(10),done:DN(40,35,30,25,20)});j=await s.T();say(j.done.h10d10[0]===off(1)&&/21 hours in 21 days7 of 7/.test(await text()),tag+': 10 hours in 10 days',[j,await text()]);
  await set([],{done:DN(40,35,30,25,20,10,1)});say(/every goal is done/.test(await text()),tag+': every goal is done',await text());await all();say(await fits(),tag+': and that fits');
  await set(log,{from,goal:{k:'hours',n:10,d:10,from}});j=await s.T();say(!j.goal&&j.log.length===log.length&&await s.p.textContent('#tot')!==''&&j.done.flow60[0]===ymd(d(5,1))&&j.done.h2d7[0]===ymd(d(3,0)),tag+': a goal from before goes, the practice stays and counts in order',j);await s.c.close()}));
await b.close();console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0)})()
