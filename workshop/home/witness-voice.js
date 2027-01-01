/* witness by voice: two people, live, for a time they agreed on (Kevin, Dec 24; the times are in witness.js). Once both are in, each sees
   the other's first name. At the time a bell, and the practice goes by itself: nobody has to hold anything. When it's your turn you're heard,
   and the eye is white; when it's theirs it's grey, and your phone sends nothing; in the quiet it's nearly dark. It dims by itself as a turn
   runs out, then a soft chime. Nothing is recorded: a voice goes through the service (referent-light, droplet/src/pair.js) as it's
   spoken and is gone. The steps are here, so changing a practice changes only this file.
   With a Google Meet link (Kevin, Dec 26; times.js) they talk in Meet: the microphone stays off here and nothing is sent, and the rest is the same,
   on the same clock. Both names are shown, and the one whose turn it is is lit.
   Each step: [who, minutes, words]; who: 0 whoever came in first, 1 the other, null neither. Every practice is 30 minutes.
   Saved here: your first name (referent-home-pair, shared with pair.html) and an id for each time, so a dropped phone comes back as itself. */
(function(){
const SERVER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'http://localhost:8787':'https://referent-droplet.kevinpatrickfield.workers.dev';
const K='referent-workshop-pair';
const FEEL='how do you feel, having listened to yourself?',SAYS='what does that feeling have to say?',BACK='say back what you heard, plainly.';
const ASK=["what is something far away?","what are you doing right now?","what is something near?","what are you holding?","what do you hear?","who is on your mind?","what is moving?","what do you want right now?","what is still?","what are you carrying today?","what is touching you?","what do you feel in your body?","where is your breath?","what notices the thinking?","what is this?"]; /* practice.html's FT_Q15 */
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
const PRACTICE={
  name:times(5,()=>[[0,3,'name what is here, a word at a time.'],[1,3,'name what is here, a word at a time.']]),
  dwell:times(3,()=>[[0,5,'what is another?'],[1,5,'what is another?']]),
  drift:times(3,()=>[[0,4,'who is in control?'],[null,1,''],[1,4,'who is in control?'],[null,1,'']]),
  ask:times(15,i=>[[0,1,ASK[i]],[1,1,ASK[i]]]),
  echo:times(2,r=>[5,4,3,2,1].map((m,i)=>[(i+r)%2,m,i?BACK:'what do I desire?'])),
  follow:[[0,1,'what is alive for you?'],[1,1,'what is alive for you?'],...times(6,i=>[[i%2,2,FEEL],[i%2,2,SAYS]]),[0,1,'what is alive for you now?'],[1,1,'what is alive for you now?'],[null,2,'']]
};
const NAME={dwell:'receive'}; /* what a practice is called with someone; the others by their own names */
const LEVEL={you:1,other:.36,none:.16},FADE=8000;

const css=document.createElement('style');css.textContent=`
#wv{position:fixed;inset:0;z-index:60;background:#000;color:#f4dfba;opacity:0;transition:opacity .7s ease;text-align:center;touch-action:manipulation}#wv.on{opacity:1}
#wv .eye{position:absolute;left:50%;top:36%;width:150px;height:150px;margin:-75px 0 0 -75px;transition:opacity 1.6s ease}#wv .eye svg{width:100%;height:100%;overflow:visible}
#wv>p{position:absolute;left:34px;right:34px;margin:0;transition:opacity .8s ease,color .8s ease}#wv .q{top:calc(36% + 104px);font-size:21px;line-height:1.4;text-wrap:balance}#wv .n{top:calc(36% - 118px);font-size:15px;color:#8e7f69}
/* once it has begun it looks as every wonder does (runlook.js): the eye with the ring for this turn, the bar, and the door. rn, and --rw: where its words go */
#wv.rn>.eye,#wv.rn>.x{visibility:hidden}#wv.rn .n{top:calc(var(--rw) + 4px);font-size:19px}#wv.rn .q{top:calc(var(--rw) + 44px);font-size:17.5px;line-height:1.35;font-style:italic}
#wv .n span{margin:0 9px;transition:color .8s ease}#wv .n span.l{color:#f4dfba}#wv .m{position:absolute;left:34px;right:34px;top:calc(36% + 178px);display:none;font-size:14px;line-height:1.45;color:#8e7f69;text-wrap:balance}#wv .m.on{display:block}#wv .m a{display:inline-block;padding:10px 0 4px;font-size:16.5px;color:#f4dfba;text-decoration:none}
#wv input{position:absolute;left:50%;top:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 130px);width:240px;margin-left:-120px;font:inherit;font-size:19px;color:#f4dfba;text-align:center;background:none;border:0;border-bottom:1px solid #3c362b;border-radius:0;padding:8px 0;outline:0;-webkit-user-select:text;user-select:text}
#wv input::placeholder{color:#716654}#wv>button{position:absolute;background:none;border:0;font:inherit;color:#f4dfba;cursor:pointer;padding:14px 26px;left:50%;transform:translateX(-50%);white-space:nowrap}
#wv .go{top:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 200px);font-size:18px}#wv .go:disabled{color:#4c4437}#wv .x{bottom:calc(max(env(safe-area-inset-bottom,0px),var(--sb,0px)) + 26px);font-size:15px;color:#8e7f69}`;
document.head.appendChild(css);

let S={};const load=()=>{try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}};load();
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const rid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
let R=null; /* what's going on now: {t, steps, el, st, ws, mic, P, track, off, tries, rung, done, link, ask, went} */
const $=s=>R.el.querySelector(s);
const quick=()=>{try{return !!window.referentTester&&!!window.referentAllOn&&window.referentAllOn()}catch(e){return false}}; /* unlocked for testing: a minute becomes 2 seconds, as practices run quick */

/* o, from times.js: link() asks for the Meet link as it is now; went: Meet was opened on this phone */
function open(t,done,o){if(R||!PRACTICE[t.practice])return;load();o=o||{};const el=document.createElement('div');el.id='wv';el.setAttribute('role','dialog');el.setAttribute('aria-label','wonder, by voice');
  document.body.appendChild(el);R={t,done,el,steps:PRACTICE[t.practice],off:0,tries:0,rung:{},id:'',link:t.link||'',ask:o.link,went:!!o.went};
  void el.offsetWidth;el.classList.add('on');
  if(S.name)enter();else{
    el.innerHTML='<input maxlength="24" autocomplete="given-name" autocapitalize="none" spellcheck="false" enterkeyhint="done" placeholder="your first name" aria-label="your first name"><button class="go" disabled>come in</button><button class="x">back</button>';
    const i=$('input'),g=$('.go');i.oninput=()=>{g.disabled=!i.value.trim()};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(i.value.trim())g.click()}};
    g.onclick=()=>{S.name=i.value.trim().replace(/\s+/g,' ').slice(0,24);save();i.blur();enter()};$('.x').onclick=leave;referentQuietLook();i.focus()}}
