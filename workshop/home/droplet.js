/* droplet (Kevin, Dec 22): the live Sunday, 8am, 40 minutes. 8:00 the doors open: one arrive, then your name,
   said once. 8:10 one sit, on one clock, so everyone ends together. 8:20 the talk, 8:30 questions, 8:40 the end. Someone
   who comes during the sit goes straight into what's left of it. The door closes at 8:20; after the end it can be heard
   once more that day, with the same sit first, alone. Both count. No notifications: only a quiet countdown on home.
   What leaves the phone: "drop in" adds one to a count, your name is heard once by whoever is there and never stored,
   and a typed question goes to Kevin alone, unsigned (Kevin may show one to everyone). The service keeps the talk and the questions 24 hours.
   Saved here: which Sundays you chose, which you completed, and a random number made for each Sunday. */
(function(){
/* the service's address. Until it's set, no one sees a droplet they can't join */
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'';
const K='referent-workshop-droplet',NEAR=7*864e5,WHO='Kevin',DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let S={in:{},id:{},done:{},later:{},named:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
let E={free:()=>true,open:()=>true,left(){}},N={next:null,later:null},off=0,asked=false,went={};
const now=()=>Date.now()+off,sign=(c,cl)=>referentSign.svg('droplet',c||'#faf9f6',cl);
const hm=t=>{const d=new Date(t),h=d.getHours()%12||12,m=d.getMinutes();return h+(m?':'+String(m).padStart(2,'0'):'')+(d.getHours()<12?'am':'pm')};
const myId=key=>{if(!S.id[key]){const b=crypto.getRandomValues(new Uint8Array(12));S.id[key]=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');save()}return S.id[key]};
const phase=(s,t)=>{const x=t-s.at,p=s.plan;return x<0?'before':x<p.sit?'doors':x<p.talk?'sit':x<p.ask?'talk':'ask'};
const inside=key=>!!(S.went&&S.went[key]); /* was in the room this Sunday, so may come back in */
const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};

/* ---- the plan, from the service, with its clock ---- */
let polling=null;
function poll(){if(!SERVER)return Promise.resolve();if(polling)return polling;const t0=Date.now();
  return polling=fetch(SERVER+'/next'+(S.re?'?rehearsal':''),{cache:'no-store'}).then(r=>r.json()).then(j=>{off=j.now-(t0+Date.now())/2;N={next:j.next,later:j.later};asked=true;tidy();top();auto()}).catch(()=>{}).then(()=>{polling=null})}
function tidy(){const old=Date.now()-3*864e5,keep=k=>N.next&&N.next.key===k||N.later&&N.later.key===k||Date.parse(k)>old||(/^r/.test(k)&&+k.slice(1)>old);
  for(const m of ['in','id','later','named','went'])for(const k in S[m]||{})if(!keep(k))delete S[m][k];save()} /* the random numbers go after a few days; what's completed stays */

/* ---- home: a quiet countdown, once you've chosen to drop in; before that, the droplet in the corner when one is near ---- */
const T=document.createElement('button');T.id='drT';T.hidden=true;T.setAttribute('aria-label','droplet');
function away(at){const l=at-now(),d=Math.round((new Date(at).setHours(0,0,0,0)-new Date(now()).setHours(0,0,0,0))/864e5);
  if(d>1)return 'in '+d+' days';if(l>12*36e5&&d===1)return 'tomorrow';const m=Math.ceil(l/6e4);if(m>90)return 'in '+Math.round(m/60)+' hours';return 'in '+Math.max(1,m)+' min'}
function top(){let text='',corner=false;const s=N.next,l=N.later;
  if(E.open()||S.re){const ph=s&&phase(s,now());
    if(s&&ph!=='before'&&(ph==='doors'||ph==='sit'||inside(s.key)))text='the doors are open';
    else if(l&&!S.done[l.key]&&now()<l.until&&!(s&&S.in[s.key]&&s.at-now()<36e5))text='listen';
    else if(s&&ph==='before'&&S.in[s.key])text=away(s.at);
    else if(s&&ph==='before'&&s.at-now()<NEAR){text=DAY[new Date(s.at).getDay()].slice(0,3).toLowerCase()+' '+hm(s.at);corner=true}}
  T.hidden=!text;T.className=corner?'corner':'';if(T.dataset.t!==text+corner){T.dataset.t=text+corner;T.innerHTML=sign('#8a8784')+`<span>${text}</span>`}}

/* ---- the screens ---- */
const D=document.createElement('section');D.id='dr';D.setAttribute('aria-label','droplet');
D.innerHTML=`<div class="b"></div><button class="ast" aria-label="back">${referentSign.svg('origin','#9a9a9a')}</button>`;
const B=D.firstChild;D.lastChild.onclick=()=>leave();
let at='',swap=0,R=null; /* R: the one under way (live, or heard later) */
const shown=()=>D.classList.contains('on');
function screen(name,html,then,slow){at=name;B.classList.toggle('slow',!!slow);const n=++swap,put=()=>{if(n!==swap)return;B.className='b '+(slow?'slow ':'')+name;B.innerHTML=html;then&&then();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(n===swap)B.classList.add('up')}))};
  if(!shown()){D.classList.add('on');put();return}if(!B.classList.contains('up')){put();return}B.classList.remove('up');setTimeout(put,slow?1800:600)}
const $=s=>B.querySelector(s);

/* the page (Kevin, Dec 23): only the drop. Touch it to drop in, or to come in once the doors are open: a full drop means
   you're dropping in, and it glows slowly while there's something to join. Its name, bottom left, opens the instructions */
const onPage=()=>at==='info'||at==='how',nameBtn='<button class="drN">droplet</button>',cap=t=>t.replace(/<br>/g,' ');
function page(){poll().then(()=>{if(at==='how')how(true);else if(at==='info')paint()});screen('info',`<button class="drop" aria-label="droplet">${sign('#faf9f6')}</button><p class="ab say"></p>${nameBtn}`,()=>{$(".drN").onclick=()=>how();
  $('.drop').onclick=()=>{const m=state();if(!m.act){say(m.when);return}m.act();if(at==='info'&&m.pick){const n=state();say(n.on?`you’re dropping in · ${n.when}`:'not this time')}};paint();const m=state();if(!m.pick&&m.act)say(m.when)})}
let sayT=0;function say(t){const e=$('.say');if(!e)return;clearTimeout(sayT);e.textContent=cap(t);e.classList.add('up2');sayT=setTimeout(()=>e.classList.remove('up2'),4000)}
function paint(){const d=$('.drop'),m=state();if(d){d.classList.toggle('full',!!m.on);d.classList.toggle('now',!!m.act&&!m.pick)}}
/* what this Sunday is right now: the line, the one thing to do, and what to know about it */
function state(){const s=N.next,l=N.later,ph=s&&phase(s,now());
  if(l&&!S.done[l.key]&&now()<l.until&&!(s&&ph!=='before')){const m=S.later[l.key],go=m&&m.part>=0;return {when:'listen until '+hm(l.until)+(new Date(l.until).getDate()!==new Date(now()).getDate()?' tomorrow':''),btn:go?'go on listening':'listen',act:()=>later(l),sub:go?'the talk, from where you left it.':`${mins(l.sit)} of sitting first,<br>then the talk, once.`}}
  if(!s)return {when:SERVER&&!asked?'':'the next one isn’t set yet',sub:MISS};
  if(ph==='before'){const c=!!S.in[s.key],d=new Date(s.at);return {when:(s.rehearsal?'a rehearsal':DAY[d.getDay()])+' · '+hm(s.at)+' · live',btn:c?'you’re dropping in':'drop in',on:c,pick:true,act:()=>choose(s,!c),sub:c?away(s.at)+'.<br>open referent then. nothing will remind you.':MISS}}
  if(ph==='doors')return {when:'the doors are open',btn:'come in',act:()=>arrive(s),sub:MISS};
  if(ph==='sit')return {when:'everyone is sitting',btn:'come in',sub:'you’ll join what’s left of the sit.',act:()=>live(s,false)};
  if(inside(s.key))return {when:WHO+' is speaking',btn:'come back in',sub:'',act:()=>live(s,false)};
  return {when:'the door is closed',sub:`listen after ${hm(s.at+s.plan.end)}, any time today.`}}
const MISS='a sit and a talk.<br>if you miss it, listen any time that day.';
/* the instructions, with the same thing to do as a button; the name steps back to the drop */
function how(again){const m=state(),html=`${sign('#faf9f6','c')}<h2>droplet</h2><p class="wh">${m.when}</p>${m.btn?`<button class="jn${m.on?' yes':''}">${m.btn}</button>`:''}<p class="ab">${m.sub}</p>${nameBtn}`;
  const put=()=>{const b=$('.jn');if(b)b.onclick=()=>state().act&&state().act();$(".drN").onclick=page};
  if(again&&at==='how'){if(B.dataset.h!==html){B.innerHTML=html;B.dataset.h=html}put();return}
  B.dataset.h=html;screen('how',html,put)}
const mins=ms=>{const m=Math.round(ms/6e4);return m===1?'1 minute':m+' minutes'};
function choose(s,on){if(on)S.in[s.key]=s.at;else delete S.in[s.key];save();at==='how'?how(true):paint();top();
  fetch(SERVER+'/coming',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:s.key,id:myId(s.key),on})}).catch(()=>{})} /* the count is only Kevin's; if it doesn't arrive, nothing here changes */

