/* field guide (Dec 23): what guide.html does. In order: the lessons, this computer's store, the service, the cup, and the pages. */
{
window.referentFT=window.referentFT||(()=>true); /* the guide is for the field test: its signs are the field test's (become's two lines) */
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const WORDS='referent-workshop-speak'; /* the words only Kevin knows, checked by the service; the same as speak.html's */
const DB='referent-workshop-talks',CUR='referent-workshop-talks-open',COPY=DB.split('-')[1]; /* home or workshop: each copy of the app has its own talks */
const RATE=24000,FULL=600,LONGEST=44*60,PART=240000; /* a full cup is 10 minutes; a part is what's sent at once, 10 seconds */
/* the lessons by number. A recording is saved, here and on the service, under its number, so a number never changes what it means.
   WEEKS is the order they show in: one stage a week for 12 weeks (Kevin, Dec 24); to change the order, only WEEKS changes. wonder is dwell
   now, under wonder's number; name (9), droplet (10), stream (11), dream (12) and taste (13, the closing talk; quale until Dec 24) are new;
   wonder has four weeks (Kevin, Dec 26), a talk for each: name, speak (5), receive (6; one speaks, the other receives in silence), then echo (14); flow comes after. Droplet left the lessons: it's its own thing, every
   other Sunday. If something was recorded under 10, it still shows, last;
   open, the old last week, only shows if something was recorded for it */
const NAMES=referentCupWater.NAMES,WEEKS=[1,2,3,4,9,5,6,14,7,12,11,13],OLD=[10,8];let ORDER=WEEKS;
const TALK='cup'; /* the talks' sign: a cup (Kevin, Dec 23); the drop is only for live Sundays */
const INK='#6b3322'; /* ink on paper: guide.html's --ink */
const TUFT=referentSign.svg('field',INK); /* from signs.js */ /* home's own (FT_FIELD) */
const DRAWN=referentCupWater.DRAWN,FLOWER=`<svg viewBox="-50 -50 100 100" aria-hidden="true">${referentSign.academy(INK,0,.85)}</svg>`,svg=n=>n==='tuft'?TUFT:DRAWN[n]==='quale'?FLOWER:referentSign.svg(DRAWN[n]||n,INK);
const sign=(n,done)=>{if(DRAWN[n]==='quale')return done?FLOWER.replace(/fill="none"/g,`fill="${INK}"`):FLOWER;const d=referentSign.day(DRAWN[n]||n,INK,done);return d?`<svg viewBox="-50 -50 100 100" aria-hidden="true">${d}</svg>`:svg(n)}; /* a lesson's sign as home draws it (Dec 24); flow and open have only one */
/* every sign is sized by how big it looks, not by its box (signs.js, fit), so a wide low one like name is never smaller than the rest */
const fit=el=>{el.querySelectorAll('i.sg>svg').forEach(x=>referentSign.fit(x));deal(el)};
/* on a phone nothing scrolls (Kevin, Dec 24): a list longer than the screen is dealt out in pages, whole lines only, turned by a swipe or by touching "1 of 3" at the bottom right.
   A heading stays with the line under it. While something is being written only that shows, at the top, clear of the keyboard. One line longer than a whole screen is the only thing that still scrolls */
const PHONE=matchMedia('(max-width:620px)'),AT={};
function deal(el){const lists=[...el.querySelectorAll('.list')];el.classList.remove('tall');if(!lists.length||!el.id)return;let b=el.querySelector('.pg');const its=lists.flatMap(l=>[...l.children]);
  its.concat(lists).forEach(e=>{e.style.display='';e.style.marginTop=''});if(!PHONE.matches){if(b)b.classList.remove('on');return}
  el.scrollTop=0;const groups=[];its.forEach((e,i)=>{const p=its[i-1];if(p&&p.tagName==='H4'&&p.parentNode===e.parentNode)groups[groups.length-1].push(e);else groups.push([e])});
  const form=el.querySelector('.list form.ln'),first=its[0]&&its[0].getBoundingClientRect().top,foot=el.querySelector('.add')||el.querySelector('.bl'),end=(foot?foot.getBoundingClientRect().top:innerHeight)-first;
  let pages=[[]];if(form)pages=[groups.filter(g=>g.some(e=>e===form||e.contains(form)))];
  else{let from=first;for(const g of groups){const t=g[0].getBoundingClientRect().top,z=g[g.length-1].getBoundingClientRect().bottom;if(pages[pages.length-1].length&&z-from>end){pages.push([]);from=t}pages[pages.length-1].push(g)}}
  const n=pages.length,i=AT[el.id]=Math.max(0,Math.min(n-1,AT[el.id]||0)),on=new Set(pages[i].flat());
  its.forEach(e=>{if(!on.has(e))e.style.display='none'});lists.forEach(l=>{if([...l.children].every(e=>!on.has(e)))l.style.display='none'});
  const f=pages[i][0];if(f){f[0].style.marginTop='0';f[0].parentNode.style.marginTop='0';if(!form&&f[f.length-1].getBoundingClientRect().bottom-first>end)el.classList.add('tall')}
  if(!b){b=document.createElement('button');b.className='br pg';el.append(b)}b.classList.toggle('on',n>1);b.textContent=(i+1)+' of '+n;b.onclick=()=>{AT[el.id]=(i+1)%n;deal(el)};el.turn=d=>{const k=i+d;if(k>=0&&k<n){AT[el.id]=k;deal(el)}}}
{let x=0,y=0;addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x,s=document.querySelector('section.on');if(PHONE.matches&&s&&s.turn&&Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(t.clientY-y))s.turn(dx<0?1:-1)},{passive:true});
  addEventListener('resize',()=>{const s=document.querySelector('section.on');if(s&&!(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)))deal(s)})}
