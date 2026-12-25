/* field guide · leading a droplet, live (Kevin, Dec 25). The people are a circle of dots, with their names, and you are the middle.
   Hold the middle, or the space bar, and everyone hears you; touch it once and it stays on until you touch it again, for the talk.
   Hold a dot and only that person hears you; they can answer, only to you. A dot ripples once, and fades, when its person taps their phone: "I'm here", and nothing more.
   Top left, what's happening now; top right, what comes next: a touch goes on when it's yours to say. The quiet parts go on by themselves.
   If this page is reloaded while a droplet is on, it comes back here by itself (referent-home-live, in this tab only), and a touch lets the sound start.
   A short one can be ended from here at any moment, and its door stays open until you go on.
   In reflect the questions and notes wait below, without names: touch one and everyone hears it, then answer.
   Bottom left, when it's due to end, and plainly how late it's running. The service (referent-light, droplet/src/live.js) keeps the time. */
{
const $=q=>document.querySelector('#live '+q),A=()=>window.guideAPI,TAP=350,TAB='referent-workshop-live'; /* a touch shorter than this leaves the middle on */
const NEXT={enter:'enter',arrive:'arrive',talk:'cup',ask:'reflect',answer:'reflect',ret:'ret'};
let L=null; /* {n, ws, st, li, mic, P, on: '' | 'all' | seat, latch, off, tries, sure} */
const keep=n=>{try{n?sessionStorage.setItem(TAB,n):sessionStorage.removeItem(TAB)}catch(e){}};
const css=document.createElement('style');css.textContent=`
#live{overflow:hidden;text-align:center;font-size:calc(22*var(--s));color:var(--grey)}#live p{position:absolute}#live .now,#live .nx{position:absolute;top:calc(48*var(--s));text-align:left;width:calc(240*var(--s))}#live .now{left:calc(60*var(--s))}#live .nx{right:calc(60*var(--s));text-align:right;color:var(--grey)}
#live .sg{height:calc(86*var(--s));margin:calc(12*var(--s)) 0;justify-content:flex-start}#live .nx .sg{justify-content:flex-end}#live .now svg,#live .nx svg{height:calc(76*var(--s))}#live .now b,#live .nx b{display:block;font-weight:400;font-size:calc(28*var(--s));color:var(--ink);font-variant-numeric:tabular-nums}#live .nx.go{color:var(--ink)}#live .nx:disabled{cursor:default}
#live .ci{position:absolute;left:50%;top:43%;width:0;height:0}#live .mid{position:absolute;width:calc(150*var(--s));height:calc(150*var(--s));margin:calc(-75*var(--s));border-radius:50%;border:calc(3*var(--s)) solid var(--ink);color:var(--ink);font-size:calc(27*var(--s));touch-action:none;transition:background .2s ease,color .2s ease,opacity .3s ease}#live .mid.on{background:var(--ink);color:var(--paper)}
#live .pe{position:absolute;width:calc(68*var(--s));height:calc(68*var(--s));margin:calc(-34*var(--s));touch-action:none;transition:opacity .3s ease}#live .pe i{position:absolute;left:50%;top:50%;width:calc(34*var(--s));height:calc(34*var(--s));margin:calc(-17*var(--s));border-radius:50%;border:calc(3*var(--s)) solid var(--ink);transition:background .9s ease,scale .25s ease}#live .pe.lit i{background:var(--ink);transition-duration:.25s}#live .pe.lit i::after{content:'';position:absolute;inset:calc(-3*var(--s));border-radius:50%;border:calc(2.5*var(--s)) solid var(--ink);animation:liveRip 1.6s ease-out both}@keyframes liveRip{from{transform:scale(1);opacity:.7}to{transform:scale(2.7);opacity:0}}#live .pe.on i{scale:1.4;background:var(--ink)}#live .pe.re i{box-shadow:0 0 0 calc(7*var(--s)) var(--paper),0 0 0 calc(9*var(--s)) var(--ink)}
#live .pe span{position:absolute;white-space:nowrap;color:var(--ink);font-size:calc(24*var(--s));line-height:1;top:50%;transform:translateY(-50%)}#live .far{opacity:.3}
#live .say{left:24px;right:24px;top:calc(43% + 300*var(--s));font-size:calc(31*var(--s));color:var(--ink)}#live .sub{left:24px;right:24px;top:calc(43% + 348*var(--s))}#live .asks{position:absolute;left:18%;right:18%;top:calc(43% + 392*var(--s));display:flex;flex-wrap:wrap;justify-content:center;gap:0 calc(10*var(--s))}
#live .asks button{width:calc(62*var(--s));height:calc(74*var(--s));display:grid;place-items:center;transition:opacity .3s ease}#live .asks svg{height:calc(50*var(--s));width:calc(38*var(--s))}#live .asks .old{opacity:.35}#live .asks .on{border-bottom:calc(3*var(--s)) solid var(--ink)}#live .asks .more{width:auto;padding:0 calc(18*var(--s))}
#live .ret{left:calc(60*var(--s));bottom:calc(74*var(--s));text-align:left;color:var(--ink);font-size:calc(27*var(--s));line-height:1.4}#live .ret small{display:block;font-size:calc(22*var(--s));color:var(--grey)}#live .ret.late small{color:var(--ink);font-weight:600}
@media(max-width:620px){#live{font-size:14px}#live .now,#live .nx{top:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 18px);width:130px}#live .now{left:20px}#live .nx{right:20px}#live .now b,#live .nx b{font-size:17px}#live .sg{height:44px;margin:4px 0}#live .now svg,#live .nx svg{height:40px}#live .mid{width:92px;height:92px;margin:-46px;font-size:17px}#live .pe span{font-size:15px}
#live .pe{width:44px;height:44px;margin:-22px}#live .pe i{width:22px;height:22px;margin:-11px}#live .say{font-size:19px;top:calc(43% + 172px)}#live .sub{top:calc(43% + 200px)}#live .asks{left:10px;right:10px;top:calc(43% + 222px)}#live .asks button{width:44px;height:46px}#live .asks svg{height:32px;width:25px}#live .br{right:auto;left:78px}#live .ret{left:auto;right:18px;text-align:right;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);font-size:16px}#live .ret small{font-size:13px}}`;
document.head.appendChild(css);
const sign=n=>n==='ret'?A().svg(n).replace(/#f6ecda|#8a8477/g,'var(--ink)').replace(/#000/g,'var(--paper)'):A().sign(n),shown=k=>NEXT[k]||k;
const hour=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(/\s/g,'').replace(/[ap]m$/,''),now=()=>Date.now()+L.off;
const mins=ms=>ms<=0?'time':ms<60e3?Math.ceil(ms/1000)+'s left':Math.ceil(ms/60e3)+'m left',few=(n,w)=>n+' '+w+(n===1?'':'s'),plain=ms=>few(Math.max(1,Math.round(ms/60e3)),'minute');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const tell=o=>{const w=L&&L.ws;if(w&&w.readyState===1)w.send(JSON.stringify(o))};

function open(n,again){close();keep(n);L={n,off:0,tries:0,on:'',st:null,li:[],P:referentVoice.player(),sure:0,stop:0};A().go('live');
  $('').innerHTML='';L.draw=setInterval(tick,250);L.ping=setInterval(()=>tell({t:'ping',at:Date.now()}),5000);wake(true);join();
  if(again&&!(navigator.userActivation&&navigator.userActivation.isActive)){const me=L;me.touch=true;const f=()=>{['pointerdown','keydown'].forEach(k=>removeEventListener(k,f,true));if(L!==me)return;me.touch=false;if(me.P.ctx.resume)me.P.ctx.resume();ears()};['pointerdown','keydown'].forEach(k=>addEventListener(k,f,true))}else ears()}
/* the microphone is open while this page is, and only what's said while you hold leaves the computer. It takes out the sound of the room, as a call does */
async function ears(){const me=L;try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}const m=await referentSign.micOr({what:{audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}},back:'not now'});
  if(!m.st||L!==me){if(m.st)m.st.getTracks().forEach(t=>t.stop());return}
  try{me.mic=await referentVoice.capture(m.st,b=>{const w=me.ws;if(L===me&&me.on&&w&&w.readyState===1&&w.bufferedAmount<96000)w.send(b.buffer)})}catch(e){return}
  if(L!==me){me.mic.stop();return}m.st.getAudioTracks()[0].addEventListener('ended',()=>{if(L===me){me.mic=null;speak('');ears()}});tick()}
