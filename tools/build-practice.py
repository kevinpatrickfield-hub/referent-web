import re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T=open(os.path.join(ROOT,'timer/index.html')).read()
js=T[T.index('<script>\n/* ---- the practices, alone')+len('<script>\n'):T.rindex('</script>')]
def r(a,b,n=1):
    global js
    assert js.count(a)==n,(a[:60],js.count(a));js=js.replace(a,b)
r("const KEY='referent-timer-4';","const KEY='referent-home-timer'; /* the app keeps its own copy of the practices, apart from the standalone timer */")
r("$('name')","$('pnm')",2)
# bells: a deep bell to start, a softer, higher one at each change, the deep bell twice to end (Kevin, Dec 20)
r("async function startStep(){const s=seq[idx];bell();","async function startStep(){const s=seq[idx];if(idx===0)bell();else chime();")
r("function finish(){clearInterval(tick);bell();bell(1.6);bell(3.2);","function finish(){clearInterval(tick);bell();bell(1.8);markDone();")
r("wake(false);$('run').classList.remove('on');show(cur)}","wake(false);$('run').classList.remove('on');afterRun()}")
r("setScale();\nrenderList();show(order()[0]);","")
r("[['calM',-1],['calP',1]].forEach","if(0)[['calM',-1],['calP',1]].forEach")
r("addEventListener('keydown',e=>{if(!$('vShow')","if(0)addEventListener('keydown',e=>{if(!$('vShow')")
r("let cur=null;","let cur=null;const NOW_P=new URLSearchParams(location.search).get('p')==='witness'?'witness':'wonder';")

