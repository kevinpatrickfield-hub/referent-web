/* research, if they choose it (Kevin, Dec 18–20; the design in research/research-opt-in-v1.pdf).
   One page before the first practice asks whether to take part: questions (a few words about the experience),
   scales (7 short ratings), either, both or neither, and "not now" weighs the same as yes. If scales are ticked
   the baseline follows at once, before any practice. Check-ins come on day 11 and day 21, counted from the day
   they joined, offered on the home the first time it shows on or after that day, for 3 days, then let go.
   No notifications, and never a lock: LATER shows the home as usual, and it's offered again at the next open.
   Everything stays on the phone; SEND (the share sheet, or a copy) is the only way anything leaves.
   Drawn in the Light Phone's 360 x 413, like every page here, so it can be ported as it is.
   index.html calls referentResearch.before() as a practice opens, .offer() when the home shows,
   and .page() from the developer settings. */
(function(){
const K='referent-home-research',DAY=864e5,WINDOW=3,CHECKS=[1,11,21];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}};
let R=read(K)||{};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(R))}catch(e){}};
const on=()=>!!(R.q||R.s);
const mid=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const dayNow=()=>R.joined?Math.round((mid(Date.now())-mid(R.joined))/DAY)+1:0;
const fmt=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});

/* the 7 ratings: the WHO-5 as published (free to use; its 6 points and wording kept, so it stays comparable),
   then 2 on attention, in the last day (to workshop) */
const WHO=['at no time','some of the time','less than half of the time','more than half of the time','most of the time','all of the time'];
const OFT=['never','rarely','sometimes','often','very often','almost always'];
const SCALES=[
  {h:'over the last 2 weeks',t:'I have felt cheerful and in good spirits.',o:WHO},
  {h:'over the last 2 weeks',t:'I have felt calm and relaxed.',o:WHO},
  {h:'over the last 2 weeks',t:'I have felt active and vigorous.',o:WHO},
  {h:'over the last 2 weeks',t:'I woke up feeling fresh and rested.',o:WHO},
  {h:'over the last 2 weeks',t:'My daily life has been filled with things that interest me.',o:WHO},
  {h:'in the last day',t:'How often was your mind somewhere other than what you were doing?',o:OFT},
  {h:'in the last day',t:'How often did you notice something small you’d usually pass by?',o:OFT},
];
const HARD='If sitting makes you feel further from the world, open your eyes, put your feet on the floor, and tell someone.';
const QS={
  11:[{k:'changed',t:'what, if anything, has changed?'},{k:'hard',t:'has anything felt hard?',n:HARD}],
  21:[{k:'changed',t:'what, if anything, has changed?'},{k:'hard',t:'has anything felt hard?',n:HARD},{k:'tell',t:'what would you tell someone about to begin?'}],
};

