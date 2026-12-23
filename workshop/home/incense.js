/* incense (field test no. 1, Dec 23), from the incense demo v0.47 (/mnt/project-files/incense/incense-v0.47.html).
   You sit at a low table and put your phone down beside the stick: home itself is the phone's screen. Hold the incense 3 s to light it,
   read while it burns (90 s by the clock), and pick the phone up to leave. Once a day; a little ash on home until tomorrow.
   For home: referentIncenseFT.state() 'ready' | 'burning' | 'ash' | 'none', start(), resume(), busy(), read() */
(()=>{
const st=document.createElement('style');st.textContent="\n.incL{--u:calc(min(100vw,430px)/390);--w:min(100vw - 40px,380px);--h:calc(var(--w)*.69);--in:calc(var(--w)*.065);--base:69dvh;--d:calc(var(--base) - var(--u)*112);--top:calc(var(--d) + var(--u)*214);\n  position:fixed;top:0;bottom:0;left:0;right:0;max-width:430px;margin:0 auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;outline:none;display:none;font-family:-apple-system,BlinkMacSystemFont,\"Inter\",Helvetica,sans-serif;color:#faf9f6}\nbody.incOn .incL{display:block}\n#incBack{z-index:0;background:#000}#incFront{z-index:7}\n@media(max-height:619px){.incL{--base:66dvh}}\n#incHead{position:absolute;top:0;left:0;right:0;transform:translateY(var(--d))}\n#incRoom,#incShell{position:absolute;inset:0;width:100%;overflow:visible}\n#incSign{position:relative;display:block;width:100%;overflow:visible}#incAsign{display:block;width:100%;overflow:visible}\n#incRim{position:absolute;top:0;left:0;width:100%;overflow:visible;transform:translateY(var(--d));pointer-events:none}\n#incFront .page{position:absolute;inset:0;padding-top:var(--top);display:flex;flex-direction:column;align-items:center;opacity:0;pointer-events:none;transition:opacity .9s ease;box-sizing:border-box}\n#incFront .page.on{opacity:1;pointer-events:auto}\n#incFront p{font-size:16px;line-height:1.55;color:#a3a3a3;margin:0 0 12px;max-width:310px;text-wrap:balance}\n#incName{position:absolute;left:calc(var(--u)*24 - 12px);bottom:calc(22px + env(safe-area-inset-bottom));font:inherit;font-size:15px;z-index:4;border:0;background:none;padding:0 12px;min-height:44px;color:#faf9f6;opacity:0;pointer-events:none;transition:opacity .6s,color .6s}\n#incName.on{opacity:1;pointer-events:auto}#incName.seen{color:#8f8d88}body.incMoving #incName{opacity:0;pointer-events:none}\n#incAbout{display:block;padding:0;background:#000;z-index:5;transition-duration:.5s}\n#incAsign text{font-size:35px;fill:#faf9f6}\n#incAbout div{position:absolute;top:calc(var(--u)*184);left:calc(var(--u)*34);right:calc(var(--u)*30);opacity:0;transition:opacity .4s}#incAbout div.on{opacity:1}\n#incAbout div p{font-size:calc(var(--u)*17.5);line-height:1.5;color:#b0b0ab;max-width:none;margin:0 0 calc(var(--u)*14)}\n#incAbout nav{position:absolute;left:0;right:0;bottom:44px;display:flex;justify-content:center;gap:9px}#incAbout nav i{width:5px;height:5px;border-radius:50%;background:#4a4a48}#incAbout nav i.on{background:#faf9f6}\n#incPaper{position:relative;flex:none;width:var(--w);height:var(--h)}\n#incFront .sheet{position:absolute;inset:0;padding:calc(var(--w)*.058) var(--in);color:#faf9f6;border:1.5px solid transparent;border-radius:4px;text-align:center;font:400 calc(var(--w)*.048)/1.4 -apple-system,BlinkMacSystemFont,\"Inter\",Helvetica,sans-serif;text-rendering:geometricPrecision;overflow:hidden;display:flex;flex-direction:column;justify-content:center;background:none;box-sizing:border-box}\n#incFront .sheet .by{font-size:.78em;color:#8f8d88;margin-top:1em!important}\n#incFront .sheet div+div{margin-top:.6em}#incFront .sheet div{white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:balance}\n.fresh #incPaper{animation:incCome 3s ease-in-out both}@keyframes incCome{from{opacity:0}}\n#incPick{position:absolute;border:0;padding:0;background:none;z-index:3;min-height:0;display:none}body.incDown #incPick{display:block}\n#incFront #incPiece{padding:54px 0 calc(100dvh - var(--base) + var(--u)*128);justify-content:center}\nbody.incOn #home{z-index:1;transform-origin:0 0;transition:none}\nbody.incOn #out,body.incOn #dev,body.incOn #build,body.incOn #wsTag,body.incOn #drT{opacity:0!important;pointer-events:none!important}\n";document.head.appendChild(st);
const box=document.createElement('div');box.innerHTML="<div class=\"incL\" id=\"incBack\" aria-hidden=\"true\"><header id=\"incHead\"><svg id=\"incRoom\" viewBox=\"0 0 390 180\"></svg><svg id=\"incSign\" viewBox=\"0 0 390 180\" role=\"img\" aria-label=\"incense\"></svg><svg id=\"incShell\" viewBox=\"0 0 390 180\"></svg></header></div>\n<main class=\"incL\" id=\"incFront\" tabindex=\"0\">\n  <svg id=\"incRim\" viewBox=\"0 0 390 180\" aria-hidden=\"true\"></svg>\n  <button id=\"incPick\" aria-label=\"pick up the phone\"></button>\n  <section class=\"page\" id=\"incGate\"></section>\n  <section class=\"page\" id=\"incPiece\"><div id=\"incPaper\"><div class=\"sheet main\"></div></div></section>\n  <section class=\"page\" id=\"incEnd\"><p id=\"incEp\"></p></section>\n  <button id=\"incName\">incense</button>\n  <section class=\"page\" id=\"incAbout\" role=\"dialog\" aria-label=\"incense, instructions\"><svg id=\"incAsign\" viewBox=\"0 0 390 180\" aria-hidden=\"true\"></svg>\n    <div><p>Put the phone down.</p><p>Hold the incense to light it.</p><p>Read while it burns, once a day.</p></div>\n    <div><p>Incense is designed to give you a few words a day.</p><p>It is not something to keep.</p><p>It is here, and then it\u2019s gone.</p></div>\n    <nav><i></i><i></i></nav></section>\n</main>";
const back=box.querySelector('#incBack'),front=box.querySelector('#incFront');document.body.insertBefore(back,document.body.firstChild);document.body.appendChild(front);

/* incense v0.47: a mock-up, nothing is sent or fetched. You are sitting at a low table, like an altar, looking down at its top: the stick in a small bowl, and your own phone, which you've just put down beside it (Kevin, Dec 23).
   The words go when the stick has burned; the table stays (Kevin, Dec 23), with the ash in the bowl. The page is almost wordless: the only words are its name, once it has burned, and the few words it brings (Kevin, Dec 22). The word is at the bottom left, and touching it opens the instructions, laid out like become's page (Kevin, Dec 22).
   One stick, one piece a day (Kevin). It burns down to a little ash, which stays until the next morning, when there's a new stick.
   A piece fits one small page. Unlit, it waits until this person opens it. Lit, it burns for SECONDS at most (Kevin), by the clock, and sooner if it's closed.
   You hold to light it, and it ends when you pick up the phone */
const SECONDS=90,LIGHT=3000,CLOSE=3000,KEY='referent-workshop-incense';
/* the field test's quotes: only those confirmed in incense-quotes.json, in their order, one a day of the field test (a missed day's is skipped).
   Weeks 2 to 8 have gaps among the confirmed ones, so the list runs on in order rather than by its planned days, until Kevin decides (Dec 23) */
const QUOTES=[["Only that day dawns to which we are awake. There is more day to dawn. The sun is but a morning star.", "Henry David Thoreau"], ["The sun is new every day.", "Heraclitus"], ["Do not say, “It is morning,” and dismiss it with a name of yesterday. See it for the first time as a new-born child that has no name.", "Rabindranath Tagore"], ["Each soul must meet the morning sun, the new, sweet earth, and the Great Silence alone!", "Charles Eastman (Ohiyesa)"], ["The butterfly counts not months but moments, and has time enough.", "Rabindranath Tagore"], ["The old pond!\nA frog leapt into—\nList, the water sound!", "Bashō"], ["Folded hands lie in my lap, for the time forgot. My heart and I lie small upon the earth like a grain of throbbing sand.", "Zitkala-Ša"], ["These roses under my window make no reference to former roses or to better ones; they are for what they are; they exist with God to-day. There is no time to them. There is simply the rose; it is perfect in every moment of its existence.", "Ralph Waldo Emerson"], ["Thought I, the fallen flowers\nAre returning to their branch;\nBut lo! they were butterflies.", "Moritake"], ["Now I do not know whether I was then a man dreaming I was a butterfly, or whether I am now a butterfly dreaming I am a man.", "Chuang Tzŭ"], ["To make a prairie it takes a clover and one bee,—\nOne clover, and a bee,\nAnd revery.\nThe revery alone will do\nIf bees are few.", "Emily Dickinson"], ["I exist as I am, that is enough,\nIf no other in the world be aware I sit content,\nAnd if each and all be aware I sit content.", "Walt Whitman"], ["What is a course of history, or philosophy, or poetry, no matter how well selected, or the best society, or the most admirable routine of life, compared with the discipline of looking always at what is to be seen?", "Henry David Thoreau"], ["The great revelation perhaps never did come. Instead there were little daily miracles, illuminations, matches struck unexpectedly in the dark; here was one.", "Virginia Woolf"], ["Who has seen the wind?\nNeither I nor you:\nBut when the leaves hang trembling\nThe wind is passing thro’.", "Christina Rossetti"], ["He shewed me a little thing, the quantity of an hazel-nut, in the palm of my hand; and it was as round as a ball. I looked thereupon with eye of my understanding, and thought: What may this be? And it was answered generally thus: it is all that is made.", "Julian of Norwich"], ["Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.", "Marcus Aurelius"], ["Do not go to the garden of flowers!\nO Friend! go not there;\nIn your body is the garden of flowers.\nTake your seat on the thousand petals of the lotus, and there gaze on the Infinite Beauty.", "Kabir"], ["What you are you do not see, what you see is your shadow.", "Rabindranath Tagore"], ["That which is not seen by the eye, but by which the eye is able to see: know that alone to be the Brahman, not this which people worship here.", "Kena Upanishad"], ["The thirty spokes unite in the one nave; but it is on the empty space (for the axle), that the use of the wheel depends.", "Laozi"], ["The sea itself is one thing, the foam another;\nNeglect the foam, and regard the sea with your eyes.", "Rumi"], ["If the stars should appear one night in a thousand years, how would men believe and adore; and preserve for many generations the remembrance of the city of God which had been shown!", "Ralph Waldo Emerson"], ["To see a World in a Grain of Sand,\nAnd a Heaven in a Wild Flower,\nHold Infinity in the palm of your hand,\nAnd Eternity in an hour.", "William Blake"], ["If we had a keen vision and feeling of all ordinary human life, it would be like hearing the grass grow and the squirrel’s heart beat, and we should die of that roar which lies on the other side of silence.", "George Eliot"], ["Could a greater miracle take place than for us to look through each other’s eyes for an instant?", "Henry David Thoreau"], ["Stranger, if you passing meet me and desire to speak to me, why should you not speak to me?\nAnd why should I not speak to you?", "Walt Whitman"], ["What do we live for, if it is not to make life less difficult to each other?", "George Eliot"], ["A friend is a person with whom I may be sincere. Before him I may think aloud.", "Ralph Waldo Emerson"], ["You cannot step twice into the same rivers; for fresh waters are ever flowing in upon you.", "Heraclitus"], ["The same stream of life that runs through my veins night and day runs through the world and dances in rhythmic measures.", "Rabindranath Tagore"], ["Time is but the stream I go a-fishing in. I drink at it; but while I drink I see the sandy bottom and detect how shallow it is. Its thin current slides away, but eternity remains.", "Henry David Thoreau"], ["Time is like a river made up of the events which happen, and a violent stream; for as soon as a thing has been seen, it is carried away, and another comes in its place, and this will be carried away too.", "Marcus Aurelius"], ["Afoot and light-hearted I take to the open road,\nHealthy, free, the world before me,\nThe long brown path before me leading wherever I choose.", "Walt Whitman"], ["Not knowing when the dawn will come\nI open every door;\nOr has it feathers like a bird,\nOr billows like a shore?", "Emily Dickinson"], ["Heaven is under our feet as well as over our heads.", "Henry David Thoreau"]];
const PIECES={},IDS=QUOTES.map((q,i)=>{PIECES['q'+i]=[q[0],{by:q[1]}];return 'q'+i});
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,LIFE=SECONDS*1e3,main=document.querySelector('#incFront .main');
const mem={},get=k=>{try{return localStorage.getItem(KEY+k)??mem[k]}catch(e){return mem[k]}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(KEY+k,v)}catch(e){}};
let ab=-1,kind='',mode='gate',g=0,held=false,phase=0,prev=0,lit0=0,ash=0,late=false,c=0; /* c: how long the reader has been holding to close */
const over=()=>lit0+LIFE-Date.now();
const fday=()=>{try{return Math.max(0,+window.referentFTDay()||0)}catch(e){return 0}},today=()=>'day'+fday();
/* the piece on the stick: the one lit today, or else the first that hasn't been. So an unlit one is still there tomorrow */
const todays=()=>IDS[fday()]||''; /* past the end of the list, nothing is waiting */

/* The sign (Kevin, Dec 22): a plain line, the stick, standing in the middle of an otherwise empty page. A really tiny flame grows while you press.
   Once it's lit the flame itself stretches and thins into the smoke, one shape all the way, which moves slowly like a snake, and pieces break off it and dissolve: small ones often, near the tip; now and then a large one, from as low as the middle (Kevin, Dec 22).
   Neither ever touches the stick, which burns down under them to a small heap of ash.
   left: how much of the stick remains, 1 to 0. ash: the heap, 0 to 1. flame: its size, 0 to 1. turn: how far the flame has become smoke, 0 to 1. smoke: 1 once it has. lift: the smoke leaving at the end, 0 to 1. t: ms of movement */
const LINE=112,TALL=60,THICK=3.6,X0=195,NAME=168,WORD=33,AIR=7,OFF=-45.2,OUTLINE=false,FLAME=9,HEAP=8;
/* The smoke's pieces. tip: how high the unbroken part reaches, 0 to 1. A break takes everything above it: usually a speck, rarely up to half the smoke.
   A piece drifts up a little faster than the smoke, so a gap opens, and the smoke grows back to its height. Bigger pieces take longer to dissolve */
const puff={tip:1,cut:-1e4,next:900,last:0,bits:[],top:1};
function drift(t,grown,leaving){const p=puff,dt=Math.min(60,Math.max(0,t-p.last));p.last=t;
  if(grown<1){p.tip=grown;p.bits=[];p.cut=-1e4;p.next=t+300;return p}
  if(leaving)p.next=t+500;else p.tip=Math.min(p.top,p.tip+dt*.0002);p.bits=p.bits.filter(b=>t-b.t<b.life);for(const b of p.bits){b.a+=dt*.00033;b.b+=dt*.00033}
  if(t>=p.next){const big=p.tip>.8&&Math.random()<.34,s=big?.3+.38*Math.random():Math.min(.04+.1*Math.random()**3,p.tip-.4); /* one break in three or so is a long wisp, and it goes on rising well above the rest (Kevin, Dec 23) */
    if(s>.03){p.bits.push({a:p.tip-s,b:p.tip,s,t,big,life:big?3000+2200*Math.random():700+900*Math.random()});p.tip-=s;p.cut=t;p.top=1+.35*Math.random()}
    p.next=t+(big?1500:350)+650*Math.random()}
  return p}
const heap=k=>k<.03?'':`<path d="M${-15*k} ${LINE}C${-8*k} ${LINE} ${-6*k} ${LINE-HEAP*k} 0 ${LINE-HEAP*k}S${8*k} ${LINE} ${15*k} ${LINE}Z" fill="#faf9f6"/>`;
/* the flame grows for as long as you hold, all 3 seconds, and stays small (Kevin, Dec 23: it grows, and once you cross that, the incense lights) */
const FULL=1.15;
function sign(t,{left=1,ash=0,flame=0,turn=0,smoke=0,lift=0,bowl=false,cap=0}={}){const tip=LINE-TALL*left,base=Math.min(tip,LINE-HEAP*ash)-AIR,n=v=>v.toFixed(2);let o=bowl?'':heap(ash);
  if(TALL*left>THICK)o+=`<path d="M0 ${LINE-THICK/2}V${n(tip+THICK/2)}" stroke="#faf9f6" stroke-width="${THICK}" stroke-linecap="round"/>`;
  if(cap>.1&&TALL*left>THICK)o+=`<path d="M0 ${n(tip+THICK/2+cap)}V${n(tip+THICK/2)}" stroke="${grey()}" stroke-width="${n(THICK+.2)}" stroke-linecap="round"/>`; /* the very tip, burned to a light grey */
  const S=46,X=k=>9*Math.min(1.1,k*1.5)*Math.sin(k*6.4-t/750+4*lift),point=(v,far)=>far?Math.sqrt(Math.max(0,Math.min(1,v/far))):1,thin=k=>.75*Math.max(0,1-k)**.6+.3;
  if(flame>.03){ /* one shape, from teardrop to thread: it grows taller, its round belly thins, and the snake's sway comes in from the tip down */
    const f=still?0:Math.sin(t/310)*.6+Math.sin(t/173)*.4,m=ease(turn,0,.75),h=(FLAME*(1+.07*f)*(1-m)+S*turn*m+FLAME*(1-turn)*m)*flame,L=[],R=[],N=60;
    if(turn)Object.assign(puff,{tip:1,cut:-1e4,next:t+500,last:t,bits:[]});
    for(let i=0;i<=N;i++){const v=(i/N)**1.5,k=v*h/S,belly=v<.27?Math.sqrt(1-((.27-v)/.27)**2):(1+Math.cos(Math.PI*(v-.27)/.73))/2,w=FLAME*.31*flame*belly*(1-m)**1.4+thin(v)*point(1-v,.16)*m,at=v=>X(v*h/S)*m+.8*f*v*v*(1-m)*flame,x=at(v),y=base-v*h,dx=(at(v+.01)-at(v-.01))/(.02*h),q=Math.hypot(dx,1);
      L.push(n(x-w/q)+' '+n(y-w*dx/q));R.unshift(n(x+w/q)+' '+n(y+w*dx/q))}
    o+=`<path d="M${L.join('L')}L${R.join('L')}Z" fill="#faf9f6"/>`}
  if(smoke>0&&lift<1){const up=still?0:1.25*lift**1.25,p=still?{tip:smoke,cut:-1e4,bits:[]}:drift(t,smoke,lift>0);
    /* one stretch of smoke, from height a to b, thinning toward the top; ta and tb are how gradually its ends come to a point */
    const strip=(a,b,ta,tb,slim)=>{const N=Math.max(6,Math.ceil((b-a)*44)),L=[],R=[];
      for(let i=0;i<=N;i++){const k=a+(b-a)*i/N,x=X(k),y=base-k*S,dx=(X(k+.01)-X(k-.01))/(.02*S),q=Math.hypot(dx,1),
          w=thin(k)*slim*point(k-a,ta)*point(b-k,tb);
        L.push(n(x-w/q)+' '+n(y-w*dx/q));R.unshift(n(x+w/q)+' '+n(y+w*dx/q))}
      return`<path d="M${L.join('L')}L${R.join('L')}Z" fill="#faf9f6"/>`};
    o+=`<g opacity="${n(1-ease(lift,.3,1))}">`;
    o+=strip(up,p.tip+up,.35*ease(lift,0,.25),.02+.14*ease(t-p.cut,0,500),1+.5*lift); /* the last of it lets go of the stick and climbs through the same slow wave, so it goes on swaying from side to side the whole way (Kevin, Dec 23) */
    for(const b of p.bits){const v=(t-b.t)/b.life,m=(b.a+b.b)/2;
      o+=`<g opacity="${n(b.big?(1-v)**.85:(1-v)**1.2)}">`+(b.s<.075?`<circle cx="${n(X(m))}" cy="${n(base-m*S)}" r="${n((.75+b.s*3)*(1-.45*v))}" fill="#faf9f6"/>`
        :strip(b.a+b.s*.2*v,b.b-b.s*.2*v,b.s*(.1+.4*v),b.s*(.1+.4*v),(b.big?1.7:1)*(1-.3*v)))+'</g>'}
    o+='</g>'}
  return o}
const frac=()=>lit0?Math.max(0,Math.min(1,over()/LIFE)):1;
const ease=(v,a,b)=>{const c=Math.max(0,Math.min(1,(v-a)/(b-a)));return c*c*(3-2*c)};
const SPARK=5200;let lit1=!!+get('-ever'); /* until someone has lit one, a small spark at the tip every 5 seconds or so */
const spark=()=>{if(lit1||ab>=0||lay<1)return 0;if(still)return .4;const v=phase%SPARK/SPARK;return v<.45?0:.42*Math.sin(Math.PI*(v-.45)/.55)**2};
/* The table as you'd see it sitting there. at(): a point on it, to the screen. x: right of the middle, z: how far away, h: how high above the top.
   The stick stands at x STICK.x, z STICK.z, which is where LINE is */
const TAU=2*Math.PI,NEAR=1,FAR=1.54,WIDE=.565,VIEW=300,EYE=.857,STICK={x:-.19,z:1.26};
const TOP0=LINE-VIEW*EYE/STICK.z,at=(x,z,h=0)=>[195+VIEW*x/z,TOP0+VIEW*(EYE-h)/z],pt=(...a)=>at(...a).map(v=>v.toFixed(1)).join(' '),line=(...p)=>'M'+p.map(a=>pt(...a)).join('L');
const EDGE=.045; /* how thick the tabletop is */
/* everything on the table is lit by the ember, brightest beside it, with a little light of its own so it can be seen in the dark */
const LEGS=.2,LEG=.062;
function room(){const [sx,sy]=at(STICK.x,STICK.z),g='stroke="url(#incEmber)" stroke-linecap="round" stroke-linejoin="round"',out=[];
  out.push(`<defs><radialGradient id="incEmber" gradientUnits="userSpaceOnUse" cx="${sx}" cy="${sy-12}" r="250"><stop offset="0" stop-color="#faf9f6"/><stop offset=".4" stop-color="#faf9f6"/><stop offset="1" stop-color="#faf9f6"/></radialGradient>
    <radialGradient id="incPool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${sx} ${sy}) scale(190 62)"><stop offset="0" stop-color="#faf9f6" stop-opacity=".3"/><stop offset=".35" stop-color="#faf9f6" stop-opacity=".13"/><stop offset=".68" stop-color="#faf9f6" stop-opacity=".075"/><stop offset="1" stop-color="#faf9f6" stop-opacity="0"/></radialGradient></defs>`);
  const top=line([-WIDE,NEAR],[-WIDE,FAR],[WIDE,FAR],[WIDE,NEAR])+'Z';
  /* short legs, so it stands on a floor and you're sitting on it too (Kevin, Dec 23). Only the front two show; the top hides the others */
  for(const k of[-1,1]){const x=v=>k*(WIDE-v),leg=(a,b,z,za)=>line([x(a),z,-EDGE],[x(b),za,-EDGE],[x(b+(b>a?-.012:0)),za,-LEGS],[x(a+(b>a?.004:0)),z,-LEGS])+'Z';
    out.push(`<path d="${line([x(.03+LEG),NEAR+.01,-EDGE],[x(.03+LEG),NEAR+LEG,-EDGE],[x(.03+LEG-.012),NEAR+LEG,-LEGS],[x(.03+LEG-.012),NEAR+.01,-LEGS])}Z" fill="#000" stroke-width="1.3" stroke-opacity=".55" ${g}/><path d="${leg(.03,.03+LEG,NEAR+.01,NEAR+.01)}" fill="#000" stroke-width="1.7" ${g}/>`)}
  out.push(`<path d="${top}" fill="#000"/><path id="incGlow" d="${top}" fill="url(#incPool)"/><path d="${top}" fill="none" stroke-width="1.7" ${g}/><path d="${line([-WIDE,NEAR],[-WIDE,NEAR,-EDGE],[WIDE,NEAR,-EDGE],[WIDE,NEAR])}" fill="#000" stroke-width="1.7" ${g}/>`);
  $('incRoom').innerHTML=out.join('')}
const BASE=.26;let level=0;
function lights(wide,bright){level=bright;const e=$('incEmber'),st=e.children,op=v=>Math.min(1,BASE+(1-BASE)*v*bright).toFixed(3);e.setAttribute('r',(80+180*wide).toFixed(1));
  st[0].setAttribute('stop-opacity',op(1));st[1].setAttribute('stop-opacity',op(.55));st[2].setAttribute('stop-opacity',op(.06));$('incGlow').style.opacity=bright.toFixed(3)}
/* a small open bowl, seen from above, with nothing in it but the stick (Kevin, Dec 23: no sand). Its back edge is behind the stick and its front is before it */
const RIM=LINE-10,edge=()=>`stroke="#faf9f6" stroke-opacity="${Math.min(1,BASE+.1+level).toFixed(3)}" stroke-width="1.9"`;
const bowlBack=()=>`<ellipse cx="0" cy="${RIM}" rx="20" ry="9.5" fill="#000" ${edge()}/>`;
const bowlFront=()=>`<path d="M-20 ${RIM}C-19 ${LINE+3} -11 ${LINE+8} 0 ${LINE+8}S19 ${LINE+3} 20 ${RIM}A20 9.5 0 0 1 -20 ${RIM}Z" fill="#000" ${edge()} stroke-linejoin="round"/>`;
/* All the ash comes from the stick (Kevin, Dec 23): its very tip is grey, the stick only gets shorter, and the heap only gets bigger. It's a small heap, as much as one stick would leave, in one plain grey, the same as the tip (Kevin) */
const CAP=2.6,grey=()=>{const b=Math.min(1,BASE+.14+level*.8);return`rgb(${[170,168,161].map(v=>Math.round(v*b)).join()})`};
const lies=k=>{const w=10.5*k**.42,d=w*.46;return{w,d,y:LINE-4.5-1.2*k,up:.5+2.4*k}};
/* where the stick goes into the heap */
const sunk=k=>{if(k<.004)return LINE+9;const{d,y,up}=lies(k);return y-d*.2-up*.9+.3};
const pile=k=>{if(k<.004)return'';const{w,d,y,up}=lies(k),h=y-d*.5-up,n=v=>v.toFixed(2);
  return`<path d="M${n(-w)} ${n(y)}C${n(-w*.8)} ${n(y-d*.7)} ${n(-w*.45)} ${n(h)} 0 ${n(h)}S${n(w*.8)} ${n(y-d*.7)} ${n(w)} ${n(y)}A${n(w)} ${n(d)} 0 0 1 ${n(-w)} ${n(y)}Z" fill="${grey()}"/>`};
/* how much of the stick is left when it goes out: the white is all gone, and only the grey tip shows above the heap (Kevin). LAST: then that settles into it */
const OUT=(LINE-1.5+THICK/2-sunk(1))/TALL,LAST=(THICK-.1)/TALL;
function table(now,f,k){const a=still?0:.025*Math.sin(phase/410)+.02*Math.sin(phase/173);
  if(mode==='gate'){const l=Math.min(1,now.flame/FULL),s=spark()*.6;return lights(Math.max(l,s),Math.max(l*(1+a),s))}
  if(mode==='write'||mode==='end'||mode==='smoke'||mode==='after')return lights(0,0);
  const g=1;
  lights(f**.8*(1-.6*k)*g,(.35+.65*ease(f,0,.3))*g*ease(f,0,.03)*(1-.4*k)*(1+a))}
function draw(){if(mode==='home')return;const f=frac(),
    now=mode==='gate'?{flame:Math.max(FULL*Math.max(0,(g-120)/(LIGHT-120))**.8,spark())}:mode==='write'?{}:mode==='end'||mode==='after'?{left:0}:mode==='smoke'?{left:mix(OUT,LAST,ease(ash,.1,1)),smoke:1,lift:ash}
      :{left:mix(OUT,1,f),...(mode==='lighting'?{flame:mix(FULL,1,ease(out,0,1500)),turn:ease(out,150,2400)}:{smoke:1})};
  const k=mode==='piece'?Math.min(1,c/CLOSE):0; /* while you hold to close, the light draws in to the stick */
  table(now,f,k);
  const w=mode==='write',fell=mode==='gate'||w?0:mode==='end'?(kind?1:0):1-f;
  $('incSign').innerHTML=`<g transform="translate(${X0})"><g transform="translate(${OFF})">${w?'':bowlBack()+pile(fell)}<clipPath id="incAsh"><rect x="-150" y="-150" width="300" height="${(150+sunk(fell)).toFixed(2)}"/></clipPath><g clip-path="url(#incAsh)"><g transform="translate(0 ${w?-12:-5})">${sign(phase,{...now,bowl:!w,cap:mode==='piece'||mode==='smoke'?CAP:mode==='lighting'?CAP*ease(out,200,2400):0})}</g></g>${w?'':bowlFront()}</g></g>`; /* OFF: the stick stands off-centre on the table (Kevin, Dec 22) */
  main.style.opacity=mode==='after'?1-ease(ash,0,1):mode==='end'?0:1;}
const show=id=>{const p=id&&id!=='home'?'inc'+id[0].toUpperCase()+id.slice(1):'';document.querySelectorAll('#incFront .page').forEach(e=>e.classList.toggle('on',e.id===p));$('incName').classList.toggle('on',id==='end'||id==='gate')};

/* You come in once a day (Kevin, Dec 23), by putting the phone down (Kevin): touch the stick on home, and the phone moves away and lies on the table in front of you. You light the stick, and read. Touch the phone to pick it up, and the words are gone until tomorrow; a little ash is where the stick was.
   Picking it up before lighting doesn't count. A locked screen or a phone call doesn't end it: the clock goes on, and so does the room (suggested).
   lay: 0 in your hand, 1 on the table */
let lay=0,going=0;const DOWN=4400,UP=3500;let way=1;
const spent=()=>{const lit=+get('-lit-'+kind)||0;return!kind||+get('-gone-'+kind)||(lit&&lit+LIFE<=Date.now())};
function mark(){try{window.referentRender&&window.referentRender()}catch(e){}} /* home's row shows the stick, or a little ash once it's spent */
function home(){mode='home';held=false;kind=todays();show('home');place();shut()}
function place(){const a=$('incBack'),r=a.getBoundingClientRect(),W=r.width,H=r.height;
  const u=W/390,dy=$('incHead').getBoundingClientRect().top-r.top;phone(W,H,u,dy,r.left);document.body.classList.toggle('incDown',lay>0);document.body.classList.toggle('incMoving',lay>0&&lay<1)}
/* The phone is one solid thing the whole way (Kevin, Dec 23), seen by the same eye as the table. In your hand it stands upright and exactly fills the screen; then it goes out over the table, tips back, turns enough to show its edge, and is set down flat.
   Any phone, not one in particular (Kevin, Dec 23): a rounded edge all the way round and dark glass just inside it. No speaker, buttons or port */
const P={w:.1,T:.03,x:.17,edge:.042,glass:.034,rim:.0085},mix=(a,b,k)=>a+(b-a)*k;
/* How it moves: the path and angles are from stills of Kevin putting down and picking up his own phone; the pace is one fluid movement with no pause (Kevin, Dec 23: "just be kind of fluid and not hesitate"). Going down it moves out, sinks, leans back and turns, each starting just after the last and all overlapping, and lands almost flat. Coming up, the top rises first.
   v: 0 to 1 through the movement. Gives how far out, 0 to 1; how high above the table, 1 to 0; how upright, in degrees; how far it leans to the left; how much of its side shows */
const REST=11,arm=(v,a,b)=>{const c=Math.max(0,Math.min(1,(v-a)/(b-a)));return c*c*c*(10-15*c+6*c*c)}; /* starts and stops with no jolt, like an arm */
const moves=(down,x)=>{const v=x**.86; /* leaves promptly, lands gently */
  return down?[arm(v,0,.93),1-arm(v,.07,.97),90*(1-arm(v,.14,1)),REST*arm(v,.1,.95),-13*Math.sin(Math.PI*arm(v,0,.95))]
    :[1-arm(v,.06,1),arm(v,.04,.92),90*arm(v,0,.68),REST*(1-arm(v,0,.6)),9*Math.sin(Math.PI*arm(v,.05,.95))]};
/* the outline around a set of points */
const around=pts=>{const all=[...pts].sort((p,q)=>p[0]-q[0]||p[1]-q[1]),hull=[];for(const list of[all,[...all].reverse()]){const n=hull.length;for(const p of list){while(hull.length>=n+2){const[a,b]=hull.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])<=0)hull.pop();else break}hull.push(p)}hull.pop()}return hull};
function phone(W,H,u,dy,ox){const h=$('home'),shell=$('incShell'),rim=$('incRim');
  if(!lay){h.style.transform=h.style.opacity=h.style.visibility='';shell.innerHTML=rim.innerHTML='';return}
  const{w,T}=P,long0=w*H/W,long1=w*Math.max(1.9,H/W),e=ease(lay,0,1),half=mix(long0,long1,ease(lay,0,.5));
  const m0=moves(way>0,way>0?lay:1-lay),z0=2*w*VIEW/390,zEnd=STICK.z-.01;
  const h0=EYE-((H/2-dy)/u-TOP0)*z0/VIEW,far=m0[0],high=m0[1],tip=m0[2]*Math.PI/180,lean=m0[3]*Math.PI/180,turn=m0[4]*Math.PI/180;
  /* its own directions: across, along toward the top, and out of the glass. lean: turned in its own plane, like a clock hand going backward */
  const s=Math.sin(tip),c=Math.cos(tip),st=Math.sin(turn),ct=Math.cos(turn),cl=Math.cos(lean),sl=Math.sin(lean),A0=[ct,st*c,-st*s],L0=[0,s,c],N=[-st,ct*c,-ct*s],A=A0.map((v,i)=>v*cl+L0[i]*sl),L=L0.map((v,i)=>v*cl-A0[i]*sl);
  const C=[P.x*ease(far,.2,1),high*(h0-half)+w*Math.abs(A[1])+half*Math.abs(L[1])+T/2*Math.abs(N[1]),(z0+T/2)*Math.pow(zEnd/(z0+T/2),far)],B=[0,C[1]-w*Math.abs(A[1])-half*Math.abs(L[1])-T/2*Math.abs(N[1])];
  const to=(p,q,n)=>{const[x,y,z]=[0,1,2].map(i=>C[i]+p*A[i]+q*L[i]+n*N[i]),d=Math.max(.05,z);return[195+VIEW*x/d,TOP0+VIEW*(EYE-y)/d]};
  const ring=(m,n,k)=>{const o=[];for(const[a,b,t]of[[w-m-k,half-m-k,0],[-w+m+k,half-m-k,1],[-w+m+k,-half+m+k,2],[w-m-k,-half+m+k,3]])for(let i=0;i<=9;i++){const v=(t+i/9)*Math.PI/2;o.push(to(a+k*Math.cos(v),b+k*Math.sin(v),n))}return o};
  const path=o=>'M'+o.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L'),ex=P.rim*(1-ease(far,0,.75)); /* in your hand, its edge is just outside the screen */
  const top=ring(-ex,T/2,P.edge),under=ring(-ex,-T/2,P.edge),hull=around([...top,...under]);
  const g='fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="url(#incEmber)"',own=(1-ease(lay,.7,1)).toFixed(3),near=ease(lay,.5,.95),lines=(d,sw,op=1)=>`<path d="${d}" stroke-width="${sw}" stroke-opacity="${op}" ${g}/>`+(own>0?`<path d="${d}" fill="none" stroke="#faf9f6" stroke-width="${sw}" stroke-opacity="${(op*own*.85).toFixed(3)}" stroke-linejoin="round" stroke-linecap="round"/>`:'');
  /* its shadow on the table: the ember is the only light, so it falls on the far side from the incense (Kevin, Dec 23) */
  const f=Math.max(0,B[1]),spot=(p,q,n)=>[0,1,2].map(i=>C[i]+p*A[i]+q*L[i]+n*N[i]),sh=near>0?[.3,.22,.16].map(hot=>{const pts=[];
    for(const n of[T/2,-T/2])for(let i=0;i<40;i++){const v=i/40*TAU,q=(t,e)=>Math.sign(t)*Math.abs(t)**e,[x,y,z]=spot(w*q(Math.cos(v),.3),half*q(Math.sin(v),.2),n),k=Math.min(1.7,hot/Math.max(.02,hot-y));pts.push(at(Math.max(-WIDE,Math.min(WIDE,STICK.x+(x-STICK.x)*k)),Math.max(NEAR,Math.min(FAR,STICK.z+(z-STICK.z)*k))))}
    return`<path d="${path(around(pts))}Z" fill="#000" opacity="${(.5*near).toFixed(3)}"/>`}).join(''):'';
  let side='';for(const k of[-.25,0,.25])side+=lines(path(ring(-ex,T*k,P.edge))+'Z',1.5,.16);

  shell.innerHTML=sh+`<path d="${path(hull)}Z" fill="#0a0a0a"/>`+side+lines(path(hull)+'Z',1.6)+`<path d="${path(top)}Z" fill="#000"/>`;
  /* the screen: home, bent to the glass. It goes to sleep as it's put down, and wakes as it's picked up */
  const m=P.rim*ease(far,0,.75),p=[[-w+m,half-m],[w-m,half-m],[w-m,-half+m],[-w+m,-half+m]].map(([a,b])=>to(a,b,T/2)).map(([x,y])=>[x*u+ox,y*u+dy]);const SW=innerWidth,SH=innerHeight;
  {const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,k=(dx1*dy3-dx3*dy1)/D;
    h.style.transform=`matrix3d(${[(x1-x0+g*x1)/SW,(y1-y0+g*y1)/SW,0,g/SW,(x3-x0+k*x3)/SH,(y3-y0+k*y3)/SH,0,k/SH,0,0,1,0,x0,y0,0,1].map(v=>v.toFixed(8))}) translate(var(--fx,0px),var(--fy,0px)) scale(var(--k,1))`}
  h.style.opacity=1-ease(lay,.8,.985);h.style.visibility=lay>.99?'hidden':'';

  rim.innerHTML=lines(path(top)+'Z',1.9)+lines(path(ring(m,T/2,P.glass))+'Z',.9,(.5*ease(lay,0,.15)).toFixed(2));
  if(lay===1){const X=hull.map(p=>p[0]*u+ox),Y=hull.map(p=>p[1]*u+dy),l=Math.min(...X),t=Math.min(...Y);Object.assign($('incPick').style,{left:l-12+'px',top:t-8+'px',width:Math.max(...X)-l+24+'px',height:Math.max(...Y)-t+24+'px'})}}
