/* Dissolve's speaking practices at their real length, inside the flow, begun with its start button: what each turn records, how long that is,
   and whether all of it plays back before the next turn. Nothing is sped up, so it takes about 37 minutes; they run side by side.
   A generated sound stands in for a voice: bursts with pauses between. It can't show what only a real iPhone can: its microphone, its
   permission question, the silent switch, or the screen going off. Run from the repo root, with Playwright installed:
     python3 -m http.server 8765 &   then   node tools/check-real.js [copy, workshop unless you name another] [only, such as echo] */
const {chromium,devices}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const COPY=process.argv[2]||'workshop',ONLY=process.argv[3]||'',FAST=process.argv[4]==='fast'; /* fast: only to try this check out */
/* 0.9 s of voice, then a pause; every fourth pause is 3 s, so drift has some to cut */
const wav=path.join(os.tmpdir(),'voice-'+process.pid+'.wav');{const R=16000,out=[];for(let k=0;k<4;k++){const f=180+k*40;for(let i=0;i<R*.9;i++)out.push(.45*Math.sin(2*Math.PI*f*i/R)*Math.min(1,i/800,(R*.9-i)/800));for(let i=0;i<R*(k===3?3:.5);i++)out.push(0)}
  const b=Buffer.alloc(44+out.length*2);b.write('RIFF',0);b.writeUInt32LE(36+out.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(out.length*2,40);out.forEach((v,i)=>b.writeInt16LE(Math.round(v*32767),44+i*2));fs.writeFileSync(wav,b)}
/* name: its place in dissolve; the minutes of each turn that's recorded (name records only what's tapped) */
const P={name:[2,null],drift:[6,[3,3,3]],speak:[10,[5,5,5]],echo:[12,[3,2,1,3,2,1,3,2,1]]};
let bad=0;const T0=Date.now(),say=(ok,n,t)=>{if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+n+': '+t+'  ['+Math.round((Date.now()-T0)/6e4)+'m]')};
const spy=()=>{const L=top.__l=top.__l||[],s=MediaRecorder.prototype.start;MediaRecorder.prototype.start=function(...a){const r={k:'rec',a:Date.now(),z:0};L.push(r);this.addEventListener('dataavailable',e=>r.z+=e.data.size);this.addEventListener('stop',()=>r.b=Date.now());return s.apply(this,a)};
  const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.id==='player'&&String(this.src).startsWith('blob:')&&this.dataset.s!==this.src){const r={k:'play',a:Date.now(),t:0};this.dataset.s=this.src;L.push(r);const u=this.src;
    this.addEventListener('timeupdate',()=>{if(this.src===u)r.t=Math.max(r.t,this.currentTime)});this.addEventListener('ended',()=>{if(this.src===u)r.end=Date.now()})}return p.call(this)}};
async function one(b,n){const [j,turns]=P[n],c=await b.newContext({...devices['iPhone 13'],permissions:['microphone']}),p=await c.newPage();p.on('pageerror',e=>say(false,n,'an error on the page: '+e.message));await p.addInitScript(spy);
  await p.goto(`http://localhost:8765/${COPY}/flow/index.html`);await p.waitForTimeout(600);
  if(FAST)await p.evaluate(()=>{window.referentFastFlows=true});await p.evaluate(j=>{audio();cur=st.cur=FLOWS.findIndex(x=>x.n==='dissolve');const N=Date.now();R={ord:14,f:cur,size:0,tog:0,t0:N-9e5,ends:Array.from({length:j},(_,k)=>N-8e5+k*1000)};st.run=R;startRun(false)},j);
  await p.waitForSelector('#rnext');await p.waitForTimeout(1500);await p.tap('#rnext');const s0=Date.now(),f=()=>p.frames().find(x=>/practice\.html/.test(x.url()));let ring=0,rings=[],taps=0;
  const m=await p.evaluate(()=>plan()[R.ends.length].m);
  while(Date.now()-s0<(m+3)*6e4){await p.waitForTimeout(FAST?150:1000);const g=f();if(!g)break;const s=await g.evaluate(()=>({k:running&&seq[idx]?seq[idx].kind:'',i:idx,t:referentTurn(),rec:!!mr,left:tEnd-Date.now()})).catch(()=>null);if(!s)break;
    if(s.t!=null){if(ring!==s.i+1){ring=s.i+1;rings.push([s.t,s.t])}rings[rings.length-1][1]=s.t}
    if(n==='name'&&s.k==='note'){if(!s.rec&&taps*60e3<Date.now()-s0-5e3&&s.left>15e3){taps++;await p.touchscreen.tap(195,200);await p.waitForTimeout(400)}}}
  const took=(Date.now()-s0)/6e4,L=await p.evaluate(()=>top.__l),rec=L.filter(x=>x.k==='rec'),pl=L.filter(x=>x.k==='play').slice(1); /* the first is the silence that lets iPhone play the rest */
  say(FAST||Math.abs(took-m)<.6,n,`took ${took.toFixed(1)} of ${m} minutes, and the flow went on by itself`);
  if(n==='name'){say(rec.length===taps,n,`${taps} taps, ${rec.length} recordings: only after a tap`);say(rec.every(r=>r.b-r.a<11e3),n,'each stopped by itself');say(pl.length===rec.length&&pl.every(x=>x.end||x.t>.3),n,`${pl.length} of ${rec.length} played back`)}
  else if(n==='drift'){const heard=pl.reduce((a,x)=>a+x.t,0);say(rec.length>3&&pl.length>=rec.length*.6,n,`${rec.length} pieces recorded, with the pauses cut, ${pl.length} played back, ${(heard/60).toFixed(1)} minutes heard`);
    say(rec.at(-1).a-s0>1e3*60*15,n,'the last turn was recorded too')}
  else{say(rec.length===turns.length,n,`${rec.length} of ${turns.length} turns recorded`);rec.forEach((r,i)=>{const L_=(r.b-r.a)/6e4,q=pl[i];say((FAST||turns[i]-L_<.15)&&q&&(q.end||q.t/60>L_-.15),n,`turn ${i+1}: recorded ${L_.toFixed(2)} of ${turns[i]} minutes, played back ${q?(q.t/60).toFixed(2):'nothing'}${q&&q.end?', to the end':''}`)})}
  if(turns)say(rings.length===turns.length&&rings.every(([a,z])=>a>.9&&z<(FAST?.4:.05)),n,`the ring ran from full to empty in ${rings.length} turns`);
  await c.close()}
(async()=>{const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+wav,'--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  await Promise.all(Object.keys(P).filter(n=>n.includes(ONLY)).map(n=>one(b,n)));await b.close();fs.unlinkSync(wav);console.log(bad?bad+' failed':'all well');process.exit(bad?1:0)})();
