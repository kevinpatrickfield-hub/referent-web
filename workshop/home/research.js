/* research, if they choose it (Kevin, Dec 18–20; the design in research/research-opt-in-v1.pdf).
   One page before the first practice asks whether to take part: spoken questions (once a week, answered aloud;
   Kevin, Dec 20), scales (7 short ratings), either, both or neither, and "not now" weighs the same as yes. If scales
   are ticked the baseline follows at once, before any practice. Then a check-in every 7 days for 8 weeks (days 8, 15 … 57),
   spoken questions each week and scales every 2 weeks, counted from the day they joined, offered on the home the first time it shows on
   or after that day, for 3 days, then let go. Recordings are kept in this phone's IndexedDB.
   No notifications, and never a lock: LATER shows the home as usual, and it's offered again at the next open.
   Everything stays on the phone; SEND (the share sheet, or a copy) is the only way anything leaves.
   Drawn in the Light Phone's 360 x 413, like every page here, so it can be ported as it is.
   index.html calls referentResearch.before() as a practice opens, .offer() when the home shows,
   and .page() from the developer settings. */
(function(){
/* every 7 days for 8 weeks, on the calendar from the day they joined, not tied to unlocking (Kevin, Dec 20):
   spoken questions every week, scales every 2 weeks (the WHO-5 asks about the last 2 weeks) */
const K='referent-workshop-research',DAY=864e5,WINDOW=3,WEEKS=8,CHECKS=Array.from({length:WEEKS+1},(_,w)=>1+7*w),LAST=CHECKS[WEEKS],
  S_DAYS=CHECKS.filter((_,w)=>w%2===0),V_DAYS=CHECKS;
const label=c=>c===1?'to begin':(c-1)%7?'day '+c:'week '+(c-1)/7; /* 'day n' only for answers kept from the earlier 21-day plan */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}};
let R=read(K)||{};
let TRIAL=null; // a tester's run: nothing saved, recordings kept in memory
const save=()=>{if(TRIAL)return;try{localStorage.setItem(K,JSON.stringify(R))}catch(e){}try{paintHome()}catch(e){}};
/* the weekly study (questions and scales) is kept whole but switched off for now; reflect is a daily voice journal
   (Kevin, Dec 21). The switch is in the developer settings, under research */
const studyOn=()=>!!(R.cfg&&R.cfg.study);
const on=()=>studyOn()?!!(R.q||R.s):!!R.jn;
const mid=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const dayNow=()=>R.joined?Math.round((mid(Date.now())-mid(R.joined))/DAY)+1:0;
const fmt=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});

/* the 7 ratings: the WHO-5 as published (free to use; its 6 points and wording kept, so it stays comparable),
   then 2 on attention, over the last 2 weeks like the rest */
const WHO=['at no time','some of the time','less than half of the time','more than half of the time','most of the time','all of the time'];
const OFT=['never','rarely','sometimes','often','very often','almost always'];
const SCALES=[
  {h:'over the last 2 weeks',t:'I have felt cheerful and in good spirits.',o:WHO},
  {h:'over the last 2 weeks',t:'I have felt calm and relaxed.',o:WHO},
  {h:'over the last 2 weeks',t:'I have felt active and vigorous.',o:WHO},
  {h:'over the last 2 weeks',t:'I woke up feeling fresh and rested.',o:WHO},
  {h:'over the last 2 weeks',t:'My daily life has been filled with things that interest me.',o:WHO},
  {h:'over the last 2 weeks',t:'How often was your mind somewhere other than what you were doing?',o:OFT}, /* 2 weeks like the rest, to match the check-ins (Kevin, Dec 21) */
  {h:'over the last 2 weeks',t:'How often did you notice something small you’d usually pass by?',o:OFT},
];
const HARD='If sitting makes you feel further from the world, open your eyes, put your feet on the floor, and tell someone.';
/* the spoken questions, once a week: about 5 minutes, one at a time (to workshop) */
const WEEK=[{k:'like',t:'what has the practice been like this week?'},{k:'noticed',t:'what have you noticed, in the practice or between?'},
  {k:'hard',t:'has anything felt hard?',n:HARD},{k:'changed',t:'has anything changed, in you or around you?'}];
/* the opening interview, before day 1: about 20 minutes, a section at a time; it can stop and pick up where it left off (Kevin, Dec 20) */
const OPEN=[
  {h:'to begin',k:'meditation',t:'what is meditation, to you?'},
  {h:'to begin',k:'contemplation',t:'what is contemplation, to you?'},
  {h:'your practice now',k:'practice',t:'do you have a practice of any kind right now, such as meditation, prayer, yoga, walking or journaling? What is it like, and how often?'},
  {h:'your practice now',k:'lapsed',t:'have you tried practices that didn’t last? What got in the way?'},
  {h:'your practice now',k:'familiar',t:'which practices are you familiar with, even just by name?'},
  {h:'background',k:'tradition',t:'did you grow up with a religious or spiritual tradition? What’s your relationship to it now?'},
  {h:'background',k:'worldview',t:'how would you describe what you believe about life, meaning or what’s real, in whatever words fit?'},
  {h:'background',k:'shaped',t:'is there a teacher, book or experience that shaped how you see things?'},
  {h:'attention',k:'day',t:'describe an ordinary day. Where does your attention go?'},
  {h:'attention',k:'phone',t:'how would you describe your relationship with your phone?'},
  {h:'attention',k:'present',t:'when do you feel most present, and when least?'},
  {h:'coming to referent',k:'hoping',t:'what brought you here, and what are you hoping for?'},
  {h:'coming to referent',k:'worried',t:'is there anything you’re unsure or worried about, including any hard experiences with meditation before?'},
  {h:'coming to referent',k:'else',t:'is there anything else you’d like to say before you begin?'}];
/* the first week (Kevin, Dec 20) */
const WEEK1=[{k:'first',t:'what was your first impression?'},{k:'confusing',t:'was anything confusing?'},
  {k:'changing',t:'have you noticed anything changing in yourself?'},{k:'helped',t:'have the practices themselves helped? How, or how not?'},
  {k:'hard',t:'has anything felt hard or negative?',n:HARD},{k:'else',t:'is there anything else?'}];
const QS={};CHECKS.forEach(c=>{QS[c]=c===1?OPEN:c===8?WEEK1:c===LAST?WEEK.concat([{k:'tell',t:'what would you tell someone about to begin?'}]):WEEK});
const hasS=d=>R.s&&S_DAYS.includes(d),hasV=d=>R.q&&V_DAYS.includes(d);

