// check-signs: every sign is drawn in one place, src/home/signs.js. This fails if a page draws one of them itself.
// It looks, outside signs.js, for the shapes that make the signs: the eye, the field's blades, the droplet's petal,
// ask's hook, note, Quale Collective's petals, the wave, know's and notice's corners, name's line and ring.
//   node tools/check-signs.js        (exit code 1 on a sign drawn elsewhere)
const fs=require('fs'),path=require('path');
const ROOTS=['src/home','src/flow','src/dream'],SKIP=new Set(['signs.js']);
const SHAPES=[
  ['witness (the eye)',/M-40 0C-24 -29/],
  ['field (the blades)',/M-0\.6 33C/],
  ['droplet (the petal)',/29\.750? 17\.17|M0 -31C5 -18/],
  ['ask (the hook)',/M-11 -11C-11 -19/],
  ['note',/<circle cy="13" r="9"/],
  ['academy (the petals)',/34\.64-a/],
  ['the wave (flow, stream)',/-36\+72\*t/],
  ['wonder, speak (the three circles)',/\[\[0,-20\],\[-24,20\],\[24,20\]\]/],
  ['know (the corners)',/\.8660254\)?\s*;?\s*return v\.map/],
];
let bad=0;
for(const r of ROOTS)for(const f of fs.readdirSync(r)){if(SKIP.has(f)||!/\.(js|html)$/.test(f))continue;const p=path.join(r,f),s=fs.readFileSync(p,'utf8').split('\n');
  s.forEach((l,i)=>SHAPES.forEach(([n,re])=>{if(re.test(l)){bad++;console.log(`${p}:${i+1}  draws ${n} itself; use referentSign from signs.js`)}}))}
console.log(bad?`FAILED: ${bad} sign(s) drawn outside signs.js`:'every sign comes from signs.js');process.exit(bad?1:0);
