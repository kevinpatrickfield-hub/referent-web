/* dream mode (Dec 23: no switch; it begins with a hold at bedtime and ends with a hold on waking). It's there once dream has opened in
   origin's list. Someone who never holds origin at night never meets it.
   What you see is the puck's doorway (puck/doorway/index.html), with its drawing and its order.
   Night, from 7 pm until 5 am (Kevin, Dec 24: "opens at 7 pm"): tap and hold origin, and you go in through it. As you hold, the signs fade away, origin's grey and dashed lines
   become whole and white, and they turn and draw into the point under your finger. Let go before that and it all settles back. From the point it
   carries you: it opens into the iris and its black pupil, with no lid, and you pass into the dark. A thin white rim stays round you and you set your
   intention. Press and hold again: you come back out, the lid and lashes come into view, and the lid closes. That's the last thing you see.
   (Left alone it closes by itself, so falling asleep is fine.)
   Morning: if it was closed last night, referent opens on the closed eye. Press and hold: the lid lifts as you hold (let go and it closes again), you go
   into the pupil and tell the dream inside its rim. Then you come out the way you went in: the rim closes to the point, and origin's lines grow out of
   it, large, and shrink as they turn and lock into home. That ends it: nothing more until you hold origin on another night.
   Recording begins once the lid is up, before you go in. A tap during the morning's movements goes straight to what they lead to.
   "not yet", under the intention, goes back home with no night recorded. In the morning, origin's sign, bottom right, goes to origin when there's no dream to tell.
   A tap on origin opens its lessons at any hour, as always. By day the same hold opens the dream book, and the same hold in the middle of the book closes it.
   Every hold is the same 7 seconds, going in and coming out (Kevin, Dec 26).

   This is the only way in and out (Kevin, Dec 25), and dream has no sign: it's a secret door, hidden (Kevin, Dec 26). In the dream book you read, interpret, and tell a dream
   after a night the eye was never closed. The book says how to hold origin.

   What it keeps is one key in the home's own storage, H.dm = {on, shut, wake, whole, read}: whole, once a night closed at bedtime has been opened by telling
   its dream; read, once dream's about card has been opened from home: the first hold by day opens the card, and every one after it the book. It never writes dream's storage: dream does that */
window.referentNight=function(app){
const INTENT=['I will wake up','inside my dream.'],HOW='Say your intention 3 times out loud:'; /* the intention, in its two lines, and the small line above it (Kevin, Dec 24: waking in the dream tonight, and in this one; before it, 'when I’m dreaming, I will know I’m dreaming' and 'am i dreaming?'): change the words here. They come up while you hold at bedtime, above the eye, clear of the hand, and stay inside until the eye closes */
const NIGHT=19,MORNING=5,LEFT=90000; /* the hours: night and morning; and how long an open eye waits at night before it closes by itself */
const SAY={bed:`From ${NIGHT-12}pm, tap and hold the center of home for 7 seconds, right before going to bed.`,wake:'tap and hold upon waking.',about:'Tap and hold upon waking to record your dream. Come back later to unravel it.'}; /* Kevin's words, Dec 24 and 25: on the about card and in the book, and under the closed eye in the morning. The 7 seconds are ENTER, below */
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},ez=t=>.5-.5*Math.cos(Math.PI*cl(t));
const centre=document.getElementById('centre'),stage=document.getElementById('stage');
const st=document.createElement('style');st.textContent=`
#centre{touch-action:none}
#night{position:absolute;inset:0;background:#000;z-index:7;touch-action:none}
#night canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:opacity .4s ease}
#nightTap{position:absolute;border-radius:50%}
#nightWords,#nightAsk{position:absolute;left:0;right:0;line-height:1.4;text-align:center;opacity:0;transform:translateY(-50%);pointer-events:none}#nightWords{transition:opacity 1.4s ease}#nightAsk{transition:opacity .8s ease;transform:translateY(-100%)}#nightAsk.on{opacity:1}
#nightWords small,#nightAsk small{display:block;margin-bottom:.8em;color:#8e7f69}
#nightHint{position:absolute;left:0;right:0;text-align:center;color:#8e7f69;opacity:0;transition:opacity .8s ease;pointer-events:none}#nightHint.on{opacity:1}
#nightNot{position:absolute;left:50%;bottom:calc(var(--sb,0px) + 26px);transform:translateX(-50%);padding:16px 26px;font-size:15px;color:var(--info);opacity:0;pointer-events:none;transition:opacity 1.4s ease}#nightNot.on{opacity:1;pointer-events:auto}
#nightOut{position:absolute;right:0;bottom:var(--sb,0px);width:58px;height:54px;transform:scale(var(--k,1));transform-origin:100% 100%;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .6s ease}
#nightWords.on,#nightOut.on{opacity:1}#nightOut.on{pointer-events:auto}#nightOut svg{width:30px;height:30px;overflow:visible}
#dev,#tbar{transition:opacity .4s ease}body.nighting #dev,body.nighting #tbar{opacity:0;pointer-events:none}`;
document.head.appendChild(st);
const box=document.createElement('div');box.id='night';box.hidden=true;
box.innerHTML='<canvas aria-hidden="true"></canvas><button id="nightTap" aria-label="the eye"></button><div id="nightWords"></div><div id="nightAsk"></div><div id="nightHint"></div><button id="nightNot">not yet</button><button id="nightOut" aria-label="origin">'+referentSign.svg('origin','#9f917a')+'</button>';
stage.appendChild(box);
const cv=box.querySelector('canvas'),g=cv.getContext('2d'),hint=box.querySelector('#nightHint'),not=box.querySelector('#nightNot'),words=box.querySelector('#nightWords'),ask=box.querySelector('#nightAsk'),out=box.querySelector('#nightOut'),tap=box.querySelector('#nightTap');
words.innerHTML=ask.innerHTML=`<small>${HOW}</small>${INTENT.join('<br>')}`;hint.textContent=SAY.wake;

