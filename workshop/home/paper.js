/* pages, not scrolling (Kevin, Dec 21: scrolling can feel nauseating; pages of paper feel right). A long page turns
   like a sheet: swipe up for the next sheet, down for the one before (a wheel or a tap on the dots works too). It fades
   through rather than sliding. Each sheet shows only whole entries, starting at the top of one, never cut mid-way;
   faint dots at its foot show how many sheets there are and which one this is. Call referentPaper(el) on any element
   that used to scroll. */
(function(){
  const SW=40,FADE=170,FOOT=22;
  /* the entries: the smallest blocks that fit on a sheet (a list taller than a sheet is opened into its entries, and one marked data-rows
     always is: under a heading, a list a little shorter than a sheet didn't fit either, and was hidden whole, leaving the sheet blank) */
  function items(el,dots){const lim=el.clientHeight*.8,out=[];const walk=(c,d)=>{[...c.children].forEach(x=>{if(x===dots||x.offsetHeight<=0)return;
      if(d<6&&(x.offsetHeight>lim||x.hasAttribute('data-rows'))&&x.children.length&&!/^(svg|canvas|img|video)$/i.test(x.tagName))walk(x,d+1);else out.push(x)})};walk(el,0);return out}
  function geo(el,dots){const b=el.getBoundingClientRect().top-el.scrollTop;return items(el,dots).map(x=>{const r=x.getBoundingClientRect();return {x,t:r.top-b,b:r.bottom-b}})}
  /* sheet starts: each sheet begins at the first entry that didn't fit whole on the one before */
  const pads=el=>{const c=getComputedStyle(el);return [parseFloat(c.paddingTop)||0,parseFloat(c.paddingBottom)||0]};
  /* a sheet at scroll y shows what lies between y+pt and y+height-pb-FOOT */
  const win=(el,G)=>{const [pt,pb]=pads(el);return [G&&G.length?Math.max(pt,Math.min(G[0].t,60)):pt,el.clientHeight-pb-FOOT]}; /* each sheet keeps the first one's top margin */
  function starts(el,G){const [a,z]=win(el,G),H=z-a,end=Math.max(0,...G.map(g=>g.b)),s=[0];if(end<=z+FOOT+2)return s;
    let cur=0;for(let k=0;k<300;k++){let nx=null;for(const g of G){if(g.t>cur+a+2&&g.b>cur+z){nx=g.t-a;break}}
      if(nx==null){const big=G.find(g=>g.t<=cur+a+2&&g.b>cur+z);if(!big)break;nx=cur+H} /* one entry taller than a sheet: go on by a sheet */
      s.push(nx);cur=nx}return s}
  window.referentPaper=function(el){if(!el||el._paper)return;el._paper=1;
    Object.assign(el.style,{overflowY:'hidden',overflowX:'hidden',transition:'opacity '+FADE+'ms ease'});
    const dots=document.createElement('div');dots.className='paperDots';dots.setAttribute('aria-hidden','true');
    Object.assign(dots.style,{position:'sticky',bottom:'0',height:FOOT+'px',display:'flex',justifyContent:'center',alignItems:'center',gap:'7px',zIndex:'5',margin:'0',padding:'0',background:'transparent'});
    let S=[0],at=0,busy=false,mine=false;
    const show=G=>{const top=S[at],[a,z]=win(el,G),H=z-a;G.forEach(g=>{const whole=g.t>=top+a-2&&g.b<=top+z+1,big=g.b-g.t>H;g.x.style.visibility=whole||big?'':'hidden'})};
    const draw=()=>{mine=true;if(dots.parentNode!==el||el.lastChild!==dots)el.appendChild(dots);
      const h=S.length>1?S.map((_,i)=>`<i data-i="${i}" style="display:block;width:5px;height:5px;border-radius:50%;background:${i===at?'#f4dfba':'#4c4437'};cursor:pointer"></i>`).join(''):'';
      if(dots.innerHTML!==h)dots.innerHTML=h;setTimeout(()=>{mine=false},0)};
    const sync=()=>{if(!el.clientHeight)return;const G=geo(el,dots);S=starts(el,G);const y=el.scrollTop;let k=0;S.forEach((s,i)=>{if(s<=y+2)k=i});at=k;
      if(Math.abs(el.scrollTop-S[at])>1)el.scrollTop=S[at];show(G);draw()};
    const go=i=>{if(busy)return;const G=geo(el,dots);S=starts(el,G);i=Math.max(0,Math.min(S.length-1,i));if(i===at){draw();return}busy=true;el.style.opacity='0';
      setTimeout(()=>{at=i;el.scrollTop=S[i];show(geo(el,dots));el.style.opacity='';draw();setTimeout(()=>{busy=false},FADE)},FADE)};
    el.referentPage=go;el.referentPaperSync=sync;
    let y0=null,x0=0;
    el.addEventListener('touchstart',e=>{y0=e.touches[0].clientY;x0=e.touches[0].clientX},{passive:true});
    el.addEventListener('touchmove',e=>{if(y0!=null&&S.length>1&&Math.abs(e.touches[0].clientY-y0)>8&&e.cancelable)e.preventDefault()},{passive:false}); /* no rubber-band drag */
    el.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0,dx=e.changedTouches[0].clientX-x0;y0=null;
      if(Math.abs(dy)>SW&&Math.abs(dy)>Math.abs(dx))go(at+(dy<0?1:-1))});
    let acc=0,wt=0;el.addEventListener('wheel',e=>{e.preventDefault();const n=Date.now();if(n-wt>400)acc=0;wt=n;acc+=e.deltaY;if(Math.abs(acc)>40){go(at+(acc>0?1:-1));acc=0;wt=n+500}},{passive:false});
    dots.addEventListener('click',e=>{const d=e.target.closest('[data-i]');if(d){e.stopPropagation();go(+d.dataset.i)}});
    let mt=0;const later=ms=>{clearTimeout(mt);mt=setTimeout(sync,ms)};
    new MutationObserver(rs=>{if(mine)return;if(rs.every(r=>r.target===dots||dots.contains(r.target)))return;later(60)}).observe(el,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
    addEventListener('resize',()=>later(60));try{new ResizeObserver(()=>later(60)).observe(el)}catch(_){}
    /* code that sets scrollTop itself (to show the newest entry) lands on the sheet that holds it */
    el.addEventListener('scroll',()=>{if(!busy)later(30)});
    setTimeout(sync,0)};
})();
