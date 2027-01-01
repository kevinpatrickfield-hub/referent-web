/* a drop (Kevin, Dec 25; people read "drop", and the code still says droplet: the sign, the keys, the service), put together from the signs on the field guide (guide-droplet.js) and run by the service (referent-light, droplet/src/live.js).
   Before: droplet's page, in field, shows its day and two doors, when it starts and when it ends, and nothing more. While the door is open, enter.
   During: one sign at a time, full screen: enter, arrive, the cup while Kevin talks, one practice, reflect, return. A bell at each. Nothing has to be
   touched; a tap anywhere, now and then, says "I'm here" (Kevin, Dec 25, in place of holding): your dot ripples once, on Kevin's page and on your own phone,
   the same every time, without a sound, and quick taps don't add up. Holding is only for speaking.
   In reflect, everyone can record a question or a note at once, up to 45 seconds, without a name; Kevin plays one, everyone hears it, and Kevin answers.
   Kevin can also speak to one person, whom no one else hears; for as long as Kevin speaks, and REPLY seconds after
   (the ring round the dot runs out), holding the screen, anywhere, is their answer, only to Kevin; a touch shorter than PRESS is a tap, and opens no microphone. None of that is kept.
   After: for a day, those who were there can hear reflect again. Kevin's talk goes into the cup (cup.js) when Kevin puts it there.
   What leaves the phone: a random id made for this alone, your first name, which only Kevin sees, whether you said you're coming, the phone's push address if you ask for a reminder (notes.js), a tap when you make one, and what you choose to record.
   Saved here: your first name (referent-home-pair, shared with witness by voice); and (referent-home-drop) the id, the last times the service gave, to show when offline, and when the ones you heard the talk in began.
   For home: referentDrop.open(page) fills #ftPage. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-drop',COPY=K.split('-')[1],RATE=24000,LONGEST=45,PRESS=350,LIT=1700,REST=3000 /* a tap's ripple, and the least time between two */,REPLY=20e3 /* as live.js has it */,INK='#f4dfba',POLL=30e3;
