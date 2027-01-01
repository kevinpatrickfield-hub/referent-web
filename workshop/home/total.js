/* total (Kevin, Jan 1, 2027: "a sense of how much meditation I am doing overall", flows and single practices together, "so that I can kind of set goals and have fun exploring").
   For Kevin, so only in the workshop. The sum is top right on origin's list (orient.html); a touch opens this page: each of the last 7 days as a line, and a goal to follow.
   A practice tells it when it's done (add), with its minutes; a flow tells it once, as it ends, what was done in it. Practices inside a flow never tell it themselves, so nothing
   counts twice. It counts from the day it first ran: flows before that were never kept, so the past can't be added up. While the tester's short timers are on nothing counts.
   Breaks in a flow (become and open) are kept apart, in b. BREAKS_COUNT: true puts them in every sum, old days too.

   referent-home-total: {from: day it began, log: [{t: when it began, k: practice or flow's name, m: minutes, f: 1 a flow, b: minutes of breaks, w: 1 the whole flow}],
   goal: {p: which of GOALS, from: its first day}, was: {p: from} for those followed before}

   The goals are set ahead and you only touch the one to follow, one at a time (Kevin, Jan 1: "it should just be goals that are preset", "removing that indecision"). Each begins again by
   itself, so done after done makes a streak. One missed simply starts again, and nothing is said. All of it is worked out from log, so changing goal loses nothing.
   Goals set by hand in 5.08 go, unless they were 2 hours in 7 days; the practice they counted stays */
window.referentTotal=(()=>{
const BREAKS_COUNT=false,K='referent-workshop-total',INK='#f4dfba',MID='#8e7f69',DIM='#4c4437',LONG=864e5;
const GOALS=[['hours','2 hours in 7 days'],['weeks','1 flow a week, for 3 weeks'],['flow','1 flow, an hour long']],HOURS=2,DAYS=7,WEEKS=3,HOUR=60;
let o=null,el=null;
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},dn=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/LONG)},ds=n=>new Date(n*LONG).toISOString().slice(0,10);
const say=(s,f)=>new Date(dn(s)*LONG).toLocaleDateString('en-US',{timeZone:'UTC',...f}),now=()=>dn(ymd(Date.now()));
const read=()=>{let j=null;try{j=JSON.parse(localStorage.getItem(K))}catch(e){}if(!j||!j.from)j={from:ymd(Date.now()),log:[]};if(!Array.isArray(j.log))j.log=[];if(j.goal&&!j.goal.p){const g=j.goal;if(g.k==='hours'&&g.n===HOURS&&g.d===DAYS)j.goal={p:'hours',from:g.from};else delete j.goal}delete j.sun;return j},save=j=>{try{localStorage.setItem(K,JSON.stringify(j))}catch(e){}};
const mins=x=>x.m+(BREAKS_COUNT?x.b||0:0),hm=m=>{m=Math.round(m);const h=Math.floor(m/60);return h?h+'h'+(m%60?' '+m%60+'m':''):m+'m'},sum=(L,f=mins)=>L.reduce((a,x)=>a+f(x),0);
const day=x=>dn(ymd(x.t)),many=(n,w)=>n+' '+w+(n===1?'':'s');

function add(k,m,t,more){if(!o)return;more=more||{};m=Math.round(m)||0;if(!more.f&&o.tester()||!(m>0||more.b>0))return; /* a flow says for itself whether it ran fast */
  const j=read();t=Math.round(t||Date.now()-m*6e4);if(j.log.some(x=>x.t===t&&x.k===k))return;j.log.push({t,k,m,...more});save(j);if(el)draw()}

