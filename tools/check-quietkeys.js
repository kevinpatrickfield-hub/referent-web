// check-quietkeys (Dec 31): the app's own keyboard (src/home/quietkeys.js), with real touches: quick typing with two fingers down, a slide
// to the neighbour, delete held, a full line, done, the caret, done held for the phone's own keyboard and the globe back, and a computer, which never sees it. It can't show
// what an iPhone itself does with inputmode="none", so a change still needs a try on a real phone. With the site served on :8765:
//   python3 -m http.server 8765 &  node tools/check-quietkeys.js [copy]
const {chromium}=require('playwright');const COPY=process.argv[2]||'src/home';let bad=0;
const ok=(n,a,b)=>{const g=JSON.stringify(a)===JSON.stringify(b);if(!g)bad++;console.log(g?'  ':'**',n,g?'':JSON.stringify(a)+' not '+JSON.stringify(b))};
const page=async(b,o)=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('** err',e.message)});
 await p.route('**/quiet-test.html',r=>r.fulfill({contentType:'text/html',body:'<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#000"><input id="t" maxlength="12"><input id="u"><input id="w1"><textarea id="n1"></textarea>'}));
 await p.goto('http://localhost:8765/'+COPY+'/quiet-test.html');await p.addScriptTag({url:'quietkeys.js'});
 await p.evaluate(()=>{window.D=0;t.addEventListener('keydown',e=>{if(e.key==='Enter')D++});referentQuiet('#t,#u');referentQuiet('#w1',{word:1});referentQuiet('#n1',{done:0})});return p};
