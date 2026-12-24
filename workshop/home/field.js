/* field (field test no. 1, Kevin, Dec 23-24): the group's questions and notes, behind the tuft on home. Field holds only these; the
   cup holds the talks and incense the quotes. One shared page, grouped by week, no names. Two kinds, marked beside each entry:
   ? a question, · a note. At the bottom, two plain words: "? ask a question" and ". leave a note". Either can be kept private,
   by choosing between "everyone" and "only kevin", both always shown, the chosen one white (Dec 24). Kevin answers questions under them, signed "kevin", from the field
   guide; notes never get a reply, and nothing else can be done to an entry.
   The service is referent-light's droplet (src/field.js). What leaves the phone: what's written, and this phone's random id, so
   its own private entries can be shown back to it; the service keeps only a hash of the id and never says who wrote what.
   Saved here: the id (referent-home-field-id) and the last page the service gave (referent-home-field), to show when offline.
   For home: referentField.open(page) draws field into #ftPage; close() when it's left. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-field',IDK=K+'-id',COPY=K.split('-')[1],MAX=400,POLL=60e3;
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let S={entries:[]};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const id=(()=>{let v='';try{v=localStorage.getItem(IDK)||''}catch(e){}if(!/^[a-z0-9]{24}$/.test(v)){const a=new Uint8Array(24);crypto.getRandomValues(a);v=[...a].map(x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');try{localStorage.setItem(IDK,v)}catch(e){}}return v})();
let page=null,timer=0,kind='',priv=false,sending=false,mode='f'; /* mode: 'f' field (the words and the line of four), 'r' reflect (the group's questions and notes) */
const $=s=>page&&page.querySelector(s);

