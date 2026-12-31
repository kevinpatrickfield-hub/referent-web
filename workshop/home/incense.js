/* incense (field test no. 1, Dec 23), from the incense demo v0.47, and the offering from v0.53 (/mnt/project-files/incense/).
   You sit at a low table and put your phone down beside the stick: home itself is the phone's screen. Hold the incense 3 s to light it,
   read while it burns (25 s by the clock; Kevin, Dec 24), and pick the phone up to leave. Once a day; a little ash on home until tomorrow.
   For home: referentIncenseFT.state() 'ready' | 'burning' | 'ash' | 'none', start(), resume(), busy(), read() */
(()=>{
const st=document.createElement('style');st.textContent="\n.incL{--u:calc(min(100vw,430px)/390);--w:min(100vw - 40px,380px);--h:calc(var(--w)*.69);--in:calc(var(--w)*.065);--base:69dvh;--d:calc(var(--base) - var(--u)*112);--top:calc(var(--d) + var(--u)*214);\n  position:fixed;top:0;bottom:0;left:0;right:0;max-width:430px;margin:0 auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;outline:none;display:none;font-family:-apple-system,BlinkMacSystemFont,\"Inter\",Helvetica,sans-serif;color:#f4dfba}\nbody.incOn .incL{display:block}\n#incBack{z-index:0;background:#000}#incFront{z-index:7}\n@media(max-height:619px){.incL{--base:66dvh}}\n#incHead{position:absolute;top:0;left:0;right:0;transform:translateY(var(--d))}\n#incRoom,#incShell{position:absolute;inset:0;width:100%;overflow:visible}\n#incSign{position:relative;display:block;width:100%;overflow:visible}#incAsign{display:block;width:100%;overflow:visible}\n#incRim{position:absolute;top:0;left:0;width:100%;overflow:visible;transform:translateY(var(--d));pointer-events:none}\n#incFront .page{position:absolute;inset:0;padding-top:var(--top);display:flex;flex-direction:column;align-items:center;opacity:0;pointer-events:none;transition:opacity .9s ease;box-sizing:border-box}\n#incFront .page.on{opacity:1;pointer-events:auto}\n#incFront p{font-size:16px;line-height:1.55;color:#a79981;margin:0 0 12px;max-width:310px;text-wrap:balance}\n#incName{position:absolute;left:calc(var(--u)*24 - 12px);bottom:calc(22px + env(safe-area-inset-bottom));font:inherit;font-size:15px;z-index:4;border:0;background:none;padding:0 12px;min-height:44px;color:#f4dfba;opacity:0;pointer-events:none;transition:opacity .6s,color .6s}\n#incName.on{opacity:1;pointer-events:auto}#incName.seen{color:#93856d}body.incMoving #incName{opacity:0;pointer-events:none}\n#incFront #incAbout{display:block;padding:0;background:#000;z-index:5;transition-duration:.5s}\n#incAsign text{font-size:35px;fill:#f4dfba}\n#incAbout div{position:absolute;top:calc(var(--u)*184);left:calc(var(--u)*34);right:calc(var(--u)*30);opacity:0;transition:opacity .4s}#incAbout div.on{opacity:1}\n#incAbout div p{font-size:calc(var(--u)*17.5);line-height:1.5;color:#b5a689;max-width:none;margin:0 0 calc(var(--u)*14)}\n#incAbout nav{position:absolute;left:0;right:0;bottom:44px;display:flex;justify-content:center;gap:9px}#incAbout nav i{width:5px;height:5px;border-radius:50%;background:#4c463a}#incAbout nav i.on{background:#f4dfba}\n#incPaper{position:relative;flex:none;width:var(--w);height:var(--h)}\n#incFront .sheet{position:absolute;inset:0;padding:calc(var(--w)*.058) var(--in);color:#f4dfba;border:1.5px solid transparent;border-radius:4px;text-align:center;font:400 calc(var(--w)*.048)/1.4 -apple-system,BlinkMacSystemFont,\"Inter\",Helvetica,sans-serif;text-rendering:geometricPrecision;overflow:hidden;display:flex;flex-direction:column;justify-content:center;background:none;box-sizing:border-box}\n#incFront .sheet .by{font-size:.78em;color:#93856d;margin-top:1em!important}\n#incFront .sheet div+div{margin-top:.6em}#incFront .sheet div{white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:balance}\n.fresh #incPaper{animation:incCome 3s ease-in-out both}@keyframes incCome{from{opacity:0}}\n#incPick{position:absolute;border:0;padding:0;background:none;z-index:3;min-height:0;display:none}body.incDown #incPick{display:block}\n#incFront #incPiece{padding:54px 0 calc(100dvh - var(--base) + var(--u)*128);justify-content:center}\n/* the offering: a sheet of paper on the table, which rises and becomes a page. Two layers of drawing with the words between them, so it can fold over its own words.\n   A square sheet, and a slightly wide one on the shortest phones, so it clears the keyboard. The paper on the table takes its shape from this */\n#incRest{position:absolute;inset:0;width:100%;overflow:visible}#incRest path{transition:stroke-opacity 1.2s,fill 1.2s}\n#incOff{--pt:max(46px,var(--safe-t,env(safe-area-inset-top,0px)) + 14px);--pw:min(100vw - 40px,370px,52dvh - 62px);--ph:var(--pw);position:absolute;inset:0;z-index:1;pointer-events:none}#incOff.up{z-index:5}#incOff.open{pointer-events:auto}\n@media(max-height:619px){#incOff{--pt:38px;--ph:198px;--pw:238px}}\n#incBlaze{position:absolute;top:0;left:0;pointer-events:none}#incOff>svg{position:absolute;top:0;left:0;width:100%;overflow:visible;transform:translateY(var(--d));pointer-events:none}\n.incLeaf{position:absolute;top:var(--pt);left:calc(50% - var(--pw)/2);width:var(--pw);height:var(--ph);transform-origin:0 0;visibility:hidden;pointer-events:none}.incLeaf.on{visibility:visible}\n#incFront .incLeaf .say{position:absolute;left:18px;right:18px;top:26px;height:calc(var(--ph) - 78px);box-sizing:border-box;margin:0;padding:0;border:0;background:none;max-width:none;text-align:center;font:400 18px/25px -apple-system,BlinkMacSystemFont,\"Inter\",Helvetica,sans-serif;color:#f4dfba;white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:wrap;overflow:hidden}\n@media(max-height:619px){#incFront .incLeaf .say{top:16px;height:calc(var(--ph) - 60px)}}\n#incPage{opacity:0}#incPage.on{opacity:1}#incPage textarea{width:calc(100% - 36px);resize:none;outline:none;border-radius:0;-webkit-appearance:none;user-select:text;-webkit-user-select:text;touch-action:manipulation;caret-color:#f4dfba;pointer-events:none}#incPage textarea:focus{pointer-events:auto}\n#incFront #incAsk{position:absolute;left:0;right:0;bottom:14px;margin:0;max-width:none;text-align:center;font-size:15px;line-height:22px;color:#a79981;opacity:0;transition:opacity .5s}#incFront #incAsk.on{opacity:1}@media(max-height:619px){#incFront #incAsk{font-size:13.5px}}\n#incLift{position:absolute;border:0;border-radius:0;padding:0;background:none;z-index:3;min-height:0;display:none}#incLift.on{display:block}\n#incFront.offering #incPick,#incFront.offering #incName{pointer-events:none}#incFront.offering #incName{opacity:0}\nbody.incOn #home{z-index:1;transform-origin:0 0;transition:none}\nbody.incOn #out,body.incOn #dev,body.incOn #build,body.incOn #wsTag,body.incOn #drT{opacity:0!important;pointer-events:none!important}\n";document.head.appendChild(st);
const box=document.createElement('div');box.innerHTML="<div class=\"incL\" id=\"incBack\" aria-hidden=\"true\"><header id=\"incHead\"><svg id=\"incRoom\" viewBox=\"0 0 390 180\"></svg><svg id=\"incRest\" viewBox=\"0 0 390 180\"></svg><svg id=\"incSign\" viewBox=\"0 0 390 180\" role=\"img\" aria-label=\"incense\"></svg><svg id=\"incShell\" viewBox=\"0 0 390 180\"></svg></header></div>\n<main class=\"incL\" id=\"incFront\" tabindex=\"0\">\n  <svg id=\"incRim\" viewBox=\"0 0 390 180\" aria-hidden=\"true\"></svg>\n  <button id=\"incPick\" aria-label=\"pick up the phone\"></button>\n  <section class=\"page\" id=\"incGate\"></section>\n  <section class=\"page\" id=\"incPiece\"><div id=\"incPaper\"><div class=\"sheet main\"></div></div></section>\n  <section class=\"page\" id=\"incEnd\"><p id=\"incEp\"></p></section>\n  <button id=\"incLift\" aria-label=\"the paper: offer something to the group\"></button>\n  <section id=\"incOff\"><svg id=\"incO1\" viewBox=\"0 0 390 180\" aria-hidden=\"true\"></svg><canvas id=\"incBlaze\" aria-hidden=\"true\"></canvas><div class=\"incLeaf\" id=\"incG1\" aria-hidden=\"true\"></div><svg id=\"incO2\" viewBox=\"0 0 390 180\" aria-hidden=\"true\"></svg><div class=\"incLeaf\" id=\"incG2\" aria-hidden=\"true\"></div>\n    <div class=\"incLeaf\" id=\"incPage\"><textarea class=\"say\" id=\"incSay\" maxlength=\"300\" aria-label=\"offer something to the group\" autocomplete=\"off\"></textarea><p id=\"incAsk\"></p></div></section>\n  <button id=\"incName\">incense</button>\n  <section class=\"page\" id=\"incAbout\" role=\"dialog\" aria-label=\"incense, instructions\"><svg id=\"incAsign\" viewBox=\"0 0 390 180\" aria-hidden=\"true\"></svg>\n    <div><p>Put the phone down.</p><p>Hold the incense to light it.</p><p>Read while it burns, once a day.</p></div>\n    <div><p>Incense is designed to give you a few words a day.</p><p>It is not something to keep.</p><p>It is here, and then it\u2019s gone.</p></div>\n    <div><p>When it has burned, there\u2019s a sheet of paper. What you write on it is offered to the group.</p><p>Hold the screen, and it burns too.</p><p>Kevin reads each one first, with no name. It may come back one morning, for everyone.</p></div>\n    <nav><i></i><i></i><i></i></nav></section>\n</main>";
const back=box.querySelector('#incBack'),front=box.querySelector('#incFront');document.body.insertBefore(back,document.body.firstChild);document.body.appendChild(front);

/* incense v0.47: a mock-up, nothing is sent or fetched. You are sitting at a low table, like an altar, looking down at its top: the stick in a small bowl, and your own phone, which you've just put down beside it (Kevin, Dec 23).
   The words go when the stick has burned; the table stays (Kevin, Dec 23), with the ash in the bowl. The page is almost wordless: the only words are its name, once it has burned, and the few words it brings (Kevin, Dec 22). The word is at the bottom left, and touching it opens the instructions, laid out like become's page (Kevin, Dec 22).
   One stick, one piece a day (Kevin). It burns down to a little ash, which stays until the next morning, when there's a new stick.
   A piece fits one small page. Unlit, it waits until this person opens it. Lit, it burns for SECONDS at most (Kevin), by the clock, and sooner if it's closed.
   You hold to light it, and it ends when you pick up the phone */
const SECONDS=25,LIGHT=3000,CLOSE=3000,KEY='referent-workshop-incense';
/* the field test's quotes: only those confirmed in incense-quotes.json, in their order, one a day of the field test (a missed day's is skipped).
   Weeks 2 to 8 have gaps among the confirmed ones, so the list runs on in order rather than by its planned days, until Kevin decides (Dec 23) */
const QUOTES=[["Only that day dawns to which we are awake. There is more day to dawn. The sun is but a morning star.", "Henry David Thoreau"], ["The sun is new every day.", "Heraclitus"], ["Do not say, “It is morning,” and dismiss it with a name of yesterday. See it for the first time as a new-born child that has no name.", "Rabindranath Tagore"], ["Each soul must meet the morning sun, the new, sweet earth, and the Great Silence alone!", "Charles Eastman (Ohiyesa)"], ["The butterfly counts not months but moments, and has time enough.", "Rabindranath Tagore"], ["The old pond!\nA frog leapt into—\nList, the water sound!", "Bashō"], ["Folded hands lie in my lap, for the time forgot. My heart and I lie small upon the earth like a grain of throbbing sand.", "Zitkala-Ša"], ["These roses under my window make no reference to former roses or to better ones; they are for what they are; they exist with God to-day. There is no time to them. There is simply the rose; it is perfect in every moment of its existence.", "Ralph Waldo Emerson"], ["Thought I, the fallen flowers\nAre returning to their branch;\nBut lo! they were butterflies.", "Moritake"], ["Now I do not know whether I was then a man dreaming I was a butterfly, or whether I am now a butterfly dreaming I am a man.", "Chuang Tzŭ"], ["To make a prairie it takes a clover and one bee,—\nOne clover, and a bee,\nAnd revery.\nThe revery alone will do\nIf bees are few.", "Emily Dickinson"], ["I exist as I am, that is enough,\nIf no other in the world be aware I sit content,\nAnd if each and all be aware I sit content.", "Walt Whitman"], ["What is a course of history, or philosophy, or poetry, no matter how well selected, or the best society, or the most admirable routine of life, compared with the discipline of looking always at what is to be seen?", "Henry David Thoreau"], ["The great revelation perhaps never did come. Instead there were little daily miracles, illuminations, matches struck unexpectedly in the dark; here was one.", "Virginia Woolf"], ["Who has seen the wind?\nNeither I nor you:\nBut when the leaves hang trembling\nThe wind is passing thro’.", "Christina Rossetti"], ["He shewed me a little thing, the quantity of an hazel-nut, in the palm of my hand; and it was as round as a ball. I looked thereupon with eye of my understanding, and thought: What may this be? And it was answered generally thus: it is all that is made.", "Julian of Norwich"], ["Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.", "Marcus Aurelius"], ["Do not go to the garden of flowers!\nO Friend! go not there;\nIn your body is the garden of flowers.\nTake your seat on the thousand petals of the lotus, and there gaze on the Infinite Beauty.", "Kabir"], ["What you are you do not see, what you see is your shadow.", "Rabindranath Tagore"], ["That which is not seen by the eye, but by which the eye is able to see: know that alone to be the Brahman, not this which people worship here.", "Kena Upanishad"], ["The thirty spokes unite in the one nave; but it is on the empty space (for the axle), that the use of the wheel depends.", "Laozi"], ["The sea itself is one thing, the foam another;\nNeglect the foam, and regard the sea with your eyes.", "Rumi"], ["If the stars should appear one night in a thousand years, how would men believe and adore; and preserve for many generations the remembrance of the city of God which had been shown!", "Ralph Waldo Emerson"], ["To see a World in a Grain of Sand,\nAnd a Heaven in a Wild Flower,\nHold Infinity in the palm of your hand,\nAnd Eternity in an hour.", "William Blake"], ["If we had a keen vision and feeling of all ordinary human life, it would be like hearing the grass grow and the squirrel’s heart beat, and we should die of that roar which lies on the other side of silence.", "George Eliot"], ["Could a greater miracle take place than for us to look through each other’s eyes for an instant?", "Henry David Thoreau"], ["Stranger, if you passing meet me and desire to speak to me, why should you not speak to me?\nAnd why should I not speak to you?", "Walt Whitman"], ["What do we live for, if it is not to make life less difficult to each other?", "George Eliot"], ["A friend is a person with whom I may be sincere. Before him I may think aloud.", "Ralph Waldo Emerson"], ["You cannot step twice into the same rivers; for fresh waters are ever flowing in upon you.", "Heraclitus"], ["The same stream of life that runs through my veins night and day runs through the world and dances in rhythmic measures.", "Rabindranath Tagore"], ["Time is but the stream I go a-fishing in. I drink at it; but while I drink I see the sandy bottom and detect how shallow it is. Its thin current slides away, but eternity remains.", "Henry David Thoreau"], ["Time is like a river made up of the events which happen, and a violent stream; for as soon as a thing has been seen, it is carried away, and another comes in its place, and this will be carried away too.", "Marcus Aurelius"], ["Afoot and light-hearted I take to the open road,\nHealthy, free, the world before me,\nThe long brown path before me leading wherever I choose.", "Walt Whitman"], ["Not knowing when the dawn will come\nI open every door;\nOr has it feathers like a bird,\nOr billows like a shore?", "Emily Dickinson"], ["Heaven is under our feet as well as over our heads.", "Henry David Thoreau"]];
const PIECES={},IDS=QUOTES.map((q,i)=>{PIECES['q'+i]=[q[0],{by:q[1]}];return 'q'+i});
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,LIFE=SECONDS*1e3,main=document.querySelector('#incFront .main');
const mem={},get=k=>{try{return localStorage.getItem(KEY+k)??mem[k]}catch(e){return mem[k]}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(KEY+k,v)}catch(e){}};
let ab=-1,kind='',mode='gate',g=0,held=false,phase=0,prev=0,lit0=0,ash=0,late=false,c=0; /* c: how long the reader has been holding to close */
const over=()=>lit0+LIFE-Date.now();
const fday=()=>{try{return Math.max(0,+window.referentFTDay()||0)}catch(e){return 0}},today=()=>'day'+fday();
/* the piece on the stick (Dec 24): a line the group offered, on the day it was given, or else the next quote. The quotes wait for it and go on the day after, so none is missed.
   The one lit today stays today's, whatever arrives meanwhile. Past the end of the list, nothing is waiting */
let LINES=[];try{LINES=JSON.parse(get('-lines'))||[]}catch(e){}
const dated=(t=new Date())=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
const begun=()=>{const t=new Date();t.setHours(12,0,0,0);t.setDate(t.getDate()-fday());return dated(t)};
const learn=()=>{for(const l of LINES)PIECES['o'+l.n]=[l.text]};learn();
const todays=()=>{const p=get('-pick')||'';if(p.startsWith(today()+':'))return p.slice(today().length+1);
  const d=dated(),b=begun(),l=LINES.find(l=>l.day===d&&!+get('-lit-o'+l.n));if(l)return 'o'+l.n;
  return IDS[fday()-LINES.filter(l=>l.day>=b&&l.day<d).length]||''};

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
const heap=k=>k<.03?'':`<path d="M${-15*k} ${LINE}C${-8*k} ${LINE} ${-6*k} ${LINE-HEAP*k} 0 ${LINE-HEAP*k}S${8*k} ${LINE} ${15*k} ${LINE}Z" fill="#f4dfba"/>`;
/* the flame grows for as long as you hold, all 3 seconds, and stays small (Kevin, Dec 23: it grows, and once you cross that, the incense lights) */
const FULL=1.15;
function sign(t,{left=1,ash=0,flame=0,turn=0,smoke=0,lift=0,bowl=false,cap=0}={}){const tip=LINE-TALL*left,base=Math.min(tip,LINE-HEAP*ash)-AIR,n=v=>v.toFixed(2);let o=bowl?'':heap(ash);
  if(TALL*left>THICK)o+=`<path d="M0 ${LINE-THICK/2}V${n(tip+THICK/2)}" stroke="#f4dfba" stroke-width="${THICK}" stroke-linecap="round"/>`;
  if(cap>.1&&TALL*left>THICK)o+=`<path d="M0 ${n(tip+THICK/2+cap)}V${n(tip+THICK/2)}" stroke="${grey()}" stroke-width="${n(THICK+.2)}" stroke-linecap="round"/>`; /* the very tip, burned to a light grey */
  const S=46,X=k=>9*Math.min(1.1,k*1.5)*Math.sin(k*6.4-t/750+4*lift),point=(v,far)=>far?Math.sqrt(Math.max(0,Math.min(1,v/far))):1,thin=k=>.75*Math.max(0,1-k)**.6+.3;
  if(flame>.03){ /* one shape, from teardrop to thread: it grows taller, its round belly thins, and the snake's sway comes in from the tip down */
    const f=still?0:Math.sin(t/310)*.6+Math.sin(t/173)*.4,m=ease(turn,0,.75),h=(FLAME*(1+.07*f)*(1-m)+S*turn*m+FLAME*(1-turn)*m)*flame,L=[],R=[],N=60;
    if(turn)Object.assign(puff,{tip:1,cut:-1e4,next:t+500,last:t,bits:[]});
    for(let i=0;i<=N;i++){const v=(i/N)**1.5,k=v*h/S,belly=v<.27?Math.sqrt(1-((.27-v)/.27)**2):(1+Math.cos(Math.PI*(v-.27)/.73))/2,w=FLAME*.31*flame*belly*(1-m)**1.4+thin(v)*point(1-v,.16)*m,at=v=>X(v*h/S)*m+.8*f*v*v*(1-m)*flame,x=at(v),y=base-v*h,dx=(at(v+.01)-at(v-.01))/(.02*h),q=Math.hypot(dx,1);
      L.push(n(x-w/q)+' '+n(y-w*dx/q));R.unshift(n(x+w/q)+' '+n(y+w*dx/q))}
    o+=`<path d="M${L.join('L')}L${R.join('L')}Z" fill="#f4dfba"/>`}
  if(smoke>0&&lift<1){const up=still?0:1.25*lift**1.25,p=still?{tip:smoke,cut:-1e4,bits:[]}:drift(t,smoke,lift>0);
    /* one stretch of smoke, from height a to b, thinning toward the top; ta and tb are how gradually its ends come to a point */
    const strip=(a,b,ta,tb,slim)=>{const N=Math.max(6,Math.ceil((b-a)*44)),L=[],R=[];
      for(let i=0;i<=N;i++){const k=a+(b-a)*i/N,x=X(k),y=base-k*S,dx=(X(k+.01)-X(k-.01))/(.02*S),q=Math.hypot(dx,1),
          w=thin(k)*slim*point(k-a,ta)*point(b-k,tb);
        L.push(n(x-w/q)+' '+n(y-w*dx/q));R.unshift(n(x+w/q)+' '+n(y+w*dx/q))}
      return`<path d="M${L.join('L')}L${R.join('L')}Z" fill="#f4dfba"/>`};
    o+=`<g opacity="${n(1-ease(lift,.3,1))}">`;
    o+=strip(up,p.tip+up,.35*ease(lift,0,.25),.02+.14*ease(t-p.cut,0,500),1+.5*lift); /* the last of it lets go of the stick and climbs through the same slow wave, so it goes on swaying from side to side the whole way (Kevin, Dec 23) */
    for(const b of p.bits){const v=(t-b.t)/b.life,m=(b.a+b.b)/2;
      o+=`<g opacity="${n(b.big?(1-v)**.85:(1-v)**1.2)}">`+(b.s<.075?`<circle cx="${n(X(m))}" cy="${n(base-m*S)}" r="${n((.75+b.s*3)*(1-.45*v))}" fill="#f4dfba"/>`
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
  out.push(`<defs><radialGradient id="incEmber" gradientUnits="userSpaceOnUse" cx="${sx}" cy="${sy-12}" r="250"><stop offset="0" stop-color="#f4dfba"/><stop offset=".4" stop-color="#f4dfba"/><stop offset="1" stop-color="#f4dfba"/></radialGradient>
    <radialGradient id="incPool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${sx} ${sy}) scale(190 62)"><stop offset="0" stop-color="#f4dfba" stop-opacity=".3"/><stop offset=".35" stop-color="#f4dfba" stop-opacity=".13"/><stop offset=".68" stop-color="#f4dfba" stop-opacity=".075"/><stop offset="1" stop-color="#f4dfba" stop-opacity="0"/></radialGradient></defs>`);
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
/* BOWL: how much bigger than first drawn, so it's the main thing on the table (Kevin, Dec 23: do the sizes make sense?). It grows up from where it stands; SEAT is how much higher what's in it sits */
const BOWL=1.5,SEAT=4.5,grown=h=>`<g transform="translate(0 ${LINE+8}) scale(${BOWL}) translate(0 ${-LINE-8})">${h}</g>`;
const RIM=LINE-10,edge=()=>`stroke="${warm}" stroke-opacity="${Math.min(1,BASE+.1+level).toFixed(3)}" stroke-width="${(1.9/BOWL).toFixed(2)}"`;
const bowlBack=()=>grown(`<ellipse cx="0" cy="${RIM}" rx="20" ry="9.5" fill="#000" ${edge()}/>`);
const bowlFront=()=>grown(`<path d="M-20 ${RIM}C-19 ${LINE+3} -11 ${LINE+8} 0 ${LINE+8}S19 ${LINE+3} 20 ${RIM}A20 9.5 0 0 1 -20 ${RIM}Z" fill="#000" ${edge()} stroke-linejoin="round"/>`);
/* All the ash comes from the stick (Kevin, Dec 23): its very tip is grey, the stick only gets shorter, and the heap only gets bigger. It's a small heap, as much as one stick would leave, in one plain grey, the same as the tip (Kevin) */
const CAP=2.6,grey=()=>{const b=Math.min(1,BASE+.14+level*.8);return`rgb(${[167,159,143].map(v=>Math.round(v*b)).join()})`};
const lies=k=>{const w=13*k**.42,d=w*.46;return{w,d,y:LINE-4.5-1.2*k,up:.5+3*k}};
/* where the stick goes into the heap */
const sunk=k=>{if(k<.004)return LINE+9;const{d,y,up}=lies(k);return y-d*.2-up*.9+.3};
const pile=k=>{if(k<.004)return'';const{w,d,y,up}=lies(k),h=y-d*.5-up,n=v=>v.toFixed(2);
  return`<path d="M${n(-w)} ${n(y)}C${n(-w*.8)} ${n(y-d*.7)} ${n(-w*.45)} ${n(h)} 0 ${n(h)}S${n(w*.8)} ${n(y-d*.7)} ${n(w)} ${n(y)}A${n(w)} ${n(d)} 0 0 1 ${n(-w)} ${n(y)}Z" fill="${grey()}"/>`};
/* how much of the stick is left when it goes out: the white is all gone, and only the grey tip shows above the heap (Kevin). LAST: then that settles into it */
const OUT=(LINE-1.5+THICK/2-sunk(1))/TALL,LAST=(THICK-.1)/TALL;
function table(now,f,k){tint(mode==='end'?fire:0);if(mode==='end'&&fire>0)return lights(1.3*fire,fire);
  const a=still?0:.025*Math.sin(phase/410)+.02*Math.sin(phase/173);
  if(mode==='gate'){const l=Math.min(1,now.flame/FULL),s=spark()*.6;return lights(Math.max(l,s),Math.max(l*(1+a),s))}
  if(mode==='write'||mode==='end'||mode==='smoke'||mode==='after')return lights(0,0);
  const g=1;
  lights(f**.8*(1-.6*k)*g,(.35+.65*ease(f,0,.3))*g*ease(f,0,.03)*(1-.4*k)*(1+a))}
function draw(){if(mode==='home')return;const f=frac(),
    now=mode==='gate'?{flame:Math.max(FULL*Math.max(0,(g-120)/(LIGHT-120))**.8,spark())}:mode==='write'?{}:mode==='end'||mode==='after'?{left:0}:mode==='smoke'?{left:mix(OUT,LAST,ease(ash,.1,1)),smoke:1,lift:ash}
      :{left:mix(OUT,1,f),...(mode==='lighting'?{flame:mix(FULL,1,ease(out,0,1500)),turn:ease(out,150,2400)}:{smoke:1})};
  const k=mode==='piece'?Math.min(1,c/CLOSE):0; /* while you hold to close, the light draws in to the stick */
  table(now,f,k);
  const w=mode==='write',fell=mode==='gate'||w?0:mode==='end'?(kind?1+.7*gave:0):1-f;
  $('incSign').innerHTML=`<g transform="translate(${X0})"><g transform="translate(${OFF})">${w?'':bowlBack()}<g transform="translate(0 ${w?0:-SEAT})">${w?'':pile(fell)}<clipPath id="incAsh"><rect x="-150" y="-150" width="300" height="${(150+sunk(fell)).toFixed(2)}"/></clipPath><g clip-path="url(#incAsh)"><g transform="translate(0 ${w?-12:-5})">${sign(phase,{...now,bowl:!w,cap:mode==='piece'||mode==='smoke'?CAP:mode==='lighting'?CAP*ease(out,200,2400):0})}</g></g></g>${w?'':bowlFront()}</g></g>`; /* OFF: the stick stands off-centre on the table (Kevin, Dec 22) */
  main.style.opacity=mode==='after'?1-ease(ash,0,1):mode==='end'?0:1;}
const show=id=>{const p=id&&id!=='home'?'inc'+id[0].toUpperCase()+id.slice(1):'';document.querySelectorAll('#incFront .page').forEach(e=>e.classList.toggle('on',e.id===p));$('incName').classList.toggle('on',id==='end'||id==='gate')};

/* You come in once a day (Kevin, Dec 23), by putting the phone down (Kevin): touch the stick on home, and the phone moves away and lies on the table in front of you. You light the stick, and read. Touch the phone to pick it up, and the words are gone until tomorrow; a little ash is where the stick was.
   Picking it up before lighting doesn't count. A locked screen or a phone call doesn't end it: the clock goes on, and so does the room (suggested).
   lay: 0 in your hand, 1 on the table */
let lay=0,going=0;
/* the offering. os: where the paper is ('' on the table, up, page, back, give), ot: ms into that, fire: how strong the flames are, gave: how much of its ash has fallen */
let os='',ot=0,fire=0,gave=0;
/* a little of the fire's color on whatever its light falls on */
let warm='#f4dfba';function tint(k){const c=k>.01?`rgb(${[246,mix(236,176,k*.5),mix(218,112,k*.5)].map(Math.round).join()})`:'#f4dfba';if(c===warm)return;warm=c;for(const e of document.querySelectorAll('#incEmber stop,#incPool stop'))e.setAttribute('stop-color',c)}
const DOWN=4400,UP=3500;let way=1;
const spent=()=>{const lit=+get('-lit-'+kind)||0;return!kind||+get('-gone-'+kind)||(lit&&lit+LIFE<=Date.now())};
function mark(){try{window.referentRender&&window.referentRender()}catch(e){}} /* home's row shows the stick, or a little ash once it's spent */
function home(){mode='home';$('incRest').innerHTML='';held=false;kind=todays();show('home');place();shut()}
function place(){const a=$('incBack'),r=a.getBoundingClientRect(),W=r.width,H=r.height;
  const u=W/390,dy=$('incHead').getBoundingClientRect().top-r.top;phone(W,H,u,dy,r.left);document.body.classList.toggle('incDown',lay>0);document.body.classList.toggle('incMoving',lay>0&&lay<1)}
/* The phone is one solid thing the whole way (Kevin, Dec 23), seen by the same eye as the table. In your hand it stands upright and exactly fills the screen; then it goes out over the table, tips back, turns enough to show its edge, and is set down flat.
   Any phone, not one in particular (Kevin, Dec 23): a rounded edge all the way round and dark glass just inside it. No speaker, buttons or port */
const P={w:.075,T:.023,x:.19,edge:.0315,glass:.0255,rim:.0064},mix=(a,b,k)=>a+(b-a)*k;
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
  const g='fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="url(#incEmber)"',own=(1-ease(lay,.7,1)).toFixed(3),near=ease(lay,.5,.95),lines=(d,sw,op=1)=>`<path d="${d}" stroke-width="${sw}" stroke-opacity="${op}" ${g}/>`+(own>0?`<path d="${d}" fill="none" stroke="#f4dfba" stroke-width="${sw}" stroke-opacity="${(op*own*.85).toFixed(3)}" stroke-linejoin="round" stroke-linecap="round"/>`:'');
  /* its shadow on the table: the ember is the only light, so it falls on the far side from the incense (Kevin, Dec 23) */
  const f=Math.max(0,B[1]),spot=(p,q,n)=>[0,1,2].map(i=>C[i]+p*A[i]+q*L[i]+n*N[i]),sh=near>0?[.3,.22,.16].map(hot=>{const pts=[];
    for(const n of[T/2,-T/2])for(let i=0;i<40;i++){const v=i/40*TAU,q=(t,e)=>Math.sign(t)*Math.abs(t)**e,[x,y,z]=spot(w*q(Math.cos(v),.3),half*q(Math.sin(v),.2),n),k=Math.min(1.7,hot/Math.max(.02,hot-y));pts.push(at(Math.max(-WIDE,Math.min(WIDE,STICK.x+(x-STICK.x)*k)),Math.max(NEAR,Math.min(FAR,STICK.z+(z-STICK.z)*k))))}
    return`<path d="${path(around(pts))}Z" fill="#000" opacity="${(.5*near).toFixed(3)}"/>`}).join(''):'';
  let side='';for(const k of[-.25,0,.25])side+=lines(path(ring(-ex,T*k,P.edge))+'Z',1.5,.16);

  shell.innerHTML=sh+`<path d="${path(hull)}Z" fill="#0a0a0a"/>`+side+lines(path(hull)+'Z',1.6)+`<path d="${path(top)}Z" fill="#000"/>`;
  /* the screen: home, bent to the glass. It goes to sleep as it's put down, and wakes as it's picked up */
  const m=P.rim*ease(far,0,.75),p=[[-w+m,half-m],[w-m,half-m],[w-m,-half+m],[-w+m,-half+m]].map(([a,b])=>to(a,b,T/2)).map(([x,y])=>[x*u+ox,y*u+dy]);const SW=innerWidth,SH=innerHeight;
  {const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/D,k=(dx1*dy3-dx3*dy1)/D;
    h.style.transform=`matrix3d(${[(x1-x0+g*x1)/SW,(y1-y0+g*y1)/SW,0,g/SW,(x3-x0+k*x3)/SH,(y3-y0+k*y3)/SH,0,k/SH,0,0,1,0,x0,y0,0,1].map(v=>v.toFixed(8))}) translate(var(--fx,0px),calc(var(--fy,0px) + var(--hy,0px))) scale(var(--k,1))`}
  h.style.opacity=1-ease(lay,.8,.985);h.style.visibility=lay>.99?'hidden':'';

  rim.innerHTML=lines(path(top)+'Z',1.9)+lines(path(ring(m,T/2,P.glass))+'Z',.9,(.5*ease(lay,0,.15)).toFixed(2));
  if(lay===1||!$('incRest').innerHTML)rest();
  if(lay===1){const X=hull.map(p=>p[0]*u+ox),Y=hull.map(p=>p[1]*u+dy),l=Math.min(...X),t=Math.min(...Y);Object.assign($('incPick').style,{left:l-12+'px',top:t-8+'px',width:Math.max(...X)-l+24+'px',height:Math.max(...Y)-t+24+'px'})}}
addEventListener('resize',()=>{if(on)place()});

$('incPick').onclick=()=>{if(ab>=0||going<0||os)return;held=false;if(kind&&+get('-lit-'+kind))put('-gone-'+kind,1);mark();$('incName').classList.remove('on');$('incPiece').classList.remove('on','fresh');$('incLift').classList.remove('on');going=-1};
function gate(){g=0;held=false;late=false;lit0=0;kind=todays();
  if(!kind)return end();
  lit0=+get('-lit-'+kind)||0;late=!!lit0&&over()<=0;
  if(+get('-gone-'+kind)||late)return end();
  if(lit0)return open();
  mode='gate';draw();show('gate');rest()}
function end(){mode='end';$('incEp').textContent='';gave=since()===0?1:0;draw();show('end');rest();setTimeout(()=>{if(mode==='end')sheets([])},1000)} /* burned: only the ash, until the morning */

/* the instructions: how to, then what it is, like the practices. A touch or a swipe goes on, and after the last page closes it */
let ax=0;
$('incName').classList.toggle('seen',!!+get('-seen'));
function about(i){ab=i>2||i<0?-1:i;held=false;if(ab<0){put('-seen',1);$('incName').classList.add('seen')}
  else{const burned=mode==='end';$('incAsign').innerHTML=`<g transform="translate(47)">${sign(0,burned?{left:0,ash:kind?1:0}:{})}</g><text x="${WORD}" y="${NAME}">incense</text>`;
    document.querySelectorAll('#incAbout div').forEach((e,j)=>e.classList.toggle('on',j===ab));document.querySelectorAll('#incAbout nav i').forEach((e,j)=>e.classList.toggle('on',j===ab))}
  $('incAbout').classList.toggle('on',ab>=0)}
$('incName').onclick=()=>about(ab<0?0:-1);
$('incAbout').onpointerdown=e=>{ax=e.clientX};$('incAbout').onpointerup=e=>about(e.clientX-ax>40?ab-1:ab+1);

/* lit: the flame turns to smoke by itself, still held or not (Kevin); then the words come up below */
let out=0;
function light(){put('-ever',1);lit1=true;mode='lighting';out=0;lit0=Date.now();put('-lit-'+kind,lit0);put('-day-'+kind,today());put('-pick',today()+':'+kind);show('')}
function lighting(dt){if(!still)phase+=dt;out+=dt;if(out>2600)return open();
  draw()}
const sheets=t=>document.querySelectorAll('#incFront .sheet').forEach(s=>{s.textContent='';for(const v of t){const b=document.createElement('div');b.textContent=v.by||v;if(v.by)b.className='by';s.append(b)}});
/* a long line from the group is set a little smaller, so all of it is on the page */
function fitted(){main.style.fontSize='';let z=parseFloat(getComputedStyle(main).fontSize);while(z>11&&main.scrollHeight>main.clientHeight+1)main.style.fontSize=(z-=.5)+'px'}
function open(){const fresh=mode==='lighting';$('incPiece').classList.remove('going');c=0;
  sheets(PIECES[kind]||[]);fitted();mode='piece';held=false;$('incPiece').classList.toggle('fresh',fresh&&!still);draw();show('piece');if($('incPiece').classList.contains('risen'))rise()}


/* the end (Kevin, Dec 23): it goes out when there's no more white, only the grey ash. Then the smoke fades, and only after that, the quote */
const SMOKE=3600,AFTER=4000;
function burn(){if(mode!=='piece')return;mode='smoke';ash=0;c=0;held=false;put('-gone-'+kind,1);$('incPiece').classList.remove('fresh');$('incPiece').classList.add('going')}

function frame(now){const dt=Math.min(60,now-prev);prev=now;if(!on){raf=0;return}
  if(going){way=going;lay=Math.max(0,Math.min(1,lay+going*dt/(still?1:going>0?DOWN:UP)));if(lay===1)going=0;if(lay===0){going=0;$('incPiece').classList.remove('going');home()}else place()}
  if(os)offer(dt);
  if(mode==='gate'){g=held?g+dt:Math.max(0,g-dt*3);if(!still)phase+=dt;draw();if(g>=LIGHT)light()}
  else if(mode==='lighting')lighting(dt);
  else if(mode==='piece'){if(!still)phase+=dt;c=held?c+dt:Math.max(0,c-dt*3);draw();
    if(over()<=0){late=true;burn()}else if(c>=CLOSE)burn()}
  else if(mode==='smoke'){ash=Math.min(1,ash+dt/SMOKE);if(!still)phase+=dt;draw();if(ash>=1){mode='after';ash=0}}
  else if(mode==='after'){ash=Math.min(1,ash+dt/AFTER);draw();if(ash>=1)end()}
  raf=requestAnimationFrame(frame)}
const app=$('incFront');
const up=()=>{held=false;letGo()};
/* the incense is the one thing you touch to light (Kevin, Dec 23: "a rare exception"). Holding anywhere else on the page lights it too, so nobody misses it (suggested) */
app.addEventListener('pointerdown',e=>{if(ab>=0||!(mode==='gate'||mode==='piece')||lay<1||mode!=='gate'||e.target.closest('button'))return;app.setPointerCapture(e.pointerId);held=true});
for(const n of['pointerup','pointercancel'])app.addEventListener(n,up);
addEventListener('blur',up);document.addEventListener('visibilitychange',()=>{if(document.hidden)up()});
app.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!on)return;if(ab>=0){if(e.code==='Escape')about(-1);else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();about(ab+1)}return}if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&mode==='gate'&&lay===1){e.preventDefault();held=true}else if(e.code==='Escape'&&os)putBack();else if(e.code==='Escape'&&mode!=='home')$('incPick').click()});
addEventListener('keyup',e=>{if(e.code==='Space')up()});
room();
/* in and out of the room. on: the room is showing */
let on=false,raf=0;
function shut(){on=false;document.body.classList.remove('incOn','incDown','incMoving');phone(0,0,0,0,0);try{window.referentRender&&window.referentRender()}catch(e){}}
function begin(){on=true;document.body.classList.add('incOn');if(!raf)raf=requestAnimationFrame(n=>{prev=n;frame(n)})}
/* An offering to the group (Kevin, Dec 23-24): a piece of paper on the table, grey until the day's words have gone, then white. Touch it and it comes up and rests; touch it again and write.
   With the keyboard closed, hold the screen: the paper folds for as long as you hold, and after HOLD it goes into the bowl by itself and catches fire. Let go early and it unfolds. Touch beside the paper and it goes back on the table, and its words stay on it for as many days as it takes.
   Once it's burned the table is empty, and a new sheet comes WAIT days later (Kevin: 3 or 5). The only words are at the foot of the paper (Kevin, Dec 24). The fire is the only color in the app (Kevin).
   What was written goes to the service, which gives it a day of its own, 3 days on or later (Kevin, Dec 25: no yes needed). Unless Kevin holds it back, it's that day's piece, for everyone */