const head=(n,l,it)=>`<div class="hd"><i class="sg">${n==='witness'?sign(n):svg(n)}</i><h1>${l}</h1>${it?`<p>${it}</p>`:''}</div>`; /* a page's title: its sign, large, beside its name */
const $=s=>document.querySelector(s),R=s=>$('#rec '+s),mmss=x=>{x=Math.max(0,Math.floor(x+.001));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const named=k=>new Date(k+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toLowerCase();
const when=t=>{const d=new Date(t),n=new Date(),h=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(' ','');return (d.toDateString()===n.toDateString()?'today':d.toLocaleDateString('en-US',{month:'long',day:'numeric'}).toLowerCase())+', '+h};

/* ---- kept on this computer: takes {id, lesson, made, samples, n, day, sent, up, instead, back}, and their sound, a second at a time.
   day: the Sunday chosen; sent: the Sunday the service has it on; up: how many parts have arrived there ---- */
let db=null,T=[];
const open=()=>new Promise((ok,no)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>{q.result.createObjectStore('takes',{keyPath:'id'});q.result.createObjectStore('parts',{keyPath:['take','n']})};q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();ok(q.result)};q.onerror=()=>no(q.error)});
const tx=(mode,fn)=>new Promise((ok,no)=>{if(!db)return no(new Error('no store'));let r;const t=db.transaction(['takes','parts'],mode);t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error);r=fn(t.objectStore('takes'),t.objectStore('parts'))});
const range=id=>IDBKeyRange.bound([id,0],[id,Infinity]);
const plain=t=>{const {away,note,again,...o}=t;return o};
const save=t=>t.away?Promise.resolve():tx('readwrite',a=>a.put(plain(t))).catch(()=>{});
const sound=async t=>{const a=db?await tx('readonly',(a,b)=>b.getAll(range(t.id))):[],more=unsaved.filter(x=>x.take===t.id&&!a.some(y=>y.n===x.n));return a.concat(more).sort((x,y)=>x.n-y.n).map(x=>x.bytes)};
async function remove(t){T=T.filter(x=>x!==t);if(cur===t)cur=null;await tx('readwrite',(a,b)=>{a.delete(t.id);b.delete(range(t.id))}).catch(()=>{})}