let S={id:'',next:null,again:null,been:[]};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
const PAIR='referent-workshop-pair',pair=()=>{try{return JSON.parse(localStorage.getItem(PAIR))||{}}catch(e){return {}}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
if(!S.id){S.id=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');save()}
const unlocked=()=>{try{return !!window.referentAllOn&&window.referentAllOn()}catch(e){return false}}; /* unlocked for testing: it can see a short one Kevin is trying */
let page=null,timer=0,turn=0,soon=0,off=0,said='',R=null; /* R: what's on the whole screen now */

const css=document.createElement('style');css.textContent=`
#ftPage.lp.dp:not(.bo) .t,#ftPage.lp.dp:not(.bo) .w{position:relative;top:var(--dd,0px)}#ftPage.lp.dp:not(.bo) .t{align-self:stretch;margin-right:2.5px;margin-bottom:0;text-align:center;font-size:18px}#ftPage.lp.dp:not(.bo) .t svg{display:block;width:94px;height:94px;margin:0 auto 18px} /* the drop stands above its two doors, its name and number under it, all on one line down the middle; the drop a little smaller, the doors a little bigger (Kevin, Dec 25) */
#ftPage.lp.dp:not(.bo) .w{align-self:stretch;margin-right:2.5px;text-align:center}#ftPage.dp:not(.bo) .w p{margin:0}
#ftPage.dp:not(.bo) .dy{font-size:18px;color:#8e7f69;margin:4px 0 74px!important}#ftPage.dp:not(.bo) .two{display:flex;justify-content:center;gap:52px}#ftPage.dp:not(.bo) .two span{display:block;font-size:15px;color:#bdab8c;text-align:center}
#ftPage.lp.dp:not(.bo) .two svg{display:block;width:118px;height:118px;margin:0 0 12px}#ftPage.dp:not(.bo) .two span{width:64px}#ftPage.lp.dp:not(.bo) .two svg{margin-left:-27px}
#ftPage.dp:not(.bo) .w button{display:inline-block;margin-top:40px;padding:14px 24px;font:inherit;font-size:17px;color:#8e7f69;transition:color .4s ease}#ftPage.dp:not(.bo) .w button.on{color:${INK}}#ftPage.dp:not(.bo) .w button.nt{display:block;margin:6px auto 0;padding:12px 20px;font-size:13px}
#ftPage.dp:not(.bo) .ag{margin-top:26px!important}#ftPage.dp:not(.bo) .ag button{margin:0;padding:12px 20px;color:${INK}}#ftPage.dp:not(.bo) .ag small,#ftPage.dp .sm{display:block;font-size:13px;color:#8e7f69}#ftPage.dp:not(.bo) .w .sm{max-width:236px;margin:0 auto}
@media (max-height:700px){#ftPage.lp.dp:not(.bo) .t svg{width:78px;height:78px;margin-bottom:10px}#ftPage.dp:not(.bo) .dy{margin:2px 0 60px!important}#ftPage.lp.dp:not(.bo) .two svg{width:108px;height:108px;margin-left:-22px}#ftPage.dp:not(.bo) .w button{margin-top:20px}#ftPage.dp:not(.bo) .ag{margin-top:8px!important}#ftPage.dp:not(.bo) .ag button{margin:0}}
/* both kinds of time on one page, once wonder is open (Kevin, Dec 26): his above, the ones people offer each other below (times.js), the title as on every page */
#ftPage.lp.dp.bo .w{align-self:stretch;margin-right:5px}#ftPage.dp.bo .w p{margin:0}#ftPage.dp.bo .w button{background:none;border:0;font:inherit;padding:0;cursor:pointer}
#ftPage.dp .wh{font-size:20px;color:${INK}}#ftPage.dp .w .ot .wh{margin-bottom:8px}#ftPage.dp.bo .dy{margin-top:4px;color:#8e7f69;font-size:17px}
#ftPage.dp.bo .two{display:flex;gap:24px;margin-top:38px;font-size:15px;color:#bdab8c;text-align:center}#ftPage.lp.dp.bo .two svg{display:block;width:74px;height:74px;margin:0 0 6px}#ftPage.dp.bo .rt{margin-left:auto;align-self:center;text-align:right}
#ftPage.dp.bo .w .rt button{display:block;margin-left:auto;padding:8px 0;font-size:17px;color:#8e7f69;transition:color .4s ease}#ftPage.dp.bo .w .rt button.on{color:${INK}}#ftPage.dp.bo .w .rt button.nt{font-size:13px}#ftPage.dp.bo .ag{margin-top:12px!important}#ftPage.dp.bo .w .ag button{font-size:16px;color:${INK};padding:4px 0}#ftPage.dp.bo .ag small,#ftPage.dp.bo .sm{display:inline;font-size:13px;color:#8e7f69;margin-left:10px}#ftPage.dp.bo .sm{margin:0}
#ftPage.dp.bo .ot{margin-top:30px;padding-top:26px;border-top:1px solid #342e26}#ftPage.dp.bo.deep .kv{display:none}#ftPage.dp.bo.deep .ot{border:0;margin-top:0;padding-top:0}
@media (max-height:700px){#ftPage.dp.bo .two{margin-top:26px}#ftPage.lp.dp.bo .two svg{width:58px;height:58px}#ftPage.dp.bo .ot{margin-top:16px;padding-top:14px}}
#dl{position:fixed;inset:0;z-index:60;background:#000;color:${INK};opacity:0;transition:opacity .7s ease;text-align:center;touch-action:none;-webkit-user-select:none;user-select:none}#dl.on{opacity:1}
#dl .sg{position:absolute;left:50%;top:40%;width:130px;height:130px;margin:-65px 0 0 -65px;transition:opacity .9s ease}#dl .sg svg{width:100%;height:100%;overflow:visible}
#dl .sg.sm{scale:.74}#dl .ring{position:absolute;left:50%;top:40%;width:0;height:0;opacity:0;transition:opacity 1.4s ease}#dl .ring.on{opacity:1}#dl .ring i{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:${INK};opacity:.2;transition:opacity .7s ease}#dl .ring i.l::after{content:'';position:absolute;inset:0;border-radius:50%;border:1px solid ${INK};animation:dlRip 1.6s ease-out both}@keyframes dlRip{from{transform:scale(1);opacity:.8}to{transform:scale(4.2);opacity:0}}#dl .ring i.me{width:17px;height:17px;margin:-8.5px}#dl .ring i.l{opacity:1}
#dl p{position:absolute;left:34px;right:34px;margin:0;pointer-events:none;transition:opacity .7s ease}#dl .q{top:calc(40% + 172px);font-size:20px;line-height:1.45;text-wrap:balance}#dl .n{top:calc(40% + 240px);font-size:15px;color:#8e7f69;line-height:1.5;text-wrap:balance}
#dl button{position:absolute;background:none;border:0;font:inherit;color:${INK};cursor:pointer}#dl .x{left:50%;transform:translateX(-50%);bottom:calc(max(env(safe-area-inset-bottom,0px),var(--sb,0px)) + 22px);padding:14px 26px;font-size:15px;color:#8e7f69}
#dl .ways{position:absolute;left:0;right:0;top:calc(40% - 60px);display:none;justify-content:center;gap:52px}#dl.ask .ways{display:flex}#dl.ask .sg{opacity:0!important}#dl .ways button{position:static;width:92px;padding:12px 0;font-size:15px;color:#bdab8c}#dl .ways svg{display:block;width:62px;height:80px;margin:0 auto 14px;overflow:visible}
#dl input{position:absolute;left:50%;top:32%;width:240px;margin-left:-120px;font:inherit;font-size:19px;color:${INK};text-align:center;background:none;border:0;border-bottom:1px solid #3c362b;border-radius:0;padding:8px 0;outline:0;-webkit-user-select:text;user-select:text}#dl input::placeholder{color:#716654}#dl .go{left:50%;transform:translateX(-50%);top:calc(32% + 62px);padding:14px 26px;font-size:18px}#dl .go:disabled{color:#4c4437}#dl .hint{top:calc(32% + 136px);font-size:14px;color:#8e7f69}#dl .rec{position:absolute;left:50%;top:40%;width:170px;height:170px;margin:-85px;display:none;transform:rotate(-90deg)}#dl.rec .rec,#dl.one .rec{display:block}#dl .rec circle{fill:none;stroke-width:2.4}`;
document.head.appendChild(css);

const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(/\s/g,'');
const door=t=>hour(t).replace(/m$/,''); /* under a door, 6:00p, as at the end of a flow (Dec 26) */
const day=t=>{const d=new Date(t),n=new Date(Date.now()+off),w={weekday:'long',month:'long',day:'numeric'};return d.toDateString()===n.toDateString()?'today':d.toLocaleDateString('en-US',w).toLowerCase()};
const shown=()=>page&&page.classList.contains('on')&&page.classList.contains('dp'),now=()=>Date.now()+off;

/* ---- before ---- */
function draw(){if(!page||!page.classList.contains('dp'))return;const w=page.querySelector('.w'),n=S.next&&(S.next.on||S.next.end>now())?S.next:null,a=S.again&&S.again.until>now()?S.again:null;const got=!!n&&referentNotes.on(n.note);const both=window.referentTimes&&referentTimes.on();page.classList.toggle('bo',!!both);{const t=page.querySelector('.t'),x=n&&n.no&&!both?'drop no.'+n.no:'drop',l=t.lastChild;if(l&&l.nodeType===3&&l.data!==x)l.data=x}
  const h=(n?`<p class="dy">${day(n.at)}</p><div class="two"><span>${referentSign.svg('enter',INK)}${door(n.at)}</span><span>${referentSign.svg('ret',INK)}${door(n.end)}</span></div>`
      +(n.open?'<button class="on" data-a="enter">enter</button>':n.on?'<button disabled>the door has closed</button>':`<button data-a="coming" class="${n.coming?'on':''}" aria-pressed="${!!n.coming}">i’ll be there</button>`+(n.coming&&(got||n.at-36e5>now()&&referentNotes.can())?`<button data-a="note" class="nt${got?' on':''}" aria-pressed="${got}">${asking?'one moment':got?'you’ll receive a reminder.':'receive a reminder'}</button>`:''))
    :a?'':'<p class="dy">the next one isn’t set yet.</p>')+(said?`<p class="sm" role="status">${said}</p>`:'')
    +(a?`<p class="ag"><button data-a="again">hear reflect again</button><small>until ${new Date(a.until).toDateString()===new Date(now()).toDateString()?'today':'tomorrow'}, ${hour(a.until)}</small></p>`:'');
  const k=both?kevins(n,a,got):h;if(w.dataset.h===k&&w.firstChild)return;w.dataset.h=k;w.innerHTML=k;if(both){page.style.setProperty('--dd','0px');referentTimes.draw(1)}else place()}
/* Kevin's, when it shares the page: the same words and buttons, smaller */
const kevins=(n,a,got)=>`<div class="kv"><p class="wh">with kevin</p>`+(n?`<p class="dy">${day(n.at)}</p><div class="two"><span>${referentSign.svg('enter',INK)}${door(n.at)}</span><span>${referentSign.svg('ret',INK)}${door(n.end)}</span><div class="rt">`
    +(n.open?'<button class="on" data-a="enter">enter</button>':n.on?'<button disabled>the door has closed</button>':`<button data-a="coming" class="${n.coming?'on':''}" aria-pressed="${!!n.coming}">i’ll be there</button>`+(n.coming&&(got||n.at-36e5>now()&&referentNotes.can())?`<button data-a="note" class="nt${got?' on':''}" aria-pressed="${got}">${asking?'one moment':got?'reminder on':'receive a reminder'}</button>`:''))+'</div></div>'
  :a?'':'<p class="dy">the next one isn’t set yet.</p>')+(said?`<p class="sm" role="status">${said}</p>`:'')
  +(a?`<p class="ag"><button data-a="again">hear reflect again</button><small>until ${new Date(a.until).toDateString()===new Date(now()).toDateString()?'today':'tomorrow'}, ${hour(a.until)}</small></p>`:'')+'</div><div class="ot"></div>';
/* from the drop to its first button, in the middle of the screen (Kevin, Dec 25). What comes under that button doesn't move it, unless there's no room */
function place(){if(!page||!page.classList.contains('dp')||page.classList.contains('bo'))return;const g=page.querySelector('.t svg path'),w=page.querySelector('.w'),b=w.querySelector('button')||w.lastElementChild;if(!g||!b)return;
  const H=innerHeight,k=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k'))||1,at=parseFloat(page.style.getPropertyValue('--dd'))||0,top=g.getBoundingClientRect().top,end=b.getBoundingClientRect().bottom-(b.tagName==='BUTTON'?14*k:0),low=w.lastElementChild.getBoundingClientRect().bottom;
  const d=Math.min((H-top-end)/2,H-18*k-low);page.style.setProperty('--dd',Math.max(0,at+d/k).toFixed(1)+'px')}
addEventListener('resize',()=>place());
async function pull(){try{const r=await fetch(SERVER+'/live?copy='+COPY+'&id='+S.id+(unlocked()?'&try=1':''),{cache:'no-store'});if(!r.ok)return;const j=await r.json();off=j.now-Date.now();if(busy)return;S.next=j.next;S.again=j.again;save();draw();
    clearTimeout(soon);const l=j.next&&!j.next.on?j.next.at-now():0;if(l>0&&l<POLL)soon=setTimeout(()=>shown()&&pull(),l+400)}catch(e){}} /* the door opens on time */
let busy=false;
async function coming(){const n=S.next;if(asking)referentNotes.anew();if(!n||busy)return;busy=true;said='';n.coming=!n.coming;const had=n.note;if(!n.coming)n.note=false;draw();let ok=false;try{const r=await fetch(SERVER+'/live/coming',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n:n.n,id:S.id,on:n.coming})});ok=r.ok}catch(e){}
  busy=false;if(ok)save();else{n.coming=!n.coming;n.note=had;said='not kept. no connection? try again.'}draw()}