function join(){const me=L,w=me.ws=new WebSocket(A().server.replace(/^http/,'ws')+'/live/host?n='+me.n);w.binaryType='arraybuffer';
  w.onopen=()=>{w.send(JSON.stringify({key:A().words()}))};
  w.onmessage=e=>{if(L!==me||me.ws!==w)return;if(e.data instanceof ArrayBuffer){const b=new Uint8Array(e.data),q=me.st&&me.st.playing;for(let i=0;i<b.length;i+=24000)me.P.push(b.subarray(i,i+24000),q?.2:undefined);return}
    let m;try{m=JSON.parse(e.data)}catch(x){return}
    if(m.t==='no'){me.no=true;close();A().go('droplet');return}
    if(m.t==='pong')me.off=m.now-(m.at+Date.now())/2;if(m.t==='lights'){me.li=m.people||[];ring()}
    if(m.t==='state'){if(m.now)me.off=m.now-Date.now();const was=me.st;me.st=m;me.tries=0;if(was&&was.state==='on'&&m.state==='on'&&was.step!==m.step){me.P.bell();me.sure=0}if(m.state==='over')keep(0);if(m.state==='over'&&was&&was.state!=='over'){me.P.bell();speak('')}if(me.lost){me.lost=false;if(me.on)tell({t:'live',on:true,to:me.on==='all'?0:me.on})}tick()}};
  w.onclose=()=>{if(L!==me||me.ws!==w||me.no||(me.st&&me.st.state==='over'))return;me.lost=true;me.tries++;tick();setTimeout(()=>{if(L===me&&me.ws===w)join()},Math.min(5000,400*me.tries))}}