/* ---- the page: one box, the Light Phone's size, placed like the home ---- */
const st=document.createElement('style');
st.textContent=`
#rs{position:absolute;left:0;top:0;width:360px;height:413px;transform:translate(var(--fx,0px),var(--fy,0px)) scale(var(--k,1));transform-origin:0 0;background:#000;z-index:7;opacity:0;transition:opacity .6s ease;color:var(--ink);font-size:16px;line-height:1.45}
#rs.on{opacity:1}
#rs .rb{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;height:48px}
#rs .rb h2{margin:0;text-align:center;font-weight:500;font-size:16px}
#rs .rb button{height:44px;display:grid;place-items:center}#rs .rb svg{width:11px;height:18px}
#rs .rx{position:absolute;left:26px;right:26px;top:52px;bottom:66px}
#rs p{margin:0 0 12px}#rs .g{color:var(--info)}#rs .sm{font-size:13px;line-height:1.45}
#rs .opt{display:flex;gap:12px;width:100%;text-align:left;margin:0 0 14px;align-items:flex-start}
#rs .opt i{flex:none;width:16px;height:16px;border-radius:50%;border:1.5px solid var(--ink);margin-top:3px;transition:background .3s ease}
#rs .opt.on i{background:var(--ink)}#rs .opt b{font-weight:500;display:block}
#rs .nb{position:absolute;left:18px;right:18px;bottom:10px;display:flex;justify-content:space-between}
#rs .nb button{min-height:44px;padding:0 8px;font-weight:600;letter-spacing:.04em;font-size:15px;transition:opacity .3s ease}
#rs .nb button.off{opacity:.25;pointer-events:none}
#rs .it{font-size:18px;line-height:1.4;margin:22px 0 0}
#rs .sc{position:relative;display:flex;justify-content:space-between;margin:34px 0 10px}
#rs .sc:before{content:"";position:absolute;left:4px;right:4px;top:50%;height:1px;background:var(--dim)}
#rs .sc button{position:relative;width:30px;height:30px;display:grid;place-items:center}
#rs .sc button i{width:16px;height:16px;border-radius:50%;border:1.5px solid var(--grey);background:#000;transition:background .25s ease,border-color .25s ease}
#rs .sc button.on i{background:var(--ink);border-color:var(--ink)}
#rs .lb{display:flex;justify-content:space-between;font-size:12px;color:var(--info)}
#rs .ch{text-align:center;font-size:14px;color:var(--ink);min-height:20px;margin-top:14px}
#rs textarea{width:100%;height:150px;margin-top:6px;resize:none;background:transparent;border:0;outline:none;color:var(--ink);font:16px/1.45 -apple-system,"Helvetica Neue",Arial,sans-serif;-webkit-user-select:text;user-select:text;caret-color:var(--ink)}
#rs .note{position:absolute;left:0;right:0;bottom:0}
#rs .dots{position:absolute;left:0;right:0;bottom:56px;display:flex;gap:7px;justify-content:center}
#rs .dots i{width:6px;height:6px;border-radius:50%;background:var(--dim)}#rs .dots i.on{background:var(--ink)}
#rs .ctr{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center}
#rs .ctr .d{width:14px;height:14px;border-radius:50%;background:var(--ink);margin-bottom:16px}
#rs .lk{color:var(--dim);font-size:13px;padding:10px;margin-top:22px}
#rs .row{display:flex;justify-content:space-between;padding:7px 0;font-size:15px}#rs .row span:last-child{color:var(--info)}
#rs .ln{display:block;padding:8px 0;font-size:15px;text-align:left}`;
document.head.appendChild(st);
const box=document.createElement('section');box.id='rs';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','research');
($('stage')||document.body).appendChild(box);
const BACK='<svg viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
let onDone=null,later=false;
function show(html,acts){box.innerHTML=html;box.hidden=false;void box.offsetWidth;box.classList.add('on');
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>acts[b.dataset.a](b))}
function close(){box.classList.remove('on');setTimeout(()=>{if(!box.classList.contains('on')){box.hidden=true;box.innerHTML=''}},600);
  const f=onDone;onDone=null;if(f)setTimeout(f,350)}
const bar=(title,back)=>`<div class="rb">${back?`<button data-a="back" aria-label="back">${BACK}</button>`:'<span></span>'}<h2>${esc(title)}</h2><span></span></div>`;
const btns=(l,r,roff)=>`<div class="nb"><button data-a="l">${l}</button><button data-a="r"${roff?' class="off"':''}>${r}</button></div>`;
const dots=(n,i)=>n>1?`<div class="dots">${Array.from({length:n},(_,k)=>`<i${k===i?' class="on"':''}></i>`).join('')}</div>`:'';

/* what the practices hold at each check-in, so time and practice can be told apart (Dec 15) */
function sits(){const out={};
  ['arrive','begin','look','rest','ask','witness'].forEach(id=>{const j=read('referent-home-'+id);if(!j)return;const o={};
    if(j.sits&&typeof j.sits==='object'){let n=0,d=0;Object.values(j.sits).forEach(a=>{if(Array.isArray(a)&&a.length){n+=a.length;d++}});o.sits=n;o.days=d}
    if(j.number)o.journey=j.number;if(j.done)o.done=Object.keys(j.done).length;if(j.cp)o.cp=j.cp;out[id]=o});
  return out}

/* ---- the opt-in ---- */
function optIn(cont){
  const pick={q:!!R.q,s:!!R.s};
  const draw=()=>show(bar('before you begin')+`<div class="rx">
    <p class="g">referent is also a small study of attention. You can take part, or not. The practice is the same either way.</p>
    <button class="opt${pick.q?' on':''}" data-a="q"><i></i><span><b>questions</b><span class="g sm">a few words about your experience, on day 11 and day 21</span></span></button>
    <button class="opt${pick.s?' on':''}" data-a="s"><i></i><span><b>scales</b><span class="g sm">7 short ratings, now, on day 11 and on day 21. About 2 minutes.</span></span></button>
    <p class="g sm" style="color:var(--dim)">Nothing leaves your phone unless you send it.</p></div>`+btns('NOT NOW','CONTINUE',!(pick.q||pick.s)),{
    q:()=>{pick.q=!pick.q;draw()},s:()=>{pick.s=!pick.s;draw()},
    l:()=>{R.asked=Date.now();if(!R.joined){R.q=false;R.s=false}save();cont()},
    r:()=>{const first=!R.joined;R.asked=Date.now();R.q=pick.q;R.s=pick.s;if(first)R.joined=Date.now();R.c=R.c||{};save();
      if(first&&R.s)checkIn(1,cont);else cont()}});
  draw()}

