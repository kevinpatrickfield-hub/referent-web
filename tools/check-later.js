/* Checks a flow set for later: its line on home, cancel, that it opens by itself from home at its time, never starts unseen behind another page,
   says ready for an hour, and is let go after that.
   Run from the repo root, with Playwright installed:
     python3 -m http.server 8765 &   then   node tools/check-later.js [http://localhost:8765] [ft, all or se, for one case only]
   Set SHOTS to a folder to keep a picture of each page. It exits 1 if anything fails. */
const {chromium,devices}=require('playwright');const BASE=(process.argv[2]||'http://localhost:8765').replace(/\/$/,''),SHOTS=process.env.SHOTS;let bad=0;const ok=(n,p,x)=>{console.log((p?'ok   ':'FAIL ')+n,p?'':JSON.stringify(x)||'');if(!p)bad++};
(async()=>{const b=await chromium.launch();const K='referent-workshop-flow-1',N='referent-workshop';
for(const [n,h,dev] of [['ft',{ft:1,ftField:1,ftStart:'2026-10-05',all:true,tester:true},'iPhone 13'],['all',{all:true,tester:true},'iPhone 13'],['se',{ft:1,ftField:1,all:true,tester:true},'iPhone SE']].filter(x=>!process.argv[3]||x[0]===process.argv[3])){
 const c=await b.newContext({...devices[dev]}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>ok('no page error',false,e.message));
 const url=BASE+'/workshop/home/';await p.goto(url);
 const set=async arm=>{await p.evaluate(([N,K,h,arm])=>{localStorage.clear();localStorage.setItem(N+'-vol','1');localStorage.setItem(N+'-research',JSON.stringify({asked:1}));localStorage.setItem(N,JSON.stringify({m49:1,m69:1,opened:1,...h}));localStorage.setItem(K,JSON.stringify(arm))},[N,K,h,arm]);await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()});await p.waitForTimeout(1500)};
 const T=()=>p.evaluate(()=>flT.hidden?null:flT.textContent),fr=()=>p.frames().find(x=>/flow\/index/.test(x.url())),shot=k=>SHOTS&&p.screenshot({path:`${SHOTS}/${n}-${k}.png`}),arm=()=>p.evaluate(K=>JSON.parse(localStorage.getItem(K)).arm,K);
 await set({cur:4,arm:{f:5,n:'dissolve',at:Date.now()+3*36e5}});ok(n+' line',await T()==='dissolve, in 3 hours',await T());await shot('home');
 await p.tap('#flT');await p.waitForTimeout(2000);await shot('page');let f=fr();ok(n+' opens its page',await f.evaluate(()=>pk.textContent)==='dissolve',await f.evaluate(()=>[pk.textContent,cancel.hidden]));
 const g=await f.evaluate(()=>[cancel.getBoundingClientRect().bottom,innerHeight,count.getBoundingClientRect().top,pkm.getBoundingClientRect().bottom]);ok(n+' fits',g[0]<=g[1]&&g[2]>=g[3],g);
 const at0=(await arm()).at;await f.tap('#when');await p.waitForTimeout(600);await shot('pick');const w=await f.evaluate(()=>[whIdx('hh')+1,whIdx('ap')]),d0=new Date(at0);ok(n+' the picker opens at its time',w[0]===(d0.getHours()%12||12)&&w[1]===(d0.getHours()>=12?1:0),w);
 await f.evaluate(()=>{const h=(whIdx('hh')+1)%12;whSet('hh',h);if(h===11)whSet('ap',1-whIdx('ap'))});await p.waitForTimeout(200);await f.tap('#pset');await p.waitForTimeout(700);const a1=await arm(),dm=(a1.at-at0)/6e4;
 ok(n+' its time changes, an hour on',dm>=57&&dm<=63,dm);ok(n+' the countdown follows',/^(3:5\d|4:0[0-3]):/.test(await f.evaluate(()=>count.textContent)),await f.evaluate(()=>count.textContent));await shot('changed');
 await p.evaluate(()=>referentHome());await p.waitForTimeout(2000);ok(n+' and home',await T()==='dissolve, in 4 hours',await T());await p.tap('#flT');await p.waitForTimeout(1800);
 await f.tap('#cancel');await p.waitForTimeout(500);await shot('cancelled');ok(n+' cancelled',!(await arm())&&await f.evaluate(()=>cancel.hidden&&!count.textContent&&!document.body.classList.contains('armed')));
 await p.evaluate(()=>referentHome());await p.waitForTimeout(1500);ok(n+' line gone',await T()===null);
 if(n==='se')continue;
 // real set + hold, via UI
 await p.evaluate(()=>referentGo('flow'));await p.waitForTimeout(1500);await f.tap('#when');await p.waitForTimeout(400);await f.tap('#pclr');await p.waitForTimeout(500);await f.tap('#when');await p.waitForTimeout(400);await f.tap('#pset');await p.waitForTimeout(300);
 await f.evaluate(()=>begin());await p.waitForTimeout(300);ok(n+' set again',!!(await arm())&&(await arm()).n==='dissolve',await arm());await p.evaluate(()=>referentHome());await p.waitForTimeout(2200);ok(n+' minutes',/in 1?\d min/.test(await T()),await T());
 // due, from home, frame already loaded
 await f.evaluate(()=>{st.arm.at=Date.now()+4000;save()});await p.waitForTimeout(8500);ok(n+' opens itself from home',await f.evaluate(()=>running)&&await p.evaluate(([N,v])=>JSON.parse(localStorage.getItem(N)).open===v,[N,'flow']));await shot('begun');
 await f.evaluate(()=>stop());await p.waitForTimeout(2500);await p.evaluate(()=>referentHome());await p.waitForTimeout(1500);
 // due while in another practice
 await f.evaluate(()=>{st.arm={f:5,at:Date.now()+3500};save()});await p.evaluate(()=>referentGo('arrive'));await p.waitForTimeout(9500);ok(n+' does not start unseen',!(await f.evaluate(()=>running))&&await p.evaluate(([N,v])=>JSON.parse(localStorage.getItem(N)).open===v,[N,'arrive']));
 await p.evaluate(()=>referentHome());await p.waitForTimeout(1800);ok(n+' ready',await T()==='dissolve, ready',await T());await shot('ready');await p.tap('#flT');await p.waitForTimeout(2000);ok(n+' ready starts',await f.evaluate(()=>running&&st.run.f===5));
 await f.evaluate(()=>stop());await p.waitForTimeout(2000);await f.evaluate(()=>{st.arm={f:5,at:Date.now()+36e5};save();openFlow(5)});await f.tap('#when');await p.waitForTimeout(600);await f.tap('#pclr');await p.waitForTimeout(800);ok(n+' now starts it',await f.evaluate(()=>running&&!st.arm&&!document.getElementById('pick').classList.contains('on')));
 // old arm without a name; long past; tomorrow
 await set({cur:0,arm:{f:5,at:Date.now()+20*6e4}});ok(n+' unnamed',await T()==='flow, in 20 min',await T());
 await set({cur:0,arm:{f:5,n:'dissolve',at:Date.now()-2*36e5}});ok(n+' past',await T()===null,await T());await p.evaluate(()=>referentGo('flow'));await p.waitForTimeout(1500);ok(n+' past let go',!(await fr().evaluate(()=>st.arm||running)));
 await c.close()}
await b.close();console.log(bad?bad+' failed':'all well');process.exit(bad?1:0)})()
