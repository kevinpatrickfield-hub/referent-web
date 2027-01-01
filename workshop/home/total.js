/* total (Kevin, Jan 1, 2027: "a sense of how much meditation I am doing overall", flows and single practices together, "so that I can kind of set goals and have fun exploring").
   For Kevin, so only in the workshop. The sum is top right on origin's list (orient.html); a touch opens this page: each of the last 7 days as a line, and a goal to follow.
   A practice tells it when it's done (add), with its minutes; a flow tells it once, as it ends, what was done in it. Practices inside a flow never tell it themselves, so nothing
   counts twice. It counts from the day it first ran: flows before that were never kept, so the past can't be added up. While the tester's short timers are on nothing counts.
   Breaks in a flow (become and open) are kept apart, in b. BREAKS_COUNT: true puts them in every sum, old days too.

   referent-home-total: {from: day it began, log: [{t: when it began, k: practice or flow's name, m: minutes, f: 1 a flow, b: minutes of breaks, w: 1 the whole flow}],
   up: the first day of the goal that's open, done: {goal's id: [the days it was done]}, again: {p: a finished one being done again, from}}

   The goals are set ahead and stack in order (Kevin, Jan 1: "it should just be goals that are preset", "removing that indecision", "more preset goals please that stack in order"): the first
   not yet done is the one that's open, and it begins by itself the day after the one before is done. One missed starts again by itself, and nothing is said. Practice from the first day kept
   counts, in order. A finished one can be done again beside it, and the same practice counts for both. To change, add or reorder them, change GOALS only; an id, once used, stays its own.
   Goals set or picked before this (5.08 to 5.15) go; the practice they counted stays */
window.referentTotal=(()=>{
const BREAKS_COUNT=false,K='referent-workshop-total',INK='#f4dfba',MID='#8e7f69',DIM='#4c4437',LONG=864e5;
/* flow: one of this many minutes or more, its breaks included, to the end, on any day. weeks: a flow in each of this many weeks, to the end, however long. hours in days */
const GOALS=[{id:'flow60',flow:60,w:'1 flow, an hour long'},{id:'h2d7',hours:2,days:7},{id:'w3',weeks:3,w:'1 flow a week, for 3 weeks'},{id:'h4d7',hours:4,days:7},{id:'h10d21',hours:10,days:21},{id:'h10d10',hours:10,days:10},{id:'h21d21',hours:21,days:21}];
let o=null,el=null,at='';
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},dn=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/LONG)},ds=n=>new Date(n*LONG).toISOString().slice(0,10);
const say=(s,f)=>new Date(dn(s)*LONG).toLocaleDateString('en-US',{timeZone:'UTC',...f}),now=()=>dn(ymd(Date.now()));
const read=()=>{let j=null;try{j=JSON.parse(localStorage.getItem(K))}catch(e){}if(!j||!j.from)j={from:ymd(Date.now()),log:[]};if(!Array.isArray(j.log))j.log=[];['goal','was','sun'].forEach(k=>delete j[k]);j.done=j.done||{};j.up=j.up||j.from;return j},save=j=>{try{localStorage.setItem(K,JSON.stringify(j))}catch(e){}};
const mins=x=>x.m+(BREAKS_COUNT?x.b||0:0),hm=m=>{m=Math.round(m);const h=Math.floor(m/60);return h?h+'h'+(m%60?' '+m%60+'m':''):m+'m'},sum=(L,f=mins)=>L.reduce((a,x)=>a+f(x),0);
const day=x=>dn(ymd(x.t)),many=(n,w)=>n+' '+w+(n===1?'':'s');

function add(k,m,t,more){if(!o)return;more=more||{};m=Math.round(m)||0;if(!more.f&&o.tester()||!(m>0||more.b>0))return; /* a flow says for itself whether it ran fast */
  const j=read();t=Math.round(t||Date.now()-m*6e4);if(j.log.some(x=>x.t===t&&x.k===k))return;j.log.push({t,k,m,...more});settle(j);save(j);if(el)draw()}

