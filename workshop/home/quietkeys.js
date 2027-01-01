/* quietkeys (Kevin, Dec 31: the iPhone's keyboard "breaks the aesthetic too harshly when it comes up"): a small keyboard of the app's own,
   for a word or a short line. It fades in where it stands, in the app's colours, lowercase, on plain black, with no sound.

   referentQuiet('#wordIn') once, on a page with that input. From then on, on a touch phone:
   (with {word:1}, for a single word: no numbers and no period. With {done:0}, on a page with its own done or next beside the line: none
   above the keys. A page that adds or changes such a line later calls referentQuietLook(), so it's ready before it's touched.)
   - the input keeps inputmode="none", so the phone's own keyboard stays away while the focus and the caret are the input's own;
   - the keys show while it has the focus, write where the caret is, and send the page the usual "input" event;
   - done sends a keydown "Enter", as the phone's return key does. The page decides what that means. It says next where
     the line's enterkeyhint does;
   - the page's html gets what home's keys() gives it for the phone's keyboard: the class "keys", --kb and --kr.
   A computer, or a keyboard joined to the phone, types into the input as always. Holding done or the space bar for a second brings up the phone's own
   keyboard, for other languages, dictation and accessibility (a globe did this until Kevin asked if it had to be there, Dec 31);
   it's remembered, and a globe above that keyboard brings these keys back. */
