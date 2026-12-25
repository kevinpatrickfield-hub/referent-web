/* voice (Dec 22): one voice, live, for droplet. The microphone's sound as small pieces, and the same pieces played back in
   order: 24,000 samples a second, one byte each (mu-law), about 1.4 MB a minute. The teacher's page (speak.html), a spoken
   name, and the talk heard later all use it. No recording is made on the phone.
   referentVoice.capture(stream, onPiece): 100 ms at a time; returns {level, stop}.
   referentVoice.player(): push(bytes) plays them in order, a little behind, so small gaps in the network aren't heard. */
(function(){
const RATE=24000,PIECE=2400;
const enc=s=>{s=Math.max(-1,Math.min(1,s))*32635;const g=s<0?0x80:0;if(s<0)s=-s;s+=132;let e=7;for(let m=0x4000;e>0&&!(s&m);m>>=1)e--;return ~(g|(e<<4)|((s>>(e+3))&15))&255};
const DEC=new Float32Array(256);for(let i=0;i<256;i++){const u=~i&255,e=(u>>4)&7,v=((((u&15)<<3)+132)<<e)-132;DEC[i]=(u&128?-v:v)/32768}
const encode=f=>{const b=new Uint8Array(f.length);for(let i=0;i<f.length;i++)b[i]=enc(f[i]);return b};
const AC=()=>window.AudioContext||window.webkitAudioContext;

/* the microphone, brought down to 24,000 a second whatever the phone's own rate is */
const TAP=`registerProcessor('tap',class extends AudioWorkletProcessor{process(i){const c=i[0][0];if(c)this.port.postMessage(c.slice(0));return true}})`;
async function capture(stream,onPiece){
  const ctx=new (AC())();if(ctx.resume)await ctx.resume();
  const src=ctx.createMediaStreamSource(stream),lo=ctx.createBiquadFilter(),lo2=ctx.createBiquadFilter(),hi=ctx.createBiquadFilter(),mute=ctx.createGain();
  lo.type=lo2.type='lowpass';lo.frequency.value=lo2.frequency.value=10000;hi.type='highpass';hi.frequency.value=70;mute.gain.value=0;
  const step=ctx.sampleRate/RATE;let out=new Float32Array(PIECE),n=0,pos=0,last=0,level=0,on=true;
  const take=c=>{if(!on)return;let s=0;for(let i=0;i<c.length;i++)s+=c[i]*c[i];const r=Math.sqrt(s/c.length);level+=(r-level)*(r>level?.4:.08);
    while(pos<c.length){const i=Math.floor(pos),f=pos-i,a=i?c[i-1]:last;out[n++]=a+(c[i]-a)*f;pos+=step;if(n===PIECE){onPiece(encode(out));n=0}}
    pos-=c.length;last=c[c.length-1]};
  const url=URL.createObjectURL(new Blob([TAP],{type:'text/javascript'}));await ctx.audioWorklet.addModule(url);URL.revokeObjectURL(url);
  const tap=new AudioWorkletNode(ctx,'tap',{numberOfOutputs:1});tap.port.onmessage=e=>take(e.data);
  src.connect(hi).connect(lo).connect(lo2).connect(tap);tap.connect(mute).connect(ctx.destination);
  return {level:()=>level,stop(){on=false;try{stream.getTracks().forEach(t=>t.stop());ctx.close()}catch(e){}}}}

/* how loud a voice is now, 0 to about 1.2, against how loud it has lately been, so a quiet speaker moves the water too */
function loud(ctx,node){const a=ctx.createAnalyser(),d=new Float32Array(1024);a.fftSize=1024;node.connect(a);let ref=.07,t=0;
  return ()=>{a.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];const r=Math.sqrt(s/d.length),n=performance.now(),dt=Math.min(.1,(n-t)/1000);t=n;
    if(r>ref)ref+=(r-ref)*Math.min(1,dt*6);else if(r>.012)ref+=(Math.max(.03,r)-ref)*dt*.12;return Math.max(0,Math.min(1.2,(r-Math.max(.006,ref*.1))/ref))}}

/* made on a touch, as iPhone requires; it runs at the voice's own rate, so the pieces join without a seam */
function player(){
  let ctx;try{ctx=new (AC())({sampleRate:RATE})}catch(e){ctx=new (AC())()}if(ctx.resume)ctx.resume();
  const gain=ctx.createGain();gain.connect(ctx.destination);const heard=loud(ctx,gain);let next=0,set=new Set(),behind=false;
  return {ctx,
    /* lead: how far behind live to start, and to fall back to after a gap */
    push(bytes,lead){if(ctx.state!=='running'&&ctx.resume)ctx.resume();const b=ctx.createBuffer(1,bytes.length,RATE),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=DEC[bytes[i]];
      const now=ctx.currentTime;if(next<now+.02)next=now+(lead==null?.35:lead);
      if(lead==null){if(next>now+1.2)behind=true;if(behind&&next>now+.45)return;behind=false} /* behind (the phone was away, or something else was playing): let some go, and be near live again */
      const s=ctx.createBufferSource();s.buffer=b;s.connect(gain);s.start(next);next+=b.duration;set.add(s);s.onended=()=>set.delete(s)},
    ahead:()=>Math.max(0,next-ctx.currentTime),level:()=>set.size?heard():0, /* the voices only, not the bell */
    clear(){set.forEach(s=>{try{s.stop()}catch(e){}});set.clear();next=0},
    rings(k){for(let i=0;i<k;i++)this.bell(i*1.8)}, /* 2 begin and end a practice (Kevin, Dec 25) */
    bell(at){try{if(ctx.resume)ctx.resume();const n=ctx.currentTime+(at||0);[[392,.55,1.1],[784,.18,1.8],[1176,.08,2.6]].forEach(([f,a,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;
      g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(a*.5,n+.015);g.gain.exponentialRampToValueAtTime(.0001,n+4.5/d*1.2);o.connect(g).connect(ctx.destination);o.start(n);o.stop(n+4.6)})}catch(e){}}, /* the same bell as a sit's */
    close(){try{this.clear();ctx.close()}catch(e){}}}}
window.referentVoice={RATE,PIECE,encode,decode:b=>Float32Array.from(b,x=>DEC[x]),capture,player,loud};
})();