const css=document.createElement('style');css.textContent=`
#tot{position:fixed;inset:0;z-index:7;background:#000;color:${MID};opacity:0;transition:opacity .5s ease;font-size:16px;-webkit-user-select:none;user-select:none;touch-action:manipulation}#tot.on{opacity:1}
#tot .in{position:absolute;left:0;right:0;margin:0 auto;max-width:390px;padding:0 40px;top:calc(env(safe-area-inset-top,0px) + clamp(44px,11vh,112px));bottom:calc(env(safe-area-inset-bottom,0px) + 62px);display:flex;flex-direction:column;overflow:hidden}
#tot button{background:none;border:0;padding:0;margin:0;font:inherit;color:${INK};text-align:left}#tot p{margin:0}#tot .big{font-size:46px;line-height:1.15;color:${INK};letter-spacing:-.5px}#tot .i{color:${INK}}#tot .s{font-size:14px;line-height:1.7}
#tot .bar{position:relative;flex:none;height:6px;border-radius:3px;background:#3c362b;margin-top:24px}#tot .bar i{position:absolute;left:0;top:0;height:6px;border-radius:3px;background:${INK}}#tot .bar u{position:absolute;top:-7px;height:20px;width:2px;margin-left:-1px;background:${MID}}
#tot .ds{margin:clamp(18px,4vh,40px) 0 12px;font-size:14px}#tot .d{display:flex;align-items:center;height:clamp(24px,3.7vh,31px)}#tot .d span{width:46px;flex:none}#tot .d div{flex:1;display:flex;gap:3px;margin-right:12px}#tot .d i{height:6px;min-width:3px;border-radius:3px;background:${INK}}#tot .d i.o{background:${MID}}#tot .d b{font-weight:400;flex:none;min-width:54px;text-align:right}
#tot .hd{font-size:20px;color:${INK}}#tot .gs{margin-top:22px}#tot .ft{margin-top:auto;padding-bottom:4px}#tot .g{display:flex;justify-content:space-between;align-items:baseline;width:100%;padding:11px 0;color:#6b604f}#tot .g.on{color:${INK}}#tot .g.dn{color:#c3b190}#tot .g b{font-weight:400;font-size:14px;color:${MID}}
#tot .now{padding:2px 0 12px;font-size:14px}#tot .now .bar{margin:8px 0 14px}#tot .now .wv{display:flex;gap:16px;margin:-4px 0 2px -4px}#tot .now svg{width:40px;height:34px;overflow:visible}
#tot .wd{position:absolute;left:4px;bottom:env(safe-area-inset-bottom,0px);padding:16px 12px!important;font-size:13px!important;color:${MID}!important}#tot .og{position:absolute;right:0;bottom:env(safe-area-inset-bottom,0px);width:62px;height:54px;display:grid;place-items:center}#tot .og svg{width:32px;height:32px;opacity:.6;overflow:visible}
@media(max-height:620px){#tot .in{top:calc(env(safe-area-inset-top,0px) + 26px);bottom:calc(env(safe-area-inset-bottom,0px) + 50px);font-size:15px}#tot .big{font-size:38px}#tot .bar{margin-top:16px}#tot .ds{margin:14px 0 8px}#tot .d{height:22px}#tot .s{font-size:13px;line-height:1.55}#tot .ft{padding-bottom:0}#tot .g{padding:7px 0}#tot .gs{margin-top:12px}#tot .now{padding-bottom:6px}#tot .now .bar{margin:6px 0 11px}}`;document.head.appendChild(css);

function days(j,from){const t=now(),a=Math.max(t-6,from),R=[];for(let n=a;n<=t;n++){const L=j.log.filter(x=>day(x)===n);R.push([n,sum(L.filter(x=>x.f)),sum(L.filter(x=>!x.f))])}
  const top=Math.max(90,...R.map(r=>r[1]+r[2]));
  return '<div class="ds">'+R.map(([n,f,s])=>`<div class="d"><span>${say(ds(n),{weekday:'short'}).toLowerCase()}</span><div>${f?`<i style="width:${f/top*100}%"></i>`:''}${s?`<i class="o" style="width:${s/top*100}%"></i>`:''}</div><b>${f+s?hm(f+s):''}</b></div>`).join('')+'</div><p class="s"><span class="i">in flows</span> &nbsp; on their own</p>'}
const broke=L=>{const b=sum(L,x=>x.b||0);return b&&!BREAKS_COUNT?`<p class="s">and ${hm(b)} of breaks</p>`:''};
const since=j=>'since '+say(j.from,{month:'long',day:'numeric'}),sign=(n,c)=>window.referentSign.svg(n,c),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