APP=r'''
/* ===== referent: wonder and witness in the app (Kevin, Dec 20) =====
   The room is the stone, with the chosen practice's name under it. A tap on the name dissolves the stone, and the
   practices swipe in a row where the name was, with a line, the bars and the time above. A tap on the name in the
   middle chooses it and brings the stone back. Hold the stone: the sign draws, and the practice begins. No timer shows. */
const WON=['gaze','note','share','echo','drift','ask1','stream'],WIT=['gazet','notet','sharet','echot','driftt','askt','followt']; /* gaze, name, dwell, echo, drift, ask, pour (Kevin, Dec 20) */
const IDS7=NOW_P==='witness'?WIT:WON;
const PRAC=()=>IDS7.map(id=>list.find(p=>p.id===id)).filter(Boolean);
const NAMES={gaze:'gaze',note:'name',stream:'pour',share:'dwell',echo:'echo',drift:'drift',ask1:'ask',follow:'follow'}; /* together, pour is follow: the listener asks what's under that (Kevin, Dec 20) */ /* Kevin, Dec 20: share is dwell, labeling is name */
const NM=p=>NAMES[(NOW_P==='witness'?p.id.replace(/t$/,''):p.id).replace(/^ask$/,'ask1')]||String(p.name).replace(/, together$/,'');
const NOTE={gaze:'a mirror'}; /* a practice that needs something says so, briefly, by its time (Kevin, Dec 20) */
const fm=p=>fmt(total(p))+'m'+(NOTE[p.id]?' · '+NOTE[p.id]:'');
const PK='referent-home-pick-'+NOW_P;
let chosen=null;try{chosen=localStorage.getItem(PK)}catch(e){}
const chosenP=()=>PRAC().find(p=>p.id===chosen)||null;
let pi=0;
function chime(){if(!ac)return;try{ac.resume();const n=ac.currentTime;[[1176,.16,1.6],[2352,.04,2.6]].forEach(([f,a,d])=>{
  const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(a*.5,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+2.4/d);
  o.connect(g).connect(ac.destination);o.start(n);o.stop(n+2.5)})}catch(e){}}
const SK='referent-home-'+(NOW_P==='witness'?'witness':'ask');
const rd=()=>{try{return JSON.parse(localStorage.getItem(SK))||{}}catch(e){return {}}};
const doneN=()=>Object.keys(rd().done||{}).filter(k=>IDS7.includes(k)).length;
function markDone(){const j=rd();j.done=j.done||{};j.done[cur.id]=Date.now();try{localStorage.setItem(SK,JSON.stringify(j))}catch(e){}}
const howStage=()=>{const n=doneN();return NOW_P==='witness'?(n?1:0):(n>=3?2:n?1:0)};
window.referentHowNow=()=>({stage:howStage(),text:[]});

function BUSY(on){on=!!on;try{document.body.classList.toggle('busy',on);parent!==window&&parent.referentBusy&&parent.referentBusy(on)}catch(e){}}
function FADE(p){if(document.body.classList.contains('busy'))return;document.querySelectorAll('.fd').forEach(e=>{e.style.transition=p>0?'none':'';e.style.opacity=p>0?String(1-p):''});try{parent!==window&&parent.referentFade&&parent.referentFade(p)}catch(e){}}

/* the stone and its sign, as in every practice */
const STONE='M350 8C258 8 196 18 160 40C104 78 22 196 6 300C0 342 12 386 30 432C82 566 196 774 268 900C302 952 398 952 432 900C504 774 618 566 670 432C688 386 700 342 694 300C678 196 596 78 540 40C504 18 442 8 350 8Z';
{const cx=350,cy=370,INK='#faf9f6';let sg='';
 if(NOW_P==='wonder')sg=[-1,0,1].map(i=>`<circle class="pc" cx="${cx+i*124}" cy="${cy}" r="28" fill="${INK}" style="transform-box:fill-box;transform-origin:center;transform:scale(0)"/>`).join('');
 else{const r=92,o=46,W=19.2,C=2*Math.PI*r,y=Math.sqrt(r*r-o*o),GAP=5;
  const ar=(s,col,w)=>`<circle class="pr" cx="${cx+s*o}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="0 ${C}" transform="rotate(-90 ${cx+s*o} ${cy})" data-c="${C}"/>`;
  const over=(id,yc,s)=>`<clipPath id="${id}k" clipPathUnits="userSpaceOnUse"><circle cx="${cx}" cy="${yc}" r="22"/></clipPath><clipPath id="${id}" clipPathUnits="userSpaceOnUse"><circle cx="${cx}" cy="${yc}" r="30"/></clipPath><g clip-path="url(#${id}k)">${ar(s,'#000',W+2*GAP)}</g><g clip-path="url(#${id})">${ar(s,INK,W)}</g>`;
  sg=ar(-1,INK,W)+ar(1,INK,W)} /* witness: two circles, simply overlapping (Kevin, Dec 20) */
 const GR='#4a4845',grey=NOW_P==='wonder'?[-1,0,1].map(i=>`<circle cx="${cx+i*124}" cy="${cy}" r="28" fill="${GR}"/>`).join(''):[-1,1].map(s=>`<circle cx="${cx+s*46}" cy="${cy}" r="92" fill="none" stroke="${GR}" stroke-width="19.2"/>`).join(''); /* the sign rests grey; the hold draws it white (Kevin, Dec 20) */
 $('stoneS').innerHTML=`<g transform="translate(350 480) scale(2.5) translate(-350 -370)"><g>${grey}</g><g>${sg}</g></g>`} /* no stone in the practices: the sign alone, much bigger, where the stone was; the stone is the logo now (Kevin, Dec 20) */
function sDraw(p){if(NOW_P==='wonder')document.querySelectorAll('.pc').forEach((c,i)=>{const q=Math.max(0,Math.min(1,p*3-i));c.style.transform='scale('+(q*(2-q)).toFixed(3)+')'});
  else document.querySelectorAll('.pr').forEach((c,i)=>{const C=+c.dataset.c,q=Math.max(0,Math.min(1,p*2-i));c.setAttribute('stroke-dasharray',(C*q).toFixed(1)+' '+C)})} /* witness: one circle, then the other joins it (Kevin, Dec 20) */
/* the tester's 'play the sign': the hold's drawing on its own, then back */
window.demoSign=window.demoOpening=()=>{if(running)return;const t0=performance.now(),run=n=>{const t=(n-t0)/1000,p=t<3?t/3:t<4?1:Math.max(0,1-(t-4)/.6);sDraw(p);if(t<4.6)requestAnimationFrame(run);else sDraw(0)};requestAnimationFrame(run)};

/* the room */
function dots7(at){const d=rd().done||{};$('pdots').innerHTML=PRAC().map((q,j)=>`<i class="${d[q.id]?'dn':''}${j===at?' on':''}"></i>`).join('')}
function room(){const p=chosenP();dots7(p?PRAC().indexOf(p):-1);$('pk').textContent=p?NM(p):'select a practice';$('pkm').textContent=p?fm(p):'';
  document.body.classList.remove('picking');$('nmrow').style.transform='';$('nmrow').querySelectorAll('span').forEach(s=>s.classList.toggle('far',true))}
function afterRun(){sDraw(0);$('stoneS').style.opacity=1;BUSY(false);room()}
/* the picker: the names in a row, the one in the middle where the name was */
function pick(i){const ps=PRAC();pi=(i+ps.length)%ps.length;const p=ps[pi];cur=p;
  $('pd').textContent=p.d||DESC[p.id]||p.q||'';$('pb').innerHTML=bars(p).replace(/<text[^>]*>[^<]*<\/text>/g,'');$('pt').textContent=fm(p);
  $('nmrow').innerHTML=ps.map((q,j)=>`<span data-j="${j}" class="${j===pi?'on':Math.abs(j-pi)===1?'nb':'far'}" style="left:${(j-pi)*120}px">${esc(NM(q))}</span>`).join('');
  dots7(pi)}
function openPick(){const ps=PRAC(),c=chosenP();pick(c?ps.indexOf(c):0);void $('nmrow').offsetWidth;$('pk').textContent='';$('pkm').textContent='';document.body.classList.add('picking')}
function choose(){chosen=PRAC()[pi].id;try{localStorage.setItem(PK,chosen)}catch(e){}room()}
/* edit, save and cancel come back here */
function show(p){cur=p;go('vShow');const i=PRAC().indexOf(p);if(i>=0){openPick();pick(i)}else room()}
$('pkb').addEventListener('click',()=>{if(running)return;if(document.body.classList.contains('picking'))choose();else openPick()});
let swiped=false;
$('nmrow').addEventListener('click',e=>{const s=e.target.closest('span');if(!s||swiped)return;e.stopPropagation();const j=+s.dataset.j;if(j===pi)choose();else pick(j)});
$('edit').addEventListener('click',()=>edit(cur));
(()=>{let x0=null,y0=0;$('vShow').addEventListener('pointerdown',e=>{if(!document.body.classList.contains('picking'))return;x0=e.clientX;y0=e.clientY;swiped=false});
  const end=e=>{if(x0==null)return;const dx=e.clientX-x0;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(e.clientY-y0)){swiped=true;pick(pi+(dx<0?1:-1));setTimeout(()=>{swiped=false},350)}x0=null};
  $('vShow').addEventListener('pointerup',end);$('vShow').addEventListener('pointercancel',end)})();
addEventListener('keydown',e=>{if(!document.body.classList.contains('picking'))return;if(e.key==='ArrowLeft')pick(pi-1);if(e.key==='ArrowRight')pick(pi+1);if(e.key==='Enter')choose()});
/* the hold: draws the sign; let go and it runs back; drawn, the practice begins */
{const el=$('holdS');let t0=0,on=false,raf=0,last=0;const HOLD=3000;
 el.addEventListener('pointerdown',e=>{if(running||e.button>0||document.body.classList.contains('picking'))return;const p=chosenP();if(!p)return;cur=p;unlock();on=true;t0=performance.now();cancelAnimationFrame(raf);
   const st=()=>{if(!on)return;const f=Math.min(1,(performance.now()-t0)/HOLD);last=f;sDraw(f);FADE(f);if(f>=1){on=false;BUSY(true);$('stoneS').style.opacity=0;setTimeout(begin,900);return}raf=requestAnimationFrame(st)};raf=requestAnimationFrame(st)});
 const up=()=>{if(!on)return;on=false;cancelAnimationFrame(raf);const from=last,s0=performance.now();const bk=()=>{const q=Math.min(1,(performance.now()-s0)/400),f=from*(1-q);sDraw(f);FADE(f);if(q<1)requestAnimationFrame(bk)};requestAnimationFrame(bk)};
 ['pointerup','pointercancel','pointerleave'].forEach(v=>el.addEventListener(v,up));el.addEventListener('contextmenu',e=>e.preventDefault())}
$('name').textContent=NOW_P;
cur=chosenP()||PRAC()[0];room();
window.sketchEnter=()=>{};
'''
js+=APP

