/* times: the ones people offer each other, on drop's page, under Kevin's (Kevin, Dec 26: "drops should hold both kinds of time"; it was
   behind "find someone", in witness). By voice: two people, live, each on their own phone. Anyone offers a day, a time and one of wonder's
   practices; one other person joins, and it leaves everyone else's list. Each gives a first name once (Kevin, Dec 26), for the other to see and for the
   turns; the list itself has none. Either can add a Google Meet link, up to 10 minutes before (Kevin, Dec 26): they talk in Meet, and the phones
   keep the time. The list says only "video"; the link goes to the two of them. Either can say they can't come, and it
   opens again for the one who's left. From 10 minutes before, there's the way in (witness-voice.js). Times are in the phone's own time zone.
   They show once wonder is open, and only the practices open in it can be offered or joined.
   The service is referent-light's droplet (src/witness.js). What leaves the phone: the time and practice offered or taken, your first name, a Meet link if you add one, and field's
   random id, so your own can be shown back to you; the service keeps only a hash of it.
   Saved here: the last list the service gave (referent-home-meet, shared with witness.js), and your first name (referent-home-pair, shared with witness-voice.js).
   drop.js makes the place for it (.ot) and calls draw; deep(): on a page of its own, one time or offering one; back() leaves that */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-meet',COPY=K.split('-')[1],MIN=6e4,LONG=30*MIN,EARLY=10*MIN,POLL=30e3;
/* the service knows speak by its first name, dwell (Kevin renamed it Dec 24); with someone it's receive */
const VOICE=['name','dwell','drift','ask','echo','follow'],SHOW=p=>p==='dwell'?'receive':p;
const read=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
let S={times:[],over:''};{const j=read();if(Array.isArray(j.times))S.times=j.times;if(j.over)S.over=j.over}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(Object.assign(read(),{times:S.times,over:S.over})))}catch(e){}};
const on=()=>{try{return !!window.referentFieldState('witness')}catch(e){return false}};
const can=()=>{let o=[];try{o=window.referentWonderOpen()}catch(e){}return VOICE.filter(p=>o.includes(p==='dwell'?'speak':p))};
let page=null,timer=0,busy=false,said='',at='',see=0,pg=0,told=()=>{},then=null,typed='',went=0; /* at: '' the list, 'offer' offering, 'name' or 'link' typing one; then: what the name was asked for; went: the time whose Meet was opened on this phone; see: the time being looked at; told: home's corner word, when the page changes */
const id=()=>window.referentField.id;
const PAIR='referent-workshop-pair',pair=()=>{try{return JSON.parse(localStorage.getItem(PAIR))||{}}catch(e){return {}}},myName=()=>String(pair().name||'');
/* the Meet address in whatever was pasted (Google's own invitation has more around it), or '' */
const meetIn=x=>{const m=/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})(?![a-z-])/i.exec(x)||/^\s*([a-z]{3}-[a-z]{4}-[a-z]{3})\s*$/i.exec(x);return m?'https://meet.google.com/'+m[1].toLowerCase():''};

