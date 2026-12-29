// check-flash (Dec 22): fails if a sudden bright or dark jump shows between two frames, through the end of a first arrive
// and the way home, and opening and closing each practice. Run before each release, with the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-flash.js
// It compares the mean brightness of the whole screen frame to frame (about 30 a second); a fade changes it a little each
// frame, a flash all at once.
const COPY=process.argv[2]||'src/home'; /* the copy to check: src/home by default (new work); home for the field copy before a promotion */
const N=/^workshop/.test(COPY)?'referent-workshop':'referent-home'; /* the workshop keeps its own storage: without this it was checked as a new phone (Dec 27) */
const {chromium,devices}=require('playwright');let p;
const JUMP=0.7,BLIP=0.3,CUT=1.4; // the largest change in mean brightness (0-255) allowed between two frames; and a blip: up then down again (or down then up), each more than BLIP, within two frames.
// A fade from a bright page can pass JUMP at its steepest (the field test's arrive, leaving for home: 0.6 to 0.8 a frame, smooth all the way), so one over JUMP only counts
// if the frames on both sides change less than half as much; one over CUT always counts (Dec 27)
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mean=async()=>{const buf=await p.screenshot({type:'png'});return p.evaluate(async b64=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
  const cv=new OffscreenCanvas(im.width,im.height),x=cv.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data;let s=0;for(let i=0;i<d.length;i+=4)s+=(d[i]+d[i+1]+d[i+2])/3;return s/(d.length/4)},buf.toString('base64'))};
const watch=async(name,ms)=>{const t0=Date.now(),v=[];while(Date.now()-t0<ms){try{v.push([Date.now()-t0,await mean()])}catch(e){}} /* a frame mid-navigation is skipped */let bad='';
  for(let i=1;i<v.length&&!bad;i++){const d=(v[i][1]-v[i-1][1])*Math.min(1,40/Math.max(1,v[i][0]-v[i-1][0])); /* per 40 ms: a slow screenshot spans more of a fade */const near=k=>k<1||k>=v.length?0:Math.max(0,Math.sign(d)*(v[k][1]-v[k-1][1])*Math.min(1,40/Math.max(1,v[k][0]-v[k-1][0])));if(Math.abs(d)>CUT||Math.abs(d)>JUMP&&Math.max(near(i-1),near(i+1))<Math.abs(d)/2)bad='a jump of '+d.toFixed(2)+' at '+v[i][0]+' ms';
    for(let j=i+1;j<=i+2&&j<v.length&&!bad;j++){const e=v[j][1]-v[j-1][1];if(Math.abs(d)>BLIP&&Math.abs(e)>BLIP&&Math.sign(d)!==Math.sign(e))bad='a blip at '+v[i][0]+' ms'}}
  console.log((bad?'FLASH ':'ok    ')+name+(bad?' ('+bad+')':''));return !bad};
await p.goto('http://localhost:8765/'+COPY+'/');
await p.evaluate(N=>{localStorage.clear();localStorage.setItem(N+'-vol','1');localStorage.setItem(N+'-research',JSON.stringify({asked:1}));
  localStorage.setItem(N+'-seen-what','0');localStorage.setItem(N+'-seen-arrive','0');localStorage.setItem(N,JSON.stringify({tester:true,all:false,m49:1,m69:1}))},N);
await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()});await p.waitForTimeout(800);
const cdp=await c.newCDPSession(p);let ok=true;const ONLY=process.argv[3]; /* 'wonder': its page alone */
if(!ONLY){
// the first arrive: a 10-second sit (tester), its end, and home
await p.evaluate(()=>referentGo('arrive'));ok=await watch('home → arrive',2500)&&ok;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:285}]});await p.waitForTimeout(3600);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
ok=await watch('the sit begins',4000)&&ok;await p.waitForTimeout(2000);ok=await watch('the first sit ends',9000)&&ok;
await p.evaluate(()=>referentHome());ok=await watch('arrive → home',3000)&&ok;
}
// every practice in and out, with everything open
await p.evaluate(N=>{const h=JSON.parse(localStorage.getItem(N));h.all=true;localStorage.setItem(N,JSON.stringify(h))},N);await p.reload();await p.waitForTimeout(2500);
await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()});await p.waitForTimeout(800);
if(!ONLY)for(const id of ['begin','look','rest','ask','witness','flow','open','dream']){await p.evaluate(id=>referentGo(id),id);ok=await watch('home → '+id,2500)&&ok;await p.evaluate(()=>referentHome());ok=await watch(id+' → home',2500)&&ok}
// wonder's page: held until its practice starts, ended, and back to its page (Dec 29)
await p.evaluate(()=>{localStorage.setItem('referent-home-meet',JSON.stringify({prac:'gaze',who:'solo'}));referentFieldGo('witness')});ok=await watch('home → wonder',3000)&&ok;
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:90,y:200}]});ok=await watch('wonder, held, starts',7000)&&ok;await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
{const f=p.frames().find(f=>f.url().includes('practice.html?p=witness')),on=!!f&&await f.evaluate(()=>running);console.log((on?'ok    ':'FAIL  ')+'wonder: the hold started it');ok=on&&ok;if(on)await f.evaluate(()=>stopAll())}ok=await watch('its end → wonder',3000)&&ok;await p.evaluate(()=>referentHome());ok=await watch('wonder → home',2500)&&ok;
// opening the app (Kevin, Dec 22: two screens flashed on opening): someone new, someone returning, and an update waiting
if(!ONLY)for(const w of ['new','returning','update']){const c2=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));
  await q.goto('http://localhost:8765/'+COPY+'/');await q.evaluate(([w,N])=>{localStorage.clear();if(w!=='new'){localStorage.setItem(N+'-research',JSON.stringify({asked:1}));localStorage.setItem(N+'-seen-what','0');localStorage.setItem(N,JSON.stringify({all:true}))}},[w,N]);
  if(w==='update'){let n=0;await q.route(/\?check=/,r=>r.fulfill({body:n++?"":"const VERSION='9.99'",contentType:'text/html'}))}
  await q.goto('about:blank');const P=p;p=q;q.goto('http://localhost:8765/'+COPY+'/',{waitUntil:'commit'}).catch(()=>{});ok=await watch('opening, '+w,3500)&&ok;p=P;await c2.close()}
console.log(ok&&!errs.length?'no flashes':'FAILED',errs);await b.close();process.exit(ok&&!errs.length?0:1)})();
