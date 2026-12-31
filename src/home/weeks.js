/* weeks (Kevin, Dec 31): how a finished week of arrive, become, notice or know looks, looking back. Only the drawing: when it comes, and how it goes, is gallery.js.
   A line for each day, a missed day left empty. Arrive: a dot at each sit's time, its word under it. Become: a thin bar at each action's time, what was done under them.
   Notice: each picture with its words; each alone first. Know: a mark at each recording's time, heard as it comes up.
   A week is 7 full days and whatever days fell between. It's read from what each practice keeps and changes nothing:
   arrive and become, J.log [{d, m, w}] (real day, minute of the day, word or task); notice, J.gals (look.html); know, J.hear and J.hid (said.js), each with its week, w.

   referentWeeks.of(id, J) => [{id, days: [{d, a: [{m, w, ...}]}]}], oldest first
   referentWeeks.drop(id, J, n): the n oldest let go; returns the keys of what the phone holds for them
   referentWeeks.draw(box, week, {each, play, talk, small, pl, mock, blob: (id, key) => Promise<Blob>}) => {done, tap, stop} */
window.referentWeeks=(()=>{
const INK='#f4dfba',SOFT='#d9c6a3',MID='#8e7f69',DIM='#4c4437',NEED={arrive:3,begin:2},S=window.referentSign;
const css=document.createElement('style');css.textContent=`.wkB{position:relative;color:${SOFT};font-size:14px;line-height:18px;overflow:hidden;-webkit-user-select:none;user-select:none}.wkB .l{position:absolute;left:0;right:0;opacity:0;transition:opacity 1.4s ease}.wkB .l.on{opacity:1}.wkB .l>*{position:absolute}
.wkB hr{left:36px;right:8px;top:-.6px;height:1.2px;margin:0;border:0;background:${DIM}}.wkB .n{left:8px;top:-9px;color:${MID};font-size:13px}.wkB .o{width:10px;height:10px;margin:-5px;border-radius:5px;background:${INK}}.wkB .b{width:26px;height:4px;margin:-2px -13px;border-radius:2px;background:${INK}}
.wkB .w{top:8px;white-space:nowrap;transform:translateX(-50%)}.wkB .t{top:8px;left:36px;right:8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#c3b190}
.wkB .v{width:44px;height:22px;margin:-11px -22px;background:var(--paper,#000)}.wkB .v svg{display:block;width:44px;height:22px;overflow:visible}
.wkB .p{opacity:0}.wkB .on .p{animation:wkIn 1.3s ease both}@keyframes wkIn{from{opacity:0}to{opacity:1}}
.wkB.sm hr{left:0;right:0}.wkB.sm .o{width:5px;height:5px;margin:-2.5px}.wkB.sm .b{width:12px;height:2.4px;margin:-1.2px -6px}.wkB.sm .v{width:20px;height:10px;margin:-5px -10px}.wkB.sm .v svg{width:20px;height:10px}
.wkB .g{position:absolute;inset:0;display:grid;align-content:center;justify-content:center;opacity:0;transition:opacity 1.4s ease}.wkB .g.on{opacity:1}.wkB .g i{display:block;border-radius:2px;background:#1d1a14 center/cover}.wkB .g span{display:block;height:18px;font-size:12px;line-height:18px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#c3b190}
.wkB .one{position:absolute;inset:0;opacity:0;transition:opacity .9s ease;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}.wkB .one.on{opacity:1}.wkB .one img{max-width:84%;max-height:64%;border-radius:2px}.wkB .one small{color:${MID};font-size:13px}.wkB .one svg{width:64px;height:32px}.wkB .one p{margin:0;padding:0 20px;font-size:17px;line-height:1.4}`;document.head.appendChild(css);
const dn=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)},ds=n=>new Date(n*864e5).toISOString().slice(0,10);
const ymd=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},mins=t=>{const d=new Date(t);return d.getHours()*60+d.getMinutes()};
const day=s=>'smtwtfs'[new Date(dn(s)*864e5).getUTCDay()],nice=s=>new Date(dn(s)*864e5).toLocaleDateString('en-US',{timeZone:'UTC',weekday:'long',month:'short',day:'numeric'}).toLowerCase();
/* {day: [things]} as every day from the first to the last, the missed ones empty */
const span=m=>{const k=Object.keys(m).sort(),out=[];if(k.length)for(let n=dn(k[0]);n<=dn(k[k.length-1]);n++)out.push({d:ds(n),a:(m[ds(n)]||[]).slice().sort((a,b)=>a.m-b.m)});return out};
const by=L=>{const m={};L.forEach(x=>(m[x.d]=m[x.d]||[]).push(x));return m};
function of(id,J){if(!J)return [];
  if(id==='look')return (J.gals||[]).filter(G=>G&&G.keys&&G.keys.length).map(G=>({id,days:span(by(G.keys.filter(k=>G.shots[k]).map(k=>{const s=G.shots[k];return {...s,d:k.slice(0,10),m:s.t?mins(s.t):0,w:s.note||''}})))})).filter(w=>w.days.length);
  if(id==='rest'){const g={};(J.hid||[]).concat(J.hear||[]).forEach(x=>(g[x.w||0]=g[x.w||0]||[]).push({...x,w:'',m:mins(+x.id.split('-').pop())}));return Object.keys(g).sort((a,b)=>a-b).map(w=>({id,days:span(by(g[w]))}))}
  const m=by(J.log||[]),first=Object.keys(m).sort()[0]||'9'; /* days from before the times were kept come from the practice's own days */
  if(id==='arrive')for(const d in J.sits||{}){if(d<first&&J.sits[d].length)m[d]=J.sits[d].map(v=>({m:v<1440?v:mins(v),w:''}))}
  else for(const d in J.lists||{}){const l=(J.lists[d]||[]).filter(x=>x&&x.d);if(d<first&&l.length)m[d]=l.map((x,i)=>({m:i?1020:600,w:x.t||''}))}
  if(J.gone)for(const d in m)if(d<=J.gone)delete m[d]; /* already let go */
  const out=[];let w={},full=0;for(const d of Object.keys(m).sort()){w[d]=m[d];if(m[d].length>=NEED[id]&&++full===7){out.push({id,days:span(w)});w={};full=0}}return out}