const dm=()=>app.H().dm||{};
const set=o=>{app.H().dm=Object.assign({},dm(),o);app.save()};
const may=()=>app.ready()&&app.open(); /* dream has opened */
/* bedtime, by the clock alone: having everything unlocked doesn't open the night by day (Kevin, Dec 25). To try it at another hour, the test settings can say it's night, until the app is next opened */
let force=false;const late=()=>{const h=new Date().getHours();return force||h>=NIGHT||h<MORNING};
/* closed at night, it stays closed until it's opened. A night it was never closed leaves the morning as it is. on 0: switched off, back when there was a switch */
const closed=()=>{const m=dm();return m.on!==0&&(m.shut||0)>(m.wake||0)};

/* state: off, hold (going in, while held), moving, dusk (going in), night (inside, the intention), closing, shut, opening (the lid lifting, while held), telling */
let state='off',run=0,idle=0,hurry=null;

/* ---- the drawing: the puck's own, in its units (a round screen 466 across, so 233 from the centre to the edge) ----
   On the phone that circle is as wide as the screen, centred on origin. The pupil is round, so its rim is too, with black above and below:
   the iris fills that circle and no more, so going in never floods a dark room with white */
const EDGE=233,RIM=216,E=2.33,IR=19,PU=11.8,HU=170/320,AL=148,WIDE=11,LIFT=6;
let W=0,H=0,CX=0,CY=0,K=1,S=1,POINT=3.6,last=null;
const ABOVE=195,UNDER=185,lineSize=()=>Math.max(16,20*S); /* the line under the closed eye, clear of its lashes; and the bottom of the intention above the open one */
function fit(){const b=stage.getBoundingClientRect(),r=centre.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);
  W=b.width;H=b.height;CX=r.left+r.width/2-b.left;CY=r.top+r.height/2-b.top;K=r.width/170; /* K: home's units, so the lines land exactly on home */
  S=Math.min(K/1.25,(W/2-6)/EDGE);POINT=WIDE*HU/2*K/S; /* the point: as wide as origin's lines */
  cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv._d=d;
  const small=Math.max(14,17*S)+'px';words.style.top=CY+'px';ask.style.top=CY-ABOVE*S+'px';[words,ask].forEach(e=>{e.style.fontSize=26*S+'px';e.firstChild.style.fontSize=small});
  const q=EDGE*S;tap.style.cssText=`left:${CX-q}px;top:${CY-q}px;width:${2*q}px;height:${2*q}px`;hint.style.top=CY+UNDER*S+'px';hint.style.fontSize=lineSize()+'px'}