(async()=>{const b=await chromium.launch();
 for(const w of [320,375,430]){console.log(w+' wide');const p=await page(b,{viewport:{width:w,height:700},hasTouch:true,isMobile:true}),cdp=await p.context().newCDPSession(p);
  const at=async k=>{const r=await p.locator(`#qk [data-k="${k}"]:visible`).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}};
  const T=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts}),tap=async k=>{await T('touchStart',{...await at(k),id:1});await T('touchEnd')};
  const val=()=>p.evaluate(()=>t.value),type=async s=>{for(const k of s)await tap(k)};
  ok('away until the line is touched',await p.locator('#qk').count(),0);
  await p.locator('#t').tap();await p.waitForTimeout(1200);
  ok('the phone is asked for no keyboard',await p.evaluate(()=>t.getAttribute('inputmode')),'none');
  ok('every key is on the screen',await p.evaluate(()=>[...document.querySelectorAll('#qk button')].filter(k=>k.offsetWidth).every(k=>{const r=k.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=44&&r.width>=30})),true);
  ok('the page knows the room',await p.evaluate(()=>document.documentElement.classList.contains('keys')&&parseFloat(document.documentElement.style.getPropertyValue('--kb'))===qk.offsetHeight),true);
  await type('quiet');ok('typing',await val(),'quiet');ok('delete is wide, after m',await p.evaluate(()=>{const r=k=>document.querySelector(`#qk [data-k="${k}"]`).getBoundingClientRect();return Math.abs(r('back').top-r('m').top)<1&&r('back').left>=r('m').right-1&&r('back').width>1.4*r('m').width}),true);
  const a=await at('a'),l=await at('l');await T('touchStart',{...a,id:1});await T('touchStart',{...a,id:1},{...l,id:2});await T('touchEnd',{...l,id:2});await T('touchEnd');ok('two fingers at once',await val(),'quietal');
  await T('touchStart',{...await at('g'),id:1});await T('touchMove',{...await at('h'),id:1});await T('touchEnd');ok('a slide to the neighbour',await val(),'quietalh');
  const g=await at('a');await T('touchStart',{x:Math.max(1,g.x-24),y:g.y,id:1});await T('touchEnd');ok('beside a key is the key',await val(),'quietalha');
  {const q=await at('t');await T('touchStart',{x:q.x,y:q.y-34,id:1});await T('touchEnd');ok('just above the keys isn’t done',await p.evaluate(()=>D),0);if((await val()).endsWith('t'))await tap('back')}
  await tap(' ');ok('space',await val(),'quietalha ');await tap('back');
  await type('bcdefg');ok('stops at the line’s length',await val(),'quietalhabcd');
  await p.evaluate(()=>t.setSelectionRange(5,5));await tap('back');await tap('s');ok('writes at the caret',await val(),'quiesalhabcd');
  await p.evaluate(()=>t.setSelectionRange(12,12));await T('touchStart',{...await at('back'),id:1});await p.waitForTimeout(1900);await T('touchEnd');ok('delete, held',await val(),'');
  ok('the line keeps the focus',await p.evaluate(()=>document.activeElement.id),'t');
  await tap('done');ok('done is the return key, even empty',await p.evaluate(()=>D),1);
  await p.keyboard.type('Real');ok('a joined keyboard still types',await val(),'Real');
  await T('touchStart',{...await at('done'),id:1});await p.waitForTimeout(1300);await T('touchEnd');await p.waitForTimeout(300);ok('a held done isn’t done',await p.evaluate(()=>D),1);ok('it asks for the phone’s own',await p.evaluate(()=>[t.getAttribute('inputmode'),document.activeElement.id,qk.classList.contains('on'),localStorage.getItem(Object.keys(localStorage)[0])]),[null,'t',false,'phone']);
  await p.evaluate(()=>{const e=document.documentElement;e.classList.add('keys');e.style.setProperty('--kb','300px')});await p.waitForTimeout(400);
  await p.locator('#qkB').tap();ok('and back',await p.evaluate(()=>[t.getAttribute('inputmode'),qk.classList.contains('on')]),['none',true]);
  await p.evaluate(()=>{const e=document.documentElement;e.classList.remove('keys');e.style.removeProperty('--kb')});await p.waitForTimeout(50);ok('home clearing its own room leaves this one',await p.evaluate(()=>document.documentElement.classList.contains('keys')),true);
  await p.evaluate(()=>{t.value='';D=0});const vis=k=>p.locator(`#qk [data-k="${k}"]`).isVisible();
  await tap('123');await tap('7');await tap('123');await tap(' ');await tap('a');await tap('.');ok('numbers, back to letters, and a period',await val(),'7 a.');
  await T('touchStart',{...await at(' '),id:1});await p.waitForTimeout(1300);await T('touchEnd');ok('a held space bar asks for the phone’s own, and writes nothing',await p.evaluate(()=>[t.value,t.getAttribute('inputmode'),u.getAttribute('inputmode')]),['7 a.',null,null]);
  await p.evaluate(()=>document.documentElement.classList.add('keys'));await p.waitForTimeout(400);await p.locator('#qkB').tap();
  await tap('123');await p.evaluate(()=>w1.focus());await p.waitForTimeout(300);ok('one word: letters, no numbers, no period, and done',[await vis('q'),await vis('123'),await vis('.'),await vis('done')],[true,false,false,true]);
  await p.evaluate(()=>n1.focus());await p.waitForTimeout(300);ok('a page with its own done',[await vis('done'),await vis('123')],[false,true]);
  await p.evaluate(()=>u.focus());await p.waitForTimeout(300);await tap('b');ok('the next line, keys still up',await p.evaluate(()=>u.value),'b');
  await p.evaluate(()=>u.blur());await p.waitForTimeout(600);ok('gone after',await p.evaluate(()=>[getComputedStyle(qk).visibility,document.documentElement.className,document.documentElement.style.getPropertyValue('--kr')]),['hidden','','']);
  await p.context().close()}
 console.log('a computer');{const p=await page(b,{viewport:{width:1280,height:800}});await p.click('#t');await p.keyboard.type('hello');ok('its own keyboard, and no other',await p.evaluate(()=>[t.value,t.getAttribute('inputmode'),!!document.getElementById('qk')]),['hello',null,false])}
 await b.close();console.log(bad?'FAILED: '+bad:'the quiet keys work');process.exit(bad?1:0)})();
