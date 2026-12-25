/* water (Kevin, Dec 23): after the sit, a drop falls, and where it lands the water begins to glow. Then the voice makes the
   ripples. The water is worked out, not drawn: one round surface, its height at each distance from the centre, moving by the
   wave equation with a little drag. The drop's landing pushes it down once; after that the voice's loudness keeps stirring
   the centre, so a loud word sends a tall ring outward, a quiet one a faint ring, and a silence lets it go still.
   referentWater(canvas, level, {fall}): level() is the voice now, 0 to about 1.2. Seen from straight above (Kevin, Dec 23), with the people in a circle around it:
   people(list, me): their places, and which is yours; you're always at the bottom, and the others stand evenly around.
   light(place, on): someone is holding their button, "I'm here"; it glows, and fades slowly after they let go.
   voice(place): whoever is being heard, or -1. Returns those and {start, stop, step(dt), landed}. */
(function(){
const N=170,RAD=126,RING=140,C=84,H=1/120,HZ=2.1,TAU=Math.PI*2; /* N: how far out the water is worked out, a point a step; RAD: how far it's seen; RING: where the people are; C: how fast a ring travels, points a second; HZ: rings a second while someone speaks */
const cl=(x,a,b)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
window.referentWater=function(cv,level,opt){
  const TI=opt&&opt.tint||[246,236,218],C3=TI.join(','),T=TI.map(x=>x/246); /* the app's warm white; tint: what the field guide draws in, so it comes out redwood once turned over onto tan */
  const g=cv.getContext('2d'),fall=!opt||opt.fall!==false,h=new Float32Array(N),v=new Float32Array(N),src=new Float32Array(N);
  for(let i=0;i<N;i++)src[i]=Math.exp(-i*i/90);
  let W=0,Hh=0,k=1,D=1,cx=0,cy=0,off=null,og=null,im=null,R=null,shade=new Float32Array(N+2);
  const T0=1.5,HANG=.9; /* the drop fades in, hangs, then lets go */
  let t=fall?0:99,lv=0,ph=0,glow=fall?0:.5,hit=!fall,who=new Map(),talker=-1,left=0,raf=0,last=0,vy=0,y=0,y0=0,sink=0;
  function size(){const b=cv.getBoundingClientRect();if(!b.width)return false;if(b.width===W&&b.height===Hh)return true;W=b.width;Hh=b.height;D=Math.min(3,devicePixelRatio||1);cv.width=W*D;cv.height=Hh*D;
    k=Math.min(1.5,W/390,Hh/320);cx=W/2;cy=Hh*.53;y0=Hh*.15;if(!hit)y=y0;
    const w=Math.round(2*RAD*k),q=w;off=document.createElement('canvas');off.width=w;off.height=q;og=off.getContext('2d');im=og.createImageData(w,q);R=new Float32Array(w*q);
    for(let j=0;j<q;j++)for(let i=0;i<w;i++){const x=(i-w/2+.5)/k,z=(j-q/2+.5)/k;R[j*w+i]=Math.hypot(x,z)}
    for(let i=3;i<im.data.length;i+=4)im.data[i]=255;return true}
  function sim(){ph+=TAU*HZ*H;const push=lv*Math.sin(ph)*1050;
    for(let i=0;i<N;i++){const a=i?h[i-1]:h[1],b=i<N-1?h[i+1]:0,lap=i?a+b-2*h[i]+(b-a)/(2*i):4*(h[1]-h[0]);
      const edge=i>N-50?(i-(N-50))/50:0;v[i]+=H*(C*C*lap-(.55+9*edge*edge)*v[i]+push*src[i])}
    for(let i=0;i<N;i++)h[i]+=H*v[i]}
  let dT=0;
  function step(dt){dt=dT=Math.min(.05,dt);t+=dt;const l=cl(level()||0,0,1.25);lv+=(l-lv)*(1-Math.exp(-dt/(l>lv?.05:.22)));
    if(!hit&&t>T0+HANG){vy+=1050*k*dt;y+=vy*dt;if(y>=cy-4*k){hit=true;sink=0;for(let i=0;i<N;i++)v[i]-=1150*Math.exp(-i*i/90)}}
    if(hit){sink+=dt;const want=.5+.5*Math.min(1,lv)+.05*Math.sin(t*TAU/9);glow+=(want-glow)*(1-Math.exp(-dt/(want>glow?.5:1.1)))}
    left+=dt;while(left>=H){if(hit)sim();left-=H}
    draw()}
  function draw(){if(!size())return;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,Hh);
    if(hit){ /* the light: a soft spot where the drop went in, and a brighter line along the top of each ring */
      for(let i=0;i<N;i++){const f=1-sm((i-62)/(RAD-64)),c=h[i]-(h[Math.abs(i-13)]+h[Math.min(N-1,i+13)])/2,crest=c>0?Math.pow(1-Math.exp(-c/3),1.7):0,dip=c<0?Math.min(1,-c/4):0; /* c: how far it stands above the water around it */
        const near=sm((i-4)/30);shade[i]=255*cl(glow*(.7*Math.exp(-i*i/620)+(.26*Math.exp(-i*i/3400)))*(1-.6*dip*near)+f*crest*near*.9,0,.98)}
      shade[N]=shade[N+1]=0;const d=im.data;for(let p=0,q=0;p<R.length;p++,q+=4){const r=R[p];let s=0;if(r<RAD){const i=r|0,e=r-i;s=shade[i]*(1-e)+shade[i+1]*e;if(s>.4)s+=((p*7919+(p>>3)*104729)%97)/97-.5}d[q]=s*T[0];d[q+1]=s*T[1];d[q+2]=s*T[2]}
      og.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(off,cx-off.width/2,cy-off.height/2)}
    if(hit)for(const [n,p] of who){const v=n===talker,on=p.on||v,want=on?1:0;p.lit+=(want-p.lit)*(1-Math.exp(-dT/(want>p.lit?.18:1.6)));p.in+=((p.gone?0:1)-p.in)*(1-Math.exp(-dT/.6));
      const da=((p.to-p.a+Math.PI*3)%TAU)-Math.PI;p.a+=da*(1-Math.exp(-dT/.7));if(p.gone&&p.in<.02){who.delete(n);continue}
      const x=cx+Math.sin(p.a)*RING*k,y=cy+Math.cos(p.a)*RING*k,b=p.lit*(v?.75+.35*Math.min(1,lv):1),rr=(3.6+2.4*b)*k;
      if(b>.03){const q=g.createRadialGradient(x,y,0,x,y,rr*4.5);q.addColorStop(0,`rgba(${C3},${(.42*b*p.in).toFixed(3)})`);q.addColorStop(1,`rgba(${C3},0)`);g.fillStyle=q;g.beginPath();g.arc(x,y,rr*4.5,0,TAU);g.fill()}
      const c=Math.round(74+176*Math.min(1,b));g.globalAlpha=p.in;g.fillStyle=`rgb(${T.map(x=>Math.round(c*x)).join()})`;g.beginPath();g.arc(x,y,rr,0,TAU);g.fill();g.globalAlpha=1}
    if(!hit||sink<.12){const a=sm(t/T0),z=.46*k,st=cl(vy/(900*k),0,1),yy=hit?y+sink*vy*.55:y;g.save();
      g.beginPath();g.rect(0,0,W,cy+1.5*k);g.clip(); /* it goes in, rather than vanishing */
      g.translate(cx,yy-13*z);g.scale(z*(1-.1*st),z*(1+.16*st));g.globalAlpha=a;g.lineWidth=5;g.lineJoin='round';g.strokeStyle=`rgb(${C3})`;g.stroke(new Path2D('M0 -29.75L-17.176 0A19.833 19.833 0 1 0 17.176 0Z'));g.restore()}}
  const run=n=>{if(!raf)return;if(!cv.isConnected){raf=0;return}step((n-last)/1000);last=n;raf=requestAnimationFrame(run)};
  return {step,start(){if(raf)return;last=performance.now();raf=requestAnimationFrame(run)},stop(){cancelAnimationFrame(raf);raf=0},landed:()=>hit,
    people(list,me){const o=list.map(q=>q[0]).sort((a,b)=>a-b),z=Math.max(0,o.indexOf(me)),n=o.length;for(const [k,p] of who)if(!o.includes(k))p.gone=true;
      o.forEach((k,i)=>{const to=TAU*((i-z+n)%n)/n+(me<0?Math.PI/n:0),on=!!list.find(q=>q[0]===k)[1],p=who.get(k);if(p){p.to=to;p.gone=false;p.on=on}else who.set(k,{a:to,to,in:0,lit:0,on,gone:false})})},
    light(n,on){const p=who.get(n);if(p)p.on=on},voice(n){talker=n}};
};
})();
