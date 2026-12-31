/* said (Kevin, Dec 31: "a 30-60 second recording after know that then is listened through at the end of the week"). The field test's know only.
   Once the bells of the day's sit have rung, the page asks what notice asks, "what is this?", and nothing records until "talk" is touched.
   The line under the voice fills over 30 seconds. Then it fades, and there are up to 30 more, a grace period with no clock shown (Kevin, Dec 31): a few seconds of quiet
   end it there, and at 60 it ends by itself. A touch ends it at any time. Leaving by origin's sign keeps the sit, with nothing said.
   After 7 full days the week is heard once, in the gallery (gallery.js), and again on day 28, the first and the last; then the recordings are let go. They stay on this phone.
   What's kept: J.said, this week's [{id, d, ms}]; J.hear, finished weeks; J.hid, finished weeks heard before 5.00; J.saidW, how many weeks are behind. Each one waiting or heard has its week, w (from Dec 31), for weeks.js.
   referentSaid({J, save, today, full, busy}): J() the journal, full() the full days so far, busy() is a sit running. */
window.referentSaid=o=>{
const DB='referent-workshop-ft-rest-said',MARK=30e3,MAX=60e3,QUIET=3500,GAP=1200,DEAF=1200,S=window.referentSign,INK='#f4dfba',DIM='#4c4437',MID='#847866';
const css=document.createElement('style');css.textContent=`
#said{position:absolute;inset:0;z-index:6;background:#000;opacity:0;transition:opacity 1.6s ease}#said.on{opacity:1}#said.out{transition:opacity .9s ease;opacity:0;pointer-events:none}
#said>*{position:absolute;margin:0;transition:opacity .6s ease}#said p{left:0;right:0;text-align:center;color:var(--info)}
#said .q{top:171px;font-size:16px;font-style:italic}#said .talk{left:110px;width:140px;top:286px;height:76px;font-size:21px;color:#bdab8c}#said .talk:active{color:var(--ink)}
#said .sp{left:130px;top:155px;width:100px;height:50px;overflow:visible}#said .len{top:216px;font-size:12px}
#said .ln{left:40px;right:40px;top:300px;height:1px;background:#2f2b22}#said .ln i{display:block;height:1px;width:0;background:var(--ink)}#said.grace .ln{opacity:0;transition:opacity 2.4s ease}
#said .hint{top:318px;font-size:15px;color:#bdab8c}
#said:not(.ask) :is(.q,.talk),#said:not(.rec) :is(.ln,.hint),#said.ask .sp,#said:not(.kept) .len{opacity:0;pointer-events:none}`;document.head.appendChild(css);
const stage=document.getElementById('stage'),el=document.createElement('section');
el.id='said';el.hidden=true;el.innerHTML=`<p class="q">what is this?</p><button class="talk">talk</button><svg class="sp" viewBox="-50 -25 100 50" aria-hidden="true"></svg><p class="len"></p><div class="ln"><i></i></div><p class="hint">tap when done</p>`;
stage.append(el);const $=c=>el.querySelector(c),sp=(lv,c)=>{$('.sp').innerHTML=S.speak(lv,c)};
const home=on=>{document.body.classList.toggle('busy',!on);try{parent.referentBusy(!on)}catch(e){}}; /* the corners and origin's sign: there to leave by, gone while a voice is being recorded */
const mmss=ms=>{const t=Math.max(1,Math.round(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const day=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'})};

let dbp=null;const db=()=>dbp=dbp||new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('said');r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbp=null};ok(r.result)};r.onerror=()=>{dbp=null;no(r.error)}});
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('said',m),r=f(t.objectStore('said'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})};

/* the week: when its 7th full day has been spoken for (or let be), what was said in it waits to be heard */
let mode='',askT=0,me=0;
function week(){const J=o.J(),w=Math.floor(o.full()/7);if(J.saidW==null){J.saidW=w;o.save()}
  if(w>J.saidW&&!askT&&!mode){J.saidW=w;if((J.said||[]).length){J.hear=(J.hear||[]).concat(J.said.map(x=>({...x,w})));J.said=[]}o.save()}}