/* the reminder, an hour before, on or off (Kevin, Dec 25: "receive a reminder") */
let asking=false;async function note(){const n=S.next;if(asking)referentNotes.anew();if(!n||busy)return;busy=true;said='';const on=!referentNotes.on(n.note),p=referentNotes[on?'ask':'stop']('drop',S.id);asking=on;if(!on)n.note=false;draw();const w=await p;busy=asking=false;n.note=w?!on:on;said=w;if(!w)save();draw()}

/* ---- the whole screen ---- */
const $=q=>R.el.querySelector(q),put=(q,x)=>{const e=$(q);if(e&&e.textContent!==x)e.textContent=x};
function screen(label){const el=document.createElement('div');el.id='dl';el.setAttribute('role','dialog');el.setAttribute('aria-label',label);
  el.innerHTML='<div class="ring" aria-hidden="true"></div><div class="sg"></div><svg class="rec" viewBox="-85 -85 170 170" aria-hidden="true"><circle r="80" stroke="#342e26"/><circle class="p" r="80" stroke="#f4dfba" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg><div class="ways"></div><p class="q" aria-live="polite"></p><p class="n"></p><button class="x">leave</button>';
  document.body.appendChild(el);R={el,P:referentVoice.player(),look:''};try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  $('.x').onclick=e=>{e.stopPropagation();leave()};void el.offsetWidth;el.classList.add('on');wake(true);return R}
