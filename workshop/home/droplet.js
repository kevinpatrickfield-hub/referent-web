/* drop, called droplet until Dec 25, 2026 (Kevin, Dec 23): the live Sunday. 8:00 the doors open: one arrive, then your name, typed and said once. 8:05 one
   10-minute sit, on one clock, so everyone ends together; the door closes with it, at 8:15. Then Kevin, live, and a question.
   3 minutes to reflect, and hold the button at the bottom to answer, in about a minute (it lets you run to a minute and a half, without
   saying so; holding again says it over). Then the answers play to everyone, one at a time, in no order, with their names. Kevin may
   ask again, or go on to the talk, 10 minutes, and 10 of questions, out loud or typed. The people are a circle around the
   water; at any other time, holding the button lights your place for everyone. Someone who comes during the sit goes straight
   into what's left of it. After the end the talk can be heard once more until 8pm, with the same sit first, alone. Both count.
   No notifications: only a quiet countdown on home.
   What leaves the phone: "drop in" adds one to a count; your spoken name is heard once by whoever is there and never stored; your first
   name is shown while your answer plays, and forgotten at the end; your answer is played to everyone, then deleted;
   and a typed question goes to Kevin alone, unsigned (Kevin may show one to everyone). The service keeps the talk and the questions 24 hours.
   Saved here: your first name, which Sundays you chose, which you completed, and a random number made for each Sunday. */
(function(){
/* the service's address (its code is in the private repository referent-light, droplet/) */
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-droplet',NEAR=7*864e5,WHO='Kevin',DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let S={in:{},id:{},done:{},later:{},named:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
/* an invitation (Kevin, Dec 23): a link with a word in it, or the word typed in dev, lets someone into droplet, and only droplet,
   before their own practice has opened it. A link opens in Safari and the app on the home screen keeps its own storage, so each is told once */
{const q=new URLSearchParams(location.search),w=q.get('come');if(w){S.come=w.slice(0,20);save();q.delete('come');try{history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}catch(e){}}}
let coming=!!S.come;
const welcome=word=>fetch(SERVER+'/invite?word='+encodeURIComponent(word),{cache:'no-store'}).then(r=>r.json()).then(j=>{delete S.come;if(j.ok)S.inv=1;save();top();return j.ok});
const may=()=>!!S.inv||E.open();
let E={free:()=>true,open:()=>true,left(){}},N={next:null,later:null},off=0,asked=false,went={};
const now=()=>Date.now()+off,sign=(c,cl)=>referentSign.svg('droplet',c||'#f4dfba',cl);
const hm=t=>{const d=new Date(t),h=d.getHours()%12||12,m=d.getMinutes();return h+(m?':'+String(m).padStart(2,'0'):'')+(d.getHours()<12?'am':'pm')};
const myId=key=>{if(!S.id[key]){const b=crypto.getRandomValues(new Uint8Array(12));S.id[key]=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');save()}return S.id[key]};
const opens=p=>p.share==null?p.talk:p.share; /* when the sit ends: the round begins, if there is one, or the talk */
const phase=(s,t)=>{const x=t-s.at,p=s.plan;return x<0?'before':x<p.sit?'doors':x<opens(p)?'sit':x<p.talk?'share':x<p.ask?'talk':'ask'};
const inside=key=>!!(S.went&&S.went[key]); /* was in the room this Sunday, so may come back in */
const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};

/* ---- the plan, from the service, with its clock ---- */
let polling=null;
function poll(){if(!SERVER)return Promise.resolve();if(polling)return polling;const t0=Date.now();
  return polling=fetch(SERVER+'/next'+(S.re?'?rehearsal':''),{cache:'no-store'}).then(r=>r.json()).then(j=>{off=j.now-(t0+Date.now())/2;N={next:j.next,later:j.later};asked=true;tidy();top();auto()}).catch(()=>{}).then(()=>{polling=null})}
function tidy(){const old=Date.now()-3*864e5,keep=k=>N.next&&N.next.key===k||N.later&&N.later.key===k||Date.parse(k)>old||(/^r/.test(k)&&+k.slice(1)>old);
  for(const m of ['in','id','later','named','went'])for(const k in S[m]||{})if(!keep(k))delete S[m][k];save()} /* the random numbers go after a few days; what's completed stays */

/* ---- home: a quiet countdown, once you've chosen to drop in; before that, the droplet in the corner when one is near ---- */
const T=document.createElement('button');T.id='drT';T.hidden=true;T.setAttribute('aria-label','drops');
function away(at){const l=at-now(),d=Math.round((new Date(at).setHours(0,0,0,0)-new Date(now()).setHours(0,0,0,0))/864e5);
  if(d>1)return 'in '+d+' days';if(l>12*36e5&&d===1)return 'tomorrow';const m=Math.ceil(l/6e4);if(m>90)return 'in '+Math.round(m/60)+' hours';return 'in '+Math.max(1,m)+' min'}
function top(){let text='',corner=false;const s=N.next,l=N.later;
  if(may()||S.re){const ph=s&&phase(s,now());
    if(s&&ph!=='before'&&(ph==='doors'||ph==='sit'||inside(s.key)))text='the doors are open';
    else if(l&&!S.done[l.key]&&now()<l.until&&!(s&&S.in[s.key]&&s.at-now()<36e5))text='listen';
    else if(s&&ph==='before'&&S.in[s.key])text=away(s.at);
    else if(s&&ph==='before'&&s.at-now()<NEAR){text=DAY[new Date(s.at).getDay()].slice(0,3).toLowerCase()+' '+hm(s.at);corner=true}}
  T.hidden=!text;const only=text==='listen';T.className=corner?'corner':only?'only':'';T.setAttribute('aria-label',only?'drops, listen':'drops'); /* when the talk can be heard, the drop alone says so (Kevin, Dec 23) */if(T.dataset.t!==text+corner){T.dataset.t=text+corner;T.innerHTML=sign('#8e7f69')+(only?'':`<span>${text}</span>`)}}

/* ---- the screens ---- */
const D=document.createElement('section');D.id='dr';D.setAttribute('aria-label','drops');
D.innerHTML=`<div class="b"></div><button class="ast" aria-label="back">${referentSign.svg('origin','#9f917a')}</button>`;
const B=D.firstChild;D.lastChild.onclick=()=>leave();
let at='',swap=0,R=null; /* R: the one under way (live, or heard later) */
const shown=()=>D.classList.contains('on');
function screen(name,html,then,slow){at=name;B.classList.toggle('slow',!!slow);const n=++swap,put=()=>{if(n!==swap)return;B.className='b '+(slow?'slow ':'')+name;B.innerHTML=html;then&&then();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(n===swap)B.classList.add('up')}))};
  if(!shown()){D.classList.add('on');put();return}if(!B.classList.contains('up')){put();return}B.classList.remove('up');setTimeout(put,slow?1800:600)}