/* ---- a check-in: the ratings (if scales), then the questions (if questions), each on its own page ---- */
function checkIn(day,cont){
  const rec=R.c&&R.c[day]||{at:Date.now(),day:dayNow()};
  rec.at=Date.now();rec.day=dayNow();rec.sits=sits();
  const steps=[];if(R.s)SCALES.forEach((_,i)=>steps.push(['s',i]));if(R.q&&QS[day])QS[day].forEach((_,i)=>steps.push(['q',i]));
  if(R.s)rec.scales=rec.scales||Array(SCALES.length).fill(null);if(R.q&&QS[day])rec.words=rec.words||{};
  const keep=()=>{R.c=R.c||{};R.c[day]=rec;save()};
  let k=0,t=0;
  const go=n=>{clearTimeout(t);keep();k=n;if(k<0){k=0}if(k>=steps.length){finish();return}draw()};
  const finish=()=>{rec.done=true;keep();if(day===21)thanks(cont);else cont()};
  function draw(){const [kind,i]=steps[k];
    if(kind==='s'){const it=SCALES[i],v=rec.scales[i],nS=SCALES.length;
      show(bar(it.h,k>0)+`<div class="rx"><p class="it">${esc(it.t)}</p>
        <div class="sc">${it.o.map((_,n)=>`<button data-a="v" data-v="${n}" class="${v===n?'on':''}" aria-label="${esc(it.o[n])}"><i></i></button>`).join('')}</div>
        <div class="lb"><span>${esc(it.o[0])}</span><span>${esc(it.o[it.o.length-1])}</span></div>
        <div class="ch">${v==null?'':esc(it.o[v])}</div></div>`+dots(nS,i)+btns('SKIP','NEXT',v==null),{
        back:()=>go(k-1),l:()=>{rec.scales[i]=null;go(k+1)},r:()=>go(k+1),
        v:b=>{rec.scales[i]=+b.dataset.v;keep();box.querySelectorAll('.sc button').forEach(x=>x.classList.toggle('on',x===b));
          box.querySelector('.ch').textContent=it.o[+b.dataset.v];box.querySelector('[data-a="r"]').classList.remove('off');
          clearTimeout(t);t=setTimeout(()=>go(k+1),700)}})} /* a tap answers and moves on; back goes to the one before */
    else{const q=QS[day][i],nQ=QS[day].length;
      show(bar('day '+day,k>0)+`<div class="rx"><p style="margin-top:4px">${esc(q.t)}</p>
        <textarea maxlength="400" aria-label="${esc(q.t)}">${esc(rec.words[q.k]||'')}</textarea>
        ${q.n?`<p class="g sm note">${esc(q.n)}</p>`:''}</div>`+dots(nQ,i)+btns('SKIP','KEEP'),{
        back:()=>{rec.words[q.k]=box.querySelector('textarea').value.trim();go(k-1)}, /* back keeps what's written, like the noticing page */
        l:()=>{delete rec.words[q.k];go(k+1)},r:()=>{rec.words[q.k]=box.querySelector('textarea').value.trim();go(k+1)}})}}
  go(0)}

/* ---- the offer, on the home: day 11 or 21, a few questions; LATER, BEGIN, or stop taking part ---- */
function due(){if(!on()||!R.joined)return null;const d=dayNow();
  for(const c of CHECKS){if(c===1)continue;if(d>=c&&d<c+WINDOW&&!(R.c&&R.c[c]&&R.c[c].done))return c}return null}
function offer(){
  if(later||!box.hidden)return false;const c=due();if(c==null)return false;
  const what=R.s&&R.q?'a few questions, about 3 minutes':R.s?'7 short ratings, about 2 minutes':QS[c].length+' questions';
  show(`<div class="rx" style="top:0;bottom:56px"><div class="ctr"><i class="d"></i><p>day ${c}</p><p class="g">${what}</p>
    <button class="lk" data-a="stop">or stop taking part</button></div></div>`+btns('LATER','BEGIN'),{
    l:()=>{later=true;close()},r:()=>checkIn(c,close),stop:()=>stop(close)});
  return true}

