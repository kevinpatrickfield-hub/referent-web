/* the cup (Kevin, Dec 23): the weekly talk. Kevin records it in the field guide and it comes out on its Sunday, at 6 in the evening (referent-light, droplet/src/talks.js).
   Full: a talk is waiting. Touch anywhere but the cup and it plays; the water goes down as it does, and moves with the voice. Touch again to rest;
   leaving partway keeps your place. A talk begins with one arrive (Kevin, Dec 24): the first touch opens arrive for one sit, and after its bell the talk
   begins by itself. Going on after a rest doesn't ask again. The waiting talk's own sign is on the front of the cup. Once heard to the end, the cup empties and says when the next talk opens.
   A talk has its week (Kevin, Dec 25): once heard, it's under the cup as week 1 talk, to hear again as often as they like, and it's gone when the next one comes out;
   going back to it asks for no arrive. In the last two days a small line says so. A talk that wasn't heard waits in the cup, the oldest first, and goes once it's heard to the end.
   Only what's shown here goes: the service and the field guide keep every recording.
   A droplet's talk, once Kevin puts it in the cup, is under it too, for everyone, as drop no.1 talk (Kevin, Dec 25); it never fills the cup.
   It has its week as well: it goes on the Sunday after, at 6, from whoever was there or has heard it to the end, and waits for anyone else.
   readings (Kevin, Dec 31): five by Samaneri Jayasāra (readings.js), always there, under the word at the bottom. Touch one and it's poured: the cup fills, and empties
   as it's read. Touch again to rest, and it keeps its place. It asks for no arrive, and never changes which talk is waiting.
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
async function poll(){try{const r=await fetch(SERVER+'/talks/out?copy='+COPY+ZONE,{cache:'no-store'});if(!r.ok)throw r;const j=await r.json();off=j.now-Date.now();S.talks=j.talks;S.next=j.next;S.drops=(j.drops||[]).map(d=>({...d,drop:true,lesson:10}));failed=false;const all=S.talks.concat(S.drops);
    for(const k in S.at)if(!all.some(t=>t.take===k))delete S.at[k];for(const k in S.sat)if(!j.talks.some(t=>t.take===k))delete S.sat[k];save()}catch(e){failed=true}
  tell();if(shown()&&!cur&&!hold)look();clearTimeout(timer);const n=Math.min(...[next(),...(S.drops||[]).map(ends)].filter(x=>x>now()));timer=setTimeout(poll,Math.max(2e3,Math.min(n-now()+1500,10*6e4)))}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){poll();if(cur&&cur.on)wake(true)}});

/* ---- the page ---- */
const E=document.createElement('section');E.id='cup';E.setAttribute('aria-label','cup');
E.innerHTML=`<canvas aria-hidden="true"></canvas><p class="ln" aria-live="polite"></p><div class="wk"></div><button class="rdg">readings</button><div class="rl" role="dialog" aria-label="readings"></div><button class="nm" aria-label="about the cup">cup</button><button class="ast" aria-label="back">${referentSign.svg('origin','#9f917a')}</button>`;
const css=document.createElement('style');css.textContent=`#cup{position:fixed;left:0;right:0;top:0;height:var(--sh,100%);z-index:30;background:#000;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s ease,visibility 0s .6s;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#cup.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .6s ease}#cup canvas{position:absolute;left:0;top:var(--dn,0px);width:100%;height:100%}
#cup .ln{position:absolute;left:30px;right:30px;top:calc(66% + var(--dn,0px));margin:0;text-align:center;font-size:16px;line-height:1.5;color:#95866e;transition:opacity .6s ease}
#cup .ln{white-space:pre-line}#cup .wk{position:absolute;left:24px;right:24px;bottom:calc(var(--sb,0px) + 58px);display:grid;justify-content:center;justify-items:center;opacity:0;pointer-events:none;transition:opacity .6s ease}#cup .wk.on{opacity:1;pointer-events:auto}#cup .wk button{background:none;border:0;padding:0 12px;min-height:40px;font:inherit;font-size:16px;color:#f4dfba;cursor:pointer;white-space:nowrap}#cup .wk.m button{min-height:32px;font-size:14.5px;padding:0 6px;min-width:62px}#cup .wk .tw{grid-column:1/-1}#cup .wk small{display:block;margin:2px 0 9px;font-size:13px;color:#95866e}
@media(max-height:700px){#cup .ln{top:calc(62% + var(--dn,0px));font-size:15px}#cup .wk button,#cup .wk.m button{min-height:28px}#cup .wk small{display:inline;margin:0 0 0 8px}}
#cup .nm{background:none;border:0;padding:0 14px;cursor:pointer;font-family:inherit;position:absolute;left:0;bottom:var(--sb,0px);height:54px;display:flex;align-items:center;transform:scale(var(--k,1));transform-origin:0 100%;font-size:12px;color:#8e7f69}
#cup .ast{position:absolute;right:0;bottom:var(--sb,0px);width:58px;height:54px;padding:0;display:flex;align-items:center;justify-content:center;transform:scale(var(--k,1));transform-origin:100% 100%;background:none;border:0;cursor:pointer}#cup .ast svg{display:block;width:30px;height:30px;overflow:visible} 
#cup .rdg{position:absolute;left:50%;bottom:var(--sb,0px);height:54px;padding:0 22px;transform:translateX(-50%) scale(var(--k,1));transform-origin:50% 100%;background:none;border:0;font:inherit;font-size:14px;color:#f4dfba;cursor:pointer;transition:opacity .6s ease}#cup.rd .rdg,#cup.rl_ .rdg{opacity:0;pointer-events:none}
#cup canvas{transition:opacity .6s ease}#cup.rl_ canvas,#cup.rl_ .ln,#cup.rl_ .wk{opacity:0!important;pointer-events:none}
#cup .rl{position:absolute;left:0;right:0;top:calc(var(--st,0px) + 8px);bottom:calc(var(--sb,0px) + 58px);display:flex;flex-direction:column;justify-content:center;padding:0 38px;opacity:0;visibility:hidden;transition:opacity .6s ease,visibility 0s .6s}#cup.rl_ .rl{opacity:1;visibility:visible;transition:opacity .6s ease}
#cup .rl button{display:flex;justify-content:space-between;align-items:baseline;gap:12px;width:100%;padding:min(14px,1.7vh) 0;background:none;border:0;font:inherit;text-align:left;cursor:pointer}#cup .rl b{display:block;font-weight:400;font-size:18px;color:#f4dfba}#cup .rl i{font-style:normal;font-size:13.5px;line-height:1.8;color:#95866e;white-space:nowrap}#cup .rl p{margin:min(26px,3vh) 0 0;font-size:13px;line-height:1.6;color:#95866e}
@media(max-width:350px){#cup .rl{padding:0 26px}#cup .rl b{font-size:16px}#cup .rl i{font-size:12.5px}}
#cup .ln b{font-weight:400;color:#f4dfba} /* the corners stand exactly where home's do (#bk, #out), so nothing shifts between arrive and the cup */`;
const ln=E.querySelector('.ln');let C=null,raf=0,last=0,level=0,dim=0,lt=0;
const shown=()=>E.classList.contains('on');
function line(x){if(ln.dataset.t===x)return;ln.dataset.t=x;clearTimeout(lt);if(!ln.textContent){ln.textContent=x;ln.style.opacity=1;return}ln.style.opacity=0;lt=setTimeout(()=>{ln.textContent=x;if(rd&&rd.on&&x)ln.innerHTML='<b></b>\n'+rd.x.by,ln.firstChild.textContent=rd.x.t;ln.style.opacity=1},600)}
const when=at=>{const d=new Date(at);return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+', '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:d.getMinutes()?'2-digit':undefined}).toLowerCase().replace(/\s/g,'')}; /* always the date and the time (Kevin, Dec 24) */
/* under the cup: this week's talk once it's heard, by its week, counted from the first talk's Sunday, and the drops'. Past 3 in all, the drops are only drop 4, in rows */
const wk=E.querySelector('.wk'),week=t=>Math.round((Date.parse(t.day)-Date.parse(S.talks[0].day))/6048e5)+1;
const SOON=2*864e5,latest=t=>t===S.talks[S.talks.length-1];
/* a drop's talk leaves on a Sunday at 6 too, the first one six days or more after it (a drop on Sunday morning isn't gone that evening) */
const ends=t=>{const d=new Date(t.at+6*864e5);if(d.getHours()>=18)d.setDate(d.getDate()+1);d.setHours(18,0,0,0);d.setDate(d.getDate()+(7-d.getDay())%7);return d.getTime()};
const heard=t=>!!S.heard[t.take]||!!(t.drop&&window.referentDrop&&referentDrop.been(t.at)); /* whoever was there has heard it */
const here=t=>!heard(t)||(t.drop?ends(t)>now():latest(t)); /* here: waiting to be heard, or still in its week */
function weeks(){const h=cur||hold||rd?[]:S.talks.filter(t=>S.heard[t.take]&&here(t)).concat((S.drops||[]).filter(here)),m=h.length>3;
  const until=t=>{const e=!heard(t)?null:t.drop?ends(t):next();return e&&e-now()<SOON?'here until '+new Date(e).toLocaleDateString('en-US',{weekday:'long'}):''},x=h.map(t=>({t,u:until(t)}));if(m&&h.length>6)x.forEach(o=>{if(o.t.drop)o.u=''}); /* no room for it with that many */
  wk.classList.toggle('on',!!h.length);if(!h.length)return;const k=x.map(o=>o.t.take+o.u).join();if(wk.dataset.k===k)return;wk.dataset.k=k;const wide=o=>!o.t.drop||!!o.u,d=x.filter(o=>!wide(o)).length;
  wk.classList.toggle('m',m);wk.style.gridTemplateColumns=`repeat(${m?d===4||d>6?4:3:1},auto)`;wk.innerHTML='';x.sort((a,b)=>wide(b)-wide(a)).forEach(o=>{const {t,u}=o,b=document.createElement('button');b.textContent=t.drop?(m&&!u?'drop '+t.no:'drop no.'+t.no+' talk'):'week '+week(t)+' talk';if(wide(o))b.className='tw';if(u){const s=document.createElement('small');s.textContent=u;b.append(s)}
    b.setAttribute('aria-label',(t.drop?'hear the talk from drop no.'+t.no:'hear week '+week(t)+' talk again')+(u?', '+u:''));b.onclick=e=>{e.stopPropagation();if(cur||hold)return;over=false;play(t);weeks()};wk.append(b)})}