const $=s=>B.querySelector(s);

/* the page (Kevin, Dec 23): the drop, the next sit, its date and hour, and join. Touching the drop does the same as the
   button: a full drop means you're joining, and it glows slowly while there's something to come into. Live at 8am, then
   open until 8pm. Its name, bottom left, opens the instructions */
const OPEN=12*36e5,onPage=()=>at==='info'||at==='how',nameBtn='<button class="drN">drops</button>';
const date=t=>new Date(t).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
function page(){poll().then(()=>{if(at==='info')paint()});screen('info',`<button class="drop" aria-label="drops">${sign('#f4dfba')}</button><div class="nx"></div>${nameBtn}`,()=>{B.dataset.h='';$('.drN').onclick=how;$('.drop').onclick=()=>{const a=state().act;a&&a()};paint()})}
function paint(){const d=$('.drop'),m=state();if(!d)return;d.classList.toggle('full',!!m.on);d.classList.toggle('now',!!m.act&&!m.pick);
  const html=`<p class="wh">${m.head||''}</p><h2>${m.main}</h2><p class="wh">${m.time||''}</p>${m.btn?`<button class="jn${m.on?' yes':''}">${m.btn}</button>`:''}<p class="ab">${m.sub||''}</p>`;
  if(B.dataset.h!==html){$('.nx').innerHTML=html;B.dataset.h=html;const b=$('.jn');if(b)b.onclick=()=>{const a=state().act;a&&a()}}}
/* what this Sunday is right now, and the one thing to do */
function state(){const s=N.next,l=N.later,ph=s&&phase(s,now());
  if(l&&!S.done[l.key]&&now()<l.until&&!(s&&ph!=='before')){const m=S.later[l.key],go=m&&m.part>=0;return {head:'open until '+hm(l.until),main:date(l.at),btn:go?'go on listening':'join',act:()=>later(l),sub:go?'':`${mins(l.sit)} of sitting, then the talk.`}}
  if(!s)return {main:SERVER&&!asked?'':'the next one isn’t set yet'};
  if(ph==='before'){const c=!!S.in[s.key];return {head:s.rehearsal?'a rehearsal':'next sit',main:date(s.at),time:hm(s.at),btn:c?'you’re joining':'join',on:c,pick:true,act:()=>choose(s,!c),sub:c?away(s.at)+'. nothing will remind you.':''}}
  if((ph==='doors'||ph==='sit')&&S.full===s.key&&!inside(s.key))return {main:'this one is full',sub:s.rehearsal?'':`open from ${hm(s.at+s.plan.end)} until ${hm(s.at+OPEN)}.`};
  if(ph==='doors')return {main:'the doors are open',btn:'come in',act:()=>arrive(s)};
  if(ph==='sit')return {main:'everyone is sitting',btn:'come in',sub:'you’ll join what’s left of the sit.',act:()=>live(s,false)};
  if(inside(s.key))return {main:ph==='share'?'it’s under way':WHO+' is speaking',btn:'come back in',act:()=>live(s,false)};
  return {main:'the door is closed',sub:s.rehearsal?`listen after ${hm(s.at+s.plan.end)}.`:`open from ${hm(s.at+s.plan.end)} until ${hm(s.at+OPEN)}.`}}