/* ---- recordings: one per answer, kept in IndexedDB until sent or deleted ---- */
const DB='referent-workshop-research';
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('clips');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(mode,f)=>db().then(d=>new Promise((ok,no)=>{const t=d.transaction('clips',mode),st=t.objectStore('clips'),r=f(st);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)}));
const putClip=(k,b)=>TRIAL?Promise.resolve(TRIAL.set(k,b)):tx('readwrite',st=>st.put(b,k));
const getClip=k=>TRIAL?Promise.resolve(TRIAL.get(k)):tx('readonly',st=>st.get(k));
const delClip=k=>TRIAL?Promise.resolve(TRIAL.delete(k)):tx('readwrite',st=>st.delete(k));
const allClips=()=>TRIAL?Promise.resolve([...TRIAL.entries()]):tx('readonly',st=>st.getAllKeys()).then(keys=>Promise.all((keys||[]).map(k=>getClip(k).then(b=>[k,b]))));
const clearClips=()=>TRIAL?Promise.resolve(TRIAL.clear()):tx('readwrite',st=>st.clear()).catch(()=>{});
const MIME=()=>{if(!window.MediaRecorder)return null;for(const m of['audio/mp4','audio/webm;codecs=opus','audio/webm'])if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))return m;return ''};
const ext=t=>/mp4|m4a|aac/.test(t||'')?'m4a':/webm/.test(t||'')?'webm':'audio';
const mmss=ms=>{const t=Math.round(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};


/* ---- the page: one box, the Light Phone's size, placed like the home ---- */
const st=document.createElement('style');
st.textContent=`
#rs{position:absolute;left:0;top:0;width:360px;height:413px;transform:translate(var(--fx,0px),var(--fy,0px)) scale(var(--k,1));transform-origin:0 0;background:#000;z-index:7;opacity:0;transition:opacity .6s ease;color:var(--ink);font-size:16px;line-height:1.45}
#rs.on{opacity:1}
#rs .rb{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;height:48px}
#rs .rb h2{margin:0;text-align:center;font-weight:500;font-size:16px}
#rs .rb button{height:44px;display:grid;place-items:center}#rs .rb .lt{font-size:13px;color:var(--info);width:auto;padding-right:10px;justify-self:end}#rs .rb{grid-template-columns:52px 1fr 52px}#rs .rb svg{width:11px;height:18px}
#rs .rx{position:absolute;left:26px;right:26px;top:52px;bottom:66px}
#rs p{margin:0 0 12px}#rs .g{color:var(--info)}#rs .sm{font-size:13px;line-height:1.45}
#rs .opt{display:flex;gap:12px;width:100%;text-align:left;margin:0 0 14px;align-items:flex-start}
#rs .opt i{flex:none;width:16px;height:16px;border-radius:50%;border:1.5px solid var(--ink);margin-top:3px;transition:background .3s ease}
#rs .opt.on i{background:var(--ink)}#rs .opt b{font-weight:500;display:block}#rs .opt .sm{display:block;line-height:1.4}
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
#rs .rx:has(~.dots)>:first-child{margin-top:26px!important}#rs .dots{position:absolute;left:0;right:0;top:44px;display:flex;gap:7px;justify-content:center}
#rs .dots i{width:6px;height:6px;border-radius:50%;background:var(--dim)}#rs .dots i.on{background:var(--ink)}
#rs .ctr{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center}
#rs .ctr .d{width:14px;height:14px;border-radius:50%;background:var(--ink);margin-bottom:16px}
#rs .lk{color:var(--dim);font-size:13px;padding:10px;margin-top:22px}
#rs .row{display:flex;justify-content:space-between;padding:7px 0;font-size:15px}#rs .row span:last-child{color:var(--info)}
#rs .ln{display:block;padding:8px 0;font-size:15px;text-align:left}
#rs .ln.h{color:var(--info);font-size:13px;padding:14px 0 2px;pointer-events:none}
#rs .mic{display:flex;flex-direction:column;align-items:center;margin-top:26px}
#rs .rec{width:74px;height:74px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center;color:var(--ink);transition:background .4s ease,color .4s ease}
#rs .rec svg{width:30px;height:30px}
#rs .rec.on{background:var(--ink);color:#000;animation:rsb 3s ease-in-out infinite}
@keyframes rsb{0%,100%{box-shadow:0 0 0 0 rgba(250,249,246,.25)}50%{box-shadow:0 0 0 10px rgba(250,249,246,0)}}
#rs .rec.has{border-color:var(--grey);color:var(--grey)}
#rs .fl{width:200px;height:2px;background:var(--dim);margin-top:18px;overflow:hidden}#rs .fl i{display:block;height:100%;background:var(--ink);transform-origin:0 50%;transform:scaleX(0)}
#rs .hn{font-size:12px;color:var(--dim);min-height:17px}
#rs .tm{font-size:14px;color:var(--info);margin-top:8px;min-height:20px;font-variant-numeric:tabular-nums}
#rs .pr{display:flex;gap:26px;margin-top:4px}#rs .pr button{font-size:14px;color:var(--ink);padding:8px 4px}
#rs .wr{color:var(--dim);font-size:13px;padding:8px;margin-top:2px}
#rs .tst{overflow:auto;-webkit-overflow-scrolling:touch}
#rs .nb .mid{position:absolute;left:50%;top:0;transform:translateX(-50%);min-height:44px;width:56px;padding:0;display:grid;place-items:center}
#rs .nb .mid svg{width:34px;height:34px;overflow:visible}
#rs .nb button.hid{opacity:0;pointer-events:none}#rs .nb.lt button[data-a="r"]{font-weight:500;letter-spacing:.03em;font-size:14px}
#rs .saw{display:grid;place-items:center;width:200px;height:80px;margin-top:6px}#rs .saw svg{width:104px;height:104px;overflow:visible}#rs .saw path{transition:stroke .5s ease}
#rs .ar{position:absolute;left:0;right:0;top:6px;margin:0;text-align:center}
#rsc{position:absolute;inset:0;z-index:8;opacity:0;transition:opacity .5s ease}#rsc.on{opacity:1}
#rsc{--q:min(58vw,calc((100vh - var(--sb,0px) - 200px)/2))}
#rsc .fd,#rsc .pad{position:absolute;left:calc(50% - var(--q)/2);width:var(--q);height:var(--q);border-radius:3px}
#rsc .fd{bottom:calc(var(--sb,0px) + 84px + var(--q) + 14px);box-shadow:inset 0 0 0 1px #2a2a2a}#rsc .fd.lit{box-shadow:none}
#rsc .pad{bottom:calc(var(--sb,0px) + 84px);background:#161616;touch-action:none}
#rsc .pk{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:#5a5a5a;opacity:0;transition:opacity .3s ease;pointer-events:none}#rsc .pk.on{opacity:1}
#rsc button{position:absolute;color:var(--ink);font-weight:600;letter-spacing:.04em;font-size:15px;min-height:44px;padding:0 18px;transition:opacity .3s ease}#rsc button.hid{opacity:0;pointer-events:none}
#rsc .bk{left:4px;top:calc(env(safe-area-inset-top,0px) + 8px);width:48px;display:grid;place-items:center;padding:0}#rsc .bk svg{width:12px;height:20px}
#rsc .sk{left:4px;bottom:calc(var(--sb,0px) + 14px)}#rsc .dn{right:4px;bottom:calc(var(--sb,0px) + 14px)}
#rs .pk{position:absolute;left:0;top:0;width:30px;height:30px;margin:-15px;border-radius:50%;border:2.5px solid #faf9f6;box-shadow:0 0 0 1px #000;opacity:0;transition:opacity .3s ease;pointer-events:none}#rs .pk.on{opacity:1}
#rs .sl{position:relative;height:64px;margin:40px 4px 0;touch-action:none}#rs .sl:before{content:"";position:absolute;left:0;right:0;top:50%;height:1.5px;background:var(--grey)}
#rs .th{position:absolute;top:50%;width:24px;height:24px;margin:-12px;border-radius:50%;background:var(--ink);opacity:0;transition:opacity .25s ease}#rs .th.on{opacity:1}
#rs .sd{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 0 0}#rs .sd b{display:block;font-weight:500}#rs .sd .sm{display:block}
#rs .sd button{flex:none;font-weight:600;letter-spacing:.05em;font-size:14px;min-height:40px;padding:0 16px;border:1.5px solid var(--ink);border-radius:20px;transition:background .15s ease,color .15s ease}#rs .sd button.tap{background:var(--ink);color:#000}
#rs .sd.off{opacity:.35}#rs .st{color:var(--ink);min-height:0;margin:4px 0 0}
#rsv{position:absolute;inset:0;z-index:9;background:#fff}#rsv iframe{width:100%;height:100%;border:0}#rsv button{position:absolute;right:12px;bottom:calc(var(--sb,0px) + 12px);background:#111;color:#fff;font-weight:600;letter-spacing:.05em;font-size:13px;padding:10px 16px;border-radius:20px}
#rs .nb .sw2{font-weight:400;letter-spacing:0;font-size:13px;color:var(--info)}#rs .me{color:var(--ink);text-align:center;margin:10px 4px 0;max-width:280px}
#rs .rd{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--ink);margin-right:7px;vertical-align:1px;animation:rsr 1.6s ease-in-out infinite}
@keyframes rsr{50%{opacity:.25}}
#rs .rec-row{display:grid;grid-template-columns:84px 1fr;align-items:center;margin:0 0 12px;font-size:15px}
#rs .rec-row span:first-child{color:var(--dim)}#rs .rec-row.now span:first-child,#rs .rec-row.done span:first-child{color:var(--ink)}
#rs .rec-row i{display:inline-block;width:7px;height:7px;border-radius:50%;border:1.3px solid #5a5855;margin:0 3px 3px 0}#rs .rec-row span:last-child{line-height:9px}
#rs .rec-row i.f{background:var(--ink);border-color:var(--ink)}#rs .rec-row i.n{border-color:var(--ink)}
#rs .out{position:absolute;right:0;bottom:0;width:58px;height:54px;display:grid;place-items:center;opacity:.6}#rs .out svg{width:30px;height:30px;overflow:visible}
#rsf{position:absolute;inset:0;background:#000;z-index:6;opacity:0;pointer-events:none;transition:opacity .6s ease}#rsf.on{opacity:1;pointer-events:auto}#rsf.bare button{opacity:0;pointer-events:none}#rsf button{transition:opacity .4s ease}
#rsf .nm{position:absolute;left:0;bottom:var(--sb,0px);height:54px;padding:0 18px;transform:scale(var(--k,1));transform-origin:0 100%;font-size:13px;color:var(--info)}
#rsf .og{position:absolute;right:0;bottom:var(--sb,0px);width:58px;height:54px;transform:scale(var(--k,1));transform-origin:100% 100%;display:grid;place-items:center;opacity:.6}#rsf .og svg{width:30px;height:30px;overflow:visible}
#rs .wk{position:absolute;left:0;right:0;bottom:18px;display:flex;justify-content:center;align-items:center;gap:6px;font-size:13px;color:var(--info)}
#rs .wk i{display:inline-block;width:8px;height:8px;border-radius:50%;border:1.3px solid #5a5855}#rs .wk i.f{background:var(--ink);border-color:var(--ink)}#rs .wk i.n{border-color:var(--ink)}
#rhome{transition:opacity .5s ease;position:absolute;left:180px;top:448px;transform:translate(-50%,-50%);display:flex;align-items:center;gap:4px;z-index:2;padding:10px}
#rhome.aside{opacity:0;pointer-events:none}#rhome.off{display:none}#rhome svg{width:38px;height:38px;overflow:visible}#rhome .ds{display:flex;align-items:center}
#rhome .ds i{display:inline-block;width:7px;height:7px;border-radius:50%;border:1.4px solid #5a5855;margin-left:6px}
#rhome .ds i.f{background:var(--ink);border-color:var(--ink)}#rhome .ds i.n{border-color:var(--ink)}`;
document.head.appendChild(st);
const box=document.createElement('section');box.id='rs';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','research');
($('stage')||document.body).appendChild(box);
const frame=document.createElement('div');frame.id='rsf';frame.hidden=true;($('stage')||document.body).insertBefore(frame,box);
let frameActs=null;
frame.innerHTML='';
function paintFrame(){frame.innerHTML=`<button class="nm" data-f="name">reflect</button><button class="og" data-f="out" aria-label="back">${ORIGIN}</button>`;
  frame.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{if(frameActs&&frameActs[b.dataset.f])frameActs[b.dataset.f]()})}
const BACK='<svg viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
let onDone=null,later=false;
let curHome=null;
/* no cross-fade over the home (Kevin's recording, Dec 21): opening from the home, the black comes in first and the page
   after it; closing, the page goes first and then the black, the same way every practice's page opens and closes */
let fadeT=0,closeT=0;
function show(html,acts){const was=box.classList.contains('on')&&!box.hidden;clearTimeout(fadeT);clearTimeout(closeT);
  box.innerHTML=html;box.hidden=false;curHome=acts&&acts.home||null;signShown();
  frameActs=acts&&acts.name?acts:null;frame.hidden=false;const blackWas=frame.classList.contains('on');void frame.offsetWidth;
  frame.classList.toggle('on',!curHome);frame.classList.toggle('bare',!frameActs); /* black around every research page but a check-in's, where the home's sign stays as the way back */
  void box.offsetWidth;
  if(!was&&!curHome&&!blackWas){box.classList.remove('on');fadeT=setTimeout(()=>box.classList.add('on'),620)}else box.classList.add('on');
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>acts[b.dataset.a](b))}
function close(){clearTimeout(fadeT);fld.classList.remove('on');setTimeout(()=>{if(!fld.classList.contains('on'))fld.hidden=true},400);box.classList.remove('on');frameActs=null;curHome=null;signShown();
  closeT=setTimeout(()=>frame.classList.remove('on'),600);
  setTimeout(()=>{if(!box.classList.contains('on')){box.hidden=true;box.innerHTML=''}},600);
  const f=onDone;onDone=null;if(f)setTimeout(f,950)}