function look(end){const t=waiting(),n=next();weeks();if(end&&t){line('');return}line(!t?(n?'next talk will open\n'+when(n):failed&&!S.talks.length?'can’t reach it right now':S.talks.length?'':'the next one isn’t set yet'):S.at[t.take]?'touch anywhere to go on':'touch anywhere to listen')}
const left=()=>{if(rd)return rd.end?0:Math.max(0,1-referentReadings.at()/(rd.x.s+referentReadings.LEAD));if(over)return 0;const t=cur?cur.t:waiting();return t?1-Math.min(1,(cur?place():S.at[t.take]||0)/t.samples):0};
function frame(n){if(!shown())return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000||0);last=n;level+=(left()-level)*(1-Math.exp(-dt/.6));dim*=Math.exp(-dt/.5);const t=over||rd?null:cur?cur.t:waiting();C.face(t?t.lesson:0);C.draw(level<.002?0:level,rd&&rd.on&&!rd.end?.22+.12*Math.sin(n/700)*Math.sin(n/310):cur&&cur.on?cur.P.level():0,dt,{dim})}
function open(){if(shown())return;if(!C)C=referentCupWater(E.querySelector('canvas'));C.size();over=false;level=left();ln.textContent='';ln.dataset.t='';if(!hold)look();E.classList.add('on');cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);poll()}
function close(){stop();readEnd();list(false);drop();E.classList.remove('on');tell()}
E.querySelector('.nm').onclick=e=>{e.stopPropagation();if(hold)return;if(E.classList.contains('rl_')){list(false);look();return}if(rd){readEnd();list(true);return}window.referentLesson('cup');setTimeout(close,700)}; /* its about page, as every practice's word opens its own */
E.querySelector('.ast').onclick=e=>{e.stopPropagation();close()};
E.onclick=e=>{if(C.on(e.clientX,e.clientY)){dim=1;return}if(E.classList.contains('rl_'))return;if(rd){if(!rd.end)rd.on?readRest():read(rd.x);return}if(cur)cur.on?rest():go();else if(!over&&!hold&&waiting())begin(waiting())}; /* the cup is never the button: touching it only dims it */

