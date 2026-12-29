// check-away (Dec 26): leaving pauses speak, echo, drift, name and ask, alone, and coming back takes one tap (src/home/away.js). It makes the
// page say it's out of sight, moves its clock on, and checks that no time was lost; that everything else goes on by itself, as its bells
// are made for the screen being off; and that anything with someone else asks for the promise first.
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
/* a flow goes on by itself, screen on or off */
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{audio();cur=st.cur=FLOWS.findIndex(f=>f.n==='clear');pick(cur).tog=0;begin()});await w(p,600);await p.click('#rnext');await w(p,600);const left=()=>p.evaluate(()=>SEC.z-Date.now()),a=await left();
  await p.evaluate(()=>__away(3e5));await w(p,600);ok('flow: doesn\'t pause',Math.abs(a-await left()-3e5)<4000&&!(await words(p)));await p.context().close()},
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{cur=st.cur=FLOWS.findIndex(f=>f.n==='meet');save();renderPage()});await w(p,300);
  const hold=async()=>{await p.mouse.move(195,300);await p.mouse.down();await w(p,6500);await p.mouse.up();await w(p,1300)};
  await hold();ok('meet: the promise first',/Nothing leaves/.test(await words(p))&&!await p.evaluate(()=>running),await words(p));await pic(p,'agree');
  await p.click('.aw button:last-child');await w(p,900);ok('meet: not now, nothing begins',!await p.evaluate(()=>running||!!st.run));
  await hold();await w(p,9000);await p.click('.aw button');await w(p,700);ok('meet: agreed, it begins',await p.evaluate(()=>running&&SEC.n==='witness'));await p.click('#rnext');await w(p,500);ok('meet: read slowly, its bells still have their track',await p.evaluate(()=>tracked()));await p.context().close()},
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{cur=st.cur=FLOWS.findIndex(f=>f.n==='clear');pick(cur).tog=0;save();renderPage()});await p.mouse.move(195,70);await p.mouse.down();await w(p,6500);await p.mouse.up();for(let i=0;i<20&&!await p.evaluate(()=>running);i++)await w(p,200);
  ok('alone: no promise',await p.evaluate(()=>running)&&!(await words(p)));await p.context().close()},
async()=>{const p=await open('/home/practice.html?p=wonder');await p.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='dwell1'));unlock();begin()});await w(p,3500);
  ok('speak: recording',await p.evaluate(()=>!!mr&&mr.state==='recording'));const a=await p.evaluate(()=>tEnd-Date.now());
  await p.evaluate(()=>{__see(false)});ok('speak: the recording waits',await p.evaluate(()=>mr.state==='paused'));await p.evaluate(()=>{__d+=9e5;__see(true)});await w(p,700);
  await p.click('.aw button');await w(p,500);const z=await p.evaluate(()=>tEnd-Date.now());ok('speak: no time lost',Math.abs(a-z)<4000&&await p.evaluate(()=>idx===0),((a-z)/1000).toFixed(1)+'s');await w(p,1200);ok('speak: recording again, with the microphone opened afresh',await p.evaluate(()=>mr.state==='recording'&&recs.length===1&&stream.active));
  /* the phone took the microphone meanwhile */
  await p.evaluate(()=>{__see(false);stream.getTracks().forEach(t=>t.stop());__d+=6e4;__see(true)});await w(p,900);await p.click('.aw button');await w(p,1500);
  ok('speak: microphone taken, a new recording after the two before',await p.evaluate(()=>recs.length===2&&!!mr&&mr.state==='recording'));
  /* listening back */
  await p.evaluate(()=>{tEnd=Date.now()});await w(p,1200);ok('speak: plays back',await p.evaluate(()=>idx===1&&!player.paused));await p.evaluate(()=>{__see(false)});await w(p,100);ok('speak: the playing waits',await p.evaluate(()=>player.paused&&listening));
  await p.evaluate(()=>{__d+=6e4;__see(true)});await w(p,700);await p.click('.aw button');await w(p,300);ok('speak: and goes on',await p.evaluate(()=>idx===1&&!AW.on&&(!player.paused||recs.length===0)));await p.context().close()},
