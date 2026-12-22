/* the signs, all at one stroke weight (Tyler, Dec 20): drawn in a 100-unit square centred on 0, every line 5 units,
   filled dots sized to sit with the lines. One source for the home figure, the lists, the corners and the lessons. */
(function(){
const SW=5,A=` stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const L=(c,x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${A}/>`;
const P=(c,d)=>`<path d="${d}" stroke="${c}"${A}/>`;
const O=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}"${A}/>`;
const D=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
let uid=0;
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
  know:c=>`<circle r="32" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="37.98 12.29" transform="rotate(-79)"/>`+D(c,0,0,12), /* 4 arcs on the diagonals, like notice's corners closed round a point (Kevin, Dec 20) */
  wonder:c=>D(c,0,-20,7)+D(c,-24,20,7)+D(c,24,20,7), /* to try (Kevin, Dec 21): 3 dots as a triangle, point up, the triangle of reference before its lines */ wonderRow:c=>D(c,-31,0,7)+D(c,0,0,7)+D(c,31,0,7), /* a little wider, nearer witness's width (Kevin, Dec 20) */
  witness:c=>O(c,-12,0,24)+O(c,12,0,24), /* two of arrive's circles, simply overlapping: arriving together; calmer and no wider than the rest (Kevin, Dec 20) */
  flow:c=>P(c,WAVE),
  reflect:(c,lv)=>{const h=(12*(lv==null?1:lv)).toFixed(2);return P(c,`M-42 ${h}L-14 -${h}L-14 ${h}L14 -${h}L14 ${h}L42 -${h}`)}, /* a saw wave, 5 strokes (Kevin, Dec 20); also the one sign for speaking: its height follows the voice, lv 0 (flat) to 1 (the sign) to 1.25 (loud) */
  carry:c=>`<g transform="rotate(14)">${P(c,'M-34 -5.0A34 14 0 1 1 34 -5.0A34 14 0 1 1 -34 -5.0ZM-34 -5.0V5.0A34 14 0 0 0 34 5.0V-5.0')}</g>`,
  droplet:c=>`<path d="M0 -30 C12 -10 21 2 21 13 A21 21 0 0 1 -21 13 C-21 2 -12 -10 0 -30 Z" stroke="${c}"${A}/>`, /* the Sunday sit (Kevin, Dec 22) */
  bloom:(c,d)=>[...Array(9).keys()].map(i=>{const a=(i/9*360-90)*Math.PI/180;return D(d||c,(32*Math.cos(a)).toFixed(2),(32*Math.sin(a)).toFixed(2),5)}).join('')+`<g transform="translate(0 -0.88) scale(0.44)"><path d="M0 -30 C12 -10 21 2 21 13 A21 21 0 0 1 -21 13 C-21 2 -12 -10 0 -30 Z" fill="none" stroke="${c}" stroke-width="11.36" stroke-linejoin="round"/></g>`, /* nine dots round the droplet (Kevin, Dec 22); d greys the dots alone */
  stream:c=>[-10,10].map(o=>{let d='';for(let i=0;i<=80;i++){const t=i/80,x=-36+72*t,y=o-11*Math.sin(t*2*Math.PI);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return P(c,d)}).join(''), /* retreats: two of flow's waves, parallel (Kevin, Dec 22) */
  incense:c=>P(c,'M0.00 38.00L0.24 36.73L0.53 35.47L0.86 34.20L1.23 32.93L1.61 31.67L2.00 30.40L2.39 29.13L2.75 27.87L3.07 26.60L3.33 25.33L3.53 24.07L3.66 22.80L3.70 21.53L3.64 20.27L3.49 19.00L3.23 17.73L2.87 16.47L2.42 15.20L1.87 13.93L1.23 12.67L0.52 11.40L-0.26 10.13L-1.09 8.87L-1.96 7.60L-2.85 6.33L-3.75 5.07L-4.63 3.80L-5.48 2.53L-6.28 1.27L-7.01 0.00L-7.65 -1.27L-8.20 -2.53L-8.63 -3.80L-8.93 -5.07L-9.10 -6.33L-9.11 -7.60L-8.98 -8.87L-8.69 -10.13L-8.24 -11.40L-7.63 -12.67L-6.87 -13.93L-5.97 -15.20L-4.94 -16.47L-3.78 -17.73L-2.52 -19.00L-1.17 -20.27L0.25 -21.53L1.72 -22.80L3.22 -24.07L4.72 -25.33L6.21 -26.60L7.65 -27.87L9.02 -29.13L10.31 -30.40L11.48 -31.67L12.52 -32.93L13.41 -34.20L14.13 -35.47L14.66 -36.73L15.00 -38.00'), /* a wisp of smoke (a placeholder until Kevin confirms it) */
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