/* one arrive: the 3-second hold, which also lets the phone make sound */
function ringHold(done){const el=$('.ring'),c=$('.ring .p');let t0=0,on=false,raf=0;const set=p=>c.setAttribute('stroke-dasharray',p.toFixed(4)+' 2');
  const up=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);const p0=Math.min(1,(performance.now()-t0)/3000),t=performance.now(),back=()=>{if(on)return;const q=Math.max(0,p0-(performance.now()-t)/600);set(q);if(q>0)requestAnimationFrame(back)};back()};
  el.addEventListener('pointerdown',e=>{e.preventDefault();on=true;t0=performance.now();try{el.setPointerCapture(e.pointerId)}catch(_){}sound();
    const st=()=>{if(!on)return;const p=Math.min(1,(performance.now()-t0)/3000);set(p);if(p>=1){on=false;sound();done();return}raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)});
  ['pointerup','pointercancel'].forEach(v=>el.addEventListener(v,up));el.addEventListener('contextmenu',e=>e.preventDefault())}
const ARR=line=>`<p class="up1">${line}</p><div class="ring"><svg viewBox="-50 -50 100 100"><circle r="32" stroke="#33312f"/><circle class="p" r="32" stroke="#faf9f6" pathLength="1" stroke-dasharray="0 2" stroke-linecap="butt" transform="rotate(-90)"/></svg></div><p class="lo">hold to arrive</p>`;
function arrive(s){screen('arrive',ARR(hm(s.at)+' · the doors are open'),()=>ringHold(()=>live(s,true)))}