async()=>{const p=await open('/home/practice.html?p=wonder',{'referent-wonder-mode':'write'});await p.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='share'));unlock();begin()});await w(p,600);
  await p.evaluate(()=>{writes=['one','two'];tEnd=Date.now()});await w(p,700);const n=await p.evaluate(()=>wsQ.length);await p.evaluate(()=>__away(6e5));await w(p,800);ok('written: the words wait',n>0&&await p.evaluate(n=>wsQ.length===n,n),n);await p.click('.aw button');await w(p,300);ok('written: still there',await p.evaluate(()=>$('wshow').textContent==='one'&&idx===1));await p.context().close()},
async()=>{const p=await open('/home/practice.html?p=witness');const has=await p.evaluate(()=>{referentWitness('face','sharet');return together(cur)});await w(p,300);const r=await p.locator('#holdS').boundingBox();
  const hold=async()=>{await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await w(p,3300);await p.mouse.up();await w(p,1300)};
  await hold();ok('witness: the promise first',has&&/Nothing leaves/.test(await words(p))&&!await p.evaluate(()=>running));await p.click('.aw button:last-child');await w(p,900);ok('witness: not now, back in the room',await p.evaluate(()=>!running&&!document.body.classList.contains('busy')));
  await hold();await p.click('.aw button');await w(p,500);ok('witness: agreed, it begins',await p.evaluate(()=>running));await p.context().close()},
/* which wait: the ones that need the microphone, and no others */
async()=>{const p=await open('/home/practice.html?p=wonder');for(const [id,want] of [['share',1],['dwell1',1],['echo',1],['drift',1],['note',1],['ask1',1],['gaze',0],['stream',1]]){
  const r=await p.evaluate(async id=>{cur=clone(DEFAULTS.find(x=>x.id===id));unlock();await begin();await new Promise(r=>setTimeout(r,400));const a=tEnd-Date.now();__away(2e4);await new Promise(r=>setTimeout(r,300));const said=AW.on;const b=document.querySelector('.aw.on button');b&&b.click();await new Promise(r=>setTimeout(r,300));const lost=a-(tEnd-Date.now());AW.stop();await stopAll();await new Promise(r=>setTimeout(r,800));return {said,lost}},id);
  ok(id+(want?': waits':': goes on'),r.said===!!want&&(want?r.lost<3000:r.lost>19000),(r.lost/1000).toFixed(1)+'s')}await p.context().close()},
/* drift cuts its pauses by where each voice falls in the recording: time away isn't in it */
async()=>{const p=await open('/home/practice.html?p=wonder');await p.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='drift'));unlock();begin()});for(let i=0;i<40&&!await p.evaluate(()=>{if(running&&seq[idx].kind!=='respond')tEnd=Date.now();return !!mr&&cutT>0});i++)await w(p,500);
  const r=await p.evaluate(async()=>{const a=Date.now()-cutT,had=!!mr;__away(6e4);await new Promise(r=>setTimeout(r,200));document.querySelector('.aw.on button').click();return [had,a,Date.now()-cutT]});ok('drift: the recording\'s own clock waits too',r[0]&&Math.abs(r[1]-r[2])<1500,r+'');await p.context().close()},
/* a practice in full inside dissolve: it says it waited, and the flow moves with it */
async()=>{const p=await open('/flow/index.html');await p.evaluate(()=>{audio();cur=st.cur=FLOWS.findIndex(f=>f.n==='dissolve');pick(cur).tog=0;begin()});await w(p,1800);const f=p.frames().find(f=>/practice/.test(f.url()));
  await f.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='share'));unlock();toFlow({touch:1});begin()});await w(p,900);const end=()=>p.evaluate(()=>{const B=plan();return B[B.length-1].z-Date.now()}),a=await end(),i=await f.evaluate(()=>tEnd-Date.now());
  await p.evaluate(()=>{__see(false);__d+=9e5});await f.evaluate(()=>{__see(false);__d+=9e5});await p.evaluate(()=>__see(true));await f.evaluate(()=>__see(true));await w(p,500);
  ok('dissolve: one note, in the practice',/You left/.test(await words(f))&&!(await words(p)));await f.evaluate(()=>document.querySelector('.aw button').click());await w(p,400);const z=await end(),k=await f.evaluate(()=>tEnd-Date.now());
  ok('dissolve: no time lost, in either',Math.abs(a-z)<4000&&Math.abs(i-k)<4000,((a-z)/1000).toFixed(1)+'s '+((i-k)/1000).toFixed(1)+'s');await p.context().close()},
