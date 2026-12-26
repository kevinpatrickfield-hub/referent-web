/* wonder's page (Kevin, Dec 26: "I want to do one practice and I don't know how to run that practice by myself or with another person"):
   one list of practices, sliding sideways, and solo · together under it: choose one, choose how, begin. ALL below is the whole list; a
   practice with only one way shows only that one. Everything here is on this phone (practice.html, by referentWitnessGo); name and speak
   alone are pages of their own. A small dot under a name: it has been done alone. Any five done alone complete wonder (home counts them,
   referentWonders); together is always there and never needed. Finding someone to sit with is on drop's page (times.js).
   Someone going through the field test week by week gets two more practices each Monday, for wonder's four weeks (WEEKS), and Kevin's
   introduction to the one in the middle, once its talk is in the cup. With everything open, or outside the field test, all eight are there.
   Saved here: the practice and way last chosen (referent-home-meet, shared with times.js, which keeps the times in it) */
(function(){
const K='referent-workshop-meet';
/* each practice: its name, its id alone, its id with someone, and its name with someone if that's different. Rearrange or regroup here only */
const ALL=[['gaze','gaze','gazet'],['name','name','notet'],['speak','ask','sharet','receive'],['pour','stream',''],['drift','drift','driftt'],['ask','ask1','askt'],['echo','echo','echot'],['follow','follow','followt']];
const WEEKS=[['name','gaze'],['speak','pour'],['drift','ask'],['echo','follow']],FIRST=4; /* the first of each week is the one it opens on; FIRST: how many weeks come before wonder */
const TALK={name:9,speak:5,receive:6,echo:14}; /* the talks that introduce one of them, by their numbers in the cup */
const read=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
let S=Object.assign({who:'solo',prac:'gaze',week:0},read());
const save=()=>{try{localStorage.setItem(K,JSON.stringify(Object.assign(read(),{who:S.who,prac:S.prac,week:S.week})))}catch(e){}};
const byWeek=()=>{try{return window.referentFT()&&!window.referentAllOn()}catch(e){return false}},week=()=>Math.max(1,Math.min(WEEKS.length,Math.floor(window.referentFTDay()/7)-FIRST+1));
const open=()=>{if(!byWeek())return ALL;const on=WEEKS.slice(0,week()).flat();return ALL.filter(p=>on.includes(p[0]))};
window.referentWonderOpen=()=>open().map(p=>p[0]); /* for times.js: only what's open can be offered */
let page=null;

const css=document.createElement('style');css.textContent=`
#ftPage.lp.wt .w{align-self:stretch;margin:-14px -28px 0 -30.5px}#ftPage.wt .w p{margin:0}
#ftPage.wt .w button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;text-align:left}
#ftPage.wt .two{position:absolute;left:0;width:360px;top:calc((var(--sh,844px)*.66 - var(--fy,0px)) / var(--k,1) + 66px);display:flex;justify-content:center;gap:12px}#ftPage.wt .two button{padding:10px 6px;font-size:15.7px;color:#8e7f69;transition:color .4s ease}#ftPage.wt .two button i{font-style:normal;padding-bottom:4px;border-bottom:1px solid transparent;transition:border-color .4s ease}#ftPage.wt .two button.on{color:#f4dfba}#ftPage.wt .two button.on i{border-color:#f4dfba}
#ftPage.wt .bg{position:absolute;left:0;width:360px;top:calc((var(--sh,844px)*.66 - var(--fy,0px)) / var(--k,1) + 122px);text-align:center!important;padding:12px 0!important;font-size:16.5px;color:#f4dfba}
#ftPage.wt .w .intro{margin:8px 28px 0 30.5px;padding:11px 14px 11px 0!important;font-size:14.8px;color:#8e7f69;transition:opacity .4s ease}#ftPage.wt .w .intro.no{opacity:0;pointer-events:none}
#ftPage .sl{position:relative;height:60px;width:360px;overflow:hidden;touch-action:none;cursor:grab;outline:none}#ftPage .sl span{position:absolute;left:50%;top:0;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;width:110px;margin-left:-55px;color:#716654;font-size:16px;line-height:1.25;white-space:nowrap;transition:transform .35s ease,color .35s ease}#ftPage .sl.go span{transition:none}#ftPage .sl span small{font-size:13px}#ftPage .sl span.on{color:#f4dfba}
#ftPage .sl span.dn::after{content:'';position:absolute;top:calc(50% + 15px);width:4.5px;height:4.5px;border-radius:50%;background:#f4dfba}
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
const begin=()=>{const p=mid(),w=how(p);window.referentWitnessGo(w,w==='solo'?p[1]:p[2])};
const talk=()=>{const p=mid(),n=TALK[how(p)==='together'&&p[3]||p[0]];return byWeek()&&n&&window.referentCup&&referentCup.has(n)?n:0};
function draw(){if(!page||!page.classList.contains('wt'))return;const w=page.querySelector('.w'),q=s=>w.querySelector(s);let dn=[];try{dn=window.referentWonders()}catch(e){}
  w.innerHTML='<button class="intro no" data-a="intro">kevin’s introduction</button><div class="sl one" aria-label="the practice"></div><div class="two" role="group" aria-label="solo or together"></div><button class="bg" data-a="begin">begin</button>';
  const A=open(),two=()=>{const p=mid(),h=how(p);q('.two').innerHTML=[['solo',p[1]],['together',p[2]]].filter(x=>x[1]).map(([k])=>`<button data-who="${k}" aria-pressed="${h===k}"${h===k?' class="on"':''}><i>${k}</i></button>`).join('');q('.intro').classList.toggle('no',!talk())};
  slide(q('.one'),A.map(p=>S.who==='together'&&p[2]&&p[3]||p[0]),A.indexOf(mid()),112,i=>{S.prac=A[i][0];save();two()},begin);
  [...q('.one').children].forEach((s,i)=>{if(dn.includes(A[i][0])){s.classList.add('dn');s.setAttribute('aria-label',s.textContent+', done alone')}});two()}
function act(b){if(b.dataset.who){if(S.who!==b.dataset.who){S.who=b.dataset.who;save();draw()}return}
  if(b.dataset.a==='begin')begin();else if(b.dataset.a==='intro'&&talk())referentCup.hear(talk())}

window.referentWitness={open(el){page=el;el.classList.add('wt');S=Object.assign({who:'solo',prac:'gaze',week:0},read());
  if(byWeek()&&S.week!==week()){S.week=week();S.prac=WEEKS[S.week-1][0];save()} /* a new week opens on its first */
  draw();if(!el.dataset.wt){el.dataset.wt=1;el.querySelector('.w').addEventListener('click',e=>{if(!el.classList.contains('wt'))return;const b=e.target.closest('button');if(!b)return;e.stopPropagation();act(b)})}}};
})();
