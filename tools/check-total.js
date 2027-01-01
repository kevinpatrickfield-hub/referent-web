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
  await s.p.click('#tot [data-a=set]');await s.w(200);await s.shot(tag+'-3-set');await s.p.click('#tot [data-f=n][data-by="1"]');await s.p.click('#tot [data-f=n][data-by="-1"]');await s.p.click('#tot [data-a=begin]');
  say((g=>g.k==='hours'&&g.n===2&&g.d===7)((await s.T()).goal),D+': the hours goal starts at 2 hours in 7 days');
  const set=async fn=>{await s.p.evaluate(([T,c])=>{const j=JSON.parse(localStorage.getItem(T));eval(c);localStorage.setItem(T,JSON.stringify(j))},[T,fn]);for(let i=0;i<2&&await s.p.$('#tot.on');i++){await s.p.click('#tot [data-x]');await s.w(700)}await f.click('#tot');await s.w(700)},text=()=>s.p.textContent('#tot .in');
  await set(`j.goal.from='${from}';j.goal.n=6`);await s.shot(tag+'-4-hours');say(await fits()&&/1h 11m to go/.test(await text()),D+': 1h 11m to go of 6 hours, and it fits',await text());
  await s.p.click('#tot [data-a=sun]');await s.w(200);await s.shot(tag+'-5-setSundays');say(await fits()&&/one long flow each Sunday.*for 4 Sundays.*Long is an hour or more/.test(await text()),D+': the Sundays goal says what it is',await text());await s.p.click('#tot [data-a=begin]');
  say((j=>j.goal.n===6&&j.sun.n===4&&j.sun.h===1)(await s.T()),D+': both goals at once',await s.T());
  /* a goal set in 5.08, when there was only one, is kept */
  const q=new Date();q.setHours(12,0,0,0);q.setDate(q.getDate()-q.getDay()-7);const S0=+q;
  await set(`const was=j.goal;delete j.sun;j.goal={k:'sundays',n:4,h:1,from:'${ymd(S0)}'};j.log=j.log.filter(x=>!x.f||new Date(x.t).getDay());j.log.push({t:${S0},k:'clear <b>',m:45,b:20,f:1,w:1},{t:${S0+1},k:'short',m:20,b:0,f:1,w:1},{t:${S0+6048e5},k:'left',m:90,b:0,f:1})`);
  say(/1 of 4/.test(await text())&&/set a goal/.test(await text()),D+': a Sundays goal from before is kept, as its own',await text());await s.shot(tag+'-6-page');
  await s.p.click('#tot [data-a=sun]');await s.w(200);const t=await text();await s.p.evaluate(()=>{const e=[...document.querySelectorAll('#tot .sn span')].find(e=>e.textContent);if(e)e.textContent='clear'});await s.shot(tag+'-7-sundays');say(/^1 of 4/.test(t)&&t.includes('clear <b>')&&await fits(),D+': a whole flow of an hour counts for its Sunday; a short one and one left early don’t',t);
  await s.p.click('#tot [data-a=let]');say(/1 of 4/.test(await text()),D+': one touch doesn’t let it go');await s.p.click('#tot [data-a=let]');say(!(await s.T()).sun&&/set a goal/.test(await text()),D+': the second does');
  await set(`j.goal={k:'hours',n:10,d:10,from:'${from}'}`);say(/of 10 hours, day 6 of 10/.test(await text()),D+': an hours goal from before is kept',await text());await s.c.close()}));
await b.close();console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0)})()
