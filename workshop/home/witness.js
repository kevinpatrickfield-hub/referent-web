/* witness, from field (Kevin, Dec 24): solo · voice · face, in that order, under its name. Solo and face are practices on this phone
   (practice.html, by referentWitnessGo): their names slide sideways near the bottom, and a tap on the one in the middle opens it. Every
   practice is 30 minutes, so no length is shown. The eye is only beside the name: no sign is drawn twice on a page (Kevin).
   Voice is two people, live, each on their own phone. Anyone offers a day, a time and a practice; one other person takes it, and it leaves
   everyone else's list. No names until both are there. Either can say they can't come, and it opens again for the one who's left.
   From 10 minutes before, the page has the way in (witness-voice.js). Times are shown in the phone's own time zone.
   The service is referent-light's droplet (src/witness.js). What leaves the phone: the time and practice offered or taken, and field's
   random id, so your own can be shown back to you; the service keeps only a hash of it.
   In the field test (Dec 25) there's no choosing: witness is two weeks, and its page is that week's one practice, Kevin's introduction to it
   (its talk, in the cup), and the times. FTW below is all of that; ONE=false brings back solo · voice · face and every practice.
   Saved here: the last list the service gave, and which of the three was open (referent-home-meet). */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-meet',COPY=K.split('-')[1],MIN=6e4,LONG=30*MIN,EARLY=10*MIN,POLL=30e3;
const WAYS=['solo','voice','face'];
const SOLO=[['gaze','gaze'],['stream','pour'],['drift','drift'],['ask1','ask'],['echo','echo'],['follow','follow']];
const FACE=[['gazet','gaze'],['notet','name'],['sharet','speak'],['driftt','drift'],['askt','ask'],['echot','echo'],['followt','follow']];
const VOICE=['name','dwell','drift','ask','echo','follow'],SHOW=p=>p==='dwell'?'receive':p,ONE=true,FTW=[['dwell',6,'one speaks, the other receives in silence.<br>then you change places.'],['echo',14,'one speaks, the other says back<br>what they heard, plainly.']]; /* FTW: each week's practice, the number of its talk, and its line; one that has opened stays open */ /* the service knows speak by its first name, dwell (Kevin renamed it Dec 24); with someone it's receive, and speak is only the practice done alone (Kevin, Dec 25) */
let S={way:'voice',times:[],over:'',solo:'ask1',face:'notet'};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const one=()=>{try{return ONE&&window.referentFT()}catch(e){return false}},week=()=>window.referentAllOn()?FTW.length:Math.max(1,Math.min(FTW.length,Math.floor(window.referentFTDay()/7)-6)),mine=()=>one()?FTW.slice(0,week()).map(x=>x[0]):VOICE,way=()=>one()?'voice':S.way; /* week: 1 in the eighth, 2 from the ninth */
let page=null,timer=0,busy=false,said='',at='',see=0,pg=0,skip=false; /* at: '' the list (or the time that's set) · 'offer'; see: the time being looked at; skip: past the one that's set, to the list */
const id=()=>window.referentField.id;