const WAIT=5,HOLD=3000,ASK='offer something to the group',BURN='tap and hold to offer to the group',since=()=>{const o=get('-offered');return o==null||o===''||fday()<+o?1e9:fday()-o},offered=()=>since()<WAIT,words=()=>get('-say')||'';
const PW=.172,LIE={x:-.415,z:1.12,a:-.2},lerp=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k);
/* where the page is, in the drawing's units */
const pageAt=()=>{const p=$('incPage'),W=$('incFront').clientWidth,u=W/390,dy=$('incHead').getBoundingClientRect().top-$('incFront').getBoundingClientRect().top;return{u,dy,w:p.offsetWidth,h:p.offsetHeight,x:(p.offsetLeft+p.offsetWidth/2)/u,y:(p.offsetTop+p.offsetHeight/2-dy)/u}};
/* a sheet in the air: its middle is at x, y on the screen and z away; tip: how upright, a: how turned. low: the least height above the table */
function sheet({x,y,z,tip,a,h,f1=0,f2=0,w=PW}){const st=Math.sin(tip),ct=Math.cos(tip),sa=Math.sin(a),ca=Math.cos(a),A=[ca,0,sa],L=[-ct*sa,st,ct*ca],N=[st*sa,ct,-st*ca],C=[(x-195)*z/VIEW,EYE-(y-TOP0)*z/VIEW,z];
  C[1]=Math.max(C[1],h/2*st);
  const to=(p,q)=>{let n=0;if(q>0){n=q*Math.sin(f1)+.002*Math.min(1,f1);q=q*Math.cos(f1)}const s=Math.sign(p);[p,n]=[p*Math.cos(f2)+s*n*Math.sin(f2),n*Math.cos(f2)-Math.abs(p)*Math.sin(f2)];const[X,Y,Z]=[0,1,2].map(i=>C[i]+p*A[i]+q*L[i]+n*N[i]);return[195+VIEW*X/Z,TOP0+VIEW*(EYE-Y)/Z]};
  return{to,w:w/2,h:h/2}}