/* leaving in a turn that's recorded, and in one that's played back (Kevin, Dec 27): every part said is heard, in order, to its end */
async()=>{const p=await open('/home/practice.html?p=wonder');await p.evaluate(()=>{window.__h=[];const q=player.play;HTMLMediaElement.prototype.play=(o=>function(){if(this.id==='player'&&!this.dataset.on){this.dataset.on=1;this.addEventListener('ended',()=>__h.push(+this.currentTime.toFixed(1)))}return o.call(this)})(HTMLMediaElement.prototype.play);cur=clone(DEFAULTS.find(x=>x.id==='share'));unlock();begin()});await w(p,5500);
  const leave=async ms=>{await p.evaluate(()=>__see(false));await p.evaluate(ms=>{__d+=ms;__see(true)},ms);await w(p,700)},n0=await p.evaluate(()=>__h.length);
  await leave(9e4);await p.click('.aw button');await w(p,4500);await leave(1500);ok('speak: away for a moment, it goes on by itself',!(await words(p)));await w(p,3500);await p.evaluate(()=>{tEnd=Date.now()});await w(p,2000);
  await leave(9e4);await p.click('.aw button');await w(p,14000);const h=(await p.evaluate(()=>__h)).slice(n0);ok('speak: all three parts are heard, one after the other',h.length===3&&h.every(x=>x>2),h.join(' '));
  await p.evaluate(()=>{tEnd=Date.now()});await w(p,3500);ok('speak: the next turn is recorded too',await p.evaluate(()=>idx===2&&!!mr&&mr.state==='recording'));
  /* the phone mutes the microphone without a word: it's opened again. If that doesn't help, the page says so */
  await p.evaluate(()=>{t0-=9000;window.__s=stream;Object.defineProperty(stream.getAudioTracks()[0],'muted',{get:()=>true})});await w(p,3500);ok('speak: muted by the phone, it opens again by itself',await p.evaluate(()=>stream&&stream!==__s&&mr.state==='recording'&&!AW.on));
  await p.evaluate(()=>{mended=0;const m=referentSign.mic;window.__m=m;referentSign.mic=async x=>{const s=await m(x);Object.defineProperty(s.getAudioTracks()[0],'muted',{get:()=>true});return s};Object.defineProperty(stream.getAudioTracks()[0],'muted',{get:()=>true})});await w(p,3500);await p.evaluate(()=>{__d+=2e4;tEnd+=2e4});await w(p,3500);
  ok('speak: still nothing, and the page says so',/Nothing is being recorded/.test(await words(p)),await words(p));await pic(p,'not-recorded');const a=await p.evaluate(()=>tEnd-AW.at);await p.evaluate(()=>{referentSign.mic=__m});await p.click('.aw button');await w(p,1500);
  ok('speak: try again, and it records, with no time lost',await p.evaluate(()=>mr.state==='recording'&&!stream.getAudioTracks()[0].muted)&&Math.abs(a-await p.evaluate(()=>tEnd-Date.now()))<4000);await p.context().close()},
/* the app closed while listening: what was said is gone, and it says so */
async()=>{const p=await open('/home/practice.html?p=wonder&flow=share&from=1');await p.evaluate(()=>referentStart());await w(p,1500);ok('speak: the app closed before it was heard, and it says so',/the app closed/.test(await p.evaluate(()=>$('sub').textContent)),await p.evaluate(()=>$('sub').textContent));await p.context().close()},
/* the microphone's yes is kept alive while listening, and what's playing goes on */
async()=>{const p=await open('/home/practice.html?p=wonder');await p.evaluate(()=>{cur=clone(DEFAULTS.find(x=>x.id==='share'));unlock();begin()});await w(p,9000);await p.evaluate(()=>{tEnd=Date.now()});await w(p,1500);
  const r=await p.evaluate(async()=>{const at=player.currentTime,was=!stream&&keepAt>0;keepAt=Date.now()-1;await new Promise(r=>setTimeout(r,2500));return [was,at,player.currentTime,player.paused,!stream,keepAt-Date.now()]});ok('speak: the yes is kept, the microphone closed again, the playing goes on',r[0]&&r[2]>r[1]&&!r[3]&&r[4]&&r[5]>4e4,r+'');await p.context().close()},
async()=>{const p=await open('/home/arrive.html');ok('arrive: has no pause, its bell rings with the screen off',await p.evaluate(()=>!window.referentPause));await p.context().close()}
];
await Promise.all(jobs.map((j,i)=>j().catch(e=>{bad++;console.log('FAIL job',i,e.message.split('\n')[0])})));
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
