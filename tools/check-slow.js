// check-slow (Dec 30): on a slow or broken connection no page may show before it's there. An empty frame is white on iPhone, though black in
// this browser, so this looks at the frame itself and not at its colour. With the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-slow.js
const COPY=process.argv[2]||'src/home',N=/^workshop/.test(COPY)?'referent-workshop':'referent-home',{chromium,devices}=require('playwright');
const URL0='http://localhost:8765/'+COPY+'/',PAGE={arrive:/arrive\.html/,begin:/begin\.html/,look:/look\.html/,rest:/rest\.html/,ask:/practice\.html\?p=wonder/,name:/practice\.html\?p=name/,witness:/practice\.html\?p=witness/,flow:/\/flow\/index\.html/,open:/\/open\.html/,dream:/\/dream\/index\.html/,orient:/orient\.html/};
const wait=ms=>new Promise(k=>setTimeout(k,ms));let ok=true;const say=(y,t)=>{console.log((y?'ok    ':'FAIL  ')+t);ok=ok&&y};
(async()=>{const b=await chromium.launch();
const fresh=async(route,ready=true)=>{const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>say(false,'an error: '+e.message));
  await c.addInitScript(([N])=>{if(window!==top)return;localStorage.setItem(N+'-vol','1');localStorage.setItem(N+'-research',JSON.stringify({asked:1}));localStorage.setItem(N,JSON.stringify({all:true,m49:1,m69:1}));
    window.BAD=[];const o=()=>{document.querySelectorAll('iframe.frame').forEach(f=>{let u='';try{u=f.contentDocument.URL}catch(e){u='broken'}if(+getComputedStyle(f).opacity>0&&(u==='about:blank'||u==='broken'))BAD.push(f.title)});requestAnimationFrame(o)};o()},[N]);
  if(route)await route(p);await p.goto(URL0,{waitUntil:'commit'});if(ready){await p.waitForFunction(()=>!document.documentElement.classList.contains('boot')&&!!window.referentGo);await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()})}return {c,p}};
const on=p=>p.evaluate(()=>[...document.querySelectorAll('iframe.frame.on')].map(f=>f.title.split('· ')[1]).join()),home=p=>p.evaluate(()=>+getComputedStyle(document.getElementById('home')).opacity>.9),bad=p=>p.evaluate(()=>BAD.length);
const go=(p,id)=>p.evaluate(id=>id==='orient'?document.getElementById('centre').dispatchEvent(new MouseEvent('click',{bubbles:true})):referentGo(id),id);
const late=(re,ms)=>p=>p.route(re,async r=>{await wait(ms);r.continue().catch(()=>{})});
await Promise.all([
  // each page takes 4 seconds to come: black, the way home, then the page; and home again
  ...Object.keys(PAGE).map(async id=>{const {c,p}=await fresh(late(PAGE[id],4000));await go(p,id);await wait(3300);const w=await on(p),out=await p.evaluate(()=>document.getElementById('out').classList.contains('on'));
    await p.waitForFunction(()=>document.querySelector('iframe.frame.on'),null,{timeout:15000}).catch(()=>{});await wait(900);const s=await on(p);await p.evaluate(()=>referentHome());await wait(1900);
    say(!w&&out&&s===id&&!await on(p)&&await home(p)&&!await bad(p),id+', slow: '+JSON.stringify({early:w,wayHome:out,then:s,blank:await bad(p)}));await c.close()}),
  // gone home before it came: it doesn't come in over home, and another opens
  (async()=>{const {c,p}=await fresh(late(PAGE.arrive,4000));await go(p,'arrive');await wait(2900);await p.click('#out');await wait(3000);const a=!await on(p)&&await home(p);await go(p,'begin');await wait(2000);say(a&&await on(p)==='begin','home before arrive came, then become');await c.close()})(),
  // another asked for while the first is on its way: only the second
  (async()=>{const {c,p}=await fresh(late(PAGE.arrive,3000));await go(p,'arrive');await wait(300);await go(p,'begin');await wait(5000);say(await on(p)==='begin','two in a row: only the last');await c.close()})(),
  // the first two tries fail
  (async()=>{let n=0;const {c,p}=await fresh(p=>p.route(PAGE.arrive,r=>n++<2?r.abort():r.continue()));await wait(1800);n=0;await go(p,'arrive');await wait(7500);say(await on(p)==='arrive'&&!await bad(p),'a page that fails is asked for again');await c.close()})(),
  // an update found late never reloads under a page they've opened; at home it does
  ...[true,false].map(async inside=>{let n=0,loads=0;const {c,p}=await fresh(async p=>{p.on('framenavigated',f=>{if(f===p.mainFrame())loads++});await p.route(/\?check=/,async r=>{n++;if(n>2)return r.continue();await wait(n===1?2500:300);r.fulfill({body:"const VERSION='9.99'",contentType:'text/html'}).catch(()=>{})})});
    if(inside)await go(p,'arrive');await wait(5500);say(inside?loads===1&&await on(p)==='arrive':loads===2,'an update found late, '+(inside?'in arrive: it waits':'at home: it loads'));await c.close()}),
]);
console.log(ok?'all well':'FAILED');await b.close();process.exit(ok?0:1)})();
