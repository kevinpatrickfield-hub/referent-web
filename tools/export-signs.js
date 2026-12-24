// export-signs: writes every sign from signs.js, as the field test shows it, to one folder (one SVG each, at even weight) plus sheet.png.
//   python3 -m http.server 8765 &  node tools/export-signs.js [folder, default /mnt/project-files/signs/final/]
const {chromium}=require('playwright');const fs=require('fs');const OUT=(process.argv[2]||'/mnt/project-files/signs/final/').replace(/\/?$/,'/');fs.mkdirSync(OUT,{recursive:true});(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1400,height:1000},deviceScaleFactor:2});const p=await c.newPage();await p.route(/workers\.dev/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('referent-workshop',JSON.stringify({all:true,tester:true,m49:1,ft:1,ftStart:'2026-12-24',ftField:1}))});
await p.goto('http://localhost:8765/workshop/home/');await p.waitForTimeout(2500);
const fj=fs.readFileSync('src/home/field.js','utf8');const grab=n=>fj.split('\n').find(l=>l.startsWith('const '+n+'=')||l.startsWith('const C=')&&n==='C');
const out=await p.evaluate(()=>{const S=window.referentSign,C='#faf9f6';
 const lessonSign=id=>{try{const f=[...document.querySelectorAll('iframe')].find(x=>/orient/.test(x.src));return null}catch(e){return null}};
 const V=(x)=>`<svg viewBox="-50 -50 100 100">${x}</svg>`,pair=n=>[[n+'-unlit',V(S.day(n,C,false))],[n+'-lit',V(S.day(n,C,true))]];
 const list=[...pair('arrive'),...pair('become'),...pair('notice'),...pair('know'),...pair('name'),['dwell-unlit',V(S.day('wonder',C,false))],['dwell-lit',V(S.day('wonder',C,true))],...pair('witness'),
  ['flow',S.svg('flow',C)],['droplet',S.svg('droplet',C)],['stream',S.svg('stream',C)],['reflect',S.svg('reflect',C)],['incense',S.svg('incense',C)],['cup',S.svg('cup',C)],['field',S.svg('field')],['dream',S.svg('dream',C)],['academy',V(S.academy(C,0,.85))],
  ['enter',S.svg('enter')],['return',S.svg('ret')],['ask',S.mark('ask')],['note',S.mark('note')]];
 const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;z-index:999;background:#000;display:flex;flex-wrap:wrap;width:1400px;padding:30px;gap:0';document.body.appendChild(host);
 return list.map(([n,s])=>{const d=document.createElement('div');d.style.cssText='width:150px;height:180px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;color:#8a8784;font:15px Inter,sans-serif;gap:14px';d.innerHTML=s+`<span>${n}</span>`;host.appendChild(d);const v=d.querySelector('svg');v.setAttribute('width','90');v.setAttribute('height','90');v.style.cssText='width:90px;height:90px;overflow:visible';v.setAttribute('xmlns','http://www.w3.org/2000/svg');if(!['ask','note'].includes(n))S.fit(v);v.querySelectorAll('[class]').forEach(e=>{if(e.classList.contains('bl'))e.removeAttribute('pathLength')});return [n,v.outerHTML]})});
await p.evaluate(()=>{document.querySelectorAll('#dev,#wsTag,#tbar,#build').forEach(e=>e.style.display='none')});
for(const [n,s] of out)fs.writeFileSync(OUT+n+'.svg',s.replace(/ style="[^"]*"/,' ').replace('<svg','<svg width="100" height="100"')+'\n');
const h=await p.evaluate(()=>document.querySelector('body>div:last-child').getBoundingClientRect().height);
await p.screenshot({path:OUT+'sheet.png',clip:{x:0,y:0,width:1400,height:Math.ceil(h)}});
await b.close()})();
