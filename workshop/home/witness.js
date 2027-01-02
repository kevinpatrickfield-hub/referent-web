/* wonder's page (Kevin, Dec 26: "I want to do one practice and I don't know how to run that practice by myself or with another person"):
   one list of practices, sliding sideways, and solo · together under it: choose one, choose how, and hold anywhere for 3 seconds to begin. ALL below is the whole list; a
   practice with only one way shows only that one. Everything here is on this phone (practice.html, by referentWitnessGo); name and speak
   alone are pages of their own. A dot beside every name: grey, and white once it has been done that way, alone or together (Kevin, Dec 29). Any five done alone complete wonder (home counts them,
   referentWonders); together is always there and never needed. Finding someone to sit with is on drop's page (times.js).
   Someone going through the field test week by week gets two more practices each Monday, for wonder's four weeks (WEEKS), and Kevin's
   introduction to the one in the middle, once its talk is in the cup. With everything open, or outside the field test, all of them are there.
   Together, two or three (Kevin, Dec 26), and their names if they like: practice.html takes both from what's saved, and so does flow the names (WHO)
   Everything stands still and is always there (Kevin, Jan 1: "the eye just goes up higher, and everything on the page is permanent"): the eye near the top; under it
   the chosen practice's turns as a bar, and a key to the bar; then the names, the chosen one large; then solo · together, and under that speak · write, or how many of
   you. Nothing opens or closes. What the bar and the key say comes from the practice's own page (practice.html, loaded ahead), so they're true to what it does
   "hold to begin" stands under the eye until someone's first practice, and never after
   The hold is anywhere, and starts the practice itself. As you hold, the eye stays where it is and its pupil grows, every time,
   also when the eye is white already (Kevin, Dec 29). A practice with words has its eye about as high, so nothing travels
   OUT: what's left out for now. Follow (Kevin, Dec 31: "follow doesn't really make sense to me"): take it out of OUT and it's back. Anyone who did it keeps it 
   Saved here: the practice and way last chosen, and how many (referent-home-meet, shared with times.js, which keeps the times in it) */
