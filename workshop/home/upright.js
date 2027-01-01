/* one way up (Kevin, Jan 1: "can we just somehow have the app only have one orientation the whole time you're using it?").
   An iPhone ignores the manifest's "portrait" and gives a web app no way to lock itself, so when the phone is on its side this turns
   the whole page back: what's on the screen stays where it was on the glass, as on the Light Phone. Nothing is laid out again. While it's turned:
   - the app's window reports its upright size, and hears nothing of the change, so every page keeps its place. The frames keep their size anyway;
   - touches and measurements in this window are given in upright terms (a frame's own are already);
   - vw, vh, the safe areas and height rules in this window's styles are held at their upright values.
   Only a phone on its side: never a computer's wide window, nor a tablet. Loaded first, so its resize is heard first. tools/check-upright.js checks it */
(()=>{
const vv=window.visualViewport,prop=(o,k)=>{for(;o;o=Object.getPrototypeOf(o)){const d=Object.getOwnPropertyDescriptor(o,k);if(d)return d}},
  gW=prop(window,'innerWidth').get,gH=prop(window,'innerHeight').get,rw=()=>gW.call(window),rh=()=>gH.call(window);
let T=null,last=null; /* T: turned now {a,W,H,s,ox,oy}; last: the upright size and safe areas, as last seen */
const angle=()=>{const o=typeof window.orientation==='number'?window.orientation:screen.orientation?screen.orientation.angle:0;return o===270?-90:o};
const side=()=>Math.abs(angle())===90&&rw()>rh()&&Math.min(screen.width,screen.height)<=500&&matchMedia('(pointer:coarse)').matches;
function insets(){const e=document.createElement('div');e.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.documentElement.appendChild(e);const c=getComputedStyle(e),r=['Top','Right','Bottom','Left'].map(k=>parseFloat(c['padding'+k])||0);e.remove();return r}
/* the styles: what depends on the window's shape, written out for the upright one, and put back after */
let kept=[];const seen=new Set();
function hold(){const {W,H,st,sb}=T,px=(n,of)=>(n*of/100).toFixed(2)+'px',
  fix=t=>t.replace(/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(?:,[^()]*)?\)/g,(m,k)=>(k==='top'?st:k==='bottom'?sb:0)+'px').replace(/(\d*\.?\d+)[dsl]?v([wh])\b/g,(m,n,d)=>px(+n,d==='w'?W:H));
  const walk=rs=>{for(const r of rs){if(seen.has(r))continue;
    if(r.media&&/(width|height|orientation)/.test(r.media.mediaText)){seen.add(r);const was=r.media.mediaText,ok=was.split(',').some(q=>[...q.matchAll(/\(\s*(min|max)-(width|height)\s*:\s*([\d.]+)px\s*\)/g)].every(([,m,d,n])=>{const v=d==='width'?W:H;return m==='min'?v>=+n:v<=+n})&&!/landscape/.test(q));
      r.media.mediaText=ok?'all':'not all';kept.push(()=>{r.media.mediaText=was})}
    if(r.selectorText!==undefined){const was=r.style.cssText,now=fix(was);if(now!==was){seen.add(r);r.style.cssText=now;kept.push(()=>{r.style.cssText=was})}}
    else if(r.cssRules)walk(r.cssRules)}};
  for(const s of document.styleSheets)try{walk(s.cssRules)}catch(e){}}
const later=new MutationObserver(()=>{if(T)hold()});
function letGo(){later.disconnect();kept.forEach(f=>f());kept=[];seen.clear()}
function turn(){const a=angle();if(!last){const i=insets(),sw=Math.min(screen.width,screen.height),sh=Math.max(screen.width,screen.height); /* opened on its side: the upright size is the screen's */
    last={W:sw,H:navigator.standalone?sh:Math.min(sh,rw()),st:Math.max(i[1],i[3]),sb:i[2]?34:0}}
  const {W,H}=last,fit=Math.min(1,rh()/W,rw()/H),s=fit>.98?1:fit; /* whole size in the installed app; in Safari its bars take some of the height */
  const ox=(rw()-H*s)/2,oy=(rh()-W*s)/2,was=T;T={...last,a,s,ox,oy};
  const b=document.body.style,set=(k,v)=>b.setProperty(k,v,'important');
  set('position','fixed');set('left','0');set('top','0');set('width',W+'px');set('height',H+'px');set('transform-origin','0 0');
  set('transform',a===90?`translate(${ox}px,${oy+W*s}px) rotate(-90deg) scale(${s})`:`translate(${ox+H*s}px,${oy}px) rotate(90deg) scale(${s})`);
  if(!was){hold();later.observe(document.head,{childList:true})}}
function back(){T=null;letGo();['position','left','top','width','height','transform-origin','transform'].forEach(k=>document.body.style.removeProperty(k))}
function look(){if(side()){turn();return true}
  if(T)back();if(rw()<=rh()){const i=insets();last={W:rw(),H:rh(),st:i[0],sb:i[2]}}return false}
/* the window's size, and where things are, in upright terms */
const size=(o,k,real,v)=>Object.defineProperty(o,k,{configurable:true,get(){return T?v():real.call(this)}});
size(window,'innerWidth',gW,()=>T.W);size(window,'innerHeight',gH,()=>T.H);
if(vv)for(const [k,v] of [['width',()=>T.W],['height',()=>T.H]]){const d=prop(vv,k);if(d)size(vv,k,d.get,v)}
const ux=(x,y)=>T.a===90?T.W-(y-T.oy)/T.s:(y-T.oy)/T.s,uy=(x,y)=>T.a===90?(x-T.ox)/T.s:T.H-(x-T.ox)/T.s;
for(const C of [window.MouseEvent,window.Touch]){if(!C)continue;const X=prop(C.prototype,'clientX'),Y=prop(C.prototype,'clientY');if(!X||!Y)continue;
  const at=(k,f,d)=>Object.defineProperty(C.prototype,k,{configurable:true,enumerable:true,get(){const x=X.get.call(this),y=Y.get.call(this);return T?f(x,y):d==='x'?x:y}});
  at('clientX',ux,'x');at('clientY',uy,'y');if(C===window.MouseEvent){at('x',ux,'x');at('y',uy,'y')}}
const rect=Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect=function(){const r=rect.call(this);if(!T||this.ownerDocument!==document)return r;
  const x1=ux(r.left,r.top),x2=ux(r.right,r.bottom),y1=uy(r.left,r.top),y2=uy(r.right,r.bottom);return new DOMRect(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1))};
const efp=document.elementFromPoint;
document.elementFromPoint=(x,y)=>T?(T.a===90?efp.call(document,T.ox+y*T.s,T.oy+(T.W-x)*T.s):efp.call(document,T.ox+(T.H-y)*T.s,T.oy+x*T.s)):efp.call(document,x,y);
addEventListener('resize',e=>{if(look())e.stopImmediatePropagation()});
addEventListener('orientationchange',()=>{look();setTimeout(look,350)}); /* some phones give the new size a moment after */
look();
})();