/* the word, typed: for the app on the home screen, which a link can't reach */
function invited(){screen('info',`<button class="drop" aria-label="drops">${sign('#f4dfba')}</button><form class="nx wd"><p class="wh">you were invited</p><input maxlength="20" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="the word" aria-label="the word you were given"><p class="ab"></p></form>`,()=>{const f=$('form'),i=$('input');at='invited';
  f.onsubmit=e=>{e.preventDefault();const w=i.value.trim();if(!w)return;i.blur();welcome(w).then(ok=>{if(at!=='invited')return;if(ok)page();else $('.ab').textContent='that isn’t the word.'},()=>{if(at==='invited')$('.ab').textContent='can’t reach drops right now.'})}})}
/* the instructions; the name steps back to the drop */
function how(){const s=N.next&&!N.next.rehearsal?N.next:null,t=s?s.at:Date.UTC(2026,11,27,15);
  screen('how',`${sign('#f4dfba','c')}<h2>drops</h2><p class="ab">${!s||s.plan.share!=null?'a 10-minute sit, then a question.<br>everyone answers out loud, in about a minute,<br>and then you hear each other.<br>after that, a 10-minute talk, and questions.':'a 10-minute sit, a 10-minute talk,<br>and 10 minutes of questions.'}</p><p class="ab">live on ${DAY[new Date(t).getDay()]} at ${hm(t)}.<br>if you miss it, it stays open until ${hm(t+OPEN)}.</p>${nameBtn}`,()=>{$('.drN').onclick=page})}
const mins=ms=>{const m=Math.round(ms/6e4);return m===1?'1 minute':m+' minutes'};
function choose(s,on){if(on)S.in[s.key]=s.at;else delete S.in[s.key];save();paint();top();
  fetch(SERVER+'/coming',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:s.key,id:myId(s.key),on})}).catch(()=>{})} /* the count is only Kevin's; if it doesn't arrive, nothing here changes */

/* one arrive: the 3-second hold, which also lets the phone make sound */
function ringHold(done){const el=$('.ring'),c=$('.ring .p');let t0=0,on=false,raf=0;const set=p=>c.setAttribute('stroke-dasharray',p.toFixed(4)+' 2');
  const up=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);const p0=Math.min(1,(performance.now()-t0)/3000),t=performance.now(),back=()=>{if(on)return;const q=Math.max(0,p0-(performance.now()-t)/600);set(q);if(q>0)requestAnimationFrame(back)};back()};
  el.addEventListener('pointerdown',e=>{e.preventDefault();on=true;t0=performance.now();try{el.setPointerCapture(e.pointerId)}catch(_){}sound();
    const st=()=>{if(!on)return;const p=Math.min(1,(performance.now()-t0)/3000);set(p);if(p>=1){on=false;sound();done();return}raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)});
  ['pointerup','pointercancel'].forEach(v=>el.addEventListener(v,up));el.addEventListener('contextmenu',e=>e.preventDefault())}
const ARR=line=>`<p class="up1">${line}</p><div class="ring"><svg viewBox="-50 -50 100 100"><circle r="32" stroke="#342e26"/><circle class="p" r="32" stroke="#f4dfba" pathLength="1" stroke-dasharray="0 2" stroke-linecap="butt" transform="rotate(-90)"/></svg></div><p class="lo">hold to arrive</p>`;
function arrive(s){screen('arrive',ARR(hm(s.at)+' · the doors are open'),()=>ringHold(()=>live(s,true)))}