addEventListener('resize',()=>{if(on)place()});

$('incPick').onclick=()=>{if(ab>=0||going<0)return;held=false;if(kind&&+get('-lit-'+kind))put('-gone-'+kind,1);mark();$('incName').classList.remove('on');$('incPiece').classList.remove('on','fresh');going=-1};
function gate(){g=0;held=false;late=false;lit0=0;kind=todays();
  if(!kind)return end();
  lit0=+get('-lit-'+kind)||0;late=!!lit0&&over()<=0;
  if(+get('-gone-'+kind)||late)return end();
  if(lit0)return open();
  mode='gate';draw();show('gate')}
function end(){mode='end';$('incEp').textContent='';draw();show('end');setTimeout(()=>{if(mode==='end')sheets([])},1000)} /* burned: only the ash, until the morning */

/* the instructions: how to, then what it is, like the practices. A touch or a swipe goes on, and after the last page closes it */
let ax=0;
$('incName').classList.toggle('seen',!!+get('-seen'));
function about(i){ab=i>1||i<0?-1:i;held=false;if(ab<0){put('-seen',1);$('incName').classList.add('seen')}
  else{const burned=mode==='end';$('incAsign').innerHTML=`<g transform="translate(47)">${sign(0,burned?{left:0,ash:kind?1:0}:{})}</g><text x="${WORD}" y="${NAME}">incense</text>`;
    document.querySelectorAll('#incAbout div').forEach((e,j)=>e.classList.toggle('on',j===ab));document.querySelectorAll('#incAbout nav i').forEach((e,j)=>e.classList.toggle('on',j===ab))}
  $('incAbout').classList.toggle('on',ab>=0)}