/* on the touch, as iPhone requires for the bell and the microphone */
const audio=x=>{try{if(navigator.audioSession)navigator.audioSession.type=x}catch(e){}};
const meetAudio=me=>audio(me.went?'ambient':'playback'); /* Meet on this same phone: the bell plays along with it, and mustn't cut it off. Otherwise it rings with the silent switch on too */
async function enter(){const me=R;if(me.link)meetAudio(me);else audio('play-and-record');
  me.P=referentVoice.player();
  me.el.innerHTML=`<p class="n" aria-live="polite"></p><div class="eye" style="opacity:${LEVEL.none}"></div><p class="q" aria-live="polite"></p><div class="m"></div><button class="x">leave</button>`;$('.x').onclick=leave;look(false);
  if(me.ask){me.link=await me.ask();if(R!==me)return}
  let m=null;if(me.link){meetAudio(me);$('.m').innerHTML='<a target="_blank" rel="noopener"></a><br>open meet on a computer, and keep this phone beside it.';const a=$('.m a');a.href=me.link;a.textContent=me.link.replace('https://','');a.onclick=()=>{me.went=true;meetAudio(me)}}
  else{audio('play-and-record');m=await referentSign.micOr({back:'go back'});if(R!==me){if(m.st)m.st.getTracks().forEach(t=>t.stop());return}
    if(!m.st){leave();return}}
  const key='w'+me.t.word;if(S.wk!==key){S.wk=key;S.wid=rid();save()}me.id=S.wid;
  if(m){await listen(m.st,me);if(R!==me)return}
  wake(true);join();me.ping=setInterval(()=>tell({t:'ping',at:Date.now()}),3000);me.draw=setInterval(draw,200);
  me.el.addEventListener('pointerdown',micBack)}