const bar=(title,back)=>`<div class="rb">${back?`<button data-a="back" aria-label="back">${BACK}</button>`:'<span></span>'}<h2>${esc(title)}</h2><span></span></div>`;
const SAWD=lv=>{const h=(12*lv).toFixed(2);return `M-42 ${h}L-14 -${h}L-14 ${h}L14 -${h}L14 ${h}L42 -${h}`}; /* reflect's sign: as referentSign.saw in signs.js */
const SPKD=lv=>{const h=(12*lv).toFixed(2);let d=`M-45 ${h}`;for(let i=1;i<=5;i++){const x=-45+18*i;d+=`L${x} -${h}`+(i<5?`L${x} ${h}`:'')}return d}; /* speaking: 9 strokes, as referentSign.speak */
const SAW=(c,lv)=>`<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${SAWD(lv==null?1:lv)}" fill="none" stroke="${c||'#faf9f6'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* on a check-in, reflect's sign stays at the bottom of the screen (as on the home) and leads back to reflect's page, keeping what's done (Kevin, Dec 20: no more "later") */
const btns=(l,r,roff)=>`<div class="nb"><button data-a="l">${l}</button><button data-a="r"${roff?` class="${roff}"`:''}>${r}</button></div>`;
const dots=(n,i)=>n>1?`<div class="dots">${Array.from({length:n},(_,k)=>`<i${k===i?' class="on"':''}></i>`).join('')}</div>`:'';

/* what the practices hold at each check-in, so time and practice can be told apart (Dec 15) */
function sits(){const out={};
  ['arrive','begin','look','rest','ask','witness'].forEach(id=>{const j=read('referent-workshop-'+id);if(!j)return;const o={};
    if(j.sits&&typeof j.sits==='object'){let n=0,d=0;Object.values(j.sits).forEach(a=>{if(Array.isArray(a)&&a.length){n+=a.length;d++}});o.sits=n;o.days=d}
    if(j.number)o.journey=j.number;if(j.done)o.done=Object.keys(j.done).length;if(j.cp)o.cp=j.cp;out[id]=o});
  return out}

/* ---- the journal (Kevin, Dec 21): about 5 minutes of speaking, morning and evening, each stamped with the time and
   that day's practice; and a recording before or after a practice or a retreat. The morning runs 4am to noon, the
   evening from 5pm until 4am ---- */
/* once a day (Kevin, Dec 23: on waking was too soon to say what anything means): one entry a day, offered once the
   day's arrive is complete, or from 7pm; never in the morning. Since Dec 23 (later): only from 7pm, asking "how is the practice going?". It is kept as the evening entry, so its colour and scales,
   the report, and entries made before stay as they were. ONCE=false brings back morning and evening.
   Q is the question, in one place, as Kevin is still choosing it (Dec 23; it was 'what is this?') */
const ONCE=true,Q='how is the practice going?',DAY_SITS=3,FROM=19,JGOAL=180000,JGRACE=15000; /* JGOAL, JGRACE: the day's recording, up to 3 minutes and 15 seconds to finish */ /* DAY_SITS: arrive's sits in a complete day. FROM: the hour it opens (Kevin, Dec 23: once, at the end of the day; it was also offered as soon as the day's sits were done) */
const JT={morning:'morning',evening:ONCE?'today':'evening',before:'before',after:'after'};
const JP={morning:Q,evening:Q,before:Q,after:Q};
const slot=()=>{const h=new Date().getHours();if(ONCE)return h>=FROM||h<4?'evening':null; /* from 7pm until 4am; unanswered, it simply passes, nothing marked as missed */return h>=4&&h<12?'morning':h>=17||h<4?'evening':null};
const dkey=t=>{const d=new Date(t);if(d.getHours()<4)d.setDate(d.getDate()-1);return d.toDateString()};
const didSlot=k=>(R.j||[]).some(e=>e.kind===k&&dkey(e.at)===dkey(Date.now()));
const jDue=()=>!studyOn()&&R.jn&&slot()&&!didSlot(slot())?slot():null;
/* each practice's sits today, from its own journal */
/* each practice's sits on a day, from its own journal: arrive keeps sits[YYYY-MM-DD] as a list, know keeps days[YYYY-MM-DD]
   as a count; anything kept as timestamps is counted too (Dec 22: arrive's sits were missed, kept as minutes of the day) */
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function sitsOn(k){const out={},d=ymd(new Date(k));
  ['arrive','begin','look','rest','ask','witness'].forEach(id=>{const j=read('referent-workshop-'+id);if(!j)return;let n=0;
    if(j.sits&&typeof j.sits==='object'){const a=j.sits[d];if(Array.isArray(a))n=a.length;
      else Object.values(j.sits).forEach(a=>{if(Array.isArray(a))a.forEach(t=>{if(typeof t==='number'&&t>1e12&&dkey(t)===k)n++})})}
    if(!n&&j.days&&typeof j.days==='object'&&typeof j.days[d]==='number')n=j.days[d];
    if(n)out[id]=n});return out}
const today=()=>sitsOn(dkey(Date.now()));
const SHOWN={look:'notice',rest:'know',ask:'wonder'},nm=id=>SHOWN[id]||id; /* the names people see */
const hm=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(' ','');
/* one recording: tap to start, it runs until DONE (or write instead); leaving with the back arrow keeps what was said */
/* pauses (Kevin, Dec 22): how long each step waits for its first touch, kept quietly and sent as plain seconds,
   never shown and never read into. A pause during which the app went to the background is marked interrupted */
function pause(){const t0=performance.now();let hid=false,out=null;const f=()=>{if(document.hidden)hid=true};document.addEventListener('visibilitychange',f);
  return ()=>{if(!out){document.removeEventListener('visibilitychange',f);out={s:+((performance.now()-t0)/1000).toFixed(2)};if(hid)out.interrupted=true}return out}}
const secs=p=>p?p.s+'s'+(p.interrupted?' (interrupted)':''):'–';
function journalRec(kind,back,o){o=o||{};let pBegin=null,pSound=null,heard=null,draft='',micErr='';
  const at=Date.now(),key='j-'+at,goal=o.goal||JGOAL;let r=null,acc=0,t0=0,tick=0,cap=0,lv=.6,writing=false,parts=[],kept=false;
  const keepE=x=>{if(kept)return;kept=true;R.j=(R.j||[]).concat([Object.assign({at,kind,prompt:JP[kind],today:today()},o.practice?{practice:o.practice}:{},x,{pause:Object.assign({},pBegin&&{begin:pBegin()},heard&&{first_sound:heard})})]);save()};
  const el=()=>acc+(r&&r.state==='recording'?Date.now()-t0:0);
  const paint=()=>{if(!box.querySelector('.saw'))return;const ms=el(),f=Math.min(1,ms/goal);
    const fl=box.querySelector('.fl i');if(fl)fl.style.transform='scaleX('+f+')';
    const tm=box.querySelector('.tm');if(tm)tm.innerHTML=r?'<i class="rd"></i>'+mmss(ms)+(!o.goal&&ms>=goal?' · a few seconds to finish':''):'tap to start';
    const d=box.querySelector('[data-a="r"]');if(d)d.classList.toggle('hid',!r);const w=box.querySelector('.sw2');if(w)w.classList.toggle('hid',!!r)};
  const wave=()=>{const sv=box.querySelector('.saw path');if(!sv)return;const sp=r&&r.state==='recording',target=sp?(MET?Math.min(1,MET.level()*.6):.6):.6;
    if(sp&&pSound&&!heard&&MET&&MET.level()>.25)heard=pSound();
    lv+=(target-lv)*(target>lv?.08:.025);sv.setAttribute('d',SPKD(lv));requestAnimationFrame(wave)};
  const finish=then=>{clearInterval(tick);clearTimeout(cap);if(!r){then();return}if(r.state==='recording')acc+=Date.now()-t0;
    r.onstop=()=>{const bl=new Blob(parts,{type:r.mimeType||'audio/mp4'}),ms=acc;r=null;micOff();putClip(key,bl).catch(()=>{}).then(()=>{keepE(Object.assign({ms,type:bl.type},draft.trim()?{words:draft.trim()}:{}));then()})};r.stop()};
  const grab=()=>{const ta=box.querySelector('textarea');if(ta)draft=ta.value;const v=draft.trim();if(v)keepE({words:v})};
  /* the microphone (Dec 22: Kevin found himself in writing with no way back): if it can't start, say why on the page and
     stay here, so a tap tries again; writing is only ever chosen, and speaking is always one tap away, keeping what's typed */
  const why=e=>{const n=e&&e.name||'';
    return n==='NotAllowedError'||n==='SecurityError'?'the microphone isn’t allowed. In Settings, find Safari (or referent) → Microphone → Allow, then tap again.'
      :n==='NotFoundError'?'no microphone was found.':n==='NotReadableError'?'the microphone is in use by something else. Close it there, then tap again.'
      :'the microphone couldn’t start'+(n?' ('+n+')':'')+'. Tap to try again.'};
  function start(){const M=MIME();
    if(M==null||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){micErr='this phone can’t record here. You can write instead.';draw();return}
    micErr='';const live=mic&&mic.getAudioTracks().some(t=>t.readyState==='live');
    (live?Promise.resolve(mic):referentSign.mic()).then(st=>{mic=st;
      try{if(!MET&&window.referentSign&&referentSign.meter)MET=referentSign.meter(st)}catch(e){MET=null}
      try{r=new MediaRecorder(st,M?{mimeType:M}:undefined)}catch(e){r=new MediaRecorder(st)}
      parts=[];r.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};r.onerror=e=>{micErr=why(e&&e.error);};
      r.start(1000);acc=0;t0=Date.now();pSound=pause();
      draw();tick=setInterval(paint,200);cap=setTimeout(()=>finish(()=>flash('kept').then(back)),o.goal?o.goal+10000:JGOAL+JGRACE)}) /* the day's entry: up to 3 minutes, then 15 seconds to finish, and it keeps itself (Kevin, Dec 23; it was a 5-minute line and 20 minutes at most); around a practice, its length and 10 seconds more once the line is full. Writing has no limit */
    .catch(e=>{r=null;micOff();micErr=why(e);draw()})}
  function draw(){const ta0=box.querySelector('textarea');if(ta0)draft=ta0.value;
    show(bar(JT[kind],true)+`<div class="rx"><p style="margin-top:4px">${esc(JP[kind])}</p>
      ${writing?`<textarea maxlength="4000" aria-label="${esc(JP[kind])}">${esc(draft)}</textarea>`
      :`<div class="mic"><button class="saw" data-a="rec" aria-label="speak"><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${SPKD(lv)}" fill="none" stroke="#9a9a9a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="fl"><i></i></div><div class="tm"></div>${micErr?`<p class="sm me">${esc(micErr)}</p>`:''}</div>`}
      <p class="g sm note">${hm(at)}${Object.keys(today()).length?' · today: '+Object.entries(today()).map(([a,n])=>nm(a)+' '+n).join(', '):''}</p></div>
      <div class="nb lt"><button class="sw2${r?' hid':''}" data-a="l">${writing?'speak instead':'write instead'}</button><button data-a="r"${writing?'':' class="hid"'}>${writing?'KEEP':'DONE'}</button></div>`,{
      l:()=>{if(r)return;if(pBegin)pBegin();if(writing){const ta=box.querySelector('textarea');if(ta)draft=ta.value;writing=false}else writing=true;draw()},
      back:()=>{if(writing){grab();back()}else finish(back)},
      r:()=>{if(writing){grab();back();return}finish(()=>flash('kept').then(back))},
      rec:()=>{if(pBegin)pBegin();if(!r)start()}});
    const ta=box.querySelector('textarea');if(ta)ta.oninput=()=>{draft=ta.value};
    paint();if(!writing)requestAnimationFrame(wave)}
  draw();pBegin=pause()}
/* ---- quick measures beside the journal (Kevin, Dec 21): a colour each time, dragged out of a wheel, and once a
   week a few continuums about the last week, swiped quickly. No numbers or ticks, only the two ends named; every word
   here is used nowhere else in the app (Kevin, Dec 22). iPhone only for now ---- */
/* the ends are mixed, so the easier word isn't always on the same side; the order stays fixed week to week (Dec 22).
   A value is 0 at the left word (a) and 1 at the right (b) */
const MS=[{k:'sleep',a:'rested',b:'restless'},{k:'day',a:'hazy',b:'vivid'},{k:'energy',a:'drained',b:'lively'},{k:'mood',a:'buoyant',b:'heavy'},
  {k:'heart',a:'sensitive',b:'guarded'},{k:'interest',a:'flat',b:'excited'},{k:'mind',a:'settled',b:'scattered'},{k:'others',a:'distant',b:'connected'}];
const measOn=()=>!(R.cfg&&R.cfg.meas===false);
/* a colour with each morning and evening entry, so a day has two (Kevin, Dec 22); a colour kept before then counts for
   the entry it was made with, told by its hour */
const colKind=e=>e.kind||(()=>{const h=new Date(e.at).getHours();return h>=4&&h<12?'morning':'evening'})();
const colToday=k=>(R.col||[]).find(e=>colKind(e)===k&&dkey(e.at)===dkey(Date.now()));
const cDue=k=>measOn()&&(k==='morning'||k==='evening')&&!colToday(k);
/* when the scales come (Dec 22, still open): 'entry' asks them about right now with each morning and evening entry,
   sleep in the morning and the day in the evening, so a day's change shows; 'week' asks about the last week, once a week. A switch in research */
const scWeek=()=>!!(R.cfg&&R.cfg.scw==='week');
const msFor=kind=>MS.filter(m=>m.k!==(scWeek()||kind==='morning'?'day':'sleep')); /* in the evening, the day takes sleep's place (Dec 22) */
const wDue=kind=>{if(!measOn())return false;
  if(!scWeek())return !(R.w||[]).some(e=>e.kind===kind&&dkey(e.at)===dkey(Date.now()));
  const l=(R.w||[]).filter(e=>e.kind==='week').slice(-1)[0];return !l||dkey(Date.now())!==dkey(l.at)&&Date.now()-l.at>6.5*DAY};
/* the wheel: hue round the circle; white at the centre, the full colour two thirds out, darkening to the rim */
const hsl=(h,r)=>[h,1,1-r]; /* the whole top edge white, the full colour halfway down, the bottom edge black (Dec 22) */
const hex=([h,s,l])=>{const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l),c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
/* the colour field (Kevin, Dec 22: "I like a field square… most of the screen, so maybe a rectangle"): hue across,
   white at the top through the full colour to dark at the bottom, hidden: it starts black, and as you press and move
   the square becomes the colour under your finger; let go and it stays, SELECT keeps it. A square well inside the
   screen, low enough for a thumb to reach every edge, so the map is learned by feel; past an edge, the edge's colour holds (Kevin, Dec 22). A chosen colour is never shown
   again in the app: you see it only while choosing */
const fld=document.createElement('div');fld.id='rsc';fld.hidden=true;
const HUES='linear-gradient(to right,'+[0,60,120,180,240,300,360].map(h=>hex([h,1,.5])).join(',')+')';
function colour(then,back,kind,extra){let pick=null,pc=null,pt=null;
  const off=()=>{fld.classList.remove('on');setTimeout(()=>{if(!fld.classList.contains('on'))fld.hidden=true},400)};
  const keep=x=>{R.col=(R.col||[]).concat([Object.assign({at:Date.now(),kind},extra||{},x,pc?{pause:pc()}:{},pt?{took:pt()}:{})]);save();off();then()};
  show('<div></div>',{});
  if(!fld.parentNode)box.after(fld);
  fld.innerHTML=`<div class="fd"></div><div class="pad"><i class="pk"></i></div><button class="bk" data-c="back" aria-label="back">${BACK}</button>
    <button class="sk" data-c="l">SKIP</button><button class="dn hid" data-c="r">SELECT</button>`;
  fld.querySelector('.fd').style.background='#000'; /* the field is hidden: press and move, and the window becomes the colour under your finger (Kevin, Dec 22) */
  fld.hidden=false;void fld.offsetWidth;pc=pause();pt=pause();const pc0=pc;setTimeout(()=>{fld.classList.add('on');if(pc===pc0&&!pick){pc=pause();pt=pause()}},box.classList.contains('on')?0:620);
  const A={back:()=>{off();back()},l:()=>keep({skip:true}),r:()=>{if(pick)keep(pick)}};
  fld.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>A[b.dataset.c]());
  const fd=fld.querySelector('.fd'),pad=fld.querySelector('.pad'),pk=fld.querySelector('.pk'); /* two squares (Kevin, Dec 22): the colour above, a faint grey square below for the finger, so it never covers the colour */
  const at=e=>{if(pc)pc();const b=pad.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));
    const h=Math.min(359.9,x*360),v=hsl(h,y),c=hex(v);pick={hex:c,h:Math.round(h),s:100,l:Math.round(v[2]*100),x:+x.toFixed(3),y:+y.toFixed(3)};
    fd.style.background=c;fd.classList.add('lit');fld.querySelector('.dn').classList.remove('hid')};
  pad.onpointerdown=e=>{pk.classList.remove('on');pad.setPointerCapture(e.pointerId);at(e);pad.onpointermove=at};
  pad.onpointerup=pad.onpointercancel=()=>{pad.onpointermove=null;if(pick){pk.style.left=pick.x*100+'%';pk.style.top=pick.y*100+'%';pk.classList.add('on')}}}
/* around witness and flow (Kevin, Dec 22): a switch on reflect's page. When on, a colour as witness or flow opens, and
   another back on the home if the practice's journal changed while it was open. Colour only, never the scales */
const VOICE_AROUND={before:60000,after:120000}; /* up to 1 minute before and 2 after (Kevin, Dec 22); 0 turns one off */
const AROUND={witness:'referent-workshop-witness',flow:'referent-workshop-flow-1'};
const aroundOn=()=>!!(R.ar&&R.jn);
let snap=null,passNext=null;
function around(id,phase,cont){if(!AROUND[id]||TRIAL)return false;
  if(phase==='before'){if(passNext===id){passNext=null;return false}snap={id,v:localStorage.getItem(AROUND[id])};
    if(!aroundOn()||!box.hidden)return false;
    const go=()=>{passNext=id;close();setTimeout(cont,650)};
    colour(()=>VOICE_AROUND.before?journalRec('before',go,{practice:id,goal:VOICE_AROUND.before}):go(),()=>close(),'before',{practice:id});return true}
  if(!snap||snap.id!==id)return false;const changed=localStorage.getItem(AROUND[id])!==snap.v;snap=null;
  if(!changed||!aroundOn()||!box.hidden)return false;
  const fin=()=>{close();cont&&cont()};
  colour(()=>VOICE_AROUND.after?journalRec('after',fin,{practice:id,goal:VOICE_AROUND.after}):fin(),()=>close(),'after',{practice:id});return true}
function scales(then,back,kind){const v={},M=msFor(kind),wk=scWeek(),ps={},pt=pause();
  const go=i=>{if(i>=M.length){R.w=(R.w||[]).concat([{at:Date.now(),kind:wk?'week':kind,about:wk?'the last week':'right now',v:Object.assign({},v),pause:ps,took:pt()}]);save();then();return}
    const m=M[i];
    show(bar(wk?'the last week':'right now',true)+dots(M.length,i)+`<div class="rx"><p class="it" style="text-align:center;margin-top:52px">${m.k}</p>
      <div class="sl"><i class="th${v[m.k]!=null?' on':''}" style="left:${(v[m.k]!=null?v[m.k]:.5)*100}%"></i></div>
      <div class="lb"><span>${m.a}</span><span>${m.b}</span></div></div>`+btns('SKIP','',''),{
      back:()=>i?go(i-1):back(),l:()=>{v[m.k]=null;go(i+1)},r:()=>{}});
    const sl=box.querySelector('.sl'),th=box.querySelector('.th');let t=0;const pz=pause();
    const set=e=>{const b=sl.getBoundingClientRect();const f=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));v[m.k]=+f.toFixed(2);th.style.left=f*100+'%';th.classList.add('on')};
    sl.onpointerdown=e=>{if(!ps[m.k])ps[m.k]=pz();clearTimeout(t);sl.setPointerCapture(e.pointerId);set(e);sl.onpointermove=set};
    sl.onpointerup=()=>{sl.onpointermove=null;t=setTimeout(()=>go(i+1),450)};sl.onpointercancel=()=>{sl.onpointermove=null}};
  go(0)}
/* before a morning or evening entry: the colour, if not yet today; the continuums, if a week has passed */
const measures=(then,back,kind)=>{const c2=()=>cDue(kind)?colour(then,back,kind):then();wDue(kind)?scales(c2,back,kind):c2()}; /* scales, then the colour, then the question (Kevin, Dec 22) */
const bar7=f=>f==null?'(skipped)':'·'.repeat(Math.round(f*10))+'●'+'·'.repeat(10-Math.round(f*10));
const lit=()=>{if(TRIAL)return;try{window.referentRender&&window.referentRender()}catch(e){}};
/* ---- the opt-in ---- */
function optIn(cont){
  if(!studyOn()){show(`<div class="rx" style="top:84px;text-align:center"><span style="display:inline-block;width:56px;height:56px">${SAW()}</span>
      <p style="margin-top:14px">reflect is a qualitative research program.</p><p class="g">A few minutes of speaking, a colour and a few quick scales, ${ONCE?'once a day':'each morning and evening'}.</p>
      <p class="g sm">Taking part is your choice, and nothing leaves your phone until you press send.</p></div>`+btns('NOT NOW','TAKE PART'),{
      l:()=>{R.asked=Date.now();save();lit();cont()},
      r:()=>{R.asked=Date.now();R.jn=true;R.stopped=null;if(!R.joined)R.joined=Date.now();save();lit();cont()}});return}
  const pick={q:!!R.q,s:!!R.s};
  const draw=()=>show(`<div style="position:absolute;left:0;right:0;top:14px;text-align:center"><span style="display:inline-block;width:40px;height:40px">${SAW()}</span><div class="g sm">reflect</div></div><div class="rx" style="top:92px">
    <p class="g sm">referent is also a small study of attention, called reflect. Taking part is your choice, and nothing leaves your phone until you press send. The practice is the same either way.</p>
    <button class="opt${pick.q?' on':''}" data-a="q"><i></i><span><b>spoken questions</b><span class="g sm">a conversation of about 20 minutes to begin, then about 5 minutes once a week, for 8 weeks. You answer aloud, or write.</span></span></button>
    <button class="opt${pick.s?' on':''}" data-a="s"><i></i><span><b>scales</b><span class="g sm">7 short ratings, now and every 2 weeks, for 8 weeks. About 2 minutes.</span></span></button></div>`+btns('NOT NOW','CONTINUE',!(pick.q||pick.s)&&'off'),{
    q:()=>{pick.q=!pick.q;draw()},s:()=>{pick.s=!pick.s;draw()},
    l:()=>{R.asked=Date.now();if(!R.joined){R.q=false;R.s=false}save();lit();cont()},
    r:()=>{const first=!R.joined;R.asked=Date.now();R.q=pick.q;R.s=pick.s;if(first)R.joined=Date.now();R.c=R.c||{};save();lit();
      if(first)offerPage(1,cont);else cont()}});
  draw()}

/* ---- a check-in: the ratings (on scale days), then the spoken questions (on week days), each on its own page ---- */
let mic=null,MET=null;
const micOff=()=>{if(MET){MET.close();MET=null}if(mic){mic.getTracks().forEach(t=>t.stop());mic=null}};
function checkIn(day,cont){
  const rec=R.c&&R.c[day]||{at:Date.now(),day:dayNow()};
  rec.at=Date.now();rec.day=dayNow();rec.sits=sits();
  const steps=[];if(hasS(day))SCALES.forEach((_,i)=>steps.push(['s',i]));if(hasV(day))QS[day].forEach((_,i)=>steps.push(['q',i]));
  if(hasS(day))rec.scales=rec.scales||Array(SCALES.length).fill(null);if(hasV(day)){rec.words=rec.words||{};rec.voice=rec.voice||{}}
  const keep=()=>{R.c=R.c||{};R.c[day]=rec;save()};
  let k=0,t=0,stopRec=null;
  const again=!!rec.done; /* back for what was left blank: only those, one after another */
  const go=n=>{clearTimeout(t);if(stopRec)stopRec();if(again&&n>k){const g=gaps(day);n=g.find(x=>x>=n);if(n==null)n=steps.length}
    k=Math.max(0,n);rec.pos=k;keep();if(k>=steps.length){finish();return}draw()};
  /* back to reflect's page: everything so far is kept, and the next time picks up at this page */
  const pause=()=>{clearTimeout(t);if(stopRec)stopRec();micOff();rec.pos=k;keep();if(TRIAL)cont();else reflect(close)}; /* its way out goes home (a tester's run ends instead) */
  const finish=()=>{micOff();const was=again;rec.done=true;keep();if(day===LAST&&!was)thanks(cont);else cont()};
  if(!steps.length){finish();return}
  const resume=again?(gaps(day)[0]??0):Math.min(rec.pos||0,steps.length-1);
  function draw(){const [kind,i]=steps[k];
    if(kind==='s'){const it=SCALES[i],v=rec.scales[i],nS=SCALES.length;
      show(bar(it.h,k>0)+`<div class="rx"><p class="it">${esc(it.t)}</p>
        <div class="sc">${it.o.map((_,n)=>`<button data-a="v" data-v="${n}" class="${v===n?'on':''}" aria-label="${esc(it.o[n])}"><i></i></button>`).join('')}</div>
        <div class="lb"><span>${esc(it.o[0])}</span><span>${esc(it.o[it.o.length-1])}</span></div>
        <div class="ch">${v==null?'':esc(it.o[v])}</div></div>`+dots(nS,i)+btns('SKIP','NEXT',v==null&&'off'),{
        back:()=>go(k-1),home:pause,l:()=>{rec.scales[i]=null;go(k+1)},r:()=>go(k+1),
        v:b=>{rec.scales[i]=+b.dataset.v;keep();box.querySelectorAll('.sc button').forEach(x=>x.classList.toggle('on',x===b));
          box.querySelector('.ch').textContent=it.o[+b.dataset.v];box.querySelector('[data-a="r"]').classList.remove('off');
          clearTimeout(t);t=setTimeout(()=>go(k+1),700)}})} /* a tap answers and moves on; back goes to the one before */
    else voice(QS[day][i],i,QS[day].length)}
  /* a spoken answer: tap the circle to speak, tap again to stop; play it back or say it again; or write instead */
  /* a spoken answer (Kevin, Dec 20): the speaking icon, and under it a line that fills over the time we hope for.
     Tap to speak, tap to pause, tap to go on. The next question opens once the line has filled; speaking can
     go on past it, as long as there's more to say. Or write instead (no line then) */
  function voice(q,i,n){
    const key=day+'-'+q.k,goal=45000; /* 45 seconds, then CONTINUE WHEN READY (Kevin, Dec 20) */let writing=!!rec.words[q.k]&&!rec.voice[q.k];
    let r=null,acc=0,t0=0,tick=0,cap=0,keepAfter=null,lv=.6;
    const el=()=>acc+(r&&r.state==='recording'?Date.now()-t0:0);
    const paint=()=>{if(!box.querySelector('.saw'))return;const ms=r?el():(rec.voice[q.k]?Math.max(goal,rec.voice[q.k].ms):0),f=Math.min(1,ms/goal);
      const fl=box.querySelector('.fl i');if(fl)fl.style.transform='scaleX('+f+')';
      const tm=box.querySelector('.tm');if(tm)tm.innerHTML=r?(r.state==='recording'?'<i class="rd"></i>':'')+mmss(ms):rec.voice[q.k]?mmss(rec.voice[q.k].ms):'tap to start';
      const hn=box.querySelector('.hn');if(hn)hn.textContent='';
      const kp=box.querySelector('[data-a="r"]');if(kp&&!writing)kp.classList.toggle('hid',!(f>=1||(r&&r.state==='paused')||(!r&&rec.voice[q.k])));
      /* once something is said, SKIP would throw it away: it steps aside, and pausing lets you go on (Kevin lost a recording to SKIP) */
      const sk=box.querySelector('[data-a="l"]');if(sk)sk.classList.toggle('hid',!!(r||rec.voice[q.k]))};
    /* the saw you speak into (Kevin, Dec 20): flat between words, rising with the voice; resting at the sign's height before and after */
    const wave=()=>{const sv=box.querySelector('.saw path');if(!sv)return;
      const speaking=r&&r.state==='recording',target=speaking?(MET?Math.min(1,MET.level()*.6):.6):r?0:.6;
      lv+=(target-lv)*(target>lv?.08:.025); /* calmer (Kevin, Dec 20): reacts less, rises gently, fades slowly */
      sv.setAttribute('d',SPKD(lv));sv.setAttribute('stroke',speaking||(!r&&!rec.voice[q.k])?'#9a9a9a':'#5a5855');requestAnimationFrame(wave)};
    const draw2=()=>{const has=!!rec.voice[q.k];
      show(bar(q.h||label(day),k>0)+`<div class="rx"><p style="margin-top:4px">${esc(q.t)}</p>
        ${writing?`<textarea maxlength="600" aria-label="${esc(q.t)}">${esc(rec.words[q.k]||'')}</textarea><button class="wr" data-a="speak">or speak instead</button>`
        :`<div class="mic"><button class="saw" data-a="rec" aria-label="speak"><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${SPKD(lv)}" fill="none" stroke="#9a9a9a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <div class="fl"><i></i></div><div class="tm"></div><div class="hn"></div>
          ${has&&!r?'<div class="pr"><button data-a="play">play</button><button data-a="redo">say it again</button></div>':r?'':'<button class="wr" data-a="write">or write instead</button>'}</div>`}
        ${q.n?`<p class="g sm note">${esc(q.n)}</p>`:''}</div>`+dots(n,i)+btns('SKIP',writing?'CONTINUE':'CONTINUE WHEN READY',writing?'':'hid').replace('class="nb"','class="nb lt"'),{
        back:()=>{grab();finishRec(()=>go(k-1))},home:()=>{grab();finishRec(pause)},
        l:()=>{discard();delete rec.words[q.k];delete rec.voice[q.k];delClip(key).catch(()=>{});go(k+1)},
        r:()=>{grab();finishRec(()=>go(k+1))},
        write:()=>{writing=true;draw2()},speak:()=>{grab();writing=false;draw2()},
        rec:()=>{if(!r){if(!rec.voice[q.k])start();return}
          if(r.state==='paused'){t0=Date.now();r.resume()}paint()}, /* no pause (Kevin, Dec 20): once started, it records until CONTINUE */
        redo:()=>{delete rec.voice[q.k];keep();delClip(key).catch(()=>{});start()},
        play:()=>getClip(key).then(bl=>{if(!bl)return;const a=new Audio(URL.createObjectURL(bl));a.play().catch(()=>{})}).catch(()=>{})});
      paint();if(!writing)requestAnimationFrame(wave)};
    const grab=()=>{const ta=box.querySelector('textarea');if(ta){const v=ta.value.trim();if(v)rec.words[q.k]=v;else delete rec.words[q.k]}};
    /* leaving the page while speaking keeps what was said */
    const finishRec=then=>{if(!r){then();return}keepAfter=then;if(r.state==='recording')acc+=Date.now()-t0;r.stop()};
    const discard=()=>{if(r){keepAfter=null;r.onstop=null;clearInterval(tick);clearTimeout(cap);if(r.state!=='inactive')r.stop();r=null;stopRec=null}};
    function start(){
      const M=MIME();if(M==null){writing=true;draw2();flash('recording isn’t available here, so write instead');return}
      (mic?Promise.resolve(mic):referentSign.mic()).then(st=>{mic=st;if(!MET&&window.referentSign&&referentSign.meter)MET=referentSign.meter(st);
        const parts=[];r=new MediaRecorder(st,M?{mimeType:M}:undefined);acc=0;t0=Date.now();
        r.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
        r.onstop=()=>{clearInterval(tick);clearTimeout(cap);stopRec=null;const bl=new Blob(parts,{type:r.mimeType||M||'audio/mp4'});
          rec.voice[q.k]={ms:acc,type:bl.type};r=null;keep();const f=keepAfter;keepAfter=null;
          putClip(key,bl).catch(()=>{}).then(()=>{if(f)f();else if(steps[k]&&steps[k][1]===i&&steps[k][0]==='q')draw2()})};
        r.start(1000);draw2();tick=setInterval(paint,200);
        cap=setTimeout(()=>finishRec(()=>draw2()),600000); /* 10 minutes an answer at most */
        stopRec=()=>{if(r&&r.state!=='inactive'){if(r.state==='recording')acc+=Date.now()-t0;r.stop()}}})
      .catch(()=>{writing=true;draw2();flash('the microphone is off, so write instead')})}
    draw2()}
  go(resume)}

/* ---- the offer, on the home: no notification, just this page in place of the home, for 3 days ---- */
function due(){if(!studyOn()||!on()||!R.joined)return null;const d=dayNow();
  for(const c of CHECKS){if(!(hasS(c)||hasV(c)))continue;if(isOpen(c)&&!(R.c&&R.c[c]&&R.c[c].done))return c}return null}
const isOpen=c=>{const d=dayNow();return c===1?d<8:d>=c&&d<c+WINDOW};
/* skipped questions (Kevin, Dec 20): they can be answered later, while that check-in is still open */
function gaps(c){const r=R.c&&R.c[c]||{},out=[];let j=0;
  if(hasS(c))SCALES.forEach((_,i)=>{if(!(r.scales&&r.scales[i]!=null))out.push(j);j++});
  if(hasV(c))QS[c].forEach(q=>{if(!((r.voice&&r.voice[q.k])||(r.words&&r.words[q.k])))out.push(j);j++});return out}
/* something to do: a check-in that's due, or one still open with questions left blank */
function todo(){if(!on()||!R.joined)return null;const c=due();if(c!=null)return c;
  for(const d of CHECKS)if((hasS(d)||hasV(d))&&isOpen(d)&&R.c&&R.c[d]&&R.c[d].done&&gaps(d).length)return d;return null}
function what(c){const s=hasS(c),v=hasV(c),r=R.c&&R.c[c];if(r&&r.pos)return 'picking up where you left off';
  if(c===1)return s&&v?'7 ratings, then a conversation of 14 questions, about 20 minutes':v?'a conversation of 14 questions, about 20 minutes':'7 short ratings, about 2 minutes';return s&&v?'7 ratings and a few spoken questions, about 7 minutes':s?'7 short ratings, about 2 minutes':'a few spoken questions, about 5 minutes'}
function offerPage(c,cont){
  show(`<div class="rx" style="top:0;bottom:56px"><div class="ctr"><i class="d"></i><p>${label(c)}</p><p class="g">${what(c)}</p>
    <button class="lk" data-a="stop">or stop taking part</button></div></div>`+btns('LATER','BEGIN'),{
    l:()=>{later=true;cont()},r:()=>checkIn(c,cont),stop:()=>stop(cont,()=>offerPage(c,cont))})}
function offer(why){
  paintHome();if(!box.hidden)return false;if(come(why||'home'))return true;if(later)return false;const c=due();if(c==null)return false;
  offerPage(c,close);return true}
/* reflect comes to you (Kevin, Dec 22: "can it pop up as the first thing… in the morning"), never by notification:
   the first open of the morning (4am to noon), and in the evening from 7pm, or as soon as the day's seventh arrive
   is done after 5pm. "later" lets you past and it waits for the next open; at most two offers a morning or evening;
   a missed one just passes. Only on the home, so never in a practice or over something running */
let openedAt=0;
function come(why){if(TRIAL||!R.jn||studyOn()||!measOk())return false;const k=jDue();if(!k)return false;
  const h=new Date().getHours(),seven=!ONCE&&(today().arrive||0)>=7; /* once a day: only by the hour, not by the sits */
  if(k==='evening'&&h<19&&h>=4&&!(why==='home'&&seven))return false;
  const key=dkey(Date.now())+'|'+k,n=R.ao&&R.ao.k===key?R.ao.n:0;if(n>=2)return false;
  if(why==='home'&&!(k==='evening'&&seven&&n===0))return false;
  if(why==='open'){if(Date.now()-openedAt<3000)return false;openedAt=Date.now()}
  const hm2=$('home');if(hm2&&hm2.classList.contains('away'))return false;
  R.ao={k:key,n:n+1};save();reflect(close,true);return true}
const measOk=()=>!(R.cfg&&R.cfg.auto===false);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>{if(box.hidden)come('open')},700)});

function stop(cont,back){
  show(bar('stop taking part?')+`<div class="rx"><p class="g" style="margin-top:20px">Nothing more will be asked. What you’ve said and written so far stays on this phone, unless you delete it.</p>
    <button class="lk" style="margin-top:6px;padding-left:0" data-a="del">stop and delete everything</button></div>`+btns('KEEP GOING','STOP'),{
    l:()=>back(),
    r:()=>{R.q=false;R.s=false;R.jn=false;R.stopped=Date.now();save();if((R.c&&Object.keys(R.c).length)||(R.j&&R.j.length)||(R.col&&R.col.length)||(R.w&&R.w.length))thanks(cont);else cont()},
    del:()=>{R.q=false;R.s=false;R.jn=false;R.stopped=Date.now();R.c={};R.j=[];R.col=[];R.w=[];save();clearClips().then(()=>flash('deleted')).then(cont)}})}

/* ---- the end: thank you, and the only way anything leaves the phone ---- */
function thanks(cont){
  show(`<div class="rx" style="top:0;bottom:56px"><div class="ctr"><p>thank you.</p>
    <p class="g">${TRIAL?'This was a tester run. Send it to see what arrives; then it’s gone.':'Your answers are on this phone.<br>Send them when you’re ready.'}</p></div></div>`+btns('LATER','SEND'),{
    l:()=>cont(),r:()=>sendPage(()=>thanks(cont))})}

/* what arrives: plain words a person can read, one block per check-in; the raw numbers travel as a separate file */
function report(){
  const L=['referent · reflect'+(TRIAL?' (tester run: nothing here is kept)':''),'joined '+(R.joined?fmt(R.joined):'–')+(R.stopped?' · stopped '+fmt(R.stopped):''),''];
  let n=0;
  if(R.j&&R.j.length){L.push('JOURNAL','');R.j.forEach(e=>{n++;L.push(fmt(e.at).replace(/, \d{4}$/,'')+', '+hm(e.at)+' · '+e.kind+(e.practice?' '+nm(e.practice):''),e.prompt,
    '   '+(e.ms!=null?'spoken, '+mmss(e.ms)+' (the recording '+jName(e)+')':e.words||'(nothing)'),
    ...(e.pause&&e.pause.begin?['   pause before beginning: '+secs(e.pause.begin)+(e.pause.first_sound?' · to the first sound: '+secs(e.pause.first_sound):'')]:[]),
    '   practice today: '+(e.today&&Object.keys(e.today).length?Object.entries(e.today).map(([a,k])=>nm(a)+' '+k+(k>1?' sits':' sit')).join(', '):'none yet'),'')});L.push('')}
  const cols=(R.col||[]).filter(e=>!e.skip);
  if(cols.length){n++;L.push('COLOURS','');cols.forEach(e=>L.push(fmt(e.at).replace(/, \d{4}$/,'')+', '+hm(e.at)+' · '+colKind(e)+(e.practice?' '+nm(e.practice):'')+' · '+e.hex+' (hue '+e.h+'°, lightness '+e.l+'%)'+(e.pause?' · pause '+secs(e.pause):'')+(e.took?' · took '+secs(e.took):'')));L.push('','')}
  if(R.w&&R.w.length){n++;L.push('QUICK SCALES','');R.w.forEach(e=>{L.push(fmt(e.at).replace(/, \d{4}$/,'')+', '+hm(e.at)+' · '+(e.about||'the last week')+(e.took?' · took '+secs(e.took):''));const p=Math.max(...MS.map(m=>m.k.length+m.a.length));
    MS.forEach(m=>{const f=e.v&&e.v[m.k];if(!(e.v&&m.k in e.v))return;L.push('   '+(m.k+': '+m.a).padEnd(p+3)+' '+bar7(f)+' '+m.b+(f!=null?'  ('+Math.round(f*100)+' of 100)':'')+(e.pause&&e.pause[m.k]?' · pause '+secs(e.pause[m.k]):''))});L.push('')});L.push('')}
  Object.keys(R.c||{}).map(Number).sort((a,b)=>a-b).forEach(c=>{const r=R.c[c];if(!r)return;n++;const qs=QS[c]||(c===7?WEEK1:WEEK);
    L.push(label(c).toUpperCase()+' · '+fmt(r.at||Date.now()),'');
    if(r.scales){SCALES.forEach((it,i)=>{const v=r.scales[i];L.push(it.t,'   '+(v==null?'(skipped)':it.o[v]))});
      if(r.scales.slice(0,5).every(v=>v!=null))L.push('   wellbeing (WHO-5): '+r.scales.slice(0,5).reduce((a,b)=>a+b,0)*4+' of 100');L.push('')}
    if(r.voice||r.words)qs.forEach(q=>{const v=r.voice&&r.voice[q.k],w=r.words&&r.words[q.k];
      L.push(q.t,'   '+(v?'spoken, '+mmss(v.ms)+' (the recording '+clipName(c,q.k,v.type)+')':w?w:'(skipped)'))});
    if(r.sits&&Object.keys(r.sits).length)L.push('','practice so far: '+Object.entries(r.sits).map(([id,o])=>id+' '+(o.sits||0)+' sits over '+(o.days||0)+' days').join(', '));
    L.push('','')});
  if(!n)L.push('Nothing answered yet.');
  return L.join('\n')}
const data=()=>JSON.stringify({v:5,colours:R.col||[],last_week:R.w||[],scale_words:MS,scale_note:'each value runs from 0 at the first word (a) to 1 at the second (b)',weeks:WEEKS,tester:!!TRIAL,study:studyOn(),journal:R.j||[],q:R.q,s:R.s,joined:R.joined,stopped:R.stopped||null,c:R.c||{}});
const jName=e=>{const d=new Date(e.at),p=n=>String(n).padStart(2,'0');return 'referent-journal-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'-'+e.kind+'.'+ext(e.type)};
const clipName=(c,k,type)=>'referent-day'+String(c).padStart(2,'0')+'-'+k+'.'+ext(type);
/* ---- sending (Dec 22): one readable report, an HTML page that opens on any phone or computer, day by day; the
   recordings and the raw numbers as their own shares, so nothing in the report reads as code. The files are made
   first, and each share is its own tap, so iPhone never loses the tap while they're read. Sending deletes nothing ---- */
const H=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const sec=p=>p?p.s.toFixed(1)+'s'+(p.interrupted?' (interrupted)':''):'';
/* the report (Kevin, Dec 22: "a lot for a single day"): each day one small block that fits a phone screen. The day's
   two colours side by side; the seven lines drawn once, a hollow mark for the morning and a solid one for the evening
   (sleep is the morning's alone, the day the evening's); one line of practice; the words or recordings, a line each.
   Witness and flow as a small line of their own. No timings here: they travel in the data file */
function reportHTML(){
  const days={},day=t=>{const k=dkey(t);return days[k]=days[k]||{k,at:t,col:{},w:{},j:[],ar:{}}};
  const arKey=e=>e.practice+'|'+Math.floor(e.at/(4*3600e3)); /* a practice's before and after, held together */
  (R.col||[]).forEach(e=>{if(e.skip)return;const d=day(e.at),k=colKind(e);
    if(e.practice){const a=d.ar[e.practice]=d.ar[e.practice]||[];let g=a.find(g=>k==='after'?!g.after&&e.at-g.at<6*3600e3:false);if(!g){g={at:e.at,practice:e.practice,j:[]};a.push(g)}g[k]=e}
    else if(k==='morning'||k==='evening')d.col[k]=e});
  (R.w||[]).forEach(e=>{const d=day(e.at);d.w[e.kind]=e});
  (R.j||[]).forEach(e=>{const d=day(e.at);
    if(e.practice){const a=d.ar[e.practice]=d.ar[e.practice]||[];let g=a.filter(g=>Math.abs(e.at-g.at)<6*3600e3).pop();if(!g){g={at:e.at,practice:e.practice,j:[]};a.push(g)}g.j.push(e)}
    else d.j.push(e)});
  const sq=(e,big)=>e&&e.hex?`<span class="sw${big?'':' s'}" style="background:${H(e.hex)}" title="${H(e.hex)}"></span>`:'';
  const said=e=>`<div class="ln"><span class="k">${H(e.kind)}</span> ${e.ms!=null?`spoken ${mmss(e.ms)} <span class="f">${H(jName(e))}</span>`:H(e.words||'')}</div>`;
  const lines=d=>{const mo=d.w.morning,ev=d.w.evening,wk=d.w.week;if(!mo&&!ev&&!wk)return '';
    const rows=MS.map(m=>{const a=mo&&mo.v&&mo.v[m.k],b=ev&&ev.v&&ev.v[m.k],c=wk&&wk.v&&wk.v[m.k];if(a==null&&b==null&&c==null)return '';
      const x=f=>(9+142*f).toFixed(1); /* room at the ends so a dot at 0 or 100 shows whole */
      return `<div class="sc"><span class="a">${H(m.a)}</span><svg viewBox="0 0 160 14"><line x1="9" y1="7" x2="151" y2="7" stroke="#ccc" stroke-width="1.2"/>${a!=null?`<circle cx="${x(a)}" cy="7" r="4.6" fill="#fff" stroke="#111" stroke-width="1.6"/>`:''}${b!=null?`<circle cx="${x(b)}" cy="7" r="4.6" fill="#111"/>`:''}${c!=null?`<circle cx="${x(c)}" cy="7" r="4.6" fill="#888"/>`:''}</svg><span class="b">${H(m.b)}</span></div>`}).join('');
    return rows?`<div class="lines">${rows}</div>`:''};
  const order=Object.values(days).sort((a,b)=>a.at-b.at);
  const body=order.map(d=>{
    const cols=d.col.morning||d.col.evening?`<div class="cols">${d.col.morning?`<span class="cw">${sq(d.col.morning,1)}<i>morning</i></span>`:''}${d.col.evening?`<span class="cw">${sq(d.col.evening,1)}<i>evening</i></span>`:''}</div>`:'';
    const pr=sitsOn(d.k),prl=Object.keys(pr).length?`<div class="pr">${Object.entries(pr).map(([a,n])=>H(nm(a))+' '+n).join(' · ')}</div>`:'';
    const words=d.j.sort((a,b)=>a.at-b.at).map(said).join('');
    const ar=Object.values(d.ar).flat().sort((a,b)=>a.at-b.at).map(g=>`<div class="ar"><div class="ln"><span class="k">${H(nm(g.practice))}</span> ${H(hm(g.at))} ${sq(g.before)}${g.before&&g.after?'<span class="to">→</span>':''}${sq(g.after)}</div>${g.j.sort((a,b)=>a.at-b.at).map(said).join('')}</div>`).join('');
    return `<section><h2>${H(new Date(d.at).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))}</h2><div class="top">${cols}${lines(d)}</div>${prl}${words}${ar}</section>`}).join('');
  const study=R.c&&Object.keys(R.c).length?`<h2>the weekly study</h2><pre>${H(report().split('JOURNAL')[0]+report().split(/\n(?=TO BEGIN|WEEK \d)/).slice(1).join('\n'))}</pre>`:'';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>referent · reflect · ${stamp()}</title>
<style>body{font:15px/1.45 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#111;background:#fff;max-width:560px;margin:0 auto;padding:22px 16px 48px}
h1{font-size:19px;font-weight:600;margin:0}.sub{color:#888;font-size:12px;margin-top:2px}
section{border-top:1px solid #e4e4e4;padding:12px 0 10px;break-inside:avoid}h2{font-size:15px;font-weight:600;margin:0 0 8px}
.top{display:flex;gap:14px;align-items:flex-start}.cols{display:flex;gap:6px;flex:none;width:86px}.cw{display:flex;flex-direction:column;align-items:center}.cw i{font-style:normal;font-size:10px;color:#999;margin-top:2px}
.sw{display:inline-block;width:40px;height:40px;border-radius:4px;border:1px solid #e0e0e0;vertical-align:middle}.sw.s{width:16px;height:16px;border-radius:3px}
.lines{flex:1;min-width:0}.sc{display:grid;grid-template-columns:58px 1fr 62px;align-items:center;gap:4px;font-size:11px;color:#888;line-height:1}.sc .a{text-align:right}.sc svg{width:100%;height:14px}
.pr{font-size:12px;color:#888;margin:8px 0 2px}.ln{font-size:13px;margin:3px 0}.k{color:#888}.f{color:#aaa;font-size:11px}.to{color:#aaa;margin:0 4px}.ar{margin-top:4px}
.key{font-size:11px;color:#999;margin:8px 0 4px}.key svg{width:12px;height:12px;vertical-align:-2px}
pre{white-space:pre-wrap;font:12px/1.4 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#333}</style></head><body>
<h1>referent · reflect</h1><div class="sub">${TRIAL?'a tester run · ':''}${R.joined?'joined '+H(fmt(R.joined))+' · ':''}made ${H(fmt(Date.now()))}</div>
<div class="key"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.4" fill="#fff" stroke="#111" stroke-width="1.5"/></svg> morning &nbsp; <svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="#111"/></svg> evening &nbsp;·&nbsp; recordings travel as their own files</div>
${body||'<p>Nothing kept yet.</p>'}${study}</body></html>`}
/* the files, read once before any share: the report, the recordings, the data */
function files(){let late=false;return Promise.race([allClips().catch(()=>null),new Promise(ok=>setTimeout(()=>{late=true;ok(null)},5000))]).then(cl=>{const rec=[],stuck=cl==null;cl=cl||[];
  cl.forEach(([key,b])=>{if(!b)return;const [c,k]=String(key).split('-');const je=c==='j'&&(R.j||[]).find(e=>String(e.at)===k);if(c==='j'&&!je)return;
    try{rec.push(new File([b],je?jName(je):clipName(c,k,b.type),{type:b.type||'audio/mp4'}))}catch(e){}});
  let rep=null,dat=null;try{rep=new File([reportHTML()],'referent-reflect-'+stamp()+'.html',{type:'text/html'})}catch(e){}
  try{dat=new File([data()],'referent-reflect-data-for-analysis-'+stamp()+'.json',{type:'application/json'})}catch(e){}
  return {rep,rec,dat,stuck}})}