$('incName').onclick=()=>about(ab<0?0:-1);
$('incAbout').onpointerdown=e=>{ax=e.clientX};$('incAbout').onpointerup=e=>about(e.clientX-ax>40?ab-1:ab+1);

/* lit: the flame turns to smoke by itself, still held or not (Kevin); then the words come up below */
let out=0;
function light(){put('-ever',1);lit1=true;mode='lighting';out=0;lit0=Date.now();put('-lit-'+kind,lit0);put('-day-'+kind,today());show('')}
function lighting(dt){if(!still)phase+=dt;out+=dt;if(out>2600)return open();
  draw()}
const sheets=t=>document.querySelectorAll('#incFront .sheet').forEach(s=>{s.textContent='';for(const v of t){const b=document.createElement('div');b.textContent=v.by||v;if(v.by)b.className='by';s.append(b)}});
function open(){const fresh=mode==='lighting';$('incPiece').classList.remove('going');c=0;
  sheets(PIECES[kind]||[]);mode='piece';held=false;$('incPiece').classList.toggle('fresh',fresh&&!still);draw();show('piece');if($('incPiece').classList.contains('risen'))rise()}


/* the end (Kevin, Dec 23): it goes out when there's no more white, only the grey ash. Then the smoke fades, and only after that, the quote */
const SMOKE=3600,AFTER=4000;
function burn(){if(mode!=='piece')return;mode='smoke';ash=0;c=0;held=false;put('-gone-'+kind,1);$('incPiece').classList.remove('fresh');$('incPiece').classList.add('going')}