const css=document.createElement('style');css.textContent=`
#ftPage.dp .w .ot button{display:block;margin:0;padding:0;font-size:17px;color:#f4dfba;text-align:left}
#ftPage.dp .w .ot .rw{display:flex;align-items:baseline;width:100%;height:42px;line-height:42px}#ftPage.dp .ot .rw span{width:82px;color:#bdab8c}#ftPage.dp .ot .rw b{width:78px;font-weight:400}#ftPage.dp .ot .rw i{flex:1;font-style:normal;color:#8e7f69}#ftPage.dp .ot .rw i{white-space:nowrap}#ftPage.dp .ot .rw i small{font-size:13px}#ftPage.dp .ot .rw em{font-style:normal;font-size:15px}#ftPage.dp .ot .rw.y em{color:#8e7f69}#ftPage.dp .ot .rw.y.s em{color:#f4dfba}
#ftPage.dp .w .ot .do{padding:12px 16px 12px 0}#ftPage.dp .w .ot .do.gy{color:#8e7f69;font-size:15px}#ftPage.dp .w .ot .of1{display:flex;justify-content:space-between;margin-top:6px}#ftPage.dp .w .ot .of1 .gy{padding-right:0}
#ftPage.dp .ot .gy{color:#8e7f69;font-size:14px}#ftPage.dp .w .ot .no{padding:6px 0 4px}#ftPage.dp .ot a.do{display:block;text-decoration:none;font-size:17px;color:#f4dfba}
#ftPage.dp .ot .big{font-size:23px;color:#f4dfba;line-height:1.4;margin:14px 0 4px!important}#ftPage.dp .ot .hr{font-size:16.5px;color:#f4dfba}#ftPage.dp .ot .who{margin:22px 0 18px!important}
#ftPage.dp .ot .of{margin:14px -33px 0}#ftPage.dp .ot .of .q{padding:0 33px;margin-bottom:24px}#ftPage.dp .ot .of .sl{margin-top:16px}#ftPage.dp .w .ot .of .put{margin:24px auto 0;padding:12px 24px;font-size:18px;text-align:center}#ftPage.dp .ot .of .gy{text-align:center}
#ftPage.dp .ot .of input{display:block;width:270px;margin:0 auto;font:inherit;font-size:19px;color:#f4dfba;text-align:center;background:none;border:0;border-bottom:1px solid #3c362b;border-radius:0;padding:8px 0;outline:0;-webkit-user-select:text;user-select:text}#ftPage.dp .ot .of input::placeholder{color:#716654}#ftPage.dp .ot .of .nt{padding:0 45px;margin-top:16px;line-height:1.45;text-wrap:balance}#ftPage.dp .w .ot .of .put:disabled{color:#4c4437}
#ftPage.dp .ot a.mt{display:inline-block;padding:4px 0 0;font-size:16.5px;color:#f4dfba;text-decoration:none}#ftPage.dp .ot .mn{max-width:270px;margin:2px 0 14px!important;line-height:1.45}
@media (max-height:700px){#ftPage.dp .w .ot .rw{height:36px;line-height:36px}#ftPage.dp .ot .of .q{margin-bottom:8px}#ftPage.dp .ot .of .sl{margin-top:4px}#ftPage.dp .w .ot .of .put{margin-top:8px}#ftPage.dp .ot .of .nt{margin-top:0;padding:0 33px}#ftPage.dp .w .ot .of input+.put{margin-top:0;padding:8px 24px}}`;
document.head.appendChild(css);

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(':00','').replace(/\s/g,'');
const day=(t,long)=>{const d=new Date(t);return (d.toLocaleDateString('en-US',{weekday:long?'long':'short'})+', '+d.toLocaleDateString('en-US',{month:'long',day:'numeric'})).toLowerCase()};
const times=()=>{const o=can();return S.times.filter(t=>(t.mine||o.includes(t.practice))&&(t.set?t.word!==S.over&&t.at+LONG+EARLY>Date.now():t.at>Date.now())).sort((a,b)=>(b.set&&b.mine?1:0)-(a.set&&a.mine?1:0)||a.at-b.at)}; /* the one that's settled first, then by when */
const box=()=>page&&page.classList.contains('on')&&page.classList.contains('dp')&&page.querySelector('.ot');
const soon=t=>t.set&&Date.now()>t.at-EARLY,early=t=>Date.now()<t.at-EARLY,PER=()=>innerHeight<700?2:3;

/* the days and hours one can offer: two weeks, every half hour. A first guess: tomorrow, 7:30 in the evening */
const pickd={d:1,h:39,p:'dwell'};
const days=()=>Array.from({length:14},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return d});
const when=()=>{const d=days()[pickd.d];d.setHours(Math.floor(pickd.h/2),pickd.h%2*30);return d.getTime()};