/* one picture: f draws it, centred, in the puck's units; kept, so turning or resizing the window draws it again */
function paint(f){last=f;const d=cv._d;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(d*S,0,0,d*S,d*CX,d*CY);g.lineCap=g.lineJoin='round';g.globalAlpha=1;f()}
addEventListener('resize',()=>{if(state!=='off'){fit();if(last)paint(last)}});
const INK='#f4dfba',ink=l=>`rgb(${[142,127,105].map((v,i)=>Math.round(mix(v,[244,223,186][i],cl(l)))).join(',')})`;
const disc=(r,c=INK)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,Math.max(0,r),0,7);g.fill()};
const point=()=>disc(POINT);
const band=(ro,w)=>{g.strokeStyle=INK;g.lineWidth=w;g.beginPath();g.arc(0,0,ro-w/2,0,7);g.stroke()};
/* the iris and its pupil grow together, so the eye keeps its proportion as you come closer (Dec 22: the pupil larger, its ratio steady);
   only as the iris meets the edge of the circle does it ease to a stop, and the pupil fills it to the rim */
const IN=RIM/(PU*E),out0=z=>IR*E*z,outer=z=>out0(z)/Math.pow(1+Math.pow(out0(z)/EDGE,8),1/8),FULL=outer(IN); /* IN: the size at which the pupil has become the rim */
const rim=()=>band(FULL,FULL-RIM);
const rimIn=k=>{const ro=mix(FULL,POINT,k),w=mix(FULL-RIM,POINT,k);if(ro<=w)disc(ro);else band(ro,w)}; /* the rim draws in, thinning, and becomes the point */
const iris=(z,pf=1,c=INK)=>{disc(outer(z),c);if(pf>0)disc(PU*E*z*pf,'#000')};
/* the drawn eye: one lid, five lashes, a white iris with a black pupil. The lid turns about the eye's own axis, as a lid rolls over an
   eyeball: closed it hangs below, open it arches above. The iris is always there, full size: the lid uncovers it */
