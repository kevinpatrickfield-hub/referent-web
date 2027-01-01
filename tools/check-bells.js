// check-bells (Dec 25): what sounds, and when. On its own, 2 bells begin and end a practice, 1 soft chime (c) marks a switch inside it. In a flow (Jan 1)
// each practice has its own, as it begins and as it ends: s arrive's bowl, k open's click, n notice's shutter, o know's bell, w become's wood blocks,
// b wonder's chimes, p a reading's water, c the soft chime inside a practice, and L, the gong, for the whole flow. 2 is a real practice's own bells inside a flow.
// Between an ending and the next beginning its name is said: those are checked apart, against the flow's own order. It also checks that no bell is still to come when a voice recording starts.
// It listens to what the page asks the audio to play, so it can't say how it sounds on a real phone. With the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-bells.js [copy] [only]
const {chromium}=require('playwright');
const COPY=process.argv[2]||'src',ONLY=process.argv[3],AT='http://localhost:8765/'+COPY;let bad=0;
const w=(p,ms)=>p.waitForTimeout(ms);
/* every strike, by its lowest or highest tone: 392 is the bell, 2352 the chime. What's asked for together is one ring */
const init=()=>{const T=top;try{T.__b=T.__b||[]}catch(e){return}
  const st=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(at){const f=this.frequency.value;if(f===392||f===2352)T.__b.push({k:f===392?'b':'c',made:Date.now(),t:Date.now()+Math.max(0,(at||0)-this.context.currentTime)*1000});return st.call(this,at)};
  /* a flow's bells are in its sound track: count those that would be heard before it's stopped */
  let RT,load=[0,{}],live=[];Object.defineProperty(window,'referentTrack',{configurable:true,get:()=>RT,set:v=>{RT=v;const {load:L,start:s,stop:x}=v;
    v.load=function(ms,o){load=[ms,o];return L.call(this,ms,o)};
    v.start=function(at,f){const ok=s.call(this,at,f),z=Date.now()-(at||0)*1000,o=load[1];if(ok&&o&&(o.at||o.ev)){live=[...(o.ev||[]).map(([t,k])=>/^say/.test(k)?{k:'say',w:k.slice(4),t:z+t*1000}:{k:KEY[k],own:1,t:z+t*1000}),...(o.soft||[]).map(t=>({k:'c',t:z+t*1000})),...(o.at||[]).map(t=>({k:'b',t:z+load[0]+t*1000}))].filter(y=>y.t>=Date.now()-60).map(y=>({...y,made:y.t,tr:1}));T.__b.push(...live)}return ok};
    v.stop=function(){live.forEach(y=>{if(y.t>Date.now())y.k='hush'});live=[];return x.call(this)}}});
  const KEY={bowl:'s',click:'k',shutter:'n',temple:'o',wood:'w',chimes:'b',pour:'p',gong:'L',soft:'c'};
  const sb=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(at){const k=this.buffer&&this.buffer.snd;if(/^say/.test(k))T.__b.push({k:'say',w:k.slice(4),made:Date.now(),t:Date.now()+Math.max(0,(at||0)-this.context.currentTime)*1000});else if(k){const t=Date.now()+Math.max(0,(at||0)-this.context.currentTime)*1000;T.__b.push({k:KEY[k],own:1,made:t,t})}return sb.apply(this,arguments)};
  const h=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(...a){T.__b.push({k:'hush',t:Date.now()});return h.apply(this,a)};
  if(window.MediaRecorder){const r=MediaRecorder.prototype.start;MediaRecorder.prototype.start=function(...a){T.__b.push({k:'rec',t:Date.now()});return r.apply(this,a)}}};
