/* field guide · stream (Kevin, Dec 24): offering times for the live retreat. You pick a day and when it starts; the 4 hours fill in.
   Each droplet is someone who can come, never who. Then you choose one, and stream's page shows only that; it can be opened again.
   Once that day is over it has happened: it goes into the log below, numbered, and the next one begins (Kevin, Dec 24).
   Times are entered and shown in this computer's own time zone. The service is referent-light's droplet (src/stream.js). */
{
const LONG=4*36e5,$=s=>document.querySelector(s),A=()=>window.guideAPI;
let S=null,trouble='',busy=false,sure=0,why='',day='',at='10:00';
const css=document.createElement('style');css.textContent=`
#stream{padding-bottom:110px}
#stream .list{max-width:var(--col);margin:0 auto}#stream .tm{display:flex;align-items:center;flex-wrap:wrap;min-height:calc(80*var(--s));border-top:1px solid var(--line);color:var(--grey);font-size:calc(18.8*var(--s));gap:calc(7.5*var(--s)) 0}#stream .tm:first-child{border-top:0}
#stream .tm b{font-weight:400;font-size:calc(22.5*var(--s));width:calc(250*var(--s))}#stream .tm.w b,#stream .open b{color:var(--ink)}#stream .tm>span{width:calc(187.5*var(--s))}#stream .tm i{display:flex;flex:1;min-width:calc(150*var(--s));gap:calc(8.8*var(--s));align-items:center;font-style:normal}#stream .tm i svg{width:calc(18.8*var(--s));height:calc(24.4*var(--s))}#stream .tm path{fill:#908573;stroke:#908573}#stream .tm.w path{fill:var(--ink);stroke:var(--ink)}
#stream .log{margin-top:7vh}#stream .log .tm b{color:var(--grey)}#stream .log .tm>span{width:calc(215*var(--s))}#stream .tm button{padding:10px 0 10px 22px;font-size:calc(18.8*var(--s))}#stream .ct{color:var(--grey);font-size:calc(18.8*var(--s));margin-top:calc(17.5*var(--s))}
#stream form.of{display:flex;align-items:center;flex-wrap:wrap;gap:calc(12.5*var(--s)) 24px;margin-top:calc(35*var(--s));font-size:calc(20*var(--s));color:var(--grey)}#stream form.of input{color:var(--ink);border-bottom:1px solid var(--dim);padding:5px 2px;outline:none;user-select:text;-webkit-user-select:text}#stream form.of input:focus{border-color:var(--ink)}#stream form.of button{color:var(--ink);padding:10px 4px}
#stream form.wd{max-width:calc(400*var(--s));margin:6vh auto 0}#stream form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--dim);outline:none;user-select:text;-webkit-user-select:text}#stream .say{color:var(--grey);font-size:calc(17.5*var(--s));margin-top:calc(20*var(--s))}
@media(max-width:620px){#stream{padding-bottom:var(--foot)}#stream .tm{padding:8px 0;font-size:15px;gap:4px 12px}#stream .tm b{width:auto;font-size:18px}#stream .tm>span,#stream .log .tm>span{width:auto}#stream .tm i{flex:none;min-width:0;margin-left:auto;gap:6px}#stream .tm i svg{width:12px;height:16px}#stream .tm button{font-size:15px;padding:6px 14px 6px 0}#stream .ct,#stream .say{font-size:15px}#stream form.of{font-size:16px;gap:8px 16px;margin-top:14px}#stream .log{margin-top:20px}}`;
document.head.appendChild(css);
const DROP=`<svg viewBox="-23 -33 46 60" aria-hidden="true">${referentSign.g('droplet','#908573')}</svg>`; /* the droplet from signs.js, filled */
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(':00','').replace(/\s/g,'');
const named=(t,w)=>{const d=new Date(t);return (d.toLocaleDateString('en-US',{weekday:w||'short'})+', '+d.toLocaleDateString('en-US',{month:'long',day:'numeric'})).toLowerCase()};
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/* the day it starts on: a Saturday two weeks or more away */
{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+14);d.setDate(d.getDate()+(6-d.getDay()));day=key(d)}
const start=()=>{const t=new Date(day+'T'+at).getTime();return isNaN(t)?0:t};
function got(j){if(j&&Array.isArray(j.times)){S=j;trouble=''}else trouble='away'}
const fail=e=>{trouble=e&&e.words?'words':'away'};
async function load(){try{got(await A().ask('/stream/all'))}catch(e){fail(e)}draw();A().home()}
async function post(path,b){if(busy)return false;busy=true;why='';let ok=false;try{const j=await A().ask('/stream/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
    if(j.ok){got(j);ok=true}else if(j.why)why={past:'that time has passed.',enough:'that’s as many as can be offered at once.'}[j.why]||'that didn’t work. try again.';else await A().ask('/stream/all').then(got)}catch(e){fail(e)}
  busy=false;sure=0;draw(1);A().home();return ok}
function draw(force){const el=$('#stream');if(!el)return;if(!force&&el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return; /* never while a time is being typed */
  const top=A().head('stream','stream'+(S&&S.no?' no.'+S.no:'')),back='<button class="bl">field</button>',keep=el.scrollTop;
  if(trouble==='words'||!A().hasWords()){el.innerHTML=top+'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form>'+back;
    el.querySelector('form').onsubmit=e=>{e.preventDefault();const w=e.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';document.activeElement.blur();load()};bind(el);A().fit(el);return}
  const c=S&&S.chosen,ts=S?S.times:[],best=Math.max(1,...ts.map(t=>t.count));
  el.innerHTML=top+`<div class="list${c?'':' open'}">`+ts.map(t=>{const w=c?t.n===c:t.count===best;
      return `<div class="tm${w?' w':''}"><b>${named(t.at)}</b><span>${hour(t.at)} – ${hour(t.at+LONG)}</span><i role="img" aria-label="${t.count} can come">${t.count>12?t.count:DROP.repeat(t.count)}</i>`
        +(c?(t.n===c?'<button data-c="0">open the voting again</button>':''):`<button data-r="${t.n}">${sure===t.n?'press again to take it away':'take away'}</button><button data-c="${t.n}"${w?' class="w"':''}>choose this one</button>`)+'</div>'}).join('')
    +(S&&S.notes&&S.notes.n?`<p class="ct">${S.notes.n} asked for a note${c&&S.notes.at?'. it goes out at '+hour(S.notes.at)+', unless you open the voting again':''}</p>`:'')
    +(S&&S.cant&&!c?`<p class="ct">${S.cant} can’t make any of these</p>`:'')
    +(S&&!c?`<form class="of"><span>offer a time</span><input type="date" value="${day}" min="${key(new Date())}" aria-label="the day" required><input type="time" value="${at}" step="900" aria-label="when it starts" required><span class="to"></span><button>offer</button></form>`:'')
    +(why?`<p class="say">${why}</p>`:'')+(trouble==='away'?'<p class="say">the service can’t be reached. try again in a moment.</p>':'')+'</div>'
    +(S&&S.past&&S.past.length?'<div class="list log">'+S.past.slice().reverse().map(t=>`<div class="tm"><b>stream no.${t.no}</b><span>${new Date(t.at).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}).toLowerCase()}</span><i role="img" aria-label="${t.count} said they could come">${t.count>12?t.count:DROP.repeat(t.count)}</i><button data-r="${t.n}">${sure===t.n?'press again if it didn’t happen':'take away'}</button></div>`).join('')+'</div>':'')+back;
  el.scrollTop=keep;bind(el);A().fit(el)}
function bind(el){el.querySelector('.bl').onclick=()=>{sure=0;why='';A().go('field')};
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>post('choose',{n:+b.dataset.c||null}));
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const n=+b.dataset.r;if(sure===n){post('remove',{n});return}sure=n;draw(1);setTimeout(()=>{if(sure===n){sure=0;draw()}},3000)});
  const f=el.querySelector('form.of');if(!f)return;const [d,t]=f.elements,to=()=>{const s=start();f.querySelector('.to').textContent=s?'to '+hour(s+LONG):''};to();
  d.oninput=()=>{day=d.value;to()};t.oninput=()=>{at=t.value;to()};
  f.onsubmit=async e=>{e.preventDefault();const s=start();if(!s)return;if(s<=Date.now()){why='that time has passed.';draw(1);return}
    if(await post('offer',{at:s})){const n=new Date(s);n.setDate(n.getDate()+7);day=key(n);draw(1)}}}
/* the line beside stream's name in the guide's field */
function note(){if(!S)return '';const c=S.times.find(t=>t.n===S.chosen);return c?named(c.at):S.times.length?S.times.length+(S.times.length===1?' time offered':' times offered'):''}
window.guideStream={no:()=>S&&S.no,draw(){draw();if(A().hasWords()&&!busy)load0()},note,peek(){if(A().hasWords()&&!S&&!asked){asked=true;load()}}};
let asked=false,last=0;function load0(){if(Date.now()-last<3000)return;last=Date.now();load()}
}
