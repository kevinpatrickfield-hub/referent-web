/* field guide · reflect (Kevin, Dec 23-24; inside field, as on the phone): the group's questions and notes as everyone sees them, with Kevin's tools. A small pen
   beside each question without an answer opens a line under it; the check mark at the line's end adds the answer for everyone
   (for a private question, only for the one who asked), "cancel" closes it. The pen beside an answer reopens it with its words;
   "take back" removes it, and the question waits again. Answers are in italics, and Kevin's own entries are signed "kevin"; everyone else's are
   unsigned, and private ones say "only you", with no way to know who wrote them. Kevin can also ask or note, from the bottom.
   Whoever wrote an entry can remove it; if that happens while Kevin is answering, the page says so (Dec 25).
   Kevin can remove any of them, whoever wrote it (Kevin, Dec 29): "remove" under each, then a second touch in the same place, as on the phone. It goes from everyone's
   page, with any answer to it. The service does this only for Kevin's words.
   Needs guide.js (window.guideAPI) for the words and the service. */
{
const A=()=>window.guideAPI,$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const PEN='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8-8 3 3-8 8-4 1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
/* ask and note, as the phone's reflect draws them (field.js) */
const ASK=referentSign.mark('ask','#6b3322'); /* from signs.js */
const PERIOD=referentSign.period('#6b3322'); /* beside a note, as in the app's reflect */
const NOTE=referentSign.mark('note','#6b3322'); /* from signs.js */
const CHECK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let E=null,open=null,adding='',trouble='',busy=false,sure=0,sureAt=0,sureT=0; /* sure: the entry whose remove was touched once */
const css=document.createElement('style');css.textContent=`
#reflect{padding-bottom:calc(210*var(--s));font-size:calc(25*var(--s));line-height:1.45}#reflect .list{max-width:var(--col);margin:0 auto}
#reflect h4{font-size:calc(18*var(--s));font-weight:400;letter-spacing:.03em;color:var(--grey);margin:calc(40*var(--s)) 0 calc(12*var(--s))}
#reflect .e{display:flex;gap:calc(20*var(--s));padding:calc(14*var(--s)) 0;color:var(--soft)}#reflect .e.wait{color:var(--ink)}#reflect .e .mk{flex:none;width:.85em;height:1.12em;margin:.11em 0 0}#reflect .e .mk svg{display:block;width:100%;height:100%;overflow:visible}#reflect .e .tx{flex:1;min-width:0;overflow-wrap:anywhere}
#reflect .by{display:block;font-size:calc(18*var(--s));color:var(--grey);margin-top:3px}#reflect .an{margin-top:calc(12*var(--s));padding-left:calc(20*var(--s));border-left:2px solid var(--edge);color:var(--ink);display:flex;gap:10px}#reflect .an>div{flex:1}#reflect .an em{font-style:italic;font-weight:300}#reflect .sh{margin-left:14px;padding:6px;color:var(--ink)}
#reflect .rm{display:block;margin:0 0 0 -6px;padding:6px;font-size:calc(18*var(--s));line-height:1.3;color:var(--grey);text-align:left}#reflect .rm:hover,#reflect .rm.sure{color:var(--ink)}
#reflect .pen{flex:none;width:calc(44*var(--s));height:calc(44*var(--s));padding:calc(7*var(--s));margin-top:calc(-4*var(--s));color:var(--grey)}#reflect .pen svg{width:100%;height:100%}#reflect .wait>.pen,#reflect .pen:hover{color:var(--ink)}
#reflect form.ln{display:flex;align-items:flex-end;gap:calc(18*var(--s));margin-top:calc(12*var(--s));padding-left:calc(20*var(--s));border-left:2px solid var(--edge)}
#reflect form.ln textarea{flex:1;background:none;border:0;border-bottom:1px solid var(--grey);color:var(--ink);font:inherit;resize:none;outline:none;user-select:text;-webkit-user-select:text}
#reflect form.ln .ok{width:calc(44*var(--s));height:calc(44*var(--s));padding:calc(6*var(--s));color:var(--ink)}#reflect form.ln .ok svg{width:100%;height:100%}#reflect form.ln .sm{font-size:calc(20*var(--s));padding:6px 0}
#reflect .none,#reflect .say{color:var(--grey);font-size:calc(21*var(--s));margin-top:calc(30*var(--s))}
#reflect .add{position:fixed;left:0;right:0;bottom:0;padding:calc(50*var(--s)) 0 calc(20*var(--s));background:linear-gradient(rgba(220,202,168,0),var(--paper) 55%);display:flex;justify-content:center;gap:calc(56*var(--s));font-size:calc(21*var(--s));pointer-events:none}#reflect .add button{pointer-events:auto;padding:10px 4px;width:calc(110*var(--s))}#reflect .add svg{width:calc(56*var(--s));height:calc(73*var(--s));margin:0 auto calc(8*var(--s))}
#reflect .bl{z-index:1}
#reflect form.wd{max-width:calc(420*var(--s));margin:12vh auto 0}#reflect form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--grey);outline:none;user-select:text;-webkit-user-select:text}
@media(max-width:620px){#reflect{padding-bottom:var(--foot);font-size:17px}#reflect h4,#reflect .by,#reflect .rm{font-size:14px}#reflect .rm{padding:8px 24px 8px 6px;margin-bottom:-6px}#reflect h4{margin:18px 0 4px}#reflect .e{padding:9px 0;gap:12px}#reflect .none,#reflect .say{font-size:16px}#reflect form.ln{flex-wrap:wrap;justify-content:flex-end;padding-left:12px;gap:6px 18px}#reflect form.ln textarea{flex:none;width:100%}#reflect form.ln .sm{font-size:16px}#reflect .pen{width:40px;height:40px;padding:9px}#reflect form.ln .ok{width:40px;height:40px;padding:7px}#reflect .add{font-size:16px;padding:16px 0 calc(env(safe-area-inset-bottom,0px) + 8px);gap:24px}#reflect .add svg{width:28px;height:36px}#reflect .add button{width:76px;padding:4px}}`;
document.head.appendChild(css);
const monday=t=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d}; /* weeks run Monday to Sunday (Dec 24) */
const wk=t=>'week of '+monday(t).toLocaleDateString('en-US',{month:'long',day:'numeric'}).toLowerCase();
async function load(){try{const j=await A().ask('/field/all');E=j.entries||[];trouble=''}catch(e){trouble=e&&e.words?'words':'away'}draw();A().home()}
const calm=()=>{clearTimeout(sureT);sure=0};
/* a quick double tap counts as one touch; left alone, it goes back to "remove" */
function remove(n){const t=Date.now();if(sure===n&&t-sureAt>=500){calm();post('/field/remove',{n});return}
  clearTimeout(sureT);if(sure!==n){sure=n;sureAt=t;trouble='';draw()}sureT=setTimeout(()=>{sure=0;if(open==null&&!adding)draw()},4000)}
