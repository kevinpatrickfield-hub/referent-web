/* the signs, all at one stroke weight (Tyler, Dec 20): drawn in a 100-unit square centred on 0, every line 5 units,
   filled dots sized to sit with the lines. One source for the home figure, the lists, the corners and the lessons. */
(function(){
const SW=5,A=` stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const L=(c,x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${A}/>`;
const P=(c,d)=>`<path d="${d}" stroke="${c}"${A}/>`;
const O=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}"${A}/>`;
const D=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
let uid=0;const WD=15; /* witness: half the distance between its circles' centres */
const STONE='M350 8C258 8 196 18 160 40C104 78 22 196 6 300C0 342 12 386 30 432C82 566 196 774 268 900C302 952 398 952 432 900C504 774 618 566 670 432C688 386 700 342 694 300C678 196 596 78 540 40C504 18 442 8 350 8Z';
const WAVE=(()=>{let d='';for(let i=0;i<=80;i++){const t=i/80,x=-36+72*t,y=-16*Math.sin(t*2*Math.PI);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return d})();
const G={
  what:c=>`<g transform="translate(-29.04 -39.66) scale(0.08298)"><path d="${STONE}" fill="none" stroke="${c}" stroke-width="60.26" stroke-linejoin="round"/></g>`,
  origin:c=>[-90,-30,30,90,150,210].map(d=>L(c,0,0,(32*Math.cos(d*Math.PI/180)).toFixed(2),(32*Math.sin(d*Math.PI/180)).toFixed(2))).join(''),
  eye:c=>`<g transform="translate(0 4)">${P(c,'M-36 6C-22 -16 22 -16 36 6')+D(c,0,13,8)+L(c,-24.48,-6.56,-28.68,-17.56)+L(c,-8.64,-11.84,-10.04,-22.84)+L(c,8.64,-11.84,10.04,-22.84)+L(c,24.48,-6.56,28.68,-17.56)}</g>`, /* open, with dream's lashes mirrored (Kevin, Dec 20) */
  dims:c=>[-18,0,18].map(y=>L(c,-30,y,-9,y)+L(c,9,y,30,y)).join(''),
  begin:c=>D(c,0,0,10),
  arrive:c=>O(c,0,0,32),
  become:c=>L(c,-36,18,12,18)+L(c,-24,0,24,0)+L(c,-12,-18,36,-18), /* 3 lines rising, staggered, so not a menu (Kevin and Tyler, Dec 20) */
  notice:c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P(c,`M${30*x} ${10*y}L${30*x} ${30*y}L${10*x} ${30*y}`)).join(''),
  know:c=>L(c,-38,10,38,10)+D(c,0,-10,11), /* the dot lifted a little off the line (Kevin, Dec 22) */ /* K-c, the dot resting on a line (Kevin, Dec 22) */
  wonder:c=>D(c,0,-20,7)+D(c,-24,20,7)+D(c,24,20,7), /* to try (Kevin, Dec 21): 3 dots as a triangle, point up, the triangle of reference before its lines */ wonderRow:c=>D(c,-31,0,7)+D(c,0,0,7)+D(c,31,0,7), /* a little wider, nearer witness's width (Kevin, Dec 20) */
  witness:(c,_,d)=>{d=d==null?WD:d;const h=Math.sqrt(24*24-d*d).toFixed(2);return `<path d="M0 -${h}A24 24 0 0 1 0 ${h}A24 24 0 0 1 0 -${h}Z" fill="${c}"/>`+O(c,-d,0,24)+O(c,d,0,24)}, /* two circles, the shared middle filled (Kevin, Dec 22: number 1), set a little further apart than before (12) */
  flow:c=>P(c,WAVE),
  reflect:(c,lv)=>{const h=(12*(lv==null?1:lv)).toFixed(2);return P(c,`M-42 ${h}L-14 -${h}L-14 ${h}L14 -${h}L14 ${h}L42 -${h}`)}, /* a saw wave, 5 strokes (Kevin, Dec 20); also the one sign for speaking: its height follows the voice, lv 0 (flat) to 1 (the sign) to 1.25 (loud) */
  carry:c=>`<g transform="rotate(14)">${P(c,'M-34 -5.0A34 14 0 1 1 34 -5.0A34 14 0 1 1 -34 -5.0ZM-34 -5.0V5.0A34 14 0 0 0 34 5.0V-5.0')}</g>`,
  droplet:c=>`<path transform="translate(0 -29.75) rotate(90)" d="M0 0L29.750 17.176A19.833 19.833 0 1 0 29.750 -17.176Z" stroke="${c}"${A}/>`, /* the Sunday sit: one of bloom's petals, hollow, tip up (Kevin, Dec 22) */
  bloom:c=>[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a}) translate(12.5 0)" d="M0 0L17.000 9.815A11.333 11.333 0 1 0 17.000 -9.815Z" stroke="${c}"${A}/>`).join(''), /* six hollow petals round an open centre, at the signs' one stroke (Kevin, Dec 22) */
  stream:c=>[-10,10].map(o=>{let d='';for(let i=0;i<=80;i++){const t=i/80,x=-36+72*t,y=o-11*Math.sin(t*2*Math.PI);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return P(c,d)}).join(''), /* retreats: two of flow's waves, parallel (Kevin, Dec 22) */
  incense:c=>L(c,0,43,0,0)+P(c,'M0.00 -12.00L0.51 -12.38L1.02 -12.75L1.52 -13.12L2.01 -13.50L2.49 -13.88L2.95 -14.25L3.40 -14.62L3.82 -15.00L4.22 -15.38L4.60 -15.75L4.94 -16.12L5.26 -16.50L5.54 -16.88L5.79 -17.25L6.01 -17.62L6.18 -18.00L6.32 -18.38L6.42 -18.75L6.48 -19.12L6.50 -19.50L6.48 -19.88L6.42 -20.25L6.32 -20.62L6.18 -21.00L6.01 -21.38L5.79 -21.75L5.54 -22.12L5.26 -22.50L4.94 -22.88L4.60 -23.25L4.22 -23.62L3.82 -24.00L3.40 -24.38L2.95 -24.75L2.49 -25.12L2.01 -25.50L1.52 -25.88L1.02 -26.25L0.51 -26.62L0.00 -27.00L-0.51 -27.38L-1.02 -27.75L-1.52 -28.12L-2.01 -28.50L-2.49 -28.88L-2.95 -29.25L-3.40 -29.62L-3.82 -30.00L-4.22 -30.38L-4.60 -30.75L-4.94 -31.12L-5.26 -31.50L-5.54 -31.88L-5.79 -32.25L-6.01 -32.62L-6.18 -33.00L-6.32 -33.38L-6.42 -33.75L-6.48 -34.12L-6.50 -34.50L-6.48 -34.88L-6.42 -35.25L-6.32 -35.62L-6.18 -36.00L-6.01 -36.38L-5.79 -36.75L-5.54 -37.12L-5.26 -37.50L-4.94 -37.88L-4.60 -38.25L-4.22 -38.62L-3.82 -39.00L-3.40 -39.38L-2.95 -39.75L-2.49 -40.12L-2.01 -40.50L-1.52 -40.88L-1.02 -41.25L-0.51 -41.62L0.00 -42.00'), /* a stick with a small wisp above it, apart (Kevin, Dec 22: A) */
  dream:c=>P(c,'M-36 -6C-22 14 22 14 36 -6')+L(c,-24.48,5.6,-28.68,16.6)+L(c,-8.64,10.4,-10.04,21.4)+L(c,8.64,10.4,10.04,21.4)+L(c,24.48,5.6,28.68,16.6),
};
/* g(name, colour): the sign's shapes; svg(name, colour, class): the sign in its own 100-unit svg */
/* meter(stream): the voice's level for the speaking sign, eased so it breathes rather than flickers:
   0 in silence, about 1 when speaking, at most 1.25 when loud. level() once a frame; close() when done */
function meter(stream){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return {level:()=>1,close(){}};
  const ctx=new AC(),an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(stream).connect(an);if(ctx.resume)ctx.resume();
  const buf=new Float32Array(an.fftSize);let lv=0;
  return {level(){an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];const rms=Math.sqrt(s/buf.length);
    const t=Math.min(1.25,Math.max(0,(rms-0.008)/0.07));lv+=(t-lv)*(t>lv?0.35:0.1);return lv},close(){try{ctx.close()}catch(e){}}}}
/* speak(level): the one sign for speaking, in notice, flow and reflect (Kevin, Dec 20): reflect's saw drawn longer,
   9 strokes (5 rises), so it's its own thing but plainly kin; h = 12 x level, as saw */
const SPEAK=(c,lv)=>{const h=(12*(lv==null?1:lv)).toFixed(2);let d=`M-45 ${h}`;for(let i=1;i<=5;i++){const x=(-45+18*i).toFixed(0);d+=`L${x} -${h}`+(i<5?`L${x} ${h}`:'')}return P(c,d)};
window.referentSign={meter,saw:(lv,c)=>G.reflect(c||'#faf9f6',lv),speak:(lv,c)=>SPEAK(c||'#faf9f6',lv),g:(n,c,bg)=>G[n]?G[n](c||'#faf9f6',bg):'',svg:(n,c,cls,bg)=>`<svg viewBox="-50 -50 100 100"${cls?` class="${cls}"`:''} aria-hidden="true">${G[n]?G[n](c||'#faf9f6',bg):''}</svg>`,names:Object.keys(G),SW};
})();