function look(n){if(R.look===n)return;R.look=n;$('.sg').classList.toggle('sm',/^(enter|ret|mq|mn)$/.test(n));$('.sg').innerHTML=!n?'':n==='one'?`<svg viewBox="-50 -50 100 100"><circle r="17" fill="${INK}"/></svg>`:n==='mq'||n==='mn'?referentSign.mark(n==='mq'?'ask':'note',INK):referentSign.svg(n,INK);if(n==='know'||n==='notice'||n==='become'||n==='name')$('.sg').innerHTML=`<svg viewBox="-50 -50 100 100">${referentSign.day(n,INK,false)}</svg>`}
function leave(){const me=R;if(!me)return;R=null;clearInterval(me.ping);clearInterval(me.draw);if(me.take){me.take.stop();me.take=null}if(me.an)me.an.stop();me.gone=true;try{me.ws&&me.ws.close()}catch(e){}setTimeout(()=>me.P.close(),me.over?4500:0);wake(false);
  me.el.classList.remove('on');me.el.style.pointerEvents='none';setTimeout(()=>me.el.remove(),700);pull()}
let wl=null;async function wake(on){try{if(on&&navigator.wakeLock){if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}else if(!on&&wl){const w=wl;wl=null;await w.release()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(shown()){if(!busy){said='';draw()}pull()}const me=R;if(!me)return;wake(true);if(me.P.ctx.resume&&!me.rest)me.P.ctx.resume();if(me.ws&&me.ws.readyState>1&&!me.over)join()});

/* ---- during ---- */
function enter(){if(R||!S.next)return;const me=screen('drop');if(pair().name){come(me);return}
  const box=document.createElement('div');box.innerHTML='<input maxlength="24" autocomplete="given-name" autocapitalize="none" spellcheck="false" enterkeyhint="done" placeholder="your first name" aria-label="your first name"><button class="go" disabled>come in</button><p class="hint">only kevin sees it.</p>';me.el.append(box);put('.x','back'); /* once: it's kept on this phone */
  const i=box.querySelector('input'),g=box.querySelector('.go');i.oninput=()=>{g.disabled=!i.value.trim()};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!g.disabled)g.click()}};
  g.onclick=()=>{const p=pair();p.name=i.value.trim().replace(/\s+/g,' ').slice(0,24);try{localStorage.setItem(PAIR,JSON.stringify(p))}catch(e){}me.name=p.name;i.blur();box.remove();put('.x','leave');if(me.P.ctx.resume)me.P.ctx.resume();come(me)};referentQuietLook();i.focus()}
