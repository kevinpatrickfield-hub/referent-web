/* check-notice (Dec 27): notice, when an iPhone's camera or microphone says it's on and sends nothing, when the camera stops, and when it's left while
   opening; that a soft voice is kept; and that the gallery plays each voice through a player a touch has started. The faults are made up here, since only
   a real iPhone has the real ones. With the site served on :8765:
     python3 -m http.server 8765 &   then   node tools/check-notice.js [copy, src unless you name another] */
const {chromium,devices}=require('playwright');
const AT='http://localhost:8765/'+(process.argv[2]||'src')+'/home/look.html';let bad=0;
const ok=(n,v,x)=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+n+(x!==undefined?'  '+x:''))};
/* the page's own names, let out for the check */
const NAMES=['camOpen','camFix','pending','stream','video','J','$','vRec','vStream','vSpoke','micKeep'];
/* cam and mic: what each opening gives, the last for good: ok, still (on, one picture, never another), deaf (on, no sound at all), soft (a quiet voice), slow (3 s to open) */
const init=({cam,mic})=>{let h=false;Object.defineProperty(document,'hidden',{get:()=>h});window.__see=v=>{h=!v;document.dispatchEvent(new Event('visibilitychange'))};
  window.__asks=[];const nth=(a,i)=>a[Math.min(i,a.length-1)];let ci=0,mi=0;
  const pic=still=>{const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d');let n=0;const d=()=>{g.fillStyle=`hsl(${n++*7%360} 60% 50%)`;g.fillRect(0,0,640,480)};d();const s=c.captureStream(20);if(!still)setInterval(d,50);else setTimeout(d,60);return s.getVideoTracks()[0]};
  const snd=k=>{const a=new AudioContext(),o=a.createMediaStreamDestination();a.resume();if(k!=='deaf'){const f=a.createOscillator(),g=a.createGain();g.gain.value=k==='soft'?.025:.4;f.connect(g).connect(o);f.start()}return o.stream.getAudioTracks()[0]};
  navigator.mediaDevices.getUserMedia=async w=>{const v=w.video&&nth(cam,ci++),a=w.audio&&nth(mic,mi++);window.__asks.push([v,a]);if(v==='slow')await new Promise(r=>setTimeout(r,3000));const t=[];if(v)t.push(pic(v==='still'));if(a)t.push(snd(a));const s=new MediaStream(t);(window.__given=window.__given||[]).push(s);return s};
  /* a player begins only in a touch, or if a touch began it before, as on iPhone */
  let g=false;for(const e of ['click','pointerup'])window.addEventListener(e,()=>{g=true;setTimeout(()=>g=false,0)},true);
  const p=HTMLMediaElement.prototype.play;window.__played=[];HTMLMediaElement.prototype.play=function(){if(this.tagName==='AUDIO'){if(!g&&!this.__ok)return Promise.reject(new DOMException('no touch','NotAllowedError'));this.__ok=true;if(this.src.startsWith('blob:'))window.__played.push(this.src)}return p.call(this)}};
(async()=>{const b=await chromium.launch();
const open=async(cam,mic)=>{const c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage();p.on('pageerror',e=>ok('no error on the page',false,e.message));await p.addInitScript(init,{cam,mic});
  await p.route('**/look.html',async r=>{const x=await r.fetch(),t=await x.text(),k=t.lastIndexOf('render();\n}');await r.fulfill({response:x,body:t.slice(0,k)+`for(const [n,g] of Object.entries({${NAMES.map(n=>`${JSON.stringify(n)}:()=>${n}`)}}))Object.defineProperty(window,n,{get:g,configurable:true});`+t.slice(k)})});
  await p.goto(AT);await p.waitForTimeout(500);const cdp=await c.newCDPSession(p);
  p.press=async(ms,until)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:420}]});if(until)await p.waitForFunction(until,null,{timeout:15000});else await p.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  p.begin=()=>p.press(0,()=>window.camOpen);p.see=(f,ms)=>p.waitForFunction(f,null,{timeout:ms||15000}).then(()=>true,()=>false);
  p.moving=()=>p.evaluate(async()=>{const g=()=>$('vfc').getContext('2d').getImageData(9,9,1,1).data.join(),a=g();await new Promise(r=>setTimeout(r,430));return a!==g()});
  p.photo=async()=>{await p.press(0,()=>window.pending);return p.see(()=>!$('notice').hidden)};
  return p};