/* ---- the service ---- */
let words='',list=null,off=0,going=false,again=0,delay=5000,trouble='',pct=0;try{words=localStorage.getItem(WORDS)||''}catch(e){}
const now=()=>Date.now()+off;
async function ask(path,o){const r=await fetch(SERVER+path+(path.includes('?')?'&':'?')+'copy='+COPY,{cache:'no-store',...o,headers:{Authorization:'Bearer '+encodeURIComponent(words),...(o&&o.headers)}});
  if(r.status===403){words='';try{localStorage.removeItem(WORDS)}catch(e){}throw {words:true}}if(r.status===429||r.status>=500)throw {wait:true};const j=await r.json();if(j.now)off=j.now-Date.now();if(j.set){list=j;reconcile()}return j}
const post=(path,b)=>ask(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
/* the service has the last word on what is set: a talk taken back from another computer is no longer set here, and one recorded on another shows */
function reconcile(){T=T.filter(t=>!t.away);for(const t of T){const s=list.set.find(x=>x.take===t.id);if(s&&t.sent!==s.day){if(!t.sent){if(!t.day)t.back=true}else if(t.day===t.sent)t.day=s.day;t.sent=s.day;save(t)}else if(!s&&t.sent){if(t.day===t.sent)t.day=null;t.sent=null;t.back=false;t.up=0;save(t)}}
  for(const s of list.set)if(!T.some(t=>t.id===s.take))T.push({id:s.take,lesson:s.lesson,made:0,samples:s.samples,parts:s.parts,day:s.day,sent:s.day,away:true})}
const pending=()=>T.filter(t=>t.back||(t.day&&t.day!==t.sent));
/* sends what is waiting, one thing at a time, and tries again by itself until it's done */
async function sync(){if(going)return;clearTimeout(again);going=true;trouble='';
  try{if(words&&!list)await ask('/talks');
    for(let t;(t=pending()[0]);){if(!words)throw {words:true};
      if(t.back){await post('/talks/unset',{take:t.id});t.back=false;t.sent=null;t.up=0;await save(t);if(t.away){T=T.filter(x=>x!==t);if(cur===t)cur=best(lesson)||null}show();continue}
      const day=t.day;if(!t.sent)await send(t);if(t.back||t.day!==day)continue;
      const old=t.instead&&T.find(x=>x.id===t.instead),j=await post('/talks/set',{take:t.id,day,lesson:t.lesson,parts:t.away?t.parts:Math.ceil(t.samples/PART),samples:t.samples,instead:t.instead||undefined});
      if(j.ok){t.sent=day;t.instead=null;if(old&&old.away)T=T.filter(x=>x!==old);await save(t)}
      else if(j.why==='missing'&&!t.again){t.up=0;t.again=1}
      else if(t.day===day){t.day=t.sent||null;t.instead=null;t.note={taken:'that sunday has a talk already. keep it again for the next one.',past:'that sunday has begun. keep it again for the next one.',out:'it’s out already, so its sunday can’t change.'}[j.why]||'it didn’t arrive whole. keep it again.';await save(t)}
      show()}
    delay=5000}
  catch(e){trouble=e&&e.words?'words':e&&e.short?'short':'away';if(trouble==='away'){again=setTimeout(sync,e&&e.wait?1700:delay);delay=Math.min(60000,delay*2)}}
  going=false;show();if(!trouble&&pending().length)again=setTimeout(sync,300)}
async function send(t){const b=join(await sound(t));if(b.length!==t.samples)throw {short:true};
  for(let n=t.up||0;n*PART<b.length;n++){pct=Math.round(n*PART/b.length*100);line();const j=await ask('/talks/part?take='+t.id+'&n='+n,{method:'POST',body:b.slice(n*PART,(n+1)*PART)});if(!j.ok)throw {wait:true};t.up=n+1;save(t);if(!t.day)return}}
const join=a=>{const b=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let o=0;for(const x of a){b.set(x,o);o+=x.length}return b};
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&words){if(!pending().length)list=null;sync()}});

