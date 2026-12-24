/* field guide · field (Kevin, Dec 23-24): the group's questions and notes as everyone sees them, with Kevin's tools. A small pen
   beside each question without an answer opens a line under it; the check mark at the line's end adds the answer for everyone
   (for a private question, only for the one who asked), "cancel" closes it. The pen beside an answer reopens it with its words;
   "take back" removes it, and the question waits again. Answers and Kevin's own entries are signed "kevin"; everyone else's are
   unsigned, and private ones say "only you", with no way to know who wrote them. Kevin can also ask or note, from the bottom.
   Needs guide.js (window.guideAPI) for the words and the service. */
{
const A=()=>window.guideAPI,$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const PEN='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l1-4 8-8 3 3-8 8-4 1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const CHECK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let E=null,open=null,adding='',trouble='',busy=false;
const css=document.createElement('style');css.textContent=`
#field{overflow:auto;padding:max(7vh,48px) 24px 120px}#field>svg{width:44px;height:44px;margin:0 auto 4vh}#field .list{max-width:560px}
#field h4{font-size:12px;font-weight:400;letter-spacing:.06em;color:var(--dim);margin:30px 0 10px}
#field .e{display:flex;gap:14px;padding:9px 0;color:#cfccc7}#field .e .mk{flex:none;width:12px;text-align:center;color:var(--ink)}#field .e .tx{flex:1;min-width:0;overflow-wrap:anywhere}
#field .by{display:block;font-size:12px;color:var(--dim);margin-top:2px}#field .an{margin-top:8px;padding-left:14px;border-left:1px solid #3a3936;color:var(--ink);display:flex;gap:10px}#field .an>div{flex:1}
#field .pen{flex:none;width:30px;height:30px;padding:6px;color:var(--grey)}#field .pen svg{width:18px;height:18px}#field .pen:hover{color:var(--ink)}
#field form.ln{display:flex;align-items:flex-end;gap:12px;margin-top:8px;padding-left:14px;border-left:1px solid #3a3936}
#field form.ln textarea{flex:1;background:none;border:0;border-bottom:1px solid var(--dim);color:var(--ink);font:inherit;font-size:16px;resize:none;outline:none;min-height:28px;user-select:text;-webkit-user-select:text}
#field form.ln .ok{width:30px;height:30px;padding:5px;color:var(--ink)}#field form.ln .ok svg{width:20px;height:20px}#field form.ln .sm{font-size:14px;padding:6px 0}
#field .none,#field .say{color:var(--dim);font-size:14px;margin-top:16px}
#field .add{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;justify-content:center;gap:30px;font-size:15px;pointer-events:none}#field .add button{pointer-events:auto;padding:14px 4px}#field .add b{font-weight:400;color:var(--ink);margin-right:6px}
#field form.wd{max-width:320px;margin:6vh auto 0}#field form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--dim);outline:none;user-select:text;-webkit-user-select:text}`;
document.head.appendChild(css);
const sunday=t=>{const d=new Date(t);d.setHours(12,0,0,0);d.setDate(d.getDate()-d.getDay());return d};
const wk=t=>'week of '+sunday(t).toLocaleDateString('en-US',{month:'long',day:'numeric'}).toLowerCase();
async function load(){try{const j=await A().ask('/field/all');E=j.entries||[];trouble=''}catch(e){trouble=e&&e.words?'words':'away'}draw();A().home()}
async function post(path,body){if(busy)return;busy=true;try{const j=await A().ask(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(j.entries)E=j.entries;open=null;adding='';trouble=''}catch(e){trouble=e&&e.words?'words':'away'}busy=false;draw();A().home()}
function entry(e){const q=e.kind==='q',ed=open===e.n;
  const ans=ed?`<form class="ln" data-n="${e.n}"><textarea rows="2" maxlength="1200" placeholder="answer">${esc(e.answer)}</textarea>${e.answer?'<button type="button" class="sm" data-x="back">take back</button>':''}<button type="button" class="sm" data-x="cancel">cancel</button><button class="ok" aria-label="add the answer">${CHECK}</button></form>`
    :e.answer?`<div class="an"><div>${esc(e.answer)}<span class="by">kevin</span></div><button class="pen" data-p="${e.n}" aria-label="change the answer">${PEN}</button></div>`:'';
  return `<div class="e"><i class="mk">${q?'?':'·'}</i><div class="tx">${esc(e.text)}${e.host?'<span class="by">kevin</span>':''}${e.private?'<span class="by">only you</span>':''}${ans}</div>${q&&!e.answer&&!ed?`<button class="pen" data-p="${e.n}" aria-label="answer">${PEN}</button>`:''}</div>`}
function draw(){const el=$('#field');if(!el)return;const top=A().svg('tuft');
  if(trouble==='words'||!A().hasWords()){el.innerHTML=top+'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form><button class="bl">back</button>';
    el.querySelector('form').onsubmit=ev=>{ev.preventDefault();const w=ev.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';load()};bind(el);return}
  const keep=el.scrollTop,by={},order=[];(E||[]).forEach(e=>{const k=wk(e.at);if(!by[k]){by[k]=[];order.push(k)}by[k].push(e)});
  el.innerHTML=top+'<div class="list">'+(E==null?'':order.length?order.map(k=>`<h4>${k}</h4>`+by[k].map(entry).join('')).join(''):'<p class="none">nothing yet</p>')
    +(adding?`<h4>${adding==='q'?'? ask a question':'. leave a note'}</h4><form class="ln" data-add="${adding}"><textarea rows="2" maxlength="400"></textarea><button type="button" class="sm" data-x="cancel">cancel</button><button class="ok" aria-label="keep">${CHECK}</button></form>`:'')
    +(trouble==='away'?'<p class="say">the service can’t be reached. try again in a moment.</p>':'')+'</div>'
    +(adding||open!=null?'':'<div class="add"><button data-k="q"><b>?</b>ask a question</button><button data-k="n"><b>.</b>leave a note</button></div>')+'<button class="bl">back</button>';
  el.scrollTop=keep;bind(el);const f=el.querySelector('form.ln textarea');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}}
function bind(el){el.querySelector('.bl').onclick=()=>{open=null;adding='';A().go('home')};
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{open=+b.dataset.p;adding='';draw()});
  el.querySelectorAll('.add [data-k]').forEach(b=>b.onclick=()=>{adding=b.dataset.k;open=null;draw()});
  el.querySelectorAll('form.ln').forEach(f=>{const t=f.querySelector('textarea');
    f.onsubmit=ev=>{ev.preventDefault();const v=t.value.trim();if(f.dataset.add){if(v)post('/field/host/add',{kind:f.dataset.add,text:v});return}post('/field/answer',{n:+f.dataset.n,text:v})};
    t.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();f.requestSubmit()}if(ev.key==='Escape'){open=null;adding='';draw()}});
    f.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(b.dataset.x==='back')post('/field/answer',{n:+f.dataset.n,text:''});else{open=null;adding='';draw()}})})}
window.guideField={draw(){draw();if(A().hasWords())load()},waiting:()=>E?E.filter(e=>e.kind==='q'&&!e.answer).length:null,peek(){if(A().hasWords()&&E==null)load()}};
}