/* sound and wake: one player, made on a touch, for the bells and the voices */
let P=null,wl=null;
function sound(){session('playback');if(!P)P=referentVoice.player();else if(P.ctx.state!=='running'&&P.ctx.resume)P.ctx.resume()}
async function wake(on){try{if(on&&navigator.wakeLock){if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}else if(!on&&wl){const w=wl;wl=null;await w.release()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(R){wake(true);if(P&&P.ctx.resume)P.ctx.resume();if(R.join&&(!R.ws||R.ws.readyState>1))R.join()}poll()});

/* ---- live ---- */
function live(s,name){sound();wake(true);S.in[s.key]=S.in[s.key]||s.at;save();
  const r=R={s,ph:'',ws:null,here:0,on:false,q:'',names:[],rec:false,floor:{state:''},round:{state:''},seats:[],me:-1,kept:[],hand:false,mine:null,tries:0,name:name&&!S.named[s.key]};
  r.join=()=>{if(R!==r)return;const w=r.ws=new WebSocket(SERVER.replace(/^http/,'ws')+'/room?key='+encodeURIComponent(s.key)+'&id='+myId(s.key));w.binaryType='arraybuffer';
    w.onmessage=e=>{if(R===r&&r.ws===w)hear(r,e.data)};
    w.onclose=()=>{if(R!==r||r.ws!==w)return;r.on=false;r.floor={state:''};r.round={state:''};r.hand=false;mineOff(r);turn(r);talkLine(r);r.tries++;setTimeout(()=>{if(R===r&&r.ws===w)r.join()},Math.min(8000,600*r.tries))}};
  r.join();step(r);r.timer=setInterval(()=>step(r),250)}
function hear(r,d){
  if(d instanceof ArrayBuffer){const k=new Uint8Array(d,0,1)[0],b=new Uint8Array(d,1);if(k===1&&(r.ph==='share'||r.ph==='talk'||r.ph==='ask')){if(!r.on){r.on=true;talkLine(r)}P.push(b)}else if(k===3&&talking(r.ph)){if(r.mine)r.kept.push(b);else P.push(b,.3)}else if(k===2&&r.ph==='doors'){r.names.push(b);sayNames(r)}return}
  let m;try{m=JSON.parse(d)}catch(e){return}
  if(m.t==='in'){r.tries=0;off=m.now-Date.now();r.s=m.session;r.on=m.live;S.went=S.went||{};S.went[r.s.key]=1;save();sayMe(r);step(r);talkLine(r)}
  if(m.t==='plan'){r.s=m.session;step(r)} /* the round is over sooner than it could have been */
  if(m.t==='floor'){const mineNow=m.you&&m.state;r.floor=Object.assign(m,{until:m.until-m.now+Date.now()});if(!mineNow&&r.mine)mineOff(r);if(mineNow){r.hand=false;if(navigator.vibrate&&m.state==='offer')navigator.vibrate(60)}turn(r);talkLine(r)}
  if(m.t==='round'){r.round=Object.assign(m,{until:m.until-m.now+Date.now()});if(r.mine&&!m.taking&&r.mine.on&&!r.floor.you)mineOff(r);turn(r);talkLine(r)}
  if(m.t==='lit'){const q=r.seats.find(x=>x[0]===m.seat);if(q)q[1]=m.on?1:0;if(W)W.light(m.seat,m.on)}
  if(m.t==='here'){r.here=m.n;if(m.seats){r.seats=m.seats;r.me=m.you;if(W)W.people(r.seats,r.me)}const h=$('.here');if(h)h.textContent=hereLine(r)}
  if(m.t==='live'){r.on=m.on;talkLine(r)}
  if(m.t==='show'){r.q=m.text||'';talkLine(r)}
  if(m.t==='q'){const n=$('.sent');if(n){n.textContent=m.ok?`sent to ${WHO}, without your name.`:'that one didn’t go through.';n.classList.add('up2');clearTimeout(r.qt);r.qt=setTimeout(()=>n.classList.remove('up2'),4000)}}
  if(m.t==='over'){const done=now()>=r.s.at+opens(r.s.plan);if(done)finish(r.s.key,'live');stop();const wait=P?P.ahead()*1000:0;setTimeout(()=>{if(!R&&shown()&&!onPage()&&at!=='arrive')ending()},wait+400);poll()}
  if(m.t==='no'){if(m.why==='full'){S.full=r.s.key;save()}stop();poll().then(()=>page())}}
function step(r){if(R!==r)return;const ph=phase(r.s,now());if(ph===r.ph)return;const was=r.ph;r.ph=ph;
  if(ph==='doors'){r.name?nameScreen(r):waitScreen(r)}
  if(ph==='sit'){micOff(r);P.clear();P.bell();sitScreen('the sit, together')} /* the same second for everyone */
  if(ph==='share'||(ph==='talk'&&was!=='share')){if(was)P.bell();talkScreen(r,was==='sit')} /* the drop falls only for someone who sat */
  else if(ph==='talk'){turn(r);talkLine(r)}
  if(ph==='ask'){finish(r.s.key,'live');if(was){turn(r);talkLine(r)}else talkScreen(r)}}
const sayMe=r=>{if(S.name)tell(r,{t:'name',name:S.name})};
const talking=ph=>ph==='share'||ph==='talk'||ph==='ask';

/* your name, said once while holding the dot. The others hear it; it's never stored */
function nameScreen(r){screen('name',`<div class="nam"><input maxlength="24" autocomplete="given-name" enterkeyhint="done" placeholder="your first name" aria-label="your first name"></div><div class="dot"><i></i></div><p class="lo">now hold, and say it. the others hear it once,<br>and see it when your answer plays.<br>it’s forgotten when this is over.</p><button class="soft">just come in</button>`,()=>{
  const d=$('.dot'),i=$('.dot i'),lo=$('.lo'),nm=$('.nam input');nm.value=S.name||'';nm.oninput=()=>{S.name=nm.value.trim();save()};nm.onchange=()=>sayMe(r);nm.onkeydown=e=>{if(e.key==='Enter')nm.blur()};
  $('.soft').onclick=()=>{sayMe(r);micOff(r);r.name=false;waitScreen(r)};
  let down=false,cap=null,bits=[],t0=0,raf=0,opening=false;
  const end=()=>{down=false;d.classList.remove('dn');if(!cap)return;const c=cap;cap=null;cancelAnimationFrame(raf);i.style.transform='';r.rec=false;
    if(performance.now()-t0<500){c.stop();bits=[];lo.textContent='hold for as long as you speak.';return}
    c.stop();r.mic=null;session('playback');const n=bits.reduce((a,b)=>a+b.length,0),m=new Uint8Array(n+1);m[0]=2;let o=1;bits.forEach(b=>{m.set(b,o);o+=b.length});
    if(r.ws&&r.ws.readyState===1)r.ws.send(m.buffer);S.named[r.s.key]=1;save();sayMe(r);r.name=false;if(r.ph==='doors')waitScreen(r)};
  d.addEventListener('pointerdown',async e=>{e.preventDefault();if(opening||cap)return;down=true;nm.blur();d.classList.add('dn');try{d.setPointerCapture(e.pointerId)}catch(_){}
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
let W=null;
const POOL=fall=>`<canvas class="pool"></canvas><div class="under${fall?' after':''}">`,pool=(level,fall)=>{W=referentWater($('.pool'),level,{fall:!!fall});W.start()},voices=()=>P?P.level():0;
const ASK='what came up in the sit?';
function talkScreen(r,fall){const af=fall?' after':'';screen('talk',`${POOL(fall)}<h2></h2><p class="wh"></p><div class="turn"></div><p class="qq"></p></div><form class="${af}"><p class="sent"></p><input maxlength="280" enterkeyhint="send" autocomplete="off" placeholder="a question for ${WHO}…" aria-label="a question for ${WHO}"></form><button class="hold${af}" aria-label="hold to show you’re here"><i></i></button>${S.held?'':`<p class="hint${af}">hold, and everyone sees you’re here</p>`}`,()=>{pool(()=>r.mine&&r.mine.level?r.mine.level():voices(),fall);W.people(r.seats,r.me);turn(r);talkLine(r);
  /* the button at the bottom: while the question is open, holding it is your answer. At any other time, while it's held your place in the circle is lit, for everyone (Kevin, Dec 23) */
  const b=$('.hold');let down=false;const on=v=>{if(v===down)return;down=v;if(v&&open5(r))mineOn(r,true);if(!v&&r.mine&&r.mine.hold){r.mine.up=true;if(r.mine.on)done(r)}b.classList.toggle('dn',v);W.light(r.me,v);tell(r,{t:'here',on:v});if(v&&!S.held&&r.ph!=='share'){S.held=1;save();const h=$('.hint');if(h)h.remove()}};
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}on(true)});['pointerup','pointercancel'].forEach(v=>b.addEventListener(v,()=>setTimeout(()=>on(false),250)));b.addEventListener('contextmenu',e=>e.preventDefault());
  $('form').onsubmit=e=>{e.preventDefault();const i=$('input'),t=i.value.trim();if(!t||!r.ws||r.ws.readyState!==1)return;tell(r,{t:'q',text:t});i.value='';i.blur()}},fall)}
const tell=(r,m)=>{if(r.ws&&r.ws.readyState===1)r.ws.send(JSON.stringify(m))};
const open5=r=>r.ph==='share'&&r.round.state==='open'&&(!r.round.sent||r.round.again)&&Date.now()<r.round.until; /* the question is open; an answer can be said over until the time is up */
const clock=ms=>{const l=Math.max(0,Math.ceil(ms/1000));return Math.floor(l/60)+':'+String(l%60).padStart(2,'0')};
function talkLine(r){if(at!=='talk')return;const h=$('h2');if(!h)return;const up=r.ws&&r.ws.readyState===1,f=r.floor,o=r.round,pl=r.ph==='share'&&o.playing;let a='',b='';
  if(W)W.voice(r.mine&&r.mine.on?r.me:f.state==='on'?f.seat:pl?pl.seat:-1);
  if(!up)a='finding the room again';
  else if(r.mine&&r.mine.on)a=f.you&&f.state?'everyone hears you':o.text||ASK;
  else if(f.state&&f.you)a='your question';
  else if(f.state)a=f.state==='on'?'someone is asking':'a question, out loud';
  else if(open5(r))a=o.text||ASK;
  else if(pl){if(pl.you)r.heard=true;a=pl.you?'everyone is hearing you':pl.name||'someone';b=o.text||ASK}
  else if(r.ph==='share'&&o.state==='open'){a=o.text||ASK;b='someone is still speaking'}
  else if(r.ph==='share'&&o.state==='play'){a='';b=''} /* the quiet between two answers */
  else if(r.on){a=WHO+' is speaking';b=r.ph==='ask'?'live · questions':'live'}
  else if(r.ph==='share')a='the round'
  else a=r.ph==='ask'?'questions':'waiting for '+WHO;
  if(h.textContent!==a)h.textContent=a;if(!(r.mine&&r.mine.on)&&!(f.state&&f.you)&&!open5(r))$('.wh').textContent=b;
  const q=$('.qq');if(q&&q.textContent!==r.q){q.style.opacity=0;setTimeout(()=>{q.textContent=r.q;q.style.opacity=1},r.q?350:600)}}
/* what you can do now: answer the round's question, ask one of your own out loud, or be done speaking */
function turn(r){if(at!=='talk')return;const el=$('.turn'),f=r.floor,o=r.round,form=$('form'),wh=$('.wh'),mine=r.mine&&r.mine.on,yours=!!(f.state&&f.you);if(!el)return;
  B.classList.toggle('q',open5(r)||!!(r.mine&&r.mine.hold));form.hidden=!(r.ph==='talk'||r.ph==='ask')||yours||!!mine;if(form.hidden)form.classList.remove('after');clearInterval(r.count);
  const put=(k,h,fn)=>{if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=h}el.querySelectorAll('button').forEach(b=>b.onclick=fn)},every=f=>{f();r.count=setInterval(f,250)};
  if(mine&&r.mine.hold){put('mine','<p class="few">let go when you’re done.</p>',null);every(()=>{const l=r.mine?r.mine.until-Date.now():0;wh.textContent=l>0?clock(l):'finish your thought';if(r.mine&&l<=-3e4)done(r)});return} /* a minute, and quietly half of another */
  if(mine){put('done','<button class="jn">done</button>',()=>done(r));every(()=>{wh.textContent=clock(r.mine.until-Date.now());if(Date.now()>=r.mine.until)done(r)});return}
  if(yours){put('ask','<button class="jn">speak</button>',()=>mineOn(r));wh.textContent='everyone will hear you.';return}
  if(open5(r)){put('answer'+!!o.sent,`<p class="few">${o.sent?'yours is ready. hold again to say it over.':'take your time. then hold the button and speak,<br>for about a minute. everyone will hear it.'}</p>`,null);
    every(()=>{wh.textContent=clock(o.until-Date.now());if(!open5(r)){turn(r);talkLine(r)}});return}
  if((r.ph==='talk'||r.ph==='ask')&&!f.state){put('hand'+r.hand,`<button class="soft2">${r.hand?'your hand is up':'ask out loud'}</button>`,()=>{r.hand=!r.hand;tell(r,{t:'hand',on:r.hand});turn(r)});return}
  put('','',null)}
/* your voice: an answer, which waits until everyone's are played, or a question out loud, which everyone hears now */
async function mineOn(r,hold){if(r.mine)return;const ask=!!(r.floor.you&&r.floor.state),m=r.mine={hold,on:false,level:null,stop(){}},b=$('.turn .jn');if(b)b.disabled=true;
  let st;try{session('play-and-record');st=await navigator.mediaDevices.getUserMedia({audio:true});
    const ok=()=>R===r&&r.mine===m&&!m.up&&(ask?r.floor.you&&r.floor.state:open5(r));if(!ok())throw m.up?1:0; /* the phone's own question took the finger away */
    const c=await referentVoice.capture(st,p=>{if(m.on&&r.ws&&r.ws.readyState===1&&(!ask||r.ws.bufferedAmount<120000)){const d=new Uint8Array(p.length+1);d[0]=3;d.set(p,1);r.ws.send(d.buffer)}});
    if(!ok()){c.stop();throw m.up?1:0}
    if(P)P.clear();m.stop=()=>c.stop();m.level=()=>Math.min(1.2,c.level()*9);m.ask=ask;m.until=Date.now()+6e4;tell(r,ask?{t:'speak'}:{t:'answer',on:true});m.on=true;turn(r);talkLine(r)}
  catch(e){if(st)st.getTracks().forEach(t=>t.stop());if(r.mine===m)r.mine=null;session('playback');const x=$('.turn .jn');if(x)x.disabled=false;if(e&&at==='talk'){const w=$('.few')||$('.wh');if(w)w.textContent=e===1?'now hold it, and speak.':'the microphone is off. allow it for referent, then try again.'}}}
function done(r){const m=r.mine;if(!m)return;mineOff(r);if(m.ask)tell(r,{t:'done'});else{r.round.sent=r.round.sent||Date.now()-(m.until-6e4)>600;tell(r,{t:'answer',on:false})}turn(r);talkLine(r)}
function mineOff(r){if(!r.mine)return;const m=r.mine;r.mine=null;m.stop();session('playback');if(P&&P.ctx.resume)P.ctx.resume();r.kept.splice(0).forEach(b=>P&&P.push(b,.3))}
function ending(){if(P)setTimeout(()=>{if(!R&&P){P.close();P=null}},5000);screen('end',`${sign('#f4dfba','c')}<p class="wh">until next Sunday.</p>`,()=>{B.onclick=()=>{B.onclick=null;leave()}},true)}
function finish(key,how){if(!S.done[key]){S.done[key]=E.open()?how:'guest';if(/^\d/.test(key))S.last=Date.now();save();top()}}
function stop(){const r=R;R=null;if(!r)return;clearInterval(r.timer);clearInterval(r.count);mineOff(r);micOff(r);if(r.ws)try{r.ws.close()}catch(e){}wake(false)}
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
    try{const q=await fetch(SERVER+'/talk/'+l.key+'/'+sent,{cache:'no-store'});if(q.status===404){if(R===r){stop();poll().then(()=>page())}return}const b=new Uint8Array(await q.arrayBuffer());if(R===r){for(let i=0;i<b.length;i+=24000)P.push(b.subarray(i,i+24000),.3);sent++}}catch(e){await new Promise(z=>setTimeout(z,1500))}getting=false},250)}