const css=document.createElement('style');css.textContent=`
#ftPage:not(.fd) #fdList,#ftPage:not(.fd) #fdBar,#ftPage:not(.fd) #fdW{display:none}#ftPage.fd .w{display:none}#ftPage.fd #ftKeep{bottom:auto;top:calc(var(--fy,0px) / var(--k,1) * -1 + 10px);left:auto;right:6px;transform:none}
#fdList{position:absolute;left:30.5px;right:24px;top:calc((var(--st,0px) + 12px - var(--fy,0px)) / var(--k,1) + 98px);bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 52px);overflow-y:auto;-webkit-overflow-scrolling:touch;text-align:left;scrollbar-width:none;-webkit-mask-image:linear-gradient(#000 calc(100% - 26px),transparent)}#fdList::-webkit-scrollbar{display:none}
#fdList .fw{font-size:14.8px;line-height:1.6;color:#b8b5b0;margin:0 0 14px}#fdList .fws{margin-bottom:40px}#fdList .fsub+.fg{margin-top:34px}#ftPage.fd:not(.fr) .fg button{height:104px}@media (max-height:700px){#ftPage.fd:not(.fr) .fg button{height:86px!important}}@media (max-height:700px){#fdList .fg button{height:78px!important}#fdList .fws{margin-bottom:18px}#fdList .fw{margin-bottom:10px}} /* a small iPhone: all three still show without scrolling */#fdList .fsub{font-size:19px;font-weight:300;font-style:italic;color:#faf9f6;margin:-2px 0 18px} /* what is this?, under the title like a practice's line */
#fdList .fg{margin:-4px 0 24px}#fdList .fg button{display:flex;align-items:center;height:92px;width:100%;background:none;border:0;padding:0;font:inherit;font-size:15.7px;color:#faf9f6;text-align:left;cursor:pointer;transition:opacity .4s ease}#fdList .fg button.qa{margin-bottom:12px}#fdList .fg button.shut{opacity:.4}#fdList .fg i{width:72px;flex:none;display:flex;justify-content:center;margin:0 15px 0 -6px}#fdList .fg svg{display:block;overflow:visible}
#fdList h4{font-size:11px;font-weight:400;letter-spacing:.06em;color:#6e6c69;margin:26px 0 12px}
#fdList .fe{display:flex;gap:12px;margin:0 0 16px;font-size:14.8px;line-height:1.5;color:#b8b5b0}#fdList .fe .mk{flex:none;width:10px;color:#faf9f6;font-style:normal;text-align:center}
#fdList .fe .tx{flex:1;min-width:0;overflow-wrap:anywhere}#ftPage.fr #fdList .fe{background:#141312;border-radius:14px;padding:13px 16px 13px 14px;margin:0 0 10px;color:#e6e3dd}#ftPage.fr #fdList .fe .an{border-left:0;padding-left:0;margin-top:8px;color:#faf9f6} /* each question with its answer on one card, a darker grey, off-white words (Kevin, Dec 24) */#fdList .by,#fdList .pv{display:block;font-size:11px;color:#6e6c69;margin-top:3px}
#fdList .an{margin:8px 0 0;padding:0 0 0 12px;border-left:1px solid #3a3936;color:#faf9f6}
#fdList .none{font-size:13px;color:#6e6c69}
#ftPage.fd:not(.fr) #fdBar{display:none!important}#ftPage.fd:not(.fr) #fdList{bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 6px)}#ftPage.fr #fdList{bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 100px)!important;top:calc((var(--st,0px) + 12px - var(--fy,0px)) / var(--k,1) + 104px)} /* field holds the line of four; reflect holds the entries and ask · note (Kevin, Dec 24) */
#fdBar{position:absolute;left:0;right:0;bottom:calc((var(--sh,844px) - var(--fy,0px)) / var(--k,1) * -1 + 413px + var(--sb,0px) / var(--k,1) + 6px);display:flex;justify-content:flex-start;padding-left:30.5px;gap:30px;font-size:14.5px}#ftPage.fdw #fdBar{display:none}
#fdBar button,#fdW button{background:none;border:0;padding:10px 2px;font:inherit;color:#8a8784;cursor:pointer;transition:color .4s ease}#fdBar button:active,#fdW button:active,#fdW button.on{color:#faf9f6}
#fdBar b{font-weight:400;color:#faf9f6;margin-right:6px}#fdBar{gap:44px;font-size:13.5px}#fdBar button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 4px}#fdBar i{display:block;width:40px;height:52px}#fdBar svg{display:block;width:40px!important;height:52px!important}
#fdW{position:absolute;left:0;top:calc(var(--fy,0px) / var(--k,1) * -1);width:360px;height:calc(var(--sh,844px) / var(--k,1));background:#000;opacity:0;pointer-events:none;transition:opacity .5s ease;z-index:2}#fdW.on{opacity:1;pointer-events:auto}
#fdW .q{position:absolute;left:30.5px;right:24px;top:calc(var(--fy,0px) / var(--k,1) + 44.5px);font-size:19px;color:#faf9f6;text-align:left}#fdW .q b{font-weight:400;margin-right:10px}
#fdW textarea{position:absolute;left:30.5px;right:24px;top:calc(var(--fy,0px) / var(--k,1) + 96px);bottom:calc(var(--sh,844px) / var(--k,1) - var(--fy,0px) / var(--k,1) - var(--kr,413px) + 52px);min-height:60px;max-height:200px;background:none;border:0;outline:none;resize:none;color:#faf9f6;font-size:16px;line-height:1.5;font-family:inherit;padding:0;-webkit-user-select:text;user-select:text}
#fdW textarea::placeholder{color:#4a4845}
#fdW .acts{position:absolute;left:30.5px;right:24px;bottom:calc(var(--sh,844px) / var(--k,1) - var(--fy,0px) / var(--k,1) - var(--kr,413px) + 6px);top:auto;display:flex;gap:22px;align-items:center;font-size:14px}
html:not(.keys) #fdW .acts{bottom:14px}html:not(.keys) #fdW textarea{bottom:auto;height:170px}
#fdW .acts .who{margin-right:auto;display:flex;gap:16px}#fdW .say{position:absolute;left:30.5px;right:24px;top:calc(var(--fy,0px) / var(--k,1) + 74px);font-size:12px;color:#8a8784;text-align:left;min-height:16px}`;
document.head.appendChild(css);

const weekOf=at=>{try{return Math.max(1,window.referentFTWeekOf(at))}catch(e){return 1}};
/* the line of four under field's words (Kevin, Dec 24, sketch 2): the school first, a little apart, then witness, droplets and stream,
   each with its name. One line's thickness whatever the sign's size; the stream widest, but only a little, the eye and the flower about equal.
   The school's name lives in one place: window.referentQAName (index.html) */
