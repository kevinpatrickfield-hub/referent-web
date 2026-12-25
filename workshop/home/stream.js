/* stream (Kevin, Dec 24): choosing a time for the live retreat, on stream's page, from field. Kevin offers 4-hour times on the field
   guide (guide-stream.js); you tap every one you could come to, and can change it until Kevin chooses. After that you can still say you can't come after all, or that you can (Kevin, Dec 25). Each droplet is someone who can
   come, yours the bigger one, white once you can. No names, for Kevin too. Then only the chosen time shows. With nothing offered, only the words.
   It's numbered, like field test no.1 (Kevin, Dec 24): stream no.1, then no.2 once the first has happened; the service counts.
   Voting is for everyone, whether or not stream has opened for them. Times are shown in the phone's own time zone.
   The service is referent-light's droplet (src/stream.js). What leaves the phone: which times you tapped, and field's random id
   (referent-home-field-id), so your own can be shown back to you; the service keeps only a hash of it.
   Someone who can come is asked if they'd like the notes (notes.js).
   Saved here: the last page the service gave (referent-home-stream), to show when offline.
   For home: referentStream.open(page) fills #ftPage; offered(): whether there is anything to vote on, or a time chosen. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-stream',COPY=K.split('-')[1],LONG=4*36e5,LEAD=2*36e5 /* the note on the day goes this long before, as the service has it */,POLL=60e3,MANY=7; /* past MANY others, a number instead of droplets */
let S={no:0,times:[],none:false,chosen:null,note:false};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
let page=null,timer=0,busy=0,said='',line=Promise.resolve();
const id=()=>window.referentField.id;

const css=document.createElement('style');css.textContent=`
#ftPage.lp.sm .w{align-self:stretch;margin-right:-4px}#ftPage.sm .w p{margin:0;text-wrap:balance}
#ftPage.sm .w .it{font-size:19px;font-weight:300;font-style:italic;color:#f4dfba;line-height:1.35;margin:-20px 0 22px}#ftPage.sm .w .tap{margin:14px 0 6px}
#ftPage.sm .rw{display:flex;align-items:center;width:100%;height:66px;background:none;border:0;padding:0;font:inherit;color:#8e7f69;text-align:left;cursor:pointer;transition:color .4s ease}#ftPage.sm .rw.y{color:#f4dfba}
#ftPage.sm .rw .dt{flex:1;line-height:1.4}#ftPage.sm .rw b{display:block;font-weight:400;font-size:16.5px}#ftPage.sm .rw small{font-size:13px;color:#8e7f69}
#ftPage.sm .w svg.d{flex:none;width:12px;height:15.6px;margin:0 0 0 5px}#ftPage.sm .w svg.d.me{width:17px;height:22px}#ftPage.sm .w svg.d path{fill:#7a6d58;stroke:#7a6d58;stroke-width:5;stroke-linejoin:round;transition:fill .5s ease,stroke .5s ease}
#ftPage.sm .w svg.d.me path{fill:transparent}#ftPage.sm .w .y svg.d.me path{fill:#f4dfba;stroke:#f4dfba}#ftPage.sm .rw .no{font-size:13px;color:#8e7f69;margin-right:2px}
#ftPage.sm .gy{font-size:13px;color:#8e7f69}#ftPage.sm button.gy{display:block;text-align:left;background:none;border:0;padding:12px 12px 12px 0;font:inherit;font-size:13px;cursor:pointer;transition:color .4s ease}#ftPage.sm button.gy.on{color:#f4dfba}#ftPage.sm .w p.gy{padding:12px 0;line-height:1.5}
#ftPage.sm .big{font-size:23px;color:#f4dfba;line-height:1.4}#ftPage.sm .w p.big{margin:34px 0 4px}#ftPage.sm .at{font-size:16.5px;color:#f4dfba}#ftPage.sm .ds{display:flex;align-items:flex-end;margin:28px 0 0 -5px}#ftPage.sm .ds svg.d{width:17px;height:22px}
#ftPage.sm .cal{display:inline-block;margin-top:18px;padding:10px 10px 10px 0;color:#f4dfba;text-decoration:none}
@media (max-height:700px){#ftPage.sm .rw{height:58px}#ftPage.sm .w .it{margin-bottom:16px}}`;
document.head.appendChild(css);

const drop=me=>`<svg class="d${me?' me':''}" viewBox="-26 -34 52 68" aria-hidden="true"><path d="M0 -29C5 -17 20 -4 20 10A20 20 0 0 1 -20 10C-20 -4 -5 -17 0 -29Z"/></svg>`;
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(':00','').replace(/\s/g,'');
const span=t=>hour(t)+' – '+hour(t+LONG);
const day=(t,long)=>{const d=new Date(t),w=d.toLocaleDateString('en-US',{weekday:long?'long':'short'}),m=d.toLocaleDateString('en-US',{month:'long',day:'numeric'});return (w+', '+m).toLowerCase()};
const times=()=>S.times.filter(t=>t.at+LONG>Date.now()),chosen=()=>times().find(t=>t.n===S.chosen);
const shown=()=>page&&page.classList.contains('on')&&page.classList.contains('sm');