const mb=fs=>{const b=fs.reduce((a,f)=>a+f.size,0);return b<1e6?Math.max(1,Math.round(b/1e3))+' KB':(b/1e6).toFixed(b<1e7?1:0)+' MB'};
/* one share: tries the files; if this phone won't take a file as it is, the same file as plain text, then the words
   alone; and says plainly whether it went, was cancelled, or failed, and why */
function share(fs,say,text){if(!fs.length){say('nothing to send');return}
  if(!navigator.share){say('this browser can’t share. Use “show the report here” below.');return}
  const can=x=>{try{return !!(navigator.canShare&&navigator.canShare(x))}catch(e){return false}};
  let d=null;if(can({files:fs}))d={files:fs};
  else{const alt=fs.map(f=>new File([f],f.name.replace(/\.(html|json)$/,'.txt'),{type:'text/plain'}));if(can({files:alt}))d={files:alt};else if(text)d={text}}
  if(!d){say('this phone won’t share these files. Use “show the report here” below.');return}
  say('opening the share sheet…');
  navigator.share(Object.assign({title:'referent · reflect'},d)).then(()=>say('sent ✓')).catch(e=>say(e&&e.name==='AbortError'?'cancelled. Nothing was lost.':'couldn’t send: '+(e&&(e.name+' '+(e.message||''))||e)))}