const C='#faf9f6',sv=(w,h,q,m)=>`<svg style="width:${(w*m).toFixed(1)}px;height:${(h*m).toFixed(1)}px" viewBox="${-w/2} ${-h/2} ${w} ${h}">${q}</svg>`;
const EYE=(()=>{const e=.82;return `<g transform="scale(${e})"><path d="M-40 0C-24 -29 24 -29 40 0C24 29 -24 29 -40 0Z" fill="${C}" stroke="${C}" stroke-width="${(5/e).toFixed(2)}" stroke-linejoin="round"/><circle r="23" fill="#000"/></g>`})();
/* Quale Academy's sign (Kevin, Dec 24: "a little fatter"): six petals whose gaps are origin's asterisk, drawn as in academy.js. n: petals filled, 0 to 6; here always 0 for now */
function academySign(c,n,s){c=c||C;n=n||0;s=s||1;const w=5/s,a=2*w,L=34.64-a*.8660254,x=L*.8660254,y=L/2,T=x+12.5,f=v=>v.toFixed(2);
  const d=`M0 0L${f(x)} ${f(y)}C${f(x+5.6)} ${f(y+3.23)} ${f(T)} ${f(y*.62)} ${f(T)} 0C${f(T)} ${f(-y*.62)} ${f(x+5.6)} ${f(-y-3.23)} ${f(x)} ${f(-y)}Z`;
  return `<g transform="scale(${s})">`+[-60,0,60,120,180,240].map((q,i)=>`<path transform="rotate(${q}) translate(${f(a)} 0)" d="${d}" fill="${i<n?c:'none'}" stroke="${c}" stroke-width="${f(w)}" stroke-linejoin="round"/>`).join('')+'</g>'}
const FLOWER=academySign(C,0,.74);
/* the stream here: shorter and taller than its sign elsewhere, deeper waves, the two lines further apart (Kevin, Dec 24) */
const STREAMG=()=>{try{return window.referentSign.g('stream',C)}catch(e){return ''}}; /* one stream everywhere, the titles' (Dec 24) */
const SAW=()=>{try{return window.referentSign.g('reflect',C)}catch(e){return ''}}; /* reflect: the saw wave (Kevin, Dec 24) */
const DROP=()=>{try{return window.referentSign.g('droplet',C)}catch(e){return ''}};
function line(){const q=k=>{try{return window.referentFieldState(k)}catch(e){return true}};const n=window.referentQAName||'';
  const R=[['reflect',sv(92,32,SAW(),.64),'reflect'] /* first (Kevin, Dec 24): ask a question and leave a note live behind it */,/* Quale Academy left field (Kevin, Dec 24: "a different thing"); its page stays, with nothing leading to it for now */['witness',sv(80,50,EYE,.725),'witness'],['droplet',sv(50,70,DROP(),.6),'droplet'],['stream',sv(80,50,STREAMG(),.725),'stream'] /* the droplet about as tall as the stream, with the same line (Kevin, Dec 24: "just too big"). The size is a style, since #ftPage's rule for every sign overrides a width attribute and had drawn all three in one box */];
  return '<div class="fg">'+R.map(([k,g,t])=>`<button data-k="${k}" class="${k==='qa'?'qa ':''}${q(k)?'':'shut'}"><i>${g}</i><span>${esc(t)}</span></button>`).join('')+'</div>'}
function draw(){if(!page)return;const L=$('#fdList');if(!L)return;const keep=L.scrollTop;
  const words=(window.FT_FIELD_WORDS||[]).map(esc).join('<br>').split('<br><br>').map(x=>`<p class="fw">${x}</p>`).join(''),sub=window.FT_FIELD_SUB?`<p class="fsub">${esc(window.FT_FIELD_SUB)}</p>`:'';
  const by={};S.entries.forEach(e=>{const w=weekOf(e.at);(by[w]=by[w]||[]).push(e)});
  const ws=Object.keys(by).map(Number).sort((a,b)=>a-b);
  if(mode==='f'){L.innerHTML=sub+(words?`<div class="fws">${words}</div>`:'')+line();L.scrollTop=keep;return}
  L.innerHTML='<div class="frTop"></div>' /* kept for the check-in, which may sit here with its switch (Kevin, Dec 24); empty until that's settled */+(ws.length?ws.map(w=>`<h4>week ${w}</h4>`+by[w].map(e=>`<div class="fe"><i class="mk">${e.kind==='q'?'?':'·'}</i><div class="tx">${esc(e.text)}${e.host?'<span class="by">kevin</span>':''}${e.private?'<span class="pv">only kevin sees this</span>':''}${e.answer?`<div class="an">${esc(e.answer)}<span class="by">kevin</span></div>`:''}</div></div>`).join('')).join(''):'<p class="none">nothing here yet.</p>');
  L.scrollTop=keep;
  const b=$('#fdBar');if(b)b.hidden=!canWrite()}