/* who hears you: 'all', someone's seat, or '' */
function speak(to){if(!L||L.on===to||(to&&!L.mic))return;L.on=to;if(!to)L.latch=false;tell({t:'live',on:!!to,to:to&&to!=='all'?to:0});ring();tick()}
let down=0;const press=()=>{if(!L||!L.st||L.st.state!=='on')return;if(L.latch){speak('');down=0;return}down=Date.now();speak('all')};
const lift=()=>{if(!L||!down)return;const quick=Date.now()-down<TAP;down=0;if(L.on!=='all')return;if(quick){L.latch=true;tick()}else speak('')};

/* the circle: their dots, in the order they came in, from the top */
function ring(){const el=$('.ci');if(!el||!L)return;const p=L.li,n=p.length,small=innerWidth<=620;let h='';
  p.forEach((x,i)=>{const a=2*Math.PI*i/n-Math.PI/2,c=Math.cos(a),s=Math.sin(a),out=small?'115px':'calc(200*var(--s))',on=L.on===x.seat,far=L.on&&L.on!=='all'&&!on,side=Math.abs(c)<.3?`left:50%;top:${s<0?-12:112}%;transform:translate(-50%,-50%)`:c>0?'left:100%':'right:100%';
    h+=`<button class="pe${x.lit?' lit':''}${on?' on':''}${x.reply?' re':''}${far?' far':''}" data-p="${x.seat}" style="left:calc(${c.toFixed(4)}*${out.replace('calc','')});top:calc(${s.toFixed(4)}*${out.replace('calc','')})" aria-label="hold to speak only to ${esc(x.name||'this person')}"><i></i><span style="${side}">${esc(x.name)}</span></button>`});
  const m=el.querySelector('.mid'),box=el.querySelector('.all');if(box.h!==h){box.h=h;
    /* keep the pressed dot itself: replacing it would let go of it */
    const have=[...box.children];if(have.length===n&&have.every((b,i)=>+b.dataset.p===p[i].seat)){const t=document.createElement('div');t.innerHTML=h;have.forEach((b,i)=>{b.className=t.children[i].className})}else box.innerHTML=h}
  m.className='mid'+(L.on==='all'?' on':'')+(L.on&&L.on!=='all'?' far':'')}