/* the report shown here, full screen, so it can always be read, shared or printed from the page itself */
function showReport(back){const w=document.createElement('div');w.id='rsv';
  w.innerHTML='<iframe title="the report"></iframe><button aria-label="close">CLOSE</button>';($('stage')||document.body).appendChild(w);
  w.querySelector('iframe').srcdoc=reportHTML();w.querySelector('button').onclick=()=>{w.remove();back&&back()}}
function sendPage(back){
  show(bar('send',true)+`<div class="rx"><p class="g sm" style="margin-top:8px">getting it ready…</p></div>`,{back});
  files().then(F=>{if(!box.querySelector('.rx')||!box.textContent.includes('getting it ready'))return;
    const row=(a,t,sub,off)=>`<div class="sd${off?' off':''}"><div><b>${t}</b><span class="g sm">${sub}</span></div><button data-a="${a}"${off?' disabled':''}>SEND</button></div><p class="sm st" data-s="${a}"></p>`;
    const n=F.rec.length,big=F.rec.reduce((a,f)=>a+f.size,0)>2e7;
    show(bar('send',true)+`<div class="rx tst" style="bottom:4px"><p class="g sm" style="margin:4px 0 6px">Tap SEND, then choose Mail, Messages or Save to Files. Nothing is deleted.</p>
      ${row('rep','the report','one page to read · '+(F.rep?mb([F.rep]):'–'))}
      ${row('rec','the recordings',n?n+' '+(n>1?'files':'file')+' · '+mb(F.rec)+(big?' · too big for email: use AirDrop or Files':''):F.stuck?'couldn’t be read just now':'none yet',!n)}
      ${row('dat','the data','for analysis, not for reading · '+(F.dat?mb([F.dat]):'–'))}
      <button class="lk" style="padding-left:0;margin-top:10px" data-a="see">show the report here</button></div>`,{back,
      rep:b=>{b.classList.add('tap');share(F.rep?[F.rep]:[],t=>say('rep',t),report())},rec:b=>{b.classList.add('tap');share(F.rec,t=>say('rec',t))},
      dat:b=>{b.classList.add('tap');share(F.dat?[F.dat]:[],t=>say('dat',t),data())},see:()=>showReport()});
    const say=(a,t)=>{const el=box.querySelector(`[data-s="${a}"]`);if(el)el.textContent=t;const b=box.querySelector(`[data-a="${a}"]`);if(b)setTimeout(()=>b.classList.remove('tap'),300)}})}