function draw(force){const w=box();if(!w)return;page.classList.toggle('deep',at!==''||!!see);let h='',after=null;const ts=times(),t=see&&ts.find(x=>x.n===see&&x.mine);
  if(at==='offer'){const V=can();if(!V.includes(pickd.p))pickd.p=V[0];
    h=`<div class="of"><p class="q">when could you sit with someone?</p><div class="sl a" aria-label="the day"></div><div class="sl b" aria-label="the time"></div>${V.length>1?'<div class="sl c" aria-label="the practice"></div>':''}<button class="put" data-t="put">offer</button>${said?`<p class="gy" role="status">${said}</p>`:''}</div>`;
    after=()=>{const q=s=>w.querySelector('.sl.'+s),slide=window.referentSlide,clear=()=>{if(said){said='';const e=w.querySelector('.of .gy');if(e)e.remove()}};
      slide(q('a'),days().map(d=>`<small>${d.toLocaleDateString('en-US',{weekday:'short'}).toLowerCase()}</small>${d.getDate()}`),pickd.d,72,i=>{pickd.d=i;clear()});
      slide(q('b'),Array.from({length:48},(_,i)=>hour(new Date(2026,0,1,Math.floor(i/2),i%2*30))),pickd.h,112,i=>{pickd.h=i;clear()});
      if(q('c'))slide(q('c'),V.map(SHOW),V.indexOf(pickd.p),112,i=>{pickd.p=V[i];clear()})}}
  else if(at==='name'){h=`<div class="of"><p class="q">your first name</p><input maxlength="24" autocomplete="given-name" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="your first name" value="${esc(typed)}"><button class="put" data-t="named"${typed.trim()?'':' disabled'}>${then&&then.go||'keep'}</button><p class="gy nt" role="status">${said||NOTE.name}</p></div>`;after=()=>line(w)}
  else if(at==='link'&&t)h=`<div class="of"><p class="q">paste a google meet link</p><input inputmode="url" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="google meet link" placeholder="meet.google.com/…" value="${esc(typed)}"><button class="put" data-t="linked"${typed.trim()||t.link?'':' disabled'}>${typed.trim()||!t.link?'keep':'take it off'}</button><p class="gy nt" role="status">${said||NOTE.link}</p></div>`,after=()=>line(w,!!t.link);
  else if(t)h=`<p class="big">${day(t.at,true)}</p><p class="hr">${hour(t.at)} – ${hour(t.at+LONG)} · ${esc(SHOW(t.practice))}</p><p class="gy who">${t.set?'with '+esc(t.name||'someone')+'.':'no one yet.'}</p>`
    +(t.link?`<a class="mt" href="${esc(t.link)}" data-t="went" target="_blank" rel="noopener">${esc(t.link.replace('https://',''))}</a><p class="gy mn">open meet on a computer, and keep this phone beside it.</p>`:'')
    +(soon(t)?'<button class="do" data-t="in">come in</button>':t.set?`<a class="do" href="${SERVER}/witness/calendar.ics?copy=${COPY}&word=${encodeURIComponent(t.word||'')}" target="_blank" rel="noopener">add to your calendar</a>`:'')
    +(early(t)?`<button class="do" data-t="link">${t.link?'change the link':'add a google meet link'}</button>`:'')
    +(myName()?`<button class="do gy" data-t="me">you’re ${esc(myName())}</button>`:'')
    +`<button class="do gy" data-t="cant">${t.set?'i can’t come':'take it back'}</button>${said?`<p class="gy" role="status">${said}</p>`:''}`;
  else{if(see){see=0;page.classList.remove('deep')}const per=PER(),ps=Math.max(1,Math.ceil(ts.length/per));pg=Math.min(pg,ps-1);
    h='<p class="wh">with one other</p>'+(ts.length?ts.slice(pg*per,pg*per+per).map(t=>{const d=new Date(t.at);return `<button class="rw${t.mine?' y':''}${t.set?' s':''}" data-n="${t.n}"><span>${d.toLocaleDateString('en-US',{weekday:'short'}).toLowerCase()} ${d.getDate()}</span><b>${hour(t.at)}</b><i>${esc(SHOW(t.practice))}${t.video&&!t.mine?'<small> · video</small>':''}</i><em>${!t.mine?'join':soon(t)?'come in':'yours'}</em></button>`}).join(''):'<p class="gy no">no one has offered a time yet.</p>')
      +`<div class="of1"><button class="do" data-t="offer">offer a time</button>${ps>1?`<button class="do gy" data-t="turn">${pg+1} of ${ps}</button>`:''}</div>`+(said?`<p class="gy" role="status">${said}</p>`:'')}
  told();if(!force&&w.dataset.h===h&&w.firstChild)return;w.dataset.h=h;w.innerHTML=h;referentQuietLook();if(after)after()}