function stop(cont){
  show(bar('stop taking part?')+`<div class="rx"><p class="g" style="margin-top:20px">There will be no more questions. Your answers so far stay on this phone.</p></div>`+btns('KEEP GOING','STOP'),{
    l:()=>offerOr(cont),r:()=>{R.q=false;R.s=false;R.stopped=Date.now();save();if(R.c&&Object.keys(R.c).length)thanks(cont);else cont()}});
  function offerOr(f){box.hidden=true;box.classList.remove('on');if(!offer())f()}}

/* ---- the end: thank you, and the only way anything leaves the phone ---- */
function thanks(cont){
  show(`<div class="rx" style="top:0;bottom:56px"><div class="ctr"><p>thank you.</p>
    <p class="g">Your answers are on this phone.<br>Send them when you’re ready.</p></div></div>`+btns('LATER','SEND'),{
    l:()=>cont(),r:()=>send().then(cont)})}

function report(){
  const L=['referent · research','joined '+(R.joined?fmt(R.joined):'–')+' · questions '+(R.q?'on':'off')+' · scales '+(R.s?'on':'off')+(R.stopped?' · stopped '+fmt(R.stopped):''),''];
  CHECKS.forEach(c=>{const r=R.c&&R.c[c];if(!r)return;
    L.push('day '+c+' · answered on day '+r.day+', '+fmt(r.at));
    if(r.scales)L.push('scales: '+r.scales.map(v=>v==null?'–':v).join(' ')+(r.scales.slice(0,5).every(v=>v!=null)?'  (WHO-5 '+r.scales.slice(0,5).reduce((a,b)=>a+b,0)*4+'/100)':''));
    if(r.words)QS[c].forEach(q=>{if(r.words[q.k])L.push(q.t+' '+r.words[q.k])});
    if(r.sits&&Object.keys(r.sits).length)L.push('practice so far: '+Object.entries(r.sits).map(([id,o])=>id+' '+Object.entries(o).map(([a,b])=>a+' '+b).join(', ')).join('; '));
    L.push('')});
  L.push('data: '+JSON.stringify({v:1,q:R.q,s:R.s,joined:R.joined,stopped:R.stopped||null,c:R.c||{}}));
  return L.join('\n')}
function send(){const text=report();
  if(navigator.share)return navigator.share({title:'referent · research',text}).catch(()=>{});
  return (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(()=>flash('copied')).catch(()=>flash('could not copy'))}
function flash(t){const p=document.createElement('p');p.className='g sm';p.style.cssText='position:absolute;left:0;right:0;bottom:60px;text-align:center';p.textContent=t;box.appendChild(p);return new Promise(ok=>setTimeout(ok,1200))}

/* ---- the developer settings' research page: where things stand, change, send, and test ---- */
function page(){
  const draw=()=>{const c=due(),done=CHECKS.filter(d=>R.c&&R.c[d]&&R.c[d].done);
    show(bar('research',true)+`<div class="rx" style="bottom:20px">
      <div class="row"><span>taking part</span><span>${on()?(R.q&&R.s?'questions and scales':R.q?'questions':'scales'):R.asked?'no':'not asked yet'}</span></div>
      <div class="row"><span>joined</span><span>${R.joined?fmt(R.joined)+' · day '+dayNow():'–'}</span></div>
      <div class="row"><span>check-ins done</span><span>${done.length?done.map(d=>'day '+d).join(', '):'none'}${c?' · day '+c+' due':''}</span></div>
      <button class="ln" data-a="change">change</button>
      <button class="ln" data-a="send">send answers</button>
      <button class="ln" data-a="skip">test: move to the next check-in</button>
      <button class="ln" data-a="reset">test: reset research</button></div>`,{
      back:close,change:()=>optIn(draw),send:()=>send().then(draw),
      skip:()=>{if(!R.joined)return;const d=dayNow(),n=CHECKS.find(x=>x>d)||21;R.joined-=(n-d)*DAY;later=false;save();box.hidden=true;box.classList.remove('on');if(!offer())draw()},
      reset:()=>{R={};later=false;save();draw()}})};
  draw()}

window.referentResearch={
  /* as a practice opens: the opt-in once, before the first; true while it's showing */
  before(cont){if(R.asked)return false;onDone=null;optIn(()=>{close();setTimeout(cont,650)});return true},
  offer,page,send,report,
  reset(){R={};later=false}
};
})();