const send=()=>new Promise(ok=>sendPage(ok)); /* the old way in: a page, back when done */
function flash(t){const p=document.createElement('p');p.className='g sm';p.style.cssText='position:absolute;left:0;right:0;bottom:60px;text-align:center';p.textContent=t;box.appendChild(p);return new Promise(ok=>setTimeout(()=>{p.remove();ok()},1400))}

/* ---- reflect (Kevin, Dec 20): research as its own sign, a saw wave, open from the start. Its page shows a growing
   record, one row per check-in and one circle per question, filled once answered; the button says what's next.
   On the home the sign sits at the bottom with a dot for each check-in ---- */
const ORIGIN='<svg viewBox="-50 -50 100 100" aria-hidden="true">'+[-90,-30,30,90,150,210].map(d=>`<line x1="0" y1="0" x2="${(32*Math.cos(d*Math.PI/180)).toFixed(2)}" y2="${(32*Math.sin(d*Math.PI/180)).toFixed(2)}" stroke="#9a9a9a" stroke-width="5" stroke-linecap="round"/>`).join('')+'</svg>';
const days=()=>CHECKS.filter(c=>hasS(c)||hasV(c));
function tally(c){const r=R.c&&R.c[c]||{},n=(hasS(c)?SCALES.length:0)+(hasV(c)?QS[c].length:0);
  let f=0;if(hasS(c)&&r.scales)f+=r.scales.filter(v=>v!=null).length;
  if(hasV(c))QS[c].forEach(q=>{if((r.voice&&r.voice[q.k])||(r.words&&r.words[q.k]))f++});
  return {n,f,done:!!r.done}}