/* once the date is set it's "receive a reminder", as on drop's page (Kevin, Dec 25); before that, a note says when it's set too */
const ask=(day,ok)=>{const got=referentNotes.on(S.note);return got||ok&&referentNotes.can()?`<button class="gy nt${got?' on':''}" data-a="note" aria-pressed="${got}">${asking?'one moment':day?got?'you’ll receive a reminder.':'receive a reminder':got?'you’ll get a note when it’s set, and a reminder.':'a note when it’s set, and a reminder?'}</button>`:''};
/* the words are Kevin's (Dec 24) */
const HEAD='<p class="it">a live retreat. 4 hours.</p><p>we’ll flow together through all the stages of practice.</p>';
function draw(){if(!page||!page.classList.contains('sm'))return;name();const w=page.querySelector('.w'),c=chosen(),ts=times();let h=HEAD;
  if(c){const others=c.count-(c.mine?1:0);
    h+=`<p class="big">${day(c.at,true)}</p><p class="at">${span(c.at)}</p>`+(c.count?`<div class="ds${c.mine?' y':''}">${c.mine?drop(1):''}${others>MANY?'':drop().repeat(others)}</div><p class="gy">${c.count} can come${c.mine?', with you':''}.</p>`:'')
      +`<a class="cal" href="${SERVER}/stream/calendar.ics?copy=${COPY}" target="_blank" rel="noopener">add to your calendar</a>`+(c.mine?ask(true,c.at-LEAD>Date.now()):'')+(c.at>Date.now()?`<button class="gy" data-n="${c.n}">${c.mine?'i can’t come after all':'i can come'}</button>`:'')+(said?`<p class="gy" role="status">${said}</p>`:'')}
  else if(ts.length){const any=ts.some(t=>t.mine);
    h+='<p class="tap">tap every time you could come.</p>'+ts.map(t=>{const o=t.count-(t.mine?1:0);return `<button class="rw${t.mine?' y':''}" data-n="${t.n}" aria-pressed="${!!t.mine}"><span class="dt"><b>${day(t.at)}</b><small>${span(t.at)}</small></span>${o>MANY?`<span class="no">${o}</span>`+drop():drop().repeat(o)}${drop(1)}</button>`}).join('')
      +(any?ask(false,true):'')+(said?`<p class="gy" role="status">${said}</p>`:any?'<p class="gy">change it any time until kevin chooses.</p>':`<button class="gy no${S.none?' on':''}" aria-pressed="${!!S.none}">none of these work</button>`)}
  if(w.dataset.h===h&&w.querySelector('.it'))return;const f=document.activeElement&&w.contains(document.activeElement)&&document.activeElement.dataset.n;w.dataset.h=h;w.innerHTML=h;
  if(f){const b=w.querySelector('[data-n="'+f+'"]');if(b)b.focus({preventScroll:true})}}

/* the title: the words after its sign; plain stream until the service has said which it is */
function name(){const t=page.querySelector('.t'),x=S.no?'stream no.'+S.no:'stream',l=t.lastChild;if(l&&l.nodeType===3&&l.data!==x)l.data=x}
function take(j){if(!j||!Array.isArray(j.times))return;S={no:j.no||0,times:j.times,none:!!j.none,chosen:j.chosen==null?null:j.chosen,note:!!j.note};try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
async function pull(){if(busy||asking)return;try{const r=await fetch(SERVER+'/stream?copy='+COPY+'&id='+id(),{cache:'no-store'});if(!r.ok||busy||asking)return;const j=await r.json();if(busy||asking)return;take(j);draw()}catch(e){}}
/* a tap shows at once, then goes to the service, one after another; what the service says is what stays */
function send(path,b){busy++;said='';draw();
  line=line.then(async()=>{let j=null;try{const r=await fetch(SERVER+'/stream/'+path+'?copy='+COPY,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:id(),...b})});j=await r.json()}catch(e){}
    busy--;const got=j&&Array.isArray(j.times);if(!got)said='not kept. no connection? try again.';
    if(!busy){if(got)take(j);else{try{S=Object.assign(S,JSON.parse(localStorage.getItem(K))||{})}catch(e){}pull()}draw()}else if(got)try{localStorage.setItem(K,JSON.stringify({no:j.no||0,times:j.times,none:!!j.none,chosen:j.chosen,note:!!j.note}))}catch(e){}})}
function vote(n){const t=S.times.find(x=>x.n===n);if(!t)return;t.mine=!t.mine;t.count+=t.mine?1:-1;if(t.mine)S.none=false;const c=chosen();if(!(c?c.mine:S.times.some(x=>x.mine)))S.note=false;send('vote',{n,on:t.mine})}
function none(){S.none=!S.none;S.note=false;send('none',{on:S.none})}

/* the notes, on or off. It waits its turn, after any vote on its way */
let asking=false;async function note(){if(asking){referentNotes.anew();return}asking=true;said='';const on=!referentNotes.on(S.note),p=on?referentNotes.ask('stream',id(),line):line.then(()=>referentNotes.stop('stream',id()));if(!on)S.note=false;draw();const w=await p;asking=false;S.note=w?!on:on;if(w)said=w;else{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}draw()}

document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shown()&&!asking&&!busy&&said){said='';draw()}}); /* back from the phone's settings, perhaps */
window.referentStream={
  open(el){page=el;el.classList.add('sm');said='';el.querySelector('.w').dataset.h='';draw();
    if(!el.dataset.sm){el.dataset.sm=1;el.querySelector('.w').addEventListener('click',e=>{if(!el.classList.contains('sm'))return;const b=e.target.closest('button');if(!b)return;e.stopPropagation();b.dataset.n?vote(+b.dataset.n):b.dataset.a?note():none()})}
    pull();clearInterval(timer);timer=setInterval(()=>{if(!shown()){clearInterval(timer);return}if(!document.hidden)pull()},POLL)},
  offered:()=>!!times().length,peek:pull,
  /* the line under its name in field: {t, w: a vote not yet given} */
  when(){const c=chosen(),ts=times();if(!c)return ts.length?{t:'vote for the date',w:!S.none&&!ts.some(t=>t.mine)}:null;return {t:c.at<=Date.now()?'now':(new Date(c.at).toDateString()===new Date().toDateString()?'today':day(c.at,true))+', '+hour(c.at)}}};
pull();
})();