function shell(){const el=document.querySelector('#live');el.innerHTML='<div class="now"></div><button class="nx"></button><div class="ci"><div class="all"></div><button class="mid" aria-label="hold to speak to everyone">you</button></div><p class="say" aria-live="polite"></p><p class="sub"></p><div class="asks"></div><p class="ret"></p><button class="br"></button><button class="bl">drop</button>';
  const m=$('.mid');m.addEventListener('pointerdown',e=>{e.preventDefault();m.setPointerCapture(e.pointerId);press()});['pointerup','pointercancel'].forEach(k=>m.addEventListener(k,lift));
  const all=$('.all');all.addEventListener('pointerdown',e=>{const b=e.target.closest('.pe');if(!b||!L.st||L.st.state!=='on')return;e.preventDefault();b.setPointerCapture(e.pointerId);L.latch=false;speak(+b.dataset.p)});['pointerup','pointercancel'].forEach(k=>all.addEventListener(k,()=>{if(L.on&&L.on!=='all')speak('')}));
  el.oncontextmenu=e=>e.preventDefault();$('.bl').onclick=back;$('.nx').onclick=on;$('.br').onclick=()=>{if(Date.now()-L.stop>3000){L.stop=Date.now();tick();return}tell({t:'end'})};
  $('.asks').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a){speak('');tell({t:'play',a:+b.dataset.a})}else if(b.classList.contains('more'))tell({t:'again'})};ring()}
/* going on. The end is asked for twice */
function on(){const s=L.st;if(!s||s.state!=='on')return;const last=s.step===s.steps.length-1;if(last&&Date.now()-L.sure>3000){L.sure=Date.now();tick();return}L.sure=0;speak('');tell({t:'go',step:s.step})}
const put=(q,h)=>{const e=$(q);if(e.h!==h){e.h=h;e.innerHTML=h;e.querySelectorAll('.sg svg').forEach(x=>referentSign.fit(x))}};
function tick(){if(!L||!document.querySelector('#live'))return;if(!$('.mid'))shell();const s=L.st,who=L.li.find(x=>x.seat===L.on),back_=L.li.find(x=>x.reply);let say='',sub='',asks='';
  if(!s){put('.say',L.lost?'finding the connection':'');return}
  if(s.state==='over'){put('.now','');put('.nx','');put('.asks','');put('.ret','');put('.br','');$('.ci').hidden=true;put('.say','it’s over.');put('.sub',s.short?'a short one isn’t kept.':'go back to choose what goes in the cup.');return}
  const t=now(),live=s.state==='on',st=live?s.steps[s.step]:null,nx=live?s.steps[s.step+1]:s.steps[0],mine=live&&(s.wait||s.short);
  const left=live?s.until-t:s.at-t;
  put('.now',`now<i class="sg">${live?sign(shown(st.k)):A().svg('droplet')}</i><b>${live&&s.short&&st.k==='enter'?'open':live?mins(left):left>36e5?'at '+hour(s.at):mins(left).replace(' left','')}</b>`);
  const next=nx?shown(nx.k):'ret';put('.nx',`next<i class="sg">${sign(next)}</i>${!live?'by itself':mine?Date.now()-L.sure<3000?'touch again to end it':nx?'touch to go on':'touch to end':'by itself'}`);$('.nx').disabled=!mine;$('.nx').classList.toggle('go',!!mine);
  const end=live?s.end+Math.max(0,t-Math.max(s.now,s.until)):s.planned,late=end-s.planned,rest=end-t;$('.ret').classList.toggle('late',late>=6e4);put('.ret',`return ${hour(end)}<small>${late>=6e4?plain(late)+' late':live&&rest<5*6e4?'in '+few(Math.max(1,Math.ceil(rest/6e4)),'minute'):'on time'}</small>`);
  put('.br',live&&s.short?Date.now()-L.stop<3000?'touch again to end it':'end it':'');
  if(L.lost)say='finding the connection again';
  else if(!live){say=few(s.coming,'person').replace('persons','people')+' said they’re coming';sub='it begins by itself.'}
  else if(L.touch){say='you’re back';sub='touch anywhere, so you can hear and be heard.'}
  else if(!L.mic)say='the microphone isn’t on yet';
  else if(back_&&!L.on){say=back_.name?back_.name+' is answering, only to you':'they’re answering, only to you'}
  else if(who){say=who.name?`only ${who.name} hears you`:'only they hear you';sub='let go, and it’s over. they can answer you.'}
  else if(s.playing){say='everyone is hearing this one';sub='then answer it.'}
  else if(L.on){say='everyone hears you';sub=L.latch?'touch the middle to stop.':'let go to stop, or a quick touch keeps it on.'}
  else{say=s.here?'':'no one is here yet';sub='hold the middle, or the space bar, to speak to everyone. hold a dot, to one person.'}
  if(live&&st.k==='ask'){const n=s.asks.filter(a=>a.round===s.round).length;if(!L.on&&!back_){say=s.speaking?few(s.speaking,'person').replace('persons','people')+(s.speaking===1?' is':' are')+' speaking':n?'':'they can ask now, or leave a note'}}
  if(live&&(st.k==='ask'||st.k==='answer'))asks=s.asks.map(a=>`<button data-a="${a.a}" class="${a.a===s.playing?'on':a.played?'old':''}" aria-label="${a.kind==='n'?'a note':'a question'}, ${Math.round(a.len/24000)} seconds${a.played?', heard':''}"${st.k==='ask'||s.playing?' disabled':''}>${referentSign.mark(a.kind==='n'?'note':'ask','var(--ink)')}</button>`).join('')+(st.k==='answer'&&!s.playing?'<button class="more">another round</button>':'');
  if(live&&st.k==='answer'&&!L.on&&!s.playing&&!back_){sub=s.asks.some(a=>!a.played)?'touch one, and everyone hears it.':s.asks.length?'':'no one has asked anything yet.'}
  $('.mid').classList.toggle('far',!!(s.playing||(L.on&&L.on!=='all')));put('.say',esc(say));put('.sub',sub);put('.asks',asks)}
