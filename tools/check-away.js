// check-away (Dec 26): leaving pauses what's being timed, and coming back takes one tap (src/home/away.js). It makes the page say it's out
// of sight, moves its clock on, and checks that no time was lost, in flow, know, the wonder practices and open; that a flow left and closed
// opens waiting; that arrive and a flow's break don't pause; and that anything with someone else asks for the promise first.
// It can't say how iPhone treats the microphone meanwhile. With the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-away.js [copy] [folder for pictures]
const {chromium}=require('playwright');
const AT='http://localhost:8765/'+(process.argv[2]||'src'),PIC=process.argv[3];let bad=0;
const ok=(n,v,x)=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+n+(x!==undefined?'  '+x:''))},w=(p,ms)=>p.waitForTimeout(ms);
/* the clock can be moved on, and the page put out of sight */
const init=()=>{const N=Date.now.bind(Date);window.__d=0;Date.now=()=>N()+window.__d;let h=false;Object.defineProperty(document,'hidden',{get:()=>h});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible'});
  window.__see=v=>{h=!v;document.dispatchEvent(new Event('visibilitychange'))};window.__away=ms=>{window.__see(false);window.__d+=ms;window.__see(true)}};
const words=p=>p.evaluate(()=>{const d=[...document.querySelectorAll('.aw.on')].pop();return d?d.innerText.replace(/\s+/g,' '):''});
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const open=async(u,store)=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,permissions:['microphone']});await c.addInitScript(init);if(store)await c.addInitScript(s=>{if(!localStorage.__s){localStorage.__s=1;for(const k in s)localStorage.setItem(k,s[k])}},store);
  const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERROR',u,e.message)});await p.goto(AT+u);await w(p,900);return p};
const pic=async(p,n)=>{if(PIC){await w(p,700);await p.screenshot({path:PIC+'/'+n+'.png'})}};
const jobs=[
async()=>{const p=await open('/flow/index.html');const F=n=>p.evaluate(n=>{audio();cur=st.cur=FLOWS.findIndex(f=>f.n===n);pick(cur).tog=0;begin()},n),left=()=>p.evaluate(()=>SEC.z-Date.now());
  await F('clear');await w(p,600);const a=await left();await p.evaluate(()=>__away(3e6));await w(p,600);
  ok('flow: 50 minutes away, still in the same practice',await p.evaluate(()=>running&&AW.on&&SEC.i===0));ok('flow: the note',/You left/.test(await words(p)),await words(p));await pic(p,'note');
  await p.click('.aw button');await w(p,500);const z=await left();ok('flow: no time lost',Math.abs(a-z)<4000,((a-z)/1000).toFixed(1)+'s');
  await p.evaluate(()=>__away(1000));await w(p,300);ok('flow: a slip says nothing',!(await words(p))&&await p.evaluate(()=>!AW.on));
  /* left, and the app closed meanwhile: a new load, 10 minutes later */
  const a2=await left();await p.evaluate(()=>{__see(false);localStorage.__t=Date.now()});const real=await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/flow-1$/.test(k)),j=JSON.parse(localStorage[k]);const m=6e5+__d;j.run.t0-=m;j.run.away-=m;localStorage[k]=JSON.stringify(j);return k});
  await p.reload();await w(p,900);ok('flow: closed while away, opens waiting ('+real+')',/You left/.test(await words(p)));await p.click('.aw button');await w(p,500);const z2=await left();ok('flow: closed, no time lost',Math.abs(a2-z2)<6000,((a2-z2)/1000).toFixed(1)+'s');
  /* into the walk, which doesn't pause */
  await p.evaluate(()=>{R.t0-=SEC.z-Date.now()+1000});await w(p,700);await p.evaluate(()=>__away(6e4));await w(p,400);ok('flow: a break goes on by itself',await p.evaluate(()=>SEC.n==='become'&&!AW.on)&&!(await words(p)));
  await p.context().close()},
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{cur=st.cur=FLOWS.findIndex(f=>f.n==='meet');save();renderPage()});await w(p,300);
  const hold=async()=>{await p.mouse.move(195,300);await p.mouse.down();await w(p,6500);await p.mouse.up();await w(p,1300)};
  await hold();ok('meet: the promise first',/Nothing leaves/.test(await words(p))&&!await p.evaluate(()=>running),await words(p));await pic(p,'agree');
  await p.click('.aw button:last-child');await w(p,900);ok('meet: not now, nothing begins',!await p.evaluate(()=>running||!!st.run));
  await hold();await p.click('.aw button');await w(p,500);ok('meet: agreed, it begins',await p.evaluate(()=>running&&SEC.n==='witness'));await p.context().close()},
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{cur=st.cur=FLOWS.findIndex(f=>f.n==='clear');pick(cur).tog=0;save();renderPage()});await p.mouse.move(195,70);await p.mouse.down();await w(p,6500);await p.mouse.up();for(let i=0;i<20&&!await p.evaluate(()=>running);i++)await w(p,200);
  ok('alone: no promise',await p.evaluate(()=>running)&&!(await words(p)));await p.context().close()},