/* the Sundays: from the service, or worked out here until it answers */
function sundays(){if(list)return list.sundays.filter(s=>s.at>now()).map(s=>s.key);const a=[],d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+((7-d.getDay())%7||(new Date().getHours()<18?0:7)));for(let i=0;i<12;i++){a.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'));d.setDate(d.getDate()+7)}return a}
const free=t=>sundays().filter(k=>!T.some(x=>x!==t&&(x.day===k||x.sent===k)));
const isOut=t=>!!t.sent&&(list?(list.set.find(x=>x.take===t.id)||{at:1/0}).at<=now():Date.parse(t.sent+'T18:00:00')<=now());

/* ---- the cup (cupwater.js): it fills as you speak ---- */
const C=referentCupWater(R('canvas'),{paper:true});let shown=0,dim=0,last=0;
function frame(n){requestAnimationFrame(frame);if(page!=='rec')return;const dt=Math.min(.05,(n-last)/1000||0);last=n;
  const l=s==='rec'&&cap?Math.min(1.2,cap.level()*9):s==='play'&&P?P.level():0;
  const len=cur?cur.samples/RATE:0,share=Math.min(1,len/FULL),kept=cur&&cur.day,want=!cur?0:s==='play'?(kept?1:share)*Math.max(0,1-heard()/Math.max(1,cur.samples)):kept&&s==='rest'?1:share;
  shown+=(want-shown)*(1-Math.exp(-dt/(s==='rest'||!cur?.7:.18)));dim*=Math.exp(-dt/.5);
  C.draw(shown>.997?1:shown,l,dt,{dim});
  const w=s==='play'?mmss((cur.samples-heard())/RATE):cur&&(cur.samples||s==='rec')?mmss(len):'';if(R('.time').textContent!==w)R('.time').textContent=w}

/* ---- recording: every second is written down here before anything else happens to it ---- */
let page='',lesson=0,cur=null,s='rest',cap=null,P=null,wl=null,redo=null,bits=[],unsaved=[],lost=false,heardAt=0,busy=false,note='';
let writing=Promise.resolve();
function flush(){const t=cur;if(t&&bits.length){unsaved.push({take:t.id,n:t.n++,bytes:join(bits)});bits=[]}
  return writing=writing.then(write)} /* one at a time, and never over a second that's already there */
async function write(){if(!unsaved.length)return;const u=unsaved.slice(),of=T.filter(t=>u.some(x=>x.take===t.id));try{await tx('readwrite',(a,p)=>{u.forEach(x=>p.add(x));of.forEach(t=>a.put(plain(t)))});unsaved=unsaved.filter(x=>!u.includes(x));if(lost){lost=false;line()}}catch(e){if(!lost){lost=true;line()}}}
async function record(){if(busy||cap)return;busy=true;if(P){P.close();P=null}note='';
  const m=await referentSign.micOr({what:{audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}},back:'not now'});if(!m.st){busy=false;return}
  if(cur&&db)try{const id=cur.id,[a,k]=await Promise.all([tx('readonly',a=>a.get(id)),tx('readonly',(a,b)=>b.getAllKeys(range(id)))]);if(a&&!unsaved.length){cur.samples=a.samples;cur.n=k.length?k[k.length-1][1]+1:0}}catch(e){} /* going on: after everything already here, never over it */
  const L=lesson;let c;try{c=await referentVoice.capture(m.st,b=>{if(cap!==c||!c)return;heardAt=Date.now();cur.samples+=b.length;bits.push(b);if(bits.length>=10)flush();if(cur.samples/RATE>=LONGEST){rest();note='that’s as long as one talk can be. it’s all here.';show()}})}catch(e){m.st.getTracks().forEach(t=>t.stop());busy=false;note='the microphone didn’t start. try again.';show();return}
  busy=false;if(page!=='rec'||lesson!==L){c.stop();return}
  if(!cur){cur={id:[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join(''),lesson,made:Date.now(),samples:0,n:0,day:null,sent:null,up:0,instead:redo};redo=null;T.push(cur);remember()}
  cur.up=0;heardAt=Date.now();cap=c;s='rec';m.st.getAudioTracks()[0].addEventListener('ended',()=>{if(cap===c)rest('the microphone stopped. what you said is here.')});
  try{wl=await navigator.wakeLock.request('screen')}catch(e){}try{navigator.storage.persist()}catch(e){}show()}
function rest(why){if(cap){const c=cap;cap=null;c.stop();if(wl){wl.release().catch(()=>{});wl=null}flush().then(show);if(cur&&!cur.samples){const t=cur;cur=null;redo=t.instead;remove(t)}}if(P){P.close();P=null}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}s='rest';if(why)note=why;show()}
setInterval(()=>{if(cap&&Date.now()-heardAt>4000)rest('the microphone went quiet. what you said is here.');if(unsaved.length&&!cap)flush()},1000);
addEventListener('pagehide',()=>{if(cap)flush()});addEventListener('beforeunload',e=>{if(cap||unsaved.length)e.preventDefault()});