const jobs={
async plain(){const p=await open(['ok'],['ok']);await p.begin();ok('opens, and moves',await p.see(()=>!$('cam').hidden)&&await p.moving());await p.waitForTimeout(6000);ok('a good camera is opened once',await p.evaluate(()=>__asks.length)===1);
  ok('the hold takes the photo',await p.photo()&&await p.evaluate(()=>Object.values(J.shots).some(s=>s.id)));await p.waitForTimeout(1500);await p.tap('#nTalk');ok('the voice moves the sign',await p.see(()=>window.vSpoke,4000));ok('one question for both',await p.evaluate(()=>__asks.length)===1);
  await p.waitForTimeout(1200);await p.touchscreen.tap(195,150);ok('the voice is kept',await p.see(()=>Object.values(J.shots).some(s=>s.voice)));await p.see(()=>!window.pending);
  /* the gallery: two windows, each with that voice; the second begins with no touch of its own */
  await p.waitForTimeout(1500);await p.evaluate(()=>{const s=Object.values(J.shots)[0],c=()=>JSON.parse(JSON.stringify(s)),k=Object.keys(J.shots)[0];J.gals=[{keys:[k,k+'#2'],shots:{[k]:c(),[k+'#2']:Object.assign(c(),{voice:{...s.voice}})},old:1}];render()});
  await p.evaluate(()=>{const G=J.gals[0];/* the first window is deleted once it's passed, so the second has its own copy */return new Promise(r=>{const q=indexedDB.databases().then(async d=>{for(const {name} of d){const o=await new Promise(z=>{const x=indexedDB.open(name);x.onsuccess=()=>z(x.result)});for(const st of o.objectStoreNames){const S=o.transaction(st,'readwrite').objectStore(st),key=G.shots[G.keys[1]].voice.id,g=S.get(key);await new Promise(z=>{g.onsuccess=()=>{if(g.result){S.keyPath?S.put({...g.result,[S.keyPath]:key+'b'}):S.put(g.result,key+'b')}z()}})}o.close()}G.shots[G.keys[1]].voice.id+='b';r()})})});
  await p.tap('#gals button',{force:true});ok('the gallery plays the first voice',await p.see(()=>__played.length>=1));ok('and the next by itself',await p.see(()=>__played.length>=2,20000));await p.context().close()},
async still(){const p=await open(['still','ok'],['ok']);await p.begin();ok('a still picture comes back to life by itself',await p.see(()=>__asks.length===2&&!$('cam').hidden&&!camFix,20000)&&await p.moving());
  ok('the first camera was let go',await p.evaluate(()=>__given[0].getTracks().every(t=>t.readyState==='ended')));ok('and the photo is taken',await p.photo()&&await p.evaluate(()=>Object.values(J.shots).some(s=>s.id)));await p.context().close()},
async stops(){const p=await open(['ok'],['ok']);await p.begin();await p.see(()=>!$('cam').hidden);await p.waitForTimeout(800);await p.evaluate(()=>stream.getTracks().forEach(t=>t.stop()));ok('a camera that stops is opened again',await p.see(()=>__asks.length===2&&!camFix)&&await p.moving());
  await p.waitForTimeout(5000);await p.evaluate(()=>video.pause());await p.waitForTimeout(3500);ok('a paused picture only starts again',await p.moving()&&await p.evaluate(()=>__asks.length)===2);await p.context().close()},
async left(){const p=await open(['slow','ok'],['ok']);await p.begin();await p.waitForTimeout(400);await p.evaluate(()=>{__see(false);__see(true)});await p.waitForTimeout(4000);
  ok('left while opening: it doesn\'t come back by itself',await p.evaluate(()=>$('cam').hidden&&!stream&&!camOpen&&__given[0].getTracks().every(t=>t.readyState==='ended')&&!Object.keys(J.shots).length));
  await p.begin();ok('and a hold opens it',await p.see(()=>!$('cam').hidden)&&await p.moving()&&await p.photo());await p.context().close()},
async deaf(){const p=await open(['ok'],['deaf','ok']);await p.begin();await p.see(()=>!$('cam').hidden);await p.photo();await p.waitForTimeout(1500);await p.tap('#nTalk');ok('a deaf microphone is opened again, and hears',await p.see(()=>window.vSpoke,8000));
  await p.waitForTimeout(1000);await p.touchscreen.tap(195,150);ok('and that voice is kept',await p.see(()=>Object.values(J.shots).some(s=>s.voice)));await p.context().close()},
async deafer(){const p=await open(['ok'],['deaf']);await p.begin();await p.see(()=>!$('cam').hidden);await p.photo();await p.waitForTimeout(1500);await p.tap('#nTalk');ok('still deaf: the page says so',await p.see(()=>document.querySelector('.micHelp'),12000),await p.evaluate(()=>(document.querySelector('.micHelp')||{}).innerText).then(t=>JSON.stringify(t)));
  await p.waitForTimeout(500);await p.tap('.micHelp [data-w=write]');ok('and it can be written',await p.see(()=>!$('nIn').hidden));await p.context().close()},
async soft(){const p=await open(['ok'],['soft']);await p.begin();await p.see(()=>!$('cam').hidden);await p.photo();await p.waitForTimeout(1500);await p.tap('#nTalk');await p.see(()=>window.vRec);await p.waitForTimeout(2500);await p.touchscreen.tap(195,150);ok('a soft voice is kept',await p.see(()=>Object.values(J.shots).some(s=>s.voice),4000));await p.context().close()}};
await Promise.all(Object.entries(jobs).map(([n,j])=>j().catch(e=>ok(n,false,e.message.split('\n')[0]))));
await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0)})();