(()=>{
const KEY='referent-workshop-keys',R=document.documentElement;
const touch=()=>matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0;
let own=true;try{own=localStorage.getItem(KEY)!=='phone'}catch(e){}
const GLOBE='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.7" ry="8.5"/><path d="M3.5 12h17"/></svg>';
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.5h11v11h-11L3.5 12zM11.5 9.7l4.6 4.6M16.1 9.7l-4.6 4.6"/></svg>';
const LINES=[];let box,back,at=null,up=false,offT=0,opt={};

function build(){
  const s=document.createElement('style');s.textContent=`
#qk,#qkB{position:fixed;z-index:60;opacity:0;visibility:hidden;font:20px/1 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#d8c5a4;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:none}
#qk{left:0;right:0;bottom:0;background:#000;padding:6px 3px calc(max(var(--fsb,0px),env(safe-area-inset-bottom,0px),10px) + 4px);transition:opacity .35s ease,visibility 0s .35s}
html.tall #qk{bottom:calc(100% - var(--sh,100%))} /* home, from the Home Screen: the page is taller than the phone says (index.html, fit) */
#qk.on{opacity:1;visibility:visible;transition:opacity 1s ease .1s}
#qk>div{display:flex;justify-content:center;max-width:520px;margin:0 auto}
#qk button,#qkB{-webkit-appearance:none;appearance:none;border:0;margin:0;padding:0;background:none;font:inherit;color:inherit}
#qk button{flex:0 0 10%;height:52px;padding:4px 2.5px;touch-action:none}
#qk button i{display:grid;place-items:center;height:100%;border-radius:6px;background:#1e1b16;font-style:normal;transition:background .5s ease,color .5s ease}
#qk button.hit i{background:#4c4437;color:#f4dfba;transition:none}
#qk .sp{flex-basis:60%}#qk .sd{flex:0 0 20%;font-size:17px}#qk.word .sp{flex-basis:50%}#qk.word .sd,#qk.nodone .top{display:none}#qk.num .abc,#qk:not(.num) .n23{display:none}#qk .bk{flex:0 0 15%} /* delete is after m, where a thumb looks for it, and half as wide again as a letter (Kevin, Dec 31: tried beside the space bar, and it was better here) */
#qk .dn{flex:0 0 112px;height:44px;margin-bottom:14px;font-size:16px;letter-spacing:.04em}#qk .dn i,#qk .dn.hit i{background:none}#qk .dn.hit i{color:#8e7f69} /* done is words above the keys, not a key: where it was, a thumb going for space would have ended the line (Kevin, Dec 31) */
#qk svg,#qkB svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}
#qkB{left:4px;bottom:var(--kb,0px);width:44px;height:44px;display:grid;place-items:center;color:#8e7f69;transition:opacity .3s ease}
html.keys #qkB.on{opacity:1;visibility:visible}
@media (prefers-reduced-motion:reduce){#qk,#qk.on,#qk button i,#qkB{transition:none}}`;
  document.head.appendChild(s);
  const b=(k,label,html,c)=>`<button type="button" tabindex="-1" data-k="${k}"${c?` class="${c}"`:''} aria-label="${label}"><i>${html}</i></button>`,row=t=>[...t].map(c=>b(c,c,c)).join('');
  box=document.createElement('div');box.id='qk';box.setAttribute('role','group');box.setAttribute('aria-label','keyboard');
  const rows=(c,x,y,z)=>`<div class="${c}">${row(x)}</div><div class="${c}">${row(y)}</div><div class="${c}">${b('’','apostrophe','’','bk')}${row(z)}${b('back','delete',BACK,'bk')}</div>`;
  box.innerHTML=`<div class="top">${b('done','done. hold for your phone’s keyboard','done','dn')}</div>${rows('abc','qwertyuiop','asdfghjkl','zxcvbnm')}${rows('n23','1234567890','-/:;()$&@','?!,“”+%')}<div>${b('123','numbers','123','sd n')}${b(' ','space. hold for your phone’s keyboard','','sp')}${b('.','period','.','sd')}</div>`;
  back=document.createElement('button');back.id='qkB';back.type='button';back.tabIndex=-1;back.innerHTML=GLOBE;back.setAttribute('aria-label','the quiet keyboard');
  R.append(box,back); /* beside body, not in it: a page inside the app scales its body, and these stay at the screen's own size */
  fingers();
  /* touching the keys must never take the focus from the line */
  [box,back].forEach(e=>['touchstart','touchmove','mousedown'].forEach(t=>e.addEventListener(t,v=>{if(v.cancelable)v.preventDefault()},{passive:false})));
  back.addEventListener('pointerup',()=>choose(true));back.addEventListener('click',()=>choose(true));
}

/* fingers: a key is taken when the finger lifts, or as the next one lands, so quick typing loses nothing; it can slide to its neighbour first.
   The nearest key is meant, so there are no dead gaps between them; done only when it's touched itself. Delete goes at once, and repeats while it's held */
function fingers(){
  const P=new Map();let took=0;
  const near=(x,y)=>{let m=null,d=1e9;box.querySelectorAll('button').forEach(k=>{const r=k.getBoundingClientRect();if(!r.width)return;const dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),q=dx*dx+dy*dy;if(q<d&&(!q||k.dataset.k!=='done')){d=q;m=k}});return d<900?m:null};
  const lit=(p,k)=>{if(p.k===k)return;p.k&&p.k.classList.remove('hit');p.k=k;k&&k.classList.add('hit')};
  const end=(id,ok)=>{const p=P.get(id);if(!p)return;P.delete(id);clearTimeout(p.t);const k=p.k;lit(p,null);took=Date.now();if(ok&&k&&!p.del)press(k.dataset.k)};
  box.addEventListener('pointerdown',e=>{if(!up)return;e.preventDefault();[...P.keys()].forEach(id=>end(id,true));
    const p={k:null,t:0,del:false};P.set(e.pointerId,p);lit(p,near(e.clientX,e.clientY));try{box.setPointerCapture(e.pointerId)}catch(x){}
    if(p.k&&p.k.dataset.k==='back'){p.del=true;press('back');const again=()=>{press('back');p.t=setTimeout(again,90)};p.t=setTimeout(again,450)}
    else if(p.k&&/^(done| )$/.test(p.k.dataset.k)){const k=p.k;p.t=setTimeout(()=>{if(p.k===k){end(e.pointerId,false);choose(false)}},1000)}});
  box.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p||p.del)return;const k=near(e.clientX,e.clientY);lit(p,k&&k.dataset.k==='back'?p.k:k)});
  box.addEventListener('pointerup',e=>end(e.pointerId,true));box.addEventListener('pointercancel',e=>end(e.pointerId,false));
  /* VoiceOver and switch control may press a key with a click alone */
  box.addEventListener('click',e=>{const k=e.target.closest('button');if(k&&up&&Date.now()-took>500)press(k.dataset.k)});
  /* what's under the keys never hears of a touch on them */
  ['pointerdown','pointerup','click','touchstart','touchend','mousedown','mouseup'].forEach(t=>[box,back].forEach(e=>e.addEventListener(t,v=>v.stopPropagation())));
  box.drop=()=>[...P.keys()].forEach(id=>end(id,false));
}

