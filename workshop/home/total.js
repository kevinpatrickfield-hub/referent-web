/* total (Kevin, Jan 1, 2027: "a sense of how much meditation I am doing overall", flows and single practices together, "so that I can kind of set goals and have fun exploring").
   For Kevin, so only in the workshop. The sum is top right on origin's list (orient.html); a touch opens this page: each of the last 7 days as a line, and a goal to follow.
   A practice tells it when it's done (add), with its minutes; a flow tells it once, as it ends, what was done in it. Practices inside a flow never tell it themselves, so nothing
   counts twice. It counts from the day it first ran: flows before that were never kept, so the past can't be added up. While the tester's short timers are on nothing counts.
   Breaks in a flow (become and open) are kept apart, in b. BREAKS_COUNT: true puts them in every sum, old days too.

   referent-home-total: {from: day it began, log: [{t: when it began, k: practice or flow's name, m: minutes, f: 1 a flow, b: minutes of breaks, w: 1 the whole flow}],
   goal: {k: 'hours', n: hours, d: days, from}, sun: {n: how many Sundays, h: hours or more, from}}. Two goals, apart (Kevin, Jan 1: "a separate metric"): one, both or neither.
   In 5.08 there was one, either kind, in goal; read() moves a Sundays one to sun */
window.referentTotal=(()=>{
const BREAKS_COUNT=false,K='referent-workshop-total',INK='#f4dfba',MID='#8e7f69',DIM='#4c4437',LONG=864e5;
const FIRST={hours:{n:2,d:7},sun:{n:4,h:1}}; /* where each goal starts (Kevin, Jan 1: "much less than 10 hours and 10 days") */
let o=null,el=null,pick=null,at=''; /* at: 'sun', the Sundays' own page; pick: a goal being set, {k, its numbers} */
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},dn=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/LONG)},ds=n=>new Date(n*LONG).toISOString().slice(0,10);
const say=(s,f)=>new Date(dn(s)*LONG).toLocaleDateString('en-US',{timeZone:'UTC',...f}),now=()=>dn(ymd(Date.now()));
const read=()=>{let j=null;try{j=JSON.parse(localStorage.getItem(K))}catch(e){}if(!j||!j.from)j={from:ymd(Date.now()),log:[]};if(!Array.isArray(j.log))j.log=[];if(j.goal&&j.goal.k==='sundays'){const {n,h,from}=j.goal;j.sun={n,h,from};delete j.goal}return j},save=j=>{try{localStorage.setItem(K,JSON.stringify(j))}catch(e){}};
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
#tot .ft{margin-top:auto;padding-bottom:10px}#tot .ft button{display:block;padding:10px 24px 10px 0}#tot .ft button.q{color:${MID};font-size:14px}
#tot .sn{margin-top:clamp(20px,5vh,46px)}#tot .sn>div{display:flex;align-items:center;height:clamp(36px,7vh,58px)}#tot .sn svg{width:44px;height:44px;margin:0 20px 0 -4px;overflow:visible}#tot .sn b{font-weight:400;width:86px}
#tot .hd{font-size:20px;color:${INK}}#tot .ft button.rw{display:flex;justify-content:space-between;width:100%;padding:12px 0;margin-top:4px;color:${INK}}#tot .rw b{font-weight:400;color:${MID}}#tot .st{display:flex;align-items:center;justify-content:space-between;margin-top:34px;font-size:21px;color:${INK}}#tot .st button{width:48px;height:48px;font-size:28px;color:${MID};text-align:center}
#tot .wd{position:absolute;left:4px;bottom:env(safe-area-inset-bottom,0px);padding:16px 12px!important;font-size:13px!important;color:${MID}!important}#tot .og{position:absolute;right:0;bottom:env(safe-area-inset-bottom,0px);width:62px;height:54px;display:grid;place-items:center}#tot .og svg{width:32px;height:32px;opacity:.6;overflow:visible}
@media(max-height:620px){#tot .in{top:calc(env(safe-area-inset-top,0px) + 26px);bottom:calc(env(safe-area-inset-bottom,0px) + 50px);font-size:15px}#tot .big{font-size:38px}#tot .bar{margin-top:16px}#tot .ds{margin:14px 0 8px}#tot .d{height:22px}#tot .s{font-size:13px;line-height:1.55}#tot .ft{padding-bottom:0}#tot .ft button{padding:7px 24px 7px 0}}`;document.head.appendChild(css);

function days(j,from){const t=now(),a=Math.max(t-6,from),R=[];for(let n=a;n<=t;n++){const L=j.log.filter(x=>day(x)===n);R.push([n,sum(L.filter(x=>x.f)),sum(L.filter(x=>!x.f))])}
  const top=Math.max(90,...R.map(r=>r[1]+r[2]));
  return '<div class="ds">'+R.map(([n,f,s])=>`<div class="d"><span>${say(ds(n),{weekday:'short'}).toLowerCase()}</span><div>${f?`<i style="width:${f/top*100}%"></i>`:''}${s?`<i class="o" style="width:${s/top*100}%"></i>`:''}</div><b>${f+s?hm(f+s):''}</b></div>`).join('')+'</div><p class="s"><span class="i">in flows</span> &nbsp; on their own</p>'}
const broke=L=>{const b=sum(L,x=>x.b||0);return b&&!BREAKS_COUNT?`<p class="s">and ${hm(b)} of breaks</p>`:''};
const since=j=>'since '+say(j.from,{month:'long',day:'numeric'}),foot=(a,b)=>`<div class="ft">${a}${b||''}</div>`,LET='<button class="q" data-a="let">let this goal go</button>';
/* the way to the Sundays, under everything on the first page */
const toSun=j=>`<button class="rw" data-a="sun"><span>a long flow each Sunday</span><b>${j.sun?`${suns(j,j.sun).filter(r=>r[1]).length} of ${j.sun.n}`:''} ›</b></button>`;

function hours(j,g){const s=dn(g.from),e=s+g.d-1,t=now(),L=j.log.filter(x=>day(x)>=s&&day(x)<=e),m=sum(L),all=g.n*60,to=all-m,left=e-t+1,at=Math.min(g.d,t-s+1),each=Math.ceil(to/Math.max(1,left)/5)*5;
  return `<p class="big">${hm(m)}</p><p>of ${many(g.n,'hour')}, ${left>0?`day ${at} of ${g.d}`:`in ${many(g.d,'day')}`}</p><div class="bar"><i style="width:${Math.min(100,m/all*100)}%"></i>${left>0&&to>0?`<u style="left:${at/g.d*100}%"></u>`:''}</div>${days(j,s)}${broke(L)}`
    +foot(to<=0?`<p class="i">${many(g.n,'hour')}, done.</p>`:left>0?`<p class="i">${hm(to)} to go</p><p>about ${hm(each)} a day, today included</p>`:`<p>the ${g.d} days are over.</p>`,`<p class="s">${hm(sum(j.log))} in all, ${since(j)}</p>`+LET+toSun(j))}
/* a flow counts here when all of it was done, and it was long enough with its breaks */
const suns=(j,g)=>{let n=dn(g.from);while(new Date(n*LONG).getUTCDay())n++;return Array.from({length:g.n},(_,i)=>{const d=n+i*7;return [d,j.log.find(x=>x.f&&x.w&&day(x)===d&&x.m+(x.b||0)>=g.h*60)]})};
const hour=h=>h===1?'an hour':h+' hours',LONGIS=h=>`Long is ${hour(h)} or more, breaks included, done to the end.`;
function sundays(j,g){const R=suns(j,g);
  return `<p class="big">${R.filter(r=>r[1]).length} of ${g.n}</p><p>one long flow each Sunday</p><div class="sn">${R.map(([d,x])=>`<div>${sign('flow',x?INK:DIM)}<b class="${x?'i':''}">${say(ds(d),{month:'short',day:'numeric'}).toLowerCase()}</b><span></span></div>`).join('')}</div>`
    +foot(`<p class="s">${LONGIS(g.h)}</p>`,LET)}
const sign=(n,c)=>window.referentSign.svg(n,c);
/* setting one: its two numbers */
const RANGE={hours:[['n','hour',1,100],['d','day',1,60]],sun:[['n','Sunday',1,6],['h','hour',1,4]]};
const setting=()=>(pick.k==='sun'?'<p class="hd">one long flow each Sunday</p>':'<p class="hd">hours of practice</p>')
  +RANGE[pick.k].map(([f,w])=>`<div class="st"><button data-f="${f}" data-by="-1" aria-label="fewer">−</button><span>${f==='h'?many(pick[f],w)+' or more':(f==='d'?'in ':pick.k==='sun'?'for ':'')+many(pick[f],w)}</span><button data-f="${f}" data-by="1" aria-label="more">+</button></div>`).join('')
  +`<p class="s" style="margin-top:30px">${pick.k==='hours'?'Flows and single practices together. Today is the first day.':LONGIS(pick.h)}</p>`+foot('<button data-a="begin">begin</button>','<button class="q" data-a="no">not now</button>');
function draw(){const j=read(),g=j.goal,box=el.querySelector('.in');
  box.innerHTML=pick?setting():at==='sun'?sundays(j,j.sun):g?hours(j,g):`<p class="big">${hm(sum(j.log))}</p><p>${since(j)}</p>${days(j,dn(j.from))}${broke(j.log)}${foot('<button data-a="set">set a goal</button>',toSun(j))}`;
  /* the flow's own name, as text: people can name their own */
  if(!pick&&at==='sun'){const R=suns(j,j.sun);box.querySelectorAll('.sn span').forEach((e,i)=>{if(R[i][1])e.textContent=R[i][1].k})}}
function click(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,j=read();
  if(b.dataset.x||a==='no'){if(pick||at){pick=null;at='';draw()}else close();return}
  if(b.dataset.f){const r=RANGE[pick.k].find(x=>x[0]===b.dataset.f);pick[r[0]]=Math.max(r[2],Math.min(r[3],pick[r[0]]+ +b.dataset.by))}
  else if(a==='set')pick={k:'hours',...FIRST.hours};
  else if(a==='sun'){if(j.sun)at='sun';else pick={k:'sun',...FIRST.sun}}
  else if(a==='begin'){const {k,...v}=pick;v.from=ymd(Date.now());if(k==='sun'){j.sun=v;at='sun'}else j.goal={k,...v};save(j);pick=null}
  else if(a==='let'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='touch again to let it go';b.style.color=INK;return}if(at==='sun'){delete j.sun;at=''}else delete j.goal;save(j)}
  draw()}
function open(){if(!o||el)return;pick=null;at='';el=document.createElement('section');el.id='tot';el.setAttribute('role','dialog');el.setAttribute('aria-label','time');el.innerHTML=`<div class="in"></div><button class="wd" data-x="1">time</button><button class="og" data-x="1" aria-label="back">${sign('origin',INK)}</button>`;el.addEventListener('click',click);document.body.appendChild(el);draw();void el.offsetWidth;el.classList.add('on')}
function close(){const e=el;if(!e)return;el=null;pick=null;e.classList.remove('on');e.style.pointerEvents='none';setTimeout(()=>e.remove(),550);try{o.closed()}catch(x){}}
/* start: only the workshop does. Until then it counts nothing and shows nothing */
return {start(x){o=x;const j=read();save(j)},add,open,label:()=>o?hm(sum(read().log)):''}})();