const css=document.createElement('style');css.textContent=`
#ftPage.lp.wt .w{align-self:stretch;margin:-14px -28px 0 -30.5px}#ftPage.wt .w p{margin:0}#ftPage.wt .w .in{margin:0 28px 0 30.5px}
#ftPage.wt .w button{background:none;border:0;font:inherit;color:inherit;cursor:pointer;text-align:left}
#ftPage.wt .ways{display:flex;gap:14px;margin:0 0 0 20.5px}#ftPage.wt .ways button{padding:10px;font-size:15.7px;color:#6c665d;transition:color .4s ease}#ftPage.wt .ways button.on{color:#f6ecda}
#ftPage.wt .rw{display:block;width:100%;height:62px;padding:0!important;line-height:1.4;color:#a79e90!important;transition:color .4s ease}#ftPage.wt .rw.y{color:#f6ecda!important}#ftPage.wt .rw b{display:block;font-weight:400;font-size:16.5px}#ftPage.wt .rw small,#ftPage.wt .gy{font-size:13px;color:#888075}
#ftPage.wt .w .rows{margin-top:16px}#ftPage.wt .do{display:block;padding:11px 14px 11px 0!important;font-size:16px;color:#f6ecda!important;text-decoration:none}#ftPage.wt .do.gy{color:#888075!important;font-size:14.8px}#ftPage.wt .turn{padding:8px 14px 8px 0!important}
#ftPage.wt .big{font-size:23px;color:#f6ecda;line-height:1.4;margin:36px 0 4px!important}#ftPage.wt .hr{font-size:16.5px;color:#f6ecda}#ftPage.wt .who{margin:26px 0 22px!important}
#ftPage.wt .sl{position:relative;height:60px;width:360px;overflow:hidden;touch-action:none;cursor:grab;outline:none}#ftPage.wt .sl span{position:absolute;left:50%;top:0;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;width:110px;margin-left:-55px;color:#6c665d;font-size:16px;line-height:1.25;white-space:nowrap;transition:transform .35s ease,color .35s ease}#ftPage.wt .sl.go span{transition:none}#ftPage.wt .sl span small{font-size:13px}
#ftPage.wt .sl span.on{color:#f6ecda}
#ftPage.wt .one{position:absolute;left:0;top:calc((var(--sh,844px)*.72 - var(--fy,0px)) / var(--k,1))}
#ftPage.wt .now .big{margin-top:0!important}#ftPage.wt .now .gy{line-height:1.55}#ftPage.wt .now .do{margin-top:10px}#ftPage.wt .now+.rows{margin-top:30px}#ftPage.wt .no{padding:0 0 8px}#ftPage.wt .of{margin-top:20px}#ftPage.wt .of .sl{margin-top:22px}#ftPage.wt .of .put{display:block;margin:26px auto 0;padding:12px 24px!important;font-size:18px;color:#f6ecda}#ftPage.wt .of .gy{text-align:center}
@media (max-height:700px){#ftPage.wt .rw{height:54px}#ftPage.wt .of{margin-top:8px}#ftPage.wt .of .sl{margin-top:8px}#ftPage.wt .of .put{margin-top:10px}#ftPage.wt .big{margin-top:20px!important}#ftPage.wt .now+.rows{margin-top:14px}#ftPage.wt .who{margin:14px 0 10px!important}}`;
document.head.appendChild(css);

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(':00','').replace(/\s/g,'');
const day=(t,long)=>{const d=new Date(t);return (d.toLocaleDateString('en-US',{weekday:long?'long':'short'})+', '+d.toLocaleDateString('en-US',{month:'long',day:'numeric'})).toLowerCase()};
const times=()=>S.times.filter(t=>(t.mine||mine().includes(t.practice))&&(t.set?t.word!==S.over&&t.at+LONG+EARLY>Date.now():t.at>Date.now()));
const shown=()=>page&&page.classList.contains('on')&&page.classList.contains('wt');

/* the days and hours one can offer: two weeks, every half hour. A first guess: tomorrow, 7:30 in the evening */
const pickd={d:1,h:39,p:'dwell'};
const days=()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return d});
const when=()=>{const d=days()[pickd.d];d.setHours(Math.floor(pickd.h/2),pickd.h%2*30);return d.getTime()};

