/* make a flow (Kevin, Dec 26: "I just wonder how you create a new box"). The page after the last flow is a dashed box with a plus: touch it and
   the signs open; touch a sign and it's in the chain, and the dashed box is last again. Every flow's page also has change: on one of ours it
   makes a copy, so ours stays as it is, and on your own it changes that one. Everything is kept as it's made; done goes to the flow's own page.
   A reading is as long as it is; you choose which from a list (Kevin, Jan 1).
   Arrive, become, know and open can be longer or shorter. A wonder added here is always 30 minutes (Kevin, Dec 26); you choose which.
   How flows are kept, and how they run, is in index.html (st.mine, mineIn) */
const MK_SIGNS=[['arrive',3],['become',7],['notice',3,{k:3}],['know',20],['wonder',30,{w:'name',ft:1}],['open',5],['cup',0,{r:'attar'}]]; /* the six and the cup, a reading (Kevin, Dec 31), and how long each is when it's added */
const MK_MIN=[1,2,3,4,5,6,7,8,9,10,12,15,20,25,30,40,50,60]; /* what minus and plus step through */
const MK_WON=['name','speak','pour','drift','ask'],MK_TWO=['gaze','name','speak']; /* follow is out of wonder for now (witness.js, OUT); a flow that has it keeps it */ /* which wonders can be chosen; with two people, meet's own (MEET) */
let D=null,on_=null,uidB=0; /* D: the flow on the page, {id,n,two,b}; on_: the chosen box, 'add' for the dashed one, or nothing */
const els=new Map();
const uid_=x=>(Object.defineProperty(x,'u',{value:++uidB,configurable:true}),x);
/* no two flows with one name: ours have rules by name, and a row of the same names says nothing */
const nameFree=(n,id)=>{const has=t=>FLOWS.some((f,i)=>f&&i!==id&&f.n===t);let t=n,k=2;while(has(t))t=n+' '+k++;return t};
function mkOpen(i,add){ /* i: the flow it starts from; nothing, for a new one */
  const f=i==null?null:FLOWS[i];
  if(!f)D={id:null,n:'',b:[]};
  else if(f.mine){const r=st.mine.find(r=>r.id===i);D={id:i,n:r.n,two:f.two,b:f.b.map(x=>uid_(JSON.parse(JSON.stringify(x))))}}
  else{const {b}=blocks(f,0,0),L=shown(f,b,labels(f,b));
    D={id:null,src:i,n:f.n,two:f.two||0,b:b.map((x,j)=>{const o={...(x[2]||{})};if(x[0]==='wonder'||x[0]==='witness'){o.w=L[j];if(!f.full||f.n==='wave'||f.n==='clear'&&o.w!=='pour')o.pl=1}else if(x[0]==='become'){const w=doing(x,f.bn);delete o.wd;if(w!==TEND)o.lab=w;else delete o.lab}return uid_([x[0],x[1],o])})}}
  on_=add?'add':null;els.forEach(e=>e.remove());els.clear();$('mkN').value=D.n;$('mkO').dataset.k='';mkDraw();show('make')}
/* kept as it's made. A copy nobody changed isn't kept, nor a flow with nothing in it */
function mkKeep(){if(!D.b.length)return;
  if(D.id==null){D.id=Math.max(MINE0,st.mid||0);st.mid=D.id+1;st.mine.push({id:D.id})}
  const r=st.mine.find(r=>r.id===D.id);r.n=nameFree(D.n.trim()||'mine',D.id);if(D.src!=null&&D.n===FLOWS[D.src].n)$('mkN').value=D.n=r.n; /* now it's a copy: wave becomes wave 2 */r.two=D.two?1:0;r.b=D.b.map(x=>[...x]);mineIn(r);st.cur=D.id;save()}
function mkDrop(id){st.mine=st.mine.filter(r=>r.id!==id);const k=ORDER.indexOf(id);if(k>=0)ORDER.splice(k,1);delete FLOWS[id];delete st.pick[id];
  if(st.arm&&st.arm.f===id)st.arm=null;if(st.day&&st.day.f===id)st.day=null;if(st.cur===id)st.cur=ORDER[Math.min(k,ORDER.length-1)];save()}
