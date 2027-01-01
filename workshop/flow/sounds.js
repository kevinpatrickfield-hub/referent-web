/* sounds.js: a sound of its own for each section of a flow, told apart by what it's like and not by how many times it rings (Kevin, Jan 1: "I'd rather not
   have the number of dings signify anything", "all be very dynamic and different"). Each is worked out on the phone, at the rate asked for, and goes by its
   name into sittrack.js, for the page and for the track. To change one, change it here; a recording could take its place with referentTrack.add(name,address) */
(()=>{const TAU=2*Math.PI;
/* partials: [pitch, loudness, seconds to fade to nothing, seconds to swell, when] */
const ring=(R,len,P,a=new Float32Array(Math.round(len*R)))=>{for(const [f,g,T,up=.004,t0=0] of P){if(f>R*.45)continue;const i0=Math.round(t0*R),n=Math.min(a.length,i0+Math.round(T*R));
  for(let i=i0;i<n;i++){const t=(i-i0)/R;a[i]+=g*(t<up?t/up:Math.pow(.0001,(t-up)/(T-up)))*Math.sin(TAU*f*t)}}
  const e=Math.round(.3*R);if(len>1)for(let i=0;i<e;i++)a[a.length-1-i]*=i/e;return a};
const noise=s=>()=>{s=(s*16807)%2147483647;return s/1073741823.5-1}; /* the same each time */
/* All of them are short and struck, one family: wood, bamboo, clay (Kevin, Jan 1: "anything that persists ends up sounding not as good", "the longer they
   sustain, the more that the iPhone buzzes"). They're told apart by pitch, by what's struck, and by how */
const SOUNDS={
  /* arrive: a length of bamboo, tapped: hollow, a little longer than open */
  bamboo:R=>{const a=ring(R,.6,[[587,.42,.5,.003],[592,.12,.42,.003],[1765,.15,.2,.002],[2940,.04,.08,.001]]),N=noise(5);let p=0;for(let i=0;i<.03*R;i++){p+=.45*(N()-p);a[i]+=.14*p*Math.min(1,i/R/.002)*Math.exp(-i/R/.007)}return a},
  /* open: a click (Kevin: "I liked the click we had before") */
  click:R=>ring(R,.12,[[1640,.5,.07,.001],[2510,.3,.045,.001],[4100,.16,.02,.001]]),
  /* notice: one tap, as open's click is, lower and rounder (Kevin: a shutter was too harsh, "it should be more like open") */
  tap:R=>ring(R,.2,[[940,.5,.13,.002],[1490,.2,.08,.002],[2350,.06,.03,.001]]),
  /* know: a big round wooden drum, soft, its pitch falling as it's struck */
  drum:R=>{const a=ring(R,.8,[[900,.1,.1,.003],[640,.12,.25,.004]]);let ph=0;for(let i=0;i<a.length;i++){const t=i/R;ph+=TAU*(300+110*Math.exp(-t/.05))/R;a[i]+=.5*Math.min(1,t/.006)*Math.exp(-t/.085)*(Math.sin(ph)+.22*Math.sin(2*ph))}return a},
  /* become: two wood blocks */
  wood:R=>ring(R,.95,[0,.34].flatMap((t,i)=>[[330,.5,.42,.002,t],[655,.22,.24,.002,t],[1240,.14,.09,.002,t]])),
  /* wonder: 3 soft wooden keys, rising, none of them ringing on */
  keys:R=>ring(R,1.5,[[0,392,.34],[.26,523,.3],[.52,784,.24]].flatMap(([t,f,g])=>[[f,g,.75,.005,t],[f*3.95,g*.16,.16,.002,t]])),
  /* a reading: a cup set down on a wooden table: the table's short knock, and then hardly any ring from the cup (Kevin). Water, worked out here, didn't sound like water */
  cup:R=>ring(R,.6,[[440,.42,.16,.002],[690,.26,.12,.002],[1180,.14,.07,.001],[1420,.07,.3,.002,.05],[2530,.03,.16,.001,.05]]),
  /* the whole flow: a wooden board struck with a mallet, slowly and then faster, as a temple calls people to sit. Made to be heard from another room */
  board:R=>ring(R,2.6,[[0,1],[.62,.92],[1.08,.84],[1.4,.74],[1.62,.62],[1.78,.5],[1.91,.38]].flatMap(([t,g])=>[[494,.42*g,.34,.002,t],[835,.26*g,.2,.002,t],[1290,.2*g,.12,.001,t],[2210,.08*g,.05,.001,t]]))
};
/* so that they're about as loud as each other, to the ear */
const LOUD={click:1.1,cup:1.2,wood:1.25};
for(const k in SOUNDS)referentTrack.add(k,R=>SOUNDS[k](R).map(x=>x*(LOUD[k]||1)))})();
