/* leaving, and coming back (Kevin, Dec 26: "if it just paused the timer when they left the screen, that'd be good, and then when it comes
   back, maybe it just has a little note that they have to tap one button"). iPhone doesn't let a page keep someone here, and doesn't say
   why the page went out of sight: another app, a call and a locked phone all look the same. So whatever it was, the time waits.
   const AW=referentPause({running,shift,hold,go}):
     running()   is something being timed that should wait?
     shift(ms)   it goes on: move every kept time later by this much
     hold()      optional, on leaving: quiet what's playing or recording
     go()        optional, on going on: start those again (inside the tap, as iPhone asks for sound)
   AW.say(...)   the same waiting, for another reason, with its own words
   AW.on is true while it waits: the page's own clocks do nothing until it's false.
   Away for less than 3 seconds, it goes on by itself, with nothing said.
   Only the ones that need the microphone wait: speak, echo, drift, name, ask and pour, alone (practice.html). Everything else is meant to go on
   with the screen off, and its bells ring from a sound track (sittrack.js).

   referentAgree(): before anything done with someone else, one promise, made together. Resolves true once it's tapped, false for not now */
(function(){
const SLIP=3000;
const css=document.createElement('style');css.textContent=`
.aw{position:fixed;inset:0;z-index:70;background:#000;color:#f4dfba;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 28px;opacity:0;transition:opacity .6s ease;font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.aw.on{opacity:1}.aw p{margin:0;font-size:23px;line-height:1.35}.aw p+p{margin-top:12px;font-size:17px;color:#847866}
.aw button{appearance:none;background:none;border:0;margin:34px 0 0;padding:12px 22px;font:inherit;font-size:19px;color:#f4dfba;cursor:pointer}.aw button+button{margin-top:2px;font-size:16px;color:#847866}`;
document.head.appendChild(css);
function page(a,b,bs){const d=document.createElement('div');d.className='aw';d.setAttribute('role','dialog');
  d.innerHTML='<p></p><p></p>';d.children[0].textContent=a;d.children[1].textContent=b;
  ['pointerdown','pointerup','touchstart','click'].forEach(k=>d.addEventListener(k,e=>e.stopPropagation())); /* a touch here is never a touch on the practice */
  const off=()=>{d.classList.remove('on');d.style.pointerEvents='none';setTimeout(()=>d.remove(),650)};
  bs.forEach(([t,f])=>{const x=document.createElement('button');x.textContent=t;x.onclick=()=>{if(d.style.pointerEvents==='none')return;off();f()};d.appendChild(x)});
  document.body.appendChild(d);void d.offsetWidth;d.classList.add('on');return off}

window.referentPause=o=>{const A={on:false,at:0};let shut=null;
  const back=()=>{const ms=Math.max(0,Date.now()-A.at);shut=null;o.shift(ms);A.on=false;o.go&&o.go(ms)};
  const note=()=>{if(!shut)shut=page('You left, and you’re back.','The time waited for you.',[['go on',back]])};
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(A.on||!o.running())return;A.on=true;A.at=Date.now();o.hold&&o.hold();return}
    if(!A.on||shut)return;if(Date.now()-A.at<SLIP)back();else note()});
  /* something else has to wait for a tap, such as a microphone that stopped: the time waits the same way. other: a second way on */
  A.say=(a,b,go,other,then)=>{if(A.on)return;A.on=true;A.at=Date.now();o.hold&&o.hold();shut=page(a,b,[[go,back],[other,()=>{then();back()}]])};
  A.stop=()=>{if(shut){shut();shut=null}A.on=false}; /* the practice ended some other way (the workshop's finish now) */
  return A};

window.referentAgree=()=>new Promise(ok=>page('Nothing leaves.','What’s said here stays between you.',[['we agree',()=>ok(true)],['not now',()=>ok(false)]]));
})();