const P2=(o,close)=>'M'+o.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+(close?'Z':''),ink=(d,op=1,sw=1.5)=>`<path d="${d}" fill="none" stroke="#f4dfba" stroke-opacity="${op.toFixed(2)}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`,tone=(a,b,k)=>`rgb(${lerp(a,b,k).map(Math.round).join()})`;
/* one half of it, upper or lower, as two leaves either side of the second crease */
function half(S,low,f2,fill,fold){if(!fold&&!f2)return low?'':(d=>`<path d="${d}" fill="${tone(fill,fill,0)}"/>`+ink(d))(P2(corners(S),1));const{to,w,h}=S,e=low?-h:h,l=[to(0,0),to(-w,0),to(-w,e),to(0,e)],r=[to(0,0),to(w,0),to(w,e),to(0,e)];
  return`<path d="${P2(l,1)}" fill="${tone(fill,[20,20,18],Math.min(1,f2))}"/><path d="${P2(r,1)}" fill="${tone(fill,[52,52,48],Math.min(1,f2))}"/>`+ink(P2([to(0,e),to(-w,e),to(-w,0)]))+ink(P2([to(0,e),to(w,e),to(w,0)]))+(fold>.02?ink(P2([to(-w,0),to(0,0),to(w,0)]),Math.min(1,fold*2)):'')+(f2>.02?ink(P2([to(0,0),to(0,e)]),Math.min(1,f2*2)):'')}