function open(m){mode=m;el.className=m;el.hidden=false;void el.offsetWidth;el.classList.add('on')}
function close(){if(!mode)return;me++;mode='';el.classList.add('out');home(true);const n=me;week();setTimeout(()=>{if(n===me){el.hidden=true;el.className='';setTimeout(()=>{if(n===me)try{parent.referentWeek('rest')}catch(e){}},2400)}},950)} /* a finished week comes once the page has been itself again (gallery.js) */

/* ---- after the sit ---- */
function after(){clearTimeout(askT);askT=setTimeout(()=>{askT=0;if(o.busy()||mode)return week();sp(.08,DIM);open('ask');askDay=o.today()},6200)} /* the two bells first */
let askDay='',rec=null,st=null,meter=null,raf=0,ending=false,t0=0,top=0,spoke=false,still=0,chunks=[],deaf=0;
function shut(){cancelAnimationFrame(raf);if(meter){meter.close();meter=null}if(st){st.getTracks().forEach(t=>t.stop());st=null}}
async function talk(again){if(mode!=='ask'&&!again)return;if(!again)deaf=0;const n=++me;mode='rec';el.className='rec on';$('.ln i').style.width='0';sp(.08,DIM);
  const m=await S.micOr({deaf:deaf>=3,back:'leave it without words'});
  if(n!==me){m.st&&m.st.getTracks().forEach(t=>t.stop());return} /* left while the microphone was opening */
  if(!m.st){close();return}if(deaf>=3)deaf=0;
  st=m.st;chunks=[];top=0;spoke=ending=false;const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
  try{rec=new MediaRecorder(st,type?{mimeType:type}:undefined)}catch(e){rec=new MediaRecorder(st)}
  const mine=chunks;rec.ondataavailable=e=>{if(e.data&&e.data.size)mine.push(e.data)};rec.start(500);meter=S.meter(st);t0=still=performance.now();home(false);
  const tick=t=>{if(!rec||n!==me)return;const lv=meter.level(),at=t-t0;top=Math.max(top,lv);
    if(at>DEAF&&meter.running()&&!meter.any()){deaf++;const r=rec;rec=null;shut();try{r.stop()}catch(e){}talk(true);return} /* it opened and sends nothing: opened again (as in notice) */
    if(lv>.35){spoke=true;still=t}sp(Math.max(.08,lv),spoke?INK:DIM);$('.ln i').style.width=(100*Math.min(1,at/MARK)).toFixed(2)+'%';if(at>=MARK)el.classList.add('grace');
    if(at>=MAX||at>=MARK&&spoke&&t-still>QUIET){done();return}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
/* it's kept unless nothing was said. away: the page is being left, so nothing more is shown */
function done(away){if(!rec||ending)return;ending=true;const said=spoke||top>.06||!meter.running(),ms=Math.min(MAX,performance.now()-t0),r=rec,mine=chunks,d=askDay,n=me;rec=null;cancelAnimationFrame(raf);
  if(!said){shut();try{r.stop()}catch(e){}close();return}
  r.onstop=async()=>{shut();const b=new Blob(mine,{type:(mine[0]&&mine[0].type)||'audio/mp4'}),id=d+'-'+Date.now();
    if(b.size)try{await tx('readwrite',s=>s.put(b,id));const J=o.J();(J.said=J.said||[]).push({id,d,ms:Math.round(ms)});o.save();navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){} /* and the phone is asked not to clear it to make room */
    if(away||n!==me){week();return}
    mode='kept';$('.len').textContent=mmss(ms);sp(.5,MID);el.className='kept on';setTimeout(()=>{if(mode==='kept')close()},1800)};
  try{r.stop()}catch(e){r.onstop()}if(away)close()}

el.addEventListener('click',e=>{if(e.target.closest('.talk')){talk();return}
  if(mode==='rec'){if(rec&&performance.now()-t0>700)done()}});

/* leaving: what was said so far is kept; what was playing starts again from its beginning next time */
function away(){clearTimeout(askT);askT=0;const h=document.querySelector('.micHelp');if(h)h.remove();if(rec)done(true);else if(mode)close();else week()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(rec)done(true)});
return {after,week,away,clear:async()=>{away();const J=o.J();delete J.said;delete J.hear;delete J.hid;delete J.saidW;try{await tx('readwrite',s=>s.clear())}catch(e){}}}};
