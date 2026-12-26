/* field guide · with one other (Dec 24; it was called witness until Dec 26): the times people have offered each other, by voice. White: two people have it. Grey: still open, for
   anyone to take on their phone, Kevin too, when the number is odd. Never who. An open one can be taken away.
   Times are shown in this computer's own time zone. The service is referent-light's droplet (src/witness.js). */
{
const $=s=>document.querySelector(s),A=()=>window.guideAPI;let S=null,trouble='',busy=false,sure=0,asked=false,last=0;
const css=document.createElement('style');css.textContent=`
#witness .list{max-width:var(--col);margin:0 auto}#witness .tm{display:flex;align-items:center;min-height:calc(80*var(--s));border-top:1px solid var(--line);color:var(--grey);font-size:calc(18.8*var(--s))}#witness .tm:first-child{border-top:0}#witness .tm.w{color:var(--ink)}
#witness .tm b{font-weight:400;font-size:calc(22.5*var(--s));width:calc(280*var(--s))}#witness .tm span{width:calc(170*var(--s))}#witness .tm button{margin-left:auto;padding:10px 0 10px 22px;font-size:calc(18.8*var(--s))}
#witness form.wd{max-width:calc(400*var(--s));margin:6vh auto 0}#witness form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--dim);outline:none;user-select:text;-webkit-user-select:text}#witness .say{color:var(--grey);font-size:calc(18.8*var(--s))}
@media(max-width:620px){#witness .tm{flex-wrap:wrap;padding:8px 0;font-size:15px;gap:2px 14px}#witness .tm b{width:100%;font-size:18px}#witness .tm span{width:auto}#witness .tm button{font-size:15px;padding:4px 0 4px 14px}#witness .say{font-size:15px}}`;
document.head.appendChild(css);
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(':00','').replace(/\s/g,'');
const named=t=>{const d=new Date(t);return (d.toLocaleDateString('en-US',{weekday:'short'})+', '+d.toLocaleDateString('en-US',{month:'long',day:'numeric'})).toLowerCase()};
function got(j){if(j&&Array.isArray(j.times)){S=j;trouble=''}else trouble='away'}
async function load(){last=Date.now();try{got(await A().ask('/witness/all'))}catch(e){trouble=e&&e.words?'words':'away'}draw();A().home()}
async function remove(n){if(busy)return;busy=true;try{got(await A().ask('/witness/remove',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n})}))}catch(e){trouble=e&&e.words?'words':'away'}busy=false;sure=0;draw();A().home()}
function draw(){const el=$('#witness');if(!el||(el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'))return;const top=A().head('droplet','with one other'),back='<button class="bl">field</button>';
  const words=trouble==='words'||!A().hasWords();
  el.innerHTML=top+(words?'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form>'
    :'<div class="list">'+(S?S.times:[]).map(t=>`<div class="tm${t.set?' w':''}"><b>${named(t.at)}</b><span>${hour(t.at)}</span><span>${t.practice==='dwell'?'receive':t.practice}</span>${t.set?'':`<button data-r="${t.n}">${sure===t.n?'press again to take it away':'take away'}</button>`}</div>`).join('')
      +(trouble?'<p class="say">the service can’t be reached. try again in a moment.</p>':S&&!S.times.length?'<p class="say">no times yet.</p>':'')+'</div>')+back;
  el.querySelector('.bl').onclick=()=>{sure=0;A().go('field')};
  if(words)el.querySelector('form').onsubmit=e=>{e.preventDefault();const w=e.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';document.activeElement.blur();load()};
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const n=+b.dataset.r;if(sure===n){remove(n);return}sure=n;draw();setTimeout(()=>{if(sure===n){sure=0;draw()}},3000)});
  A().fit(el)}
/* the line beside witness's name in the guide's field: how many are still open */
const note=()=>{const n=S?S.times.filter(t=>!t.set).length:0;return n?n+(n===1?' time open':' times open'):''};
window.guideWitness={draw(){draw();if(A().hasWords()&&!busy&&Date.now()-last>3000)load()},note,peek(){if(A().hasWords()&&!S&&!asked){asked=true;load()}}};
}
