/* the sit's track (Dec 22): one real audio file for the whole sit, silence and then the bell, played through an audio element.
   With the screen locked, iPhone stops a page's timers, so a bell made at the end by the page can't sound (Kevin: no bell with
   the screen off). A playing audio file keeps going, so the bell is already in it. Played as media ('playback'), it should
   sound with the silent switch on too. Made on the phone (no download): 8-bit, 11 kHz, so 3 minutes is about 2 MB.
   referentTrack.prepare(ms): make the file ahead of time, so nothing heavy happens as a finger goes down.
   referentTrack.prime(ms): on the touch, as iPhone requires: load it and play-pause it, so it may start later by itself.
   referentTrack.start(): from the beginning. stop(). playing(). */
(function(){
const RATE=11025;
/* when the bells ring, in seconds after the time is up, as the page does when awake: two (Kevin, Dec 25), then the two again every 10 seconds, for a minute.
   first: the first sit of all, one every 3 seconds, as the circle shrinks with each */
const AT=first=>first?Array.from({length:21},(_,i)=>i*3):Array.from({length:12},(_,i)=>(i>>1)*10+(i%2)*1.8);
const cache={};let el=null,cur=null,on=false;
let ONE=null;function bellInto(a,at){if(!ONE){ONE=new Float32Array(Math.round(4.6*RATE));bellMake(ONE)}const len=Math.min(a.length-at,ONE.length);for(let i=0;i<len;i++)a[at+i]+=ONE[i]}
function bellMake(a){const at=0; /* the same bell as the page's: three sine partials, a soft attack, a long fall */
  const P=[[392,.55,1.1],[784,.18,1.8],[1176,.08,2.6]],len=Math.min(a.length-at,Math.round(4.6*RATE));
  for(let i=0;i<len;i++){const t=i/RATE;let v=0;for(const [f,g,d] of P){const T=4.5/d*1.2,env=t<.015?t/.015:t>=T?0:Math.pow(.0001,(t-.015)/(T-.015));v+=g*.5*env*Math.sin(2*Math.PI*f*t)}
    a[at+i]+=v}}
function make(ms,first){const key=ms+(first?'f':''),at=AT(first);if(cache[key])return cache[key];
  const n0=Math.round(ms/1000*RATE),n=n0+Math.round((at[at.length-1]+4.8)*RATE),f=new Float32Array(n);
  for(const s of at)bellInto(f,n0+Math.round(s*RATE));
  const buf=new ArrayBuffer(44+n),v=new DataView(buf),s=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,RATE,true);v.setUint32(28,RATE,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);
  const b=new Uint8Array(buf,44);for(let i=0;i<n;i++)b[i]=Math.max(0,Math.min(255,Math.round(128+f[i]*127)));
  return cache[key]=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))}
function media(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:'referent',artist:'a sit'})}catch(e){}}
window.referentTrack={
  prepare(ms,first){const go=()=>{try{make(ms,first)}catch(e){}};setTimeout(go,2500)}, /* after the page has come in, so it never catches a fade */
  prime(ms,first){try{media();if(!el){el=document.createElement('audio');el.setAttribute('playsinline','');el.preload='auto';el.addEventListener('ended',()=>{on=false});document.body.appendChild(el)}
    const u=make(ms,first);if(cur!==u){el.src=u;cur=u}if(!on){const q=el.play();if(q&&q.then)q.then(()=>{if(!on)el.pause()}).catch(()=>{});else el.pause()}}catch(e){}},
  start(){if(!el)return false;try{media();el.currentTime=0;on=true;const q=el.play();if(q&&q.catch)q.catch(()=>{on=false})}catch(e){on=false}return on},
  stop(){on=false;try{if(el){el.pause();el.currentTime=0}}catch(e){}},
  playing(){return on&&!!el&&!el.paused},
  /* where the track is, so a sit picked up after a reload can line up with it */
  at(){return el?el.currentTime:0}
};
})();