const flip=()=>{const n=box.classList.toggle('num'),s=box.querySelector('.n');s.firstChild.textContent=n?'abc':'123';s.setAttribute('aria-label',n?'letters':'numbers')};
function press(k){const i=at;if(!i)return;
  if(k==='123')return flip();
  if(k==='done'){i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,bubbles:true,cancelable:true}));return}
  let a=i.selectionStart,z=i.selectionEnd;if(a==null)a=z=i.value.length;
  if(k==='back'){if(a===z)a-=/[\udc00-\udfff]/.test(i.value[a-1]||'')?2:1;if(a<0)return;i.setRangeText('',a,z,'end')}
  else{if(i.maxLength>=0&&i.value.length-(z-a)>=i.maxLength)return;i.setRangeText(k,a,z,'end')}
  if(i.tagName==='TEXTAREA'&&i.selectionEnd===i.value.length)i.scrollTop=i.scrollHeight;
  i.dispatchEvent(new InputEvent('input',{bubbles:true,data:k==='back'?null:k,inputType:k==='back'?'deleteContentBackward':'insertText'}))}

/* the phone's keyboard or this one: the input keeps its focus, and the phone looks again at what the line asks for */
let chose=0;
function choose(mine){if(Date.now()-chose<500)return;chose=Date.now();own=mine;try{localStorage.setItem(KEY,mine?'quiet':'phone')}catch(e){}
  referentQuietLook();if(!at)return;if(mine)show();else{hide();back.classList.add('on');at.focus({preventScroll:true})}}
const mode=i=>{if(own&&touch())i.setAttribute('inputmode','none');else i.removeAttribute('inputmode')};

/* the page's box is body, scaled, in a page inside the app; on home itself it's where --fy and --k say */
const clear=()=>{const foot=box.getBoundingClientRect().top,b=document.body.getBoundingClientRect(),emb=R.classList.contains('emb'),V=k=>parent===window&&parseFloat(R.style.getPropertyValue(k)),top=emb?b.top:V('--fy')||0,s=!emb?V('--k')||1:b.width/360||1;return Math.max(0,Math.min(413,(foot-top)/s)).toFixed(1)+'px'};
function room(){if(!up)return;R.style.setProperty('--kb',(innerHeight-box.getBoundingClientRect().top)+'px');R.style.setProperty('--kr',clear());R.classList.add('keys')}
/* home's own corners lie over every page, where the phone's keyboard would cover them; they step aside */
const home=on=>{try{parent.document.documentElement.classList.toggle('quiet',on)}catch(e){}};
/* the keys this line needs; letters first, whatever the last line was left on */
function dress(o){box.classList.toggle('word',!!o.word);box.classList.toggle('nodone',o.done===0);{const h=at&&at.enterKeyHint==='next';box.querySelector('.dn').firstChild.textContent=h?'next':'done'}if(box.classList.contains('num'))flip()}
function show(){clearTimeout(offT);back.classList.remove('on');dress(opt);up=true;box.classList.add('on');room();home(true)}
function hide(){if(!up)return;box.drop();up=false;box.classList.remove('on');home(false);R.classList.remove('keys');R.style.removeProperty('--kb');R.style.removeProperty('--kr')}
addEventListener('resize',room);addEventListener('pagehide',()=>home(false));
/* home clears the room it measured as the phone's own keyboard goes; if these keys have just taken its place, theirs is put back */
new MutationObserver(()=>{if(up&&!R.classList.contains('keys'))room()}).observe(R,{attributes:true,attributeFilter:['class']});

window.referentQuietLook=()=>LINES.forEach(s=>document.querySelectorAll(s).forEach(mode));
window.referentQuiet=(sel,o={})=>{LINES.push(sel);
  /* where --kr will be once these keys are up, so a page can settle there first; nothing when the phone's own keyboard will come */
  window.referentQuietRoom=()=>{if(!own||!touch())return '';if(!box)build();if(!up)dress(o);return clear()};
  referentQuietLook();
  document.addEventListener('focusin',e=>{const i=e.target;if(!i.matches||!i.matches(sel))return;clearTimeout(offT);mode(i);if(!touch())return;if(!box)build();at=i;opt=o;if(own)show();else back.classList.add('on')});
  /* a moment's grace: going from one line to the next keeps the keys where they are */
  document.addEventListener('focusout',e=>{if(e.target!==at)return;clearTimeout(offT);offT=setTimeout(()=>{if(document.activeElement===at)return;at=null;hide();back.classList.remove('on')},120)})};
/* home's own short lines: a first name, and who's here */
if(typeof SCRIPTS!=='undefined'){referentQuiet('#wv input,#dl input,#wtN input,.ot input[aria-label="your first name"]',{done:0})}
})();