function makeDone(){if(!D)return;if(rdThen){rdShut();return} /* with the readings open, done only closes them */$('mkN').blur();if(D.id!=null&&!D.b.length)mkDrop(D.id);const none=D.id==null&&!D.b.length;D=null;on_=null;
  if(none)show('last');else{room();show('page');countdown()}}
/* ---- the page. o: where everything goes, from the room there is; nothing moves when the choices below change */
const px=v=>v.toFixed(1)+'px';
function mkRoom(){const cs=getComputedStyle($('name')),W=innerWidth,H=innerHeight,pr=document.createElement('i');pr.style.cssText='position:absolute;padding:var(--st) 0 var(--sb)';document.body.appendChild(pr);
  const p=getComputedStyle(pr),t=parseFloat(p.paddingTop)||0,b=parseFloat(p.paddingBottom)||0;pr.remove();
  const x=Math.max(22,(W-430)/2),oh=Math.max(148,Math.min(190,H*.225)),oy=H-b-50-oh,ty=Math.max(t+12,H*.1);return {W,H,x,w:W-2*x,ty,cy:ty+48,ch:oy-26-(ty+48),ly:oy-19,oy,oh}}
function mkDraw(){const o=mkRoom(),add=D.b.length<MAXB,n=D.b.length+(add?1:0),cols=n<2?2:n<5?2:n<10?3:n<17&&add?4:5,gap=cols>3?9:14,rows=Math.ceil(n/cols),
    bw=(o.w-(cols-1)*gap)/cols,bh=Math.min(cols<3?bw*1.14:cols<4?bw*1.24:bw*1.7,(o.ch-(rows-1)*gap)/rows),top=o.cy+(o.ch-rows*bh-(rows-1)*gap)/2,fs=Math.min(cols<4?14.5:cols<5?12.5:11.5,bh*.15);
  const S_=(e,q)=>Object.entries(q).forEach(([k,v])=>k[0]==='-'?e.style.setProperty(k,v):e.style[k]=v);
  S_($('mkN'),{left:px(o.x+4),top:px(o.ty),width:px(o.w-90)});S_($('mkT'),{right:px(o.x+4),top:px(o.ty)});S_($('mkL'),{left:px(o.x),width:px(o.w),top:px(o.ly)});S_($('mkO'),{top:px(o.oy),height:px(o.oh)});
  $('mkT').textContent=D.b.length?len(total(D.b)):'';
  const live=new Set(),L=[...D.b,...(add?['add']:[])];
  L.forEach((x,i)=>{const key=x==='add'?x:x.u;live.add(key);let e=els.get(key);const fresh=!e;
    if(fresh){e=document.createElement('button');e.className='bx new'+(x==='add'?' add':'');if(x==='add'){e.setAttribute('aria-label','add a practice');e.innerHTML=DASH+'<span class="pl"></span>'}
      e.onclick=()=>{mkBlur();on_=on_===key?null:key;mkDraw()};els.set(key,e)}
    const r=Math.floor(i/cols),c=i%cols,k=r===rows-1?n-r*cols:cols,x0=n<2?o.x+(o.w-bw)/2:o.x; /* every row from the left, in the same columns (Kevin, Dec 26) */
    S_(e,{left:px(x0+c*(bw+gap)),top:px(top+r*(bh+gap)),width:px(bw),height:px(bh),'--fs':px(fs),'--sw':(100*Math.min(bw*.74,(bh-fs*3.3)*1.02)/bw).toFixed(1)+'%','--sy':((bh-fs*2.9)/2/bh*100+1).toFixed(1)+'%',
      '--r':i===n-1?0:px(c<k-1?gap-2.6:gap*.55),'--l':c===0&&i?px(gap*.55):0});
    e.classList.toggle('on',on_===key);e.setAttribute('aria-pressed',String(on_===key));
    if(x!=='add'){const q=on_===key||!on_,lab=x[0]==='become'?doing(x):x[0]==='cup'?reader(x):x[2]&&(x[2].w||x[2].lab)||'',h=sv(signOf(x[0]),q?INK:'#c9b698')+`<b>${esc(lab)}</b><i>${x[1]?x[1]+'m':'1 instant'}</i>`,sig=[x[0],lab,x[1],q].join();if(e.dataset.s!==sig){e.dataset.s=sig;e.innerHTML=h;e.setAttribute('aria-label',[x[0],lab,x[1]?x[1]+' minutes':'1 instant'].filter(Boolean).join(', '))}}
    if(e.parentNode!==$('mkC')||$('mkC').children[i]!==e)$('mkC').insertBefore(e,$('mkC').children[i]||null)});
  els.forEach((e,k)=>{if(!live.has(k)){e.remove();els.delete(k)}});
  /* the time: one thin line, always as wide as the page, shared out by the minutes */
  const T=$('mkL');while(T.children.length>D.b.length)T.lastChild.remove();while(T.children.length<D.b.length)T.appendChild(document.createElement('span'));
  D.b.forEach((x,i)=>{const e=T.children[i];e.style.flexGrow=x[1]||'';e.className=(x[1]?'':'z')+(x.u===on_?' on':'')});
  mkOpts(o)}