/* reflect's page (Kevin, Dec 21): like a practice's page. Its name bottom left opens the overview (what reflect is,
   the promise, stop and delete); origin bottom right goes home. In the middle, what there is to do now, or the sign
   when there's nothing; at the bottom, the 8 weeks as circles */
function reflect(cont,auto){cont=cont||close;paintFrame();
  const back=()=>reflect(cont),fr={name:()=>overview(back),out:cont};
  if(!on()){
    show(`<div class="rx" style="top:96px;text-align:center"><span style="display:inline-block;width:56px;height:56px">${SAW()}</span>
      <p class="g" style="margin-top:14px">${studyOn()?'reflect is referent’s research: a small study of attention, in your own words.':'reflect is a qualitative research program.'}</p></div>
      <div class="nb" style="justify-content:center"><button data-a="r">${R.stopped?'TAKE PART AGAIN':'TAKE PART'}</button></div>`,{
      ...fr,r:()=>optIn(back)});return}
  if(!studyOn()){const k=jDue(),sl=slot(),mo=didSlot('morning'),ev=didSlot('evening'),n=(R.j||[]).length;
    const row=`<div class="wk"><span>today:</span><span style="display:flex;gap:6px;margin-left:4px">${ONCE?'':`<i class="${mo?'f':sl==='morning'?'n':''}"></i>`}<i class="${ev?'f':sl==='evening'?'n':''}"></i></span></div>`;
    const acts={...fr,bef:()=>journalRec('before',back),aft:()=>journalRec('after',back),ar:()=>{R.ar=!R.ar;save();back()}};
    const arT=`<button class="lk ar" data-a="ar">before and after witness and flow: ${R.ar?'on':'off'}</button>`;
    if(k){show(`<div class="rx" style="top:0;bottom:96px"><div class="ctr"><p>${JT[k]}</p><p class="g">${esc(JP[k])}</p>
      <button data-a="r" style="margin-top:18px;font-weight:600;letter-spacing:.04em;font-size:15px;min-height:44px;padding:0 12px">BEGIN</button>${auto?'<button class="lk" style="margin-top:8px" data-a="later">later</button>':''}</div></div>${row}${arT}`,{...acts,later:cont,r:()=>measures(()=>journalRec(k,back),back,k)});return}
    show(`<div class="rx" style="top:0;bottom:96px"><div class="ctr"><span style="display:inline-block;width:96px;height:96px">${SAW('#9a9a9a')}</span>
      <p class="g sm" style="margin-top:12px">${ONCE?(sl||ev?'next: tomorrow evening':'next: this evening'):sl==='morning'||(!sl&&!ev)?'next: this evening':'next: tomorrow morning'}${n?' · '+n+(n>1?' entries':' entry'):''}</p></div></div>${row}${arT}`,acts);return}
  const c=todo(),d=dayNow(),next=days().find(x=>!(R.c&&R.c[x]&&R.c[x].done)&&x>d);
  const wk=c>1?(c-1)/7:Math.min(WEEKS,Math.max(1,Math.ceil((d-1)/7)));
  const weeks=`<div class="wk"><span>week ${wk}:</span><span style="display:flex;gap:6px;margin-left:4px">${CHECKS.slice(1).map(x=>`<i class="${R.c&&R.c[x]&&R.c[x].done?'f':x===c?'n':''}"></i>`).join('')}</span></div>`;
  if(c){const r=R.c&&R.c[c],go=r&&r.done?'ANSWER WHAT’S LEFT':r&&r.pos?'CONTINUE':'BEGIN';
    show(`<div class="rx" style="top:0;bottom:56px"><div class="ctr"><p>${label(c)}</p><p class="g">${r&&r.done?gaps(c).length+' left blank':what(c)}</p>
      <button data-a="r" style="margin-top:18px;font-weight:600;letter-spacing:.04em;font-size:15px;min-height:44px;padding:0 12px">${go}</button></div></div>${weeks}`,{...fr,r:()=>checkIn(c,back)});return}
  const end=d>=LAST+WINDOW||!next;
  show(`<div class="rx" style="top:0;bottom:56px"><div class="ctr"><span style="display:inline-block;width:96px;height:96px">${SAW('#9a9a9a')}</span>
    <p class="g sm" style="margin-top:12px">${end?'all 8 weeks are done. Thank you.':'next: '+label(next)+', '+fmt(R.joined+(next-1)*DAY).replace(/, \d{4}$/,'')}</p></div></div>${weeks}`,fr)}