/* ---- readings: the list, and one being heard. S.rat: the place in each one partly heard ---- */
let rd=null;const RL=E.querySelector('.rl');
RL.innerHTML=referentReadings.LIST.map(x=>`<button data-id="${x.id}"><span><b>${x.t}</b><i>#${x.n} · ${x.by}</i></span><i>${Math.round(x.s/60)} min</i></button>`).join('')+'<p>read by Samaneri Jayasāra<br>Wisdom of the Masters</p>';
const list=on=>E.classList.toggle('rl_',on);
E.querySelector('.rdg').onclick=e=>{e.stopPropagation();if(hold)return;rest_();list(true)};
const rest_=()=>{if(cur){stop();look()}}; /* a talk under way keeps its place */
RL.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(b){list(false);read(referentReadings.get(b.dataset.id))}};
const readKeep=()=>{if(rd&&!rd.end){(S.rat=S.rat||{})[rd.x.id]=Math.floor(referentReadings.at());save()}};
function read(x){const a=referentReadings.el(),at=rd&&rd.x===x?referentReadings.at():((S.rat||{})[x.id]||0),me=rd={x,on:true,end:false,n:0};over=false;E.classList.add('rd');ln.dataset.t='';line(x.t+' '+x.by);weeks();wake(true);
  a.onended=()=>{if(rd!==me)return;rd.end=true;rd.on=false;if(S.rat)delete S.rat[x.id];save();wake(false);line('');setTimeout(()=>{if(rd!==me)return;readEnd();if(shown())look()},4000)};
  a.onpause=()=>{if(rd===me&&me.on&&!a.ended)readRest()}; /* a call, or the phone put the sound away */
  a.ontimeupdate=()=>{if(rd===me&&++me.n%20===0)readKeep()};
  referentReadings.say(x.id,at>4?Math.max(4,at-(at>8?2:0)):4,()=>{if(rd!==me)return;me.on=false;wake(false);line('can’t reach it right now')})} /* most of the silence at its start is for flows */