/* sound and wake: one player, made on a touch, for the bells and the voices */
let P=null,wl=null;
function sound(){session('playback');if(!P)P=referentVoice.player();else if(P.ctx.state!=='running'&&P.ctx.resume)P.ctx.resume()}
async function wake(on){try{if(on&&navigator.wakeLock){if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}else if(!on&&wl){const w=wl;wl=null;await w.release()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(R){wake(true);if(P&&P.ctx.resume)P.ctx.resume();if(R.join&&(!R.ws||R.ws.readyState>1))R.join()}poll()});

/* ---- live ---- */
function live(s,name){sound();wake(true);S.in[s.key]=S.in[s.key]||s.at;save();
  const r=R={s,ph:'',ws:null,here:0,on:false,q:'',names:[],rec:false,tries:0,name:name&&!S.named[s.key]};
  r.join=()=>{if(R!==r)return;const w=r.ws=new WebSocket(SERVER.replace(/^http/,'ws')+'/room?key='+encodeURIComponent(s.key)+'&id='+myId(s.key));w.binaryType='arraybuffer';
    w.onmessage=e=>{if(R===r&&r.ws===w)hear(r,e.data)};
    w.onclose=()=>{if(R!==r||r.ws!==w)return;r.on=false;talkLine(r);r.tries++;setTimeout(()=>{if(R===r&&r.ws===w)r.join()},Math.min(8000,600*r.tries))}};
  r.join();step(r);r.timer=setInterval(()=>step(r),250)}
function hear(r,d){
  if(d instanceof ArrayBuffer){const k=new Uint8Array(d,0,1)[0],b=new Uint8Array(d,1);if(k===1&&(r.ph==='talk'||r.ph==='ask')){if(!r.on){r.on=true;talkLine(r)}P.push(b)}else if(k===2&&r.ph==='doors'){r.names.push(b);sayNames(r)}return}
  let m;try{m=JSON.parse(d)}catch(e){return}
  if(m.t==='in'){r.tries=0;off=m.now-Date.now();r.s=m.session;r.on=m.live;S.went=S.went||{};S.went[r.s.key]=1;save();step(r);talkLine(r)}
  if(m.t==='here'){r.here=m.n;const h=$('.here');if(h)h.textContent=hereLine(r)}
  if(m.t==='live'){r.on=m.on;talkLine(r)}
  if(m.t==='show'){r.q=m.text||'';talkLine(r)}
  if(m.t==='q'){const n=$('.sent');if(n){n.textContent=m.ok?`sent to ${WHO}, without your name.`:'that one didn’t go through.';n.classList.add('up2');clearTimeout(r.qt);r.qt=setTimeout(()=>n.classList.remove('up2'),4000)}}
  if(m.t==='over'){const done=now()>=r.s.at+r.s.plan.talk;if(done)finish(r.s.key,'live');stop();const wait=P?P.ahead()*1000:0;setTimeout(()=>{if(!R&&shown()&&!onPage()&&at!=='arrive')ending()},wait+400);poll()}
  if(m.t==='no'){stop();poll().then(()=>how())}}
function step(r){if(R!==r)return;const ph=phase(r.s,now());if(ph===r.ph)return;const was=r.ph;r.ph=ph;
  if(ph==='doors'){r.name?nameScreen(r):waitScreen(r)}
  if(ph==='sit'){micOff(r);P.clear();P.bell();sitScreen('the sit, together')} /* the same second for everyone */
  if(ph==='talk'){if(was)P.bell();talkScreen(r,was==='sit')} /* the drop falls only for someone who sat */
  if(ph==='ask'){finish(r.s.key,'live');was?talkLine(r):talkScreen(r)}}

/* your name, said once while holding the dot. The others hear it; it's never stored */
function nameScreen(r){screen('name',`<p class="up1 w">say your name</p><div class="dot"><i></i></div><p class="lo">hold, and speak.<br>the others hear it once.<br>it isn’t recorded.</p><button class="soft">just come in</button>`,()=>{
  const d=$('.dot'),i=$('.dot i'),lo=$('.lo');$('.soft').onclick=()=>{micOff(r);r.name=false;waitScreen(r)};
  let down=false,cap=null,bits=[],t0=0,raf=0,opening=false;
  const end=()=>{down=false;d.classList.remove('dn');if(!cap)return;const c=cap;cap=null;cancelAnimationFrame(raf);i.style.transform='';r.rec=false;
    if(performance.now()-t0<500){c.stop();bits=[];lo.textContent='hold for as long as you speak.';return}
    c.stop();r.mic=null;session('playback');const n=bits.reduce((a,b)=>a+b.length,0),m=new Uint8Array(n+1);m[0]=2;let o=1;bits.forEach(b=>{m.set(b,o);o+=b.length});
    if(r.ws&&r.ws.readyState===1)r.ws.send(m.buffer);S.named[r.s.key]=1;save();r.name=false;if(r.ph==='doors')waitScreen(r)};
  d.addEventListener('pointerdown',async e=>{e.preventDefault();if(opening||cap)return;down=true;d.classList.add('dn');try{d.setPointerCapture(e.pointerId)}catch(_){}
    opening=true;let st;try{session('play-and-record');st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(x){opening=false;down=false;d.classList.remove('dn');session('playback');lo.textContent='the microphone is off. you can just come in.';return}
    if(!down||R!==r||r.ph!=='doors'||at!=='name'){st.getTracks().forEach(t=>t.stop());opening=false;session('playback');if(at==='name')lo.textContent='now hold, and say your name.';return} /* the phone's own question took the finger away */
    bits=[];r.rec=true;let c;try{c=await referentVoice.capture(st,b=>{if(cap)bits.push(b)})}catch(x){st.getTracks().forEach(t=>t.stop());opening=false;r.rec=false;return}
    opening=false;r.mic=c;cap=c;t0=performance.now();if(!down){end();return}
    const f=()=>{if(!cap)return;i.style.transform=`scale(${(1+Math.min(.6,c.level()*5)).toFixed(3)})`;if(performance.now()-t0>5000){end();return}raf=requestAnimationFrame(f)};f()});
  ['pointerup','pointercancel'].forEach(v=>d.addEventListener(v,end));d.addEventListener('contextmenu',e=>e.preventDefault())})}
function micOff(r){if(r.mic){r.mic.stop();r.mic=null}r.rec=false;session('playback')}
const hereLine=r=>r.here>1?r.here+' here':'';
function waitScreen(r){screen('wait',`<p class="up1">the sit begins at ${hm(r.s.at+r.s.plan.sit)}</p><div class="dot still"><i></i></div><p class="lo here">${hereLine(r)}</p>`,()=>sayNames(r))}
/* the names, one after another, while you wait; the dot stirs with each */
function sayNames(r){if(r.say||r.rec||at!=='wait'||!r.names.length||!P)return;r.say=true;const b=r.names.shift();P.push(b,.15);const i=$('.dot i');if(i)i.classList.add('voice');
  setTimeout(()=>{r.say=false;if(i)i.classList.remove('voice');if(R===r)sayNames(r)},b.length/24+500)}
function sitScreen(line){screen('sit',`<div class="breath"><i></i></div><p class="lo fade">${line}</p>`)}

/* the talk, and a typed question, which goes to Kevin without a name */
/* the water (water.js): after the sit's light has faded a drop falls, it glows where it lands, and the voice makes the ripples */
const POOL=fall=>`<canvas class="pool"></canvas><div class="under${fall?' after':''}">`,pool=(level,fall)=>referentWater($(".pool"),level,{fall:!!fall}).start(),voices=()=>P?P.level():0;
function talkScreen(r,fall){screen('talk',`${POOL(fall)}<h2></h2><p class="wh"></p><p class="qq"></p></div><form${fall?' class="after"':''}><p class="sent"></p><input maxlength="280" enterkeyhint="send" autocomplete="off" placeholder="a question for ${WHO}…" aria-label="a question for ${WHO}"></form>`,()=>{pool(voices,fall);talkLine(r);
  $('form').onsubmit=e=>{e.preventDefault();const i=$('input'),t=i.value.trim();if(!t||!r.ws||r.ws.readyState!==1)return;r.ws.send(JSON.stringify({t:'q',text:t}));i.value='';i.blur()}},fall)}
function talkLine(r){if(at!=='talk')return;const h=$('h2');if(!h)return;const up=r.ws&&r.ws.readyState===1;h.textContent=!up?'finding the room again':r.on?WHO+' is speaking':r.ph==='ask'?'questions':'waiting for '+WHO;$('.wh').textContent=up&&r.on?(r.ph==='ask'?'live · questions':'live'):'';
  const q=$('.qq');if(q&&q.textContent!==r.q){q.style.opacity=0;setTimeout(()=>{q.textContent=r.q;q.style.opacity=1},r.q?350:600)}}
function ending(){if(P)setTimeout(()=>{if(!R&&P){P.close();P=null}},5000);screen('end',`${sign('#faf9f6','c')}<p class="wh">until next Sunday.</p>`,()=>{B.onclick=()=>{B.onclick=null;leave()}},true)}
function finish(key,how){if(!S.done[key]){S.done[key]=how;if(/^\d/.test(key))S.last=Date.now();save();top()}}
function stop(){const r=R;R=null;if(!r)return;clearInterval(r.timer);micOff(r);if(r.ws)try{r.ws.close()}catch(e){}wake(false)}
function leave(){const was=shown();B.onclick=null;if(R&&R.key)rest(R);stop();if(P){P.close();P=null}D.classList.remove('on');swap++;at='';setTimeout(()=>{if(!shown())B.innerHTML=''},600);top();if(was)E.left()}

/* ---- later the same day: the same sit, alone, then the talk, once ---- */
function later(l){const m=S.later[l.key];if(m&&m.part>=0){sound();play(l);return}
  screen('arrive',ARR(mins(l.sit)+', then the talk'),()=>ringHold(()=>{sound();wake(true);const r=R={key:l.key,l},t0=Date.now();P.bell();sitScreen('the same sit');
    r.timer=setInterval(()=>{if(R!==r||Date.now()-t0<l.sit)return;clearInterval(r.timer);S.later[l.key]={part:0};save();P.bell();setTimeout(()=>{if(R===r)play(l,true)},900)},250)}))}
function play(l,fall){const t0=Date.now();wake(true);const r=R={key:l.key,l,queue:[]};r.part=S.later[l.key].part;
  screen('talk heard',`${POOL(fall)}<h2>${WHO}</h2><p class="wh">spoken at ${hm(l.at+(l.talk||0))}</p></div>`,()=>pool(voices,fall),fall);
  let getting=false,sent=r.part; /* the place is kept every 10 seconds, so a call or a closed app loses nothing */
  r.timer=setInterval(async()=>{if(R!==r)return;const heard=Math.max(r.part,sent-Math.ceil(P.ahead()/10));if(heard!==r.at){r.at=heard;rest(r)}
    if(sent>=l.parts){if(P.ahead()<.05){finish(l.key,'later');delete S.later[l.key];save();stop();ending()}return}
    if(getting||P.ahead()>12||(fall&&Date.now()-t0<7500))return; /* the first word waits for the drop to land */getting=true;
    try{const q=await fetch(SERVER+'/talk/'+l.key+'/'+sent,{cache:'no-store'});if(q.status===404){if(R===r){stop();poll().then(()=>how())}return}const b=new Uint8Array(await q.arrayBuffer());if(R===r){for(let i=0;i<b.length;i+=24000)P.push(b.subarray(i,i+24000),.3);sent++}}catch(e){await new Promise(z=>setTimeout(z,1500))}getting=false},250)}

/* to try the drop alone (dev): a few seconds of the sit, then the drop, and the water answers whatever this phone's microphone hears. Nothing is kept or sent */
async function tryDrop(){if(R)return;sound();wake(true);const r=R={ph:'try'};let level=()=>0,line='speak, and watch the water.';sitScreen('the last seconds of a sit');
  try{session('play-and-record');const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}}),end=()=>st.getTracks().forEach(t=>t.stop());
    if(R!==r){end();if(!R)session('playback');return}r.mic={stop:end};level=referentVoice.loud(P.ctx,P.ctx.createMediaStreamSource(st))}
  catch(e){if(R!==r)return;session('playback');line='the microphone is off, so the water stays still.'}
  r.timer=setTimeout(()=>{if(R!==r)return;P.bell();r.timer=setTimeout(()=>{if(R===r)screen('talk',`${POOL(true)}<p class="wh">${line}</p></div>`,()=>pool(level,true),true)},900)},6000)}