const rang=async p=>{const L=(await p.evaluate(()=>top.__b.map(x=>x.tr&&x.t>Date.now()?{...x,k:'hush'}:x))).sort((a,b)=>(a.made||a.t)-(b.made||b.t)),out=[];let last=null;
  for(const x of L){if(x.k==='hush'||x.k==='say')continue;if(x.k==='rec'){if(L.some(y=>y.made<=x.t&&y.t>x.t-200&&!L.some(h=>h.k==='hush'&&h.t>=y.made&&h.t<=x.t+5)))out.push('BELL-IN-RECORDING');continue}
    if(x.own&&x.k!=='c'){const e=out.length-1;if(last&&last.own===x.k)out[e]+=x.k;else out.push(x.k);last={own:x.k};continue}
    if(x.k==='c'){out.push('c');last=null;continue}
    if(last&&last.made&&x.made-last.made<60||last&&last.made&&last.loose&&Math.abs(x.made-last.t-1800)<250){last.n++;out[last.i]=String(last.n);last.t=x.made}else{last={n:1,made:x.made,t:x.made,loose:true,i:out.length};out.push('1')}}
  return out.join(' ')};
const said=p=>p.evaluate(()=>top.__b.filter(x=>x.k==='say'&&x.t<=Date.now()).sort((a,b)=>a.t-b.t).map(x=>x.w).join(' '));
const FRAME=u=>`<!doctype html><script>window.referentTester=1;window.referentAllOn=()=>true;localStorage.setItem('referent-home-vol','1')</script><iframe id="f" allow="microphone;camera;autoplay" style="width:390px;height:800px;border:0" src="${u}"></iframe>`;
const inFrame=async(p,u)=>{await p.route('**/__t.html',r=>r.fulfill({contentType:'text/html',body:FRAME(u)}));await p.goto(AT+'/home/__t.html');await p.waitForLoadState('load');await w(p,1500);return p.frames().find(f=>f.url().includes(u))};
const practice=(q,id,want,ms)=>({want,run:async p=>{const f=await inFrame(p,'practice.html?p='+q);await f.evaluate(id=>{cur=clone(PRAC().find(x=>x.id===id)||DEFAULTS.find(x=>x.id===id));unlock();begin()},id);
  for(let t=0;t<ms;t+=1500){await w(p,1500);await f.evaluate(()=>{const s=seq[idx];if(running&&cur.open&&s&&s.kind!=='quiet')$('dw').click()});if(await f.evaluate(()=>!running))break}await w(p,500)}});
const flow=(n,tog,want,o={})=>({want,run:async p=>{await p.goto(AT+'/flow/index.html?quick');await w(p,800);
  await p.evaluate(([n,tog,day])=>{audio();cur=st.cur=FLOWS.findIndex(f=>f.n===n);const q=pick(cur);q.tog=tog;q.day=day?1:0;begin();const b=blocks(FLOWS[cur],q.size,q.tog).b;window.__names=(day?b.slice(0,1):b).filter(x=>!(x[2]&&x[2].ask)&&SAID.includes(x[0])).map(x=>x[0]).join(' ')},[n,tog,o.day]);
  for(let i=0;i<900;i++){await w(p,500);
    const s=await p.evaluate(()=>{if($('ask').classList.contains('on'))return R.tog?'go':'talk';return running&&!R.over?'':'end'});
    if(s==='go'){await w(p,2500);await p.evaluate(()=>$('askGo').click())}
    if(s==='talk'&&!o.left){await w(p,2500);await p.evaluate(()=>$('askTalk').click());await w(p,2500);await p.evaluate(()=>$('ask').click());await w(p,600)}
    const f=p.frames().find(f=>/practice\.html/.test(f.url()));if(f&&!await p.evaluate(()=>!!(PF&&PF.classList.contains('pre'))))await f.evaluate(()=>{if(typeof running==='undefined')return;if(!running&&!window.__go){window.__go=1;cur=chosenP();unlock();toFlow({touch:1});begin()}else if(running&&cur.open)$('dw').click()}).catch(()=>{});
    if(await p.evaluate(()=>!!(running&&SEC&&SEC.wait))){await w(p,2500);await p.click('#rnext')} /* every practice waits for its start button */
    if(s==='end')break}
  await w(p,4200);{const g=await said(p),e=await p.evaluate(()=>window.__names);if(g!==e){bad++;console.log('  FAIL '+n+' names: '+g+'   wanted '+e)}else console.log('  '+n+' names: '+g)}
  if(await p.evaluate(()=>!!(running&&R.over))){await p.click('#door');await w(p,300);if(await p.evaluate(()=>running||!!st.run)){bad++;console.log('  FAIL '+n+': the door didn’t finish it')}}}});
