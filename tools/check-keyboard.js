// check-keyboard (Dec 23): every place to type, on three iPhone sizes, with a simulated iPhone keyboard. Fails if the question,
// the line or its buttons are under the keys or pushed off the top; and checks that what's written is kept and the page settles back.
// The keyboard here behaves as an iPhone's: it covers the page without resizing it, only the app's own window is told, and the page
// is slid up to show the line. It's a simulation, so a change still needs a try on a real phone. With the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-keyboard.js [copy] [only] [folder for screenshots]
// A new page with a place to type: add it to S below.
const {chromium}=require('playwright');const fs=require('fs');
const COPY=process.argv[2]||'src/home',ONLY=process.argv[3],OUT=process.argv[4];if(OUT)fs.mkdirSync(OUT,{recursive:true});let bad=0;
const PH={se:{w:375,h:667,k:304},i13:{w:390,h:844,k:380},max:{w:430,h:932,k:390}};
const init=(kh)=>{ if(window!==top)return;Date.prototype.getHours=function(){return 20};
  const real=window.visualViewport,ev=new EventTarget();let up=false,off=0;
  const f={get height(){return innerHeight-(up?kh:0)},get width(){return innerWidth},get offsetTop(){return off},get offsetLeft(){return 0},get pageTop(){return off},get pageLeft(){return 0},scale:1,addEventListener:ev.addEventListener.bind(ev),removeEventListener:ev.removeEventListener.bind(ev)};
  Object.defineProperty(window,'visualViewport',{get:()=>f});
  const st=window.scrollTo.bind(window);window.scrollTo=(...a)=>{if(off&&!window.__stuck){off=0;ev.dispatchEvent(new Event('scroll'))}st(...a)};
  const act=()=>{let d=document,y=0,a;for(;;){a=d.activeElement;if(!a)return null;const r=a.getBoundingClientRect();if(a.tagName==='IFRAME'){y+=r.top;d=a.contentDocument;continue}if(!/^(TEXTAREA|INPUT)$/.test(a.tagName)||/range|checkbox|file/.test(a.type))return null;return {a,top:y+r.top,bottom:y+r.bottom}}};
  window.__kb=()=>({up,off,room:f.height});
  setInterval(()=>{const a=act();if(!!a===up)return;up=!!a;
    if(up){const room=f.height;const b=Math.min(a.bottom,a.top+60);if(b>room-10)off=Math.min(kh,b-room+40)}else off=0;
    ev.dispatchEvent(new Event('resize'));if(off)ev.dispatchEvent(new Event('scroll'))},50);
};
const seed=ws=>{const N=ws?'referent-workshop':'referent-home';localStorage.setItem(N+'-vol','1');{const d=new Date();localStorage.setItem(N+'-begin',JSON.stringify({start:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),lists:{},set:[],seenHow:true}))};localStorage.setItem(N+'-research',JSON.stringify({asked:1,jn:1,q:true,joined:Date.now()-864e5,cfg:{study:false,meas:false,auto:false},c:{}}));
  localStorage.setItem(N+'-seen-what','0');localStorage.setItem(N+'-seen-arrive','0');localStorage.setItem(N+'',JSON.stringify({tester:true,all:true,m49:1,m69:1}))};
const fr=(p,re)=>p.frames().find(f=>re.test(f.url()));
const w=(p,ms)=>p.waitForTimeout(ms);
const DREAM="I am in my grandmother's kitchen and the river is running under the table. A white horse stands at the door, and I know it has been waiting. My brother opens the window and the birds come in.";
const room=async(p,m)=>{const now=Date.now(),pl={sit:3e5,talk:6e5,ask:12e5,end:18e5},s={key:'2026-12-27',at:m>0?now-1e4:now-31e4,plan:pl};
 await p.route('http://localhost:8787/**',r=>r.fulfill({json:{now:Date.now(),next:s,later:null},headers:{'access-control-allow-origin':'*'}}));
 await p.routeWebSocket(/8787/,ws=>{setTimeout(()=>{ws.send(JSON.stringify({t:'in',now:Date.now(),session:s,live:true}));ws.send(JSON.stringify({t:'here',n:2,you:0,seats:[[0,0],[1,0]]}));ws.send(JSON.stringify({t:'show',text:'what did you notice when the bell rang?'}));if(m<0)setTimeout(()=>ws.send(JSON.stringify({t:'plan',session:{...s,at:Date.now()-7e5}})),1500)},300)});
 await p.reload();await w(p,1500);
 await p.evaluate(async()=>{await referentDroplet.rehearse(true);referentDroplet.page()});await w(p,1500);
 await p.locator('#dr .jn').click();await w(p,1300);if(await p.locator('#dr .ring').count()){const b=await p.locator('#dr .ring').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await w(p,3300);await p.mouse.up()}};
