/* the countdown (Kevin, Dec 24: "people would get the app and it would do a countdown until Monday"). Before the field test's first Monday
   this is all there is: field test no.1, arrive's circle drawing itself over the last 7 days, and how long is left.
   The circle is arrive's own, measured in arrive's page, which waits unseen underneath. On the Monday it closes and becomes arrive, and nothing moves.
   home says when: check(left, seen), left in ms until the Monday begins on this phone's own clock (0 or less: it has begun); begin() opens arrive.
   window.referentCountdown: check() on every render, on() while it shows, preview() from test settings: a touch goes a step on, nothing is saved */
(function(){
const NS='http://www.w3.org/2000/svg',GREY='#49443d',INK='#f6ecda',MIN=6e4,HOUR=60*MIN,DAY=24*HOUR,WEEK=7*DAY;
const css=document.createElement('style');css.textContent=`#cd{position:absolute;inset:0;z-index:7;background:#000;opacity:0;pointer-events:none;transition:opacity .9s ease}#cd.on{opacity:1;pointer-events:auto}
#cd svg.c{position:absolute;overflow:visible;transform:rotate(-90deg)}#cd .p{transition:stroke-dashoffset 2.4s cubic-bezier(.4,0,.3,1),stroke 1.2s ease}
#cd .t{position:absolute;left:0;right:0;top:calc(var(--st,0px) + var(--dn,0px) + 28px + 44px*var(--k,1));text-align:center;font-size:calc(29.5px*var(--k,1));line-height:1.2;color:${INK};transition:opacity .9s ease;white-space:nowrap}
#cd .t svg{width:calc(44px*var(--k,1));height:calc(44px*var(--k,1));margin:0 calc(6px*var(--k,1)) 0 0;vertical-align:calc(-6px*var(--k,1));overflow:visible}
#cd .t .no{font-size:.75em;color:#888075}
#cd .w{position:absolute;left:0;right:0;bottom:calc(var(--sb,0px) + 19px*var(--k,1));text-align:center;font-size:calc(14px*var(--k,1));line-height:1.2;color:#888075;transition:opacity .9s ease}#cd.shut .t,#cd.shut .w{opacity:0}`;document.head.append(css);
let E=null,O=null,shown=null,closing=false,pre=0;
const el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
/* how long is left, in as few words as there are: a date, then days, and under 2 days the hours, then the last hour's minutes (Kevin, Dec 24: "under 2 days, you get 47 hours") */
const n=(x,w)=>x+' '+w+(x===1?'':'s');
function words(l){if(l>=2*DAY&&l<WEEK)return n(Math.floor(l/DAY),'day');if(l<HOUR)return n(Math.max(1,Math.floor(l/MIN)),'minute');if(l<2*DAY)return n(Math.floor(l/HOUR),'hour');
  return new Date(Date.now()+l+12*HOUR).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toLowerCase()}
async function build(){E=document.createElement('section');E.id='cd';E.innerHTML='<div class="t"></div><svg class="c" aria-hidden="true"></svg><div class="w" aria-live="polite"></div>';
  E.querySelector('.t').innerHTML=O.field+'field <span class="no">test no.1</span>';O.stage.append(E);E.onclick=()=>{if(pre)step()};draw();await place()}
/* arrive's circle, where its own page draws it */
async function place(){const f=O.arrive();await f.ready;if(!E)return;let r=null;
  for(let i=0;i<60;i++){try{const c=f.contentDocument.getElementById('winLine'),m=c.getScreenCTM(),b=f.getBoundingClientRect(),s=O.stage.getBoundingClientRect(),q=+c.getAttribute('r'),w=+c.getAttribute('stroke-width');if(m&&m.a>0&&b.width){r={x:m.e+b.left-s.left,y:m.f+b.top-s.top,r:q*m.a,w:w*m.a};break}}catch(e){}await new Promise(z=>setTimeout(z,50))}
  if(!r||!E)return;const g=E.querySelector('.c'),R=r.r+r.w,a={cx:R,cy:R,r:r.r,fill:'none','stroke-width':r.w},old=g.querySelector('.p'),C=2*Math.PI*r.r;
  Object.assign(g.style,{left:(r.x-R)+'px',top:(r.y-R)+'px',width:2*R+'px',height:2*R+'px'});g.dataset.c=C;
  g.replaceChildren(el('circle',{...a,stroke:'#2b2924'}),el('circle',{...a,class:'p',stroke:INK,'stroke-linecap':'round','stroke-dasharray':C,'stroke-dashoffset':C}));if(old){const n=g.querySelector('.p');n.style.transition='none';draw();n.getBoundingClientRect();n.style.transition=''}else draw()}
function draw(){if(!E||shown==null)return;const p=E.querySelector('.p');if(p){const s=Math.max(0,Math.min(1,1-shown/WEEK)),C=+p.parentNode.dataset.c;p.style.opacity=s>0?1:0;p.style.strokeDashoffset=(C*(1-s)).toFixed(2)}if(shown>0)E.querySelector('.w').textContent=words(shown)}
async function show(d){if(!O)return;shown=d;if(!E){const at=build();if(!pre)E.style.transition='none';E.getBoundingClientRect();E.classList.add('on');E.getBoundingClientRect();E.style.transition='';await at}draw()} /* at launch it's simply there: home never shows through it */
/* the circle closes, turns the grey arrive rests in, and arrive is there */
async function close(){if(closing)return;closing=true;shown=0;await new Promise(z=>setTimeout(z,900));draw();E.classList.add('shut');await new Promise(z=>setTimeout(z,2500));
  const p=E&&E.querySelector('.p');if(p)p.style.stroke=GREY;await new Promise(z=>setTimeout(z,1000));if(pre)pre=0;O.begin();
  setTimeout(()=>{if(E)E.classList.remove('on');setTimeout(()=>{if(E)E.remove();E=null;shown=null;closing=false},950)},1500)}
const STEPS=[9*DAY,6.5*DAY,3.5*DAY,48*HOUR-1,5.5*HOUR,30.5*MIN];
function step(){if(closing)return;const i=STEPS.indexOf(shown);if(i<STEPS.length-1)show(STEPS[i+1]);else close()}
window.referentCountdown={
  set(o){O=o},on:()=>!!E,place:()=>{if(E)place()},
  /* seen: this phone has waited, so on the Monday the circle closes in front of it, once */
  check(l,seen){if(!O||pre||closing)return;if(l>0)show(l);else if(seen){const go=E?Promise.resolve():show(MIN);Promise.resolve(go).then(()=>setTimeout(close,600))}else if(E){E.remove();E=null;shown=null}},
  preview(){pre=1;show(STEPS[0])}};
setInterval(()=>{if(E&&!pre&&!closing&&!document.hidden&&O.check)O.check()},5000); /* it goes on counting while it's looked at, and closes by itself when the time comes */
})();
