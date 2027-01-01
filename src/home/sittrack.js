/* the sit's track (Dec 22): one real audio file for the whole sit, silence and then the bell, played through an audio element.
   With the screen locked, iPhone stops a page's timers, so a bell made at the end by the page can't sound (Kevin: no bell with
   the screen off). A playing audio file keeps going, so the bell is already in it. Played as media ('playback'), it should
   sound with the silent switch on too. Made on the phone (no download): 16-bit, 11 kHz, so 3 minutes is about 4 MB.
   referentTrack.prepare(ms): make the file ahead of time, so nothing heavy happens as a finger goes down.
   referentTrack.prime(ms): on the touch, as iPhone requires: load it and play-pause it, so it may start later by itself.
   referentTrack.start(at,fail): from the beginning, or from at seconds; fail is called if the phone refuses. stop(). playing().
   In a flow (Dec 26) first can say more: {at:[seconds after the end, a bell each], soft:[seconds from the start, a soft chime each], pad:silence after}.
   load(ms,first): set it without playing, when start follows in the same tap.
   A flow's practices each have a sound of their own (Kevin, Jan 1): {ev:[[seconds from the start, its name in SOUND],...], pad}. sound(name): the same one,
   for the page to play. add(name,what): another one, a recording's address or a function that makes it; has(name): it's here. */