/* listening back, as they will hear it: from the full cup down */
let fed=0;const heard=()=>P?Math.max(0,fed-P.ahead()*RATE):0;
async function listen(){const t=cur;if(!t||s!=='rest')return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}const p=P=referentVoice.player();fed=0;s='play';note='';show();let k=0;
  const all=t.away?null:await sound(t).catch(()=>[]);
  const next=async()=>{if(all)return all[k++];if(k*PART>=t.samples)return;const r=await fetch(SERVER+'/talks/hear/'+t.id+'/'+k,{cache:'no-store',headers:{Authorization:'Bearer '+encodeURIComponent(words)}});if(!r.ok)throw r;k++;return new Uint8Array(await r.arrayBuffer())};
  try{for(;;){if(P!==p)return;if(p.ahead()>4){await new Promise(z=>setTimeout(z,200));continue}const b=await next();if(P!==p)return;if(!b)break;for(let i=0;i<b.length;i+=RATE){const q=b.subarray(i,i+RATE);p.push(q,.15);fed+=q.length}}
    while(P===p&&p.ahead()>.05)await new Promise(z=>setTimeout(z,100));if(P===p)rest()}
  catch(e){if(P===p)rest('can’t reach it right now.')}}

/* ---- what each word does ---- */
function keep(){const t=cur,f=free(t),old=t.instead&&T.find(x=>x.id===t.instead);note='';t.note='';t.again=0;
  if(old&&old.day&&!isOut(old)){t.day=old.day;if(old.sent!==old.day)t.instead=null;old.day=null;if(old.sent&&old.sent!==t.day)old.back=true;save(old)}
  else{t.instead=null;t.day=f[0]||null}
  save(t);show();sync()}
const ACT={go:record,listen,stop:()=>rest(),keep,
  over(){redo=cur.instead;cur=null;note='the last one is still here, below.';show()},
  day(){const f=free(cur).filter(k=>k!==cur.day),i=f.findIndex(k=>k>cur.day);cur.day=f[i<0?0:i]||cur.day;save(cur);show();clearTimeout(again);again=setTimeout(sync,900)}, /* a moment, in case it's pressed again */
  redo(){redo=isOut(cur)?null:cur.id;cur=null;note='';show()},
  back(){const t=cur,old=t.instead&&T.find(x=>x.id===t.instead);if(old&&old.sent&&!old.day){old.day=old.sent;save(old)} /* the one it was going to replace stays */
    t.instead=null;if(t.sent)t.back=true;t.up=0;t.day=null;note='';save(t);show();sync()}};