function come(me){me.name=me.name||pair().name;me.n=S.next.n;me.at=S.next.at;me.tries=0;me.step=-1;me.ping=setInterval(()=>tell({t:'ping',at:Date.now()}),5000);me.draw=setInterval(live,120);
  me.el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(me.P.ctx.resume)me.P.ctx.resume();if(me.take){finish();return}const p=me.press={at:Date.now(),to:!!(me.st&&me.st.to)};if(p.to&&!me.over)p.t=setTimeout(()=>{if(R===me&&me.press===p&&me.st.to&&!me.over)answer(true)},PRESS)});
  ['pointerup','pointercancel','pointerleave'].forEach(k=>me.el.addEventListener(k,()=>{const p=me.press;me.press=null;if(p){clearTimeout(p.t);if(k==='pointerup'&&(!p.to||Date.now()-p.at<PRESS))tap()}answer(false)}));me.el.addEventListener('contextmenu',e=>e.preventDefault());join()}
const tell=o=>{const w=R&&R.ws;if(w&&w.readyState===1)w.send(JSON.stringify(o))};
const LISTEN=k=>k==='enter'||k==='talk'||k==='answer';
/* "I'm here": the service calls it hold, and it's on only as long as the ripple */
function tap(){const me=R;if(!me||!me.st||me.over||me.lost||!(LISTEN(me.st.k)||me.st.to)||Date.now()-(me.tapped||0)<REST)return;me.tapped=Date.now();me.knew=true;tell({t:'hold',on:true});ring();live();setTimeout(()=>{if(R!==me)return;tell({t:'hold',on:false});ring()},LIT)}
function join(){const me=R;if(!me)return;const w=me.ws=new WebSocket(SERVER.replace(/^http/,'ws')+'/live/room?n='+me.n+'&id='+S.id+'&name='+encodeURIComponent(me.name||''));w.binaryType='arraybuffer';
  w.onopen=()=>{me.tries=0};w.onmessage=e=>{if(R===me&&me.ws===w)hear(e.data)};
  w.onclose=()=>{if(R!==me||me.ws!==w||me.over)return;me.lost=true;if(me.take)finish(true);if(me.an){me.an.stop();me.an=null}me.tries++;setTimeout(()=>{if(R===me&&me.ws===w)join()},Math.min(6000,500*me.tries))}}