const times=async p=>{await p.route('http://localhost:8787/**',r=>r.fulfill({json:{now:Date.now(),ok:true,next:null,times:[{n:1,at:Date.now()+864e5,practice:'dwell',video:true,mine:true,set:true,word:'ab12',name:'anna',link:'https://meet.google.com/abc-defg-hij'}]},headers:{'access-control-allow-origin':'*'}}));
 await p.evaluate(()=>{const k=Object.keys(localStorage).some(k=>k.startsWith('referent-workshop'))?'referent-workshop-pair':'referent-home-pair';localStorage.setItem(k,JSON.stringify({name:'kevin'}));referentFieldGo('droplet')});await w(p,1500);await p.locator('.ot .rw').click();await w(p,500)};
/* back to rest: no page still thinks the keys are up */
const rest=p=>p.evaluate(()=>{let d=[document];document.querySelectorAll('iframe').forEach(f=>d.push(f.contentDocument));return !d.some(x=>x.documentElement.classList.contains('keys')||x.documentElement.style.getPropertyValue('--kb'))});
const S={
 become:{go:'begin',re:/begin\.html/,run:f=>f.evaluate(()=>edit(0)),keep:async(p,f)=>{await p.keyboard.type('chop wood');await f.locator('#wGo').click();await w(p,1500);const ok=await p.evaluate(()=>Object.keys(localStorage).some(k=>/begin$/.test(k)&&localStorage.getItem(k).includes('chop wood')));return ok?await rest(p)||'still raised':'not saved'},see:['#wBack','#wIn','#wEx','#wGo']},
 notice:{go:'look',re:/look\.html/,run:f=>f.evaluate(()=>{const n=document.getElementById('notice');n.classList.remove('out','kept','voice');n.hidden=false;n.classList.add('on');document.getElementById('nStage').hidden=true;const t=document.getElementById('nIn');t.placeholder='write what is here.';t.hidden=false;t.focus()}),see:['#nIn','#nSkip','#nKeep']},
 wonder:{go:'ask',re:/practice\.html/,run:async(f,p)=>{await f.evaluate(()=>{const ps=PRAC();localStorage.setItem(MK,'write');const q=ps.find(q=>canWrite(q)&&q.steps.some(s=>s.kind==='respond'));cur=clone(q);cur.pre=0;cur.steps=cur.steps.filter(s=>s.kind==='respond').map(s=>({...s,min:500}));begin()});await w(p,500);await f.locator('#wt').click({force:true})},see:['#wt','#q','#sub','#endBtn','#nextBtn']},
 'practice-edit':{go:'ask',re:/practice\.html/,run:async(f,p)=>{await f.evaluate(()=>{cur=PRAC()[0];edit(cur)});await w(p,300);await f.locator('#gap').click()},see:['#gap']},
 'dream-tell':{go:'dream',re:/dream\/index/,run:(f,p,T)=>f.evaluate(T=>{typing(true);$('tellT').value=T;show('tell');$('tellT').focus()},DREAM.repeat(6)),see:['#tellKeep','#tellQ','#tellT']},
 'dream-visit':{go:'dream',re:/dream\/index/,run:async(f,p)=>{await f.evaluate(T=>{J.seenIdea=true;cur={text:T,at:Date.now()};openWords();[4,8,17].forEach(i=>cur.sel.set(i,i));paint();$('wKeep').click()},DREAM);await w(p,3500);await f.locator('#lineIn').click({force:true})},keep:async(p,f)=>{await p.keyboard.type('cold water');await p.keyboard.press('Enter');await w(p,400);if(!await f.evaluate(()=>cur.items.some(i=>JSON.stringify(i.lines).includes('cold water'))))return 'not kept';await f.evaluate(()=>document.activeElement.blur());await w(p,1000);return await rest(p)||'still raised'},see:['#vBack','#ring','#vPrompt','#lineIn']},
 'dream-gathered':{go:'dream',re:/dream\/index/,run:async(f,p)=>{await f.evaluate(T=>{$('gather').innerHTML='<p>'+T+'</p><p>'+T+'</p>';show('gathered');$('partIn').focus()},DREAM)},see:['#partQ','#partIn','#gKeep','#gSkip']},
 'wave-question':{go:'flow',re:/flow\/index/,run:async(f,p)=>{await f.evaluate(()=>{cur=0;st.cur=0;pick(0);R=st.run={ord:11,f:0,size:0,tog:0,t0:Date.now()-181e3,q:-1};startRun(false)});await w(p,1600);await f.evaluate(()=>askFace('type'));await f.locator('#askT').click()},keep:async(p,f)=>{await p.keyboard.type('at the table');await f.locator('#askGo').click();await w(p,1500);return await f.evaluate(()=>st.run&&st.run.note[1]==='at the table'&&!st.run.ask)?await rest(p)||'still raised':'not kept'},see:['#askQ','#askT','#askNo','#askGo']},
 'wave-names':{go:'flow',re:/flow\/index/,run:async(f,p)=>{await f.evaluate(()=>{cur=st.cur=0;pick(0).tog=3;room();namesOpen()});await w(p,300);await f.locator('#nmF input').last().click()},see:['#nms .q','#nmF label','#nms .nt','#nmGo'],keep:async(p,f)=>{await p.keyboard.type('Sam');await f.locator('#nmGo').click();await w(p,900);return f.evaluate(()=>$('nmb').textContent==='A · B · Sam')}},
 'make-name':{go:'flow',re:/flow\/index/,run:async(f,p)=>{await f.evaluate(()=>{mkOpen(0)});await w(p,900);await f.locator('#mkN').click();await f.locator('#mkN').fill('')},keep:async(p,f)=>{await p.keyboard.type('early');await p.keyboard.press('Enter');await w(p,900);return await f.evaluate(()=>st.mine.length===1&&st.mine[0].n==='early'&&st.mine[0].b.length===9)?await rest(p)||'still raised':'not kept'},see:['#mkN','#mkT']},
 reflect:{run:async(_,p)=>{await p.evaluate(()=>document.getElementById('rhome').click());await w(p,1200);await p.evaluate(()=>document.querySelector('#rs [data-a="r"]').click());await w(p,900);await p.evaluate(()=>[...document.querySelectorAll('#rs button')].find(b=>/write instead/.test(b.textContent)).click());await w(p,300);await p.locator('#rs textarea').click()},keep:async p=>{await p.keyboard.type('a quiet morning');await p.locator('#rs .nb [data-a="r"]').click();await w(p,1500);const ok=await p.evaluate(()=>Object.keys(localStorage).some(k=>/research$/.test(k)&&localStorage.getItem(k).includes('a quiet morning')));return ok?await rest(p)||'still raised':'not saved'},see:['#rs p','#rs textarea@line','#rs .nb button'],top:1},
 'reflect-weekly':{run:async(_,p)=>{const k=t=>p.evaluate(t=>[...document.querySelectorAll('#rs button')].find(b=>b.textContent.includes(t)).click(),t);await p.evaluate(()=>document.getElementById('tResearch').click());await w(p,900);await k('week 3');await w(p,900);for(let i=0;i<3&&!await p.evaluate(()=>[...document.querySelectorAll('#rs button')].some(b=>/write instead/.test(b.textContent)));i++){await p.evaluate(()=>document.querySelector('#rs [data-a="r"]').click());await w(p,900)}await k('write instead');await w(p,300);await p.locator('#rs textarea').click()},see:['#rs .rx>p','#rs textarea@line','#rs .wr','#rs .nb button'],top:1},
 'droplet-name':{run:async(_,p)=>{await room(p,60e3);await w(p,2500);await p.locator('#dr .nam input').click()},see:['#dr .nam input','#dr .lo','#dr .soft'],top:1},
 'droplet-question':{run:async(_,p)=>{await room(p,-1);await w(p,9000);await p.locator('#dr form input').click()},see:['#dr h2','#dr .wh','#dr .qq','#dr form input'],top:1},
 'field-write':{run:async(_,p)=>{await p.evaluate(()=>{if(!window.referentFT())document.getElementById('tFT').click();document.getElementById('ftField').click()});await w(p,1800);await p.evaluate(()=>document.querySelector('.fg button[data-k=reflect]').click());await w(p,1200);await p.locator('#fdBar button[data-k="q"]').click();await w(p,600);await p.locator('#fdW textarea').click()},see:['#fdW .q','#fdW textarea@','#fdW .acts button'],top:1},
 /* how long the stick burns and the words at the foot of the paper are read from incense.js, so this can't fall behind them */
 'incense-paper':{run:async(_,p)=>{await p.evaluate(async()=>{const src=await(await fetch('incense.js')).text(),burn=+src.match(/SECONDS=(\d+)/)[1]*1e3;window.__foot=src.match(/BURN='([^']+)'/)[1];if(!window.referentFT())document.getElementById('tFT').click();for(let i=0;i<3;i++)localStorage.setItem((document.title.includes('workshop')?'referent-workshop':'referent-home')+'-incense-lit-q'+i,Date.now()-burn+1e3);document.getElementById('ftInc').click()});await w(p,13500);await p.locator('#incLift').tap();await w(p,2800);await p.touchscreen.tap(180,120)},keep:async p=>{await p.keyboard.type('cold water');await w(p,200);await p.touchscreen.tap(180,600);await w(p,1300);const a=await p.evaluate(()=>document.getElementById('incAsk').textContent);return a===await p.evaluate(()=>window.__foot)?await rest(p)||'still raised':a},see:['#incPage']},
 'witness-name':{run:async(_,p)=>{await p.evaluate(()=>referentWitnessVoice.open({word:'0123',at:Date.now(),practice:'dwell'},()=>{}));await w(p,900);await p.locator('#wv input').click()},see:['#wv input','#wv .go'],top:1},
 /* a time with one other (times.js): your first name, then the Meet link, on the service's answer made up here */
 'times-name':{run:async(_,p)=>{await times(p);await p.locator('.ot [data-t=me]').click()},see:['.ot .q','.ot input','.ot .put','.ot .nt'],top:1},
 'times-link':{run:async(_,p)=>{await times(p);await p.locator('.ot [data-t=link]').click()},see:['.ot .q','.ot input','.ot .put','.ot .nt'],top:1},
 'droplet-word':{run:async(_,p)=>{await p.evaluate(()=>document.getElementById('tInvite').click());await w(p,1500);await p.locator('#dr input').click({force:true})},see:['#dr .wh','#dr input'],top:1},
};
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 await Promise.all(Object.entries(PH).map(async([pn,d])=>{for(const [n,s] of Object.entries(S)){if(ONLY&&!n.match(ONLY))continue;
  const c=await b.newContext({viewport:{width:d.w,height:d.h},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>{bad++;console.log('  err',n,e.message)});
  await p.addInitScript(init,d.k);await p.goto('http://localhost:8765/'+COPY+'/');await p.evaluate(seed,COPY.startsWith('workshop'));await p.reload();await w(p,1500);
  await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()});
  try{let f=p;if(s.go){await p.evaluate(g=>referentGo(g),s.go);await w(p,2200);f=fr(p,s.re)}
   await s.run(f,p);await w(p,2600);
   const st=await p.evaluate(()=>__kb());const out=[];
   for(const q of s.see){const [sel,m]=q.split('@');for(const l of await f.locator(sel).all()){const r=await l.boundingBox();if(!r||!r.height)continue;const bot=m?r.y+30:r.y+r.height;const t=r.y-st.off,bb=bot-st.off;const ok=t>=-1&&bb<=st.room+1;out.push((ok?'':'** ')+sel+' '+t.toFixed(0)+'-'+bb.toFixed(0))}}
   if(!st.up||out.some(x=>x.startsWith('**')))bad++;console.log(pn,n,JSON.stringify(st),out.join(' | '));
   if(OUT)await p.screenshot({path:`${OUT}/${pn}-${n}.png`});if(OUT)fs.writeFileSync(`${OUT}/${pn}-${n}.json`,JSON.stringify({...st,k:d.k,h:d.h}));
  if(s.keep){const r=await s.keep(p,f);if(r!==true){bad++;console.log('**',pn,n,'after:',r)}else console.log('  ',pn,n,'kept, and settled back')}
  }catch(e){bad++;console.log(pn,n,'FAIL',e.message.split('\n')[0])}
  await c.close()}}));
 await b.close();console.log(bad?'FAILED: '+bad:'nothing is covered');process.exit(bad?1:0)})();