function bend(el,W,H,[[x0,y0],[x1,y1],[x2,y2],[x3,y3]],ox,oy){const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3,D=a*e-b*d,g=(c*e-b*f)/D,k=(a*f-c*d)/D,X=x0-ox,Y=y0-oy;
  /* measured from the element's own corner */
  const q=[[x1-ox,y1-oy],[x3-ox,y3-oy]];el.style.transform=`matrix3d(${[(q[0][0]-X+g*q[0][0])/W,(q[0][1]-Y+g*q[0][1])/W,0,g/W,(q[1][0]-X+k*q[1][0])/H,(q[1][1]-Y+k*q[1][1])/H,0,k/H,0,0,1,0,X,Y,0,1].map(v=>v.toFixed(8))})`}
/* the words on it, bent with the paper. k: how much of the page's own small print shows */
function ghost(el,P,quad,k,cut){el.classList.add('on');el.style.clipPath=cut||'';bend(el,P.w,P.h,quad.map(([x,y])=>[x*P.u,y*P.u+P.dy]),$('incPage').offsetLeft,$('incPage').offsetTop)}
function fillGhosts(){for(const g of[$('incG1'),$('incG2')]){g.innerHTML='<p class="say"></p>';g.firstChild.textContent=$('incSay').value}}
/* it's one sheet with one shape, on the table, in the air, as the page and in the bowl (Kevin, Dec 23) */
const tall=P=>PW*P.h/P.w,lying=P=>{const[x,y]=at(LIE.x,LIE.z);return{x,y,z:LIE.z,tip:0,a:LIE.a,h:tall(P)}},corners=(S,flat)=>{const t=S.to,{w,h}=S;return[t(-w,h),t(w,h),t(w,-h),t(-w,-h)]};
/* on the table */
function rest(){const on=lay>0&&kind&&!offered()&&!os,white=mode==='end',R=$('incRest');
  if(!on){R.innerHTML='';if(!os){$('incG1').classList.remove('on');$('incLift').classList.remove('on')}return}
  const P=pageAt(),S=sheet(lying(P)),q=corners(S);
  if(!R.innerHTML)R.innerHTML=`<path d="${P2(q,1)}" stroke="#f4dfba" stroke-width="1.5" stroke-linejoin="round" stroke-opacity=".34" fill="#0b0b09"/>`;
  const p=R.firstChild;p.setAttribute('d',P2(q,1));requestAnimationFrame(()=>{p.setAttribute('stroke-opacity',white?1:.34);p.setAttribute('fill',white?'#27241d':'#0b0b09')});
  if(words()&&lay===1){$('incSay').value=words();fillGhosts();ghost($('incG1'),P,q,0)}else $('incG1').classList.remove('on');
  const l=$('incLift');l.classList.toggle('on',white&&lay===1);const X=q.map(p=>p[0]*P.u),Y=q.map(p=>p[1]*P.u+P.dy),x=Math.min(...X)-12,y=Math.min(...Y)-12;Object.assign(l.style,{left:x+'px',top:y+'px',width:Math.max(...X)+12-x+'px',height:Math.max(...Y)+12-y+'px'})}
