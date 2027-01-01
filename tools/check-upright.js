/* Checks that a phone on its side keeps the app upright (upright.js): each page looks the same on the glass turned either way, touches land where they're aimed,
   nothing is left behind once it's upright again, it can be opened on its side, and a computer's wide window is left alone.
     python3 -m http.server 8765 &   then   node tools/check-upright.js [src/home]      SHOTS=folder keeps pictures */
const COPY=process.argv[2]||'src/home',N=/^workshop/.test(COPY)?'referent-workshop':'referent-home',{chromium,devices}=require('playwright'),SHOTS=process.env.SHOTS;
const URL0='http://localhost:8765/'+COPY+'/',up={width:390,height:844},down={width:844,height:390};let bad=0;
const ok=(n,y,x)=>{console.log((y?'ok   ':'FAIL ')+n,y?'':JSON.stringify(x));if(!y)bad++},wait=ms=>new Promise(k=>setTimeout(k,ms));
(async()=>{const b=await chromium.launch();
const start=async(o,way)=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,viewport:up,screen:up,...o}),p=await c.newPage();p.on('pageerror',e=>ok('no page error',false,e.message));
  await c.addInitScript(N=>{if(window!==top||localStorage.getItem(N))return;localStorage.setItem(N+'-vol','1');localStorage.setItem(N+'-research',JSON.stringify({asked:1}));localStorage.setItem(N,JSON.stringify({all:true,ft:true,ftField:1,ftSprout:1,ftStart:'2026-12-28',opened:1,m377:1,m49:1,m69:1}))},N);
  if(way)await c.addInitScript(w=>Object.defineProperty(window,'orientation',{configurable:true,get:()=>innerWidth===innerHeight?0:w}),way); /* this browser opens a page saying it's upright, whatever its shape; an iPhone says which way it's turned */
  await p.goto(URL0);await p.waitForFunction(()=>!document.documentElement.classList.contains('boot')&&!!window.referentGo);await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()});await wait(4500);return p};
/* where everything is on the glass: the boxes of what shows, in the window's own (upright) terms, and the styles that hold them */
const boxes=p=>p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>!e.closest('svg')&&e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return [e.id||e.className||e.tagName,...[r.x,r.y,r.width,r.height].map(Math.round)].join(' ')}));
const diff=(a,z)=>{const A=new Set(a),Z=new Set(z);return [...a.filter(x=>!Z.has(x)),...z.filter(x=>!A.has(x))]};
const shot=async(p,n)=>SHOTS&&p.screenshot({path:`${SHOTS}/${n}.png`});
const tools=p=>{const turn=async v=>{await p.setViewportSize(v);await wait(500)};
const same=async n=>{const a=await boxes(p);await shot(p,n+'-up');await turn(down);const z=await boxes(p),d=diff(a,z);await shot(p,n+'-side');ok(n+': in the same place on its side ('+a.length+' boxes)',a.length>5&&!d.length,d.slice(0,8));return a};return {turn,same}};
const main=async()=>{const p=await start(),{turn,same}=tools(p);
/* a touch at a spot of the upright page, aimed on the turned glass (turned left: the page's top is at the left) */
const tap=(x,y)=>p.touchscreen.tap(y,390-x),mid=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},s);
const a0=await same('home');ok('it is turned',await p.evaluate(()=>/rotate/.test(document.body.style.transform)));
await tap(...await mid('.sign[data-id="arrive"]'));await wait(3500);ok('a touch on arrive opens it',await p.evaluate(()=>{const f=document.querySelector('iframe.frame.on');return !!f&&/arrive/.test(f.title)}));
const inner=await p.evaluate(()=>{const f=document.querySelector('iframe.frame.on');f.contentWindow.addEventListener('pointerdown',e=>{window.GOT=[e.clientX,e.clientY].map(Math.round)},true);return [f.contentWindow.innerWidth,f.contentWindow.innerHeight]});
ok('the practice keeps its upright size',inner.join()==='390,844',inner);await shot(p,'arrive-side');
await tap(120,300);await wait(200);const got=await p.evaluate(()=>window.GOT);ok('a touch inside it lands where aimed',got&&Math.abs(got[0]-120)<2&&Math.abs(got[1]-300)<2,got);
await p.evaluate(()=>window.referentHome());await wait(2000);await turn(up);
const left=await p.evaluate(()=>({t:document.body.style.transform,p:document.body.style.position,w:innerWidth}));ok('upright again, nothing left behind',!left.t&&!left.p&&left.w===390,left);
const gone=diff(a0,await boxes(p)).filter(x=>/^(centre|ftRow|ftInc|ftCup|ftField|sign|home|stage|wsTag|dev) /.test(x));ok('and home is where it was',!gone.length,gone);
};
/* each page on a fresh start, so nothing of the one before is still there */
const PAGES={cup:'#ftCup',field:'#ftField',incense:'#ftInc',wonder:'.sign[data-id="witness"]',flow:'.sign[data-id="flow"]'};
const page=async n=>{const p=await start(),{same}=tools(p);await p.evaluate(s=>document.querySelector(s).click(),PAGES[n]);await wait(n==='incense'?6500:4000);await same(n)};
const opened=async()=>{
for(const way of [90,-90]){const q=await start({viewport:down,screen:up},way);await shot(q,'opened-side'+way);const o=await q.evaluate(()=>[innerWidth,innerHeight,referentFit().W,/rotate/.test(document.body.style.transform)]);ok('opened on its side ('+way+'): upright',o[0]===390&&o[2]===390&&o[3],o);
const h=await q.evaluate(()=>{const e=document.querySelector('.sign[data-id="arrive"]').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]});await q.touchscreen.tap(...(way===90?[h[1],390-h[0]]:[844-h[1],h[0]]));await wait(2500);ok('and a touch opens arrive',await q.evaluate(()=>!!document.querySelector('iframe.frame.on')))}
const m=await start({...devices['Desktop Chrome'],viewport:{width:1280,height:700},screen:{width:1440,height:900}});ok('a computer is left alone',await m.evaluate(()=>!document.body.style.transform&&innerWidth===1280))};
await Promise.all([main(),opened(),...Object.keys(PAGES).map(page)]);
await b.close();console.log(bad?bad+' failed':'all well');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