/* the microphone stays open, and only what's said in your own turn leaves the phone */
async function listen(st,me){if(me.mic)me.mic.stop();me.track=st.getAudioTracks()[0];
  const mic=await referentVoice.capture(st,piece=>{const w=me.ws;if(R!==me||turn()!=='you'||!w||w.readyState!==1||w.bufferedAmount>96000)return;
    const d=new Uint8Array(piece.length+5);d[0]=1;new DataView(d.buffer).setUint32(1,(Date.now()+me.off)>>>0,true);d.set(piece,5);w.send(d.buffer)});
  if(R!==me){mic.stop();return}me.mic=mic}
async function micBack(){const me=R;if(!me||me.no||!me.track||me.reop||me.track.readyState==='live'&&!me.track.muted)return;me.reop=true;try{const st=await referentSign.mic();if(R===me)await listen(st,me);else st.getTracks().forEach(t=>t.stop())}catch(e){}me.reop=false} /* after a call or a locked screen: ended, or muted without a word */
const tell=o=>{const w=R&&R.ws;if(w&&w.readyState===1)w.send(JSON.stringify(o))};
function join(){const me=R;if(!me)return;const per=quick()?2:60,plan=me.steps.map(([w,m])=>(w==null?'-':w)+':'+m*per).join(',');
  const w=me.ws=new WebSocket(SERVER.replace(/^http/,'ws')+'/pair?word='+encodeURIComponent(me.t.word)+'&id='+me.id+'&name='+encodeURIComponent(S.name)+'&at='+me.t.at+'&steps='+encodeURIComponent(plan));w.binaryType='arraybuffer';
  w.onopen=()=>{me.tries=0;tell({t:'ping',at:Date.now()})};w.onmessage=e=>{if(R===me&&me.ws===w)hear(e.data)};
  w.onclose=()=>{if(R!==me||me.ws!==w||me.no)return;me.lost=true;me.tries++;setTimeout(()=>{if(R===me&&me.ws===w)join()},Math.min(6000,500*me.tries))}}
function hear(d){const me=R;
  if(d instanceof ArrayBuffer){if(d.byteLength>5&&new Uint8Array(d,0,1)[0]===1)me.P.push(new Uint8Array(d,5));return}
  let m;try{m=JSON.parse(d)}catch(e){return}
  if(m.t==='pong'){const n=Date.now();me.off=m.now-(m.at+n)/2}
  if(m.t==='state'){me.lost=false;if(!me.st)me.off=m.now-Date.now();me.st=m;draw()}
  if(m.t==='no'){me.no=me.full=true;draw()}}
/* whose turn it is by the service's word, and where in the steps we are by the shared clock */
const turn=()=>{const s=R&&R.st;return s&&s.phase==='turns'&&!R.lost?s.who:null};
function left(){const s=R.st;let t=Date.now()+R.off-s.sitAt;const all=R.steps.reduce((a,x)=>a+x[1],0),per=(s.endAt-s.sitAt)/all;for(const x of R.steps){t-=x[1]*per;if(t<0)return -t}return 0}
/* what's left of the turn the service says it is, 1 to 0: it moves to the next a moment after the clock does, and the ring stays empty until then */
const part=()=>{const s=R.st,per=(s.endAt-s.sitAt)/R.steps.reduce((a,x)=>a+x[1],0),k=Math.max(0,Math.min(R.steps.length-1,s.step)),end=s.sitAt+per*R.steps.slice(0,k+1).reduce((a,x)=>a+x[1],0);return Math.max(0,end-Date.now()-R.off)/(R.steps[k][1]*per)};
/* begun, until it ends or they leave; before and after, the page is its own */
function running(on){const me=R;if(on===!!me.U)return;me.el.classList.toggle('rn',on);if(!on){me.U.stop();me.U=null;return}
  const s=()=>me.st,now=()=>Date.now()+me.off;
  me.U=referentRun({sits:me.el,corner:'wonder',name:()=>NAME[me.t.practice]||me.t.practice,alone:()=>false,ring:()=>{if(R!==me||!turn()||turn()==='none')return null;return part()},
    bar:()=>(now()-s().sitAt)/(s().endAt-s().sitAt),light:()=>me.lv,end:()=>s().endAt-me.off,lose:'you can come back until it’s over.',leave,
    place:p=>me.el.style.setProperty('--rw',p.words+'px')})}
