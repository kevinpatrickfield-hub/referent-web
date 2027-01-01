/* sounds.js: a sound of its own for each section of a flow, told apart by what it's like and not by how many times it rings (Kevin, Jan 1: "I'd rather not
   have the number of dings signify anything", "all be very dynamic and different"). Each is worked out on the phone, at the rate asked for, and goes by its
   name into sittrack.js, for the page and for the track. To change one, change it here; a recording could take its place with referentTrack.add(name,address) */
(()=>{const TAU=2*Math.PI;
/* partials: [pitch, loudness, seconds to fade to nothing, seconds to swell, when] */
const ring=(R,len,P,a=new Float32Array(Math.round(len*R)))=>{for(const [f,g,T,up=.004,t0=0] of P){if(f>R*.45)continue;const i0=Math.round(t0*R),n=Math.min(a.length,i0+Math.round(T*R));
  for(let i=i0;i<n;i++){const t=(i-i0)/R;a[i]+=g*(t<up?t/up:Math.pow(.0001,(t-up)/(T-up)))*Math.sin(TAU*f*t)}}
  const e=Math.round(.3*R);if(len>1)for(let i=0;i<e;i++)a[a.length-1-i]*=i/e;return a};
const noise=s=>()=>{s=(s*16807)%2147483647;return s/1073741823.5-1}; /* the same each time */
const SOUNDS={
  /* arrive: a singing bowl, low and struck softly. Half as long as it was (Kevin: too long) */
  bowl:R=>ring(R,5,[[220,.3,7.5,.015],[220.8,.1,7,.015],[597,.12,4.2,.008],[1118,.035,2]]),
  /* open: a click (Kevin: "I liked the click we had before") */
  click:R=>ring(R,.12,[[1640,.5,.07,.001],[2510,.3,.045,.001],[4100,.16,.02,.001]]),
  /* notice: a shutter, far off and soft: two dull taps, hardly any hiss (Kevin: too much of a shutter) */
  shutter:R=>{const a=new Float32Array(Math.round(.3*R)),N=noise(7);for(const [t0,g] of [[0,.5],[.1,.8]]){let p=0,q=0;for(let i=0,i0=Math.round(t0*R),w=1-Math.exp(-TAU*900/R);i<.08*R;i++){p+=w*(N()-p);q+=w*(p-q);a[i0+i]+=g*Math.min(1,i/R/.002)*Math.exp(-i/R/.014)*q}}
    return ring(R,.3,[[520,.13,.07,.002],[410,.2,.1,.002,.1],[205,.16,.12,.002,.1]],a)},
  /* know: a temple bell in the middle, more than an octave below the hand bell it was (Kevin: way too high); its third and fifth keep it apart from the bowl */
  temple:R=>ring(R,5,[[523,.24,6.5,.004],[524.2,.06,6,.004],[262,.07,5,.01],[627,.09,4,.004],[784,.06,3,.003],[1046,.09,2.6,.003],[1570,.03,1.3,.002]]),
  /* become: two wood blocks */
  wood:R=>ring(R,.95,[0,.34].flatMap((t,i)=>[[330,.5,.42,.002,t],[655,.22,.24,.002,t],[1240,.14,.09,.002,t]])),
  /* wonder: 3 notes of a wind chime, rising (Kevin: it was too complex) */
  chimes:R=>ring(R,4,[[0,784,.17],[.36,1047,.15],[.72,1568,.11]].flatMap(([t,f,g])=>[[f,g,3.2,.003,t],[f*2.76,g*.2,.6,.002,t]])),
  /* a reading: water poured into a cup, rising as it fills (Kevin). Bubbles, each a small falling note that bends upward, over a little of the stream's own hiss */
  pour:R=>{const L=2.3,a=new Float32Array(Math.round((L+.3)*R)),N=noise(23),U=()=>(N()+1)/2;let p=0,q=0,o=0;
    const env=t=>Math.min(1,t/.25)*Math.min(1,Math.max(0,(L-t)/.5));
    for(let i=0;i<L*R;i++){const t=i/R,c=700+500*t/L,w=1-Math.exp(-TAU*c/R),v=1-Math.exp(-TAU*300/R);p+=w*(N()-p);o+=w*(p-o);q+=v*(o-q);a[i]+=.11*env(t)*(o-q)}
    for(let t=.04;t<L-.1;t+=.006+.022*U()){const f=(330+900*U()*U())*(1+.55*t/L),d=.018+.035*U(),g=(.05+.15*U()*U())*env(t),b=1+2.5*U();let ph=0;
      for(let i=0,i0=Math.round(t*R);i<d*5*R&&i0+i<a.length;i++){const u=i/R;ph+=TAU*f*(1+b*u)/R;a[i0+i]+=g*Math.min(1,u/.002)*Math.exp(-u/d)*Math.sin(ph)}}
    return a},
  /* the whole flow: a gong, soft, and gone in a few seconds (Kevin: "too long and intense") */
  gong:R=>ring(R,6.5,[[131,.16,8.5,.05],[196,.2,9,.05],[197,.06,8.5,.05],[294,.07,5.5,.08],[392,.07,5,.08],[541,.025,3,.1]])
};
/* so that they're about as loud as each other, to the ear */
const LOUD={bowl:1.2,click:1.1,shutter:2.1,temple:.65,wood:1.25,pour:1.2,gong:1.45};
for(const k in SOUNDS)referentTrack.add(k,R=>SOUNDS[k](R).map(x=>x*(LOUD[k]||1)))})();