function readRest(){readKeep();rd.on=false;referentReadings.stop();wake(false);line('touch anywhere to go on')}
function readEnd(){if(!rd)return;readKeep();rd=null;referentReadings.stop();wake(false);E.classList.remove('rd')}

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
  const from=Math.max(0,Math.floor((S.at[t.take]||0)-(S.at[t.take]?2*RATE:0))),c=cur={t,from,fed:from,P:ready||referentVoice.player(),on:true,ticks:0,dry:0,still:0};ready=null;wake(true);line('');weeks();let getting=false; /* a couple of seconds again, after a pause */
  c.timer=setInterval(async()=>{if(cur!==c)return;if(++c.ticks%10===0)keep();
    if(c.on&&c.P.ctx.state!=='running'){if(++c.still>8){c.still=0;rest()}return}c.still=0; /* a call, or the phone put the sound away */
    const a=c.P.ahead();if(c.fed>=t.samples){if(a<.05)end(c);return}
    if(c.on&&a<.05){if(++c.dry===16)line('finding the connection again')}else if(c.dry){c.dry=0;if(c.on)line('')}
    if(getting||a>40)return;getting=true;const n=Math.floor(c.fed/PART);
    try{const r=await fetch(SERVER+(t.drop?'/live/hear/':'/talks/hear/')+t.take+'/'+n+'?'+ZONE,{cache:'no-store'});if(r.status===404){if(cur===c){S.talks=S.talks.filter(x=>x!==t);stop();delete S.at[t.take];save();poll()}return}if(!r.ok)throw r;
      const b=new Uint8Array(await r.arrayBuffer()).subarray(c.fed-n*PART);if(cur!==c)return;if(!b.length)throw r;for(let i=0;i<b.length;i+=RATE)c.P.push(b.subarray(i,i+RATE),.25);c.fed+=b.length}
    catch(e){await new Promise(z=>setTimeout(z,1500))}finally{getting=false}},200)}
function end(c){over=true;S.heard[c.t.take]=1;delete S.at[c.t.take];delete S.sat[c.t.take];save();stop();tell();look(true);poll();
  if(waiting())setTimeout(()=>{if(!over||cur||!shown())return;over=false;look()},4000)} /* another one waiting: the cup stands empty a moment, then fills with it */

document.head.append(css);document.body.append(E);poll();
/* a lesson's own talk, once it's out: for witness's page. One already heard plays at once; otherwise the cup opens on whichever is waiting, so they're heard in order. Once it's gone from the cup, it's gone from there too */
const talk=l=>S.talks.filter(t=>t.lesson===l&&here(t)).pop();
function hear(l){const t=talk(l);if(!t||cur||hold)return;open();if(S.heard[t.take]){over=false;play(t);weeks()}}
window.referentCup={state,next,has:l=>!!talk(l),hear,open,close,sat,back,leave,due:()=>!!S.due,busy:()=>shown(),reset(){stop();readEnd();drop();S={heard:{},at:{},sat:{},due:null,talks:S.talks,next:S.next};save();tell()}};
if(new URLSearchParams(location.search).has('cup'))open(); /* to try it before home has its cup: home/?cup */
})();