const LID=[[-72,-2],[-40,-42],[40,-42],[72,-2]],bz=(t,i)=>{const u=1-t;return u*u*u*LID[0][i]+3*u*u*t*LID[1][i]+3*u*t*t*LID[2][i]+t*t*t*LID[3][i]};
const LASH=(()=>{const N=400,p=[],acc=[0];for(let i=0;i<=N;i++)p.push([bz(i/N,0),bz(i/N,1)]);for(let i=1;i<=N;i++)acc.push(acc[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return [.16,.34,.5,.66,.84].map(f=>{const i=Math.max(1,acc.findIndex(v=>v>=f*acc[N])),a=p[i],b=p[i-1],tm=Math.hypot(a[0]-b[0],a[1]-b[1]);let nx=(a[1]-b[1])/tm,ny=-(a[0]-b[0])/tm;if(ny>0){nx=-nx;ny=-ny}
    const rm=Math.hypot(a[0],a[1]),dx=nx+a[0]/rm,dy=ny+a[1]/rm,dm=Math.hypot(dx,dy),at=r=>[a[0]+dx/dm*r,a[1]+dy/dm*r];return [at(13),at(31)]})})();
/* open 0..1; light: grey to white; z: how far in; the lines thicken with it, so the whole eye comes closer as one thing (Dec 22); lift: the lid a little higher; la: the lid's and lashes' opacity */
function eye(open,light,z=1,lift=0,la=1){const k=E*z,c=ink(light),lw=5.5*z,cp=Math.cos(Math.PI*(1-ez(open))),T=p=>[p[0]*k,(p[1]*cp-lift)*k];
  const L=[];for(let i=0;i<=64;i++)L.push(T([bz(i/64,0),bz(i/64,1)]));
  if(cp>-.995){g.save();g.beginPath();L.forEach(q=>g.lineTo(q[0],q[1]+lw/2+3*z));g.lineTo(80*k,400*k);g.lineTo(-80*k,400*k);g.closePath();if(la>0)g.clip();iris(z,1,c);g.restore()}
  if(la<=0)return;g.globalAlpha=la;g.strokeStyle=c;g.lineWidth=lw;g.beginPath();L.forEach(q=>g.lineTo(q[0],q[1]));g.stroke();
  LASH.forEach(l=>{const a=T(l[0]),b=T(l[1]);if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)return;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()});g.globalAlpha=1}

/* origin's three lines, white, in home's units and at home's weight whatever their length */
const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),ap=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),nrm=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)};
const rot=(u,a)=>{const [x,y,z]=nrm(u),c=Math.cos(a),s=Math.sin(a),o=1-c;return [[c+x*x*o,x*y*o-z*s,x*z*o+y*s],[y*x*o+z*s,c+y*y*o,y*z*o-x*s],[z*x*o-y*s,z*y*o+x*s,c+z*z*o]]};
const s23=Math.sqrt(2/3),i3=1/Math.sqrt(3),RF=[[Math.SQRT1_2,-Math.SQRT1_2,0],[1/Math.sqrt(6),1/Math.sqrt(6),-s23],[i3,i3,i3]],RT=[0,1,2].map(c=>RF.map(r=>r[c]));
const ANGLE=Math.acos(cl((RT[0][0]+RT[1][1]+RT[2][2]-1)/2,-1,1)),AXIS=[RT[2][1]-RT[1][2],RT[0][2]-RT[2][0],RT[1][0]-RT[0][1]],AXES=[[1,0,0],[0,1,0],[0,0,1]],LOOSE=[[0,.35,-.25],[.3,0,.3],[-.3,.25,0]];
function line(d,len){const q=K/S,x=d[0]*len/s23*HU*q,y=d[1]*len/s23*HU*q;g.strokeStyle=INK;g.lineWidth=WIDE*HU*q;g.beginPath();g.moveTo(-x,-y);g.lineTo(x,y);g.stroke()}
/* the morning, on the opening's clock: from the point at GROW, one line, two, then a third as they turn; large, then shrinking, home size as they lock (LOCKED) */
const GROW=7.2,LOCKED=23,swell=t=>1+.85*sm(7.2,11.5,t)*(1-sm(14.4,22.6,t));
function lines(t){const k=sm(14,LOCKED,t),R=mul(RF,mul(rot(AXIS,ANGLE*(1-k)),rot([.2,1,.1],.9*Math.sin(Math.PI*k)*Math.sin((t-14)*.45)))),loose=sm(14,16,t)*(1-sm(18,23,t));
  AXES.forEach((e,i)=>{const w=sm(...[[7.2,10.2],[10.2,13.2],[14.4,17.4]][i],t);if(w>0)line(nrm(ap(R,e.map((x,j)=>x+LOOSE[i][j]*loose*Math.sin(t*(.3+.07*i)+j*2.1+i)))),AL*s23*w/(1-(1-s23)*k)*swell(t))});
  if(t<10.3)point()}
/* the night: they turn round as they draw into the point, k 0 to 1; or, with no turn, at length f */
function gather(k,f){const R=mul(RF,rot([.35,1,.25],f!=null?0:Math.pow(sm(0,1,k),1.6)*1.5*Math.PI));f=f!=null?f:1-ez((k-.1)/.88);if(f>.002)AXES.forEach(e=>line(ap(R,e),AL*f));if(f<.35)point()}

