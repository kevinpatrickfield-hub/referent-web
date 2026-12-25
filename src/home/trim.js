/* a voice, ready to be heard (Dec 25): the quiet before the first word and after the last is skipped, and a long pause becomes a short
   one. Only what's played changes; the recording stays whole. The method and its settings are field notes' own (referent-light), so
   change them in both.
   Careful on purpose: what counts as quiet is measured in each recording, well below that person's voice and just above their room. If the
   two are too close to tell apart (a TV, a busy room), nothing is cut.
   referentTrim(blob) gives {url, ms}, or null when there's nothing to cut or the phone can't open the recording: then play it as it is. */
window.referentTrim=(()=>{
const RATE=48000,F=960, /* a frame: 20 ms */
  BEFORE=15,AFTER=25, /* kept round everything that was heard, so no soft first or last sound is lost: 0.3 s and 0.5 s */
  LONG=60,SHORT=20, /* a pause with more than 1.2 s left between those is cut to 0.4 s: so 2 s of quiet and more become 1.2 s */
  WAIT=3000; /* a phone that takes longer than this to open it plays it as it is */
/* the parts to keep, as pairs of frames; null for all of it */
function parts(f){
  const n=Math.floor(f.length/F);if(n<50)return null;const v=new Float32Array(n);
  for(let i=0;i<n;i++){let e=0,m=0;for(let j=i*F;j<i*F+F;j++)m+=f[j];m/=F;for(let j=i*F;j<i*F+F;j++)e+=(f[j]-m)**2;v[i]=Math.sqrt(e/F)}
  const s=[...v].sort((a,b)=>a-b),room=s[Math.floor(n*.1)],voice=s[n-Math.min(25,Math.ceil(n/4))],quiet=Math.max(room*2,voice*.015);
  if(voice<.004||quiet>voice*.1)return null;
  const keep=new Uint8Array(n);for(let i=0;i<n;i++)if(v[i]>quiet)keep.fill(1,Math.max(0,i-BEFORE),Math.min(n,i+AFTER+1));
  const out=[];let a=-1;for(let i=0;i<=n;i++){if(i<n&&keep[i]){if(a<0)a=i}else if(a>=0){out.push([a,i]);a=-1}}if(!out.length)return null;
  const all=[out[0]];for(const p of out.slice(1)){const l=all[all.length-1],gap=p[0]-l[1];if(gap<=LONG)l[1]=p[1];else{l[1]+=SHORT/2;p[0]-=SHORT/2;all.push(p)}}
  if(all[all.length-1][1]===n)all[all.length-1][1]=f.length/F;return all;
}
function cut(f){const p=parts(f);if(!p||p.length===1&&p[0][0]===0&&p[0][1]*F>=f.length)return null;
  /* where two parts meet, one fades into the other over 20 ms, so there's no click */
  const c=p.map(([a,b])=>f.slice(a*F,Math.round(b*F))),o=new Float32Array(c.reduce((s,x)=>s+x.length,0)-F*(c.length-1));let at=0;
  c.forEach((x,k)=>{const first=!k,last=k===c.length-1;for(let i=0;i<x.length;i++){const u=!first&&i<F?i/F:!last&&i>=x.length-F?(x.length-i)/F:1;o[at+i]+=x[i]*(first&&p[0][0]>0&&i<F?i/F:u)}at+=x.length-F});
  return o}
function wav(f){const b=new DataView(new ArrayBuffer(44+f.length*2)),t=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  t(0,'RIFF');b.setUint32(4,36+f.length*2,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,RATE,true);b.setUint32(28,RATE*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,f.length*2,true);
  for(let i=0;i<f.length;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,f[i]))*32767,true);return new Blob([b],{type:'audio/wav'})}
async function run(blob){const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext,buf=await blob.arrayBuffer(),c=new AC(1,1,RATE);
  const a=await new Promise((ok,no)=>{const r=c.decodeAudioData(buf,ok,no);r&&r.catch&&r.catch(no)}),f=a.getChannelData(0).slice(); /* opened at RATE, whatever it was recorded at */
  if(a.sampleRate!==RATE)return null;const o=cut(f);return o?{url:URL.createObjectURL(wav(o)),ms:Math.round(o.length/RATE*1000)}:null}
return blob=>Promise.race([run(blob),new Promise(ok=>setTimeout(()=>ok(null),WAIT))]).catch(()=>null);
})();