function frame(now){const dt=Math.min(60,now-prev);prev=now;if(!on){raf=0;return}
  if(going){way=going;lay=Math.max(0,Math.min(1,lay+going*dt/(still?1:going>0?DOWN:UP)));if(lay===1)going=0;if(lay===0){going=0;$('incPiece').classList.remove('going');home()}else place()}
  if(mode==='gate'){g=held?g+dt:Math.max(0,g-dt*3);if(!still)phase+=dt;draw();if(g>=LIGHT)light()}
  else if(mode==='lighting')lighting(dt);
  else if(mode==='piece'){if(!still)phase+=dt;c=held?c+dt:Math.max(0,c-dt*3);draw();
    if(over()<=0){late=true;burn()}else if(c>=CLOSE)burn()}
  else if(mode==='smoke'){ash=Math.min(1,ash+dt/SMOKE);if(!still)phase+=dt;draw();if(ash>=1){mode='after';ash=0}}
  else if(mode==='after'){ash=Math.min(1,ash+dt/AFTER);draw();if(ash>=1)end()}
  raf=requestAnimationFrame(frame)}
const app=$('incFront');
const up=()=>{held=false};
/* the incense is the one thing you touch to light (Kevin, Dec 23: "a rare exception"). Holding anywhere else on the page lights it too, so nobody misses it (suggested) */
app.addEventListener('pointerdown',e=>{if(ab>=0||!(mode==='gate'||mode==='piece')||lay<1||mode!=='gate'||e.target.closest('button'))return;app.setPointerCapture(e.pointerId);held=true});
for(const n of['pointerup','pointercancel'])app.addEventListener(n,up);
addEventListener('blur',up);document.addEventListener('visibilitychange',()=>{if(document.hidden)up()});
app.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!on)return;if(ab>=0){if(e.code==='Escape')about(-1);else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();about(ab+1)}return}if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&mode==='gate'&&lay===1){e.preventDefault();held=true}else if(e.code==='Escape'&&mode!=='home')$('incPick').click()});
addEventListener('keyup',e=>{if(e.code==='Space')up()});
room();
/* in and out of the room. on: the room is showing */
let on=false,raf=0;
function shut(){on=false;document.body.classList.remove('incOn','incDown','incMoving');phone(0,0,0,0,0);try{window.referentRender&&window.referentRender()}catch(e){}}
function begin(){on=true;document.body.classList.add('incOn');if(!raf)raf=requestAnimationFrame(n=>{prev=n;frame(n)})}
window.referentIncenseFT={
  state(){kind=todays();if(!kind)return 'none';if(spent())return 'ash';const l=+get('-lit-'+kind)||0;return l&&l+LIFE>Date.now()?'burning':'ready'}, /* for home's row: the stick, or a little ash until tomorrow */
  start(){if(on)return;kind=todays();if(!kind||spent())return;begin();going=1;lay=.001;gate()},
  resume(){kind=todays();if(kind&&+get('-lit-'+kind)&&!+get('-gone-'+kind)&&+get('-lit-'+kind)+LIFE>Date.now()){begin();lay=1;gate();place()}}, /* reopened while it burns: back in the room */
  busy:()=>on,
  read:()=>IDS.filter(k=>+get('-lit-'+k)).length};


})();
