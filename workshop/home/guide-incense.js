/* field guide · incense (Kevin, Dec 24): the lines the group has offered. Each waits for Kevin's yes, the oldest first, with no name: nothing here
   knows who wrote it. "yes" gives it the first free day from the day after tomorrow on, when it burns on everyone's incense in place of a quote;
   "let it go" puts it at the end, where it can be brought back. Below what waits are the ones to come, with their days, and the ones that have burned.
   Needs guide.js (window.guideAPI) for the words and the service. The service is referent-light's droplet (src/incense.js). */
{
const A=()=>window.guideAPI,$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let S=null,trouble='',busy=false;
const css=document.createElement('style');css.textContent=`
#incense{padding-bottom:110px}#incense .list{max-width:var(--col);margin:0 auto}
#incense .ln{display:flex;align-items:flex-start;gap:calc(40*var(--s));padding:calc(26*var(--s)) 0;border-top:1px solid var(--line);font-size:calc(22*var(--s));line-height:1.45;color:var(--grey)}#incense .list>.ln:first-child{border-top:0}
#incense .ln p{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere}#incense .ln.wait p{color:var(--ink);font-size:calc(29*var(--s));line-height:1.4}#incense .ln.next p{color:var(--soft)}
#incense .ln span{flex:none;display:flex;gap:calc(26*var(--s));font-size:calc(20*var(--s));line-height:1.6}#incense .ln.wait span{padding-top:calc(5*var(--s))}#incense .ln button{padding:0 calc(4*var(--s))}#incense .ln .y{color:var(--ink)}
#incense .none,#incense .say{color:var(--grey);font-size:calc(21*var(--s))}#incense .say{margin-top:calc(30*var(--s))}#incense .rest{margin-top:calc(70*var(--s))}
#incense form.wd{max-width:calc(420*var(--s));margin:12vh auto 0}#incense form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--grey);outline:none;user-select:text;-webkit-user-select:text}
@media(max-width:620px){#incense{padding-bottom:var(--foot)}#incense .ln{display:block;padding:12px 0;font-size:16px}#incense .ln.wait p{font-size:19px}#incense .ln span,#incense .ln.wait span{font-size:15px;gap:22px;padding-top:6px;align-items:baseline}#incense .ln button{padding:5px 8px 5px 0}#incense .none,#incense .say{font-size:16px}#incense .rest{margin-top:26px}}`;
document.head.appendChild(css);
const named=k=>new Date(k+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toLowerCase();
const fail=e=>{trouble=e&&e.words?'words':'away'},got=j=>{if(j&&Array.isArray(j.lines)){S=j;trouble=''}else trouble='away'};
async function load(){try{got(await A().ask('/incense/all'))}catch(e){fail(e)}draw();A().home()}
async function post(what,n){if(busy)return;busy=true;try{got(await A().ask('/incense/'+what,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n})}))}catch(e){fail(e)}busy=false;draw();A().home()}
const row=(l,c,x)=>`<div class="ln ${c}"><p>${esc(l.text)}</p><span>${x}</span></div>`,B=(what,n,t,c)=>`<button data-w="${what}" data-n="${n}"${c?` class="${c}"`:''}>${t}</button>`;
function draw(){const el=$('#incense');if(!el)return;const top=A().head('incense','incense'),back='<button class="bl">back</button>',keep=el.scrollTop;
  if(trouble==='words'||!A().hasWords()){if(el.querySelector('form.wd')&&trouble!=='words')return;el.innerHTML=top+'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form>'+back;
    el.querySelector('form').onsubmit=e=>{e.preventDefault();const w=e.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';load()};el.querySelector('.bl').onclick=()=>A().go('home');A().fit(el);return}
  const L=S?S.lines:[],is=f=>L.filter(f),wait=is(l=>l.state==='wait'),yes=is(l=>l.state==='yes').sort((a,b)=>a.day<b.day?-1:1),next=yes.filter(l=>l.day>=S.today),burned=yes.filter(l=>l.day<S.today).reverse(),gone=is(l=>l.state==='gone').reverse();
  const group=h=>h?`<div class="list rest">${h}</div>`:'';
  el.innerHTML=top+'<div class="list">'+wait.map(l=>row(l,'wait',B('yes',l.n,'yes','y')+B('gone',l.n,'let it go'))).join('')+(S&&!wait.length?'<p class="none">nothing to read</p>':'')
    +(trouble==='away'?'<p class="say">the service can’t be reached. try again in a moment.</p>':'')+'</div>'
    +group(next.map(l=>row(l,'next',named(l.day)+(l.day>S.today?B('wait',l.n,'take back'):''))).join(''))
    +group(burned.map(l=>row(l,'',named(l.day))).join(''))
    +group(gone.map(l=>row(l,'','let go'+B('wait',l.n,'bring back'))).join(''))+back;
  el.scrollTop=keep;el.querySelector('.bl').onclick=()=>A().go('home');A().fit(el);
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>post(b.dataset.w,+b.dataset.n))}
let peeked=false;
window.guideIncense={draw(){draw();if(A().hasWords())load()},peek(){if(A().hasWords()&&!peeked){peeked=true;load()}},note(){const n=S?S.lines.filter(l=>l.state==='wait').length:0;return n?n+' to read':''}};
}
