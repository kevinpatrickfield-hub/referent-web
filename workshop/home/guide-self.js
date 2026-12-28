/* field guide · with yourself (Kevin, Dec 28): a dyad with both seats filled by you, on the laptop's camera. From the timer's "dwell, with video" (Dec 20): "looking at
   yourself in the mirror, but the mirror is shifted".
   gaze: the camera is a mirror, and it's recorded. speak: that gaze plays back without its sound, so the you who was silent listens, while you're recorded speaking.
   receive: the camera is off, and you sit where the listener sat, and see and hear the one who spoke, for exactly as long as they spoke.
   All three are the same length, so the gaze always lasts as long as the speaking.
   Nothing is sent and nothing is saved: both recordings are only in this page's memory (never in the talks' store), and they go when they're let go of, or when the page is left or closed.
   guide.js opens this from field and calls draw(); back() is Escape. */
{
const A=()=>window.guideAPI,$=q=>document.querySelector('#self '+q),LEN='referent-workshop-self-len',LONG=20;
const STEPS=[['gaze','look into your own eyes.'],['speak','the one who gazed listens.'],['receive','trade places, and hear the one who spoke.']];
let mins=5;try{mins=Math.max(1,Math.min(LONG,+localStorage.getItem(LEN)||5))}catch(e){}
let at='rest',st=null,rec=null,gaze=null,said=null,t0=0,long=0,tick=0,bells=null,wl=null,note='',run=0; /* at: rest, opening, 0 1 2 (the steps), after. run: which sitting this is, so nothing late from an earlier one can act on this one */
const css=document.createElement('style');css.textContent=`
#self .hd{margin-bottom:calc(40*var(--s))}#self .st{display:flex;align-items:baseline;max-width:var(--col);margin:0 auto;padding:calc(17*var(--s)) 0;font-size:calc(34*var(--s))}#self .st b{font-weight:400;width:calc(220*var(--s));flex:none}#self .st span{font-size:calc(24*var(--s));color:var(--grey)}
#self .ad{display:flex;justify-content:center;align-items:center;margin-top:calc(44*var(--s));font-size:calc(28*var(--s));font-variant-numeric:tabular-nums}#self .ad b{font-weight:400;min-width:calc(260*var(--s));text-align:center}#self .ad button{width:calc(64*var(--s));height:calc(60*var(--s));font-size:calc(38*var(--s));line-height:1}#self .ad button:disabled{opacity:.25;cursor:default}
#self .go{display:block;margin:calc(14*var(--s)) auto 0;padding:14px 30px;font-size:calc(32*var(--s))}#self .say{text-align:center;color:var(--grey);font-size:calc(21*var(--s));margin-top:calc(16*var(--s))}
#self .room{position:fixed;inset:0;background:var(--paper);display:flex;flex-direction:column;align-items:center;--d:min(80vh,80dvh,88vw);padding-top:max(3vh,var(--safe-t,env(safe-area-inset-top,0px)))}
#self .face{position:relative;width:var(--d);height:var(--d);flex:none}#self .face svg{position:absolute;inset:0;width:100%;height:100%}#self video{position:absolute;inset:3%;width:94%;height:94%;border-radius:50%;object-fit:cover;opacity:0;transition:opacity 1.2s ease}#self video.on{opacity:1}#self video.mir{transform:scaleX(-1)}
#self .word{margin-top:calc(22*var(--s));font-size:calc(30*var(--s));color:var(--soft);min-height:1.5em}#self .acts{position:absolute;left:0;right:0;top:calc(var(--d)/2);display:flex;flex-direction:column;align-items:center;font-size:calc(30*var(--s))}#self .acts button{padding:14px 28px}
@media(max-width:620px){#self .st{display:block;font-size:22px;padding:9px 0}#self .st b{display:block;width:auto}#self .st span{font-size:16px}#self .ad{font-size:19px;margin-top:18px}#self .ad b{min-width:170px}#self .ad button{width:48px;height:44px;font-size:26px}#self .go{font-size:21px;margin-top:6px}#self .say{font-size:15px;margin-top:8px}#self .word{font-size:20px;margin-top:18px}#self .acts{font-size:20px}#self .room{padding-top:14dvh}}`;
document.head.appendChild(css);

/* ---- the page ---- */
function draw(){const el=document.querySelector('#self');if(!el||at!=='rest')return;
  el.innerHTML=A().head('witness','with yourself')+STEPS.map(([n,w])=>`<div class="st"><b>${n}</b><span>${w}</span></div>`).join('')
    +`<div class="ad"><button class="less" aria-label="shorter"${mins<=1?' disabled':''}>−</button><b>${mins===1?'1 minute':mins+' minutes'} each</b><button class="more" aria-label="longer"${mins>=LONG?' disabled':''}>+</button></div>
    <button class="go w">begin</button><p class="say" role="status">${note||'sit where your face is well lit. nothing is saved or sent.'}</p><button class="bl">field</button>`;
  A().fit(el);const by=d=>{mins=Math.max(1,Math.min(LONG,mins+d));try{localStorage.setItem(LEN,mins)}catch(e){}note='';draw()};
  $('.less').onclick=()=>by(-1);$('.more').onclick=()=>by(1);$('.go').onclick=begin;$('.bl').onclick=()=>A().go('field')}

/* ---- the sitting ---- */
const RING='<circle cx="50" cy="50" r="49" fill="none" stroke="var(--line)" stroke-width=".5"/><circle class="arc" cx="50" cy="50" r="49" fill="none" stroke="var(--ink)" stroke-width=".9" stroke-linecap="round" pathLength="100" stroke-dasharray="0 200" transform="rotate(-90 50 50)"/>';
/* two players: the mirror, always without sound, and the voice. A page may only start sound in a touch, so the voice's plays a moment of silence in the touch that begins */
const HUSH=()=>{const b=new Uint8Array(844).fill(128),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,836,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,800,true);return new Blob([b],{type:'audio/wav'})};
const load=(v,b)=>{if(v.url)URL.revokeObjectURL(v.url);v.srcObject=null;v.src=v.url=URL.createObjectURL(b)};
const empty=v=>{if(!v)return;try{v.pause()}catch(e){}v.onended=null;v.srcObject=null;v.removeAttribute('src');try{v.load()}catch(e){}if(v.url)URL.revokeObjectURL(v.url);v.url=''};
const off=()=>{if(st)st.getTracks().forEach(t=>t.stop());st=null};
async function begin(){if(at!=='rest')return;at='opening';note='';const me=++run;bells=referentVoice.player();
  document.querySelector('#self').innerHTML=`<div class="room"><div class="face"><video class="mir" playsinline muted></video><video class="voi" playsinline></video><svg viewBox="0 0 100 100" aria-hidden="true">${RING}</svg></div><p class="word" aria-live="polite"></p><div class="acts"></div><button class="bl">end</button><button class="br" hidden>next</button></div>`;
  $('.mir').muted=true;$('.bl').onclick=back;$('.br').onclick=()=>{if(at===2)finish();else if(at===0||at===1)next()};load($('.voi'),HUSH());$('.voi').play().catch(()=>{});
  let s;try{if(!window.MediaRecorder)throw 0;s=await referentSign.mic({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}})}catch(e){s=null}
  if(me!==run){if(s)s.getTracks().forEach(t=>t.stop());return}
  if(!s)return close('the camera or the microphone didn’t open. allow both for this page, then begin again.');
  st=s;s.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(me===run&&(at===0||at===1))close('the camera stopped, so this one is gone. begin again when you’re ready.')}));
  try{wl=await navigator.wakeLock.request('screen')}catch(e){}if(me!==run){if(wl){wl.release().catch(()=>{});wl=null}return}
  const m=$('.mir');m.srcObject=st;m.play().catch(()=>{});m.classList.add('on');$('.br').hidden=false;clearInterval(tick);tick=setInterval(time,200);bells.rings(2);step(0)}
