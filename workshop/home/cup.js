/* the cup (Kevin, Dec 23): the weekly talk. Kevin records it in the field guide and it comes out on its Sunday, at 6 in the evening (referent-light, droplet/src/talks.js).
   Full: a talk is waiting. Touch anywhere but the cup and it plays, once; the water goes down as it does, and moves with the voice. Touch again to rest;
   leaving partway keeps your place. A talk begins with one arrive (Kevin, Dec 24): the first touch opens arrive for one sit, and after its bell the talk
   begins by itself. Going on after a rest doesn't ask again. The waiting talk's own sign is on the front of the cup. Once heard, the cup is empty until the next. Talks that weren't heard wait, the oldest first.
   What leaves the phone: only the asking for the talk. No one is told who has heard it.
   For home: referentCup.state() 'full' or 'empty', next() when the next comes out (or null), open(), busy(), and the event 'referent-cup' when any of it changes.
   Saved here (referent-home-cup): which talks were heard, which one is waiting on its sit (due) or has had it (sat), the place in one partly heard, and the last list the service gave. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-cup',COPY=K.split('-')[1],RATE=24000,PART=240000;
/* a talk comes out at 6 on Sunday evening by this phone's own clock, so the service is told which clock that is */
const ZONE=(()=>{try{return '&zone='+encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone||'')}catch(e){return ''}})();
let S={heard:{},at:{},sat:{},due:null,talks:[],next:null};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
let off=0,told='',timer=0,failed=false;const now=()=>Date.now()+off;
const waiting=()=>S.talks.find(t=>!S.heard[t.take])||null,next=()=>S.next&&S.next.at>now()?S.next.at:null;
function tell(){const s=state()+(next()||'');if(s===told)return;told=s;dispatchEvent(new Event('referent-cup'))}
const state=()=>waiting()?'full':'empty';
async function poll(){try{const r=await fetch(SERVER+'/talks/out?copy='+COPY+ZONE,{cache:'no-store'});if(!r.ok)throw r;const j=await r.json();off=j.now-Date.now();S.talks=j.talks;S.next=j.next;failed=false;
    for(const k in S.at)if(!j.talks.some(t=>t.take===k))delete S.at[k];for(const k in S.sat)if(!j.talks.some(t=>t.take===k))delete S.sat[k];save()}catch(e){failed=true}
  tell();if(shown()&&!cur&&!hold)look();clearTimeout(timer);const n=next();timer=setTimeout(poll,Math.max(2e3,Math.min(n?n-now()+1500:1/0,10*6e4)))}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){poll();if(cur&&cur.on)wake(true)}});

/* ---- the page ---- */
const E=document.createElement('section');E.id='cup';E.setAttribute('aria-label','cup');
E.innerHTML=`<canvas aria-hidden="true"></canvas><p class="ln" aria-live="polite"></p><span class="nm">cup</span><button class="ast" aria-label="back">${referentSign.svg('origin','#9a9a9a')}</button>`;
const css=document.createElement('style');css.textContent=`#cup{position:fixed;left:0;right:0;top:0;height:var(--sh,100%);z-index:30;background:#000;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s ease,visibility 0s .6s;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#cup.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .6s ease}#cup canvas{position:absolute;left:0;top:var(--dn,0px);width:100%;height:100%}
#cup .ln{position:absolute;left:30px;right:30px;top:calc(66% + var(--dn,0px));margin:0;text-align:center;font-size:16px;line-height:1.5;color:#918e8a;transition:opacity .6s ease}
#cup .nm{position:absolute;left:0;bottom:var(--sb,0px);height:54px;padding-left:14px;display:flex;align-items:center;transform:scale(var(--k,1));transform-origin:0 100%;font-size:12px;color:#8a8784}
#cup .ast{position:absolute;right:0;bottom:var(--sb,0px);width:58px;height:54px;padding:0;display:flex;align-items:center;justify-content:center;transform:scale(var(--k,1));transform-origin:100% 100%;background:none;border:0;cursor:pointer}#cup .ast svg{display:block;width:30px;height:30px;overflow:visible} /* the corners stand exactly where home's do (#bk, #out), so nothing shifts between arrive and the cup */`;
const ln=E.querySelector('.ln');let C=null,raf=0,last=0,level=0,dim=0,lt=0;
const shown=()=>E.classList.contains('on');
function line(x){if(ln.dataset.t===x)return;ln.dataset.t=x;clearTimeout(lt);if(!ln.textContent){ln.textContent=x;ln.style.opacity=1;return}ln.style.opacity=0;lt=setTimeout(()=>{ln.textContent=x;ln.style.opacity=1},600)}
const when=at=>{const d=new Date(at);if(d.toDateString()===new Date(now()).toDateString())return d.toLocaleTimeString('en-US',{hour:'numeric',minute:d.getMinutes()?'2-digit':undefined}).toLowerCase().replace(/\s/g,'');const far=at-now()>6*864e5;return d.toLocaleDateString('en-US',far?{weekday:'long',month:'long',day:'numeric'}:{weekday:'long'}).toLowerCase()};
function look(end){const t=waiting(),n=next();line(end||!t?(n?'until '+when(n):failed&&!S.talks.length?'can’t reach it right now':end?'':'the next one isn’t set yet'):S.at[t.take]?'touch anywhere to go on':'touch anywhere to listen. it plays once.')}
const left=()=>{if(over)return 0;const t=cur?cur.t:waiting();return t?1-Math.min(1,(cur?place():S.at[t.take]||0)/t.samples):0};
function frame(n){if(!shown())return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||0);last=n;level+=(left()-level)*(1-Math.exp(-dt/.6));dim*=Math.exp(-dt/.5);const t=over?null:cur?cur.t:waiting();C.face(t?t.lesson:0);C.draw(level<.002?0:level,cur&&cur.on?cur.P.level():0,dt,{dim})}
function open(){if(shown())return;if(!C)C=referentCupWater(E.querySelector('canvas'));C.size();over=false;level=left();ln.textContent='';ln.dataset.t='';if(!hold)look();E.classList.add('on');cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);poll()}
function close(){stop();drop();E.classList.remove('on');tell()}
E.querySelector('.ast').onclick=e=>{e.stopPropagation();close()};
E.onclick=e=>{if(C.on(e.clientX,e.clientY)){dim=1;return}if(cur)cur.on?rest():go();else if(!over&&!hold&&waiting())begin(waiting())}; /* the cup is never the button: touching it only dims it */

