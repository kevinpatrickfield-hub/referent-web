/* field guide · droplet (Kevin, Dec 25): putting the next droplet together from the signs. Enter, arrive, the talk, one practice, reflect, return.
   It opens with nothing chosen, only the six signs. Touch one for its name and its length; touch it again, or anywhere empty, and it lets go (Kevin, Dec 25). Arrive is always 3 minutes; the practice is the one thing that changes. Under an hour, always.
   Until it's kept for its day only Kevin sees it; once kept, people see when it starts and when it ends, and nothing more. It can change until people enter.
   Leading it is the live page (guide-live.js), reached from here once it's kept; try a short one makes one of a few minutes, which only phones unlocked for testing can see.
   Bottom right: the droplets that have been. For a week, the talk can go into the cup, with the answers Kevin chooses; only Kevin's own voice is there.
   Times are this computer's own. The service is referent-light's droplet (src/live.js), which has the last word on the lengths. */
{
const $=s=>document.querySelector(s),A=()=>window.guideAPI,HOUR=60,ENTER=5,ARRIVE=3,RATE=24000,PART=240000,MIN=6e4;
const LIMITS={talk:[3,30],practice:[3,60],reflect:[8,40]},PRACTICES=['know','become','notice','name'];
let ending=0,soon=0,S=null,P={talk:10,practice:'know',length:10,words:'',reflect:12},at=0,set=false,on='',trouble='',why='',late=0,sending=false,again=false,edited=false,pick=null,past=false,keep=[],hear=null;
const css=document.createElement('style');css.textContent=`
#droplet{padding-bottom:calc(60*var(--s))}#droplet .list{max-width:var(--col);margin:0 auto}#droplet .all{margin-left:auto;font-size:calc(24*var(--s));color:var(--grey)}
#droplet .row6{max-width:var(--col);margin:0 auto;display:grid;grid-template-columns:repeat(6,1fr)}#droplet .st{display:flex;flex-direction:column;align-items:center;font-size:calc(22*var(--s));color:var(--grey);line-height:1.3}
#droplet .st i{width:calc(132*var(--s));height:calc(158*var(--s));margin-bottom:calc(12*var(--s));border:1.5px solid transparent;border-radius:calc(16*var(--s));transition:border-color .3s ease}#droplet .st svg{height:calc(84*var(--s))}#droplet .st .door svg{scale:1.7}#droplet .st.on{color:var(--ink)}#droplet .st.on i{border-color:var(--ink)}#droplet .st:disabled{cursor:default;color:var(--grey)}
#droplet .ch{max-width:var(--col);margin:calc(30*var(--s)) auto 0;min-height:calc(196*var(--s));text-align:center;font-size:calc(24*var(--s))}#droplet .ch h2{margin:0;font-weight:400;font-size:calc(28*var(--s))}
#droplet .ad{display:flex;justify-content:center;align-items:center;font-size:calc(30*var(--s));font-variant-numeric:tabular-nums}#droplet .ad b{font-weight:400;min-width:calc(150*var(--s));text-align:center}#droplet .ad button{width:calc(64*var(--s));height:calc(60*var(--s));font-size:calc(38*var(--s));line-height:1}#droplet .ad button:disabled{opacity:.25;cursor:default}
#droplet .pr{display:flex;justify-content:center;gap:calc(14*var(--s));margin:calc(4*var(--s)) 0 calc(8*var(--s))}#droplet .pr button{padding:calc(10*var(--s)) calc(16*var(--s));opacity:.42}#droplet .pr button.on,#droplet .pr button:hover{opacity:1}#droplet .pr svg{height:calc(46*var(--s))}
#droplet .wo{width:min(100%,calc(560*var(--s)));text-align:center;padding:calc(8*var(--s)) 2px;border-bottom:1px solid var(--dim);outline:none;user-select:text;-webkit-user-select:text}#droplet .wo:focus{border-color:var(--ink)}
#droplet .kp{max-width:var(--col);margin:calc(24*var(--s)) auto 0;padding-top:calc(22*var(--s));border-top:1px solid var(--line);text-align:center}#droplet .kp .ad b{min-width:calc(330*var(--s))}#droplet .kp>button{padding:calc(12*var(--s)) 20px;font-size:calc(25*var(--s))}#droplet .say{color:var(--grey);font-size:calc(20*var(--s));margin-top:calc(6*var(--s))}
#droplet .rw{display:flex;align-items:center;min-height:calc(76*var(--s));border-top:1px solid var(--line);font-size:calc(22*var(--s));color:var(--grey)}#droplet .rw b{font-weight:400;color:var(--ink);width:calc(330*var(--s))}#droplet .rw span{flex:1}#droplet .rw button{padding:12px 0 12px 24px;font-size:inherit}
#droplet .br.go{display:flex;padding:0 14px 0 0}#droplet .br.go>*{padding:14px 0 14px calc(26*var(--s));font-size:inherit}#droplet .br.two{right:calc(18px + 90*var(--s))}#droplet .rw.off b{color:var(--grey)}#droplet .put{display:block;margin:calc(28*var(--s)) auto 0;padding:12px 20px;font-size:calc(25*var(--s))}
#droplet form.wd{max-width:calc(400*var(--s));margin:6vh auto 0}#droplet form.wd input{width:100%;text-align:center;padding:9px 0;border-bottom:1px solid var(--dim);outline:none;user-select:text;-webkit-user-select:text}
@media(max-width:620px){#droplet .br.two{right:80px}#droplet .br.go span{display:none}#droplet .br.go>*{padding:12px 0 12px 22px}#droplet .hd{margin-bottom:12px}#droplet .all{font-size:17px}#droplet .row6{grid-template-columns:repeat(3,1fr);row-gap:4px}#droplet .st{font-size:15px}#droplet .st i{width:76px;height:min(92px,12.5dvh);margin-bottom:2px;border-radius:12px}#droplet .st svg{height:min(50px,7dvh)}
#droplet .ch{margin-top:10px;min-height:0;height:min(158px,23dvh);font-size:16px}#droplet .ch h2{font-size:18px}#droplet .ad{font-size:19px}#droplet .ad b{min-width:92px}#droplet .ad button{width:48px;height:40px;font-size:26px}#droplet .pr{gap:6px;margin:0}#droplet .pr button{padding:4px 12px}#droplet .pr svg{height:28px}#droplet .wo{padding:4px 2px;font-size:16px}
#droplet .kp{margin-top:8px;padding-top:6px}#droplet .kp .ad b{min-width:190px}#droplet .kp>button{font-size:17px;padding:7px 18px}#droplet .say{font-size:14px;margin-top:2px}#droplet .rw{font-size:15px;flex-wrap:wrap;min-height:56px}#droplet .rw b{width:auto;flex:1}#droplet .rw span{flex:none}#droplet .put{font-size:17px;margin-top:14px}}`;
document.head.appendChild(css);
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(/\s/g,'');
const named=t=>new Date(t).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).toLowerCase();
const short=t=>new Date(t).toLocaleDateString('en-US',{month:'long',day:'numeric'}).toLowerCase(),mmss=b=>{const s=Math.round(b/RATE);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const total=()=>ENTER+ARRIVE+P.talk+P.length+P.reflect,end=()=>at+total()*MIN;
const move=(t,days,mins)=>{const d=new Date(t);d.setDate(d.getDate()+days);d.setMinutes(d.getMinutes()+(mins||0));return d.getTime()};
/* the next Sunday, at 8 in the morning, at least a day away */
{const d=new Date(Date.now()+864e5);d.setHours(8,0,0,0);d.setDate(d.getDate()+(7-d.getDay())%7);at=d.getTime()}
const begun=()=>!!(S&&S.next&&S.next.on);

/* ---- the service: a change goes a moment after it's made, and what's on the page is never taken back while one is on its way ---- */
/* one that ends, or begins, shows here by itself */
function look(j){clearTimeout(soon);const t=j.next&&j.next.state==='set'?j.next.at-Date.now():1/0,w=j.trying||(j.next&&j.next.on)?4000:t<36e5?Math.max(1000,t+800):0;if(w)soon=setTimeout(()=>{if(document.querySelector('#droplet.on'))sending||edited?look(j):load()},w)}
function got(j){if(!j||!Array.isArray(j.past)){trouble='away';return}S=j;trouble='';look(j);if(j.next&&!edited&&!sending){P={...j.next.plan};at=j.next.at;set=j.next.state!=='draft'}if(!j.next&&!edited&&!sending)set=false}
const fail=e=>{trouble=e&&e.words?'words':'away'};
async function load(){try{got(await A().ask('/live/all'))}catch(e){fail(e)}draw();A().home()}
const send=(path,b)=>A().ask('/live/'+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});
function change(now){edited=true;why='';clearTimeout(late);late=setTimeout(put,now?0:700);draw()}
async function put(){if(sending){again=true;return}sending=true;edited=false;
  try{const j=await send('plan',{at,plan:P,set});if(!j.ok){why={past:'that time has passed.',begun:'it has begun, so it can’t change.'}[j.why]||'that didn’t work. try again.';if(j.why==='past')set=false}else trouble='';sending=false;if(j.past){const k=j.ok||j.why==='begun';if(k&&!again)got(j);else S=j}}
  catch(e){fail(e);sending=false;edited=true;if(trouble==='away'){clearTimeout(late);late=setTimeout(put,5000)}}
  if(again){again=false;put()}draw();A().home()}