(function(){
const LOW=11025,HI=16000,QUIET=new Int16Array(LOW*30); /* a track with a voice in it is made finer, as the voice needs it, unless it's longer than 35 minutes: then it would be too big a file */
/* when the bells ring, in seconds after the time is up, as the page does when awake: two (Kevin, Dec 25), then the two again every 10 seconds, for a minute.
   first: the first sit of all, one every 3 seconds, as the circle shrinks with each */
const AT=first=>first?Array.from({length:21},(_,i)=>i*3):Array.from({length:12},(_,i)=>(i>>1)*10+(i%2)*1.8);
const keep=[];let el=null,cur=null,on=false,no=null; /* the last few files, newest last */
const BELL=[[392,.55,1.1],[784,.18,1.8],[1176,.08,2.6]],SOFT=[[1176,.16,1.6],[2352,.04,2.6]],made=new Map();
const SOUND={bell:BELL,soft:SOFT}; /* a flow's own are added by flow/sounds.js */
/* the same bell and chime as the page's: sine partials, a soft attack, a long fall */
function strike(P,RATE=LOW){const M=made.get(P)||{};if(M[RATE])return M[RATE];made.set(P,M);
  if(P.pcm){if(RATE===HI)return M[RATE]=P.pcm;const q=HI/RATE,a=new Float32Array(Math.floor(P.pcm.length/q));for(let i=0;i<a.length;i++){const t=i*q,k=t|0;a[i]=P.pcm[k]+((P.pcm[k+1]||0)-P.pcm[k])*(t-k)}return M[RATE]=a}
  if(P.make)return M[RATE]=P.make(RATE);
  const soft=P===SOFT,len=Math.round((soft?2.5:4.6)*RATE),up=soft?.01:.015,a=new Float32Array(len);
  for(let i=0;i<len;i++){const t=i/RATE;let v=0;for(const [f,g,d] of P){const T=soft?2.4/d:4.5/d*1.2,env=t<up?t/up:t>=T?0:Math.pow(.0001,(t-up)/(T-up));v+=g*.5*env*Math.sin(2*Math.PI*f*t)}a[i]=v}
  return M[RATE]=a}
/* only where something sounds is worked out; the rest is silence, so an hour is as quick to make as a minute, and as light until it's a file */
function make(ms,first){const o=first&&(first.at||first.ev)?first:{at:AT(first)},key=ms+JSON.stringify(o),had=keep.find(k=>k[0]===key);if(had)return had[1];
  const RATE=o.ev&&ms<35*6e4?HI:LOW,n0=Math.round(ms/1000*RATE),at0=o.at||[],ev=(o.ev||[]).map(([t,k])=>[Math.round(t*RATE),SOUND[k]]),
    n=Math.max(at0.length?n0+Math.round((at0[at0.length-1]+4.8)*RATE):n0,...ev.map(([t,P])=>t+strike(P,RATE).length))+Math.round((o.pad||0)*RATE),
    all=[...ev,...(o.soft||[]).map(t=>[Math.round(t*RATE),SOFT]),...at0.map(t=>[n0+Math.round(t*RATE),BELL])].sort((a,b)=>a[0]-b[0]);
  const buf=new ArrayBuffer(44),v=new DataView(buf),s=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  s(0,'RIFF');v.setUint32(4,36+2*n,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,RATE,true);v.setUint32(28,2*RATE,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,2*n,true);
  /* 16-bit (Dec 26). In 8-bit a bell's quiet tail was only a few steps high, and rasped between one bell and the next (Kevin). The silence is one short
     piece, used over and over, so a long practice takes little memory */
  const parts=[buf];let at=0;const hush=to=>{while(at<to){const k=Math.min(QUIET.length,to-at);parts.push(k===QUIET.length?QUIET:QUIET.subarray(0,k));at+=k}};
  for(let i=0;i<all.length;){let e=i,end=all[i][0]+strike(all[i][1],RATE).length;while(e+1<all.length&&all[e+1][0]<end){e++;end=Math.max(end,all[e][0]+strike(all[e][1],RATE).length)} /* those that overlap are mixed together */
    const a=all[i][0],f=new Float32Array(end-a);for(;i<=e;i++){const x=strike(all[i][1],RATE),o=all[i][0]-a;for(let k=0;k<x.length;k++)f[o+k]+=x[k]}
    const b=new Int16Array(Math.min(f.length,n-a));for(let k=0;k<b.length;k++)b[k]=Math.round(Math.max(-1,Math.min(1,f[k]))*32767);
    hush(a);parts.push(b);at=a+b.length}
  hush(n);
  const u=URL.createObjectURL(new Blob(parts,{type:'audio/wav'}));keep.push([key,u]);while(keep.length>3){const k=keep.findIndex(x=>x[1]!==cur);URL.revokeObjectURL(keep.splice(k,1)[0][1])}
  return u}
function media(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:'referent',artist:'a sit'})}catch(e){}}
window.referentTrack={RATE:HI,sound:k=>strike(SOUND[k],HI),has:k=>!!SOUND[k],
  async add(k,url){if(typeof url==='function'){SOUND[k]={make:url};return}try{const b=await(await fetch(url)).arrayBuffer(),C=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new C(1,1,HI),d=await new Promise((y,n)=>{const q=c.decodeAudioData(b,y,n);if(q&&q.catch)q.catch(n)});
    SOUND[k]={pcm:new Float32Array(d.getChannelData(0))}}catch(e){}}, /* without it, nothing is said */
  prepare(ms,first){const go=()=>{try{make(ms,first)}catch(e){}};setTimeout(go,2500)}, /* after the page has come in, so it never catches a fade */
  load(ms,first){media();if(!el){el=document.createElement('audio');el.setAttribute('playsinline','');el.preload='auto';el.addEventListener('ended',()=>{on=false});document.body.appendChild(el)}
    const u=make(ms,first);if(cur!==u){el.src=u;cur=u}},
  prime(ms,first){try{this.load(ms,first);if(!on){const q=el.play();if(q&&q.then)q.then(()=>{if(!on)el.pause()}).catch(()=>{});else el.pause()}}catch(e){}},
  start(at,fail){if(!el)return false;const me=no={};try{media();el.currentTime=at||0;on=true;const q=el.play();if(q&&q.catch)q.catch(()=>{if(no!==me)return;on=false;if(fail)fail()})}catch(e){on=false}return on},
  ready(){return !!el},
  stop(){on=false;no=null;try{if(el){el.pause();el.currentTime=0}}catch(e){}},
  playing(){return on&&!!el&&!el.paused},
  /* where the track is, so a sit picked up after a reload can line up with it */
  at(){return el?el.currentTime:0}
};
})();