async function post(path,body){if(busy)return;busy=true;try{const j=await A().ask(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});open=null;adding='';trouble='';if(j.entries)E=j.entries;else if(j.ok===false&&body.n){E=E.filter(e=>e.n!==body.n);trouble='gone'}}catch(e){trouble=e&&e.words?'words':'away'}busy=false;draw();A().home()}
function entry(e){const q=e.kind==='q',ed=open===e.n;
  const ans=ed?`<form class="ln" data-n="${e.n}"><textarea rows="2" maxlength="1200" placeholder="answer">${esc(e.answer)}</textarea>${e.answer?'<button type="button" class="sm" data-x="back">take back</button>':''}<button type="button" class="sm" data-x="cancel">cancel</button><button class="ok" aria-label="add the answer">${CHECK}</button></form>`
    :e.answer?`<div class="an"><div><em>${esc(e.answer)}</em>${e.held&&!e.private?`<span class="by">only they see the answer<button class="sh" data-share="${e.n}">share</button></span>`:''}</div><button class="pen" data-p="${e.n}" aria-label="change the answer">${PEN}</button></div>`:'';
  return `<div class="e${q&&!e.answer?' wait':''}"><i class="mk">${q?ASK:PERIOD}</i><div class="tx">${esc(e.text)}${e.host?'<span class="by">kevin</span>':''}${e.private?'<span class="by">only you</span>':''}${ans}${open==null&&!adding?`<button class="rm${sure===e.n?' sure':''}" data-rm="${e.n}"${sure===e.n?'':` aria-label="remove this ${q?'question':'note'}"`}>${sure===e.n?(e.answer?'touch again to remove it and your answer':'touch again to remove'):'remove'}</button>`:''}</div>${q&&!e.answer&&!ed?`<button class="pen" data-p="${e.n}" aria-label="answer">${PEN}</button>`:''}</div>`}
