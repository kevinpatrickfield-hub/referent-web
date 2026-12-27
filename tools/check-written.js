// check-written (Dec 27): name, written. Each line dissolves as it's sent; at the end they come back one at a time, only a tap goes on,
// nothing brings one back, and what's unseen at the bell is gone. On its own page and inside a flow. With the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-written.js [copy]
const {chromium}=require('playwright');
const AT='http://localhost:8765/'+(process.argv[2]||'src')+'/home/practice.html?p=';let bad=0;
const ok=(n,v,x)=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+n+(v||x===undefined?'':'  '+JSON.stringify(x)))};
(async()=>{const b=await chromium.launch();
await Promise.all([['alone','name'],['in a flow','wonder&flow=note']].map(async([n,q])=>{
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage(),w=ms=>p.waitForTimeout(ms);
  p.on('pageerror',e=>{bad++;console.log('ERROR',n,e.message)});await p.addInitScript(()=>localStorage.setItem('referent-wonder-mode','write'));
  await p.goto(AT+q);await w(500);await p.evaluate(()=>{cur=clone(chosenP()||PRAC()[0]);unlock();begin()});await w(400);
  await p.locator('#wt').click();for(const t of ['one','two','three']){await p.keyboard.type(t);await p.keyboard.press('Enter')}
  ok(n+': the box is clear, and the lines dissolve',await p.evaluate(()=>!wt.value&&document.querySelectorAll('.wgone.out').length===3));
  await w(1700);ok(n+': and are gone',await p.evaluate(()=>!document.querySelector('.wgone')));
  await p.keyboard.type('four');await p.keyboard.press('Enter');await p.keyboard.type('five'); /* not sent: the bell takes it as it is */
  await p.evaluate(()=>{tEnd=Date.now()});await w(900);
  const see=()=>p.evaluate(()=>[$('wshow').textContent,getComputedStyle($('wshow')).opacity>.5,seq[idx].kind]);
  const a=await see();ok(n+': the first line',a[0]==='one'&&a[2]==='listen',a);await w(4000);const a2=await see();ok(n+': it stays until a tap',a2[0]==='one'&&a2[1],a2);
  await p.touchscreen.tap(60,250);await w(100);await p.touchscreen.tap(60,250);await w(2100);const s2=await see();ok(n+': a tap, the next; a quick second tap skips nothing',s2[0]==='two'&&s2[1],s2);
  for(const t of ['three','four','five','']){await p.touchscreen.tap(60,250);await w(2100);const s=await see();ok(n+': '+(t||'then nothing, and the time goes on'),s[0]===t&&s[2]==='listen',s)}
  await p.touchscreen.tap(60,250);await w(1500);ok(n+': a tap brings nothing back',(await see())[0]==='');
  await p.evaluate(()=>{writes=['x','y'];wShow()});await w(300);await p.evaluate(()=>{tEnd=Date.now()});await w(1200);
  ok(n+': unseen at the bell, gone',await p.evaluate(()=>seq[idx].kind==='quiet'&&!wOne&&!writes.length&&getComputedStyle($('wshow')).opacity<.1));
  ok(n+': nothing saved',await p.evaluate(()=>!JSON.stringify({...localStorage}).includes('three')));await c.close()}));
await b.close();console.log(bad?'FAILED: '+bad:'all well');process.exit(bad?1:0)})();
