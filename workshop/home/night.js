/* dream mode (Dec 22): a switch on dream's page in origin's list, off by default. With it off, nothing here runs.
   Night: from 5 pm until 5 am, press and hold origin. It folds into a point, the point is a pupil, and the eye grows round it.
   You set your intention, then press and hold again: the eye shrinks, then closes. That's the last thing you see.
   (Left alone it closes by itself, so falling asleep is fine.)
   Morning: referent opens on the closed eye. A tap opens it and you tell the dream; then the eye draws in to its pupil and
   origin grows back out of it. Origin's sign, bottom right, goes there straight away when there's no dream to tell.
   A tap on origin opens its lessons at any hour, as always; only the hold is new, so a sit or an evening reflect is never in its way.

   What it keeps is one key in the home's own storage, H.dm = {on, shut, wake}. It never writes dream's storage: dream's own page does that */
window.referentNight=function(app){
const INTENT='am i dreaming?',HOW='say it aloud, 3 times'; /* the intention: change its words here */
const HOLD=3000,LEFT=90000; /* the hold; and how long an open eye waits at night before it closes by itself */
const X=180,Y=210,DOT=11*170/320/2,U=2.7*257.8/400,S0=DOT/(8*U),SMALL=.5; /* origin's centre; the point: as wide as its lines; the eye's size, dream's own; the size at which its pupil is the point; its size when closed */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>{t=cl(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
const centre=document.getElementById('centre'),signs=document.getElementById('signs'),star=centre.querySelector('svg'),stage=document.getElementById('stage');
const st=document.createElement('style');st.textContent=`
#centre{touch-action:none}
#night{position:absolute;inset:0;background:#000;z-index:7;touch-action:none}
#night .box{position:absolute;left:0;top:0;width:360px;height:413px;transform:translate(var(--fx,0px),var(--fy,0px)) scale(var(--k,1));transform-origin:0 0}
#nightEye{position:absolute;inset:0;width:360px;height:413px;overflow:visible;pointer-events:none}
#nightTap{position:absolute;left:70px;top:120px;width:220px;height:180px}
#nightWords{position:absolute;left:30px;right:30px;top:312px;text-align:center;font-size:20px;line-height:1.4;opacity:0;transition:opacity 1.4s ease;pointer-events:none}
#nightWords small{display:block;color:var(--info);font-size:14px;margin-top:10px}
#nightOut{position:absolute;right:0;bottom:var(--sb,0px);width:58px;height:54px;transform:scale(var(--k,1));transform-origin:100% 100%;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .6s ease}
#nightWords.on,#nightOut.on{opacity:1}#nightOut.on{pointer-events:auto}#nightOut svg{width:30px;height:30px;overflow:visible}
#dev,#tbar{transition:opacity .4s ease}body.nighting #dev,body.nighting #tbar{opacity:0;pointer-events:none}`;
document.head.appendChild(st);
const box=document.createElement('div');box.id='night';box.hidden=true;
box.innerHTML='<div class="box"><svg id="nightEye" viewBox="0 0 360 413" aria-hidden="true"></svg><button id="nightTap" aria-label="the eye"></button><div id="nightWords"></div></div><button id="nightOut" aria-label="origin">'+referentSign.svg('origin','#9a9a9a')+'</button>';
stage.appendChild(box);
const eyeEl=box.querySelector('#nightEye'),words=box.querySelector('#nightWords'),out=box.querySelector('#nightOut'),tap=box.querySelector('#nightTap');
words.textContent=INTENT;{const s=document.createElement('small');s.textContent=HOW;words.appendChild(s)}

const dm=()=>app.H().dm||{};
const set=o=>{app.H().dm=Object.assign({},dm(),o);app.save()};
const on=()=>!!dm().on&&app.ready();
/* a night runs from 5 pm to 5 am; unlocked in the test settings, the hold works at any hour */
const late=()=>{const h=new Date().getHours();return h>=17||h<5||app.dev()};
const dayStart=()=>{const d=new Date();if(d.getHours()<5)d.setDate(d.getDate()-1);d.setHours(5,0,0,0);return d.getTime()};
/* closed by hand it stays closed until it's opened; a night it was never closed, it's still closed in the morning, until noon */
const closed=()=>{const m=dm(),h=new Date().getHours(),w=m.wake||0;return (m.shut||0)>w||(h>=5&&h<12&&w<dayStart())};

/* state: off, hold (origin folding), moving, night (open, the intention), shut, telling */
let state='off',run=0,idle=0;
/* the eye, as dream draws it: o 0 closed to 1 open; s its size; a the lid's and lashes' opacity; l grey to white. Open, its pupil is exactly origin's centre */
const CL={lid:[-36,-6,-22,14,22,14,36,-6],lash:[[-24.48,5.6,-28.68,16.6],[-8.64,10.4,-10.04,21.4],[8.64,10.4,10.04,21.4],[24.48,5.6,28.68,16.6]]};
const OP={lid:[-36,10,-22,-12,22,-12,36,10],lash:[[-24.48,-2.56,-28.68,-13.56],[-8.64,-7.84,-10.04,-18.84],[8.64,-7.84,10.04,-18.84],[24.48,-2.56,28.68,-13.56]]};
function eye(o,s,a,l){const t=ease(o/.55),q=ease((o-.55)/.45),c=`rgb(${[138,135,132].map((v,i)=>Math.round(mix(v,[250,249,246][i],l))).join(',')})`;
  const A=`stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"`,m=(p,r)=>p.map((v,i)=>mix(v,r[i],t).toFixed(2)),L=m(CL.lid,OP.lid);
  eyeEl.innerHTML=`<g transform="translate(${X} ${Y}) scale(${(s*U).toFixed(4)}) translate(0 ${mix(-4,-11,ease(o)).toFixed(2)})"><g opacity="${a.toFixed(3)}"><path d="M${L[0]} ${L[1]}C${L[2]} ${L[3]} ${L[4]} ${L[5]} ${L[6]} ${L[7]}" ${A}/>`+
    CL.lash.map((k,j)=>{const r=m(k,OP.lash[j]);return `<line x1="${r[0]}" y1="${r[1]}" x2="${r[2]}" y2="${r[3]}" ${A}/>`}).join('')+
    `</g>${q>.01?`<circle cy="11" r="${mix(5.5,8,q).toFixed(2)}" fill="${c}" opacity="${q.toFixed(3)}"/>`:''}</g>`}
/* origin drawn in toward its centre: p 0 whole, 1 only the point. Its arms keep their width as they shorten */
function fold(p){if(p<=0){star.style.clipPath='';signs.style.opacity='';document.body.classList.remove('nighting');return}
  star.style.clipPath=`circle(${mix(86,DOT,ease((p-.1)/.9)).toFixed(2)}px at 50% 50%)`;signs.style.opacity=String(1-ease(p/.6));document.body.classList.toggle('nighting',p>.08)}
/* one animation at a time; a frame that comes late (the app was away) never jumps */
function play(ms,f){const me=++run;return new Promise(ok=>{let t=0,last=performance.now();const step=n=>{if(me!==run)return;t=Math.min(1,t+Math.min(50,n-last)/ms);last=n;f(t);if(t<1)requestAnimationFrame(step);else ok()};requestAnimationFrame(step)})}
const hm=document.getElementById('home'),cover=on=>{box.hidden=!on;hm.classList.toggle('away',on); /* away: reflect doesn't offer itself under the eye */box.style.transition='none';box.style.opacity=on?1:0};
const corner=on=>out.classList.toggle('on',on);

/* a press that grows while held and draws back when let go: draw(p) each frame, done() at the end, undone() if let go */
function press(draw,done,undone){const me=++run;let up=false,p=0,t=0,last=performance.now();
  /* only lifting the finger lets go: iPhone can cancel a long press (pointercancel) with the finger still down, and the hold carries on. Leaving the app lets go too */
  const ev=['pointerup','touchend'],away=()=>{if(document.hidden)lift()},lift=()=>{up=true;ev.forEach(e=>removeEventListener(e,lift));document.removeEventListener('visibilitychange',away)};
  ev.forEach(e=>addEventListener(e,lift));document.addEventListener('visibilitychange',away);
  const step=n=>{if(me!==run)return;const d=Math.min(50,n-last);last=n;t+=d;
    if(up)p=Math.max(0,p-d/700);else if(t>250)p=Math.min(1,p+d/HOLD); /* the first quarter second is still, so a tap stays a tap */
    draw(p);if(p>=1){done();return}if(up&&p<=0){undone();return}requestAnimationFrame(step)};requestAnimationFrame(step)}

/* ---- night ---- */
let held=false,quiet=false;
/* no callout or magnifier while origin is held: the touch is the hold's. That also stops the phone's own click, so a short touch is passed on as a tap */
const canHold=()=>state==='off'&&on()&&late()&&!app.H().open;
centre.addEventListener('touchstart',e=>{quiet=canHold()||state==='hold';if(quiet)e.preventDefault()},{passive:false});
centre.addEventListener('pointerdown',()=>{held=false;if(!canHold())return;state='hold';
  press(p=>{if(p>0)held=true;fold(p)},()=>{state='moving';night()},()=>{state='off';fold(0);if(quiet&&!held)centre.click();quiet=false;held=false})});
centre.addEventListener('click',e=>{if(held){held=false;e.stopImmediatePropagation();e.preventDefault()}},true); /* letting go of a hold isn't a tap: the lessons stay shut */
async function night(){eye(1,S0,0,1);cover(true);corner(false);app.load();
  await play(2400,t=>eye(1,mix(S0,1,ease(t)),ease(t/.5),1));
  state='night';words.classList.add('on');corner(true);clearTimeout(idle);idle=setTimeout(()=>{if(state==='night'){state='moving';words.classList.remove('on');play(3600,shrink).then(shut)}},LEFT)}
/* the eye shrinks first, then closes: the pupil goes, then the lid comes down */
function shrink(p){eye(1-ease((p-.45)/.55),mix(1,SMALL,ease(p/.55)),1,1-ease((p-.45)/.55))}
function shut(){clearTimeout(idle);run++;state='shut';shrink(1);words.classList.remove('on');corner(false);set({shut:Date.now()});app.load().then(w=>{try{w.dreamSlept&&w.dreamSlept()}catch(e){}})}

/* ---- morning ---- */
function morning(){run++;state='shut';fold(0);cover(true);shrink(1);words.classList.remove('on');corner(true);app.load()}
const opens=t=>shrink(1-t);
async function tell(){state='moving';corner(false);set({wake:Date.now()});
  let w=app.frame();try{w&&w.audio&&w.audio()}catch(e){} /* the sound is opened by the tap itself */
  const loaded=app.load();await play(1300,opens);w=await loaded;try{w.dreamWoke&&w.dreamWoke()}catch(e){}
  if(!w||typeof w.openTell!=='function'){cover(false);state='off';app.fallback();return}
  ownEye(false);app.show();w.openTell();state='telling';box.style.transition='opacity .6s ease';box.style.opacity=0;box.style.pointerEvents='none';
  setTimeout(()=>{if(state==='telling')box.hidden=true},650)}
/* dream's own page has an eye too, a little higher: out of sight while ours hands over to the telling and back, so there's only ever one */
function ownEye(on){try{app.frame().document.getElementById('home').style.visibility=on?'':'hidden'}catch(e){}}
/* the dream is told (or left): the eye comes back over it, then origin */
function told(){if(state!=='telling')return;state='moving';eye(1,1,1,1);box.hidden=false;void box.offsetWidth;box.style.opacity=1;box.style.pointerEvents='';
  setTimeout(()=>{app.hide();ownEye(true);hm.classList.add('away');home()},750)}
/* the eye draws in to its pupil, and origin grows out of it */
async function home(){state='moving';words.classList.remove('on');corner(false);clearTimeout(idle);
  fold(1);hm.classList.remove('away');
  await play(1300,t=>eye(1,mix(1,S0,ease(t)),1-ease((t-.4)/.6),1));
  cover(false);await play(1500,t=>fold(1-t));fold(0);state='off';app.home()}
async function skip(){if(state==='night'){home();return}if(state!=='shut')return;state='moving';corner(false);set({wake:Date.now()});await play(900,opens);home()}

box.addEventListener('touchstart',e=>{if(state==='night'&&!out.contains(e.target))e.preventDefault()},{passive:false});
let from='';box.addEventListener('pointerdown',e=>{from=state;if(out.contains(e.target))return;
  if(state==='night'){words.classList.remove('on');press(shrink,shut,()=>{words.classList.add('on')})}
  else if(state==='shut'&&!tap.contains(e.target))corner(true)});
tap.addEventListener('click',e=>{if(state==='shut'&&(from==='shut'||!e.detail))tell()}); /* the touch that closed it doesn't open it again */
out.addEventListener('click',skip);
document.addEventListener('contextmenu',e=>{if(state!=='off')e.preventDefault()});
/* the phone locks, or the app is left, with the eye open at night: it's closed */
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='night')shut();return}
  if(state==='shut')corner(true);else wake()});
/* as the app opens or comes back: the closed eye first, if it's closed and nothing else is going on */
function wake(){if(state==='off'&&on()&&closed()&&app.free())morning();return state!=='off'}

return {wake,told,words:INTENT,on:()=>!!dm().on,
  up:()=>state!=='off'&&state!=='telling', /* the eye is on the screen */
  busy:()=>state!=='off'&&state!=='shut', /* no update may load now: a hold, a movement, or a dream being told */
  toggle(){set(dm().on?{on:0}:{on:1,shut:0,wake:Date.now()})}}; /* turned on, the first eye is tonight's */
};