/* leaving home (Dec 22): origin as it stands on home, its dashes and gaps closing until each line is whole, and all of it turning white: w 0 home, 1 three white lines */
let arms=[];
function whole(w){const q=K*HU/S,n=ez(w/.75),L=window.referentLines,cw=mix(L.w,11,n),gap=mix((L.w/2+L.g)/.866+L.w/2,0,n),c=w=>`rgb(${[76,68,55].map((v,i)=>Math.round(mix(v,[244,223,186][i],w))).join(',')})`;
  const rod=(m,a,b,col,wd)=>{const h=r=>wd?wd/2:11*(1+(m.near?1:-1)*.24*(1-w)*r/AL)/2,an=m.d*Math.PI/180,x=Math.cos(an),y=Math.sin(an),A=h(a)*q,B=h(b)*q;a*=q;b*=q;
    g.fillStyle=col;g.beginPath();g.arc(a*x,a*y,A,an+Math.PI/2,an-Math.PI/2);g.arc(b*x,b*y,B,an-Math.PI/2,an+Math.PI/2);g.closePath();g.fill()};
  arms.slice().sort((p,r)=>p.near-r.near).forEach(m=>{const col=c(m.on?1:ez((w-.1)/.9));
    if(m.near)rod(m,mix(L.near,L.r,n),mix(142.5,AL,n),col);
    else{if(n>.01)rod(m,L.r,mix(L.r,L.far[0][0],n),col);L.far.forEach(([a,b],k)=>rod(m,a,mix(b,k<L.far.length-1?L.far[k+1][0]:AL,n),col))}});
  arms.forEach(m=>rod(m,m.near?0:gap,L.r,INK,cw))} /* the sign at the centre, the gaps before its far arms closing too (Dec 30); its measures are home's, referentLines */
/* everything on home but origin, faded together: k 1 as it is, 0 gone; null puts it back */
let around=[];
const faint=k=>{if(k==null){around.forEach(([e])=>{e.style.opacity=e.style.transition=''});centre.style.opacity=centre.style.transition='';around=[];return}
  if(!around.length)around=[...hm.children,document.getElementById('talk')].filter(e=>e&&e!==centre).map(e=>[e,+getComputedStyle(e).opacity]);
  around.forEach(([e,o])=>{e.style.transition='none';e.style.opacity=o*k})};

/* ---- the four movements, in seconds ---- */
const OPEN=3.5,REST=1.2,ZOOM=5,OPENED=OPEN+REST+ZOOM;
const WHOLE=3.3,DRAW=3.7,ENTER=WHOLE+DRAW,DUSK=ENTER+5.4,WORDS=ENTER+4.8,CLOSED=12; /* ENTER: how long the center is held, to go in and to come out: 7 seconds (Kevin, Dec 25 and 26). From there it carries you */
const morningAt=t=>{const u=t-OPEN-REST;if(t<OPEN)eye(t/OPEN,t/OPEN);else eye(1,1,Math.exp(Math.log(IN)*Math.pow(sm(0,ZOOM,u),2)),LIFT*sm(-REST,ZOOM*.6,u))};
const enterAt=t=>{if(t<WHOLE)whole(t/WHOLE);else if(t<ENTER)gather((t-WHOLE)/DRAW);else{const a=Math.log(POINT/(IR*E)),e=sm(0,5,t-ENTER);iris(Math.exp(a+(Math.log(IN)-a)*e*e),ez((t-ENTER)/1.6))}};
const closeAt=t=>{const e=1-sm(1,6.5,t);eye(1-ez((t-7.6)/3.5),1-sm(9.8,12,t),Math.exp(Math.log(IN)*e*e),0,sm(4.6,6.6,t))};
/* one animation at a time; a frame that comes late (the app was away) never jumps */
function play(ms,f){hurry=null;const me=++run;return new Promise(ok=>{let t=0,last=performance.now();const step=n=>{if(me!==run)return;t=Math.min(1,t+Math.min(50,n-last)/ms);last=n;f(t);if(t<1)requestAnimationFrame(step);else ok()};requestAnimationFrame(step)})}
const hm=document.getElementById('home'),cover=on=>{box.hidden=!on;hm.classList.toggle('away',on); /* away: reflect doesn't offer itself under the eye */document.body.classList.toggle('nighting',on);
  box.style.cssText='';cv.style.opacity='';faint(null)};
const corner=on=>{out.classList.toggle('on',on);if(!on)notYet(false)};
/* in too soon: "not yet" goes back home, and no night is recorded. It's there for the first minute, then the dark is only dark */
let notH=0;function notYet(on){clearTimeout(notH);not.classList.toggle('on',on);if(on)notH=setTimeout(()=>notYet(false),60000)}

