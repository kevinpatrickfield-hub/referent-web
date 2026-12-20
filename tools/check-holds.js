/* Checks that arrive's press and hold works inside the app, in the states where it has broken before.
   Run from the repo root, with Playwright installed:
     python3 -m http.server 8765 &   then   node tools/check-holds.js [http://localhost:8765]
   Each case holds with a real touch (not a mouse), at the centre and near the edges, and checks what happened.
   It exits 1 if any case fails. */
const {chromium,devices}=require('playwright');
const BASE=(process.argv[2]||'http://localhost:8765').replace(/\/$/,'');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

async function setup(b,home,arrive){
  const c=await b.newContext({...devices['iPhone 13']});const pg=await c.newPage();const cdp=await c.newCDPSession(pg);
  await pg.goto(BASE+'/home/');
  await pg.evaluate(([h,a])=>{localStorage.clear();localStorage.setItem('referent-home',JSON.stringify(h));
    localStorage.setItem('referent-home-research',JSON.stringify({asked:true}));localStorage.setItem('referent-home-vol','1');
    localStorage.setItem('referent-home-arrive',JSON.stringify(a))},[home,arrive]);
  await pg.reload();await pg.waitForTimeout(1200);
  await pg.evaluate(()=>{const h=document.getElementById('hint');if(h)h.remove()});
  await pg.tap('.sign[data-id=arrive]');await pg.waitForTimeout(2500);
  const f=pg.frames().filter(x=>x.url().includes('arrive.html')).pop();
  const touch=async(x,y,ms)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await pg.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const J=()=>f.evaluate(()=>JSON.parse(localStorage.getItem('referent-home-arrive')||'{}'));
  const sitting=()=>f.evaluate(()=>document.body.classList.contains('sitting'));
  return {c,touch,J,sitting};
}

(async()=>{
  const b=await chromium.launch();let bad=0;
  const ok=(name,pass)=>{console.log((pass?'ok   ':'FAIL ')+name);if(!pass)bad++};
  const T={all:true,tester:true,m49:1};
  for(const [x,y,where] of [[195,330,'centre'],[70,520,'lower left'],[320,140,'upper right']]){
    /* a fresh arrive, opened by a tester before its lesson: the slow hold begins the journey */
    {const s=await setup(b,T,{m61:true});await s.touch(x,y,6800);await new Promise(r=>setTimeout(r,16000));
      ok(`fresh, tester, ${where}: the hold begins a journey`,!!(await s.J()).start);await s.c.close()}
    /* mid-journey: the hold begins a sit, and holding again cancels it */
    {const s=await setup(b,T,{m61:true,seenHow:true,learned:true,start:today()});
      await s.touch(x,y,3500);await new Promise(r=>setTimeout(r,800));ok(`mid-journey, ${where}: the hold begins a sit`,await s.sitting());
      await s.touch(x,y,3500);await new Promise(r=>setTimeout(r,1500));ok(`mid-journey, ${where}: holding again cancels it`,!(await s.sitting()));
      await s.c.close()}
    /* a short touch does nothing */
    {const s=await setup(b,T,{m61:true,seenHow:true,learned:true,start:today()});
      await s.touch(x,y,600);await new Promise(r=>setTimeout(r,800));ok(`mid-journey, ${where}: a short touch does nothing`,!(await s.sitting()));await s.c.close()}
  }
  await b.close();console.log(bad?`${bad} failed`:'all passed');process.exit(bad?1:0);
})();
