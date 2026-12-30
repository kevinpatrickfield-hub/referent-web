/* Checks home's wheel (4.68): every sign is open in the workshop, a fresh phone or one from before; "start over" and "all open, real time" off go back to opening
   week by week; the field copy keeps its own schedule; a sign changes when it's done for the day and opens again the next, complete or not, and origin's arms never light.
   Run from the repo root, with Playwright installed:
     python3 -m http.server 8765 &   then   node tools/check-wheel.js [http://localhost:8765]
   Set SHOTS to a folder to keep pictures. It exits 1 if anything fails. */
const {chromium,devices}=require('playwright');const BASE=(process.argv[2]||'http://localhost:8765').replace(/\/$/,''),SHOTS=process.env.SHOTS;let bad=0;
const ok=(n,p,x)=>{console.log((p?'ok   ':'FAIL ')+n,p?'':JSON.stringify(x));if(!p)bad++};
const day=n=>{const t=new Date();t.setDate(t.getDate()+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
const run=(from,to,f)=>Object.fromEntries(Array.from({length:to-from+1},(_,i)=>[day(from+i),f()]));
/* saved progress: the four daily practices for these days, n of wonder's practices, n whole flows */
const saved=(N,from,to,n)=>({[N+'-ft-arrive']:{from3:'2020-01-01',start:day(-40),sits:run(from,to,()=>[1,2,3])},[N+'-begin']:{lists:run(from,to,()=>[{d:1},{d:1}])},[N+'-ft-look']:{shots:run(from,to,()=>1)},
  [N+'-ft-rest']:{m:run(from,to,()=>12)},[N+'-witness']:{done:Object.fromEntries(['gaze','stream','drift','ask1','echo'].slice(0,n).map(k=>[k,1]))},[N==='referent-home'?'referent-flow-1':N+'-flow-1']:{whole:n}});
const BASEH={m377:1,m49:1,m69:1,opened:1,ft:true,ftField:1,ftSprout:1,ftStart:day(0),darkOn:day(0)};
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage();p.on('pageerror',e=>ok('no page error',false,e.message));
let N;const load=async(copy,h,data)=>{N=copy==='src/home'?'referent-home':'referent-workshop',u=BASE+'/'+copy+'/';await p.goto(u);await p.evaluate(([N,h,d])=>{localStorage.clear();localStorage.setItem(N+'-vol','1');if(h)localStorage.setItem(N,JSON.stringify(h));for(const k in d)localStorage.setItem(k,JSON.stringify(d[k]))},[N,h,data||{}]);
  await p.goto(u);await p.waitForTimeout(1500);await p.evaluate(()=>{const h=document.getElementById('hint');if(h&&!h.hidden)h.click()});await p.waitForTimeout(3500)};
const tap=async(id)=>{await p.evaluate(id=>document.getElementById(id).click(),id);await p.waitForTimeout(1500)};
const W='workshop/home',look=()=>p.evaluate(N=>({dim:[...document.querySelectorAll('.sign.dim')].map(x=>x.dataset.id),today:[...document.querySelectorAll('.sign.today')].map(x=>x.dataset.id),
  lines:[...new Set([...document.querySelectorAll('#centre path')].map(x=>x.getAttribute('stroke')||x.getAttribute('fill')))],row:['ftInc','ftCup'].filter(k=>document.getElementById(k).classList.contains('dim')),...(({open,tester})=>({open:open||'',tester:!!tester}))(JSON.parse(localStorage.getItem(N)))}),N);
const ARMS=['rgb(101,89,74)','rgb(165,148,122)'];const shot=n=>SHOTS&&p.screenshot({path:`${SHOTS}/${n}.png`});const eq=(a,x)=>JSON.stringify(a)===JSON.stringify(x);let s;
await load(W,null);s=await look();ok('fresh workshop: all open, at home, real time',!s.dim.length&&!s.row.length&&!s.open&&!s.tester,s);await shot('fresh');
await load(W,{...BASEH,all:false,tester:false},saved('referent-workshop',-3,-1,0));s=await look();ok('a workshop from before: all open',!s.dim.length&&!s.row.length,s);await shot('open');
await load(W,{...BASEH,all:false},saved('referent-workshop',-3,0,2));s=await look();ok('done today: four signs change',s.today.length===4&&eq(s.lines,ARMS),s);await shot('today');
await load(W,{...BASEH,all:false},saved('referent-workshop',-8,-1,5));s=await look();ok('complete, not yet done today: open, no arm lights',!s.today.length&&eq(s.lines,ARMS),s);await shot('complete-open');
await load(W,{...BASEH,all:false},saved('referent-workshop',-8,0,5));s=await look();ok('complete, and done today: closed, no arm lights',s.today.length===4&&eq(s.lines,ARMS),s);
ok('wonder is full, and flow is its plain wave',await p.evaluate(()=>[['witness','witness'],['flow','flow']].every(([k,n])=>{const t=document.createElement('div');t.innerHTML='<svg>'+referentSign.prog(n,'#f4dfba',1)+'</svg>';return document.querySelector(`.sign[data-id="${k}"] .five`).innerHTML===t.firstChild.innerHTML})));await shot('complete-done');
await tap('tReal');s=await look();ok('all open off: by the week again',s.dim.includes('begin')&&!s.dim.includes('arrive'),s);
await p.reload();await p.waitForTimeout(2500);s=await look();ok('and it stays so when reopened',s.dim.includes('begin'),s);
await tap('tReal');s=await look();ok('all open on',!s.dim.length&&!s.tester,s);
await tap('tDev');await tap('tDev');s=await look();ok('unlock everything off: still all open, real time',!s.dim.length&&!s.tester,s);
await tap('tResetDreams');await p.waitForTimeout(2500);s=await look();ok('reset: all open',!s.dim.length&&!s.open,s);
await tap('tFTAgain');await p.waitForTimeout(2500);s=await look();ok('start over: the first opening, by the week',s.open==='arrive'&&s.dim.includes('begin'),s);
await load('src/home',{...BASEH,all:false});s=await look();ok('the field copy keeps its schedule',eq(s.dim,['begin','look','rest','witness','flow']),s);
await b.close();console.log(bad?bad+' failed':'all well');process.exit(bad?1:0)})()