function close(){const me=L;if(!me)return;L=null;keep(0);down=0;clearInterval(me.draw);clearInterval(me.ping);if(me.mic)me.mic.stop();try{me.ws.close()}catch(e){}setTimeout(()=>me.P.close(),me.st&&me.st.state==='over'?4500:0);wake(false);try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
/* back: to droplet's page. The droplet goes on without you for a few minutes, and this page can be opened again */
function back(){const me=L,over=me&&me.st&&me.st.state==='over',n=me&&me.n;close();A().go('droplet');if(over&&!me.st.short)guideDroplet.choose(n);else guideDroplet.load()}
let wl=null;async function wake(on){try{if(on&&navigator.wakeLock){if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}else if(!on&&wl){const w=wl;wl=null;await w.release()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(L&&!document.hidden)wake(true)});
const space=e=>e.code==='Space'&&L&&!document.querySelector('.micHelp');
addEventListener('keydown',e=>{if(!space(e))return;e.preventDefault();e.stopPropagation();if(!e.repeat)press()},true);addEventListener('keyup',e=>{if(!space(e))return;e.preventDefault();lift()},true);addEventListener('blur',()=>{if(L&&!L.latch){down=0;speak('')}});
addEventListener('beforeunload',e=>{if(L&&L.st&&L.st.state==='on')e.preventDefault()});
/* ends one that was left going, without opening its page */
const end=n=>new Promise(ok=>{const w=new WebSocket(A().server.replace(/^http/,'ws')+'/live/host?n='+n),t=setTimeout(()=>w.close(),6000);let done=false;w.onopen=()=>w.send(JSON.stringify({key:A().words()}));
  w.onmessage=e=>{if(typeof e.data!=='string')return;const m=JSON.parse(e.data);if(m.t!=='state')return;if(m.state==='over'){done=true;w.close()}else w.send(JSON.stringify({t:'end'}))};w.onclose=()=>{clearTimeout(t);ok(done)}});
window.guideLive={open,back,end,left(){try{return +sessionStorage.getItem(TAB)||0}catch(e){return 0}}};
}