const B=(a,l,w)=>`<button data-a="${a}"${w?' class="w"':''}>${l}</button>`;
function set(el,html){if(el.dataset.h===html)return;el.dataset.h=html;clearTimeout(el.t);const put=()=>{el.innerHTML=html;el.style.opacity=1;el.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();ACT[b.dataset.a]()});const f=el.querySelector('form');if(f)f.onsubmit=e=>{e.preventDefault();words=f.elements[0].value.trim();if(!words)return;try{localStorage.setItem(WORDS,words)}catch(x){}tried=true;sync()}};
  if(!el.innerHTML){put();return}el.style.opacity=0;el.t=setTimeout(put,260)}
let tried=false;const MOUSE=matchMedia('(hover:hover) and (pointer:fine)').matches;
function line(){if(page!=='rec')return;let x='';const t=cur;
  if(lost)x='this isn’t being saved on this computer. leave the page open.';
  else if(s==='rec')x='press again to rest';else if(s==='play')x=t.day?'as they will hear it':'';
  else if(note||(t&&t.note))x=note||t.note;
  else if(!t)x=(MOUSE?'press space, or click anywhere, and speak':'touch anywhere, and speak');
  else if(t.back)x=trouble==='away'?'it comes back when the service can be reached.':'taking it back';
  else if(t.day&&trouble==='short')x='some of this can’t be read back on this computer. listen to it before you count on it.';
  else if(t.day)x=isOut(t)?'it’s out, since '+named(t.sent):t.sent===t.day?named(t.day):named(t.day)+(trouble==='words'?'':trouble==='away'?'<br>it’s safe here, and goes when the service can be reached.':' · on its way'+(pct&&!t.sent?', '+pct+'%':''));
  set(R('.say'),x)}
function setTop(){const e=R('.top'),l=NAMES[lesson];C.face(lesson);if(e.dataset.h===l)return;e.dataset.h=l;e.textContent=l;e.style.opacity=1} /* its sign is on the cup, and only there (Kevin, Dec 24) */
function show(){ORDER=WEEKS.concat(OLD.filter(i=>of(i).length));if(page==='home')home();if(page==='field')field();if(page==='reflect'&&window.guideReflect)guideReflect.draw();if(page==='stream'&&window.guideStream)guideStream.draw();if(page==='droplet'&&window.guideDroplet)guideDroplet.draw();if(page==='witness'&&window.guideWitness)guideWitness.draw();if(page==='self'&&window.guideSelf)guideSelf.draw();if(page==='incense'&&window.guideIncense)guideIncense.draw();if(page==='talks')talks();if(page==='takes')takes();if(page!=='rec')return;const t=cur,need=t&&trouble==='words'&&(t.day!==t.sent||t.back),out=t&&isOut(t);
  setTop(t);line();
  set(R('.acts'),s==='rec'?'':s==='play'?B('stop','stop'):!t?'':need?`<form><input type="password" autocomplete="current-password" placeholder="${tried?'those aren’t the words':'your words'}" aria-label="your words"></form>`:t.back?'':
    t.day?(B('listen','listen')+(out?'':B('day','another sunday'))+B('redo','record it again')+B('back','take it back')):B('go','go on')+B('listen','listen')+B('over','start over')+B('keep','keep it for a sunday',1));
  const o=T.filter(x=>x.lesson===lesson&&x!==t),b=R('.br');b.hidden=!o.length||s!=='rest';b.textContent=o.length===1?'1 other take':o.length+' other takes'}