/* at bedtime the intention comes up above what you're holding, once the signs around it have mostly gone; let go and it goes too */
const intend=on=>ask.classList.toggle('on',on);

/* a press that grows while held and draws back when let go: draw(p) each frame, done() at the end, undone() if let go */
function press(draw,done,undone,still=250,w=window){const hold=ENTER*1000;const me=++run;let up=false,p=0,t=0,last=performance.now();
  /* only lifting the finger lets go: iPhone can cancel a long press (pointercancel) with the finger still down, and the hold carries on. Leaving the app lets go too */
  const ev=['pointerup','touchend'],both=new Set([window,w]),away=()=>{if(document.hidden)lift()},lift=()=>{up=true;both.forEach(w=>ev.forEach(e=>w.removeEventListener(e,lift)));document.removeEventListener('visibilitychange',away)};
  both.forEach(w=>ev.forEach(e=>w.addEventListener(e,lift)));document.addEventListener('visibilitychange',away);
  const step=n=>{if(me!==run)return;const d=Math.min(50,n-last);last=n;t+=d;
    if(up)p=Math.max(0,p-d/(hold*.45));else if(t>still)p=Math.min(1,p+d/hold); /* the first quarter second is still, so a tap stays a tap */
    draw(p);if(p>=1){done();return}if(up&&p<=0){undone();return}requestAnimationFrame(step)};requestAnimationFrame(step)}

/* ---- night ---- */
let held=false,quiet=false;
/* no callout or magnifier while origin is held: the touch is the hold's. That also stops the phone's own click, so a short touch is passed on as a tap */
const canHold=()=>state==='off'&&may()&&!app.H().open;
centre.addEventListener('touchstart',e=>{quiet=canHold()||state==='hold';if(quiet)e.preventDefault()},{passive:false});
centre.addEventListener('pointerdown',()=>{held=false;if(!canHold())return;state='hold';
  fit();arms=app.arms();press(p=>{const t=p*ENTER;
    if(p>0&&!held){held=true;centre.style.transition='none';centre.style.opacity=0;box.style.background='none';box.hidden=false;app.load()} /* from here origin is drawn, exactly where it stands */
    if(held){faint(1-ez(t/WHOLE));paint(()=>enterAt(t));intend(late()&&t>WHOLE*.6)}document.body.classList.toggle('nighting',t>.24)},
   ()=>late()?night():book(),()=>{state='off';cover(false);if(quiet&&!held)centre.click();quiet=false;held=false})});
centre.addEventListener('click',e=>{if(held){held=false;e.stopImmediatePropagation();e.preventDefault()}},true); /* letting go of a hold isn't a tap: the lessons stay shut */
/* by day the same door opens on the dream book (Dec 26: dream has no sign now, so this is the only way to it) */
async function book(){state='moving';cover(true);paint(point);app.book();await play(1300,()=>{});await play(800,p=>{box.style.opacity=1-ez(p)});held=quiet=false;state='off';cover(false);hm.classList.add('away')}
/* out of the book the way you came in: held in its middle, the point comes up under your finger and origin's lines turn back out of it, onto home. Let go early and the book is still there.
   It waits a little longer than on home, so a slow tap on a dream still opens it, and a scroll never starts it. The book (dream/index.html) passes its touches here */
function leaveBook(e,w){if(state!=='off'||!may())return;fit();if(Math.hypot(e.clientX-CX,e.clientY-CY)>85*K)return;
  const was=hm.classList.contains('away'),d=w.document;let seen=false;state='leaving';arms=app.arms();
  const move=m=>{if(!seen&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)>12){run++;end();state='off'}},click=c=>{if(seen){c.stopPropagation();c.preventDefault()}},
    end=()=>{d.removeEventListener('pointermove',move);setTimeout(()=>d.removeEventListener('click',click,true),50)};
  d.addEventListener('pointermove',move);d.addEventListener('click',click,true);
  press(p=>{if(p>0&&!seen){seen=true;box.style.pointerEvents='none';box.style.opacity=0;box.hidden=false}if(seen){box.style.opacity=ez(p*ENTER/1.4);paint(()=>enterAt(ENTER*(1-p)))}},
    ()=>{end();app.hide();settle()},()=>{end();state='off';cover(false);hm.classList.toggle('away',was)},600,w)}
