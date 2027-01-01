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
  /* arrive: a singing bowl, struck softly. Nothing below 300 in it, or in the others that ring: lower than that, or louder, a phone's small speaker fuzzed (Kevin) */
  bowl:R=>ring(R,5,[[330,.15,7.5,.025],[330.7,.05,7,.025],[894,.08,4.2,.012],[1650,.02,2,.01]]),
  /* open: a click (Kevin: "I liked the click we had before") */
  click:R=>ring(R,.12,[[1640,.5,.07,.001],[2510,.3,.045,.001],[4100,.16,.02,.001]]),
  /* notice: a shutter, soft and only once (Kevin: "a single shutter") */
  shutter:R=>{const a=new Float32Array(Math.round(.12*R)),N=noise(7),w=1-Math.exp(-TAU*2200/R),v=1-Math.exp(-TAU*350/R);let p=0,q=0,o=0;
    for(let i=0;i<a.length;i++){const t=i/R;p+=w*(N()-p);o+=w*(p-o);q+=v*(o-q);a[i]=(o-q)*Math.min(1,t/.0015)*(.9*Math.exp(-t/.009)+.35*Math.exp(-t/.022))}return ring(R,.12,[[620,.12,.06,.001]],a)},
  /* know: a temple bell in the middle, more than an octave below the hand bell it was (Kevin: way too high); its third and fifth keep it apart from the bowl */
  temple:R=>ring(R,5,[[523,.24,6.5,.004],[524.2,.06,6,.004],[262,.07,5,.01],[627,.09,4,.004],[784,.06,3,.003],[1046,.09,2.6,.003],[1570,.03,1.3,.002]]),
  /* become: two wood blocks */
  wood:R=>ring(R,.95,[0,.34].flatMap((t,i)=>[[330,.5,.42,.002,t],[655,.22,.24,.002,t],[1240,.14,.09,.002,t]])),
  /* wonder: 3 notes of a wind chime, rising (Kevin: it was too complex), each nearly gone as the next one comes, so they don't rub */
  chimes:R=>ring(R,3.4,[[0,784,.1],[.42,1047,.085],[.84,1568,.06]].flatMap(([t,f,g])=>[[f,g,2.2,.012,t],[f*2.76,g*.15,.5,.006,t]])),
  /* a reading: a clay cup, set down. (Water, worked out here, didn't sound like water: Kevin. A recording of a real pour could take its place) */
  cup:R=>ring(R,1.3,[[340,.2,.12,.002],[905,.16,1.1,.002],[911,.05,1,.002],[1730,.07,.6,.002],[2480,.04,.35,.001]]),
  /* the whole flow: a gong, soft, and gone in a few seconds (Kevin: "too long and intense") */
  gong:R=>ring(R,6.5,[[311,.085,8.5,.07],[312,.05,8,.07],[415,.07,7,.08],[466,.05,6,.1],[622,.04,5,.12],[831,.02,3.5,.15]])
};
/* so that they're about as loud as each other, to the ear */
const LOUD={click:1.1,shutter:1.4,chimes:1.2,temple:.65,wood:1.25};
for(const k in SOUNDS)referentTrack.add(k,R=>SOUNDS[k](R).map(x=>x*(LOUD[k]||1)))})();