R('.br').onclick=e=>{e.stopPropagation();go('takes')};R('.bl').onclick=e=>{e.stopPropagation();if(s!=='rest')rest();remember();go('talks')};
const press=()=>{if(s==='rec')rest();else if(s==='rest'&&!cur)record()};
$('#rec').onclick=e=>{if(e.target.closest('button,form'))return;if(C.on(e.clientX,e.clientY)){dim=1;return}press()}; /* the sign is never the button: touching it only dims it */
addEventListener('keydown',e=>{if(document.querySelector('.micHelp')||/^(BUTTON|INPUT)$/.test(e.target.tagName)&&e.code!=='Escape')return;if(e.code==='Escape'){({rec:()=>R('.bl').click(),talks:()=>go('home'),takes:()=>go('rec'),field:()=>go('home'),reflect:()=>{if(!document.querySelector('#reflect form.ln'))go('field')},stream:()=>go('field'),droplet:()=>guideDroplet.back(),live:()=>guideLive.back(),witness:()=>go('field'),self:()=>guideSelf.back(),incense:()=>go('home')}[page]||(()=>{}))();return}
  if(e.code!=='Space'||page!=='rec')return;e.preventDefault();if(e.repeat)return;if(s==='rest'&&cur&&!cur.day&&!cur.back)record();else press()});
function remember(){try{const o=JSON.parse(localStorage.getItem(CUR))||{};o[lesson]=cur?cur.id:'';localStorage.setItem(CUR,JSON.stringify(o))}catch(e){}}

/* ---- the pages ---- */
/* the word at the bottom left says where it goes (Kevin, Dec 25: home, not back): home, the guide's first page; field, cup or drop, the page this one came from */
/* reflect's questions and notes live in guide-reflect.js; it reaches the words and the service through this */
const incenseNote=()=>{const g=window.guideIncense;if(!g)return '';g.peek();return g.note()};
const witnessNote=()=>{const g=window.guideWitness;if(!g)return '';g.peek();return g.note()};
const dropletNote=()=>{const g=window.guideDroplet;if(!g)return '';g.peek();return g.note()};
const streamNote=()=>{const g=window.guideStream;if(!g)return '';g.peek();return g.note()};
const reflectNote=()=>{const g=window.guideReflect;if(!g)return '';g.peek();const n=g.waiting();return n==null?'':n?n+(n===1?' question':' questions'):''};
window.guideAPI={ask:(p,o)=>ask(p,o),hasWords:()=>!!words,setWords:w=>{words=w;try{localStorage.setItem(WORDS,w)}catch(e){}},go:p=>go(p),at:()=>page,home:()=>{if(page==='home')home();if(page==='field')field()},svg,sign,head,fit,server:SERVER,words:()=>words,auth:()=>({Authorization:'Bearer '+encodeURIComponent(words)})};
function go(p){page=p;AT[p]=0;document.querySelectorAll('section').forEach(x=>x.classList.toggle('on',x.id===p));if(document.activeElement)document.activeElement.blur();show()}
const of=n=>T.filter(t=>t.lesson===n&&(t.samples||t.away)),best=n=>of(n).find(t=>t.day)||of(n).sort((a,b)=>b.made-a.made)[0];
function home(){const n=WEEKS.filter(i=>of(i).some(t=>t.day)).length,r=WEEKS.filter(i=>of(i).length).length;
  const x=[['incense','incense','incense',incenseNote(),1],['talks',TALK,'cup',n?n+' of '+WEEKS.length+' set':r?r+' of '+WEEKS.length+' recorded':'',1],['field','tuft','field',reflectNote(),1]];
  $('#home').innerHTML=x.map(([k,g,l,m,on])=>`<button class="s" data-k="${k}" aria-label="${m?l+', '+m:l}"${on?'':' disabled'}><i class="sg">${svg(g)}</i><span>${m}</span></button>`).join('');fit($('#home')); /* one row, the signs alone, standing on the same line (Kevin, Dec 25); each page says its name */
  $('#home [data-k=incense]').onclick=()=>go('incense');$('#home [data-k=talks]').onclick=()=>go('talks');$('#home [data-k=field]').onclick=()=>go('field')}