const css=document.createElement('style');css.textContent=`
#tot{position:fixed;inset:0;z-index:7;background:#000;color:${MID};opacity:0;transition:opacity .5s ease;font-size:16px;-webkit-user-select:none;user-select:none;touch-action:manipulation}#tot.on{opacity:1}
#tot .in{position:absolute;left:0;right:0;margin:0 auto;max-width:390px;padding:0 40px;top:calc(env(safe-area-inset-top,0px) + clamp(44px,11vh,112px));bottom:calc(env(safe-area-inset-bottom,0px) + 62px);display:flex;flex-direction:column;overflow:hidden}
#tot button{background:none;border:0;padding:0;margin:0;font:inherit;color:${INK};text-align:left}#tot p{margin:0}#tot .big{font-size:46px;line-height:1.15;color:${INK};letter-spacing:-.5px}#tot .i{color:${INK}}#tot .s{font-size:14px;line-height:1.7}
#tot .bar{position:relative;flex:none;height:6px;border-radius:3px;background:#3c362b;margin-top:24px}#tot .bar i{position:absolute;left:0;top:0;height:6px;border-radius:3px;background:${INK}}#tot .bar u{position:absolute;top:-7px;height:20px;width:2px;margin-left:-1px;background:${MID}}
#tot .ds{margin:clamp(18px,4vh,40px) 0 12px;font-size:14px}#tot .d{display:flex;align-items:center;height:clamp(24px,3.7vh,31px)}#tot .d span{width:46px;flex:none}#tot .d div{flex:1;display:flex;gap:3px;margin-right:12px}#tot .d i{height:6px;min-width:3px;border-radius:3px;background:${INK}}#tot .d i.o{background:${MID}}#tot .d b{font-weight:400;flex:none;min-width:54px;text-align:right}
#tot .ft{margin-top:auto;padding-bottom:4px}#tot .ft button{display:flex;justify-content:space-between;width:100%;padding:10px 0;color:${MID}}#tot .ft button.on{color:${INK}}#tot .ft button b{font-weight:400;font-size:14px;color:${MID}}
#tot .now{padding:2px 0 12px;font-size:14px}#tot .now .bar{margin:8px 0 14px}#tot .now .wv{display:flex;gap:16px;margin:-4px 0 2px -4px}#tot .now svg{width:40px;height:34px;overflow:visible}
#tot .wd{position:absolute;left:4px;bottom:env(safe-area-inset-bottom,0px);padding:16px 12px!important;font-size:13px!important;color:${MID}!important}#tot .og{position:absolute;right:0;bottom:env(safe-area-inset-bottom,0px);width:62px;height:54px;display:grid;place-items:center}#tot .og svg{width:32px;height:32px;opacity:.6;overflow:visible}
@media(max-height:620px){#tot .in{top:calc(env(safe-area-inset-top,0px) + 26px);bottom:calc(env(safe-area-inset-bottom,0px) + 50px);font-size:15px}#tot .big{font-size:38px}#tot .bar{margin-top:16px}#tot .ds{margin:14px 0 8px}#tot .d{height:22px}#tot .s{font-size:13px;line-height:1.55}#tot .ft{padding-bottom:0}#tot .ft button{padding:7px 0}#tot .now{padding-bottom:6px}#tot .now .bar{margin:6px 0 11px}}`;document.head.appendChild(css);

function days(j,from){const t=now(),a=Math.max(t-6,from),R=[];for(let n=a;n<=t;n++){const L=j.log.filter(x=>day(x)===n);R.push([n,sum(L.filter(x=>x.f)),sum(L.filter(x=>!x.f))])}
  const top=Math.max(90,...R.map(r=>r[1]+r[2]));
  return '<div class="ds">'+R.map(([n,f,s])=>`<div class="d"><span>${say(ds(n),{weekday:'short'}).toLowerCase()}</span><div>${f?`<i style="width:${f/top*100}%"></i>`:''}${s?`<i class="o" style="width:${s/top*100}%"></i>`:''}</div><b>${f+s?hm(f+s):''}</b></div>`).join('')+'</div><p class="s"><span class="i">in flows</span> &nbsp; on their own</p>'}