function rest(r){if(r.at>=0&&S.later[r.key]){S.later[r.key].part=r.at;save()}}

/* open at the doors, having chosen to drop in: straight to one arrive. Never over a practice, and only once */
function auto(){const s=N.next;if(!s||R||went[s.key]||!S.in[s.key]||(shown()&&!onPage())||!E.free())return;const ph=phase(s,now());if(ph==='doors'){went[s.key]=1;arrive(s)}else if(ph==='sit'){went[s.key]=1;how(at==='how')}}
/* near a droplet, before anything has loaded: home holds reflect's question back until after it */
const due=()=>Object.entries(S.in).some(([k,t])=>{const x=Date.now()-t;return !S.done[k]&&x>-10*6e4&&x<20*6e4});

const css=document.createElement('style');css.textContent=`
#drT{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 46px);transform:translateX(-50%);z-index:4;display:flex;align-items:center;gap:7px;padding:10px 14px;transition:opacity .6s ease}#drT[hidden]{display:none}
#drT svg{width:20px;height:20px;overflow:visible}#drT span{font-size:13px;color:var(--grey);white-space:nowrap}
#drT.corner{left:auto;right:calc(env(safe-area-inset-right,0px) + 14px);top:calc(env(safe-area-inset-top,0px) + 30px);transform:none;flex-direction:column;gap:2px;padding:6px 0;width:56px}#drT.corner svg{width:26px;height:26px}#drT.corner span{font-size:11px}
body:has(#home.away) #drT,body:has(#dr.on) #drT,body:has(#test:not([hidden])) #drT,body:has(#rsf.on) #drT,body:has(#black.on) #drT{opacity:0;pointer-events:none}
#dr{position:fixed;inset:0;z-index:7;background:#000;opacity:0;pointer-events:none;transition:opacity .6s ease;text-align:center;overflow:hidden}#dr.on{opacity:1;pointer-events:auto}
#dr .b{position:absolute;inset:0;opacity:0;transition:opacity .6s ease;display:flex;flex-direction:column;align-items:center;padding:0 44px}#dr .b.slow{transition-duration:1.8s}#dr .b.up{opacity:1}
#dr .c{width:44px;height:44px;margin-bottom:22px;overflow:visible;flex:none}#dr h2{font-weight:400;font-size:17px;color:var(--ink);margin:0 0 8px}#dr p{margin:0}
#dr .wh,#dr .ab,#dr .lo,#dr .up1{font-size:13px;color:var(--grey);line-height:1.6}#dr .wh{min-height:21px}#dr .up1.w{color:var(--ink);font-size:16px}
#dr .pool{position:absolute;left:0;top:0;width:100%;height:60%;pointer-events:none}#dr .under{position:absolute;top:53%;left:44px;right:44px;display:flex;flex-direction:column;align-items:center}#dr .after{animation:dru 2s ease 4s both}@keyframes dru{0%{opacity:0}100%{opacity:1}}
#dr .how,#dr .end{padding-top:calc(env(safe-area-inset-top,0px) + 180px)}#dr .end{padding-top:42vh}
#dr .drop{position:absolute;left:50%;top:50%;width:150px;height:170px;transform:translate(-50%,-50%);display:grid;place-items:center}#dr .drop svg{width:110px;height:110px;overflow:visible}#dr .drop path{fill:#faf9f6;fill-opacity:0;transition:fill-opacity .8s ease}#dr .drop.full path{fill-opacity:1}#dr .drop.now svg{animation:drn 5s ease-in-out infinite}@keyframes drn{0%,100%{opacity:.45}50%{opacity:1}}
#dr .say{position:absolute;top:calc(50% + 92px);left:30px;right:30px;opacity:0;transition:opacity .8s ease}#dr .say.up2{opacity:1}
#dr .drN{position:absolute;left:1px;bottom:calc(env(safe-area-inset-bottom,0px) + 3px);padding:18px 14px;font-size:12px;color:rgba(138,135,131,.85);letter-spacing:.02em}
#dr .jn{width:100%;max-width:302px;border:1.5px solid var(--ink);border-radius:24px;padding:12px 0;font-size:16px;color:var(--ink);margin:20px 0 0;transition:border-color .4s,color .4s}#dr .jn.yes{border-color:var(--dim);color:var(--grey)}#dr .ab{margin-top:16px}
#dr .up1{position:absolute;top:calc(50% - 138px);left:30px;right:30px}#dr .lo{position:absolute;top:calc(50% + 84px);left:30px;right:30px}
#dr .ring,#dr .dot,#dr .breath{position:absolute;left:50%;top:calc(50% - 20px);transform:translate(-50%,-50%);touch-action:none}
#dr .ring{width:170px;height:170px}#dr .ring circle{fill:none;stroke-width:5}
#dr .dot{width:120px;height:120px;display:grid;place-items:center}#dr .dot:before{content:'';position:absolute;width:62px;height:62px;border-radius:50%;background:rgba(250,249,246,.12);transition:transform .4s ease}#dr .dot.dn:before{transform:scale(1.35)}
#dr .dot i{width:28px;height:28px;border-radius:50%;background:var(--ink)}#dr .dot.still:before{display:none}#dr .dot.still i{background:var(--dim);transition:background .5s ease,transform .5s ease}#dr .dot.still i.voice{background:var(--ink);transform:scale(1.25)}
#dr .soft{position:absolute;top:calc(50% + 172px);color:var(--dim);font-size:13px;padding:10px 16px}
#dr .breath{width:120px;height:120px}#dr .breath i{position:absolute;inset:0;border-radius:50%;background:var(--ink);animation:drb 10s ease-in-out infinite}@keyframes drb{0%,100%{transform:scale(.3);opacity:.14}50%{transform:scale(1);opacity:.5}}
#dr .fade{animation:drf 9s ease both}@keyframes drf{0%,65%{opacity:1}100%{opacity:0}}
#dr .qq{margin-top:22px;font-size:17px;line-height:1.45;color:var(--ink);transition:opacity .4s ease;max-width:300px;overflow-wrap:anywhere}
#dr form{position:absolute;left:30px;right:30px;bottom:calc(env(safe-area-inset-bottom,0px) + 74px)}#dr form input{width:100%;font:inherit;font-size:16px;color:var(--ink);background:none;border:0;border-bottom:1px solid #33312f;border-radius:0;outline:none;padding:9px 0;-webkit-user-select:text;user-select:text}#dr form input::placeholder{color:#777}
#dr .sent{font-size:12px;color:var(--grey);text-align:left;opacity:0;transition:opacity .5s ease;margin-bottom:4px}#dr .sent.up2{opacity:1}
#dr .ast{position:absolute;right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);width:46px;height:46px;transition:opacity 1s ease}#dr .ast svg{width:30px;height:30px}#dr .b.sit~.ast{opacity:.35}`;
document.head.appendChild(css);
window.referentDroplet={
  start(env){E=Object.assign(E,env);document.body.append(T,D);T.onclick=page;top();poll();setInterval(()=>{top();auto()},5000);let n=0;setInterval(()=>{if(++n%(S.re?1:20)===0)poll()},15e3)},
  page,top,due,tryDrop,busy:()=>!!R||shown(),
  done:()=>Object.keys(S.done).filter(k=>/^\d/.test(k)).length, /* live or heard later, both count; rehearsals don't */
  today:()=>!!S.last&&new Date(S.last).toDateString()===new Date().toDateString(), /* one was completed today, live or later: bloom's sign rests for the day */
  when:()=>N.next?DAY[new Date(N.next.at).getDay()].slice(0,3).toLowerCase()+' '+hm(N.next.at):'sundays',
  rehearsal:()=>!!S.re,rehearse(on){S.re=!!on;save();N={next:null,later:null};asked=false;top();return poll()}};
})();
