// check-pour (Dec 28): pour's 3 minutes count only while there's a voice, a breath doesn't stop them, the round ends at 6 either way, nothing is
// recorded, and without the microphone it goes by the clock. The rounds are made short here (24 seconds of 48), and the voice is made up, so it can't say
// how a real phone hears one. With the site served on :8765:  node tools/check-pour.js [copy]
const {chromium,devices}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const COPY=process.argv[2]||'src',SR=16000;let bad=0;const ok=(n,y,v)=>{if(!y)bad++;console.log((y?'ok   ':'FAIL ')+n+(y?'':'  '+JSON.stringify(v)))};
/* parts: [seconds, is there a voice]. The voice: syllables, 4 a second, with a breath of most of a second every 5 */
function wav(name,parts,loud){const d=[];let t=0;for(const [s,v] of parts)for(let i=0;i<s*SR;i++,t++){const x=t/SR,on=v&&x%5<4.2?Math.pow(Math.max(0,Math.sin(Math.PI*4*x)),2):0;
    d.push((on*loud*(Math.sin(2*Math.PI*140*x)+.6*Math.sin(2*Math.PI*420*x)+.3*Math.sin(2*Math.PI*1300*x))+(Math.random()-.5)*.004))}
  const b=Buffer.alloc(44+d.length*2);b.write('RIFF');b.writeUInt32LE(36+d.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(d.length*2,40);
  d.forEach((v,i)=>b.writeInt16LE(Math.max(-1,Math.min(1,v))*32767|0,44+i*2));const f=path.join(os.tmpdir(),'pour-'+name+'.wav');fs.writeFileSync(f,b);return f}
const CASES={speaking:[[[70,1]],.12],quietly:[[[70,1]],.03],stopping:[[[12,1],[14,0],[44,1]],.12],silent:[[[70,0]],.12],refused:null};
async function one(k){const c=CASES[k],args=['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream'];if(c)args.push('--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+wav(k,...c));
  const b=await chromium.launch({args}),p=await(await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1})).newPage();p.on('pageerror',e=>ok(k+': no error on the page',false,e.message));
  await p.goto('http://localhost:8765/'+COPY+'/home/practice.html?p=wonder');await p.waitForTimeout(600);
  await p.evaluate(r=>{window.__rec=0;const s=MediaRecorder.prototype.start;MediaRecorder.prototype.start=function(...a){__rec++;return s.apply(this,a)};
    if(r)navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','NotAllowedError')};
    cur=clone(PRAC().find(x=>x.id==='stream'));cur.steps.forEach(s=>{s.min=.4});cur.rounds=2;unlock();begin()},!c);
  if(!c){await p.waitForTimeout(900);await p.getByText('go on without it').click()}
  const at=()=>p.evaluate(()=>({i:idx,said:spokenMs/1000,ring:turnLeft(),sub:$('sub').textContent,bar:goneIn(),mic:!!stream}));let first=null,t0=Date.now(),mid=null,still=null,quietMic=null;
  while(Date.now()-t0<56000){await p.waitForTimeout(400);const s=await at(),t=(Date.now()-t0)/1000;if(!mid&&t>19)mid=s;if(!still&&t>23)still=s;if(s.i===1&&!first){first=t;quietMic=s.mic}if(s.i>1){s.t=t;mid.next=s;break}}
  const n=mid.next;ok(k+': the round is over at its full length',n&&n.i===2&&Math.abs(n.t-48)<3,n);
  if(k==='silent')ok(k+': the ring waits, and it says keep going',mid.said===0&&mid.ring===1&&mid.sub==='keep going'&&first==null,mid);
  else if(k==='stopping'){ok(k+': the ring stands still, and it says keep going',Math.abs(still.said-mid.said)<.3&&mid.said>7&&still.sub==='keep going',[mid,still]);ok(k+': the silence comes later',first>34&&first<46,first)}
  else ok(k+': then the rest is silence, with the microphone closed',first>22&&first<31&&!quietMic,[first,quietMic]);
  ok(k+': nothing is recorded',await p.evaluate(()=>__rec===0));await b.close()}
(async()=>{await Promise.all(Object.keys(CASES).map(one));console.log(bad?bad+' failed':'all well');process.exit(bad?1:0)})();