CSS=r'''
:root{color-scheme:dark;--ink:#faf9f6;--info:#808080;--line:#222}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{height:100%;margin:0;background:#000}
body{color:var(--ink);font:17px/1.4 -apple-system,"Helvetica Neue",Arial,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
input,select{font:inherit;font-size:16px;color:var(--ink);background:#000;border:0;border-bottom:1px solid #333;border-radius:0;padding:4px 0;outline:none;-webkit-appearance:none;appearance:none;-webkit-user-select:text;user-select:text}
[hidden]{display:none!important}
#stg{position:fixed;left:50%;top:50%;width:360px;height:413px;transform:translate(-50%,-50%);overflow:hidden}
html.in #stg{left:0;top:0;transform:none}
html.emb body{position:relative;width:360px;height:413px;transform:scale(var(--ek,1));transform-origin:0 0;overflow:hidden}
.v{display:none;position:absolute;inset:0}.v.on{display:block}
/* the room */
#stoneS{position:absolute;left:50%;top:90px;width:139px;margin-left:-69.5px;overflow:visible;transition:opacity .4s ease .4s}
body.picking #stoneS{opacity:0;pointer-events:none;transition:opacity .35s ease}
body.busy #stoneS{transition:opacity .9s ease} /* through black: one fades out before the other fades in, so they never overlap (Kevin, Dec 20) */
#holdS{position:absolute;left:0;right:0;top:0;height:282px;z-index:2;touch-action:none}
body.picking #holdS{display:none}
/* on iPhone the name, time and marks sit lower, with more air under the sign; on the Light Phone --cy is 0, so they stay put (Kevin, Dec 20) */
#pkb{position:absolute;left:0;right:0;top:calc(282px + var(--cy,0px)*.4);height:62px;z-index:3;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;line-height:1.4}
#pk{display:block;font-size:18px;line-height:25px;height:25px;transition:opacity .4s}
#pkm{display:block;color:var(--info);font-size:13px;margin-top:4px;height:18px}
#nmrow{position:absolute;left:180px;top:calc(282px + var(--cy,0px)*.4);height:30px;z-index:4}
#nmrow span{position:absolute;top:0;line-height:25px;transform:translateX(-50%);white-space:nowrap;font-size:18px;color:var(--ink);transition:left .35s ease,color .35s ease,opacity .35s ease;cursor:pointer}
#nmrow span.nb{color:var(--info)}#nmrow span.far{color:#3a3a3a}
#nmrow span:not(.on){opacity:1;transition:left .35s ease,color .35s ease,opacity .4s ease .4s}body:not(.picking) #nmrow{pointer-events:none}body.picking #nmrow span.on{opacity:1;transition:left .35s ease,color .35s ease}body:not(.picking) #nmrow span.on{opacity:0;transition:none}body:not(.picking) #nmrow span:not(.on){opacity:0;transition:opacity .35s ease}
#pick{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .35s ease}
body.picking #pick{opacity:1;pointer-events:auto;transition:opacity .4s ease .4s}
body.picking #vShow{touch-action:none} /* the swipe is ours, not the page's */
#pd{position:absolute;top:92px;left:40px;right:40px;text-align:center;color:var(--info);font-style:italic;font-size:15px;line-height:1.35}
#pb{position:absolute;top:168px;left:50px;right:50px}#pb svg{margin:0!important;max-width:none!important}
#pt{position:absolute;top:206px;left:0;right:0;text-align:center;color:var(--info);font-size:13px}
#pdots{position:absolute;bottom:calc(62px - var(--cy,0px)*.4);left:60px;right:60px;text-align:center;line-height:0;z-index:4;transition:opacity .6s}#pdots i{display:inline-block;width:20px;height:3px;border-radius:2px;background:#4a4845;margin:0 5px;vertical-align:middle}#pdots i.dn{background:var(--ink)}#pdots i.on{height:5px}#pdots i.on:not(.dn){background:#8a8784} /* the 7 as short marks, so they don't echo wonder's 3 dots (Kevin, Dec 20); the chosen one a little thicker */ /* bigger dots, a fainter, thinner ring (Kevin, Dec 20) */ /* the 7: done white, not yet an empty circle; the chosen one ringed, as today is on arrive's ring (Kevin, Dec 20) */body.busy #pdots{opacity:0}
#edit{position:absolute;top:8px;right:10px;padding:10px;color:var(--info);font-size:13px}
#name{position:absolute;bottom:0;left:2px;padding:12px;z-index:5;color:var(--info);font-size:12px}
body.busy #name{opacity:0!important;pointer-events:none!important;transition:opacity .8s ease}
/* edit */
#vEdit{overflow-y:auto;padding:18px 26px 40px;background:#000;z-index:8;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.muted{color:var(--info);font-size:14px}.back{color:var(--info);font-size:15px;margin-bottom:16px;display:inline-block}
.act{display:block;width:100%;text-align:center;padding:12px 0;border:1px solid #444;border-radius:28px;margin-top:12px}
.act.main{border-color:var(--ink)}.act.quiet{border-color:transparent;color:var(--info)}
.ed{display:grid;grid-template-columns:minmax(0,1fr) 60px 22px;gap:10px;align-items:center;margin:8px 0}
.ed input,.ed select{width:100%;min-width:0}.ed input.m{text-align:right}.ed .x{color:var(--info)}
.field{display:flex;justify-content:space-between;align-items:center;margin:10px 0;font-size:15px}.field input{width:70px;text-align:right}
#pnm{width:100%;font-size:20px;margin-bottom:10px}
/* the sit: no timer, only the question and what to do (Kevin, Dec 20) */
#run{position:absolute;inset:0;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:9}
#run.on{display:flex}
#dw{position:relative;width:300px;height:300px}
#dial{display:none}
#ov{position:absolute;inset:8%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
#q{font-size:17px;line-height:1.3;color:var(--info);font-style:italic;max-width:100%}
#q.long{font-size:14px}#q.xlong{font-size:13px}#q.xxlong{font-size:12px}
#sub{color:var(--info);font-size:13px;margin-top:4px}
#viz{width:56px;height:56px;margin:14px 0 10px;overflow:visible}
#words{font-size:13px;letter-spacing:.03em;color:#555}#words.ab{font-size:30px;font-weight:300}#words.ab span{margin:0 14px}
#words span{margin:0 6px;transition:color .6s}#words span.on{color:var(--ink)}
#vid{position:absolute;inset:8%;width:84%;height:84%;border-radius:50%;object-fit:cover;transform:scaleX(-1);display:none;background:#000}
#vid.on{display:block}
.rec{animation:pulse 2.4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.3}50%{opacity:1}}
#rCtl{position:absolute;bottom:6px;left:0;right:0;display:flex;justify-content:space-between;color:#555;font-size:13px}
#rCtl button{padding:12px 16px}#sizeBtn{visibility:hidden}
#tapListen{display:none;margin-top:12px;border:1px solid var(--ink);border-radius:24px;padding:8px 22px;font-size:15px}
#dummy{display:none}
'''
m=re.search(r'<section id="vEdit" class="v">(.*?)</section>',T,re.S);EDIT=m.group(1).replace('id="name"','id="pnm"')
RUN=T[T.index('<div id="run">'):T.index('<audio id="player"')]
HTML=f'''<!DOCTYPE html>
<html lang="en" style="background:#000">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<title>referent · practice</title>
<!-- wonder and witness in the app (Kevin, Dec 20). The engine is the timer's (timer/index.html: the practices, the
     recording that is played back once and deleted, the bells); the room, the picker and the hold are the app's own.
     Built by tools/build-practice.py from timer/index.html; ?p=wonder or ?p=witness -->
<style>{CSS}</style>
</head>
<body>
<script>if(window.parent!==window){{const d=document.documentElement;d.classList.add('in','emb');const f=()=>d.style.setProperty('--ek',String(innerWidth/360));f();addEventListener('resize',f)}}</script>
<main id="stg">
<section id="vShow" class="v on">
  <svg id="stoneS" viewBox="-30 -20 760 990" aria-hidden="true"></svg>
  <div id="holdS"></div>
  <div id="pick"><button id="edit" class="fd">edit</button><div id="pd"></div><div id="pb"></div><div id="pt"></div></div><div id="pdots" class="fd"></div>
  <button id="pkb" class="fd"><span id="pk"></span><span id="pkm"></span></button>
  <div id="nmrow"></div>
</section>
<section id="vEdit" class="v">{EDIT}</section>
{RUN}
</main>
<button id="name" class="fd"></button>
<audio id="player" playsinline></audio>
<div id="dummy"><div id="stage"></div><div id="list"></div><button id="prevBtn"></button><button id="nextPBtn"></button><button id="toList"></button><div id="hold"><svg id="sign"></svg></div>
<div id="pName"></div><div id="pDesc"></div><div id="pTime"></div><div id="pBars"></div><div id="pDots"></div><button id="rpBtn"></button><button id="skipBtn"></button>
<button id="editBtn"></button><button id="addBtn"></button><button id="calM"></button><button id="calP"></button><div id="card"></div><button id="beginBtn"></button></div>
<script>
{js}
</script>
</body>
</html>
'''
open(os.path.join(ROOT,'src/home/practice.html')  # new work goes to src/ (see README),'w').write(HTML)
print('ok',len(HTML))
