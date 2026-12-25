/* field guide · incense (Kevin, Dec 24): the lines the group has offered, with no name: nothing here knows who wrote one.
   They need no yes (Dec 25): each has its day as soon as it's offered, one a day in the order offered, at least 3 days on, when it burns on everyone's
   incense in place of a quote. The ones to come are first, with their days. "hold back" is Kevin's veto: the line goes to the end, its day has a quote
   again, and it can be brought back. Then the ones that have burned. The guide's first page says how many are new since this page was last open.
   Kevin can write a line too (Dec 25), from the pen at the bottom. It needs no yes: it has its day at once, the next free one unless Kevin picks
   another. A day has one line, so picking one that's taken says so and goes on to the next free day after it. It looks like the group's.
   Needs guide.js (window.guideAPI) for the words and the service. The service is referent-light's droplet (src/incense.js). */
{
const A=()=>window.guideAPI,$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const PEN='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8-8 3 3-8 8-4 1z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg>';
const CHECK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SEEN='referent-workshop-guide-incense';let S=null,trouble='',busy=false,seen=0;try{seen=+localStorage.getItem(SEEN)||0}catch(e){}
let W=null; /* the line being written: {text, day ('' until one is picked: the next free one), key, say} */
const css=document.createElement('style');css.textContent=`
#incense{padding-bottom:110px}#incense .list{max-width:var(--col);margin:0 auto}
#incense .ln{display:flex;align-items:flex-start;gap:calc(40*var(--s));padding:calc(26*var(--s)) 0;border-top:1px solid var(--line);font-size:calc(22*var(--s));line-height:1.45;color:var(--grey)}#incense .list>.ln:first-child{border-top:0}
#incense .ln p{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere}#incense .ln.next p{color:var(--ink);font-size:calc(29*var(--s));line-height:1.4}
#incense .ln span{flex:none;display:flex;gap:calc(26*var(--s));font-size:calc(20*var(--s));line-height:1.6}#incense .ln.next span{padding-top:calc(5*var(--s))}#incense .ln button{padding:0 calc(4*var(--s))}
#incense .none,#incense .say{color:var(--grey);font-size:calc(21*var(--s))}#incense .say{margin-top:calc(30*var(--s))}#incense .rest{margin-top:calc(70*var(--s))}
#incense form.wd{max-width:calc(420*var(--s));margin:12vh auto 0}#incense form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--grey);outline:none;user-select:text;-webkit-user-select:text}
#incense form.ln{display:block;border:0;padding-top:0;color:var(--ink)}#incense form.ln textarea{display:block;width:100%;box-sizing:border-box;margin:0;padding:calc(8*var(--s)) 0;background:none;border:0;border-bottom:1px solid var(--grey);border-radius:0;color:var(--ink);font:inherit;font-size:calc(29*var(--s));line-height:1.4;resize:none;outline:none;user-select:text;-webkit-user-select:text}
#incense form.ln .to{display:flex;align-items:center;gap:calc(26*var(--s));margin-top:calc(16*var(--s))}#incense form.ln .to label{flex:1;position:relative}#incense form.ln input{padding:4px 0;border-bottom:1px solid transparent;outline:none;accent-color:var(--ink);user-select:text;-webkit-user-select:text;color:var(--soft)}#incense form.ln input:focus{border-color:var(--grey);color:var(--ink)}
#incense form.ln .ok{width:calc(44*var(--s));height:calc(44*var(--s));padding:calc(6*var(--s));color:var(--ink)}#incense form.ln .ok svg{width:100%;height:100%}
#incense .add{position:fixed;left:0;right:0;bottom:0;padding:calc(50*var(--s)) 0 calc(20*var(--s));background:linear-gradient(rgba(220,202,168,0),var(--paper) 55%);display:flex;justify-content:center;font-size:calc(21*var(--s));pointer-events:none}#incense .add button{pointer-events:auto;padding:10px 4px;width:calc(110*var(--s))}#incense .add svg{display:block;width:calc(56*var(--s));height:calc(56*var(--s));margin:0 auto calc(8*var(--s));color:var(--ink)}#incense .bl{z-index:1}
@media(max-width:620px){#incense{padding-bottom:var(--foot)}#incense .ln{display:block;padding:12px 0;font-size:16px}#incense .ln.next p{font-size:19px}#incense .ln span,#incense .ln.next span{font-size:15px;gap:22px;padding-top:6px;align-items:baseline}#incense .ln button{padding:5px 8px 5px 0}#incense .none,#incense .say{font-size:16px}#incense .rest{margin-top:26px}#incense form.ln textarea{font-size:19px}#incense form.ln .to{gap:20px;margin-top:10px}#incense form.ln input{font-size:16px}#incense form.ln .ok{width:40px;height:40px;padding:7px}#incense form.ln .say{margin-top:10px}#incense .add{font-size:16px;padding:16px 0 calc(env(safe-area-inset-bottom,0px) + 8px)}#incense .add svg{width:30px;height:30px;margin-bottom:4px}#incense .add button{width:76px;padding:4px}}`;
document.head.appendChild(css);
const named=k=>new Date(k+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toLowerCase();
const fail=e=>{trouble=e&&e.words?'words':'away'},got=j=>{if(j&&Array.isArray(j.lines)){S=j;trouble=''}else trouble='away'};
async function load(){try{got(await A().ask('/incense/all'))}catch(e){fail(e)}draw();A().home()}
async function post(what,n){if(busy)return;busy=true;try{got(await A().ask('/incense/'+what,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n})}))}catch(e){fail(e)}busy=false;draw();A().home()}
/* the days: S.today is the service's (Santa Fe). A line can come from the day after tomorrow on, because phones fetch theirs the day before */
const plus=(k,n)=>new Date(Date.parse(k)+n*864e5).toISOString().slice(0,10),has=k=>S.lines.some(l=>l.state==='yes'&&l.day===k);
const free=k=>{const first=plus(S.today,2);if(!k||k<first)k=first;while(has(k))k=plus(k,1);return k};
const write=()=>{W={text:'',day:'',key:[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join(''),say:''};draw()};
/* a day that's taken keeps its line; this one goes to the next free day after it */
function pick(k){const f=free(k);W.say=!k||f===k?'':k<plus(S.today,2)?'the soonest is '+named(f)+'.':named(k)+' has a line already. the next free day is '+named(f)+'.';W.day=f}
async function add(){if(busy||!W||!W.text.trim())return;busy=true;const w=W;w.say='';
  try{const j=await A().ask('/incense/add',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:w.key,text:w.text.trim(),day:w.day||undefined})});
    if(j.ok){got(j);W=null}else{const k=w.day;got(await A().ask('/incense/all'));if((j.why==='taken'||j.why==='day')&&k)pick(k);if(!w.say)w.say='that didn’t work. try again.'}}
  catch(e){fail(e);if(trouble==='away'){trouble='';w.say='the service can’t be reached. your line is still here; try again in a moment.'}}
  busy=false;draw();A().home()}