const sound=(P,b,lead)=>{for(let i=0;i<b.length;i+=RATE)P.push(b.subarray(i,i+RATE),lead)};
function hear(d){const me=R;if(d instanceof ArrayBuffer){const b=new Uint8Array(d);if(me.st&&me.st.playing)sound(me.P,b,.2);else{me.voice=Date.now();me.P.push(b)}return}
  let m;try{m=JSON.parse(d)}catch(e){return}
  if(m.t==='pong')off=m.now-(m.at+Date.now())/2;
  if(m.t==='lights'){me.li=m;ring()}
  if(m.t==='state'){me.lost=false;off=m.now-Date.now();const was=me.st;me.st=m;if(was&&was.k==='talk'&&m.k!=='talk'&&!S.been.includes(me.at)){S.been.push(me.at);save()}if(was&&was.i!==m.i){if(!(m.k==='answer'||was.k==='answer'&&m.k==='ask'))me.P.bell();if(m.k!=='ask'&&me.take)finish()}if(!m.to)answer(false);live()}
  if(m.t==='over')end();
  if(m.t==='no'){me.over=true;me.why={closed:'the door has closed.',full:'it’s full.',early:'the door isn’t open yet.'}[m.why]||'it’s over.';live()}}
function end(){const me=R;if(me.take){me.take.stop();me.take=null}me.over=true;me.P.bell();clearInterval(me.ping);live();wake(false)}
/* the circle, yours a little larger; its places keep the order people came in */
function ring(){const me=R,l=me.li;if(!l)return;const e=$('.ring'),n=l.on.length,r=124;if(e.childElementCount!==n)e.innerHTML='<i></i>'.repeat(n);[...e.children].forEach((x,i)=>{const a=2*Math.PI*(i-l.me)/n+Math.PI/2;x.style.left=(r*Math.cos(a)).toFixed(1)+'px';x.style.top=(r*Math.sin(a)).toFixed(1)+'px';x.className=i===l.me?'me'+(Date.now()-(me.tapped||0)<LIT?' l':''):''})}
function live(){const me=R;if(!me||!me.n)return;const s=me.st,c=me.el.classList;let sign='',q='',n='',lv=1,dots=false,ask=false,one=0;
  if(me.over){sign='ret';q=me.why||'';put('.x','close')}
  else if(!s||me.lost){sign=me.look;lv=.3;n=me.tries>1||me.lost?'finding the connection again':''}
  else{const left=Math.max(0,s.until-now());
    if(s.k==='enter'){sign='enter';q=s.until?'we begin at '+hour(s.until)+'.':'we begin when everyone is here.' /* a short one: the door waits for Kevin */;n=me.knew?'':'a tap, now and then, says you’re here.'}
    else if(s.k==='talk')sign='cup';else if(s.k==='arrive')sign='arrive';
    else if(s.k==='ask'){ask=!me.take;sign='reflect';if(me.take){q='touch anywhere when you’re done.'}else{q=me.denied||(s.sent?'yours is in.':'');n=(s.sent?'say it again, if you like.':'up to 45 seconds. no name goes with it,\nand everyone here may hear it.')+(left<60e3?'\n'+Math.ceil(left/1000)+' seconds left':'')}}
    else if(s.k==='answer'){sign=s.playing?(s.playing.kind==='n'?'mn':'mq'):'reflect';if(s.playing&&s.playing.you)n='they’re hearing yours.'}
    else{sign=s.k;q=s.words}
    if(s.to&&!me.take){sign='one';ask=false;if(me.an)me.voice=Date.now();const quiet=Date.now()-(me.voice||0);one=quiet<700?1:Math.max(0,1-quiet/REPLY);
      q=me.an?'only kevin hears you':quiet<700?'kevin, only to you':'you can answer kevin';n=me.an?'let go when you’re done.':me.said||(quiet<700?'hold the screen to answer.':'hold the screen, and speak. or let it pass.')}
    dots=LISTEN(s.k)&&!s.to;
    if(dots&&s.k!=='enter')lv=.5+.5*Math.min(1,me.P.level()*1.3)} /* the sign brightens with the voice */
  c.toggle('ask',ask);c.toggle('rec',!!me.take);c.toggle('one',!!one);if(one)$('.rec .p').style.strokeDashoffset=1-one;if(ask&&!$('.ways').firstChild)ways();$('.ring').classList.toggle('on',dots);look(sign);$('.sg').style.opacity=lv;$('.sg').style.transition=dots?'opacity .15s linear':'';
  put('.q',q);$('.n').style.whiteSpace='pre-line';put('.n',n);
  if(me.take){const t=me.take.len/RATE;$('.rec .p').style.strokeDashoffset=1-Math.min(1,t/LONGEST);if(t>=LONGEST)finish()}}

