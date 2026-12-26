/* how a practice looks while it runs (Kevin, Dec 26: "a rework of the whole app, so that all the witnesses work and all the flows work"), the same as a
   practice inside dissolve: the eye and the practice's name, a ring inside the eye for the turn to speak now, a bar for the whole practice, and in
   the corner the return door with the time it will be over, which asks once before leaving. practice.html uses it for every wonder on its own page,
   witness-voice.js for wonder by voice; a flow draws its own (flow/index.html), with turnRing from here.
   const U=referentRun({...}), each a function, asked for as it draws:
     name()    the practice's name           corner   the page's own word, bottom left (left out where it's the same as the name)
     ring()    what's left of this turn, 1 to 0, or null         bar()   how much of it has gone, 0 to 1
     pupil()   optional: the eye's own progress, for gaze        light()  optional: how bright the eye is; it breathes otherwise
     end()     when it will be over, or 0 where that isn't known          alone()  nothing is said under it: the eye sits in the middle
     hide()    optional: no room for the eye, as when writing            leave()  they left, by the door
     place(y)  optional: {words, bar, next}, in the screen's points, whenever they change
   U.stop() takes it away. sits: where it's put; under: its eye goes behind the page, whose own words lie over it */
(function(){
const INK='#f4dfba',F='font-family="-apple-system,Helvetica,sans-serif"',cl=v=>Math.max(0,Math.min(1,v));
window.referentRing=f=>{if(f==null)return '';const r=14,c=2*Math.PI*r;
  return `<circle r="${r}" fill="none" stroke="#3a3429" stroke-width="4"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="${(c*cl(f)).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90) scale(1 -1)"/>`};
const css=document.createElement('style');css.textContent=`
.ru{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .7s ease;-webkit-user-select:none;user-select:none;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;font-weight:400;line-height:1.4}.ru.on{opacity:1}
.ru .ey{position:absolute;left:50%;transform:translateX(-50%);overflow:visible;transition:opacity .4s ease}.ru.wr .ey{opacity:0}
.ru .br{position:absolute;left:50%;transform:translate(-50%,-50%);height:6px;border-radius:3px;background:#4c4437;overflow:hidden}.ru .br i{display:block;height:100%;width:0;min-width:6px;border-radius:3px;background:${INK}}
.ru .cn,.ru .dr{position:absolute;bottom:var(--fsb,var(--sb,0px));height:54px;display:flex;align-items:center;font-size:15px;color:#ad9c81;white-space:nowrap}.ru .cn{left:0;padding:0 18px;opacity:.75}
.ru .dr{right:0;min-width:58px;padding:0 17px;gap:9px;justify-content:flex-end;background:none;border:0;font-family:inherit;cursor:pointer;pointer-events:auto;touch-action:manipulation}.ru .dr::after{content:"";position:absolute;top:-16px;left:-16px;right:0;bottom:calc(-1*var(--fsb,var(--sb,0px)))}
.ru .dr svg{width:22px;height:34px;flex:none;opacity:.45}.ru .dr b{font-weight:400;opacity:.75;font-variant-numeric:tabular-nums}html.keys .ru .br,html.keys .ru .cn,html.keys .ru .dr{visibility:hidden}
.ruq{position:fixed;inset:0;z-index:80;background:#000;color:${INK};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;transition:opacity .6s ease;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;-webkit-user-select:none;user-select:none}.ruq.on{opacity:1}
.ruq svg{width:60px;height:93px;margin-bottom:26px}.ruq div{font-size:22px;line-height:1.35}.ruq p{margin:12px 0 0;font-size:16px;color:#847866}.ruq span{display:flex;gap:44px;margin-top:30px}.ruq button{font:inherit;font-size:17px;background:none;border:0;color:#847866;padding:12px 10px;cursor:pointer}.ruq button:last-child{color:${INK}}`;
document.head.appendChild(css);
const door=c=>`<svg viewBox="-42 -94 84 130" aria-hidden="true">${referentSign.g('ret').replace(/#f4dfba|#90836b/g,c)}</svg>`,
  unlit=()=>`<svg viewBox="-42 -94 84 130" aria-hidden="true">${referentSign.g('ret').replace('fill="#f4dfba"','fill="none"').replace(/#000|#90836b/g,'#6b604f')}</svg>`; /* as flow's leave now? has it */
const clock=t=>{const d=new Date(t),h=d.getHours();return (h%12||12)+':'+String(d.getMinutes()).padStart(2,'0')+(h<12?'a':'p')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
window.referentRun=o=>{const sits=o.sits||document.documentElement,mk=(z,h)=>{const e=document.createElement('div');e.className='ru';if(z!=null)e.style.zIndex=z;e.innerHTML=h;sits.appendChild(e);return e};
  const eye=mk(o.under?-1:null,'<svg class="ey" viewBox="-50 -50 100 100" aria-hidden="true"></svg><div class="br"><i></i></div>'),
    top=mk(o.under?30:null,`<div class="cn">${o.corner&&o.corner!==o.name()?esc(o.corner):''}</div><button class="dr" aria-label="leave"><b></b>${door('#ad9c81')}</button>`);
  const S=eye.firstChild,B=eye.children[1],T=top.querySelector('b'),t0=Date.now();let raf=0,key='',u=o.alone()?0:1,was=0,q=null,over=false;
  const draw=()=>{if(over)return;const now=Date.now(),W=innerWidth,H=innerHeight,z=Math.min(W*.78,320),y=(H-z-160)/2,bar=y+z+48,wr=!!(o.hide&&o.hide()),k=[W,H,wr].join();
    if(k!==key){key=k;S.style.width=S.style.height=z+'px';S.style.top=y+'px';B.style.top=bar+'px';B.style.width=Math.min(W*.62,256)+'px';eye.classList.toggle('wr',wr);if(o.place)o.place({words:y+z*.565,bar,next:bar+34})}
    u=cl(u+(o.alone()?-1:1)*Math.min(500,was?now-was:0)/500);was=now;const e=u*u*(3-2*u),light=o.light?o.light():.86+.14*Math.cos(2*Math.PI*(now-t0)/10000);
    S.innerHTML=`<g transform="translate(0 ${(-18-13*e).toFixed(2)}) scale(${(.6-.08*e).toFixed(3)})"><g opacity="${light.toFixed(3)}">${referentSign.prog('witness',INK,o.pupil?cl(o.pupil()):0)}</g>${referentRing(o.ring())}</g><text y="${(20-19*e).toFixed(2)}" text-anchor="middle" font-size="${(9-2*e).toFixed(2)}" fill="${INK}" ${F}>${esc(o.name())}</text>`;
    B.firstChild.style.width=(100*cl(o.bar())).toFixed(2)+'%';const at=o.end(),c=at?clock(at):'';if(T.textContent!==c)T.textContent=c;
    raf=requestAnimationFrame(draw)};
  const shut=()=>{if(!q)return;const e=q;q=null;e.classList.remove('on');e.style.pointerEvents='none';setTimeout(()=>e.remove(),650)};
  top.querySelector('.dr').onclick=ev=>{ev.stopPropagation();if(q||over)return;if(o.asks&&!o.asks()){o.leave();return}
    q=document.createElement('div');q.className='ruq';q.setAttribute('role','dialog');q.innerHTML=unlit()+`<div>leave now?</div><p>${esc(o.lose||'this practice won’t count.')}</p><span><button>leave</button><button>stay</button></span>`;
    ['pointerdown','pointerup','click'].forEach(n=>q.addEventListener(n,x=>x.stopPropagation())); /* a touch here is never one on the practice */
    const [go,no]=q.querySelectorAll('button');go.onclick=()=>{shut();o.leave()};no.onclick=shut;sits.appendChild(q);void q.offsetWidth;q.classList.add('on')};
  draw();void eye.offsetWidth;eye.classList.add('on');top.classList.add('on');
  return {stop(){if(over)return;over=true;shut();cancelAnimationFrame(raf);[eye,top].forEach(e=>{e.classList.remove('on');e.style.pointerEvents='none';const d=e.querySelector('.dr');if(d)d.style.pointerEvents='none';setTimeout(()=>e.remove(),750)})}}};
})();