const canWrite=()=>{try{return !!window.referentFieldCanWrite()}catch(e){return true}};

async function pull(){try{const r=await fetch(SERVER+'/field?copy='+COPY+'&id='+id,{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j&&Array.isArray(j.entries)){S.entries=j.entries;save();draw()}}catch(e){}}
function build(){
  if(!$('#fdList')){const l=document.createElement('div');l.id='fdList';page.appendChild(l);
    l.addEventListener('click',e=>{const b=e.target.closest('.fg button');if(!b)return;e.stopPropagation();try{window.referentFieldGo(b.dataset.k,b)}catch(_){}})}
  if(!$('#fdBar')){const b=document.createElement('div');b.id='fdBar';b.innerHTML='<button data-k="q" aria-label="ask a question"><i><svg viewBox="-20 -26 40 52"><path d="M-11 -11C-11 -19 -5 -23 1 -23C8 -23 12 -18 12 -12C12 -5 6 -3 2 1C0 3 0 5 0 8" fill="none" stroke="#faf9f6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cy="19" r="3.6" fill="#faf9f6"/></svg></i><span>ask</span></button><button data-k="n" aria-label="leave a note"><i><svg viewBox="-20 -26 40 52"><circle cy="13" r="9" fill="#faf9f6"/></svg></i><span>note</span></button>' /* drawn as signs, the size of field's, one word under each (Kevin, Dec 24: "much bigger") */;page.appendChild(b);
    b.querySelectorAll('button').forEach(x=>x.onclick=e=>{e.stopPropagation();write(x.dataset.k)})}
  if(!$('#fdW')){const w=document.createElement('div');w.id='fdW';w.innerHTML='<p class="q"></p><p class="say" aria-live="polite"></p><textarea maxlength="'+MAX+'" enterkeyhint="done"></textarea><div class="acts"><span class="who"><button class="ev on">everyone</button><button class="pv">only kevin</button></span><button class="cx">cancel</button><button class="ok">keep</button></div>';page.appendChild(w);
    const who=v=>{priv=v;w.querySelector('.pv').classList.toggle('on',v);w.querySelector('.ev').classList.toggle('on',!v)}; /* both shown, the chosen one white, so it never reads as a promise (Dec 24) */
    w.querySelector('.pv').onclick=e=>{e.stopPropagation();who(true)};w.querySelector('.ev').onclick=e=>{e.stopPropagation();who(false)};
    w.querySelector('.cx').onclick=e=>{e.stopPropagation();unwrite()};
    w.querySelector('.ok').onclick=e=>{e.stopPropagation();send()};
    w.querySelector('textarea').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
    w.addEventListener('click',e=>e.stopPropagation())}}
function write(k){kind=k;priv=false;const w=$('#fdW');w.querySelector('.q').innerHTML=k==='q'?'<b>?</b>ask a question':'<b>.</b>leave a note';w.querySelector('.say').textContent='';
  w.querySelector('.pv').classList.remove('on');w.querySelector('.ev').classList.add('on');const t=w.querySelector('textarea');t.value='';t.placeholder=k==='q'?'about anything':'about anything';w.classList.add('on');page.classList.add('fdw');setTimeout(()=>t.focus(),60)}
function unwrite(){const w=$('#fdW');if(!w)return;const t=w.querySelector('textarea');t.blur();w.classList.remove('on');page.classList.remove('fdw')}
async function send(){if(sending)return;const w=$('#fdW'),t=w.querySelector('textarea'),text=t.value.trim();if(!text){unwrite();return}
  sending=true;w.querySelector('.say').textContent='';
  try{const r=await fetch(SERVER+'/field/add?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,kind,text,private:priv})});
    if(r.ok){unwrite();await pull()}else w.querySelector('.say').textContent=r.status===429?'that’s enough for today. it’s kept here; try tomorrow.':'not sent. try again.'}
  catch(e){w.querySelector('.say').textContent='not sent. no connection? try again.'}
  sending=false}

window.referentField={id, /* stream.js votes with it too */
  open(el,m){page=el;mode=m==='r'?'r':'f';el.classList.add('fd');el.classList.toggle('fr',mode==='r');build();unwrite();draw();pull();clearInterval(timer);timer=setInterval(()=>{if(page&&page.classList.contains('on')&&!document.hidden)pull()},POLL)},
  close(){if(!page)return;unwrite();page.classList.remove('fd','fr');clearInterval(timer);page=null},
  busy(){const w=$('#fdW');return !!(w&&w.classList.contains('on'))}};
})();