const form=()=>`<form class="ln"><textarea rows="2" maxlength="300" aria-label="your line">${esc(W.text)}</textarea><div class="to"><label><input type="date" value="${W.day||free()}" min="${plus(S.today,2)}" max="${plus(S.today,400)}" aria-label="the day it burns" required></label><button type="button" data-x>cancel</button><button class="ok" aria-label="keep it for that day">${CHECK}</button></div>${W.say?`<p class="say" role="status">${W.say}</p>`:''}</form>`;
const row=(l,c,x)=>`<div class="ln ${c}"><p>${esc(l.text)}</p><span>${x}</span></div>`,B=(what,n,t)=>`<button data-w="${what}" data-n="${n}">${t}</button>`;
function draw(){const el=$('#incense');if(!el)return;const top=A().head('incense','incense'),back='<button class="bl">home</button>',keep=el.scrollTop;
  if(trouble==='words'||!A().hasWords()){if(el.querySelector('form.wd')&&trouble!=='words')return;el.innerHTML=top+'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form>'+back;
    el.querySelector('form').onsubmit=e=>{e.preventDefault();const w=e.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';load()};el.querySelector('.bl').onclick=()=>A().go('home');A().fit(el);return}
  const L=S?S.lines:[],is=f=>L.filter(f),yes=is(l=>l.state==='yes').sort((a,b)=>a.day<b.day?-1:1),next=yes.filter(l=>l.day>=S.today),burned=yes.filter(l=>l.day<S.today).reverse(),gone=is(l=>l.state==='gone').reverse();
  if(L.length&&A().at()==='incense'){seen=Math.max(seen,...L.map(l=>l.n));try{localStorage.setItem(SEEN,seen)}catch(e){}}
  const group=h=>h?`<div class="list rest">${h}</div>`:'';
  if(W&&S&&el.contains(document.activeElement)&&document.activeElement.form&&!trouble&&el.querySelector('form.ln')&&W.say===W.said)return; /* never while a line is being written */
  el.innerHTML=top+'<div class="list">'+(W&&S?form():'')+next.map(l=>row(l,'next',named(l.day)+(l.day>S.today?B('gone',l.n,'hold back'):''))).join('')+(S&&!next.length&&!W?'<p class="none">nothing offered yet</p>':'')
    +(trouble==='away'?'<p class="say">the service can’t be reached. try again in a moment.</p>':'')+'</div>'
    +group(burned.map(l=>row(l,'',named(l.day))).join(''))
    +group(gone.map(l=>row(l,'','held back'+B('yes',l.n,'bring back'))).join(''))+(S&&!W?'<div class="add"><button data-write aria-label="write a line">'+PEN+'write</button></div>':'')+back;
  el.scrollTop=W?0:keep;el.querySelector('.bl').onclick=()=>{if(W&&!W.text.trim())W=null;A().go('home')};A().fit(el);
  const pen=el.querySelector('[data-write]'),f=el.querySelector('form.ln');if(pen)pen.onclick=write;
  if(f){const t=f.querySelector('textarea'),d=f.querySelector('input');W.said=W.say;if(!busy){t.focus();t.setSelectionRange(t.value.length,t.value.length)}
    t.oninput=()=>{W.text=t.value};t.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();f.requestSubmit()}};
    const say=()=>{let p=f.querySelector('.say');if(!p){p=document.createElement('p');p.className='say';p.setAttribute('role','status');f.append(p)}p.textContent=W.said=W.say};
    d.onchange=()=>{if(!d.value||d.value<d.min||d.value>d.max)return;pick(d.value);say()}; /* half a date, while it's being typed, is left alone; the day itself moves only once they're done */
    d.onblur=()=>{if(!W)return;if(d.value&&(d.value<d.min||d.value>d.max)){pick(d.value<d.min?d.value:d.max);say()}d.value=W.day||free()};
    f.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();W=null;draw()}};f.querySelector('[data-x]').onclick=()=>{W=null;draw()};f.onsubmit=e=>{e.preventDefault();add()}}
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>post(b.dataset.w,+b.dataset.n))}
let peeked=false;
window.guideIncense={draw(){draw();if(A().hasWords())load()},peek(){if(A().hasWords()&&!peeked){peeked=true;load()}},note(){const n=S?S.lines.filter(l=>l.state==='yes'&&l.day>S.today&&l.n>seen).length:0;return n?n+' new':''}};
}
