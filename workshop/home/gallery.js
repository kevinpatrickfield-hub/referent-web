/* gallery (Kevin, Dec 31), field test: each finished week of arrive, become, notice and know comes back once, whole.
   The practice ends as it always does; a moment of black; then a small solid square fades in on its own, in the middle. A touch opens the week, a day at a time (weeks.js), then asks
   one question, with nothing to type. A touch closes it, and you're home. It's hidden then, not deleted. Left for later, the square waits on the practice's about page
   (its i opens it), and a small one marks its row in origin's list. After know's week all four come back together, once, with only the first and the last of know's recordings heard; then you press and hold, and all of it is let go.
   Nothing is let go before it's been seen, and nothing here touches a practice's own days.

   H.gal, on home: {arrive, begin, look, rest: how many of the weeks kept have been seen; let: know's weeks when all four were last let go}
   referentGallery(o): {FT, frames, read, keys: {id: () => name}, restFull, H, save, home, out, sign, ws: is this the workshop} */
window.referentGallery=o=>{
const INK='#f4dfba',SOFT='#d9c6a3',MID='#8e7f69',DIM='#4c4437',FOUR=['arrive','begin','look','rest'],NAME={arrive:'arrive',begin:'become',look:'notice',rest:'know'},W=window.referentWeeks;
const DB={look:['referent-workshop-ft-look','photos'],rest:['referent-workshop-ft-rest-said','said']};
const css=document.createElement('style');css.textContent=`
#gy{position:fixed;inset:0;z-index:6;background:#000;opacity:0;transition:opacity 1.6s ease;color:${SOFT};-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation;overflow:hidden}#gy[hidden]{display:none}#gy.on{opacity:1}body.gyOn #out{z-index:7}body.gyOn #bk{visibility:hidden}
#gy .s{position:absolute;inset:0;opacity:0;transition:opacity 1.2s ease}#gy .s.on{opacity:1}#gy svg{overflow:visible}#gy button{background:none;border:0;padding:0;font:inherit;color:inherit}
#gy .sq{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px;display:grid;place-items:center}#gy .sq i{width:24px;height:24px;border-radius:2px;background:${INK}}
#gy .four{position:absolute;left:0;right:0;top:calc(50% - 112px);display:flex;justify-content:center;gap:26px}#gy .four svg{width:32px;height:32px}#gy .four.big{top:calc(50% - 26px)}#gy .four.big svg{width:52px;height:52px}
#gy .bx{position:absolute;left:max(20px,calc(50% - 195px));right:max(20px,calc(50% - 195px));top:calc(env(safe-area-inset-top,0px) + 34px);bottom:calc(env(safe-area-inset-bottom,0px) + 128px)}#gy .row{position:absolute;left:12px;right:12px;display:flex;justify-content:center;gap:12px}#gy .row>div{flex:1 1 0;min-width:0;max-width:62%}
#gy .q{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);margin:0;text-align:center;font-size:16px;font-style:italic;color:${MID};opacity:0;transition:opacity 2s ease}#gy .q.on{opacity:1}#gy .lg{bottom:calc(env(safe-area-inset-bottom,0px) + 58px);font-size:14px;font-style:normal}`;document.head.appendChild(css);
const el=document.createElement('section');el.id='gy';el.hidden=true;el.setAttribute('aria-label','gallery');document.body.appendChild(el);

/* a practice's journal is changed through its own page while that's open, so neither writes over the other */
const jour=id=>{try{return o.frames[id].contentWindow.referentJournal||null}catch(e){return null}},get=id=>{const g=jour(id);return g?g.J():o.read(o.keys[id]())};
function edit(id,fn){const g=jour(id);if(g){fn(g.J());g.save();return}const k=o.keys[id](),j=o.read(k);if(!j)return;fn(j);try{localStorage.setItem(k,JSON.stringify(j))}catch(e){}}
async function store(id,m,f){const [n,s]=DB[id],d=await new Promise((ok,no)=>{const r=indexedDB.open(n,1);r.onupgradeneeded=()=>r.result.createObjectStore(s);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  try{return await new Promise((ok,no)=>{const t=d.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}}
const blob=(id,k)=>store(id,'readonly',s=>s.get(k));

const weeks=id=>W.of(id,get(id)),turns=()=>Math.floor(o.restFull()/7);
/* the first time: weeks already behind arrive and become stay behind. Know's and notice's were kept waiting, so they wait here too */
function G(){const H=o.H();if(!H.gal){H.gal={arrive:weeks('arrive').length,begin:weeks('begin').length,look:0,rest:0,let:Math.max(0,turns()-(weeks('rest').length?1:0))};o.save()}return H.gal}
const left=id=>{if(!o.FT())return [];const g=G(),L=weeks(id);if(g[id]>L.length){g[id]=L.length;o.save()}return L.slice(g[id])},waiting=id=>left(id).length>0;
const allReady=()=>{if(!o.FT())return false;const g=G(),t=turns();if(g.let>t){g.let=t;o.save()}return t>g.let&&!waiting('rest')&&FOUR.some(id=>g[id]>0)};

let press=null,me=0,mode='',ts=[],dr=null,touch=null,smp=null;const pl=new Audio();
const later=(f,ms)=>{const n=me;ts.push(setTimeout(()=>{if(n===me)f()},ms))},hold=ms=>new Promise(ok=>later(ok,ms));
const clear=()=>{me++;ts.forEach(clearTimeout);ts=[];touch=null;press=null;if(dr){dr.stop();dr=null}};
function show(m){clear();mode=m;el.hidden=false;document.body.classList.add('gyOn');void el.offsetWidth;el.classList.add('on')}
function scene(html){el.querySelectorAll('.s').forEach(v=>{v.classList.remove('on');v.style.pointerEvents='none';setTimeout(()=>v.remove(),1250)});const v=document.createElement('div');v.className='s';v.innerHTML=html||'';el.appendChild(v);void v.offsetWidth;v.classList.add('on');return v}
function shut(slow){if(!mode)return;clear();mode='';smp=null;el.style.transitionDuration=slow?'1.8s':'.5s';el.classList.remove('on');const n=me;setTimeout(()=>{el.style.transitionDuration='';if(n===me){el.hidden=true;el.innerHTML='';document.body.classList.remove('gyOn')}},slow?1850:550)}
el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)open(b.dataset.g);else if(touch)touch();else if(dr)dr.tap()});

const SQ=(id,l)=>`<button class="sq" data-g="${id}" aria-label="${l}"><i></i></button>`,signs=()=>`<div class="four">${FOUR.map(x=>o.sign(x,INK)).join('')}</div>`;
/* the practice has ended; black; the square */
function square(id){show('square');scene('');o.out();later(()=>{const v=scene((id==='all'?signs():'')+SQ(id,id==='all'?'the four weeks':NAME[id]+', your week'))},2600)}
/* a practice calls this once it has quite finished */
function offer(id){if(!o.FT()||mode||o.H().open!==id)return;if(waiting(id))square(id);else if(id==='rest'&&allReady())square('all')}
function open(id){if(mode==='open')return;const s=smp;prime();show('open');smp=s;o.out();scene('');later(()=>(id==='all'?all():week(id)).catch(()=>{if(mode==='open')shut()}),1300)}
/* iPhone plays nothing by itself: this touch is what opens the sound */
const SIL='data:audio/wav;base64,'+btoa('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0'+'\x80'.repeat(800));
function prime(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}pl.src=SIL;pl.play().catch(()=>{})}

/* the question, while you look; a touch closes it and you're home. then: what happens as it closes */
async function ask(v,then){const q=document.createElement('p');q.className='q';q.textContent='what is this?';v.appendChild(q);void q.offsetWidth;q.classList.add('on');await hold(1000);const s=smp;
  touch=()=>{touch=null;if(!s&&then&&then())return;bye(s)}}
const bye=s=>{scene('');later(()=>{if(s){shut(1);return}mode='bye';o.home();shut(1)},1100)};
/* day 28 (Kevin, Dec 31: "letting go should be intentional"): press and hold, and it goes mark by mark, oldest first, then the lines. Let go of the screen early and it all comes back.
   Leaving by origin's sign lets nothing go, and the square goes on waiting */
const LET=5000;
async function letting(v,then){const q=[['q','what is this?'],['q lg','hold to let go']].map(([c,t])=>{const p=document.createElement('p');p.className=c;p.textContent=t;v.appendChild(p);void p.offsetWidth;return p});q[0].classList.add('on');await hold(2600);q[1].classList.add('on');await hold(500);
  const M=[...v.querySelectorAll('.o,.b,.v,.g i')],L=[...v.querySelectorAll('hr')],s=smp;let p=0,down=false,was=0,raf=0;const N=M.length||1,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const paint=()=>{M.forEach((e,i)=>e.style.opacity=1-sm((p*1.12-i/N*.85)/.15));L.forEach(e=>e.style.opacity=1-sm((p-.72)/.28));q.forEach(e=>e.style.opacity=1-sm(p*3))};
  const f=t=>{const d=Math.min(50,t-was);was=t;p=Math.max(0,Math.min(1,p+(down?d/LET:-d/900)));paint();if(p>=1){press=null;if(!s)then();bye(s);return}if(down||p>0)raf=requestAnimationFrame(f);else{raf=0;q.forEach(e=>e.style.opacity='')}};
  M.forEach(e=>e.style.animation='none');[...M,...L,...q].forEach(e=>e.style.transition='none');paint();const n=me;
  press=on=>{if(n!==me){press=null;return}down=on;if(!raf){was=performance.now();raf=requestAnimationFrame(f)}}}
el.addEventListener('pointerdown',e=>{if(press&&!e.target.closest('button'))press(true)});['pointerup','pointercancel','pointerleave'].forEach(k=>el.addEventListener(k,()=>press&&press(false)));
el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('touchstart',e=>{if(press)e.preventDefault()},{passive:false});
const bx=v=>{const b=document.createElement('div');b.className='bx';v.appendChild(b);return b};
/* about a minute for a whole week */
async function week(id){const wk=smp?smp[id]:left(id)[0];if(!wk){shut();return}const v=scene('');dr=W.draw(bx(v),wk,{each:id==='look'?5000:Math.min(5000,44e3/wk.days.length),play:'all',talk:1,pl,blob,mock:!!smp});await dr.done;await hold(1600);
  if(!smp){G()[id]++;o.save()}await ask(v,()=>{if(id==='rest'&&allReady()){square('all');return true}})}

async function all(){const g=smp?null:G(),n={},L={};FOUR.forEach(id=>{L[id]=smp?[smp[id]]:weeks(id).slice(0,g[id]);n[id]=L[id].length});
  const K=L.rest.flatMap(w=>w.days.flatMap(D=>D.a.map(p=>p.id))),ends=[K[0],K[K.length-1]];
  for(const id of FOUR){if(!L[id].length)continue;scene(`<div class="four big">${o.sign(id,INK)}</div>`);await hold(2600);
    for(const wk of L[id]){const v=scene('');dr=W.draw(bx(v),wk,{each:id==='look'?3200:Math.min(900,9e3/wk.days.length),play:id==='rest'?ends:null,pl,blob,mock:!!smp});await dr.done;await hold(3200);const d=dr;dr=null;d.stop()}} /* only the first and the last recordings are heard (Kevin, Dec 31) */
  const v=scene(''),b=bx(v),R=FOUR.filter(id=>L[id].length),h=(b.clientHeight-(R.length-1)*18)/R.length,D=[];R.forEach((id,i)=>{const r=document.createElement('div');r.className='row';r.style.cssText=`top:${i*(h+18)}px;height:${h}px`;b.appendChild(r);L[id].map(w=>{const c=document.createElement('div');r.appendChild(c);return [c,w]}).forEach(([c,w])=>D.push(W.draw(c,w,{small:1,blob})))});
  dr={stop:()=>D.forEach(d=>d.stop()),tap(){}};await hold(4200);await letting(v,()=>letGo(n))}
/* let go: what was kept for looking back, and only that */
function letGo(n){const g=G();for(const id of FOUR){let keys=[];if(n[id])edit(id,j=>{keys=W.drop(id,j,n[id])});g[id]=Math.max(0,g[id]-n[id]);if(DB[id]&&keys.length)store(id,'readwrite',s=>{keys.forEach(k=>s.delete(k))}).catch(()=>{})}g.let=turns();o.save()}

/* what a practice's about page shows under its words (Kevin, Dec 31: "I'd have the square be on the about page"): the square while something waits. Know's holds day 28 too */
const about=id=>!o.FT()||!FOUR.includes(id)?null:{open:waiting(id)?id:id==='rest'&&allReady()?'all':'',ws:!!o.ws};

/* the i beside a practice's name (Tyler, by way of Kevin, Dec 31): touch either and its about page opens */
const I='<svg class="inf" viewBox="-10 -10 20 20" aria-hidden="true"><circle r="7.6" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cy="-3.2" r=".95" fill="currentColor"/><path d="M0-.7V3.7" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>';
function dress(id,d){if(!o.FT()||!FOUR.includes(id))return;const n=d.getElementById('name');if(!n||n.querySelector('.inf'))return;const s=d.createElement('style');
  s.textContent='#name .inf{width:18px;height:18px;vertical-align:-5px;margin-left:7px;overflow:visible;color:#847866}';d.head.appendChild(s);n.insertAdjacentHTML('beforeend',I)}

/* a made-up week, to look at in the workshop: nothing real is read or changed */
function sample(id){const t=new Date(),D=n=>{const d=new Date(t);d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},log=L=>({log:L.flatMap((a,i)=>a.map(([m,w])=>({d:D(L.length-1-i),m,w})))});
  const A=log([[[430,'foggy'],[760,'quiet'],[1270,'full']],[[395,'rain'],[800,'rain'],[1090,'enough']],[[480,'slow'],[660,'crowded'],[1330,'stars']],[],[[445,'warm'],[910,''],[1230,'waiting']],[[410,'blue'],[1150,'tired']],[[545,'bread'],[850,'traffic'],[1300,'still']],[[430,''],[740,'wind'],[1210,'home']],[[470,'here'],[820,'again'],[1310,'here']]]),
    B=log([['drink tea','wash the dishes'],['walk to work','fold laundry'],['cook rice','water the plants'],['sweep the porch','call my mother'],['drink tea','chop onions'],['take a walk','mend a shirt'],['bake bread','watch clouds']].map(([a,b],i)=>[[520+i*37%120,a],[1000+i*53%180,b]]));
  const P=['light on the kettle','a dog asleep','rain in the gutter','her hands','','the last of the snow','steam'],im=i=>{const c=document.createElement('canvas');c.width=300;c.height=400;const g=c.getContext('2d'),r=g.createLinearGradient(0,0,300*Math.cos(i),400);r.addColorStop(0,'#2b271f');r.addColorStop(1,['#6d6353','#8b7f6a','#575043','#9a8d76','#4c463b','#7b705d','#615847'][i]);g.fillStyle=r;g.fillRect(0,0,300,400);return c.toDataURL('image/jpeg',.8)};
  const G={keys:[],shots:{}};P.forEach((w,i)=>{const k=D(6-i),x=new Date(k+'T14:20');x.setMinutes(i*37);G.keys.push(k);G.shots[k]={src:im(i),t:+x,note:w}});const K={hid:[7,6,5,3,2,1,0].map(n=>{const x=new Date(D(n)+'T07:00');x.setMinutes(n*9);return {id:D(n)+'-'+ +x,d:D(n),w:1}})};
  shut();setTimeout(()=>{const s={arrive:W.of('arrive',A)[0],begin:W.of('begin',B)[0],look:W.of('look',{gals:[G]})[0],rest:W.of('rest',K)[0]};square(id);smp=s},mode?600:0)}

if(o.FT())try{G()}catch(e){} /* before any practice opens, so a week finished today is never taken for an old one */
return {offer,open,about,dress,sample,away:()=>{if(mode&&mode!=='bye')shut()},busy:()=>!!mode}};
