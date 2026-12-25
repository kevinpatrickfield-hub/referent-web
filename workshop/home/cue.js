/* cue.js: one small grey time cue at the bottom centre of a practice, on the line of its name (bottom left) and origin's
   sign (bottom right): 3m, 7m, 1 instant, 12m, 20m, 30m (Kevin, Dec 24: "they don't need it anywhere else"). It shows and hides
   with the corner name, so it's gone once the practice begins.  referentCue(text or function) */
(()=>{let el=null,src=null;
  const tick=()=>{const n=document.getElementById('name');if(!el||!n)return;const D=document.documentElement,t=D.classList.contains('dl')&&!D.classList.contains('f1')?'':typeof src==='function'?src():src; /* the field test: only the very first arrive says its time; after that it's on the about page (Kevin, Dec 24) */if(el.textContent!==t)el.textContent=t||'';
    const cs=getComputedStyle(n),r=(n.querySelector('span')||n).getBoundingClientRect(),hid=cs.display==='none'||cs.visibility==='hidden'||n.hidden||!r.height;
    el.dataset.o=hid?'0':cs.opacity;el.style.opacity=hid||!t?'0':cs.opacity;const sp=n.querySelector('span')||n,sc=sp.offsetHeight?sp.getBoundingClientRect().height/sp.offsetHeight:1;el.style.font=getComputedStyle(sp).font;el.style.fontSize=(parseFloat(getComputedStyle(sp).fontSize)*sc).toFixed(2)+'px'; /* the page's own scale */el.style.color=getComputedStyle(n.querySelector('span')||n).color;
    if(r.height){el.style.top=(r.top+r.height/2)+'px'}};
  window.referentCue=t=>{src=t;if(!el){el=document.createElement('span');el.id='cue';el.setAttribute('aria-hidden','true');
    el.style.cssText='position:fixed;left:50%;transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap;z-index:5;transition:opacity .6s ease;opacity:0';document.documentElement.appendChild(el);setInterval(tick,250) /* on html, not body: inside the app the body is scaled and clipped */}tick()};
})();

/* the days, as small lines above the cue (Kevin, Dec 24): dim, one white for each day done; 7, or 5 for name and dwell (FT_DAYS in home).
   Only in the field test, where they take the place of each practice's own row of days (html.dl). Shown and hidden with the corner name.
   referentDayLines(practice's id) */
window.referentDayLines=id=>{let ok=null;try{ok=parent!==window&&parent.referentFTDays&&parent.referentFTDays(id)}catch(e){}if(!ok)return;
  document.documentElement.classList.add('dl');
  const el=document.createElement('div');el.id='dlines';el.setAttribute('role','img');
  el.style.cssText='position:fixed;left:50%;transform:translate(-50%,-50%);display:flex;gap:10px;pointer-events:none;z-index:4;transition:opacity .6s ease;opacity:0';
  document.documentElement.appendChild(el);let was='';
  const tick=()=>{const c=document.getElementById('cue');let d=null;try{d=parent.referentFTDays(id)}catch(e){}if(!c||!d){el.style.opacity='0';return}
    const k=d.n+'/'+d.of;if(k!==was){was=k;el.setAttribute('aria-label',d.n+' of '+d.of+' days');
      while(el.children.length>d.of)el.lastChild.remove();while(el.children.length<d.of){const i=document.createElement('i');i.style.cssText='width:28px;height:3px;border-radius:2px;background:#4c4437;transition:background 1.6s ease';el.appendChild(i)}
      requestAnimationFrame(()=>[...el.children].forEach((i,j)=>{i.style.background=j<d.n?'#f4dfba':'#4c4437'}))}
    el.style.opacity=c.dataset.o||'0';if(c.style.top)el.style.top=(parseFloat(c.style.top)-72)+'px'};
  setInterval(tick,250);tick()};
