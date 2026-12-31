/* the signs, all at one stroke weight (Tyler, Dec 20): drawn in a 100-unit square centred on 0, every line 5 units,
   filled dots sized to sit with the lines. One source for the home figure, the lists, the corners and the lessons. */
(function(){
const SW=5,A=` stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
const L=(c,x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${A}/>`;
const P=(c,d)=>`<path d="${d}" stroke="${c}"${A}/>`;
const O=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}"${A}/>`;
const D=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const EYE_SIDES=true,EYE={iris:21.2,pupil:11.5}; /* Dec 24: the circle a little smaller (it was 23, its pupil 12.5), so the eye isn't too thin above and below it */ /* witness's eye with its sides filled, a big dark iris that thins the lids (Kevin, Dec 23) */
const WONDER_ROW=true;
const CENTER='none'; /* notice and know collapse (Kevin, Dec 23, A): the corners slide in and meet as a smaller closed shape, empty. 'start': a small solid centre throughout (A3); 'end': the centre appears once closed (A1) */
/* a corner piece, two strokes of 20 meeting at a vertex; shift: how far it slides in when done (in the open sign) */
const CORNER=(c,pts,dx,dy)=>`<path class="cp" style="--tx:${dx.toFixed(2)}px;--ty:${dy.toFixed(2)}px" d="M${pts.map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L')}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const SQC=(c,h,slide)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>CORNER(c,[[x*(h-20),y*h],[x*h,y*h],[x*h,y*(h-20)]],slide?-x*(h-20):0,slide?-y*(h-20):0)).join('');
const TRA=[-90,30,150].map(q=>q*Math.PI/180),TRV=R=>TRA.map(q=>[R*Math.cos(q),6+R*Math.sin(q)]);
const KA=25.9,KR=40.3; /* know 9% bigger (Kevin, Dec 24), its gaps still notice's: outer 40.3 (was 37), arms 25.9 (was 23) */ /* know's arms (Kevin, Dec 24: its gaps the same as notice's, on screen): 23, not 20, on the same outer triangle */
const TRC=(c,R,slide)=>{const v=TRV(R),R1=KA/.8660254;return v.map((p,i)=>{const pt=j=>{const q=v[j],d=Math.hypot(q[0]-p[0],q[1]-p[1]);return [p[0]+(q[0]-p[0])*KA/d,p[1]+(q[1]-p[1])*KA/d]};return CORNER(c,[pt((i+1)%3),p,pt((i+2)%3)],slide?-(R-R1)*Math.cos(TRA[i]):0,slide?-(R-R1)*Math.sin(TRA[i]):0)}).join('')};
/* know's hold, as arrive's and notice's: one line from the top, clockwise round the triangle, drawing only where the corners are and crossing the gaps at twice the speed. p: how much of the hold is done */
/* q: how far the corners have come in, so the line can be undrawn at any minute of the sit */
const TRACE=(c,p,q=0)=>{if(!(p>0))return '';const v=TRV(KR-(KR-KA/.8660254)*Math.min(1,q)),S=Math.hypot(v[1][0]-v[0][0],v[1][1]-v[0][1]),gap=S-2*KA;let t=Math.min(1,p)*3*(2*KA+gap/2),d='';
  for(let k=0;k<3&&t>0;k++){const a=v[k],b=v[(k+1)%3],at=q=>(a[0]+(b[0]-a[0])*q/S).toFixed(2)+' '+(a[1]+(b[1]-a[1])*q/S).toFixed(2);
    d+=(k?'L':'M'+at(0)+'L')+at(Math.min(KA,t));t-=KA+gap/2;if(t>0){d+='M'+at(S-KA)+'L'+at(S-KA+Math.min(KA,t));t-=KA}}
  return `<path d="${d}${p>=1?'L'+v[0].map(n=>n.toFixed(2)).join(' '):''}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`};
const SQ_IN=c=>`<rect x="-5" y="-5" width="10" height="10" fill="${c}"/>`,TR_IN=c=>`<path d="M${TRV(8).map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L')}Z" fill="${c}"/>`;
const KNOW_SHAPE='triangle'; /* know (Dec 23): 'triangle' (Kevin's), 'rest' (the long block on a line) or 'dot' (the dot on a line) */
let uid=0;const WD=15; /* witness: half the distance between its circles' centres */
const STONE='M350 8C258 8 196 18 160 40C104 78 22 196 6 300C0 342 12 386 30 432C82 566 196 774 268 900C302 952 398 952 432 900C504 774 618 566 670 432C688 386 700 342 694 300C678 196 596 78 540 40C504 18 442 8 350 8Z';
const FIELD='M-0.6 33C-1.6 7 0.4 -14 7.4 -34|M-0.6 33C-4.6 9 -13.6 -10 -30.6 -16.5|M-0.6 33C4.4 15 13.4 1 29.9 -6'.split('|');
const WAVE=(()=>{let d='';for(let i=0;i<=80;i++){const t=i/80,x=-36+72*t,y=-16*Math.sin(t*2*Math.PI);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return d})();
/* become in the field test (Kevin, Dec 23): two things of 7 minutes, so two lines, stepped apart, a little longer and heavier than the three */
/* it asks the app, however deep the page is inside it; a page open by itself has the two lines too (Dec 26). Only the app with the field test off has three */
const FT2=()=>{try{for(let w=window;;w=w.parent){if(w.referentFT)return !!w.referentFT();if(w.parent===w)return true}}catch(e){return true}};
const L6=(c,x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
/* become's two bars: where each one's middle line starts and ends, its height, half its depth and its line. Its own page draws from these too (begin.html), so the two can't drift apart (Kevin, Dec 30) */
const BARS={at:[[-11,33,-14],[-33,11,14]],h:7,w:4.5}; /* the top one first: it's written and done first (Kevin, Dec 31) */
const PILL7=(c,i,f)=>{const [x,X,y]=BARS.at[i],{h,w}=BARS;return `<rect x="${x-h}" y="${y-h}" width="${X-x+2*h}" height="${2*h}" rx="${h}" stroke="${c}" stroke-width="${w}" fill="${f?c:'none'}"/>`};
/* open (Kevin, Dec 26): open time inside a flow, with nothing to do in it. Arrive's circle, parted at the top and the bottom, like parentheses with
   nothing between them. 38 is how wide it's parted, in degrees either side of upright; at 0 it's arrive's circle again */
const PAREN=(c,r,a=38)=>{const x=(r*Math.sin(a*Math.PI/180)).toFixed(2),y=(r*Math.cos(a*Math.PI/180)).toFixed(2);return P(c,`M${x} -${y}A${r} ${r} 0 0 1 ${x} ${y}M-${x} ${y}A${r} ${r} 0 0 1 -${x} -${y}`)};
/* origin (Kevin, Dec 30: "a dark line to signify which of the axes are behind, and which are in front"): three arms come toward you and meet; the three
   behind stop short of them. The near three are home's near lines (arrive, notice, wonder), and each three is the other's mirror. A real gap, not a black
   line, so it holds on any ground. r: an arm's length, w: its width, g: the gap; c2: the far three's colour, if it's their own */
const AXES=(c,r,w,g,c2)=>{const h=w/2,x=(h+g)/.8660254,X=(x+h*.5773503).toFixed(2);return [-30,90,210].map(d=>`<path transform="rotate(${d})" d="M${x.toFixed(2)} 0L${X} ${-h}H${r}A${h} ${h} 0 0 1 ${r} ${h}H${X}Z" fill="${c2||c}"/>`).join('')
  +`<path d="${[-90,30,150].map(d=>`M0 0L${(r*Math.cos(d*Math.PI/180)).toFixed(2)} ${(r*Math.sin(d*Math.PI/180)).toFixed(2)}`).join('')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`};
const G={
  what:c=>`<g transform="translate(-29.04 -39.66) scale(0.08298)"><path d="${STONE}" fill="none" stroke="${c}" stroke-width="60.26" stroke-linejoin="round"/></g>`,
  origin:c=>AXES(c,32,SW,3),
  eye:c=>`<g transform="translate(0 4)">${P(c,'M-36 6C-22 -16 22 -16 36 6')+D(c,0,13,8)+L(c,-24.48,-6.56,-28.68,-17.56)+L(c,-8.64,-11.84,-10.04,-22.84)+L(c,8.64,-11.84,10.04,-22.84)+L(c,24.48,-6.56,28.68,-17.56)}</g>`, /* open, with dream's lashes mirrored (Kevin, Dec 20) */
  dims:c=>[-18,0,18].map(y=>L(c,-30,y,-9,y)+L(c,9,y,30,y)).join(''),
  begin:c=>D(c,0,0,10),
  arrive:c=>O(c,0,0,32),
  open:c=>PAREN(c,32),
  become:c=>FT2()?L6(c,-36,13,16,13)+L6(c,-16,-13,36,-13):L(c,-36,18,12,18)+L(c,-24,0,24,0)+L(c,-12,-18,36,-18), /* 3 lines rising, staggered, so not a menu (Kevin and Tyler, Dec 20) */
  notice:c=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P(c,`M${30*x} ${10*y}L${30*x} ${30*y}L${10*x} ${30*y}`)).join(''),
  know:c=>KNOW_SHAPE==='triangle'?`<g transform="translate(0 -6)">${DAY.know(c,true)}</g>`:KNOW_SHAPE==='rest'?`<g transform="translate(0 -9)">${DAY.know(c,true)}</g>`:L(c,-38,10,38,10)+D(c,0,-10,11), /* know's sign everywhere follows the rest (Dec 23) */ /* the dot lifted a little off the line (Kevin, Dec 22) */ /* K-c, the dot resting on a line (Kevin, Dec 22) */
  wonder:c=>WONDER_ROW?D(c,-31,0,7)+D(c,0,0,7)+D(c,31,0,7):D(c,0,-20,7)+D(c,-24,20,7)+D(c,24,20,7), /* to try (Kevin, Dec 21): 3 dots as a triangle, point up, the triangle of reference before its lines */ wonderRow:c=>D(c,-31,0,7)+D(c,0,0,7)+D(c,31,0,7), /* a little wider, nearer witness's width (Kevin, Dec 20) */
  witness:c=>DAY.witness(c,false), /* the eye everywhere (Dec 24): the two rings are gone */
  name:c=>NM(L(c,-NL,NH,NL,NH)+OW(c,0,NC,NR,5)), /* name (Kevin, Dec 24): a dot over a line, centred, the size of dwell's dots */
  flow:c=>P(c,WAVE),
  reflect:(c,lv)=>{const h=(12*(lv==null?1:lv)).toFixed(2);return P(c,`M-42 ${h}L-14 -${h}L-14 ${h}L14 -${h}L14 ${h}L42 -${h}`)}, /* a saw wave, 5 strokes (Kevin, Dec 20); also the one sign for speaking: its height follows the voice, lv 0 (flat) to 1 (the sign) to 1.25 (loud) */
  carry:c=>`<g transform="rotate(14)">${P(c,'M-34 -5.0A34 14 0 1 1 34 -5.0A34 14 0 1 1 -34 -5.0ZM-34 -5.0V5.0A34 14 0 0 0 34 5.0V-5.0')}</g>`,
  droplet:c=>`<path transform="translate(0 -29.75) rotate(90)" d="M0 0L29.750 17.176A19.833 19.833 0 1 0 29.750 -17.176Z" stroke="${c}"${A}/>`, /* the Sunday sit: one of bloom's petals, hollow, tip up (Kevin, Dec 22) */
  bloom:c=>[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a}) translate(12.5 0)" d="M0 0L17.000 9.815A11.333 11.333 0 1 0 17.000 -9.815Z" stroke="${c}"${A}/>`).join(''), /* six hollow petals round an open centre, at the signs' one stroke (Kevin, Dec 22) */
  stream:c=>[-10,10].map(o=>{let d='';for(let i=0;i<=80;i++){const t=i/80,x=-36+72*t,y=o-11*Math.sin(t*2*Math.PI);d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}return P(c,d)}).join(''), /* retreats: two of flow's waves, parallel (Kevin, Dec 22) */
  incense:c=>L(c,0,-33,0,33),
  /* the cup (V, from Kevin's drawing, Dec 22): full while a lesson is waiting, empty once it's read */
  cup:c=>P(c,'M-32 -18.8A32 14.5 0 1 1 32 -18.8A32 14.5 0 1 1 -32 -18.8ZM-32 -18.8C-32 23.5 -26 33.2 0 33.2S32 23.5 32 -18.8')+`<path d="M-25.1 -15.2A27.1 9.6 0 0 1 25.1 -15.2A27.1 9.6 0 0 1 -25.1 -15.2Z" fill="${c}"/>`,
  cupEmpty:c=>P(c,'M-32 -18.8A32 14.5 0 1 1 32 -18.8A32 14.5 0 1 1 -32 -18.8ZM-32 -18.8C-32 23.5 -26 33.2 0 33.2S32 23.5 32 -18.8'), /* waiting: a plain upright line (Kevin, Dec 22) */
  incenseLit:c=>P(c,'M-0.00 -32.80L0.39 -31.98L0.80 -31.16L1.23 -30.34L1.66 -29.52L2.10 -28.70L2.54 -27.88L2.98 -27.06L3.42 -26.24L3.85 -25.42L4.27 -24.60L4.68 -23.78L5.08 -22.96L5.44 -22.14L5.79 -21.32L6.11 -20.50L6.40 -19.68L6.65 -18.86L6.86 -18.04L7.04 -17.22L7.17 -16.40L7.27 -15.58L7.31 -14.76L7.31 -13.94L7.25 -13.12L7.15 -12.30L6.99 -11.48L6.79 -10.66L6.54 -9.84L6.22 -9.02L5.87 -8.20L5.46 -7.38L5.01 -6.56L4.52 -5.74L3.98 -4.92L3.39 -4.10L2.77 -3.28L2.12 -2.46L1.44 -1.64L0.73 -0.82L-0.00 -0.00L-0.75 0.82L-1.51 1.64L-2.28 2.46L-3.05 3.28L-3.82 4.10L-4.59 4.92L-5.34 5.74L-6.08 6.56L-6.78 7.38L-7.46 8.20L-8.11 9.02L-8.72 9.84L-9.29 10.66L-9.81 11.48L-10.27 12.30L-10.68 13.12L-11.04 13.94L-11.32 14.76L-11.54 15.58L-11.68 16.40L-11.76 17.22L-11.77 18.04L-11.69 18.86L-11.55 19.68L-11.32 20.50L-11.01 21.32L-10.64 22.14L-10.18 22.96L-9.66 23.78L-9.06 24.60L-8.40 25.42L-7.67 26.24L-6.87 27.06L-6.02 27.88L-5.12 28.70L-4.17 29.52L-3.17 30.34L-2.15 31.16L-1.08 31.98L-0.00 32.80'), /* lit: one line of smoke, rising (Kevin, Dec 22); for when a note is lit, not built yet */
  field:c=>FIELD.map(d=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join(''), /* field: three blades from one root */
  enter:c=>`<g transform="translate(0 -28.5) scale(1.75)"><path d="M-22 36V-14A22 22 0 0 1 22 -14V36Z" fill="none" stroke="${c}" stroke-width="2.1" stroke-linejoin="round"/>`+[[-19.5,25.4,39],[-9.75,15.95,29.25],[0,6.5,19.5],[9.75,-2.95,9.75]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="8.15" fill="${c}"/>`).join('')+'</g>', /* enter (Kevin, Dec 24, from a drawing of his of an opening): a doorway with solid stairs rising to the right, a thin gap round the staircase and between the steps; 1.75 times the size, standing on the others' ground line */
  ret:()=>`<g transform="translate(0 -28.5) scale(1.75)"><path d="M-22 36V-14A22 22 0 0 1 22 -14V36Z" fill="#f4dfba" stroke="#90836b" stroke-width="2.1" stroke-linejoin="round"/>`+[[25.4,39],[15.95,29.25],[6.5,19.5],[-2.95,9.75]].map(([y,w])=>`<rect x="-19.5" y="${y}" width="${w}" height="8.15" fill="#000"/>`).join('')+'</g>', /* return (Kevin, Dec 24, "white on the inside"): ends a droplet; enter's outline filled white with a gray line, black stairs going down to the right. Two-tone with fixed colours, so it never takes the colour it's given */
  ask:c=>`<path d="M-11 -11C-11 -19 -5 -23 1 -23C8 -23 12 -18 12 -12C12 -5 6 -3 2 1C0 3 0 5 0 8" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cy="19" r="3.6" fill="${c}"/>`, /* reflect's ask */
  note:c=>`<circle cy="13" r="9" fill="${c}"/>`, /* reflect's note */
  dream:c=>P(c,'M-36 -6C-22 14 22 14 36 -6')+L(c,-24.48,5.6,-28.68,16.6)+L(c,-8.64,10.4,-10.04,21.4)+L(c,8.64,10.4,10.04,21.4)+L(c,24.48,5.6,28.68,16.6),
};
/* g(name, colour): the sign's shapes; svg(name, colour, class): the sign in its own 100-unit svg */
/* meter(stream): the voice's level for the speaking sign, eased so it breathes rather than flickers:
   0 in silence, about 1 when speaking, at most 1.25 when loud. level() once a frame; close() when done */
function meter(stream){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return {level:()=>1,any:()=>true,running:()=>true,close(){}};
  const ctx=new AC(),an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(stream).connect(an);if(ctx.resume)ctx.resume();
  const buf=new Float32Array(an.fftSize);let lv=0,any=false,ran=false;
  /* any(): something has come through, even the sound of a room; running(): the phone let the meter run, so its silence means something */
  return {any:()=>any,running:()=>ran,level(){if(ctx.state==='running')ran=true;else if(ctx.resume)ctx.resume().catch(()=>{});an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++)s+=buf[i]*buf[i];if(s>0)any=true;const rms=Math.sqrt(s/buf.length);
    const t=Math.min(1.25,Math.max(0,(rms-0.008)/0.07));lv+=(t-lv)*(t>lv?0.35:0.1);return lv},close(){try{ctx.close()}catch(e){}}}}
/* speak(level): the one sign for speaking, in notice, flow and reflect (Kevin, Dec 20): reflect's saw drawn longer,
   9 strokes (5 rises), so it's its own thing but plainly kin; h = 12 x level, as saw */
const SPEAK=(c,lv)=>{const h=(12*(lv==null?1:lv)).toFixed(2);let d=`M-45 ${h}`;for(let i=1;i<=5;i++){const x=(-45+18*i).toFixed(0);d+=`L${x} -${h}`+(i<5?`L${x} ${h}`:'')}return P(c,d)};
/* the day's signs on home (Dec 22, Kevin's idea, drawn by the coordinator): each starts open in the morning and completes itself
   once that practice is done for the day. day(n,c,done) */
const PILL=(c,x,X,y,f)=>{const h=6;return `<rect x="${x-h}" y="${y-h}" width="${X-x+2*h}" height="${2*h}" rx="${h}" `+(f?`fill="${c}" stroke="${c}" stroke-width="4"/>`:`stroke="${c}" stroke-width="4" fill="none"/>`)};
/* name (Kevin, Dec 24, "name 2"): with the word set at 36, a line 80 long whose middle is 7 under the word's baseline, a ring of radius 11
   whose centre is 21 above the line, a stroke of 3.8, and 17 between the line's end and the word. Here at a stroke of 5 (x 5/3.8) */
const NQ=.8,NK=5/3.8*NQ,NL=KR*.8660254, /* the line as wide as know's triangle, tip to tip (Kevin, Dec 24) */NH=20.5,NR=15,NC=NR-NH,/* the line's depth, the ring's radius and its centre (Kevin, Dec 24: "name still needs to be bigger": the ring was 11.6): the ring and the line stand evenly round the middle, with a clear gap between */ /* NQ: drawn at .8 of Kevin's proportions, so beside the other signs it's a little bigger than before, not much; beside a title the line is thinned to keep them */NM=x=>`<g data-s="name">${x}</g>`;
const OW=(c,x,y,r,w)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const DAY={
  open:c=>PAREN(c,27), /* nothing to finish, so it never fills */
  arrive:(c,d)=>O(c,0,0,27)+(d?D(c,0,0,11.5):''), /* done: a small solid disc inside (Kevin, Dec 23) */
  become:(c,d)=>FT2()?PILL7(c,0,d)+PILL7(c,1,d):PILL(c,-32,8,20,d)+PILL(c,-20,20,0,d)+PILL(c,-8,32,-20,d),
  notice:(c,d)=>d?SQC(c,20)+(CENTER!=='none'?SQ_IN(c):''):SQC(c,30,true)+(CENTER==='start'?SQ_IN(c):''), /* collapses: the four corners slide in and close (Kevin, Dec 23) */
  know:(c,d)=>KNOW_SHAPE==='triangle'?(d?TRC(c,KA/.8660254)+(CENTER!=='none'?TR_IN(c):''):TRC(c,KR,true)+(CENTER==='start'?TR_IN(c):'')) /* collapses: the three corners slide in and close (Kevin, Dec 23) */
    :KNOW_SHAPE==='rest'?L(c,-38,16,38,16)+(d?`<rect x="-34" y="-0.5" width="68" height="16.5" rx="1" fill="${c}"/>`:`<rect x="-31.7" y="-10.7" width="63.4" height="9.4" rx="1" stroke="${c}" stroke-width="4.6" fill="none"/>`)
    :L(c,-38,16,38,16)+(d?D(c,0,-3.5,12):OW(c,0,-20,9.5,4.6)),
  wonder:(c,d)=>(WONDER_ROW?[[-31,0],[0,0],[31,0]]:[[0,-20],[-24,20],[24,20]]).map(([x,y])=>d?D(c,x,y,10):OW(c,x,y,7.7,4.6)).join(''), /* three dots in a row, an ellipsis, a thought left open (Dec 23, to try); WONDER_ROW=false: the triangle of dots */
  name:(c,d)=>NM(L(c,-NL,NH,NL,NH)+(d?D(c,0,NC,NR+2.5):OW(c,0,NC,NR,5))), /* name: open, solid once done today */
  incense:(c,d)=>d?`<path d="M-15 33C-9 33 -6 24.5 0 24.5C6 24.5 9 33 15 33Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`:G.incense(c), /* done: a little ash; smoke only while it burns */
  /* witness, an eye (Kevin, Dec 23, B): the sides always filled, the iris an empty dark circle, and a solid pupil once done. EYE_SIDES=false: the open-sided eye with a hollow iris */
  witness:(c,d)=>{const E='M-40 0C-24 -29 24 -29 40 0C24 29 -24 29 -40 0Z';return EYE_SIDES?`<path d="${E}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><circle r="${EYE.iris}" style="fill:var(--paper,#000)"/>`+(d?D(c,0,0,EYE.pupil):''):P(c,E)+OW(c,0,0,21.75,4.6)+(d?D(c,0,0,10.5):'')}};
/* each practice's own sign, part way (Dec 23): p from 0 (open) to 1 (done), the way home's sign finishes.
   arrive: the disc grows with each sit; become: a bar fills with each action; notice and know: the corners come in;
   wonder: a dot fills as each part passes; witness: the pupil grows */
const PROG={
  open:c=>PAREN(c,27),
  arrive:(c,p)=>O(c,0,0,27)+(p>0?D(c,0,0,11.5*Math.min(1,p)):''),
  become:(c,p)=>{if(FT2()){const n=Math.round(p*2);return PILL7(c,0,n>=1)+PILL7(c,1,n>=2)}const n=Math.round(p*3);return PILL(c,-32,8,20,n>=1)+PILL(c,-20,20,0,n>=2)+PILL(c,-8,32,-20,n>=3)},
  notice:(c,p)=>SQC(c,30-10*Math.min(1,p),false),
  know:(c,p)=>TRC(c,KR-(KR-KA/.8660254)*Math.min(1,p),false),
  wonder:(c,p)=>{const q=Math.min(1,p)*3;return [-31,0,31].map((x,i)=>{const f=Math.max(0,Math.min(1,q-i));return f>=1?D(c,x,0,10):OW(c,x,0,7.7,4.6) /* each ring fills only when its round is done (Kevin, Dec 24) */}).join('')},
  name:(c,p)=>{p=Math.max(0,Math.min(1,p));return NM(L(c,-NL,NH,NL,NH)+(p>=1?D(c,0,NC,NR+2.5):OW(c,0,NC,NR,5)+(p>0?D(c,0,NC,(NR+2.5)*p):'')))},
  witness:(c,p)=>`<path d="M-40 0C-24 -29 24 -29 40 0C24 29 -24 29 -40 0Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><circle r="${EYE.iris}" style="fill:var(--paper,#000)"/>`+(p>0?D(c,0,0,EYE.pupil*Math.min(1,p)):''),
  flow:c=>P(c,WAVE)}; /* flow: always its plain wave, white once it's open. Nobody completes it in a day, and drawn hollow it looked like stream (Kevin, Dec 27) */
/* mic(what): opens the microphone (Dec 23); a page that records asks through here rather than calling getUserMedia itself.
   A sit sets the phone's audio to 'playback', so its bell rings in silent mode. On iPhone that setting belongs to the whole
   app, not to one page, and while it holds, the microphone is refused (InvalidStateError) until the app is closed. So it is
   set for speaking first. The next sit sets 'playback' again for itself */
/* one page asks for all of them (Kevin, Dec 24: "much more seamless"). iPhone remembers a yes only for the page that asked, only until the app is closed, and only
   for some minutes once the microphone is off. Each practice is a page of its own inside home, so each one asked again. Now home does the asking and hands
   the microphone over. It's still closed as soon as a page is done with it, and home closes it itself if that page goes away first */
const LIVE=new Set();let asking=0;const sess=(w,t)=>{try{if(w.navigator.audioSession)w.navigator.audioSession.type=t}catch(e){}};
window.referentMicHost=async(what,frames)=>{asking++;let st;try{st=await navigator.mediaDevices.getUserMedia(what)}finally{asking--}
  if(frames.length){LIVE.add(st);const T=setInterval(()=>{const all=st.getTracks();if(frames.some(f=>!f.isConnected))all.forEach(t=>t.stop());
    if(all.every(t=>t.readyState==='ended')){clearInterval(T);LIVE.delete(st);if(!LIVE.size&&!asking)sess(window,'playback')}},500)} /* and the bell rings on silent again */
  return st};
function host(){let w=window;const frames=[];try{while(w.parent!==w&&w.parent.referentMicHost){frames.push(w.frameElement);w=w.parent}}catch(e){}return {w,frames}}
async function media(what){const h=host(),st=await h.w.referentMicHost(what,h.frames);if(h.w!==window)window.addEventListener('pagehide',()=>st.getTracks().forEach(t=>t.stop()),{once:true});return st}
function mic(what){const h=host(),as=t=>{sess(window,t);if(h.w!==window)sess(h.w,t)},ask=()=>media(what||{audio:true});
  as('play-and-record');return ask().catch(e=>{if(!e||e.name!=='InvalidStateError')throw e;as('auto');return ask()})}
/* micOr(o): mic(), with a way out of every problem (Kevin, Dec 23: nobody should feel trapped when recording fails). Every page that records
   uses it. If the microphone doesn't open, a page says what's wrong in plain words, with "try again", "write instead" where writing is possible, and a
   way back; if the phone has it blocked, the steps to allow it, since a web page can't open the phone's settings itself. Coming back from the settings
   with it allowed, the page says so. Gives {st} the stream, or {way:'write'|'back'} what was chosen. o: what (for mic), write and back (their words; write
   left out: no such button) */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),HOMEAPP=!!navigator.standalone||matchMedia('(display-mode: standalone)').matches;
const STEPS=IOS?(HOMEAPP?['Tap try again. If your phone asks, choose Allow.','If it doesn’t ask, close referent fully and open it again.','Still off? On your phone, open Settings, then Apps, Safari, Microphone. Choose Ask or Allow, and come back.']
    :['Tap try again. If your phone asks, choose Allow.','If it doesn’t ask, tap the button beside the address, then the three dots, Microphone, Allow.'])
  :/Android/.test(UA)?['Tap try again. If your phone asks, choose Allow.','If it doesn’t ask, open Chrome and tap the three dots, then Settings, Site settings, Microphone. Allow this page, and come back.']
  :['Tap try again, and choose Allow if you’re asked.','If you aren’t asked, allow the microphone for this page in your browser’s settings, and come back.'];
function micHelp(e,o,times){return new Promise(ok=>{const n=e&&e.name||'',off=n==='NotAllowedError'||n==='SecurityError',none=n==='NotFoundError'||n==='unsupported',busy=n==='NotReadableError';
  const t=off?'The microphone is off for referent.':none?'This phone can’t record here.':busy?'Something else is using the microphone.':'The microphone didn’t start.';
  const steps=off?STEPS:busy?['It may be a call or another app. Close it there, then try again.']:none?[]:times>1?['Close referent fully, open it again, and it should work. Nothing you’ve kept is lost.']:['This can happen after a sound has played. Trying again resets it.'];
  const d=document.createElement('div');d.className='micHelp';d.setAttribute('role','dialog');d.setAttribute('aria-label',t);
  d.style.cssText='position:fixed;inset:0;z-index:60;background:#000;color:#ad9c81;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(var(--safe-t,env(safe-area-inset-top,0px)) + 24px) 34px calc(env(safe-area-inset-bottom,0px) + 24px);font-size:16px;line-height:1.5;opacity:0;transition:opacity .4s ease;box-sizing:border-box';
  const b=(w,l,c)=>l?`<button data-w="${w}" style="font:inherit;font-size:16px;color:${c};background:none;border:0;padding:13px 20px">${l}</button>`:'';
  d.innerHTML=`<div style="max-width:330px;width:100%"><p class="mt" style="margin:0 0 20px;color:#f4dfba;font-size:19px;line-height:1.4;text-align:center">${t}</p>${steps.length>1?'<ol style="margin:0;padding:0 0 0 22px;text-align:left">'+steps.map(x=>`<li style="margin:0 0 12px;padding-left:4px">${x}</li>`).join('')+'</ol>':steps.map(x=>`<p style="margin:0;text-align:center">${x}</p>`).join('')}</div>
    <div style="display:flex;flex-direction:column;align-items:center;margin-top:30px">${none?'':b('again','try again','#f4dfba')}${b('write',o.write,none?'#f4dfba':'#ad9c81')}${b('back',o.back||'go back','#8e7f68')}</div>`;
  /* touches here are only for this page */['pointerdown','pointerup','click','touchstart','touchend'].forEach(v=>d.addEventListener(v,x=>x.stopPropagation()));
  const seen=()=>{if(document.hidden||!off)return;try{navigator.permissions.query({name:'microphone'}).then(q=>{if(q.state==='granted'&&d.isConnected){d.querySelector('.mt').textContent='The microphone is on now.';const l=d.querySelector('ol');if(l)l.remove();d.querySelector('[data-w="again"]').textContent='go on'}},()=>{})}catch(x){}};
  document.addEventListener('visibilitychange',seen);
  d.querySelectorAll('button').forEach(x=>x.onclick=()=>{document.removeEventListener('visibilitychange',seen);const w=x.dataset.w;if(w==='again'){ok({again:mic(o.what).then(st=>({st}),e=>({e}))});setTimeout(()=>d.remove(),250)}else{ok({way:w});d.style.opacity=0;d.style.pointerEvents='none';setTimeout(()=>d.remove(),400)}}); /* the touch itself asks for the microphone again */
  document.body.appendChild(d);void d.offsetWidth;d.style.opacity=1})}
async function micOr(o){o=o||{};let times=0,r;
  if(o.deaf)r={e:{name:'deaf'}};else /* it opened, and sent nothing */if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)r={e:{name:'unsupported'}};else r=await mic(o.what).then(st=>({st}),e=>({e}));
  while(r.e){const h=await micHelp(r.e,o,++times);if(h.way)return {way:h.way};r=await h.again}
  return {st:r.st}}
/* Quale Collective's sign (Kevin, Dec 24): six drops round origin's asterisk, its inverse. From signs/quale-academy-sign/academy.js:
   academySign(c, n, s): n petals filled; s .74 beside other signs (4.6, near the others' 5: the lighter 3.5 looked thin beside them, Dec 24), .85 beside a title, 1 full */
function academyShape(s){s=s||1;const small=s<.9,k=small?.9:47.5/39.7; /* g: the gap; arm: to the centre of its round end; r: a drop's round tip, outside; w: the line */
  const g=9.7*k+(small?2:0); /* small: the drops stand 2 units further out (Kevin, Dec 24: "spread out the drops just a little bit") */
  return {w:s<.8?4.6:small?4.5:5,g,arm:g*22.5/11,r:10*k}}
function academySign(c,n,s){c=c||'#f4dfba';n=n||0;const {w,g,r}=academyShape(s),q=r-w/2,a=g+w,o=g+2*r,f=v=>v.toFixed(2); /* q: the tip, middle of the line; a: the point; o: the tip's centre */
  /* each petal in plain curves, already turned, with no arc and no rotate(): the flower came out wrong in Kevin's Safari, on the cup's page and on the cup (Dec 24) */
  const k=4/3*Math.tan(Math.PI/9)*q,at=(g,s)=>[o+q*Math.cos(g)-s*k*Math.sin(g),q*Math.sin(g)+s*k*Math.cos(g)],D=80*Math.PI/180,G=[1.5,.5,-.5,-1.5].map(n=>n*D);
  const pts=[[a,0],at(G[0],0),...[0,1,2].flatMap(n=>[at(G[n],-1),at(G[n+1],1),at(G[n+1],0)])];
  return [-60,0,60,120,180,240].map((t,i)=>{const r=t*Math.PI/180,c0=Math.cos(r),s0=Math.sin(r),z=pts.map(([x,y])=>f(x*c0-y*s0)+' '+f(x*s0+y*c0));
    return `<path d="M${z[0]}L${z[1]}C${z.slice(2,5).join(' ')}C${z.slice(5,8).join(' ')}C${z.slice(8,11).join(' ')}Z" fill="${i<n?c:'none'}" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter"/>`}).join('')}
/* fit(svg): a sign beside a title (Kevin, Dec 24: "very different" sizes; know shrank, name looked tiny). Every sign is drawn in the
   same 100 box, but a flat one (name, become) or a small one fills less of it. This sets the svg's view round what is actually drawn,
   so each sign looks about as big as the others: halfway between its longest side and the side of a square of the same area. A little
   heavier or lighter line comes with it, kept within bounds */
function fitName(svg){svg.querySelectorAll('[stroke-width]').forEach(e=>e.setAttribute('stroke-width',(5*NQ).toFixed(2)));const t=svg.closest('h1,h2,h3,.pw,.t,.nm,button')||svg.parentElement,fs=parseFloat(getComputedStyle(t).fontSize)||32,u=fs/36/NK,kw=1; /* u: px per unit */
  const top=NC-NR-2.5,bot=NH-7*NK,X=NL+2.5,box=svg.closest('i')||svg;
  svg.setAttribute('viewBox',`${(-X).toFixed(2)} ${top.toFixed(2)} ${(2*X).toFixed(2)} ${(bot-top).toFixed(2)}`);
  [box,svg].forEach(e=>{e.style.setProperty('width',(2*X*u).toFixed(1)+'px','important');e.style.setProperty('height',((bot-top)*u).toFixed(1)+'px','important')});
  svg.style.setProperty('overflow','visible');box.style.setProperty('overflow','visible','important');box.style.setProperty('align-self','baseline','important');box.style.setProperty('vertical-align','baseline','important');
  box.style.setProperty('margin-right',(17*fs/36).toFixed(1)+'px','important');box.style.setProperty('margin-top','0','important');box.style.setProperty('margin-left','0','important');if(box!==svg){box.style.setProperty('display','inline-block','important');svg.style.setProperty('display','block')}}
function fitSign(svg,fill){try{if(svg.querySelector('[data-s=name]')&&svg.closest('#ftPage .t,.how .pw,h1,h2,h3'))return fitName(svg);const b=svg.getBBox();if(!b.width&&!b.height)return;svg.style.removeProperty('width');const w=b.width+5,h=b.height+5,cx=b.x+b.width/2,cy=b.y+b.height/2;
  let S=Math.sqrt(w*h)/(fill||.75);if(svg.querySelectorAll('.cp').length===3)S*=.81; /* know's open corners read small: a little bigger */
  S=Math.max(50,Math.min(100,S),h/.95,w/1.5);const Wd=Math.max(S,w/.9); /* a wide sign: a wider box, never touching its word */
  const kw=Math.min(1,S/78);svg.querySelectorAll('[stroke-width]').forEach(e=>{const o=e.dataset.sw||e.getAttribute('stroke-width');e.dataset.sw=o;e.setAttribute('stroke-width',(+o*kw).toFixed(2))}); /* the same line weight on screen, however much a sign is enlarged */ /* by area, so a flat sign (name, dwell, stream) is drawn bigger; a wide one gets a wider box, at the same height */
  svg.setAttribute('viewBox',`${(cx-Wd/2).toFixed(2)} ${(cy-S/2).toFixed(2)} ${Wd.toFixed(2)} ${S.toFixed(2)}`);if(Wd>S){const px=parseFloat(getComputedStyle(svg).height)||0;if(px)svg.style.setProperty('width',(px*Wd/S).toFixed(1)+'px','important')}}catch(e){}}
/* wonder's dots while it's held, f from 0 to 1: one lights, quickly, then the next, then the next (Kevin, Dec 24). done: already filled
   today, they dim first and light again */
const count=(c,f,done)=>[-31,0,31].map((x,i)=>{const a=Math.max(0,Math.min(1,(f-.04-i*.32)/.09)),b=done?Math.max(a,1-f/.04):a,o=(.27+.73*b).toFixed(3);
  return `<g opacity="${o}">${done?D(c,x,0,10):OW(c,x,0,7.7,4.6)}</g>`+(done||!a?'':`<g opacity="${a.toFixed(3)}">${D(c,x,0,10)}</g>`)}).join('');
/* the eye while it's held (Kevin, Dec 29): its pupil grows, from where it stands (p: how much of wonder is done) almost to the edge of the iris */
const eyeHeld=(c,p,f)=>PROG.witness(c,0)+`<circle r="${(a=>a+(EYE.iris-3-a)*f)(EYE.pupil*Math.min(1,p)).toFixed(2)}" fill="${c}"/>`;
/* the same sign while its axes grow one after another, on home's opening: r and k give each axis its length and its softness (0 to 1), in the order top to bottom, flow's, notice's;
   col(near,k): the colour. Each arm is its own shape, cut at the centre, so arms of different tones meet cleanly */
const AXES_BY=(r,k,w,g,col)=>{const h=w/2,x=(h+g)/.8660254,t=h*.5773503,cap=R=>`H${R}A${h} ${h} 0 0 1 ${R} ${h}H`;return [1,3,5,0,2,4].map(i=>{const n=!(i%2),a=i%3,f=col(n,k[a]),X=n?t:x+t;
  return `<path transform="rotate(${-90+60*i})" d="M${n?0:x} 0L${X} ${-h}${cap(r[a])}${X}Z" fill="${f}"${n?` stroke="${f}" stroke-width=".3"`:''}/>`}).join('')};
window.referentSign={FIELD,trace:(c,p,q)=>TRACE(c||'#f4dfba',+p||0,+q||0),bars:BARS,axes:AXES,axesBy:AXES_BY,count,eyeHeld:(c,p,f)=>eyeHeld(c||'#f4dfba',+p||0,+f||0),period:c=>`<svg viewBox="-20 -26 40 52" aria-hidden="true"><circle cy="5" r="12.5" fill="${c||'#f4dfba'}"/></svg>`, /* beside a note in reflect's list */mark:(n,c)=>`<svg viewBox="-20 -26 40 52" aria-hidden="true">${G[n]?G[n](c||'#f4dfba'):''}</svg>`, /* ask and note in their own small box */fit:fitSign,academy:(c,n,s)=>academySign(c||'#f4dfba',n||0,s||.74),meter,mic,media,micOr,prog:(n,c,p)=>PROG[n]?PROG[n](c||'#f4dfba',+p||0):'',day:(n,c,d)=>DAY[n]?DAY[n](c||'#f4dfba',!!d):'',saw:(lv,c)=>G.reflect(c||'#f4dfba',lv),speak:(lv,c)=>SPEAK(c||'#f4dfba',lv),g:(n,c,bg)=>G[n]?G[n](c||'#f4dfba',bg):'',svg:(n,c,cls,bg)=>`<svg viewBox="-50 -50 100 100"${cls?` class="${cls}"`:''} aria-hidden="true">${G[n]?G[n](c||'#f4dfba',bg):''}</svg>`,names:Object.keys(G),SW};
})();