/* ---- the talk: heard once, in order, from where you left it ---- */
let cur=null,over=false,wl=null;
/* one arrive first. Home opens it (referentCupSit), and arrive tells home when the sit is done. The sound is made now, on the touch, as iPhone requires, and waits through the sit */
let ready=null,hold=false;const drop=()=>{if(ready){ready.close();ready=null}};
function begin(t){if(S.sat[t.take]||S.at[t.take]||!window.referentCupSit){play(t);return}
  if(!referentCupSit())return;drop();ready=referentVoice.player();S.due=t.take;save();hold=true;line('');setTimeout(()=>{hold=false;E.classList.remove('on')},700)}
/* back from arrive: with the sit done, the talk begins; without it, the cup is as it was */
function sat(){if(S.due){S.sat[S.due]=1;S.due=null;save()}}
/* home, from the sit, without coming back here */
function leave(){S.due=null;save();drop();hold=false}
function back(){const t=waiting(),go=t&&S.sat[t.take];S.due=null;save();if(!go)drop();hold=!!go;open();if(go)setTimeout(()=>{hold=false;if(shown()&&!cur)play(t)},1500)}
async function wake(on){try{if(on){if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}else if(wl){const w=wl;wl=null;await w.release()}}catch(e){}}
const place=()=>cur?Math.max(cur.from,cur.fed-cur.P.ahead()*RATE):0;
function keep(){if(cur&&!over){S.at[cur.t.take]=Math.floor(place());save()}}
function go(){cur.on=true;cur.P.ctx.resume();wake(true);line('')}
function rest(){cur.on=false;cur.P.ctx.suspend();wake(false);keep();line('touch anywhere to go on')}
function stop(){if(!cur)return;keep();const c=cur;cur=null;clearInterval(c.timer);c.P.close();wake(false)}
function play(t){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){} /* so it's heard with the phone on silent */
  const from=Math.max(0,Math.floor((S.at[t.take]||0)-(S.at[t.take]?2*RATE:0))),c=cur={t,from,fed:from,P:ready||referentVoice.player(),on:true,ticks:0,dry:0,still:0};ready=null;wake(true);line('');let getting=false; /* a couple of seconds again, after a pause */
  c.timer=setInterval(async()=>{if(cur!==c)return;if(++c.ticks%10===0)keep();
    if(c.on&&c.P.ctx.state!=='running'){if(++c.still>8){c.still=0;rest()}return}c.still=0; /* a call, or the phone put the sound away */
    const a=c.P.ahead();if(c.fed>=t.samples){if(a<.05)end(c);return}
    if(c.on&&a<.05){if(++c.dry===16)line('finding the connection again')}else if(c.dry){c.dry=0;if(c.on)line('')}
    if(getting||a>40)return;getting=true;const n=Math.floor(c.fed/PART);
    try{const r=await fetch(SERVER+'/talks/hear/'+t.take+'/'+n+'?'+ZONE,{cache:'no-store'});if(r.status===404){if(cur===c){S.talks=S.talks.filter(x=>x!==t);stop();delete S.at[t.take];save();poll()}return}if(!r.ok)throw r;
      const b=new Uint8Array(await r.arrayBuffer()).subarray(c.fed-n*PART);if(cur!==c)return;if(!b.length)throw r;for(let i=0;i<b.length;i+=RATE)c.P.push(b.subarray(i,i+RATE),.25);c.fed+=b.length}
    catch(e){await new Promise(z=>setTimeout(z,1500))}finally{getting=false}},200)}
function end(c){over=true;S.heard[c.t.take]=1;delete S.at[c.t.take];delete S.sat[c.t.take];save();stop();tell();look(true);poll()}

document.head.append(css);document.body.append(E);poll();
window.referentCup={state,next,open,close,sat,back,leave,due:()=>!!S.due,busy:()=>shown(),reset(){stop();drop();S={heard:{},at:{},sat:{},due:null,talks:S.talks,next:S.next};save();tell()}};
if(new URLSearchParams(location.search).has('cup'))open(); /* to try it before home has its cup: home/?cup */
})();