/* a line of words that slides sideways, the one in the middle white and larger. cb(i) when it settles; tap(i) on a tap on the middle one */
function slide(el,words,i,gap,cb,tap){let x=i,x0=null,from=0,moved=0,last=-1;const big=1.32,n=words.length;
  el.innerHTML=words.map(w=>`<span>${w}</span>`).join('');const sp=[...el.children];el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-valuemin',1);el.setAttribute('aria-valuemax',n);
  const put=()=>{sp.forEach((s,j)=>{const d=j-x,c=Math.max(0,1-Math.abs(d));s.style.transform=`translateX(${d*gap}px) scale(${1+(big-1)*c})`;s.style.visibility=Math.abs(d)*gap<235?'visible':'hidden'});const m=Math.round(x);if(m!==last){last=m;sp.forEach((s,j)=>s.classList.toggle('on',j===m));el.setAttribute('aria-valuenow',m+1);el.setAttribute('aria-valuetext',sp[m].innerText.replace(/\s+/g,' '))}};
  const to=j=>{x=Math.max(0,Math.min(n-1,j));put();cb(x)};put();
  const k=()=>el.getBoundingClientRect().width/360||1;
  el.addEventListener('pointerdown',e=>{e.stopPropagation();x0=e.clientX;from=x;moved=0;try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{if(x0==null)return;const dx=(e.clientX-x0)/k();moved=Math.max(moved,Math.abs(dx));if(moved>4){el.classList.add('go');x=Math.max(-.35,Math.min(n-.65,from-dx/gap));put()}});
  const end=e=>{if(x0==null)return;x0=null;el.classList.remove('go');if(moved>4){to(Math.round(x));return}if(e.type!=='pointerup')return;const r=el.getBoundingClientRect(),d=Math.round((e.clientX-r.left-r.width/2)/k()/gap);if(!d){if(tap)tap(x)}else to(x+d)};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')to(x-1);else if(e.key==='ArrowRight')to(x+1);else if(e.key==='Enter'&&tap)tap(x)})}

const PER=()=>(innerHeight<700?4:6)-(one()?2:0);
const line2=t=>`${hour(t.at)} · ${esc(SHOW(t.practice))}`;
function draw(force){if(!page||!page.classList.contains('wt'))return;if(window.referentBk)referentBk();const w=page.querySelector('.w'),ts=times();let h=one()?'<div class="ways"></div>':`<div class="ways" role="tablist">${WAYS.map(k=>`<button role="tab" data-w="${k}" aria-selected="${S.way===k}"${S.way===k?' class="on"':''}>${k}</button>`).join('')}</div>`,after=null;
  if(way()!=='voice'){h+='<div class="sl one"></div>';
    after=()=>{const L=S.way==='solo'?SOLO:FACE,way=S.way;slide(w.querySelector('.one'),L.map(x=>x[1]),Math.max(0,L.findIndex(x=>x[0]===S[way])),120,i=>{S[way]=L[i][0];save()},i=>window.referentWitnessGo(way,L[i][0]))}}
  else if(at==='offer'){
    h+=`<div class="of"><p class="in">when could you sit with someone?</p><div class="sl a" aria-label="the day"></div><div class="sl b" aria-label="the time"></div>${mine().length>1?'<div class="sl c" aria-label="the practice"></div>':''}<button class="put" data-a="put">offer</button>${said?`<p class="gy" role="status">${said}</p>`:''}</div>`;
    after=()=>{const q=s=>w.querySelector('.sl.'+s),clear=()=>{if(said){said='';const e=w.querySelector('.of .gy');if(e)e.remove()}};
      slide(q('a'),days().map(d=>`<small>${d.toLocaleDateString('en-US',{weekday:'short'}).toLowerCase()}</small>${d.getDate()}`),pickd.d,72,i=>{pickd.d=i;clear()});
      slide(q('b'),Array.from({length:48},(_,i)=>{const d=new Date(2026,0,1,Math.floor(i/2),i%2*30);return hour(d)}),pickd.h,112,i=>{pickd.h=i;clear()});
      const V=mine();if(!V.includes(pickd.p))pickd.p=V[0];if(q('c'))slide(q('c'),V.map(SHOW),V.indexOf(pickd.p),112,i=>{pickd.p=V[i];clear()})}}
  else{const t=ts.find(x=>x.n===see&&x.mine)||(!skip&&ts.find(x=>x.set&&x.mine));
    if(t){const now=t.set&&Date.now()>t.at-EARLY;
      h+=`<div class="in"><p class="big">${day(t.at,true)}</p><p class="hr">${hour(t.at)} – ${hour(t.at+LONG)} · ${esc(SHOW(t.practice))}</p><p class="gy who">${t.set?'someone will be there.':'no one yet.'}</p>`
        +(now?`<button class="do" data-a="in">come in</button>`:t.set?`<a class="do" href="${SERVER}/witness/calendar.ics?copy=${COPY}&word=${encodeURIComponent(t.word||'')}" target="_blank" rel="noopener">add to your calendar</a>`:'')
        +`<button class="do gy" data-a="cant" data-n="${t.n}">${t.set?'i can’t come':'take it back'}</button><button class="do gy" data-a="list">other times</button>${said?`<p class="gy" role="status">${said}</p>`:''}</div>`}
    else{const per=PER(),ps=Math.max(1,Math.ceil(ts.length/per));pg=Math.min(pg,ps-1);
      if(one()){const [p,l,x]=FTW[week()-1];h+=`<div class="in now"><p class="big">${SHOW(p)}</p><p class="gy">${x}<br>30 minutes, by voice.</p>${window.referentCup&&referentCup.has(l)?'<button class="do" data-a="intro">kevin’s introduction</button>':''}</div>`}
      h+=`<div class="in rows">`+(one()&&!ts.length?'<p class="gy no">no one has offered a time yet.</p>':'')+ts.slice(pg*per,pg*per+per).map(t=>`<button class="rw${t.mine?' y':''}" data-n="${t.n}"><b>${day(t.at)}</b><small>${line2(t)}</small></button>`).join('')
        +(ps>1?`<button class="gy turn" data-a="turn">${pg+1} of ${ps}</button>`:'')+(said?`<p class="gy" role="status">${said}</p>`:'')+'<button class="do" data-a="offer">offer a time</button></div>'}}
  if(!force&&w.dataset.h===h&&w.querySelector('.ways'))return;w.dataset.h=h;w.innerHTML=h;if(after)after()}

const WHY={gone:'someone else just took that one.',busy:'you’re already somewhere then.',past:'that time has passed.',enough:'that’s as many as you can offer at once.'};
function take(j){if(j&&Array.isArray(j.times)){S.times=j.times;save()}}
async function pull(){if(busy)return;try{const r=await fetch(SERVER+'/witness?copy='+COPY+'&id='+id(),{cache:'no-store'});if(!r.ok||busy)return;const j=await r.json();if(busy)return;take(j);if(at!=='offer'&&way()==='voice')draw()}catch(e){}}
async function send(path,b){if(busy)return false;busy=true;said='';let j=null;try{const r=await fetch(SERVER+'/witness/'+path+'?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:id(),...b})});j=await r.json()}catch(e){}
  busy=false;take(j);const ok=!!(j&&j.ok);if(!ok)said=j&&WHY[j.why]||'not kept. no connection? try again.';return ok}
async function act(b){const a=b.dataset.a;
  if(b.dataset.w){S.way=b.dataset.w;save();at='';see=0;skip=false;said='';draw();if(S.way==='voice')pull();return}
  if(a==='intro'){referentCup.hear(FTW[week()-1][1]);return}
  if(a==='offer'){if(one())pickd.p=FTW[week()-1][0];at='offer';said='';draw();return}
  if(a==='turn'){const per=PER();pg=(pg+1)%Math.ceil(times().length/per);draw();return}
  if(a==='list'){see=0;skip=true;said='';draw();return}
  if(a==='in'){const t=times().find(x=>x.set&&x.mine&&(!see||x.n===see));if(t&&t.word)window.referentWitnessVoice.open(t,over=>{if(over){S.over=t.word;save()}see=0;skip=false;pull();draw()});return}
  if(a==='cant'){if(await send('cant',{n:+b.dataset.n})){see=0}draw();return}
  if(a==='put'){const t=when();if(t<=Date.now()){said=WHY.past;draw(1);return}if(await send('offer',{at:t,practice:pickd.p})){at='';skip=true;see=0}draw(1);return}
  const n=+b.dataset.n,t=times().find(x=>x.n===n);if(!t)return;said='';
  if(t.mine){see=n;draw();return}
  b.classList.add('y');if(await send('take',{n}))see=n;draw()}

window.referentWitness={
  open(el){page=el;el.classList.add('wt');said='';at='';see=0;pg=0;skip=false;el.querySelector('.w').dataset.h='';draw();
    if(!el.dataset.wt){el.dataset.wt=1;el.querySelector('.w').addEventListener('click',e=>{if(!el.classList.contains('wt'))return;const b=e.target.closest('button');if(!b)return;e.stopPropagation();act(b)})}
    pull();clearInterval(timer);timer=setInterval(()=>{if(!shown()){clearInterval(timer);return}if(!document.hidden)pull();if(at!=='offer'&&way()==='voice')draw()},POLL)},
  deep:()=>way()==='voice'&&(at==='offer'||!!see),
  back(){if(way()!=='voice'||(at!=='offer'&&!see))return false;at='';see=0;skip=true;said='';draw();return true}, /* the way out steps back from offering, or from one time, to the list first */
  peek:pull};
})();
