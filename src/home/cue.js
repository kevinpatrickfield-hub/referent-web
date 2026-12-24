/* cue.js: one small grey time cue at the bottom centre of a practice, on the line of its name (bottom left) and origin's
   sign (bottom right): 3m, 7m, 1 instant, 20m, 30m (Kevin, Dec 24: "they don't need it anywhere else"). It shows and hides
   with the corner name, so it's gone once the practice begins.  referentCue(text or function) */
(()=>{let el=null,src=null;
  const tick=()=>{const n=document.getElementById('name');if(!el||!n)return;const t=typeof src==='function'?src():src;if(el.textContent!==t)el.textContent=t||'';
    const cs=getComputedStyle(n),r=(n.querySelector('span')||n).getBoundingClientRect(),hid=cs.display==='none'||cs.visibility==='hidden'||n.hidden||!r.height;
    el.style.opacity=hid||!t?'0':cs.opacity;const sp=n.querySelector('span')||n,sc=sp.offsetHeight?sp.getBoundingClientRect().height/sp.offsetHeight:1;el.style.font=getComputedStyle(sp).font;el.style.fontSize=(parseFloat(getComputedStyle(sp).fontSize)*sc).toFixed(2)+'px'; /* the page's own scale */el.style.color=getComputedStyle(n.querySelector('span')||n).color;
    if(r.height){el.style.top=(r.top+r.height/2)+'px'}};
  window.referentCue=t=>{src=t;if(!el){el=document.createElement('span');el.id='cue';el.setAttribute('aria-hidden','true');
    el.style.cssText='position:fixed;left:50%;transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap;z-index:5;transition:opacity .6s ease;opacity:0';document.documentElement.appendChild(el);setInterval(tick,250) /* on html, not body: inside the app the body is scaled and clipped */}tick()};
})();
