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
  /* notice: one tap, as open's click is, lower and rounder (Kevin: a shutter was too harsh, "it should be more like open") */
  tap:R=>ring(R,.2,[[940,.5,.13,.002],[1490,.2,.08,.002],[2350,.06,.03,.001]]),
  /* know: a temple bell in the middle, more than an octave below the hand bell it was (Kevin: way too high); its third and fifth keep it apart from the bowl */
  temple:R=>ring(R,5,[[523,.24,6.5,.004],[524.2,.06,6,.004],[262,.07,5,.01],[627,.09,4,.004],[784,.06,3,.003],[1046,.09,2.6,.003],[1570,.03,1.3,.002]]),
  /* become: two wood blocks */
  wood:R=>ring(R,.95,[0,.34].flatMap((t,i)=>[[330,.5,.42,.002,t],[655,.22,.24,.002,t],[1240,.14,.09,.002,t]])),
  /* wonder: 3 notes of a low chime, rising, each nearly gone as the next one comes, so they don't rub */
  chimes:R=>ring(R,3.4,[[0,392,.13],[.42,523,.11],[.84,784,.075]].flatMap(([t,f,g])=>[[f,g,2.4,.012,t],[f*2.76,g*.18,.6,.006,t]])),
  /* a reading: a cup set down on a wooden table: the table's short knock, and then hardly any ring from the cup (Kevin). Water, worked out here, didn't sound like water */
  cup:R=>ring(R,.6,[[440,.42,.16,.002],[690,.26,.12,.002],[1180,.14,.07,.001],[1420,.07,.3,.002,.05],[2530,.03,.16,.001,.05]]),
  /* the whole flow: a gong, soft, and gone in a few seconds (Kevin: "too long and intense"). Its tones are far apart: close together, they made a phone's speaker buzz */
  gong:R=>ring(R,6.5,[[311,.11,8.5,.09],[590,.05,7,.11],[900,.03,5,.13],[1240,.012,3.5,.15]])
};
/* so that they're about as loud as each other, to the ear */
const LOUD={click:1.1,chimes:1.35,cup:1.2,temple:.65,wood:1.25};
for(const k in SOUNDS)referentTrack.add(k,R=>SOUNDS[k](R).map(x=>x*(LOUD[k]||1)))})();