async function night(){state='dusk';cover(true);corner(false);intend(false);
  await play((DUSK-ENTER)*1000,p=>{const t=mix(ENTER,DUSK,p);paint(()=>enterAt(t));if(t>=WORDS)words.classList.add('on')});
  state='night';paint(rim);notYet(true);clearTimeout(idle);idle=setTimeout(()=>{if(state==='night')closing(0)},LEFT)}
/* back out of the pupil, and the lid closes. The second hold is its first 7 seconds, at the same pace, so letting go takes you back in */
function closing(t0){state='closing';clearTimeout(idle);words.classList.remove('on');corner(false);words.style.transition=words.style.opacity='';play((CLOSED-t0)*1000,p=>paint(()=>closeAt(t0+p*(CLOSED-t0)))).then(shut)}
function shut(){clearTimeout(idle);run++;hurry=null;state='shut';cover(true);words.style.transition=words.style.opacity='';words.classList.remove('on');paint(()=>eye(0,0));corner(false);set({on:1,shut:Date.now()});app.load().then(w=>{try{w.dreamSlept&&w.dreamSlept()}catch(e){}})}

/* ---- morning ---- */
function morning(){run++;state='shut';fit();cover(true);paint(()=>eye(0,0));words.classList.remove('on');corner(true);app.load();if(!dm().whole)say(true)} /* until a whole night has been done, the closed eye says how it opens without being touched */
async function tell(t0=0){state='moving';corner(false);say(false);set(closed()?{wake:Date.now(),whole:1}:{wake:Date.now()});
  let w=app.frame();try{w&&w.audio&&w.audio()}catch(e){} /* the sound is opened by the touch itself */
  w=await app.load();try{w.dreamWoke&&w.dreamWoke()}catch(e){}
  if(!w||typeof w.openTell!=='function'){cover(false);state='off';app.fallback();return}
  inside(w);w.openTell();await heard(w); /* it's recording from here; where the phone asks for the microphone, it asks before you go in */
  const arrive=()=>{hurry=null;state='telling';app.show();paint(rim);cv.style.opacity=typing(w)?0:'';box.style.transition='background-color .8s ease';box.style.backgroundColor='transparent';box.style.pointerEvents='none'};
  const go=play((OPENED-t0)*1000,p=>paint(()=>morningAt(mix(t0,OPENED,p))));
  hurry=()=>{run++;hurry=null;cv.style.opacity=0;setTimeout(arrive,400)};
  await go;arrive()}
const typing=w=>w.document.body.classList.contains('typing')||!!w.document.querySelector('.micHelp'); /* writing, or the page for a microphone problem: the whole screen, without the rim */
/* until the recording has begun (or can't, and dream has turned to typing) */
const heard=w=>new Promise(ok=>{const t0=Date.now(),f=()=>{let y=true;try{y=typing(w)||!!w.document.getElementById('recT').textContent}catch(e){}if(y||Date.now()-t0>20000)ok();else setTimeout(f,60)};f()});
/* inside the pupil dream's speaking sign and its line sit in the middle of the rim, where the puck has them; typing has the whole screen, without the rim */
function inside(w){try{const d=w.document;let s=d.getElementById('pupil');if(!s){s=d.createElement('style');s.id='pupil';d.head.appendChild(s);new MutationObserver(()=>{if(state==='telling')cv.style.opacity=typing(w)?0:''}).observe(d.body,{attributes:true,attributeFilter:['class'],childList:true})}
  const b='body.pupil:not(.typing) ',at=(y,x='')=>`{position:fixed;left:0;right:0;top:${(CY+y*S).toFixed(1)}px;margin:0 auto;transform:translateY(-50%);${x}}`;
  s.textContent=b+'#speak'+at(-14,`width:${(160*S).toFixed(1)}px`)+b+'#tellQ'+at(54,'padding:0')+b+'#recT'+at(88,'text-align:center')+b+'#tellAlt{margin-top:auto}';d.body.classList.add('pupil')}catch(e){}}