const S={
 dwell:practice('wonder','dwell1','2 c c c c c 2',30000),
 name:practice('name','name','2 c c 2',30000),
 pour:practice('wonder','stream','2 '+'c '.repeat(9)+'2',30000),
 gaze:practice('wonder','gaze','2 2',30000),
 drift:practice('wonder','drift','2 '+'c '.repeat(29)+'2',60000),
 /* arrive and know keep their names to themselves, so these two are held with a finger */
 know:{want:'2 2',run:async p=>{await inFrame(p,'rest.html');await p.mouse.move(195,200);await p.mouse.down();await w(p,3600);await p.mouse.up();await w(p,700);await p.mouse.click(195,200);await w(p,14500)}},
 arrive:{want:'2',run:async p=>{await p.addInitScript(()=>{const d=new Date();localStorage.setItem('referent-home-arrive',JSON.stringify({seenHow:true,m61:true,start:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}))});
   const f=await inFrame(p,'arrive.html');await p.mouse.move(195,400);await p.mouse.down();await w(p,3600);await p.mouse.up();await w(p,3000);await f.evaluate(()=>referentTrack.stop());
   /* the bells that end a sit are in its sound file: find them there */
   const at=await f.evaluate(async()=>{const out=[];for(const first of [false,true]){referentTrack.prime(10e3,first);const b=new Int16Array((await(await fetch(document.querySelector('audio').src)).arrayBuffer()).slice(44)).map(x=>x/256),q=[];let e0=0;
      for(let i=0;i+551<b.length;i+=551){let m=0;for(let k=0;k<551;k++)m=Math.max(m,Math.abs(b[i+k]));if(m>e0*1.5&&m>12)q.push(+(i/11025-10).toFixed(1));e0=m}out.push(q.slice(0,4).join(' '))}return out});
   console.log('  arrive ends at (s after time is up): '+at[0]+' …   the first sit of all: '+at[1]+' …');if(!/^-?0(\.\d)? 1\.\d 1?[09]\.?\d? 11\.\d/.test(at[0])||!/^-?0(\.\d)? [23]\.?\d? [56]\.?\d? [89]\.?\d?/.test(at[1])){bad++;console.log('  FAIL the track')}}},
 'wave-alone':flow('wave',0,'L ss oo ww c c b ww c c c c c b s L'),
 'wave-two':flow('wave',1,'L ss oo ww bb ww b '+'c '.repeat(5)+'b s L'),
 'wave-three':flow('wave',3,'L ss oo ww bb ww b '+'c '.repeat(10)+'b s L'),
 'wave-four':flow('wave',4,'L ss oo ww bb ww b '+'c '.repeat(13)+'b s L'),
 'clear-alone':flow('clear',0,'L '+'b ww oo c c c '.repeat(3)+'b L'),
 'clear-two':flow('clear',1,'L b'+'b ww oo b c c c '.repeat(3)+'bb L'),
 'dissolve-three':flow('dissolve',3,'L bb ww '+[11,11,23,7,11].reduce((a,n)=>a+'b ww b '+'c '.repeat(n),'b')+'b ww b L'),
 wander:flow('wander',0,'L bb ww n L'),
 meet:flow('meet',1,'L '+Array(3).fill('b '+'c '.repeat(5)).join('b ww ')+'L'),
 between:flow('between',0,'L '+'ss kk '.repeat(6)+'s L'),
 'touch-grass':flow('touch grass',0,'L oo w c w o L'),
 'through-the-day':{want:'L oo',run:async p=>{await flow('touch grass',0,'',{day:1}).run(p)}},
 dissolve:flow('dissolve',0,null),
};
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 await Promise.all(Object.entries(S).filter(([n])=>!ONLY||n.match(ONLY)).map(async([n,s])=>{const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('  err',n,e.message)});
  await p.addInitScript(init);try{await s.run(p);const g=await rang(p),ok=s.want==null?!/BELL/.test(g):g===s.want;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+n+': '+g+(ok||s.want==null?'':'   wanted '+s.want))}catch(e){bad++;console.log('FAIL '+n+': '+e.message.split('\n')[0])}await c.close()}));
 await b.close();process.exit(bad?1:0)})();