(function(){
const K='referent-workshop-meet';
/* each practice: its name, its id alone, its id with someone, and its name with someone if that's different. Rearrange or regroup here only */
const ALL=[['gaze','gaze','gazet'],['name','name','notet'],['speak','ask','sharet','receive'],['pour','stream',''],['drift','drift','driftt'],['ask','ask1','askt'],['echo','echo','echot'],['follow','follow','followt']];
const OUT=['follow'];
const WEEKS=[['name','gaze'],['speak','pour'],['drift','ask'],['echo','follow']],FIRST=4; /* the first of each week is the one it opens on; FIRST: how many weeks come before wonder */
const TALK={name:9,speak:5,receive:6,echo:14}; /* the talks that introduce one of them, by their numbers in the cup */
const read=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
let S=Object.assign({who:'solo',prac:'gaze',week:0,many:2},read());
const save=()=>{try{localStorage.setItem(K,JSON.stringify(Object.assign(read(),{who:S.who,prac:S.prac,week:S.week,many:S.many})))}catch(e){}};
const byWeek=()=>{try{return window.referentFT()&&!window.referentAllOn()}catch(e){return false}},week=()=>Math.max(1,Math.min(WEEKS.length,Math.floor(window.referentFTDay()/7)-FIRST+1));
const open=()=>{const A=ALL.filter(p=>!OUT.includes(p[0]));if(!byWeek())return A;const on=WEEKS.slice(0,week()).flat();return A.filter(p=>on.includes(p[0]))};
window.referentWonderOpen=()=>open().map(p=>p[0]); /* for times.js: only what's open can be offered */
let page=null;
const WHO='referent-who',L='ABC',names=()=>{try{const a=JSON.parse(localStorage.getItem(WHO));if(Array.isArray(a))return a}catch(e){}try{return JSON.parse(localStorage.getItem('referent-workshop-flow-1')).names||[]}catch(e){return []}}; /* flow kept them first */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

const css=document.createElement('style');css.textContent=`
#ftPage.lp.wt .w{align-self:stretch;margin:-14px -28px 0 -30.5px}#ftPage.wt .w p{margin:0}
#ftPage.wt .eye{position:absolute;left:101.4px;top:14.8px;width:157.2px;height:157.2px;pointer-events:none;opacity:.27}#ftPage.wt .eye.lit{opacity:1}#ftPage.lp.wt .eye svg{display:block;width:100%;height:100%;margin:0;overflow:visible}
#ftPage.wt .w button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;text-align:left}
#ftPage.wt .two{position:absolute;left:0;width:360px;top:calc((var(--sh,844px)*.66 - var(--fy,0px)) / var(--k,1) + 76px);display:flex;justify-content:center;gap:6px}#ftPage.wt .two button{width:92px;padding:7px 7px;font-size:13px;text-align:left;color:#716654;transition:color .4s ease}#ftPage.wt .two button:first-child{text-align:right}#ftPage.wt .two button:only-child{text-align:center}#ftPage.wt .two button.on{color:#e5d2b0}
#ftPage.wt .sw{top:calc((var(--sh,844px)*.66 - var(--fy,0px)) / var(--k,1) + 106px)}#ftPage.wt .sw.no,#ftPage.wt .mn.no{opacity:0;pointer-events:none;visibility:hidden}
#ftPage.wt .mn{position:absolute;left:0;width:360px;top:calc((var(--sh,844px)*.66 - var(--fy,0px)) / var(--k,1) + 106px);display:flex;justify-content:center;align-items:center;gap:4px;font-variant-numeric:tabular-nums}
#ftPage.wt .mn button{padding:7px 9px;font-size:13px;color:#716654}#ftPage.wt .mn button.on{color:#e5d2b0}#ftPage.wt .mn .nb{max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ftPage.wt .w .bg{position:absolute;left:0;width:360px;top:153px;text-align:center!important;padding:7px 0!important;font-size:13.5px;color:#8e7f69}#ftPage.wt .bg.no{opacity:0!important;pointer-events:none}
#wtN{position:fixed;inset:0;z-index:60;background:#000;display:none;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 70px) 26px 0;color:#f4dfba;font-weight:300}#wtN.on{display:flex}#wtN .q{font-size:21px;margin-bottom:22px}
#wtN label{display:flex;align-items:center;gap:16px;width:250px;margin:7px 0}#wtN label span{width:16px;font-size:17px;color:#8e7f69}#wtN input{flex:1;min-width:0;font:inherit;font-size:18px;color:#f4dfba;background:none;border:0;border-bottom:1px solid #4c4437;border-radius:0;padding:8px 2px;outline:none}#wtN input:focus{border-color:#f4dfba}
#wtN button{font:inherit;font-size:17px;color:#f4dfba;background:none;border:0;padding:14px 24px;margin-top:14px}
#ftPage.wt{touch-action:none}#ftPage.wt .w>*:not(.eye):not(.no):not(.un):not(.ds){opacity:calc(1 - var(--hp,0))}
#ftPage.wt .un,#ftPage.wt .ds{opacity:0;transition:opacity .4s ease}#ftPage.wt .un.on,#ftPage.wt .ds.on{opacity:calc(1 - var(--hp,0))}body.wh #ftPage.wt .w>*{transition:none!important}
#ftPage.wt .un{position:absolute;left:0;width:360px;top:236px;display:flex;justify-content:center;font-size:14.8px;color:#8e7f69}#ftPage.wt .un button{padding:11px 9px;font-style:italic}
#ftPage.wt .ds{position:absolute;left:0;width:360px;top:0;height:174px;pointer-events:none}#ftPage.wt .ds.lo{transform:translateY(36px)} /* lo: under "hold to begin", while that's there */
#ftPage.wt .ds .db{position:absolute;bottom:0;left:82px;width:222px}#ftPage.wt .ds .db.ab{left:71px;width:231px}#ftPage.lp.wt .ds .db svg{display:block;width:100%!important;max-width:none!important;height:auto;margin:0!important}
#ftPage.wt .ds .dk{position:absolute;left:0;right:0;top:186px;display:flex;justify-content:center;gap:16px;font-size:12.5px;line-height:1.4;color:#8e7f69;white-space:nowrap}#ftPage.wt .ds .dk span{display:flex;align-items:center;gap:8px}
#ftPage.wt .ds .dk i{box-sizing:border-box;width:11px;height:4px;background:#f4dfba}#ftPage.wt .ds .dk .hear{background:#847866}#ftPage.wt .ds .dk .look{background:#5d5343}#ftPage.wt .ds .dk .be{background:none;border:1px solid #6a5f4f}#ftPage.wt .ds .dk .word{background:none;border:1px dotted #f4dfba}
#ftPage.wt .w .intro{position:absolute;left:0;width:360px;top:270px;text-align:center!important;padding:11px 0!important;font-size:14.8px;color:#8e7f69;transition:opacity .4s ease}#ftPage.wt .w .intro.no{opacity:0;pointer-events:none}
#ftPage .sl{position:relative;height:60px;width:360px;overflow:hidden;touch-action:none;cursor:grab;outline:none}#ftPage .sl span{position:absolute;left:50%;top:0;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;width:110px;margin-left:-55px;color:#716654;font-size:16px;line-height:1.25;white-space:nowrap;transition:transform .35s ease,color .35s ease}#ftPage .sl.go span{transition:none}#ftPage .sl span small{font-size:13px}#ftPage .sl span.on{color:#f4dfba}
#ftPage.wt .sl .on b{font-size:25px}
#ftPage .sl b{position:relative;font-weight:inherit}#ftPage .sl b::after{content:'';position:absolute;left:calc(100% + 7px);top:calc(50% - 1.6px);width:5px;height:5px;border-radius:50%;background:#5d5343}#ftPage .sl .dn b::after{background:#f4dfba}
#ftPage.wt .one{position:absolute;left:0;top:calc((var(--sh,844px)*.66 - var(--fy,0px)) / var(--k,1))}`;
document.head.appendChild(css);

/* a line of words that slides sideways, the one in the middle white and larger. cb(i) when it settles; tap(i) on a tap on the middle one */
window.referentSlide=slide;function slide(el,words,i,gap,cb,tap){let x=i,x0=null,from=0,moved=0,last=-1;const big=1.32,n=words.length;
  el.innerHTML=words.map(w=>`<span>${w}</span>`).join('');const sp=[...el.children];el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-valuemin',1);el.setAttribute('aria-valuemax',n);
  const put=()=>{sp.forEach((s,j)=>{const d=j-x,c=Math.max(0,1-Math.abs(d));s.style.transform=`translateX(${d*gap}px) scale(${1+(big-1)*c})`;s.style.visibility=Math.abs(d)*gap<235?'visible':'hidden'});const m=Math.round(x);if(m!==last){last=m;sp.forEach((s,j)=>s.classList.toggle('on',j===m));el.setAttribute('aria-valuenow',m+1);el.setAttribute('aria-valuetext',sp[m].innerText.replace(/\s+/g,' '))}};
  const to=j=>{x=Math.max(0,Math.min(n-1,j));put();cb(x)};put();
  const k=()=>el.getBoundingClientRect().width/360||1;
  el.addEventListener('pointerdown',e=>{e.stopPropagation();x0=e.clientX;from=x;moved=0;try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{if(x0==null)return;const dx=(e.clientX-x0)/k();moved=Math.max(moved,Math.abs(dx));if(moved>4){el.classList.add('go');x=Math.max(-.35,Math.min(n-.65,from-dx/gap));put()}});
  const end=e=>{if(x0==null)return;x0=null;el.classList.remove('go');if(moved>4){to(Math.round(x));return}if(e.type!=='pointerup')return;const r=el.getBoundingClientRect(),d=Math.round((e.clientX-r.left-r.width/2)/k()/gap);if(!d){if(tap)tap(x)}else to(x+d)};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')to(x-1);else if(e.key==='ArrowRight')to(x+1);else if(e.key==='Enter'&&tap)tap(x)})}

/* the way the chosen practice is done: the one last chosen, or the only one it has */
const how=p=>S.who==='together'&&p[2]||!p[1]?'together':'solo';
const mid=()=>{const A=open();return A.find(p=>p[0]===S.prac)||A[0]};
const ids=()=>{const p=mid(),w=how(p);return [w,w==='solo'?p[1]:p[2]]};
/* the chosen practice's page, loaded ahead; P is null until it's there */
let P=null,asked='';
function under(){const id=ids().join();asked=id;P=null;['.un','.ds'].forEach(c=>page.querySelector(c).classList.remove('on'));
  window.referentWonderPage(...ids()).then(w=>{if(asked!==id)return;P=w;lines()}).catch(()=>{})}
/* its question, if it has one (a tap brings the next), and its bar with the key */
function lines(){const el=page.querySelector('.un'),d=page.querySelector('.ds');if(!P||!el)return;let r={};try{r=P.referentWonder.room()}catch(e){}
  el.innerHTML=r.q?`<button class="uq" data-a="q" aria-label="${esc(r.q)} another question">${esc(r.q)}</button>`:'';
  d.innerHTML=`<div class="db${ids()[0]==='together'&&r.rows?' ab':''}">${r.bars||''}</div><div class="dk">${(r.key||[]).map(([k,t])=>`<span><i class="${k}"></i>${esc(t)}</span>`).join('')}</div>`;
  void d.offsetWidth;el.classList.toggle('on',!!r.q);d.classList.toggle('on',!!r.bars)}
/* speak or write, for name and speak alone: practice.html reads the same place */
const MK='referent-wonder-mode',writes=()=>{try{return localStorage.getItem(MK)==='write'}catch(e){return false}};
/* the hold: the eye brightens and everything else goes; let go and it all comes back; whole, the eye goes too and the practice starts. The pupil
   grows all the while, whether the eye is grey or, with one done today, white already */
const HOLD=3000,TAP=250;let H0=null,DONE=0; /* DONE: how much of wonder is done, 0 to 1 */
const drawHold=p=>{const st=document.getElementById('stage').style,e=page.querySelector('.eye');if(p>0)st.setProperty('--hp',p);else st.removeProperty('--hp');document.body.classList.toggle('wh',p>0);
  if(e){e.style.opacity=p>0?String(e.classList.contains('lit')?1:.27+.73*p):'';e.firstChild.innerHTML=referentSign.eyeHeld('#f4dfba',DONE,p)}try{window.referentFade(p)}catch(_){}};
const mine=t=>page&&page.classList.contains('on')&&page.classList.contains('wt')&&!page.classList.contains('in')&&t instanceof Element&&(page.contains(t)||['stage','home'].includes(t.id)||t===document.body||t===document.documentElement);
function go(){const w=P,[way,id]=ids();if(!w)return false;if(window.referentWitnessGo(way,id)!==true)return false;try{localStorage.setItem(K,JSON.stringify(Object.assign(read(),{begun:1})))}catch(e){}setTimeout(()=>{try{w.referentWonder.held()}catch(e){}},0);setTimeout(()=>drawHold(0),900);return true}
function press(e){if(H0||e.button>0||!mine(e.target))return;const h=H0={x:e.clientX,y:e.clientY,p:0,t:0,up:false,done:false},w=P;let last=performance.now();
  try{w&&w.referentWonder.touch()}catch(_){}
  const off=()=>{['pointerup','touchend'].forEach(v=>removeEventListener(v,lift,true));removeEventListener('pointermove',move,true);document.removeEventListener('visibilitychange',gone)};
  /* only lifting the finger lets go: iPhone can cancel a long press with the finger still down. Sliding the names, or leaving the app, lets go too */
  const lift=v=>{off();h.up=true;h.long=h.t>600;try{h.done?w.referentWonder.lift():w&&w.referentWonder.let()}catch(_){}},move=m=>{if(!h.done&&Math.hypot(m.clientX-h.x,m.clientY-h.y)>12)lift(m)},gone=()=>{if(document.hidden)lift()};
  ['pointerup','touchend'].forEach(v=>addEventListener(v,lift,true));addEventListener('pointermove',move,true);document.addEventListener('visibilitychange',gone);
  const step=n=>{const d=Math.min(50,n-last);last=n;h.t+=d;if(h.up)h.p=Math.max(0,h.p-d/400);else if(h.t>TAP)h.p=Math.min(1,h.p+d/(HOLD-TAP));drawHold(h.p);
    if(h.p>=1){h.done=true;if(go()){H0=null;return}h.up=true}if(h.up&&h.p<=0){H0=null;return}requestAnimationFrame(step)};requestAnimationFrame(step);
  press.last=h}
document.addEventListener('pointerdown',press,true);
document.addEventListener('contextmenu',e=>{if(H0)e.preventDefault()});
/* one done today, alone or together: the eye rests white, as it does in the practice; until then grey */
const today=()=>{const d=new Date().toDateString();return ['witness','ask','name'].some(k=>{try{const j=JSON.parse(localStorage.getItem('referent-workshop-'+k))||{};return Object.keys(j).some(x=>/^done/.test(x)&&Object.values(j[x]||{}).some(v=>typeof v==='number'&&new Date(v).toDateString()===d))}catch(e){return false}})};
const talk=()=>{const p=mid(),n=TALK[how(p)==='together'&&p[3]||p[0]];return byWeek()&&n&&window.referentCup&&referentCup.has(n)?n:0};
function draw(){if(!page||!page.classList.contains('wt'))return;const w=page.querySelector('.w'),q=s=>w.querySelector(s);let dn=[];try{dn=window.referentWonders()}catch(e){}
  DONE=Math.min(1,dn.length/5);const old=()=>read().begun||dn.length>0||tg.length>0;let tg=[];try{const j=JSON.parse(localStorage.getItem('referent-workshop-witness'))||{};tg=Object.keys(j).filter(k=>/^done/.test(k)).flatMap(k=>Object.keys(j[k]||{}).filter(i=>j[k][i]))}catch(e){}
  const did=p=>how(p)==='together'?tg.includes(p[2]):dn.includes(p[0]);
  w.innerHTML='<div class="eye'+(today()?' lit':'')+'" role="heading" aria-level="1" aria-label="wonder"><svg viewBox="-50 -50 100 100" aria-hidden="true">'+referentSign.eyeHeld('#f4dfba',DONE,0)+'</svg></div>'+'<div class="ds'+(old()?'':' lo')+'" aria-live="polite"></div><button class="intro no" data-a="intro">kevin’s introduction</button><div class="sl one" aria-label="the practice"></div><div class="two" role="group" aria-label="solo or together"></div><div class="two sw no" role="group" aria-label="speak or write"></div><div class="mn no" role="group" aria-label="how many"></div><button class="bg'+(old()?' no':'')+'" data-a="begin">hold to begin</button><div class="un"></div>';
  const A=open(),two=()=>{const p=mid(),h=how(p);q('.two').innerHTML=[['solo',p[1]],['together',p[2]]].filter(x=>x[1]).map(([k])=>`<button data-who="${k}" aria-pressed="${h===k}"${h===k?' class="on"':''}>${k}</button>`).join('');const wr=h==='solo'&&['name','speak'].includes(p[0]),on=writes();q('.sw').classList.toggle('no',!wr);q('.sw').innerHTML=wr?[['speak',0],['write',1]].map(([t,v])=>`<button data-w="${v}" aria-pressed="${!!v===on}"${!!v===on?' class="on"':''}>${t}</button>`).join(''):'';q('.intro').classList.toggle('no',!talk());
    const n=names(),N=[...L].slice(0,S.many);q('.mn').classList.toggle('no',h!=='together');q('.mn').innerHTML=[2,3].map(k=>`<button data-m="${k}" aria-pressed="${S.many===k}"${S.many===k?' class="on"':''}>${k}</button>`).join('')+`<button class="nb" data-a="names">${N.some((_,i)=>(n[i]||'').trim())?N.map((l,i)=>esc((n[i]||'').trim()||l)).join(' · '):'add names'}</button>`};
  slide(q('.one'),A.map(p=>`<b>${S.who==='together'&&p[2]&&p[3]||p[0]}</b>`),A.indexOf(mid()),112,i=>{S.prac=A[i][0];save();two();under()});
  [...q('.one').children].forEach((s,i)=>{if(did(A[i])){s.classList.add('dn');s.setAttribute('aria-label',s.textContent+', done')}});two();under();draw.two=two}
/* who's here, on a page of its own, as flow asks it */
function ask(){let e=document.getElementById('wtN');if(!e){e=document.createElement('div');e.id='wtN';document.body.appendChild(e)}const n=names().slice();
  e.innerHTML='<div class="q">who’s here?</div>'+[...L].slice(0,S.many).map((l,i)=>`<label><span>${l}</span><input maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="${i<S.many-1?'next':'done'}" value="${esc(n[i]||'')}"></label>`).join('')+'<button>done</button>';
  const f=[...e.querySelectorAll('input')],shut=()=>{if(document.activeElement)document.activeElement.blur();e.classList.remove('on');draw()};
  f.forEach((x,i)=>{x.oninput=()=>{n[i]=x.value;try{localStorage.setItem(WHO,JSON.stringify([...n].map(v=>v||'')))}catch(_){}};x.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();f[i+1]?f[i+1].focus():shut()}}});
  e.querySelector('button').onclick=shut;referentQuietLook();e.classList.add('on')}
function act(b,e){if(b.dataset.a==='q'){try{P.referentWonder.nextQ()}catch(_){}lines();return}
  if(b.dataset.w){try{localStorage.setItem(MK,b.dataset.w==='1'?'write':'speak')}catch(_){}try{P.referentWonder.write(b.dataset.w==='1')}catch(_){}draw.two();lines();return}
  if(b.dataset.who){if(S.who!==b.dataset.who){S.who=b.dataset.who;save();draw()}return}
  if(b.dataset.m){S.many=+b.dataset.m;save();draw();return}
  if(b.dataset.a==='names')ask();else if(b.dataset.a==='begin'){if(!e.detail)go()} /* a screen reader or a keyboard can't hold */else if(b.dataset.a==='intro'&&talk())referentCup.hear(talk())}

window.referentWitness={open(el){page=el;el.classList.add('wt');S=Object.assign({who:'solo',prac:'gaze',week:0,many:2},read());
  if(byWeek()&&S.week!==week()){S.week=week();S.prac=WEEKS[S.week-1][0];save()} /* a new week opens on its first */
  draw();if(!el.dataset.wt){el.dataset.wt=1;el.querySelector('.w').addEventListener('click',e=>{if(!el.classList.contains('wt'))return;const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(e.detail&&press.last&&press.last.long)return;act(b,e)})}}};
})();