function draw(){const el=$('#reflect');if(!el)return;const top=A().head('reflect','reflect');
  if(trouble==='words'||!A().hasWords()){el.innerHTML=top+'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form><button class="bl">field</button>';
    el.querySelector('form').onsubmit=ev=>{ev.preventDefault();const w=ev.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';load()};bind(el);A().fit(el);return}
  const keep=el.scrollTop,by={},order=[];(E||[]).forEach(e=>{const k=wk(e.at);if(!by[k]){by[k]=[];order.push(k)}by[k].push(e)});
  el.innerHTML=top+'<div class="list">'+(E==null?'':order.length?order.map(k=>`<h4>${k}</h4>`+by[k].map(entry).join('')).join(''):'<p class="none">nothing yet</p>')
    +(adding?`<h4>${adding==='q'?'? ask a question':'. leave a note'}</h4><form class="ln" data-add="${adding}"><textarea rows="2" maxlength="400"></textarea><button type="button" class="sm" data-x="cancel">cancel</button><button class="ok" aria-label="keep">${CHECK}</button></form>`:'')
    +(trouble==='gone'?'<p class="say">whoever wrote that has removed it.</p>':'')+(trouble==='away'?'<p class="say">the service can’t be reached. try again in a moment.</p>':'')+'</div>'
    +(adding||open!=null?'':'<div class="add"><button data-k="q" aria-label="ask a question">'+ASK+'ask</button><button data-k="n" aria-label="leave a note">'+NOTE+'note</button></div>')+'<button class="bl">field</button>';
  el.scrollTop=keep;bind(el);A().fit(el);const f=el.querySelector('form.ln textarea');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}}
function bind(el){el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>remove(+b.dataset.rm)); /* not shown while writing: drawing the page again would lose the words */
  el.querySelector('.bl').onclick=()=>{calm();open=null;adding='';A().go('field')};
  el.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>post('/field/share',{n:+b.dataset.share})); /* an answer given while its question was private stays between the two until this */
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{calm();open=+b.dataset.p;adding='';draw()});
  el.querySelectorAll('.add [data-k]').forEach(b=>b.onclick=()=>{calm();adding=b.dataset.k;open=null;draw()});
  el.querySelectorAll('form.ln').forEach(f=>{const t=f.querySelector('textarea');
    f.onsubmit=ev=>{ev.preventDefault();const v=t.value.trim();if(f.dataset.add){if(v)post('/field/host/add',{kind:f.dataset.add,text:v});return}post('/field/answer',{n:+f.dataset.n,text:v})};
    t.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();f.requestSubmit()}if(ev.key==='Escape'){ev.stopPropagation();open=null;adding='';draw()}});
    f.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(b.dataset.x==='back')post('/field/answer',{n:+f.dataset.n,text:''});else{open=null;adding='';draw()}})})}
let peeked=false; /* asked for once: when the service couldn't be reached it asked again without stopping */
window.guideReflect={draw(){draw();if(A().hasWords())load()},waiting:()=>E?E.filter(e=>e.kind==='q'&&!e.answer).length:null,peek(){if(A().hasWords()&&E==null&&!peeked){peeked=true;load()}}};
}