/* to try the drop alone (dev): a few seconds of the sit, then the drop, and the water answers whatever this phone's microphone hears. Nothing is kept or sent */
async function tryDrop(){if(R)return;sound();wake(true);const r=R={ph:'try'};let level=()=>0,line='speak, and watch the water.';sitScreen('the last seconds of a sit');
  try{session('play-and-record');const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}}),end=()=>st.getTracks().forEach(t=>t.stop());
    if(R!==r){end();if(!R)session('playback');return}r.mic={stop:end};level=referentVoice.loud(P.ctx,P.ctx.createMediaStreamSource(st))}
  catch(e){if(R!==r)return;session('playback');line='the microphone is off, so the water stays still.'}
  r.timer=setTimeout(()=>{if(R!==r)return;P.bell();r.timer=setTimeout(()=>{if(R===r)screen('talk',`${POOL(true)}<p class="wh">${line}</p></div>`,()=>pool(level,true),true)},900)},6000)}
function rest(r){if(r.at>=0&&S.later[r.key]){S.later[r.key].part=r.at;save()}}

/* open at the doors, having chosen to drop in: straight to one arrive. Never over a practice, and only once */
function auto(){const s=N.next;if(!s||R||went[s.key]||!S.in[s.key]||(shown()&&!onPage())||!E.free())return;const ph=phase(s,now());if(ph==='doors'){went[s.key]=1;arrive(s)}else if(ph==='sit'){went[s.key]=1;at==='info'?paint():page()}}
/* near a droplet, before anything has loaded: home holds reflect's question back until after it */
const due=()=>coming||Object.entries(S.in).some(([k,t])=>{const x=Date.now()-t;return !S.done[k]&&x>-10*6e4&&x<20*6e4});