/* ---- a question or a note ---- */
function ways(){$('.ways').innerHTML=`<button data-k="q">${referentSign.mark('ask',INK)}ask</button><button data-k="n">${referentSign.mark('note',INK)}note</button>`;$('.ways').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();speak(b.dataset.k)})}
async function speak(kind){const me=R;if(!me||me.take||me.opening||!me.st||me.st.k!=='ask')return;me.opening=true;me.denied='';try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}
  const back=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}},m=await referentSign.micOr({back:'not now'}).catch(()=>({}));me.opening=false;
  if(!m.st){back();return}const off_=()=>m.st.getTracks().forEach(t=>t.stop());if(R!==me||me.lost||me.st.k!=='ask'){off_();back();return}
  let c,k={len:0,stop(){if(c)c.stop();else off_();back()}};tell({t:'speak',kind});
  try{c=await referentVoice.capture(m.st,b=>{const w=me.ws;if(me.take!==k||!w||w.readyState!==1)return;k.len+=b.length;w.send(b.buffer)})}catch(e){off_();back();tell({t:'drop'});me.denied='the microphone didn’t start. try again.';live();return}
  if(R!==me||me.st.k!=='ask'){k.stop();return}me.take=k;live()}
function finish(lost){const me=R,k=me&&me.take;if(!k)return;me.take=null;k.stop();if(!lost)tell({t:'done'});live()}