const pen=document.createElement('canvas').getContext('2d'),wide=t=>{pen.font='14px '+getComputedStyle(document.body).fontFamily;return pen.measureText(t).width};
const mk=(p,tag,c,css,t)=>{const e=document.createElement(tag);if(c)e.className=c;if(css)e.style.cssText=css;if(t!=null)e.textContent=t;p.appendChild(e);return e};
/* each word under its own dot, nudged apart where two would touch */
function apart(a,x,L,R){const it=a.filter(p=>p.w).map(p=>({x:x(p.m),w:Math.min(R-L,wide(p.w)),t:p.w})),fit=t=>{t.x=Math.max(L+t.w/2,Math.min(R-t.w/2,t.x))};it.forEach(fit);
  for(let k=0;k<40;k++)for(let i=1;i<it.length;i++){const p=it[i-1],q=it[i],g=(p.w+q.w)/2+9-(q.x-p.x);if(g>.5){p.x-=g/2;q.x+=g/2;fit(p);fit(q)}}return it}

/* days come up one at a time, o.each ms apart (0: all at once). play: which of know's recordings are heard as they come up ('all', or a list of ids); talk: notice's voices too */
function draw(box,wk,o={}){const sm=!!o.small,root=mk(box,'div','wkB'+(sm?' sm':''),'width:100%;height:100%'),W=box.clientWidth,H=box.clientHeight,ts=new Set(),urls=[],pl=o.pl,each=o.each||0;let gone=false,fast=false,go=null,tap=null,raf=0;
  const nap=ms=>gone?new Promise(()=>{}):fast||!each?Promise.resolve():new Promise(ok=>{const t=setTimeout(()=>{ts.delete(t);go=null;ok()},ms);ts.add(t);go=()=>{clearTimeout(t);go=null;ok()}});
  const url=async(id,k)=>{const b=k&&o.blob?await o.blob(id,k).catch(()=>null):null;if(!b||gone)return '';const u=URL.createObjectURL(b);urls.push(u);return u};
  /* one recording, once through: a touch holds it, another carries on. One the phone has lost is passed over */
  const say=(id,k,g)=>new Promise(async ok=>{let on=false;
    const wave=()=>{cancelAnimationFrame(raf);const f=()=>{if(gone)return;const t=performance.now()/1000;g.innerHTML=S.speak(.45+.4*Math.abs(Math.sin(t*5.3)*Math.sin(t*2.1)),INK);raf=requestAnimationFrame(f)};f()},
      done=()=>{cancelAnimationFrame(raf);if(pl)pl.onended=pl.onerror=null;tap=null;g.innerHTML=S.speak(.5,INK);if(!gone)ok()};
    if(o.mock){wave();ts.add(setTimeout(done,2600));return}
    const b=k&&o.blob?await o.blob(id,k).catch(()=>null):null;if(gone)return;if(!b){ok();return}
    const h=window.referentTrim?await referentTrim(b).catch(()=>null):null,u=h?h.url:URL.createObjectURL(b);urls.push(u);if(gone)return;pl.src=u;
    const rest=()=>{on=false;pl.pause();cancelAnimationFrame(raf);g.innerHTML=S.speak(.5,MID)},play=()=>pl.play().then(()=>{if(gone){pl.pause();return}on=true;wave()},e=>{if(!gone&&!(e&&(e.name==='NotAllowedError'||e.name==='AbortError')))done()}); /* not allowed: it waits for a touch */
    pl.onended=pl.onerror=done;tap=()=>on?rest():play();tap.rest=()=>{if(on)rest()};play()});
  const look=async()=>{const L=wk.days.flatMap(D=>D.a.length?D.a:[{d:D.d,none:1}]);
    if(each)for(const p of L){if(!p.none&&!p.src)p.src=await url('look',p.id);if(gone)return;const v=mk(root,'div','one');if(p.src)mk(v,'img').src=p.src;
      mk(v,'small','','',nice(p.d)+(p.t?' · '+new Date(p.t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase().replace(/\s/,''):''));if(p.w)mk(v,'p','','',p.w);
      let g=null;if(p.voice&&o.talk){v.insertAdjacentHTML('beforeend',`<svg viewBox="-50 -25 100 50">${S.speak(.5,MID)}</svg>`);g=v.lastChild}
      void v.offsetWidth;v.classList.add('on');tap=()=>go&&go();await nap(p.none?each*.6:g?1500:each);if(g){await say('look',p.voice.id,g);await nap(900)}tap=null;v.classList.remove('on');setTimeout(()=>v.remove(),900);await nap(700)}
    const g=mk(root,'div','g'),n=L.length,gap=sm?3:10,cap=sm?0:18;let c=1,s=0;for(let k=1;k<=Math.min(n,8);k++){const r=Math.ceil(n/k),z=Math.min((W-(sm?0:20)-(k-1)*gap)/k,(H-(sm?0:16)-(r-1)*gap)/r-cap);if(z>s){s=z;c=k}}
    g.style.gap=gap+'px';g.style.gridTemplateColumns=`repeat(${c},${s}px)`;for(const p of L){const b=mk(g,'div'),i=mk(b,'i','',`width:${s}px;height:${s}px`+(p.none?`;background:none;box-shadow:inset 0 0 0 1px ${DIM}`:''));if(!sm)mk(b,'span','','',p.w||'');
      if(!p.none){const u=p.src||await url('look',p.id);if(gone)return;if(u)i.style.backgroundImage=`url("${u}")`}}void g.offsetWidth;g.classList.add('on')};
  const lines=async()=>{const n=wk.days.length,id=wk.id,l0=sm?0:36,tail=id==='rest'||sm?0:22,pad=sm?8:48,gap=Math.min(sm?14:id==='rest'?52:66,(H-pad-tail)/Math.max(1,n-1)),y0=(H-tail-gap*(n-1))/2,x=m=>l0+8+(W-l0-(sm?16:36))*Math.max(0,Math.min(1,(m/60-4)/20)), /* a line runs from 4 in the morning to midnight */
      T=t=>each?`animation-delay:${(.5+t*Math.min(.9,each/1000*.22)).toFixed(2)}s`:'';
    const rows=wk.days.map((D,i)=>{const l=mk(root,'div','l',`top:${y0+i*gap}px`),g=[];if(!sm)mk(l,'span','n','',day(D.d));mk(l,'hr');
      if(id==='rest')D.a.forEach((p,j)=>{const b=mk(l,'span','v p',`left:${x(p.m)}px;`+T(j));b.innerHTML=`<svg viewBox="-50 -25 100 50">${S.speak(.5,INK)}</svg>`;g.push([p,b.firstChild])});
      else D.a.forEach((p,j)=>mk(l,'i',(id==='begin'?'b':'o')+' p',`left:${x(p.m)}px;`+T(j)));
      if(!sm&&gap>=29){if(id==='arrive'){const w=D.a.filter(p=>p.w);apart(D.a,x,32,W-6).forEach((t,j)=>mk(l,'span','w p',`left:${t.x}px;`+T(D.a.indexOf(w[j])),t.t))}
        if(id==='begin')mk(l,'span','t p',T(0),D.a.map(p=>p.w).filter(Boolean).join(' · '))}
      return {l,g}});void root.offsetWidth;
    const all=()=>{fast=true;rows.forEach(r=>r.l.classList.add('on'));if(go)go()};
    for(const r of rows){if(gone)return;r.l.classList.add('on');if(id!=='rest')tap=all;const hear=r.g.filter(([p])=>o.play==='all'||o.play&&o.play.includes(p.id));
      if(hear.length){await nap(1500);for(const [p,g] of hear){await say('rest',p.id,g);await nap(1000)}}else await nap(id==='rest'&&o.play?r.g.length?700:o.play==='all'?3000:700:each)}
    tap=null};
  const hid=()=>{if(document.hidden&&tap&&tap.rest)tap.rest()};document.addEventListener('visibilitychange',hid);
  return {done:wk.id==='look'?look():lines(),tap:()=>{if(tap)tap()},stop(){gone=true;ts.forEach(clearTimeout);cancelAnimationFrame(raf);if(pl){pl.onended=pl.onerror=null;pl.pause()}document.removeEventListener('visibilitychange',hid);setTimeout(()=>{urls.forEach(u=>URL.revokeObjectURL(u));root.remove()},1300)}}}
/* the n oldest weeks, let go. The practice's own days stay */
function drop(id,J,n){const L=of(id,J).slice(0,n),keys=[];if(!L.length)return keys;
  if(id==='look'){let k=0;J.gals.forEach((G,i)=>{if(k<n&&G&&G.keys&&G.keys.length){k++;for(const q in G.shots){const s=G.shots[q];if(s&&s.id)keys.push(s.id);if(s&&s.voice)keys.push(s.voice.id)}J.gals[i]={seen:1}}})}
  else if(id==='rest'){L.forEach(w=>w.days.forEach(D=>D.a.forEach(p=>keys.push(p.id))));for(const k of ['hid','hear'])if(J[k])J[k]=J[k].filter(x=>!keys.includes(x.id))}
  else{const D=L[L.length-1].days,last=D[D.length-1].d;J.log=(J.log||[]).filter(x=>x.d>last);J.gone=last}
  return keys}
return {of,drop,draw}})();