function step(n){at=n;t0=Date.now();if(n<2){long=mins*6e4;record()}$('.word').textContent=STEPS[n][0];arc(0)}
const arc=f=>{const a=$('.arc');if(a)a.setAttribute('stroke-dasharray',Math.max(0,Math.min(1,f))*100+' 200')};
function time(){if(typeof at!=='number')return;const v=$('.voi'),p=at===2?v.currentTime*1000:Date.now()-t0;arc(p/long);if(at<2&&p>=long)next()}
function record(){const type=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),o={videoBitsPerSecond:25e5};if(type)o.mimeType=type;const got=[],r=rec=new MediaRecorder(st,o);
  r.ondataavailable=e=>{if(e.data&&e.data.size)got.push(e.data)};r.whole=new Promise(ok=>r.onstop=()=>ok(new Blob(got,{type:r.mimeType||type})));r.start(1000)}
const stopped=()=>{const r=rec;rec=null;if(!r)return Promise.resolve(null);if(r.state!=='inactive')r.stop();return r.whole};
async function next(){const me=run,was=at,took=Date.now()-t0;at='between';const b=await stopped();if(me!==run)return;
  if(!b||!b.size)return close('nothing was recorded. begin again when you’re ready.');
  const m=$('.mir');m.classList.remove('on');$('.word').textContent='';
  if(was===0){gaze=b;await wait(1200);if(me!==run)return;load(m,gaze);m.loop=true;m.play().catch(()=>{});m.classList.add('on');bells.rings(1);step(1)}
  else{said=b;off();long=took;await wait(1200);if(me!==run)return;empty(m);bells.rings(1);receive()}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* the one who spoke, the way others see you: not mirrored */
function receive(){const me=run,v=$('.voi');$('.acts').innerHTML='';$('.br').hidden=false;$('.bl').textContent='end';try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  load(v,said);v.onended=()=>{if(me===run&&at===2)finish()};v.classList.add('on');step(2);
  v.play().catch(()=>{if(me!==run)return;$('.acts').innerHTML='<button class="w">press to listen</button>';$('.acts button').onclick=()=>{$('.acts').innerHTML='';v.play().catch(()=>{})}})}
function finish(){at='after';const v=$('.voi');v.onended=null;v.pause();v.classList.remove('on');arc(1);bells.rings(2);$('.word').textContent='';$('.br').hidden=true;$('.bl').textContent='let it go';
  $('.acts').innerHTML='<button class="see">receive it again</button><button class="let w">let it go</button>';$('.bl').hidden=true;
  $('.see').onclick=()=>{$('.bl').hidden=false;receive()};$('.let').onclick=()=>close('it’s gone.')}
/* everything goes: the camera, both recordings, and the page they were on */
function close(why){run++;clearInterval(tick);const r=rec;rec=null;if(r&&r.state!=='inactive')try{r.stop()}catch(e){}off();gaze=said=null;document.querySelectorAll('#self video').forEach(empty);
  if(wl){wl.release().catch(()=>{});wl=null}if(bells){const b=bells;bells=null;setTimeout(()=>b.close(),5000)}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}at='rest';note=why||'';draw();note=''}
function back(){if(at==='rest')A().go('field');else close('it’s gone.')}
addEventListener('pagehide',()=>{if(at!=='rest')close()});
addEventListener('beforeunload',e=>{if(at===1||at===2||at==='after')e.preventDefault()});
window.guideSelf={draw,back};
}