async()=>{const p=await open('/home/practice.html?p=wonder');await p.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='dwell1'));unlock();begin()});await w(p,3500);
  ok('speak: recording',await p.evaluate(()=>!!mr&&mr.state==='recording'));const a=await p.evaluate(()=>tEnd-Date.now());
  await p.evaluate(()=>{__see(false)});ok('speak: the recording waits',await p.evaluate(()=>mr.state==='paused'));await p.evaluate(()=>{__d+=9e5;__see(true)});await w(p,700);
  await p.click('.aw button');await w(p,500);const z=await p.evaluate(()=>tEnd-Date.now());ok('speak: no time lost',Math.abs(a-z)<4000&&await p.evaluate(()=>idx===0),((a-z)/1000).toFixed(1)+'s');ok('speak: recording again',await p.evaluate(()=>mr.state==='recording'));
  /* the phone took the microphone meanwhile */
  await p.evaluate(()=>{__see(false);stream.getTracks().forEach(t=>t.stop());__d+=6e4;__see(true)});await w(p,900);await p.click('.aw button');await w(p,1500);
  ok('speak: microphone taken, a new recording after the first',await p.evaluate(()=>recs.length===1&&!!mr&&mr.state==='recording'));
  /* listening back */
  await p.evaluate(()=>{tEnd=Date.now()});await w(p,1200);ok('speak: plays back',await p.evaluate(()=>idx===1&&!player.paused));await p.evaluate(()=>{__see(false)});await w(p,100);ok('speak: the playing waits',await p.evaluate(()=>player.paused&&listening));
  await p.evaluate(()=>{__d+=6e4;__see(true)});await w(p,700);await p.click('.aw button');await w(p,300);ok('speak: and goes on',await p.evaluate(()=>idx===1&&!AW.on&&(!player.paused||recs.length===0)));await p.context().close()},
async()=>{const p=await open('/home/practice.html?p=wonder',{'referent-wonder-mode':'write'});await p.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='share'));unlock();begin()});await w(p,600);
  await p.evaluate(()=>{writes=['one','two'];tEnd=Date.now()});await w(p,700);const n=await p.evaluate(()=>wsQ.length);await p.evaluate(()=>__away(6e5));await w(p,800);ok('written: the words wait',n>0&&await p.evaluate(n=>wsQ.length===n,n),n);await p.click('.aw button');await w(p,300);ok('written: still there',await p.evaluate(()=>$('wshow').textContent==='one'&&idx===1));await p.context().close()},
async()=>{const p=await open('/home/practice.html?p=witness');const has=await p.evaluate(()=>{referentWitness('face','sharet');return together(cur)});await w(p,300);const r=await p.locator('#holdS').boundingBox();
  const hold=async()=>{await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await w(p,3300);await p.mouse.up();await w(p,1300)};
  await hold();ok('witness: the promise first',has&&/Nothing leaves/.test(await words(p))&&!await p.evaluate(()=>running));await p.click('.aw button:last-child');await w(p,900);ok('witness: not now, back in the room',await p.evaluate(()=>!running&&!document.body.classList.contains('busy')));
  await hold();await p.click('.aw button');await w(p,500);ok('witness: agreed, it begins',await p.evaluate(()=>running));await p.context().close()},
async()=>{const p=await open('/home/rest.html');await p.mouse.move(195,300);await p.evaluate(()=>{});await p.mouse.down();await w(p,3600);await p.mouse.up();await w(p,700);if(!await p.evaluate(()=>document.body.classList.contains('sit')))await p.mouse.click(195,300);await w(p,700);
  const on=()=>p.evaluate(()=>document.body.classList.contains('sit'));ok('know: sitting',await on());await p.evaluate(()=>__away(36e5));await w(p,600);ok('know: an hour away, still sitting',await on()&&/You left/.test(await words(p)));await p.click('.aw button');await w(p,600);ok('know: goes on',await on()&&!(await words(p)));await p.context().close()},
async()=>{const p=await open('/home/open.html');await p.evaluate(()=>{});await p.locator('#dial').boundingBox().then(async r=>{await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await w(p,3600);await p.mouse.up()});await w(p,400);
  const on=()=>p.evaluate(()=>document.body.classList.contains('sit'));ok('open: sitting',await on());await p.evaluate(()=>__away(72e5));await w(p,600);ok('open: waits',await on()&&/You left/.test(await words(p)));await p.click('.aw button');await w(p,500);ok('open: goes on',await on());await p.context().close()},
/* a practice in full inside dissolve: it says it waited, and the flow moves with it */
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{audio();cur=st.cur=FLOWS.findIndex(f=>f.n==='dissolve');pick(cur).tog=0;begin()});await w(p,1800);const f=p.frames().find(f=>/practice/.test(f.url()));
  await f.evaluate(()=>{cur=chosenP();unlock();toFlow({touch:1});begin()});await w(p,900);const end=()=>p.evaluate(()=>{const B=plan();return B[B.length-1].z-Date.now()}),a=await end(),i=await f.evaluate(()=>tEnd-Date.now());
  await p.evaluate(()=>{__see(false);__d+=9e5});await f.evaluate(()=>{__see(false);__d+=9e5});await p.evaluate(()=>__see(true));await f.evaluate(()=>__see(true));await w(p,500);
  ok('dissolve: one note, in the practice',/You left/.test(await words(f))&&!(await words(p)));await f.evaluate(()=>document.querySelector('.aw button').click());await w(p,400);const z=await end(),k=await f.evaluate(()=>tEnd-Date.now());
  ok('dissolve: no time lost, in either',Math.abs(a-z)<4000&&Math.abs(i-k)<4000,((a-z)/1000).toFixed(1)+'s '+((i-k)/1000).toFixed(1)+'s');await p.context().close()},
async()=>{const p=await open('/home/arrive.html');ok('arrive: has no pause, its bell rings with the screen off',await p.evaluate(()=>!window.referentPause));await p.context().close()}
];
await Promise.all(jobs.map((j,i)=>j().catch(e=>{bad++;console.log('FAIL job',i,e.message.split('\n')[0])})));
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