const leave=()=>{try{app.frame().document.body.classList.remove('pupil')}catch(e){}};
/* the dream is told (or left): everything but the rim goes, then the day begins */
function told(){if(state!=='telling')return;state='moving';cv.style.opacity='';box.style.backgroundColor='#000';box.style.pointerEvents='';
  setTimeout(()=>{app.hide();leave();try{app.frame().referentShown()}catch(e){}hm.classList.add('away');day()},850)}
/* the rim closes to the point; origin's lines grow out of it, turn and lock, and home comes up in their place */
async function day(){const T=3.2+LOCKED-GROW;const go=play(T*1000,p=>{const t=p*T;paint(()=>t<3.2?rimIn(ez(t/3)):lines(GROW+t-3.2))});hurry=settle;await go;settle()}
async function settle(){hurry=null;state='moving';hm.classList.remove('away');document.body.classList.remove('nighting');
  await play(1400,p=>{box.style.opacity=1-ez(p)});cover(false);state='off';app.home()}
/* straight to origin, for a night or a morning with no dream in it: the same way, quickly */
async function skip(){if(state!=='night'&&state!=='shut')return;const shut=state==='shut';state='moving';corner(false);clearTimeout(idle);words.style.opacity='';words.classList.remove('on');
  if(shut){set({wake:Date.now()});await play(1600,p=>paint(()=>eye(p,p)));const a=Math.log(POINT/(IR*E));await play(1200,p=>paint(()=>eye(1,1,Math.exp(a*ez(p)),0,1-sm(0,.4,p))))}
  else await play(1500,p=>paint(()=>rimIn(ez(p))));
  await play(1000,p=>paint(()=>gather(0,ez(p))));settle()}

box.addEventListener('touchstart',e=>{if((state==='night'||state==='shut')&&!out.contains(e.target)&&!not.contains(e.target))e.preventDefault()},{passive:false});
let hintH=0;const say=on=>{clearTimeout(hintH);hint.classList.toggle('on',on);if(on&&dm().whole)hintH=setTimeout(()=>say(false),4000)}; /* until a whole night has been done it stays */
box.addEventListener('pointerdown',e=>{if(out.contains(e.target)||not.contains(e.target))return;
  if(hurry)hurry();
  else if(state==='night')press(p=>{if(p>0)notYet(false);const t=p*ENTER;words.style.transition='none';words.style.opacity=1-sm(0,1,t);paint(()=>closeAt(t))},()=>closing(ENTER),()=>{words.style.transition=words.style.opacity='';paint(rim);notYet(true)});
  else if(state==='shut'){corner(true);if(!tap.contains(e.target))return;let far=0;state='opening';
    press(p=>{if(p>far){if(!far)say(false);far=p}paint(()=>morningAt(p*OPEN))},()=>tell(OPEN),()=>{state='shut';paint(()=>eye(0,0));if(far<.2)say(true)})}}); /* a short touch says how it opens */
tap.addEventListener('click',e=>{if(state==='shut'&&!e.detail)tell()}); /* a screen reader or a keyboard can't hold */
out.addEventListener('click',skip);not.addEventListener('click',skip);
document.addEventListener('contextmenu',e=>{if(state!=='off')e.preventDefault()});
/* the phone locks, or the app is left, at any point of the night: the eye is closed */
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='night'||state==='dusk'||state==='closing')shut();return}
  if(state==='shut')corner(true);else wake()});
/* as the app opens or comes back: the closed eye first, if it's closed and nothing else is going on */
function wake(){if(state==='off'&&may()&&closed()&&app.free())morning();return state!=='off'}

return {wake,told,leaveBook,words:INTENT.join(' '),say:SAY,force:on=>on==null?force:(force=on),telling:()=>state==='telling'||state==='moving',
  first:()=>!dm().read,read:()=>set({read:1}), /* dream's about card comes first, once */
  up:()=>state!=='off'&&state!=='telling', /* the eye is on the screen */
  busy:()=>state!=='off'&&state!=='shut'}; /* no update may load now: a hold, a movement, or a dream being told */
};
