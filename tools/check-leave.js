/* Checks a running flow's quiet pages and its way out: only the sign and its bar are lit, a touch brings the rest back and it goes by itself, the door always says when the flow will be over,
   the words come by themselves at each turn, and the door in the corner asks once, then leaves with nothing kept or counted.
   Run from the repo root, with Playwright installed:
     python3 -m http.server 8765 &   then   node tools/check-leave.js [http://localhost:8765] [copy, workshop unless you name another]
   Set SHOTS to a folder to keep a picture of each page. It exits 1 if anything fails. */
const {chromium,devices}=require('playwright');
const BASE=(process.argv[2]||'http://localhost:8765').replace(/\/$/,''),COPY=process.argv[3]||'workshop',SHOTS=process.env.SHOTS;
const NAME=COPY?'referent-'+COPY:'referent-home',MIN=6e4;
let bad=0;const ok=(n,p,x)=>{console.log((p?'ok   ':'FAIL ')+n+(p||x===undefined?'':'  '+JSON.stringify(x)));if(!p)bad++};
/* each case: a flow, and where it is (N is now) */
const CASES={
  become:['wave',N=>({t0:N-80*MIN,ans:{1:N-77*MIN},sat:{0:N-79*MIN,1:N-76*MIN,2:N-60*MIN,3:N-50*MIN,4:N-20e3}})],
  turn:['wave',N=>({tog:1,t0:N-80*MIN,ans:{1:N-77*MIN},sat:{1:N-76*MIN,2:N-60*MIN,3:N-50*MIN,4:N-30*MIN,5:N-52e3}})],
  waiting:['wave',N=>({t0:N-20*MIN,ans:{1:N-17*MIN},sat:{0:N-19*MIN,1:N-14*MIN}})],
  question:['wave',N=>({t0:N-MIN/2,ans:{}}),1],
  full:['dissolve',N=>({t0:N-30*MIN,ends:[N-18*MIN,N-12*MIN]})]};
async function one(b,k){const [flow,mk,ask]=CASES[k];
  const c=await b.newContext({...devices[k==='become'?'iPhone SE':'iPhone 13'],permissions:['microphone']}),p=await c.newPage();p.on('pageerror',e=>ok(k+': no error on the page',false,e.message));
  const seen=()=>f.evaluate(()=>({order:+getComputedStyle(document.querySelector('#rrow')).opacity,row:(e=>e?+getComputedStyle(e).opacity:.5)(document.querySelector('#rrow .past')),lines:new Set([...document.querySelectorAll('#rrow .s')].map(e=>Math.round(e.getBoundingClientRect().top))).size,words:document.querySelector('#rsit').textContent,ring:document.querySelectorAll('#rsit circle').length,bar:document.querySelectorAll('#rbar i').length,time:/^\d+:\d\d[ap]$/.test(document.querySelector('#dr b').textContent)&&+getComputedStyle(document.querySelector('#dr b')).opacity}));
  const shot=async n=>SHOTS&&p.screenshot({path:`${SHOTS}/${k}-${n}.png`});
  await p.goto(BASE+(COPY?'/'+COPY:'')+'/home/');
  await p.evaluate(N=>{localStorage.clear();localStorage.setItem(N+'-vol','1');localStorage.setItem(N+'-research',JSON.stringify({asked:1}));localStorage.setItem(N,JSON.stringify({tester:true,all:true,m49:1,m69:1}))},NAME);
  await p.reload();await p.waitForTimeout(1200);
  await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click();referentGo('flow')});await p.waitForTimeout(1500);
  const f=p.frames().find(x=>/flow\/index/.test(x.url())),run=mk(Date.now());
  await f.evaluate(([n,r])=>{cur=st.cur=FLOWS.findIndex(x=>x.n===n);R={ord:14,f:cur,size:0,tog:0,...r};st.run=R;st.whole=2;startRun(false)},[flow,run]);
  if(ask)await f.evaluate(()=>{const j=FLOWS[cur].b.findIndex(x=>x[2]&&x[2].ask);askOpen(j,FLOWS[cur].b[j][2].ask)});
  if(k==='full'){await p.waitForTimeout(700);await p.frames().find(x=>/practice\.html/.test(x.url())).evaluate(()=>referentStart());
    await p.waitForTimeout(1500);const g=p.frames().find(x=>/practice\.html/.test(x.url()));ok('full: no end inside the practice',!(await g.isVisible('#endBtn')))}
  await p.waitForTimeout(1300);await shot('quiet');let s=await seen();
  if(k==='turn'){ok('turn: before it, its name and what to do',/^receive.*look at each other/.test(s.words),s);await p.waitForTimeout(9000);await shot('turn');const r=await seen();ok('turn: who speaks, and a ring for how long',/^receive.*speaks\./.test(r.words)&&r.ring>s.ring&&r.row<.7,r);s=r}
  else ok(k+': the row is dim, and the time is there',s.row<.7&&s.time>.7,s);
  if(k!=='full')ok(k+': the order fits one line',s.lines===1,s);
  if(k!=='question'&&k!=='full')ok(k+': a bar once it has begun, none before',s.bar===(k==='waiting'?0:1),s);
  if(k==='become'||k==='waiting'){
    if(k==='become')ok('become: its name stays',/^stretch/.test(s.words),s);
    await p.touchscreen.tap(150,250);await p.waitForTimeout(700);await shot('touched');s=await seen();ok(k+': a touch brings the time up, and the signs behind stay dim',s.order===1&&s.row===.5&&s.time===1,s);
    const o=await f.evaluate(()=>{const r=document.getElementById('rrow').getBoundingClientRect(),d=document.getElementById('dr').getBoundingClientRect();return [r.bottom,d.top]});ok(k+': the row clears the door',o[0]<=o[1],o);
    await p.waitForTimeout(9300);s=await seen();ok(k+': and it goes by itself, the row too once a practice has begun',s.row<.7&&s.order===(k==='waiting'?1:0),s)}
  const v=p.viewportSize(),door=()=>p.touchscreen.tap(v.width-26,v.height-26),on=()=>f.evaluate(()=>document.getElementById('lv').classList.contains('on'));
  await door();await p.waitForTimeout(700);await shot('leave');ok(k+': the door asks',await on());
  await f.tap('#lvNo');await p.waitForTimeout(700);ok(k+': stay goes on',!(await on())&&await f.evaluate(()=>running&&!!st.run));
  await door();await p.waitForTimeout(700);await f.tap('#lvGo');await p.waitForTimeout(3300);await shot('left');
  const e=await f.evaluate(()=>({run:st.run,running,whole:st.whole,pf:!!document.getElementById('pf'),page:document.getElementById('page').classList.contains('on'),lv:document.getElementById('lv').classList.contains('on'),dr:getComputedStyle(document.getElementById('dr')).visibility,ask:document.getElementById('ask').classList.contains('on')}));
  ok(k+': leave goes back to the flow, and nothing counts',!e.run&&!e.running&&e.whole===2&&!e.pf&&e.page&&!e.lv&&e.dr==='hidden'&&!e.ask,e);
  await c.close()}
(async()=>{const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
  await Promise.all(Object.keys(CASES).map(k=>one(b,k)));await b.close();console.log(bad?bad+' failed':'all well');process.exit(bad?1:0)})();