const css=document.createElement('style');css.textContent=`
#drT{position:fixed;left:50%;top:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 46px);transform:translateX(-50%);z-index:4;display:flex;align-items:center;gap:7px;padding:10px 14px;transition:opacity .6s ease}#drT[hidden]{display:none}
#drT svg{width:20px;height:20px;overflow:visible}#drT span{font-size:13px;color:var(--grey);white-space:nowrap}
#drT.only svg{width:26px;height:26px}
#drT.corner{left:auto;right:calc(env(safe-area-inset-right,0px) + 14px);top:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 30px);transform:none;flex-direction:column;gap:2px;padding:6px 0;width:56px}#drT.corner svg{width:26px;height:26px}#drT.corner span{font-size:11px}
body:has(#home.away) #drT,body:has(#dr.on) #drT,body:has(#test:not([hidden])) #drT,body:has(#rsf.on) #drT,body:has(#black.on) #drT{opacity:0;pointer-events:none}
#dr{position:fixed;inset:0;z-index:7;background:#000;opacity:0;pointer-events:none;transition:opacity .6s ease;text-align:center;overflow:hidden}#dr.on{opacity:1;pointer-events:auto}
#dr .b{position:absolute;inset:0;opacity:0;transition:opacity .6s ease;display:flex;flex-direction:column;align-items:center;padding:0 44px}#dr .b.slow{transition-duration:1.8s}#dr .b.up{opacity:1}
#dr .c{width:44px;height:44px;margin-bottom:22px;overflow:visible;flex:none}#dr h2{font-weight:400;font-size:17px;color:var(--ink);margin:0 0 8px}#dr p{margin:0}
#dr .wh,#dr .ab,#dr .lo,#dr .up1{font-size:13px;color:var(--grey);line-height:1.6}#dr .wh{min-height:21px}#dr .up1.w{color:var(--ink);font-size:16px}
#dr .pool{position:absolute;left:0;top:0;width:100%;height:60%;pointer-events:none}#dr .turn{display:flex;flex-direction:column;align-items:center;width:100%}#dr .turn .jn:disabled{opacity:.4}#dr .soft2{color:var(--grey);font-size:13px;padding:14px 18px}#dr .few{font-size:12px;line-height:1.6;color:var(--grey);margin-top:12px!important}
#dr .hold{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);width:76px;height:76px;margin-left:-38px;display:grid;place-items:center;touch-action:none}#dr .hold i{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--grey);transition:background .5s ease,border-color .3s ease,transform .3s ease}#dr .hold.dn i{background:var(--ink);border-color:var(--ink);transform:scale(.92)}
html.keys #dr{bottom:var(--kb,0px)}html.keys #dr .hold,html.keys #dr .hint{visibility:hidden}html.keys #dr form:not(.nx){bottom:12px;right:66px}html.keys #dr .talk .pool{height:36%}html.keys #dr .talk .under{top:34%}html.keys #dr .talk .turn{display:none}html.keys #dr .talk .qq{margin-top:10px}html.keys #dr .soft{top:min(calc(50% + 172px),calc(100% - 40px))} /* the keys are up: the page is what's above them (Dec 23) */
#dr .hint{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);left:30px;right:30px;font-size:12px;color:var(--grey);pointer-events:none;transition:opacity 1s ease}
#dr form[hidden],#dr .q .hint{display:none}#dr .q .hold i{width:60px;height:60px;border-color:var(--ink)}
#dr .nam{position:absolute;top:calc(50% - 158px);left:50%;width:210px;margin-left:-105px}#dr .nam input{width:100%;font:inherit;font-size:16px;color:var(--ink);background:none;border:0;border-bottom:1px solid #342e26;border-radius:0;outline:none;padding:9px 0;text-align:center;-webkit-user-select:text;user-select:text}#dr .nam input::placeholder{color:#7a715e}
#dr .under{position:absolute;top:57%;left:44px;right:44px;display:flex;flex-direction:column;align-items:center}#dr .after{animation:dru 2s ease 4s both}@keyframes dru{0%{opacity:0}100%{opacity:1}}
#dr .how,#dr .end{padding-top:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 180px)}#dr .end{padding-top:42vh}
#dr .drop{position:absolute;left:50%;top:34%;width:150px;height:170px;transform:translate(-50%,-50%);display:grid;place-items:center}#dr .drop svg{width:110px;height:110px;overflow:visible}#dr .drop path{fill:#f4dfba;fill-opacity:0;transition:fill-opacity .8s ease}#dr .drop.full path{fill-opacity:1}#dr .drop.now svg{animation:drn 5s ease-in-out infinite}@keyframes drn{0%,100%{opacity:.45}50%{opacity:1}}
#dr .nx .wh:first-child{margin-bottom:6px}#dr .nx{position:absolute;top:calc(34% + 104px);left:44px;right:44px;display:flex;flex-direction:column;align-items:center}
#dr .drN{position:absolute;left:1px;bottom:calc(env(safe-area-inset-bottom,0px) + 3px);padding:18px 14px;font-size:12px;color:rgba(142,127,104,.85);letter-spacing:.02em}
#dr .jn{width:100%;max-width:302px;border:1.5px solid var(--ink);border-radius:24px;padding:12px 0;font-size:16px;color:var(--ink);margin:20px 0 0;transition:border-color .4s,color .4s}#dr .jn.yes{border-color:var(--dim);color:var(--grey)}#dr .ab{margin-top:16px}
#dr .up1{position:absolute;top:calc(50% - 138px);left:30px;right:30px}#dr .lo{position:absolute;top:calc(50% + 84px);left:30px;right:30px}
#dr .ring,#dr .dot,#dr .breath{position:absolute;left:50%;top:calc(50% - 20px);transform:translate(-50%,-50%);touch-action:none}
#dr .ring{width:170px;height:170px}#dr .ring circle{fill:none;stroke-width:5}
#dr .dot{width:120px;height:120px;display:grid;place-items:center}#dr .dot:before{content:'';position:absolute;width:62px;height:62px;border-radius:50%;background:rgba(244,223,186,.12);transition:transform .4s ease}#dr .dot.dn:before{transform:scale(1.35)}
#dr .dot i{width:28px;height:28px;border-radius:50%;background:var(--ink)}#dr .dot.still:before{display:none}#dr .dot.still i{background:var(--dim);transition:background .5s ease,transform .5s ease}#dr .dot.still i.voice{background:var(--ink);transform:scale(1.25)}
#dr .soft{position:absolute;top:calc(50% + 172px);color:var(--dim);font-size:13px;padding:10px 16px}
#dr .breath{width:120px;height:120px}#dr .breath i{position:absolute;inset:0;border-radius:50%;background:var(--ink);animation:drb 10s ease-in-out infinite}@keyframes drb{0%,100%{transform:scale(.3);opacity:.14}50%{transform:scale(1);opacity:.5}}
#dr .fade{animation:drf 9s ease both}@keyframes drf{0%,65%{opacity:1}100%{opacity:0}}
#dr .qq{margin-top:22px;font-size:17px;line-height:1.45;color:var(--ink);transition:opacity .4s ease;max-width:300px;overflow-wrap:anywhere}
#dr .wd input{width:180px;font:inherit;font-size:16px;color:var(--ink);background:none;border:0;border-bottom:1px solid #342e26;border-radius:0;outline:none;padding:9px 0;margin-top:10px;text-align:center;-webkit-user-select:text;user-select:text}#dr .wd input::placeholder{color:#7a715e}
#dr form:not(.nx){position:absolute;left:30px;right:30px;bottom:calc(env(safe-area-inset-bottom,0px) + 118px)}#dr form input{width:100%;font:inherit;font-size:16px;color:var(--ink);background:none;border:0;border-bottom:1px solid #342e26;border-radius:0;outline:none;padding:9px 0;-webkit-user-select:text;user-select:text}#dr form input::placeholder{color:#7a715e}
#dr .sent{font-size:12px;color:var(--grey);text-align:left;opacity:0;transition:opacity .5s ease;margin-bottom:4px}#dr .sent.up2{opacity:1}
#dr .ast{position:absolute;right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 12px);width:46px;height:46px;transition:opacity 1s ease}#dr .ast svg{width:30px;height:30px}#dr .b.sit~.ast{opacity:.35}`;
document.head.appendChild(css);
window.referentDroplet={
  start(env){E=Object.assign(E,env);document.body.append(T,D);T.onclick=page;top();poll();if(coming){page();welcome(S.come).then(ok=>{if(!ok&&!may()&&at==='info')leave()},()=>{}).then(()=>{coming=false})}setInterval(()=>{top();auto()},5000);let n=0;setInterval(()=>{if(++n%(S.re?1:20)===0)poll()},15e3)},
  page,top,due,tryDrop,busy:()=>!!R||shown(),
  /* live or heard later, both count; rehearsals don't. One completed as a guest counts once droplet has opened by itself, so an invitation opens nothing else */
  done:all=>Object.keys(S.done).filter(k=>/^\d/.test(k)&&(all||S.done[k]!=='guest')).length,invited,guest:()=>coming||!!S.inv,
  today:()=>!!S.last&&new Date(S.last).toDateString()===new Date().toDateString(), /* one was completed today, live or later: bloom's sign rests for the day */
  when:()=>N.next?DAY[new Date(N.next.at).getDay()].slice(0,3).toLowerCase()+' '+hm(N.next.at):'sundays',
  rehearsal:()=>!!S.re,rehearse(on){S.re=!!on;save();N={next:null,later:null};asked=false;top();return poll()}};
})();