const name=g=>g.w||`${g.hours} hours in ${g.days} days`,wave=(n,of)=>`<div class="wv">${Array.from({length:of},(_,k)=>sign('flow',k<n?INK:DIM)).join('')}</div>`,line=(p,d)=>`<div class="bar"><i style="width:${Math.min(100,p*100)}%"></i>${d?`<u style="left:${d*100}%"></u>`:''}</div>`;
/* how a goal begun on day s stands: {on: the day it was done} or {h: what's under its name} */
function stand(j,g,s){const t=now(),L=j.log.filter(x=>day(x)>=s).sort((a,b)=>a.t-b.t),whole=x=>x.f&&x.w,soon=s>t?`begins ${s-t===1?'tomorrow':say(ds(s),{weekday:'long'})}`:'';
  if(g.flow){const x=L.find(x=>whole(x)&&x.m+(x.b||0)>=g.flow);return x?{on:day(x)}:{h:wave(0,1)+`<p>${soon||'any day, breaks included, to the end'}</p>`}}
  const D=g.weeks?7:g.days;let n=0;
  for(let k=0;;k++){const a=s+k*D,W=L.filter(x=>day(x)>=a&&day(x)<a+D),here=t<a+D;
    if(g.weeks){const x=W.find(whole);if(x&&n+1===g.weeks)return {on:day(x)};
      if(here)return {h:wave(n+(x?1:0),g.weeks)+`<p>${soon||(x?`week ${n+1} is done. the next begins ${say(ds(a+7),{weekday:'long'})}.`:`week ${n+1} of ${g.weeks}`)}</p>`};n=x?n+1:0}
    else{let m=0;for(const x of W){m+=mins(x);if(m>=g.hours*60)return {on:day(x)}}
      if(here)return {h:line(m/g.hours/60,soon?0:(t-a+1)/D)+`<p>${soon||`${hm(m)}, day ${t-a+1} of ${D}`}</p>`}}}}
/* whatever has been done since is marked, and the next opens, as many as that takes */
const current=j=>GOALS.find(g=>!(j.done[g.id]||[]).length);
function settle(j){for(let g;(g=current(j));){const r=stand(j,g,dn(j.up));if(r.on==null)break;j.done[g.id]=[ds(r.on)];j.up=ds(r.on+1)}
  const A=j.again,g=A&&GOALS.find(g=>g.id===A.p);if(g){const r=stand(j,g,dn(A.from));if(r.on!=null){j.done[g.id].push(ds(r.on));delete j.again}}else delete j.again;return j}
const short=s=>say(s,{month:'short',day:'numeric'}).toLowerCase();
/* all of them: done, with its day; open, with how it stands; still to come, gray */
function ladder(j){const c=current(j);return '<p class="hd">goals</p><div class="gs">'+GOALS.map(g=>{const d=j.done[g.id]||[],re=j.again&&j.again.p===g.id,S=g===c?stand(j,g,dn(j.up)):re?stand(j,g,dn(j.again.from)):null;
  return `<${d.length?`button data-p="${g.id}" aria-pressed="${!!re}"`:'div'} class="g ${d.length?'dn':g===c?'on':''}"><span>${name(g)}</span><b>${d.length?(d.length>1?d.length+' times, ':'')+short(d[d.length-1]):''}</b></${d.length?'button':'div'}>${S?`<div class="now">${re?S.h.replace('<p>','<p>again: '):S.h}</div>`:''}`}).join('')+'</div>'}
function draw(){const j=settle(read());save(j);const c=current(j);
  el.querySelector('.in').innerHTML=at?ladder(j):`<p class="big">${hm(sum(j.log))}</p><p>${since(j)}</p>${days(j,dn(j.from))}${broke(j.log)}<div class="ft"><button data-a="all" class="g on"><span>${c?name(c):'every goal is done'}</span><b>${c?GOALS.indexOf(c)+1+' of '+GOALS.length:''} ›</b></button>${c?`<div class="now">${stand(j,c,dn(j.up)).h}</div>`:''}</div>`}
/* a touch on a finished one begins it again, today; another lets that go. Nothing it was done before is lost */
function click(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.x){if(at){at='';draw()}else close();return}
  if(b.dataset.a){at='all';draw();return}
  const p=b.dataset.p,j=read();if(j.again&&j.again.p===p)delete j.again;else j.again={p,from:ymd(Date.now())};save(j);draw()}
function open(){if(!o||el)return;at='';el=document.createElement('section');el.id='tot';el.setAttribute('role','dialog');el.setAttribute('aria-label','time');el.innerHTML=`<div class="in"></div><button class="wd" data-x="1">time</button><button class="og" data-x="1" aria-label="back">${sign('origin',INK)}</button>`;el.addEventListener('click',click);document.body.appendChild(el);draw();void el.offsetWidth;el.classList.add('on')}
function close(){const e=el;if(!e)return;el=null;e.classList.remove('on');e.style.pointerEvents='none';setTimeout(()=>e.remove(),550);try{o.closed()}catch(x){}}
/* start: only the workshop does. Until then it counts nothing and shows nothing */
return {start(x){o=x;const j=read();save(j)},add,open,label:()=>o?hm(sum(read().log)):''}})();