const NOTE={name:'only the one you sit with sees it.',link:'only the two of you see it. you talk there, and the app keeps the time.'};
const WHY={gone:'someone else just took that one.',busy:'you’re already somewhere then.',past:'that time has passed.',enough:'that’s as many as you can offer at once.',link:'that isn’t a google meet link.',late:'it’s too close to the time to change that.'};
/* a line to type in: its button is lit once there's something in it. had: there's a link already, and an empty line takes it off */
function line(w,had){const i=w.querySelector('.of input'),g=w.querySelector('.put'),n=w.querySelector('.nt');i.oninput=()=>{typed=i.value;if(said){said='';n.textContent=NOTE[at]}const x=!!typed.trim();g.disabled=!x&&!had;if(had)g.textContent=x?'keep':'take it off'};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!g.disabled)g.click()}};i.focus();i.setSelectionRange(i.value.length,i.value.length)}
const type=(what,x,next)=>{at=what;typed=x;then=next||null;said='';draw(1)};
function take(j){if(j&&Array.isArray(j.times)){S.times=j.times;save()}}
async function pull(){if(busy)return;try{const r=await fetch(SERVER+'/witness?copy='+COPY+'&id='+id(),{cache:'no-store'});if(!r.ok||busy)return;const j=await r.json();if(busy)return;take(j);if(!at)draw()}catch(e){}}
async function send(path,b){if(busy)return false;busy=true;said='';let j=null;try{const r=await fetch(SERVER+'/witness/'+path+'?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:id(),...b})});j=await r.json()}catch(e){}
  busy=false;take(j);const ok=!!(j&&j.ok);if(!ok)said=j&&WHY[j.why]||'not kept. no connection? try again.';return ok}
async function act(b){const a=b.dataset.t;
  if(a==='offer'){at='offer';said='';draw();return}
  if(a==='turn'){pg=(pg+1)%Math.ceil(times().length/PER());draw();return}
  if(a==='put'){const t=when();if(t<=Date.now()){at='offer';said=WHY.past;draw(1);return}if(!myName()){type('name','',{go:'offer',a:'put'});return}
    const ok=await send('offer',{at:t,practice:pickd.p,name:myName()});at=ok?'':'offer';if(ok){const x=times().find(x=>x.mine&&x.at===t);see=x?x.n:0}draw(1);return} /* to its own page, where a Meet link can be added */
  if(a==='me'){type('name',myName(),null);return}
  if(a==='named'){const v=typed.trim().replace(/\s+/g,' ').slice(0,24);if(!v)return;const p=pair(),t0=then;p.name=v;try{localStorage.setItem(PAIR,JSON.stringify(p))}catch(e){}if(document.activeElement)document.activeElement.blur();
    if(t0){then=null;at='';if(t0.a==='put')act({dataset:{t:'put'}});else act({dataset:{n:t0.n}});return}
    let ok=true;for(const x of times().filter(x=>x.mine))ok=await send('change',{n:x.n,name:v})&&ok;if(ok)at='';draw(1);return} /* on every time that's yours */
  if(a==='link'){const t=times().find(x=>x.n===see);type('link',t&&t.link||'');return}
  if(a==='linked'){const l=meetIn(typed);if(!l&&typed.trim()){said=WHY.link;draw(1);return}if(await send('change',{n:see,link:l})){at='';if(document.activeElement)document.activeElement.blur()}draw(1);return}
  if(a==='went'){went=see;return}
  if(a==='cant'){if(await send('cant',{n:see}))see=0;draw();return}
  const n=a==='in'?see:+b.dataset.n,t=times().find(x=>x.n===n);if(!t)return;said='';
  if(t.mine&&soon(t)&&t.word){window.referentWitnessVoice.open(t,over=>{if(over){S.over=t.word;save()}see=0;pull();draw()},{link:()=>linkNow(t),went:went===t.n});return}
  if(t.mine){see=n;draw();return}
  if(!myName()){type('name','',{go:'join',n});return}
  if(await send('take',{n,name:myName()}))see=n;draw()}
/* whether they talk in Meet, asked again as someone comes in, so both phones go the same way even if this one's list is old */
async function linkNow(t){const c=new AbortController(),k=setTimeout(()=>c.abort(),4000);let l=t.link||'';try{const j=await (await fetch(SERVER+'/witness?copy='+COPY+'&id='+id(),{cache:'no-store',signal:c.signal})).json(),x=j.times.find(x=>x.word===t.word);take(j);if(x)l=x.link||''}catch(e){}clearTimeout(k);return l}

window.referentTimes={on,draw,deep:()=>at!==''||!!see,
  back(){if(at==='link'||at==='name'&&!then)at='';else if(at==='name'&&then.a==='put')at='offer';else{at='';see=0}then=null;said='';draw(1)}, /* one step: from typing to where it was asked, from one time or from offering to the list */
  open(el,f){page=el;told=f||(()=>{});said='';at='';see=0;then=null;pg=0;el.classList.remove('deep');
    if(!el.dataset.ot){el.dataset.ot=1;el.querySelector('.w').addEventListener('click',e=>{if(!box())return;const b=e.target.closest('.ot button,.ot a.mt');if(!b)return;e.stopPropagation();act(b)})}
    if(!on())return;pull();clearInterval(timer);timer=setInterval(()=>{if(!box()){clearInterval(timer);return}if(!document.hidden)pull();if(!at)draw()},POLL)}};
})();