function look(done){const k=String(done);if(R.look===k)return;R.look=k;$('.eye').innerHTML=`<svg viewBox="-50 -50 100 100">${referentSign.day('witness','#f4dfba',done)}</svg>`}
/* the two names, in the order they came in; who: whose turn it is, lit */
function names(s,who){const e=$('.n'),A=[[S.name,'you'],[s.other?s.other.name:'','other']];if(!s.first)A.reverse();const k=JSON.stringify([A,who]);if(e.dataset.k===k)return;e.dataset.k=k;e.textContent='';A.forEach(([n,w])=>{const x=document.createElement('span');x.textContent=n;if(w===who)x.className='l';e.append(x)})}
const put=(q,x)=>{const e=$(q);if(e.textContent!==x)e.textContent=x};
function draw(){const me=R;if(!me||!$('.eye'))return;const s=me.st,o=s&&s.other,name=o?o.name:'';let lv=LEVEL.none,q='',n='',both=false;$('.m').classList.toggle('on',!!me.link&&!me.full&&(!s||s.phase==='wait'||s.phase==='turns'&&s.step<0));
  if(me.full)q='two people are already here.';
  else if(!s||me.lost)n=me.tries>1||me.lost?'connecting':'';
  else if(s.phase==='wait')q='waiting for the other.';
  else if(s.phase==='end'){lv=1;q='';n=name;if(!me.rung.end){me.rung.end=1;if(me.on0)try{window.referentTotal.add(NAME[me.t.practice]||me.t.practice,Math.min(me.steps.reduce((a,x)=>a+x[1],0),(Date.now()-me.on0)/60e3),me.on0)}catch(e){}me.P.rings(2);wake(false);if(me.mic){me.mic.stop();me.mic=null}clearInterval(me.ping);me.no=true;try{me.ws.close()}catch(e){}}look(true);put('.x','close')}
  else{const k=s.step;both=true;if(k>=0&&!me.on0)me.on0=Date.now();
    if(k<0){lv=LEVEL.other;q=Date.now()+me.off<s.sitAt-60e3?'':me.steps[0][2]}
    else if(k<me.steps.length){const st=me.steps[k],w=s.who||'none';q=st[2];lv=LEVEL[w];const l=left();if(w==='you'&&l<FADE&&!quick())lv=LEVEL.none+(1-LEVEL.none)*l/FADE; /* a turn runs out as the eye dims */
      if(me.rung.k!==k){if(k===0||me.rung.k==null)(k===0&&me.P.rings(2));else chime();me.rung.k=k}}
    if(o&&!o.here){both=false;n=name+' has dropped. waiting.'}}
  me.lv=me.lv==null?lv:me.lv+(lv-me.lv)*.3;$('.eye').style.opacity=lv;running(!!s&&!me.full&&s.phase==='turns'&&s.step>=0);put('.q',q);if(both)names(s,s.who);else{delete $('.n').dataset.k;put('.n',n)}$('.q').style.color=turn()==='you'||!s||s.phase!=='turns'?'#f4dfba':'#8e7f69'}
function chime(){try{const c=R.P.ctx,n=c.currentTime;[[1176,.16,1.6],[2352,.04,2.6]].forEach(([f,a,d])=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(a*.5,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+2.4/d);o.connect(g).connect(c.destination);o.start(n);o.stop(n+2.5)})}catch(e){}} /* the practices' chime */
function leave(){const me=R;if(!me)return;R=null;clearInterval(me.ping);clearInterval(me.draw);if(me.U)me.U.stop();try{me.ws&&me.ws.close()}catch(e){}if(me.mic)me.mic.stop();if(me.P){const P=me.P;setTimeout(()=>P.close(),me.rung.end?6000:0)}wake(false);
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  me.el.classList.remove('on');me.el.style.pointerEvents='none';setTimeout(()=>me.el.remove(),700);if(me.done)me.done(!!me.rung.end)}
let wl=null;async function wake(on){try{if(on&&navigator.wakeLock){if(!wl||wl.released)wl=await navigator.wakeLock.request('screen')}else if(!on&&wl){const w=wl;wl=null;await w.release()}}catch(e){}}
document.addEventListener('visibilitychange',()=>{const me=R;if(!me||!me.P||document.hidden||me.no)return;wake(true);if(me.P.ctx.resume)me.P.ctx.resume();setTimeout(micBack,1000);if(me.ws&&me.ws.readyState>1)join()});
window.referentWitnessVoice={open,PRACTICE};
})();