const DASH='<svg class="dash" aria-hidden="true"><rect/></svg>',ARW=d=>`<svg viewBox="-10 -7 20 14" aria-hidden="true"><path d="M${-d*8} 0H${d*8}M${d*2} -5.5L${d*8} 0L${d*2} 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* below the line: the six signs, the chosen box's choices, or, with nothing chosen, only a way to let the flow go */
function mkOpts(o){const O=$('mkO'),i=D.b.findIndex(x=>x.u===on_),x=D.b[i];let h='',k='';
  if(on_==='add'){k='add';O.style.setProperty('--ts',px(Math.min(62,o.oh/2-32,innerWidth/4-22)));h='<div class="tray">'+MK_SIGNS.map(([n],j)=>`<button data-add="${j}">${sv(signOf(n),INK)}${n==='cup'?'reading':n}</button>`).join('')+'</div>'}
  else if(x){k='b'+x.u;const won=x[0]==='wonder'||x[0]==='witness',W=won?(D.two?MK_TWO:MK_WON):[];
    if(won)h=`<div class="ro wh_">${(W.includes(x[2].w)?W:[...W,x[2].w]).map(w=>`<button data-w="${w}" class="${w===x[2].w?'on':''}"><span>${w}</span></button>`).join('')}</div>`; /* one from an older flow that isn't offered any more, dissolve's gaze or echo, stays until it's changed */
    else if(x[0]==='notice')h='<div class="ro len"></div>';
    else if(x[0]==='cup')h=`<div class="ro wd rd_"><button data-rl="1" aria-label="${esc(referentReadings.get(x[2].r).t)}. choose another reading"><span>${esc(referentReadings.get(x[2].r).t)}</span></button></div>`;
    else h=`<div class="ro len"><button data-m="-1" aria-label="shorter"${x[1]<=MK_MIN[0]?' disabled':''}>−</button><span>${x[1]}m</span><button data-m="1" aria-label="longer"${x[1]>=MK_MIN[MK_MIN.length-1]?' disabled':''}>+</button></div>`;
    if(x[0]==='become')h=`<div class="ro wd"><button data-wd="1" aria-label="${esc(doing(x))}. change what you do"><span>${esc(doing(x))}</span></button></div>`+h;
    h+=`<div class="ro ac"><button data-go="-1" aria-label="earlier"${i?'':' disabled'}>${ARW(-1)}</button><button data-go="1" aria-label="later"${i<D.b.length-1?'':' disabled'}>${ARW(1)}</button><button class="rm" data-rm="1">remove</button></div>`}
  else if(on_==='del'){k='del';h='<div class="ro ac"><button data-yes="1" style="color:var(--ink)">delete it</button><button class="rm" data-keep="1">keep it</button></div>'}
  else if(D.id!=null){k='none';h='<div class="ro ac"><button data-del="1">delete</button></div>'}
  O.innerHTML=h;const was=O.dataset.k;O.dataset.k=k;O.classList.toggle('in',was!==k)}
/* the readings, to choose one: the whole page is the list. Touch beside it and nothing changes. rdAsk(the one it is now, then) */
let rdThen=null;$('make').insertAdjacentHTML('beforeend','<div id="mkR" role="dialog" aria-label="readings"></div>');
function rdAsk(r,then){rdThen=then;$('mkR').innerHTML=referentReadings.LIST.map(x=>`<button data-id="${x.id}"${x.id===r?' class="on" aria-current="true"':''}><span><b>${esc(x.t)}</b><i>#${x.n} · ${esc(x.by)}</i></span><i>${referentReadings.mins(x.id)}m</i></button>`).join('');$('make').classList.add('rl_')}
const rdShut=()=>{rdThen=null;$('make').classList.remove('rl_')};
$('mkR').onclick=e=>{const b=e.target.closest('button'),f=rdThen;rdShut();if(b&&f&&D)f(b.dataset.id)};
const mkBlur=()=>{if(document.activeElement===$('mkN'))$('mkN').blur()};
$('mkO').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled||!D)return;const d=t.dataset,i=D.b.findIndex(x=>x.u===on_),x=D.b[i];mkBlur();
  if(d.add){if(D.b.length>=MAXB)return;const [n,m,q]=MK_SIGNS[+d.add],b=uid_([n,m,{...(q||{})}]);if(n==='cup'){rdAsk('',r=>{if(D.b.length>=MAXB)return;b[2].r=r;b[1]=referentReadings.mins(r);D.b.push(b);on_=b.u;mkKeep();mkDraw()});return}if(n==='wonder'&&D.two)b[2]={w:'speak'};D.b.push(b);on_=b.u}
  else if(d.wd){wdAsk(doing(x),w=>{if(!D)return;if(w)x[2].lab=w;else delete x[2].lab;
    if(D.id==null&&D.src!=null){const p=pick(D.src);(p.wd=p.wd||{})[D.b.filter(y=>y[0]==='become').indexOf(x)]=w;save()} /* only a word: it's kept with the flow itself, and no copy is made */
    else mkKeep();mkDraw()});return}
  else if(d.w){if(d.w!==x[2].w){x[2]=D.two?{w:d.w}:{w:d.w,ft:1};x[1]=30}}
  else if(d.rl){rdAsk(x[2].r,r=>{x[2].r=r;x[1]=referentReadings.mins(r);mkKeep();mkDraw()});return}
  else if(d.m)x[1]=+d.m>0?MK_MIN.find(v=>v>x[1])||x[1]:[...MK_MIN].reverse().find(v=>v<x[1])||x[1];
  else if(d.go){const j=i+ +d.go;if(j<0||j>=D.b.length)return;D.b.splice(i,1);D.b.splice(j,0,x)}
  else if(d.rm){D.b.splice(i,1);on_=D.b.length?null:'add'}
  else if(d.del){on_='del';mkDraw();return}
  else if(d.keep){on_=null;mkDraw();return}
  else if(d.yes){mkDrop(D.id);D=null;on_=null;room();show('page');countdown();return}
  mkKeep();mkDraw()};