/* field: where we meet (Kevin, Dec 24). The same four as the phone's field, in its order, and one that's only here: with yourself. droplet and stream are numbered; the service counts */
function field(){const no=window.guideStream&&guideStream.no&&guideStream.no(),dn=window.guideDroplet&&guideDroplet.no(),x=[['reflect','reflect','reflect',reflectNote(),1],['droplet','droplet','drop'+(dn?' no.'+dn:''),dropletNote(),1],['witness','droplet','with one other',witnessNote(),1] /* the times people offer each other, on drop's page in the app (Dec 26) */,['self','witness','with yourself','',1] /* on this computer's camera (Dec 28) */,['stream','stream','stream'+(no?' no.'+no:''),streamNote(),1]];
  const h=head('tuft','field','where we meet.')+'<div class="col">'+x.map(([k,g,l,m,on])=>`<button class="f" data-k="${k}"${on?'':' disabled'}><i class="sg">${sign(g)}</i><b>${l}</b><span>${m}</span></button>`).join('')+'</div><button class="bl">home</button>',el=$('#field');
  if(el.h===h)return;el.h=h;el.innerHTML=h;fit(el); /* drawn again only when something changed, so a sign never flickers */
  $('#field .bl').onclick=()=>go('home');document.querySelectorAll('#field .f').forEach(b=>b.onclick=()=>go(b.dataset.k))}
function talks(){$('#talks').innerHTML=head(TALK,'cup')+'<div class="grid">'+ORDER.map((id,i)=>{const t=best(id),l=NAMES[id];const w=OLD.includes(id)?l:'week '+(i+1);return `<button class="wk${t?' got':''}" data-n="${id}" aria-label="${w}, ${l}${!t?'':t.day?', '+named(t.day):', recorded'}"><i class="sg">${sign(l,!!(t&&t.day))}</i>${w}</button>`}).join('')+'</div><button class="bl">home</button>';fit($('#talks'));
  $('#talks .bl').onclick=()=>go('home');document.querySelectorAll('#talks .wk').forEach(b=>b.onclick=()=>pick(+b.dataset.n))}
function pick(n,t){lesson=n;note='';redo=null;s='rest';let o={};try{o=JSON.parse(localStorage.getItem(CUR))||{}}catch(e){}cur=t||of(n).find(x=>x.id===o[n])||best(n)||null;shown=0;['.top','.say','.acts','.time'].forEach(q=>{const e=R(q);clearTimeout(e.t);e.innerHTML='';e.dataset.h='';e.style.opacity=1});remember();go('rec');if(words)sync()}
let sure='';
function takes(){const a=of(lesson).sort((x,y)=>y.made-x.made);$('#takes').innerHTML='<div class="list">'+a.map(t=>`<div class="row${t.day?' set':''}"><button data-t="${t.id}">${t.made?when(t.made):'on another computer'} · ${mmss(t.samples/RATE)}</button><span>${t.day?named(t.day):t.back||t.sent?'':`<button data-x="${t.id}">${sure===t.id?'press again to delete it':'delete'}</button>`}</span></div>`).join('')+'</div><button class="bl">'+NAMES[lesson]+'</button>';
  deal($('#takes'));$('#takes .bl').onclick=()=>go('rec');document.querySelectorAll('#takes [data-t]').forEach(b=>b.onclick=()=>pick(lesson,T.find(t=>t.id===b.dataset.t)));
  document.querySelectorAll('#takes [data-x]').forEach(b=>b.onclick=async()=>{const t=T.find(x=>x.id===b.dataset.x);if(sure!==t.id){sure=t.id;takes();setTimeout(()=>{if(sure===t.id){sure='';if(page==='takes')takes()}},3000);return}sure='';await remove(t);remember();of(lesson).length?takes():go('rec')})}

(async()=>{try{db=await open();T=(await tx('readonly',a=>a.getAll())).filter(t=>t.samples)}catch(e){lost=true}
  const on=words&&window.guideLive&&guideLive.left();if(on)guideLive.open(on,true);else go(location.hash==='#field'?'field':'home');if(location.hash)history.replaceState(null,'',location.pathname+location.search);requestAnimationFrame(frame); /* #field: back from droplet's page */if(words||pending().length)sync()})();
}