const go=n=>{os=n;ot=0;$('incFront').classList.toggle('offering',!!n);$('incOff').classList.toggle('up',!!n);$('incOff').classList.toggle('open',n==='page'||n==='give'&&!burnt);if(n)$('incRest').innerHTML='',$('incLift').classList.remove('on')};
$('incLift').onclick=()=>{if(os||lay<1||ab>=0)return;$('incSay').value=words();said=$('incSay').value;burnt=false;fillGhosts();go('up')};
/* the paper comes up and rests, with no keyboard (Kevin, Dec 23). press: when a finger came down, and whether it was on the paper */
let said='',press=null,burnt=false,wrote='';const typing=()=>document.activeElement===$('incSay'),keep=()=>put('-say',$('incSay').value);
const ask=()=>{const e=$('incAsk'),t=!typing()&&$('incSay').value.trim()?BURN:ASK;if(e.textContent===t&&e.classList.contains('on'))return;clearTimeout(e.t);if(!e.classList.contains('on')||still){e.textContent=t;e.classList.add('on');return}e.classList.remove('on');e.t=setTimeout(()=>{e.textContent=t;if(os==='page')e.classList.add('on')},450)};
/* one page is all there is */
$('incSay').oninput=()=>{const t=$('incSay');if(t.scrollHeight>t.clientHeight+1){const a=Math.max(0,t.selectionStart-(t.value.length-said.length));t.value=said;t.setSelectionRange(a,a);t.scrollTop=0}said=t.value;keep()};
$('incSay').onfocus=$('incSay').onblur=()=>{keep();if(os==='page')ask()};
const leave=n=>{$('incSay').blur();keep();fillGhosts();clearTimeout($('incAsk').t);$('incAsk').classList.remove('on');$('incPage').classList.remove('on');$('incPage').style.cssText='visibility:hidden;transition:none';press=null;go(n)};
const putBack=()=>{if(os==='page')leave('back')},arrive=()=>{$('incPage').style.cssText='';$('incPage').classList.add('on');$('incG1').classList.remove('on');$('incG2').classList.remove('on');go('page');ask()};
/* a touch on the paper writes, a touch beside it closes the keyboard, or lays it back; a hold with something written burns it */
$('incOff').addEventListener('pointerdown',e=>{e.stopPropagation();if(os==='give'){if(!burnt)held=true;return}if(os!=='page'||e.target===$('incSay')&&typing())return;const r=$('incPage').getBoundingClientRect();press={t:performance.now(),x:e.clientX,y:e.clientY,on:e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom,typing:typing()};if(press.typing)e.preventDefault()});
$('incOff').addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>14)press=null});
$('incOff').addEventListener('click',()=>{const p=press;press=null;if(!p||os!=='page')return;if(p.on)$('incSay').focus({preventScroll:true});else if(p.typing)$('incSay').blur();else putBack()});
$('incOff').addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false}); /* the page never slides under the paper */
function letGo(){if(press&&performance.now()-press.t>350)press=null}
/* burned: it's offered. It's kept on this phone until the service has it, so nothing is lost without a connection */
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev',COPY=KEY.split('-')[1];
const random=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join(''),me=()=>{let v=get('-id');if(!v)put('-id',v=random());return v};
let sending=false;const outbox=()=>{try{return JSON.parse(get('-out'))||[]}catch(e){return[]}};
async function send(){if(sending)return;sending=true;try{for(let o;(o=outbox()[0]);){const r=await fetch(SERVER+'/incense/offer?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:me(),...o})});if(!r.ok&&r.status!==400)break;put('-out',JSON.stringify(outbox().filter(x=>x.key!==o.key)))}}catch(e){}sending=false}
async function pull(){try{const r=await fetch(SERVER+'/incense?copy='+COPY,{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j&&Array.isArray(j.lines)){LINES=j.lines;put('-lines',JSON.stringify(LINES));learn();if(!on)mark()}}catch(e){}}
const sync=()=>{let ft=false;try{ft=window.referentFT()}catch(e){}if(ft){send();pull()}};setTimeout(sync,1500);addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
const RISE=1900,BACK=2300,held_=P=>({x:P.x,y:P.y,z:PW*VIEW*P.u/P.w,tip:Math.PI/2,a:0,h:tall(P)});
const between=(a,b,k,kt=k,kz=k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:a.z*(b.z/a.z)**kz,tip:mix(a.tip,b.tip,kt),a:mix(a.a,b.a,kt),h:mix(a.h,b.h,k)});
const PALE=[38,38,36],DARK=[14,14,13];
function whole(P,pose,k){const S=sheet(pose);$('incO1').innerHTML=half(S,1,0,lerp(PALE,DARK,k),0)+half(S,0,0,lerp(PALE,DARK,k),0);$('incO2').innerHTML='';ghost($('incG1'),P,corners(S),k);$('incG2').classList.remove('on')}
/* the offering, from the page to the ash, in ms: it folds as it comes away from you, goes into the bowl, and an ember in the ash catches it */
const G_={air:1700,fold:[500,2300],crease:[2050,3300],down:[2200,4700],catch:5000,front:[5200,19500],end:23500,clear:25600};
function offer(dt){ot+=dt;const P=pageAt();
  if(os==='page'){if(press&&!press.typing&&$('incSay').value.trim()&&performance.now()-press.t>350){held=true;leave('give')}return}
  if(os==='give'&&!burnt){if(!held){ot-=2.5*dt;if(ot<=0)return arrive()}else if(ot>=HOLD){burnt=true;held=false;wrote=$('incSay').value.trim();put('-out',JSON.stringify([...outbox(),{key:random(),text:wrote}]));put('-offered',fday());put('-say','');$('incOff').classList.remove('open');send()}}
  if(os==='up'){const v=Math.min(1,ot/(still?1:RISE)),k=arm(v,0,1);whole(P,between(lying(P),held_(P),arm(v,.04,1),arm(v,0,.8),k),k);if(v===1)arrive();return}
  if(os==='back'){const v=Math.min(1,ot/(still?1:BACK)),k=arm(v,0,1);whole(P,between(held_(P),lying(P),k,arm(v,.15,1),k),1-k);if(v===1){go('');$('incO1').innerHTML='';$('incPage').style.cssText='';$('incRest').innerHTML='';rest()}return}
  /* give */
  if(still&&burnt)ot=1e9;const t=still&&!burnt?0:ot,x0=X0+OFF,f1=3.1*arm(t,...G_.fold),f2=.62*arm(t,...G_.crease),fall=arm(t,...G_.down);
  if(t<G_.clear){const air={x:178,y:P.y+(LINE-P.y)*.42,z:.5,tip:1.5,a:0,h:tall(P)},inn={x:x0,y:LINE-10-tall(P)/2*VIEW/STICK.z,z:STICK.z,tip:1.42,a:.16,h:tall(P)};
    const pose=between(between(held_(P),air,arm(t,0,G_.air)),inn,fall);pose.f1=f1;pose.f2=f2;
    /* it drops in from above rather than along the table */
    pose.y-=16*Math.sin(Math.PI*fall);
    const S=sheet(pose),q=corners(S),plain=[62,62,58],back=f1>1.571;
    if(t<G_.catch-400||t<G_.down[1]){const flat=sheet({...pose,f1:0,f2:0}),c=corners({...flat});
      $('incO1').innerHTML=half(S,1,f2,lerp(DARK,PALE,arm(t,900,3000)),f1);$('incO2').innerHTML=half(S,0,f2,back?lerp(plain,PALE,arm(t,1700,3400)):DARK,f1)+(fall>.9?`<g transform="translate(${x0})">${bowlFront()}</g>`:'');
      if(f1<3)ghost($('incG1'),P,c,1-arm(t,0,900),f1?'inset(50% 0 0 0)':'');else $('incG1').classList.remove('on');
      /* the upper half, turning down over the words: its own plane, carried on past the crease */
      if(!back&&f1){const st=Math.cos(f1),low=flatLow(pose,f1);ghost($('incG2'),P,low,1-arm(t,0,900),'inset(0 0 50% 0)')}else $('incG2').classList.remove('on')}
    else{$('incG1').classList.remove('on');$('incG2').classList.remove('on');burning(S,t,dt,x0,P)}}
  else{fire=0;gave=1}
  draw();
  if(t>=G_.clear){blaze=null;$('incBlaze').width=0;$('incO1').innerHTML=$('incO2').innerHTML='';$('incPage').style.cssText='';$('incG1').classList.remove('on');$('incG2').classList.remove('on');go('');draw()}}
/* the plane the upper half lies in, as if the whole page did */
function flatLow(p,f){const h=p.h/2,S=sheet({...p,f1:f}),a=S.to(-PW/2,-h),b=S.to(PW/2,-h),up=sheet({...p,f1:0}),T=p.tip,s=Math.sin,c=Math.cos;
  /* the crease stays where it is, and the plane is tipped by f around it */
  const C=[(p.x-195)*p.z/VIEW,Math.max(EYE-(p.y-TOP0)*p.z/VIEW,h*s(T)),p.z],to=(x,q)=>{const n=q*s(f),v=q*c(f),X=C[0]+x*c(p.a)-v*c(T)*s(p.a)+n*s(T)*s(p.a),Y=C[1]+v*s(T)+n*c(T),Z=C[2]+x*s(p.a)+v*c(T)*c(p.a)-n*s(T)*c(p.a);return[195+VIEW*X/Z,TOP0+VIEW*(EYE-Y)/Z]};
  return[to(-PW/2,h),to(PW/2,h),to(PW/2,-h),to(-PW/2,-h)]}
/* How it burns (Kevin, Dec 23: subtle, slow, the flames just around the outsides, the color more dynamic). Every point of the paper has a moment when it burns: the outside first, starting from the ember at the lower left, then unevenly inward.
   Just ahead of that the paper darkens; at it, a thin line glows; behind it, a little dark ash hangs on and crumbles. Low flames stand only on the glowing line and come and go: heat rises from it and cools within a few steps.
   It's worked out on a small grid, R cells to a unit */
const R=3,GW=68*R,GH=84*R;let blaze=null;
const grain=(()=>{let a=7;const v=new Float32Array(4096);for(let i=0;i<4096;i++){a=(a*16807)%2147483647;v[i]=a/2147483647}
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u*=u*(3-2*u);w*=w*(3-2*w);const p=(j&63)*64,q=((j+1)&63)*64,k=i&63,l=(i+1)&63;return(v[p+k]*(1-u)+v[p+l]*u)*(1-w)+(v[q+k]*(1-u)+v[q+l]*u)*w}})();
/* how hot, 0 to 1, to a color: deep red, orange, and gold only at the hottest */
const HEAT=new Uint8ClampedArray(256*3);{const st=[[0,0,0,0],[.2,42,6,3],[.42,132,24,8],[.62,214,68,18],[.8,250,134,42],[.93,255,190,92],[1,255,226,160]];for(let i=0;i<256;i++){const v=i/255;let k=1;while(st[k][0]<v)k++;const[a,b]=[st[k-1],st[k]],m=(v-a[0])/(b[0]-a[0]);for(let c=0;c<3;c++)HEAT[i*3+c]=mix(a[c+1],b[c+1],m)}}
function kindle(S,x0){const c=$('incBlaze');c.width=GW;c.height=GH;const g=c.getContext('2d'),ox=x0-34,oy=LINE+8-84,to=(p,q)=>{const[x,y]=S.to(p,q);return[(x-ox)*R,(y-oy)*R]},{w,h}=S;
  const lt=to(-w,0),mt=to(0,0),rt=to(w,0),lb=to(-w,-h),mb=to(0,-h),rb=to(w,-h),fill=(p,f)=>{g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.closePath();g.fillStyle=f;g.fill();g.lineWidth=1.5*R;g.lineJoin='round';g.strokeStyle='#f4dfba';g.stroke()};
  const lf=tone(PALE,[20,20,18],.62),rf=tone(PALE,[52,52,48],.62);fill([mt,lt,lb,mb],lf);fill([mt,rt,rb,mb],rf);
  const px=g.getImageData(0,0,GW,GH).data,when=new Float32Array(GW*GH).fill(9),segs=[[lb,lt],[lt,mt],[mt,rt],[rt,rb]],len=segs.map(([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])),all=len.reduce((a,b)=>a+b);let lo=9,hi=0;
  for(let y=0,i=0;y<GH;y++)for(let x=0;x<GW;x++,i++){if(px[i*4+3]<20)continue;let d=1e9,s=0,run=0;for(let k=0;k<4;k++){const[a,b]=segs[k],ex=b[0]-a[0],ey=b[1]-a[1],m=Math.max(0,Math.min(1,((x-a[0])*ex+(y-a[1])*ey)/(len[k]*len[k]))),e=Math.hypot(x-a[0]-m*ex,y-a[1]-m*ey);if(e<d){d=e;s=(run+m*len[k])/all}run+=len[k]}
    const v=.3*s+.062*d/R+.17*(grain(x/9+3,y/9)-.5)+.09*(grain(x/3.6,y/3.6+20)-.5);when[i]=v;lo=Math.min(lo,v);hi=Math.max(hi,v)}
  for(let i=0;i<when.length;i++)if(when[i]<9)when[i]=(when[i]-lo)/(hi-lo);
  blaze={g,ox,oy,px,when,heat:new Float32Array(GW*GH),next:new Float32Array(GW*GH),img:g.createImageData(GW,GH),left:0,glow:0,sparks:[],due:0}}
function burning(S,t,dt,x0,P){if(!blaze)kindle(S,x0);const B=blaze,{when,px,ox,oy}=B,sec=t/1e3,run=Math.max(0,Math.min(1,(t-G_.front[0])/(G_.front[1]-G_.front[0]))),
    now=-.02+1.24*(run*.85+.15*run*run),c=$('incBlaze'),im=B.img.data;
  Object.assign(c.style,{width:68*P.u+'px',height:84*P.u+'px',transform:`translate(${ox*P.u}px,${oy*P.u+P.dy}px)`});
  /* the flames: heat let off by the glowing line, rising, swaying and cooling */
  B.left+=dt;let steps=Math.min(4,Math.floor(B.left/16));B.left-=steps*16;if(B.left>64)B.left=0;
  const ebb=.5+.5*grain(sec*.55,9); /* the whole fire swells and sinks a little */
  while(steps-->0){const H=B.heat,N=B.next,q=sec*1e3/16-steps;
    for(let i=0;i<when.length;i++){const d=now-when[i];if(d>0&&d<.035){const x=i%GW,y=i/GW|0,f=grain(x/7+4,y/9+sec*1.5)*.75+.25*grain(x/2.6,sec*5+y/5),v=(f-.44+.16*ebb)*3.4;if(v>0)H[i]=Math.max(H[i],Math.min(1,v))}}
    for(let y=0;y<GH;y++){const wind=(grain(y/22-sec*1.6,2)-.5)*1.5;for(let x=0;x<GW;x++){const i=y*GW+x,sx=x+wind+(grain(x/8,y/12+sec*3.2)-.5)*1.5,sy=y+1.35;if(sy>=GH-2||sx<1||sx>GW-2){N[i]=0;continue}
      const a=sx|0,b=sy|0,u=sx-a,w=sy-b,j=b*GW+a,v=(H[j]*(1-u)+H[j+1]*u)*(1-w)+(H[j+GW]*(1-u)+H[j+GW+1]*u)*w;N[i]=v<.02?0:Math.max(0,v*.987-.017-.04*grain(x/5,y/8+sec*4))}}
    B.heat=N;B.next=H}
  /* what's left of the paper, the line, the ash behind it */
  let sum=0;const H=B.heat,old=1-arm(t,G_.front[1]-1500,G_.end-300),ax=(x0-ox)*R,ay=(LINE-6.2-SEAT-oy)*R;
  for(let i=0;i<when.length;i++){const k=i*4,x=i%GW,y=i/GW|0;let cr=0,cg=0,cb=0,ca=0;const d=now-when[i];
    if(when[i]<9){if(d<0){const n=Math.min(1,-d/.13),m=.12+.88*n*n;cr=px[k]*m;cg=px[k+1]*m;cb=px[k+2]*m;ca=px[k+3]}
      else{const crumb=.05+.2*grain(x/2.2+9,y/2.2);if(d<crumb){const v=20+26*grain(x/3,y/1.7);cr=cg=v;cb=v*.96;ca=255*Math.min(1,(crumb-d)/.03)*(px[k+3]/255)}}
      /* the line is thin and never even: each part of it brightens and sinks by itself, gold where it catches and red as it cools */
      const life=.6*grain(x/6+sec*.35,y/6-sec*.5)+.4*grain(x/2.5,y/2.5+sec*1.1),l=d<-.012?0:d<.012?(d+.012)/.024:Math.max(0,1-(d-.012)/(.045+.1*life));
      if(l>0){const v=Math.min(1,l*(.42+.85*life)*(px[k+3]/255)),q=(v*255|0)*3,a=Math.min(1,v*1.7);cr=cr*(1-a)+HEAT[q]*a;cg=cg*(1-a)+HEAT[q+1]*a;cb=cb*(1-a)+HEAT[q+2]*a;ca=Math.max(ca,255*a);sum+=v}}
    /* embers in the ash, breathing, and going out slowly */
    const ex=(x-ax)/(12*R),ey=(y-ay)/(4.5*R),er=ex*ex+ey*ey;if(er<1&&run>.5){const n=grain(x/2.4+40,y/2.1+7),m=(n-.6-.3*(1-old))*5*(1-er)*arm(run,.5,.9)*(.55+.45*grain(n*30,sec*.8))*Math.min(1,old*2);if(m>.03){const v=Math.min(.78,m),q=(v*255|0)*3,a=Math.min(1,v*1.8);cr=cr*(1-a)+HEAT[q]*a;cg=cg*(1-a)+HEAT[q+1]*a;cb=cb*(1-a)+HEAT[q+2]*a;ca=Math.max(ca,255*a);sum+=v*.5}}
    const f=H[i];if(f>.02){const shift=.8+.35*grain(x/11,y/11+sec*.9),v=Math.min(.97,f*shift),q=(v*255|0)*3,a=Math.min(.92,f*1.25)*.85;
      /* a hint of blue low down, where the heat has only just left the paper */
      const low=Math.max(0,(y/GH-.72)*4)*Math.max(0,1-Math.abs(f-.5)*3)*.5;
      cr=cr*(1-a)+(HEAT[q]*(1-low)+44*low)*a;cg=cg*(1-a)+(HEAT[q+1]*(1-low)+72*low)*a;cb=cb*(1-a)+(HEAT[q+2]*(1-low)+165*low)*a;ca=Math.max(ca,255*a)}
    im[k]=cr;im[k+1]=cg;im[k+2]=cb;im[k+3]=ca}
  B.g.putImageData(B.img,0,0);
  /* now and then a spark comes away */
  B.due-=dt;if(B.due<0&&run>.05&&run<.93){B.due=350+1100*Math.random();for(let n=0;n<60;n++){const i=Math.random()*when.length|0,d=now-when[i];if(d>0&&d<.03){B.sparks.push({x:i%GW,y:i/GW|0,v:.011+.012*Math.random(),t:0,l:700+900*Math.random(),p:Math.random()*9});break}}}
  B.sparks=B.sparks.filter(p=>(p.t+=dt)<p.l);for(const p of B.sparks){const v=1-p.t/p.l,q=((.35+.5*v)*255|0)*3;B.g.globalAlpha=v;B.g.fillStyle=`rgb(${HEAT[q]},${HEAT[q+1]},${HEAT[q+2]})`;B.g.beginPath();B.g.arc(p.x+4*Math.sin(p.t/190+p.p)*(1-v),p.y-p.v*p.t*R,.55+.5*v,0,TAU);B.g.fill()}B.g.globalAlpha=1;
  /* the light on the table follows the fire itself */
  const want=Math.min(.62,sum/1200);B.glow+=(want-B.glow)*Math.min(1,dt/170);fire=still?0:B.glow;gave=arm(run,.35,1);
  /* the highest of the paper still there, near its middle: the smoke comes from it, and sinks with it into the ash */
  let peak=LINE-18;for(let y=0;y<GH&&peak===LINE-18;y++)for(let x=GW/2-9;x<GW/2+9;x+=3)if(when[y*GW+x]<9&&when[y*GW+x]>now){peak=Math.min(LINE-18,oy+y/R);break}
  B.peak=B.peak===undefined?peak:B.peak+(peak-B.peak)*Math.min(1,dt/420);$('incO1').innerHTML=thread(t,x0,B.peak+.6);$('incO2').innerHTML=`<g transform="translate(${x0})">${bowlFront()}</g>`}
/* The smoke of it (Kevin, Dec 23): little, one thin thread like the incense's, from the top of the paper. Bits come away near its tip. When the paper has gone it lets go of the ash, climbs higher than the incense's, and breaks into pieces, which snake upward and dissolve one by one.
   up: height above where it starts. along: which bit of the smoke that is, since it's all carried up together */
function thread(t,x0,y0){const a=7000,z=G_.front[1]-300;if(still||t<a)return'';const s=(t-a)/1e3,off=Math.max(0,(t-z)/1e3),risen=v=>13*v,rise=risen(s)+9*(off-1+Math.exp(-off)),gone=off?rise-risen((z-a)/1e3):0,high=78+82*ease(off,0,3.5),n=v=>v.toFixed(2);
  const X=u=>{const k=u/46;return 9*Math.min(1.1+.35*Math.max(0,k-1),k*1.5)*Math.sin(k*6.4-t/750)},runs=[];let run=null;
  for(let u=gone;u<Math.min(high*1.1,rise);u+=.7){const f=u/high,along=u-rise,g=grain(along/12+300,8)*.8+grain(along/5+90,17)*.2,
      part=Math.max(ease(f,.5,1.05),.8*ease(off,.2,3.4)+.25*ease(off,3.2,6)),body=Math.max(0,Math.min(1,(g+.12-.78*part)/.22)),
      w=(.8*Math.max(.12,1-f)**.55+.28)*(1+.45*ease(off,0,3))*Math.sqrt(body)*Math.sqrt(Math.min(1,(rise-u)/9))*(gone?Math.sqrt(Math.min(1,(u-gone)/7+.02)):1);
    if(w<.07){run=null;continue}if(!run)runs.push(run=[]);run.push([u,w,f])}
  return runs.filter(q=>q.length>2).map(q=>{const L=[],R=[],f=q[q.length>>1][2];for(const[u,w]of q){const d=(X(u+.3)-X(u-.3))/.6,h=Math.hypot(d,1),x=x0+X(u),y=y0-u;L.push([x-w/h,y-w*d/h]);R.unshift([x+w/h,y+w*d/h])}
    return`<path d="${P2([...L,...R],1)}" fill="#f4dfba" opacity="${n((1-ease(f,.75,1.12))*(1-.35*ease(off,1,5))*(1-ease(t,G_.clear-900,G_.clear)))}"/>`}).join('')}
window.referentIncenseFT={
  state(){kind=todays();if(!kind)return 'none';if(spent())return 'ash';const l=+get('-lit-'+kind)||0;return l&&l+LIFE>Date.now()?'burning':'ready'}, /* for home's row: the stick, or a little ash until tomorrow */
  start(){if(on)return;sync();kind=todays();if(!kind||spent())return;document.body.classList.add('incMoving');begin();going=1;lay=.001;gate()}, /* incMoving from the start: without it the word incense stood there for a moment on the touch, then faded (Kevin, Dec 31). It comes once the phone is down */
  resume(){kind=todays();if(kind&&+get('-lit-'+kind)&&!+get('-gone-'+kind)&&+get('-lit-'+kind)+LIFE>Date.now()){begin();lay=1;gate();place()}}, /* reopened while it burns: back in the room */
  busy:()=>on,
  read:()=>IDS.filter(k=>+get('-lit-'+k)).length};


})();