/* ---- the page ---- */
const NAME={enter:'enter',arrive:'arrive',talk:'talk',reflect:'reflect',ret:'return'};
/* each sign as it is before it's done; return, whose doorway is white on black in the app, in ink on paper here */
const sign=n=>n==='ret'?A().svg(n).replace(/#f6ecda|#8a8477/g,'var(--ink)').replace(/#000/g,'var(--paper)'):A().sign(n);
const arrows=(k,l,a,b)=>`<div class="ad"><button data-m="${k}" data-d="-1" aria-label="${k==='day'?'the week before':'less'}"${a?'':' disabled'}>‹</button><b>${l}</b><button data-m="${k}" data-d="1" aria-label="${k==='day'?'the week after':'more'}"${b?'':' disabled'}>›</button></div>`;
const len=k=>k==='practice'?P.length:P[k],room=(k,d)=>{const v=len(k)+d,[a,b]=LIMITS[k];return v>=a&&v<=b&&total()+d<=HOUR};
function chosen(){if(!on)return '';const n=on==='practice'?P.practice:NAME[on],h=`<h2>${n}</h2>`;
  if(on==='enter')return h+arrows('time',hour(at),move(at,0,-15)>Date.now(),1)+'<p class="say">the door is open for 5 minutes, and closes when arrive ends.</p>';
  if(on==='arrive')return h+`<div class="ad"><b>${ARRIVE}m</b></div><p class="say">always.</p>`;
  if(on==='practice')return h+arrows('practice',P.length+'m',room('practice',-1),room('practice',1))+'<div class="pr">'+PRACTICES.map(p=>`<button data-p="${p}" class="${p===P.practice?'on':''}" aria-label="${p}" aria-pressed="${p===P.practice}"><i class="sg">${sign(p)}</i></button>`).join('')+`</div><input class="wo" maxlength="140" placeholder="words they’ll see, if you want any" aria-label="words they’ll see" value="${P.words.replace(/[&"<]/g,c=>'&#'+c.charCodeAt(0)+';')}">`;
  return h+arrows(on,P[on]+'m',room(on,-1),room(on,1))+(on==='talk'?'<p class="say">live. it goes on when you do.</p>':'<p class="say">they record a question or a note, and you answer.</p>')}
function plan(){const x=[['enter','enter',hour(at)],['arrive','arrive',ARRIVE+'m'],['talk','cup',P.talk+'m'],['practice',P.practice,P.length+'m'],['reflect','reflect',P.reflect+'m'],['ret','ret',hour(end())]],b=begun();
  return '<div class="row6">'+x.map(([k,g,l])=>`<button class="st${k===on&&!b?' on':''}" data-s="${k}" aria-label="${k==='practice'?P.practice:NAME[k]}, ${l}"${k==='ret'?'':` aria-pressed="${k===on&&!b}"`}${b||k==='ret'?' disabled':''}><i class="sg${g==='enter'||g==='ret'?' door':''}">${sign(g)}</i>${l}</button>`).join('')+'</div>'
    +(b?'<div class="ch"><h2>it has begun.</h2><button class="put w" data-l="1">go to it</button></div>':`<div class="ch">${chosen()}</div><div class="kp">`+arrows('day',named(at),move(at,-7)>Date.now(),1)
    +(set?`<p class="say">kept. people see ${hour(at)} and ${hour(end())}, and nothing more.</p><button data-l="1" class="w">the live page</button><button data-k="0">take it back</button>`:`<button data-k="1" class="w">keep it for this day</button><p class="say">only you can see it.</p>`)
    +`${why?`<p class="say" role="status">${why}</p>`:''}${trouble==='away'?'<p class="say" role="status">the service can’t be reached. it goes when it can.</p>':''}</div>`)}
function log(){const p=S?S.past:[];if(!p.length)return '';return '<div class="list">'+p.map(d=>`<div class="rw"><b>drop no.${d.no}</b><span>${short(d.at)}, ${d.came} joined</span>${d.talk?`<button data-o="${d.n}">${d.cup?'in the cup':'choose for the cup'}</button>`:d.cup?`in the cup<button data-q="${d.n}">${hear&&hear.seg==='q'+d.n?'stop':'listen'}</button>`:''}</div>`).join('')+'</div>'+(why?`<p class="say" role="status" style="text-align:center">${why}</p>`:'')}
/* one that has been: the talk, and each answer, in or out */
function choose(d){const b=s=>`<button data-h="${s}">${hear&&hear.seg===s?'stop':'listen'}</button>`;
  return `<div class="list"><div class="rw"><b>the talk</b><span>${mmss(d.talk)}</span>${b('t')}</div>`+d.answers.map((x,i)=>`<div class="rw${keep.includes(x.a)?'':' off'}"><b>your answer to ${x.kind==='n'?'a note':'a question'}</b><span>${mmss(x.len)}</span>${b('a'+x.a)}<button data-i="${x.a}" aria-pressed="${keep.includes(x.a)}">${keep.includes(x.a)?'leave it out':'add it'}</button></div>`).join('')
    +`</div><button class="put w" data-c="1">${d.cup?'change what’s in the cup':'put it in the cup'}</button>`+(d.cup?'<button class="put" data-c="0" style="margin-top:0">take it out</button>':'')+`<p class="say" style="text-align:center">${why||'only your voice. choose within a week, then what’s left is gone.'}</p>`}
function draw(){const el=$('#droplet');if(!el||(document.activeElement&&el.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'))return; /* never while words are being typed */
  const back='<button class="bl">'+(pick||past?'drop':'field')+'</button>',no=S?' no.'+(S.next&&S.next.no||S.no):'',d=pick&&S&&S.past.find(x=>x.n===pick);
  if(trouble==='words'||!A().hasWords()){el.dataset.h='';el.innerHTML=A().head('droplet','drop')+'<form class="wd"><input type="password" autocomplete="current-password" placeholder="your words" aria-label="your words"></form>'+back;
    el.querySelector('form').onsubmit=e=>{e.preventDefault();const w=e.target.elements[0].value.trim();if(!w)return;A().setWords(w);trouble='';document.activeElement.blur();load()};el.querySelector('.bl').onclick=leave;A().fit(el);return}
  const h=d?A().head('droplet','drop no.'+d.no)+choose(d)+back:A().head('droplet',past?'drops':'drop'+no).replace(/<\/div>$/,past?'</div>':`<span class="all">${total()}m</span></div>`)+(past?log():plan()+(S&&S.trying?`<div class="br go"><span>a short one is going</span><button data-t="1" class="w">go back to it</button><button data-e="1">${Date.now()-ending<3000?'touch again to end it':'end it'}</button></div>`:`<button class="br${S&&S.past.length?' two':''}" data-t="1">try a short one</button>`)+(S&&S.past.length&&!S.trying?'<button class="br" data-b="1">before</button>':''))+back;
  if(el.dataset.h===h)return;const f=document.activeElement&&el.contains(document.activeElement)?Object.entries(document.activeElement.dataset).map(([k,v])=>`[data-${k}="${v}"]`).join(''):'',top=el.scrollTop;
  el.dataset.h=h;el.innerHTML=h;bind(el,d);A().fit(el);el.scrollTop=top;if(f){const b=el.querySelector(f);if(b&&!b.disabled)b.focus({preventScroll:true})}}
function leave(){why='';stop();if(pick){pick=null;draw();return}if(past){past=false;draw();return}on='';A().go('field')}
function bind(el,d){const each=(q,fn)=>el.querySelectorAll(q).forEach(b=>b.onclick=()=>fn(b.dataset,b));el.querySelector('.bl').onclick=leave;each('[data-e]',async()=>{if(Date.now()-ending>3000){ending=Date.now();draw();setTimeout(draw,3100);return}ending=0;if(!await guideLive.end(S.trying.n))why='it couldn’t be ended. try again.';load()});each('[data-b]',()=>{past=true;draw()});each('[data-l]',()=>S.next&&guideLive.open(S.next.n));
  each('[data-t]',async()=>{try{if(!S||!S.trying){const j=await send('try',{plan:P});if(!j.ok)throw 0;got(j)}guideLive.open(S.trying.n)}catch(e){why='that didn’t work. try again.';draw()}});
  each('[data-s]',x=>{on=on===x.s?'':x.s;draw()});
  el.onclick=e=>{if(!on||pick||past||e.target.closest('button,input,.ad,.pr'))return;const f=document.activeElement;if(f&&el.contains(f))f.blur();on='';draw()}; /* anywhere empty */
  each('[data-m]',x=>{const v=+x.d,k=x.m;if(k==='day')at=move(at,7*v);else if(k==='time')at=move(at,0,15*v);else if(k==='practice')P.length+=v;else P[k]+=v;change()});
  each('[data-p]',x=>{P.practice=x.p;change()});each('[data-k]',x=>{set=x.k==='1';change(true)});
  each('[data-o]',x=>{pick=+x.o;const p=S.past.find(y=>y.n===pick);keep=p.cup?p.cup.slice():[];why='';draw()});
  each('[data-i]',x=>{const a=+x.i;keep=keep.includes(a)?keep.filter(y=>y!==a):keep.concat(a);draw()});each('[data-h]:not(section)',x=>hear&&hear.seg===x.h?stop():listen(d,x.h));
  each('[data-q]',x=>hear&&hear.seg==='q'+x.q?stop():listen(S.past.find(y=>y.n===+x.q),'q'+x.q));
  each('[data-c]',async x=>{stop();try{const j=await send(x.c==='1'?'cup':'uncup',{n:d.n,keep});if(j.ok){got(j);pick=null;why=''}else why='it isn’t here any more.'}catch(e){fail(e);why='the service can’t be reached. try again in a moment.'}draw()});
  const w=el.querySelector('.wo');if(w){w.oninput=()=>{P.words=w.value;edited=true;clearTimeout(late);late=setTimeout(put,900)};w.onblur=()=>setTimeout(draw,0);w.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape'){e.stopPropagation();w.blur()}}}}

/* ---- hearing it before choosing ---- */
function stop(){if(hear){hear.P.close();hear=null;draw()}}
/* after its week the talk is only what went into the cup, and that stays to be heard here (seg: q and its number), even once it has left people's cups */
async function listen(d,seg){why='';stop();const me=hear={seg,P:referentVoice.player()};draw();
  try{let kept='';if(seg[0]==='q'){const t=((await A().ask('/talks/out')).drops||[]).find(x=>x.at===d.at);if(!t)throw 0;kept='/live/hear/'+t.take+'/'}
    for(let i=0;;i++){while(hear===me&&me.P.ahead()>15)await new Promise(z=>setTimeout(z,200));if(hear!==me)return;
      const r=await fetch(A().server+(kept?kept+i:'/live/mine?n='+d.n+'&seg='+seg+'&i='+i),{cache:'no-store',headers:A().auth()});if(r.status===404)break;if(!r.ok)throw r;const b=new Uint8Array(await r.arrayBuffer());for(let k=0;k<b.length;k+=RATE)me.P.push(b.subarray(k,k+RATE),.15)}
    while(hear===me&&me.P.ahead()>.05)await new Promise(z=>setTimeout(z,100))}catch(e){why='can’t reach it right now.'}
  if(hear===me)stop()}
let last=0,asked=false;
window.guideDroplet={no:()=>S&&(S.next&&S.next.no||S.no),back:leave,load,choose(n){pick=n;past=false;keep=[];load()},note(){return S&&S.next&&S.next.state!=='draft'?(S.next.on?'now':short(S.next.at)+', '+hour(S.next.at)):''},
  draw(){draw();if(A().hasWords()&&!sending&&!edited&&Date.now()-last>3000){last=Date.now();load()}},peek(){if(A().hasWords()&&!S&&!asked){asked=true;load()}}};
}