const broke=L=>{const b=sum(L,x=>x.b||0);return b&&!BREAKS_COUNT?`<p class="s">and ${hm(b)} of breaks</p>`:''};
const since=j=>'since '+say(j.from,{month:'long',day:'numeric'}),sign=(n,c)=>window.referentSign.svg(n,c),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* how each goal stands today: {run: how many in a row, or for an hour-long flow how many so far; any: is anything done in it; h: what's under its name} */
const STAND={
  /* 7 days and the next 7, from the day it was picked */
  hours(j,s){const t=now(),i=Math.floor((t-s)/DAYS),m=k=>sum(j.log.filter(x=>day(x)>=s+k*DAYS&&day(x)<s+(k+1)*DAYS)),all=HOURS*60,c=m(i),ok=c>=all,d=t-s-i*DAYS+1;let run=ok?1:0;for(let k=i-1;k>=0&&m(k)>=all;k--)run++;
    return {run,any:run>0||c>0,h:`<div class="bar"><i style="width:${Math.min(100,c/all*100)}%"></i>${ok?'':`<u style="left:${d/DAYS*100}%"></u>`}</div><p>${ok?`done, ${hm(c)}. the next 7 days begin ${say(ds(s+(i+1)*DAYS),{weekday:'long'})}.`:`${hm(c)}, day ${d} of ${DAYS}`}</p>`}},
  /* a flow in each week, done to the end, however long it is */
  weeks(j,s){const i=Math.floor((now()-s)/7),f=k=>j.log.some(x=>x.f&&x.w&&day(x)>=s+k*7&&day(x)<s+(k+1)*7);let n=0,run=0;for(let k=0;k<i;k++){if(!f(k))n=run=0;else if(++n===WEEKS){n=0;run++}}
    const ok=f(i);if(ok&&n+1===WEEKS)run++;const lit=n+(ok?1:0);
    return {run,any:run>0||lit>0,h:`<div class="wv">${Array.from({length:WEEKS},(_,k)=>sign('flow',k<lit?INK:DIM)).join('')}</div><p>${ok?lit===WEEKS?'done, 3 weeks.':`week ${lit} is done.`:`week ${n+1} of ${WEEKS}`}${ok?` the next begins ${say(ds(s+(i+1)*7),{weekday:'long'})}.`:''}</p>`}},
  /* an hour with its breaks, done to the end, on any day */
  flow(j,s){const L=j.log.filter(x=>x.f&&x.w&&day(x)>=s&&x.m+(x.b||0)>=HOUR),x=L[L.length-1];
    return {run:L.length,any:L.length>0,h:`<div class="wv">${sign('flow',x?INK:DIM)}</div><p>${x?`done, ${esc(x.k)}, ${say(ymd(x.t),{month:'long',day:'numeric'})}`:'any day, breaks included, to the end'}</p>`}}};
function draw(){const j=read(),g=j.goal;
  el.querySelector('.in').innerHTML=`<p class="big">${hm(sum(j.log))}</p><p>${since(j)}</p>${days(j,dn(j.from))}${broke(j.log)}<div class="ft">${GOALS.map(([p,w])=>{const on=g&&g.p===p,S=on&&STAND[p](j,dn(g.from));
    return `<button data-p="${p}" class="${on?'on':''}" aria-pressed="${!!on}"><span>${w}</span><b>${on&&S.run>1?S.run+(p==='flow'?' so far':' in a row'):''}</b></button>${on?`<div class="now">${S.h}</div>`:''}`}).join('')}</div>`}
/* a touch follows a goal, and a touch on that one lets it rest. One come back to goes on where it was, if anything was done in it; otherwise today is its first day */
function click(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.x){close();return}
  const p=b.dataset.p,j=read(),g=j.goal;if(!p)return;j.was=j.was||{};if(g)j.was[g.p]=g.from;
  if(g&&g.p===p)delete j.goal;else{const f=j.was[p];j.goal={p,from:f&&STAND[p](j,dn(f)).any?f:ymd(Date.now())}}
  save(j);draw()}
function open(){if(!o||el)return;el=document.createElement('section');el.id='tot';el.setAttribute('role','dialog');el.setAttribute('aria-label','time');el.innerHTML=`<div class="in"></div><button class="wd" data-x="1">time</button><button class="og" data-x="1" aria-label="back">${sign('origin',INK)}</button>`;el.addEventListener('click',click);document.body.appendChild(el);draw();void el.offsetWidth;el.classList.add('on')}
function close(){const e=el;if(!e)return;el=null;e.classList.remove('on');e.style.pointerEvents='none';setTimeout(()=>e.remove(),550);try{o.closed()}catch(x){}}
/* start: only the workshop does. Until then it counts nothing and shows nothing */
return {start(x){o=x;const j=read();save(j)},add,open,label:()=>o?hm(sum(read().log)):''}})();
