/* field (field test no. 1, Kevin, Dec 23-24): the group's questions and notes, behind the tuft on home. Field holds only these; the
   cup holds the talks and incense the quotes. One shared page, grouped by week, no names. Two kinds, marked beside each entry:
   ? a question, · a note. At the bottom, two plain words: "? ask a question" and ". leave a note". Either can be kept private,
   by choosing between "everyone" and "only kevin", both always shown, the chosen one white (Dec 24). Kevin answers questions under them, in italics, from the field
   guide; notes never get a reply. Your own can be switched between everyone and only kevin at any time, or removed (Kevin, Dec 25): "remove", then a second touch in
   the same place, which says so when Kevin's answer goes with it. It's deleted from the service, and from other phones when they next load.
   The service is referent-light's droplet (src/field.js). What leaves the phone: what's written, and this phone's random id, so
   its own private entries can be shown back to it; the service keeps only a hash of the id and never says who wrote what.
   Saved here: the id (referent-home-field-id) and the last page the service gave (referent-home-field), to show when offline.
   For home: referentField.open(page) draws field into #ftPage; close() when it's left. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-field',IDK=K+'-id',COPY=K.split('-')[1],MAX=400,POLL=60e3;
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let S={entries:[],seen:null};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
if(!S.seen){S.seen={};S.entries.forEach(e=>{if(e.answer)S.seen[e.n]=e.answered})} /* which answers this phone has shown */
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const id=(()=>{let v='';try{v=localStorage.getItem(IDK)||''}catch(e){}if(!/^[a-z0-9]{24}$/.test(v)){const a=new Uint8Array(24);crypto.getRandomValues(a);v=[...a].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');try{localStorage.setItem(IDK,v)}catch(e){}}return v})();
let page=null,timer=0,kind='',priv=false,sending=false,mode='f'; /* mode: 'f' field (the words and the line of four), 'r' reflect (the group's questions and notes) */
const $=s=>page&&page.querySelector(s);

const css=document.createElement('style');css.textContent=`
#ftPage:not(.fd) #fdList,#ftPage:not(.fd) #fdBar,#ftPage:not(.fd) #fdW{display:none}#ftPage.fd .w{display:none}#ftPage.fd #ftKeep{bottom:auto;top:calc(var(--fy,0px) / var(--k,1) * -1 + 10px);left:auto;right:6px;transform:none}
#fdList{position:absolute;left:30.5px;right:24px;top:calc((var(--st,0px) + var(--dn,0px) + 28px - var(--fy,0px)) / var(--k,1) + 98px);bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 52px);overflow-y:auto;-webkit-overflow-scrolling:touch;text-align:left;scrollbar-width:none;-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),transparent)}#fdList::-webkit-scrollbar{display:none}
#fdList .fw{font-size:14.8px;line-height:1.6;color:#bdab8c;margin:0 0 14px}#fdList .fws{margin-bottom:40px}#fdList .fsub+.fg{margin-top:34px}#ftPage.fd:not(.fr) .fg button{height:104px}@media (max-height:700px){#ftPage.fd:not(.fr) .fg button{height:86px!important}}@media (max-height:700px){#fdList .fg button{height:78px!important}#fdList .fws{margin-bottom:18px}#fdList .fw{margin-bottom:10px}} /* a small iPhone: all three still show without scrolling */#fdList .fsub{font-size:19px;font-weight:300;font-style:italic;color:#f4dfba;margin:-2px 0 18px} /* what is this?, under the title like a practice's line */
#fdList .fg{margin:-4px 0 24px}#fdList .fg button{display:flex;align-items:center;height:92px;width:100%;background:none;border:0;padding:0;font:inherit;font-size:15.7px;color:#f4dfba;text-align:left;cursor:pointer;transition:opacity .4s ease}#fdList .fg button.qa{margin-bottom:12px}#fdList .fg button.shut{opacity:.4}#fdList .fg i{width:72px;flex:none;display:flex;justify-content:center;margin:0 15px 0 -6px}#fdList .fg svg{display:block;overflow:visible}#fdList .fg small{display:block;font-size:13px;line-height:1.4;margin-top:3px;color:#8e7f69;white-space:nowrap}#fdList .fg small.ask{color:#f4dfba}
#fdList h4{font-size:11px;font-weight:400;letter-spacing:.06em;color:#716654;margin:26px 0 12px}
#fdList .fe{display:flex;gap:12px;margin:0 0 16px;font-size:14.8px;line-height:1.5;color:#bdab8c}#fdList .fe .mk{flex:none;width:.85em;height:1.12em;margin:.13em 1px 0 0}#fdList .fe .mk svg{display:block;width:100%!important;height:100%!important;margin:0!important;overflow:visible} /* a note's period and a question's mark, drawn, so they're told apart at a glance (Kevin, Dec 25) */
#fdList .fe .tx{flex:1;min-width:0;overflow-wrap:anywhere}#ftPage.fr #fdList .fe{background:#151310;border-radius:14px;padding:13px 16px 13px 14px;margin:0 0 10px;color:#ecd6b0}#ftPage.fr #fdList .fe .an{border-left:0;padding-left:20px;margin-top:8px;color:#f4dfba;font-style:italic;font-weight:300}#ftPage.fr #fdList .fe{position:relative}#ftPage.fr #fdList .fe.my{padding-top:32px}#fdList .to{position:absolute;top:0;right:0;padding:9px 16px 11px 28px;background:none;border:0;font:inherit;font-size:11.5px;line-height:1.4;color:#8e7f69;cursor:pointer}#fdList .to.rm{right:auto;left:0;padding:9px 28px 11px 14px}#fdList .to.rm.sure{color:#f4dfba}#fdList .fe{transition:opacity .4s ease}#fdList .fe.going{opacity:.4;pointer-events:none}#fdList .wkl{display:block;width:100%;text-align:left;background:none;border:0;font:inherit;font-size:11px;letter-spacing:.06em;color:#8e7f69;padding:14px 0;cursor:pointer} /* each question with its answer on one card, a darker grey, off-white words (Kevin, Dec 24) */#fdList .by,#fdList .pv{display:block;font-size:11px;color:#716654;margin-top:3px}
#fdList .an{margin:8px 0 0;padding:0 0 0 12px;border-left:1px solid #3c362b;color:#f4dfba}
#fdList .none{font-size:13px;color:#716654}
#ftPage.fd:not(.fr) #fdBar{display:none!important}#ftPage.fd:not(.fr) #fdList{bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 6px)}#ftPage.fr #fdList{bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 152px)!important;top:calc((var(--st,0px) + var(--dn,0px) + 28px - var(--fy,0px)) / var(--k,1) + 104px)} /* field holds the line of four; reflect holds the entries and ask · note (Kevin, Dec 24) */
#fdBar{position:absolute;left:0;right:0;bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 6px);display:flex;justify-content:flex-start;padding-left:30.5px;gap:30px;font-size:14.5px}#ftPage.fdw #fdBar{display:none}
#fdBar button,#fdW button{background:none;border:0;padding:10px 2px;font:inherit;color:#8e7f69;cursor:pointer;transition:color .4s ease}#fdBar button:active,#fdW button:active,#fdW button.on{color:#f4dfba}
#fdBar b{font-weight:400;color:#f4dfba;margin-right:6px}#fdBar{gap:44px;font-size:13.5px}#fdBar button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 4px}#fdBar i{display:block;width:40px;height:52px}#fdBar svg{display:block;width:40px!important;height:52px!important;margin:0!important}#ftPage.fr #fdBar{justify-content:center;padding-left:0;bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 58px)}#fdBar{pointer-events:none}#fdBar button{pointer-events:auto} /* the marks centred over their words, and the empty part of the bar never covers the way out (Kevin, Dec 24) */
#fdW{position:absolute;left:0;top:calc(var(--fy,0px) / var(--k,1) * -1);width:360px;height:calc(var(--sh,844px) / var(--k,1));background:#000;opacity:0;pointer-events:none;transition:opacity .5s ease;z-index:2}#fdW.on{opacity:1;pointer-events:auto}
#fdW .q{position:absolute;left:30.5px;right:24px;top:calc(var(--fy,0px) / var(--k,1) + 44.5px);font-size:19px;color:#f4dfba;text-align:left}#fdW .q b{font-weight:400;margin-right:10px}
#fdW textarea{position:absolute;left:30.5px;right:24px;top:calc(var(--fy,0px) / var(--k,1) + 96px);bottom:calc(var(--sh,844px) / var(--k,1) - var(--fy,0px) / var(--k,1) - var(--kr,413px) + 52px);min-height:60px;max-height:200px;background:none;border:0;outline:none;resize:none;color:#f4dfba;font-size:16px;line-height:1.5;font-family:inherit;padding:0;-webkit-user-select:text;user-select:text}
#fdW textarea::placeholder{color:#4c4437}
#fdW .acts{position:absolute;left:30.5px;right:24px;bottom:calc(var(--sh,844px) / var(--k,1) - var(--fy,0px) / var(--k,1) - var(--kr,413px) + 6px);top:auto;display:flex;gap:22px;align-items:center;font-size:14px}
/* reflect dialed in (4.63, Kevin, Dec 27: the texts "a little bit cumbersome", the title higher, ask and note smaller). Only this page: its title sits just under the clock
   and is a little smaller than the other pages', the cards are tighter, and ask and note are two-thirds their size, each still a full touch wide */
#ftPage.lp.fr .t{margin-top:calc((var(--st,0px) + var(--dn,0px) + 28px - var(--fy,0px)) / var(--k,1) + 6px)!important;font-size:25px}#ftPage.lp.fr .t svg{zoom:.85} /* the sign shrinks with its name */
#ftPage.fr #fdList{top:calc((var(--st,0px) + var(--dn,0px) + 28px - var(--fy,0px)) / var(--k,1) + 52px)!important;bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 124px)!important}
#ftPage.fr #fdList h4{margin:16px 0 10px}#ftPage.fr #fdList .fe{font-size:13.3px;padding:10px 14px 10px 13px;margin:0 0 8px;border-radius:12px}#ftPage.fr #fdList .fe.my{padding-top:29px}#ftPage.fr #fdList .fe .an{margin-top:5px;padding-left:16px}#ftPage.fr #fdList .to{font-size:11px;padding-top:8px}
#ftPage.fr #fdBar{bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 50px);gap:28px;font-size:12px}#ftPage.fr #fdBar button{padding:7px 10px;gap:4px}#ftPage.fr #fdBar i,#ftPage.fr #fdBar svg{width:26px!important;height:34px!important}
html:not(.keys) #fdW .acts{bottom:14px}html:not(.keys) #fdW textarea{bottom:auto;height:170px}
#fdW .acts .who{margin-right:auto;display:flex;gap:16px}#fdW .say{position:absolute;left:30.5px;right:24px;top:calc(var(--fy,0px) / var(--k,1) + 74px);font-size:12px;color:#8e7f69;text-align:left;min-height:16px}`;
document.head.appendChild(css);

const weekOf=at=>{try{return Math.max(1,window.referentFTWeekOf(at))}catch(e){return 1}};
/* the line of four under field's words (Kevin, Dec 24, sketch 2): Quale Collective first, a little apart, then droplets and stream (wonder is on the wheel since Dec 26),
   each with its name. One line's thickness whatever the sign's size; the stream widest, but only a little, the eye and the flower about equal.
   Its name lives in one place: window.referentQAName (index.html) */
const C='#f4dfba',sv=(w,h,q,m)=>`<svg style="width:${(w*m).toFixed(1)}px;height:${(h*m).toFixed(1)}px" viewBox="${-w/2} ${-h/2} ${w} ${h}">${q}</svg>`;
/* the stream here: shorter and taller than its sign elsewhere, deeper waves, the two lines further apart (Kevin, Dec 24) */
const STREAMG=()=>{try{return window.referentSign.g('stream',C)}catch(e){return ''}}; /* one stream everywhere, the titles' (Dec 24) */
const SAW=()=>{try{return window.referentSign.g('reflect',C)}catch(e){return ''}}; /* reflect: the saw wave (Kevin, Dec 24) */
const DROP=()=>{try{return window.referentSign.g('droplet',C)}catch(e){return ''}};
/* under stream's name "vote for the date", then its date; under the drop's, the next one (Kevin, Dec 25: "next to each of those in field"). White only while there's a vote you haven't given */
function when(k){let x=null;try{x=k==='stream'?window.referentStream.when():k==='droplet'?window.referentDrop.when():null}catch(e){}return x?`<small${x.w?' class="ask"':''}>${esc(x.t.length>29?x.t.replace(/([a-z]{3})[a-z]*day,/,'$1,'):x.t)}</small>`:''} /* a long one, wednesday, february 24, 10:30am, says wed */
function line(){const q=k=>{try{return window.referentFieldState(k)}catch(e){return true}};const n=window.referentQAName||'';
  const R=[['reflect',sv(92,32,SAW(),.64),'reflect'] /* first (Kevin, Dec 24): ask a question and leave a note live behind it */,/* Quale Collective left field (Kevin, Dec 24: "a different thing"); its page stays, with nothing leading to it for now */['droplet',sv(50,70,DROP(),.6),'drop'],['stream',sv(80,50,STREAMG(),.725),'stream'] /* the droplet about as tall as the stream, with the same line (Kevin, Dec 24: "just too big"). The size is a style, since #ftPage's rule for every sign overrides a width attribute and had drawn all three in one box */];
  return '<div class="fg">'+R.map(([k,g,t])=>`<button data-k="${k}" class="${k==='qa'?'qa ':''}${q(k)?'':'shut'}"><i>${g}</i><span>${esc(t)}${when(k)}</span></button>`).join('')+'</div>'}
/* one entry on its card. Your own says who sees it, in the corner, and a touch on that changes it; everyone else's is always for everyone, so it says nothing.
   Kevin's answer is under it, further in, in italics (Kevin, Dec 24) */
const openW=new Set();
let sure=0,sureAt=0,sureT=0,going=0; /* the entry whose remove was touched once, and the one being removed */
/* the note's dot is larger than on its button, for its size here: as wide as the question mark is */
const MK=k=>k==='q'?window.referentSign.mark('ask'):window.referentSign.period();
function card(e){const s=sure===e.n;return `<div class="fe${e.mine?' my':''}${going===e.n?' going':''}"><i class="mk">${MK(e.kind)}</i><div class="tx">${esc(e.text)}${e.host?'<span class="by">kevin</span>':''}${e.answer?`<div class="an">${esc(e.answer)}</div>`:''}${e.held&&!e.private?'<span class="pv">only you see the answer</span>':''}</div>${e.mine?`<button class="to rm${s?' sure':''}" data-rm="${e.n}"${s?'':` aria-label="remove this ${e.kind==='q'?'question':'note'}"`}>${e.gone?'not removed':s?(e.answer?'touch again to remove it and kevin’s answer':'touch again to remove'):'remove'}</button>`:''}${e.mine&&!s?`<button class="to" data-n="${e.n}" aria-label="who sees this: ${e.private?'only kevin':'everyone'}. change it">${e.no?'not changed':e.private?'only kevin':'everyone'}</button>`:''}</div>`}
async function turn(n){const e=S.entries.find(x=>x.n===n);if(!e||sending)return;sending=true;e.private=!e.private;delete e.no;draw();let ok=false;
  try{ok=(await fetch(SERVER+'/field/private?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,n,private:e.private})})).ok}catch(_){}
  sending=false;if(ok){await pull();return}e.private=!e.private;e.no=1;draw();setTimeout(()=>{delete e.no;draw()},2200)}
/* remove: the first touch asks, the second does it. A quick double tap counts as one */
async function remove(n){const e=S.entries.find(x=>x.n===n);if(!e||sending)return;const t=Date.now();clearTimeout(sureT);
  if(sure!==n){sure=n;sureAt=t;delete e.gone;draw();sureT=setTimeout(()=>{sure=0;draw()},4000);return}
  if(t-sureAt<500){sureT=setTimeout(()=>{sure=0;draw()},4000);return}
  sure=0;going=n;sending=true;draw();let ok=false;
  try{const r=await fetch(SERVER+'/field/mine/remove?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,n})});ok=r.ok||r.status===404}catch(_){} /* 404: already gone */
  sending=false;going=0;
  if(ok){asked++;S.entries=S.entries.filter(x=>x.n!==n);delete S.seen[n];save();draw();pull();return}
  const c=S.entries.find(x=>x.n===n);if(c){c.gone=1;draw();setTimeout(()=>{delete c.gone;draw()},2200)}}
function draw(){if(!page)return;const L=$('#fdList');if(!L)return;const keep=L.scrollTop;
  const words=(window.FT_FIELD_WORDS||[]).map(esc).join('<br>').split('<br><br>').map(x=>`<p class="fw">${x}</p>`).join(''),sub=window.FT_FIELD_SUB?`<p class="fsub">${esc(window.FT_FIELD_SUB)}</p>`:'';
  const by={};S.entries.forEach(e=>{const w=weekOf(e.at);(by[w]=by[w]||[]).push(e)});
  const W=weekOf(Date.now()),ws=Object.keys(by).map(Number).sort((a,b)=>b-a); /* this week first and open; each week that's over is one line, newest first, that a tap opens and closes (Kevin, Dec 24) */
  if(mode==='r'){let n=0;S.entries.forEach(e=>{const w=weekOf(e.at);if(e.answer&&S.seen[e.n]!==e.answered){if(w<W)openW.add(w);S.seen[e.n]=e.answered;n=1}});if(n)save()} /* a week with an answer this phone hasn't seen opens by itself */
  if(mode==='f'){L.innerHTML=sub+(words?`<div class="fws">${words}</div>`:'')+line();L.scrollTop=keep;return}
  L.innerHTML='<div class="frTop"></div>' /* kept for the check-in, which may sit here with its switch (Kevin, Dec 24); empty until that's settled */+(ws.length?ws.map(w=>{const past=w<W,on=!past||openW.has(w);return (past?`<button class="wkl" data-wk="${w}" aria-expanded="${on}">week ${w}</button>`:`<h4>week ${w}</h4>`)+(on?by[w].map(card).join(''):'')}).join(''):'<p class="none">nothing here yet.</p>');
  L.scrollTop=keep;}

let asked=0; /* only the newest answer counts: one asked for before a removal would bring the entry back */
async function pull(){const a=++asked;try{const r=await fetch(SERVER+'/field?copy='+COPY+'&id='+id,{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(a===asked&&j&&Array.isArray(j.entries)){S.entries=j.entries;save();draw()}}catch(e){}}
function build(){
  if(!$('#fdList')){const l=document.createElement('div');l.id='fdList';page.appendChild(l);
    l.addEventListener('click',e=>{const c=e.target.closest('.wkl,.to');if(c){e.stopPropagation();if(c.dataset.rm)remove(+c.dataset.rm);else if(c.dataset.n)turn(+c.dataset.n);else{const w=+c.dataset.wk;openW.has(w)?openW.delete(w):openW.add(w);draw()}return}const b=e.target.closest('.fg button');if(!b)return;e.stopPropagation();try{window.referentFieldGo(b.dataset.k,b)}catch(_){}})}
  if(!$('#fdBar')){const b=document.createElement('div');b.id='fdBar';b.innerHTML='<button data-k="q" aria-label="ask a question"><i>'+window.referentSign.mark('ask')+'</i><span>ask</span></button><button data-k="n" aria-label="leave a note"><i>'+window.referentSign.mark('note')+'</i><span>note</span></button>' /* drawn as signs, the size of field's, one word under each (Kevin, Dec 24: "much bigger") */;page.appendChild(b);
    b.querySelectorAll('button').forEach(x=>x.onclick=e=>{e.stopPropagation();write(x.dataset.k)})}
  if(!$('#fdW')){const w=document.createElement('div');w.id='fdW';w.innerHTML='<p class="q"></p><p class="say" aria-live="polite"></p><textarea maxlength="'+MAX+'" enterkeyhint="done"></textarea><div class="acts"><span class="who"><button class="ev on">everyone</button><button class="pv">only kevin</button></span><button class="cx">cancel</button><button class="ok">keep</button></div>';page.appendChild(w);
    const who=v=>{priv=v;w.querySelector('.pv').classList.toggle('on',v);w.querySelector('.ev').classList.toggle('on',!v)}; /* both shown, the chosen one white, so it never reads as a promise (Dec 24) */
    w.querySelector('.pv').onclick=e=>{e.stopPropagation();who(true)};w.querySelector('.ev').onclick=e=>{e.stopPropagation();who(false)};
    w.querySelector('.cx').onclick=e=>{e.stopPropagation();unwrite()};
    w.querySelector('.ok').onclick=e=>{e.stopPropagation();send()};
    w.querySelector('textarea').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
    w.addEventListener('click',e=>e.stopPropagation())}}
function write(k){kind=k;priv=false;const w=$('#fdW');w.querySelector('.q').innerHTML=k==='q'?'<b>?</b>ask a question':'<b>.</b>leave a note';w.querySelector('.say').textContent='';
  w.querySelector('.pv').classList.remove('on');w.querySelector('.ev').classList.add('on');const t=w.querySelector('textarea');t.value='';t.placeholder=k==='q'?'about anything':'about anything';w.classList.add('on');page.classList.add('fdw');document.body.classList.add('fdwr');setTimeout(()=>t.focus(),60)}
function unwrite(){const w=$('#fdW');if(!w)return;const t=w.querySelector('textarea');t.blur();w.classList.remove('on');page.classList.remove('fdw');document.body.classList.remove('fdwr')}
async function send(){if(sending)return;const w=$('#fdW'),t=w.querySelector('textarea'),text=t.value.trim();if(!text){unwrite();return}
  sending=true;w.querySelector('.say').textContent='';
  try{const r=await fetch(SERVER+'/field/add?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,kind,text,private:priv})});
    if(r.ok){unwrite();await pull()}else w.querySelector('.say').textContent=r.status===429?'that’s enough for today. it’s kept here; try tomorrow.':'not sent. try again.'}
  catch(e){w.querySelector('.say').textContent='not sent. no connection? try again.'}
  sending=false}

window.referentField={id, /* stream.js votes with it too */
  open(el,m){page=el;mode=m==='r'?'r':'f';openW.clear();clearTimeout(sureT);sure=0;el.classList.add('fd');el.classList.toggle('fr',mode==='r');build();unwrite();draw();pull();if(mode==='f')[window.referentStream,window.referentDrop].forEach(x=>{try{x.peek().then(()=>{if(page&&mode==='f')draw()})}catch(e){}});clearInterval(timer);timer=setInterval(()=>{if(page&&page.classList.contains('on')&&!document.hidden)pull()},POLL)},
  close(){if(!page)return;unwrite();page.classList.remove('fd','fr');clearInterval(timer);page=null},
  busy(){const w=$('#fdW');return !!(w&&w.classList.contains('on'))}};
})();