/* an answer to Kevin alone, while the screen is held. The first time, the phone asks for the microphone, and by then the finger may be up */
async function answer(on){const me=R;if(!me)return;me.down=on;if(!on){if(me.an){const a=me.an;me.an=null;a.stop();tell({t:'reply',on:false});live()}return}
  if(me.an||me.opening||!me.st||!me.st.to)return;me.opening=true;me.said='';const back=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}
  const m=await referentSign.micOr({back:'not now'}).catch(()=>({}));me.opening=false;if(!m.st){back();return}
  const off_=()=>{m.st.getTracks().forEach(t=>t.stop());back()};if(R!==me||!me.down||!me.st.to){off_();if(R===me){me.said='now hold, and speak.';live()}return}
  let c;try{c=await referentVoice.capture(m.st,b=>{const w=me.ws;if(me.an===a&&w&&w.readyState===1)w.send(b.buffer)})}catch(e){off_();return}
  const a={stop(){c.stop();back()}};if(R!==me||!me.down||!me.st.to){a.stop();return}tell({t:'reply',on:true});me.an=a;live()}

/* ---- afterwards: reflect, as it was heard ---- */
async function again(){if(R||!S.again)return;const n=S.again.n,me=screen('reflect, again');look('reflect');put('.x','close');const get=async p=>{const r=await fetch(SERVER+'/live/'+p+'&n='+n+'&id='+S.id,{cache:'no-store'});if(!r.ok)throw r;return r};
  me.el.addEventListener('click',()=>{if(me.over)return;me.rest=!me.rest;me.rest?me.P.ctx.suspend():me.P.ctx.resume();put('.n',me.rest?'touch anywhere to go on':'')});
  const marks=[];me.draw=setInterval(()=>{if(R!==me)return;const t=me.P.ctx.currentTime;while(marks.length&&marks[0][0]<=t)look(marks.shift()[1]);$('.sg').style.opacity=me.over?1:.5+.5*Math.min(1,me.P.level()*1.3)},120);
  try{const l=(await (await get('again?')).json()).list;for(const x of l)for(let i=0;i<x.parts;i++){while(R===me&&me.P.ahead()>12)await new Promise(z=>setTimeout(z,250));if(R!==me)return;
        const b=new Uint8Array(await (await get('sound?seg='+x.seg+'&i='+i)).arrayBuffer());if(R!==me)return;if(!i)marks.push([me.P.ctx.currentTime+me.P.ahead(),x.kind==='a'?'reflect':x.kind==='n'?'mn':'mq']);sound(me.P,b,.3)}
    while(R===me&&(me.P.ahead()>.05||me.rest))await new Promise(z=>setTimeout(z,150));if(R===me){me.over=true;look('ret')}}
  catch(e){if(R===me){me.over=true;put('.n','can’t reach it right now.')}}}

window.referentDrop={open(el,told){page=el;el.classList.add('dp');said='';if(window.referentTimes)referentTimes.open(el,told);el.querySelector('.w').dataset.h='';draw();
    if(!el.dataset.dp){el.dataset.dp=1;el.querySelector('.w').addEventListener('click',e=>{if(!el.classList.contains('dp'))return;const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();({enter,coming,again,note})[b.dataset.a]()})}
    pull();clearInterval(timer);timer=setInterval(()=>{if(!shown()){clearInterval(timer);return}if(!document.hidden&&!R&&(unlocked()||++turn%8===0))pull()},POLL/8)} /* unlocked for testing: a short one's door shows within a few seconds */,
  busy:()=>!!R,peek:pull,been:at=>S.been.includes(at), /* here to the end of the talk, in the one that began then: for the cup */
  /* the line under its name in field: when the next one is */
  when(){const n=S.next;return !n||!(n.on||n.end>now())?null:{t:n.on?'now':'next: '+day(n.at)+', '+hour(n.at).replace(':00','')}}};
})();