$('mkN').oninput=()=>{D.n=$('mkN').value;mkKeep()};
$('mkN').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('mkN').blur()}};
$('mkN').onblur=()=>{if(D&&D.id!=null&&D.n.trim())$('mkN').value=D.n=FLOWS[D.id].n}; /* as it's kept: wave becomes wave 2 */
/* ---- the last page, and change ---- */
$('lnew').insertAdjacentHTML('afterbegin',DASH);
$('lnew').onclick=$('lnm').onclick=()=>mkOpen(null,true);
$('lprv').onclick=()=>{room();show('page');countdown()};
$('chg').onclick=()=>{if(!running&&!armed())mkOpen(cur)};
{let x0=null,y0=0;const l=$('last');l.style.touchAction='none';l.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});l.addEventListener('pointercancel',()=>{x0=null});
 l.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;if(dx>45&&dx>1.5*Math.abs(e.clientY-y0))$('lprv').onclick();x0=null})}
/* the dashed box stands in the middle of the room above its name */
function lastLay(){const e=$('lnew'),w=Math.min(166,innerWidth*.43),h=w*1.14,ny=$('lnm').offsetTop||innerHeight*.66;e.style.cssText=`left:${px((innerWidth-w)/2)};top:${px((ny*1.06-h)/2+10)};width:${px(w)};height:${px(h)}`}
const mkFit=()=>{lastLay();if(D&&!document.documentElement.classList.contains('keys'))mkDraw()};
addEventListener('resize',()=>setTimeout(mkFit,120));lastLay();setTimeout(lastLay,400);
