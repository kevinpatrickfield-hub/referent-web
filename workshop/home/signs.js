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
  droplet:c=>`<path transform="translate(0 -36) scale(1.87) rotate(90)" d="M0 0L19.250 11.114A12.833 12.833 0 1 0 19.250 -11.114Z" fill="${c}"/>`, /* the Sunday sit: one of bloom's petals, filled, tip up (Kevin, Dec 22) */
  bloom:c=>`<g transform="scale(0.9)">`+[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a}) translate(7.5 0)" d="M0 0L19.250 11.114A12.833 12.833 0 1 0 19.250 -11.114Z" fill="${c}"/>`).join('')+'</g>', /* six full petals round a small empty centre, a little smaller to weigh like witness (Kevin, Dec 22: number 2) */
  stream:c=>[-10,10].map(o=>{let d='';for(let i=0;i<=80;i++){const t=i/80,x=-36+72*t,y=o-11*Math.sin(t*2*Math.PI);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return P(c,d)}).join(''), /* retreats: two of flow's waves, parallel (Kevin, Dec 22) */
  incense:c=>P(c,'M-4.89 -38.17C-5.25 -31.50 -6.67 -24.90 -8.98 -18.63C-11.29 -12.36 -14.47 -5.95 -13.47 0.66C-12.48 7.27 -6.43 11.83 -0.18 14.20C6.07 16.56 13.22 20.29 13.64 26.96C14.06 33.63 6.75 38.83 0.11 38.07'), /* the wisp Kevin drew and chose, smoothed (Dec 22) */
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