/* the overview, from reflect's name: what it is, the promise, and the ways out */
function overview(back){const any=(R.c&&Object.keys(R.c).length)||(R.j&&R.j.length)||(R.col&&R.col.length)||(R.w&&R.w.length),jm=!studyOn(),lk=(a,t)=>`<button class="lk" style="padding-left:0;margin-top:0" data-a="${a}">${t}</button>`;
  show(bar('reflect',true)+`<div class="rx"><p class="g sm" style="margin-top:6px">${jm?'reflect is a qualitative research program: a few minutes of speaking, a colour and a few quick scales, '+(ONCE?'once a day':'each morning and evening')+', with the time and the day’s practice noted for you.':'reflect is referent’s research: a small study of attention, in your own words. A conversation to begin, then a check-in every week for 8 weeks.'}</p>
    <p class="g sm">Taking part is your choice. You can stop at any time, and delete everything at once. Nothing leaves your phone until you press send.</p>
    <div style="display:flex;gap:16px;margin-top:6px">${on()?lk('stop','stop'):''}${any&&(jm||!on()||dayNow()>=LAST)?lk('send','send'):''}${any?lk('del','delete everything'):''}</div></div>`,{
    back,stop:()=>stop(back,back),send:()=>sendPage(()=>overview(back)),del:()=>wipe(()=>overview(back))})}
/* delete everything at once: every answer and recording on this phone; taking part stays as it was */
function wipe(back){show(bar('delete everything?')+`<div class="rx"><p class="g" style="margin-top:20px">Every answer and recording on this phone is removed, all at once. This can’t be undone.</p></div>`+btns('KEEP','DELETE'),{
  l:back,r:()=>{R.c={};R.j=[];R.col=[];R.w=[];save();clearClips().then(()=>flash('deleted')).then(back)}})}
/* the sign stays at the bottom while a check-in is open, and steps aside on reflect's own page and the other research pages */
function signShown(){const el=$('rhome');if(!el)return;const show=!box.classList.contains('on')||!!curHome;el.classList.toggle('aside',!show)}
/* testers: the tester bar sits low on the screen; lift it just above the sign so they never overlap */
function liftBar(){const t=$('tbar'),el=$('rhome');if(!t||!el)return;t.style.bottom='';if(t.hidden||!t.children.length)return;
  const a=t.getBoundingClientRect(),b=el.getBoundingClientRect();if(b.height&&a.bottom>b.top-6)t.style.bottom=(innerHeight-b.top+6)+'px'}
addEventListener('resize',()=>setTimeout(liftBar,50));
/* the sign on the home: white while there's something to do, grey otherwise */
function paintHome(){const h=$('home');if(!h)return;let el=$('rhome');
  if(!el){el=document.createElement('button');el.id='rhome';el.setAttribute('aria-label','reflect');el.onclick=()=>{if(curHome)curHome();else if(!box.classList.contains('on')){if(R.asked)reflect(close);else optIn(close)}};h.appendChild(el)}
  const c=on()?(studyOn()?todo():jDue()):null; /* white only while there's something to do (Kevin, Dec 20) */
  setTimeout(liftBar,0);
  /* reflect comes first (Kevin, Dec 20): until the opt-in is decided the sign is white and opens it; after, it shows only while taking part */
  el.classList.toggle('off',false); /* always there, so it can always be gone back to (Kevin, Dec 22) */
  el.innerHTML=SAW(c||!R.asked?'#cfcdc8':'#6e6c69')} /* resting: a little brighter than a locked sign (Kevin, Dec 22) */ /* the sign alone, no check-in dots; lit in a soft white, not pure white (Kevin, Dec 21) */

/* ---- developer settings → research: where things stand, and a tester that opens every research page
   (Kevin, Dec 20: "I need to be able to go through all those"). The tester runs on a copy: the real
   choice, answers and recordings are put back afterwards ---- */
function page(){
  const draw=()=>{const c=due(),done=CHECKS.filter(d=>R.c&&R.c[d]&&R.c[d].done);
    show(bar('research',true)+`<div class="rx tst" style="bottom:8px">
      <div class="row"><span>taking part</span><span>${on()?(R.q&&R.s?'spoken and scales':R.q?'spoken questions':'scales'):R.asked?'no':'not asked yet'}</span></div>
      <div class="row"><span>joined</span><span>${R.joined?fmt(R.joined)+' · day '+dayNow():'–'}</span></div>
      <div class="row"><span>done</span><span>${done.length?done.map(label).join(', '):'none'}${c?' · '+label(c)+' due':''}</span></div>
      <button class="ln" data-a="study">weekly questions and scales: ${studyOn()?'on':'off (journal only)'}</button>
      <button class="ln" data-a="meas">colour and quick scales: ${measOn()?'on':'off'}</button>
      <button class="ln" data-a="scw">quick scales: ${scWeek()?'once a week, about the last week':'with each entry, about right now'}</button>
                  <button class="ln" data-a="auto">comes to you, ${ONCE?'once a day':'morning and evening'}: ${measOk()?'on':'off'}</button>
      <button class="ln" data-a="t" data-t="meas">tester: colour and quick scales</button>
      <button class="ln" data-a="change">change</button>
      <button class="ln" data-a="send">send answers</button>
      <span class="ln h">tester: each page as it appears</span>
      <button class="ln" data-a="t" data-t="optin">the opt-in, before the first practice</button>
      <button class="ln" data-a="t" data-t="base">day 1: ratings and the opening interview</button>
      <button class="ln" data-a="t" data-t="8">week 1: the first week</button>
      <button class="ln" data-a="t" data-t="15">week 2: ratings and spoken questions</button>
      <button class="ln" data-a="t" data-t="22">week 3: spoken questions</button>
      <button class="ln" data-a="t" data-t="57">week 8: ratings, spoken, thank you</button>
      <button class="ln" data-a="t" data-t="thanks">thank you and send</button>
      <button class="ln" data-a="t" data-t="stop">stop taking part</button>
      <span class="ln h">tester: the real thing</span>
      <button class="ln" data-a="skip">move to the next check-in</button>
      <button class="ln" data-a="reset">reset research (asks again)</button></div>`,{
      back:close,auto:()=>{R.cfg=Object.assign({},R.cfg,{auto:!measOk()});save();draw()},scw:()=>{R.cfg=Object.assign({},R.cfg,{scw:scWeek()?'entry':'week'});save();draw()},meas:()=>{R.cfg=Object.assign({},R.cfg,{meas:!measOn()});save();draw()},study:()=>{R.cfg=Object.assign({},R.cfg,{study:!studyOn()});save();draw()},change:()=>optIn(draw),send:()=>send().then(draw),t:b=>trial(b.dataset.t,draw),
      skip:()=>{if(!R.joined){flash('not taking part');return}const d=dayNow(),n=CHECKS.find(x=>x>d&&(hasS(x)||hasV(x)));if(!n){flash('no check-ins left');return}
        R.joined-=(n-d)*DAY;later=false;save();box.hidden=true;box.classList.remove('on');if(!offer())draw()},
      reset:()=>{R={};later=false;save();clearClips();draw()}})};
  draw()}
/* a trial run of one page: as someone taking part in both, on day d, with nothing kept */
function trial(t,back){
  const real=R,realLater=later;TRIAL=new Map();
  const c=+t||1;R={asked:Date.now(),q:true,s:true,cfg:{study:true},joined:Date.now()-(c-1)*DAY,c:{}};
  const end=()=>{micOff();TRIAL=null;R=real;later=realLater;back()};
  const after=()=>{const any=Object.values(R.c||{}).some(r=>r.scales&&r.scales.some(v=>v!=null)||r.words&&Object.keys(r.words).length||r.voice&&Object.keys(r.voice).length);if(any&&t!=='57')thanks(end);else end()};
  if(t==='optin'){R={cfg:real.cfg};optIn(end)}
  else if(t==='meas'){R={asked:Date.now(),jn:true,joined:Date.now(),cfg:Object.assign({},real.cfg,{study:false})};measures(()=>thanks(end),end,'morning')}
  else if(t==='base')offerPage(1,after);
  else if(t==='thanks'){R.c={57:{at:Date.now(),day:57,scales:[3,3,4,2,3,2,4],done:true}};thanks(end)}
  else if(t==='stop')stop(end,end);
  else offerPage(c,after)}

window.referentResearch={
  /* as a practice opens: the opt-in once, before the first; true while it's showing */
  around,
  before(cont){if(R.asked)return false;onDone=null;optIn(()=>{close();setTimeout(cont,650)});return true},
  offer,come,page,send,report,reportHTML,reflect:()=>{if(!box.hidden)return;const h=$('home');if(h&&h.classList.contains('away')&&window.referentHome)window.referentHome();reflect(close)},
  reset(){R={};later=false;clearClips();paintHome()}
};
paintHome();
})();
