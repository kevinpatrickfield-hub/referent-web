/* water (Kevin, Dec 23): after the sit, a drop falls, and where it lands the water begins to glow. Then the voice makes the
   ripples. The water is worked out, not drawn: one round surface, its height at each distance from the centre, moving by the
   wave equation with a little drag. The drop's landing pushes it down once; after that the voice's loudness keeps stirring
   the centre, so a loud word sends a tall ring outward, a quiet one a faint ring, and a silence lets it go still.
   referentWater(canvas, level, {fall}): level() is the voice now, 0 to about 1.2. Returns {start, stop, step(dt), touch(x, y)}.
   touch: a small ripple where someone touched the water, x and y from -1 to 1 across it; it says "I can hear you". */
(function(){
const N=230,C=84,H=1/120,HZ=2.1,TILT=.36,TAU=Math.PI*2; /* N: how far out the water is worked out, a point a step; C: how fast a ring travels, points a second; HZ: rings a second while someone speaks */
const cl=(x,a,b)=>x<a?a:x>b?b:x,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
window.referentWater=function(cv,level,opt){
  const g=cv.getContext('2d'),fall=!opt||opt.fall!==false,h=new Float32Array(N),v=new Float32Array(N),src=new Float32Array(N);
  for(let i=0;i<N;i++)src[i]=Math.exp(-i*i/90);
  let W=0,Hh=0,k=1,D=1,cx=0,cy=0,off=null,og=null,im=null,R=null,shade=new Float32Array(N+2);
  const T0=1.5,HANG=.9; /* the drop fades in, hangs, then lets go */
  let t=fall?0:99,lv=0,ph=0,glow=fall?0:.5,hit=!fall,touches=[],left=0,raf=0,last=0,vy=0,y=0,y0=0,sink=0;
  function size(){const b=cv.getBoundingClientRect();if(!b.width)return false;if(b.width===W&&b.height===Hh)return true;W=b.width;Hh=b.height;D=Math.min(3,devicePixelRatio||1);cv.width=W*D;cv.height=Hh*D;
    k=Math.min(1.5,W/390);cx=W/2;cy=Hh*.66;y0=Hh*.2;if(!hit)y=y0;
    const w=Math.round(Math.min(W,2*N*k)),q=Math.round(2*N*k*TILT);off=document.createElement('canvas');off.width=w;off.height=q;og=off.getContext('2d');im=og.createImageData(w,q);R=new Float32Array(w*q);
    for(let j=0;j<q;j++)for(let i=0;i<w;i++){const x=(i-w/2+.5)/k,z=(j-q/2+.5)/k/TILT;R[j*w+i]=Math.hypot(x,z)}
    for(let i=3;i<im.data.length;i+=4)im.data[i]=255;return true}
  function sim(){ph+=TAU*HZ*H;const push=lv*Math.sin(ph)*1050;
    for(let i=0;i<N;i++){const a=i?h[i-1]:h[1],b=i<N-1?h[i+1]:0,lap=i?a+b-2*h[i]+(b-a)/(2*i):4*(h[1]-h[0]);
      const edge=i>N-60?(i-(N-60))/60:0;v[i]+=H*(C*C*lap-(.55+9*edge*edge)*v[i]+push*src[i])}
    for(let i=0;i<N;i++)h[i]+=H*v[i]}
  function step(dt){dt=Math.min(.05,dt);t+=dt;const l=cl(level()||0,0,1.25);lv+=(l-lv)*(1-Math.exp(-dt/(l>lv?.05:.22)));
    if(!hit&&t>T0+HANG){vy+=1050*k*dt;y+=vy*dt;if(y>=cy-4*k){hit=true;sink=0;for(let i=0;i<N;i++)v[i]-=1150*Math.exp(-i*i/90)}}
    if(hit){sink+=dt;const want=.5+.5*Math.min(1,lv)+.05*Math.sin(t*TAU/9);glow+=(want-glow)*(1-Math.exp(-dt/(want>glow?.5:1.1)))}
    left+=dt;while(left>=H){if(hit)sim();left-=H}
    draw()}
  function draw(){if(!size())return;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,Hh);
    if(hit){ /* the light: a soft spot where the drop went in, and a brighter line along the top of each ring */
      for(let i=0;i<N;i++){const f=1-sm((i-95)/(N-105)),c=h[i]-(h[Math.abs(i-13)]+h[Math.min(N-1,i+13)])/2,crest=c>0?Math.pow(1-Math.exp(-c/3),1.7):0,dip=c<0?Math.min(1,-c/4):0; /* c: how far it stands above the water around it */
        const near=sm((i-4)/30);shade[i]=255*cl(glow*(.7*Math.exp(-i*i/620)+.26*Math.exp(-i*i/5200))*(1-.6*dip*near)+f*crest*near*.9,0,.98)}
      shade[N]=shade[N+1]=0;const d=im.data;for(let p=0,q=0;p<R.length;p++,q+=4){const r=R[p];let s=0;if(r<N-1){const i=r|0,e=r-i;s=shade[i]*(1-e)+shade[i+1]*e;if(s>.4)s+=((p*7919+(p>>3)*104729)%97)/97-.5}d[q]=s;d[q+1]=s*.996;d[q+2]=s*.984}
      og.putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(off,cx-off.width/2,cy-off.height/2)}
    touches=touches.filter(q=>t-q.t<2.6);for(const q of touches)for(let j=0;j<2;j++){const e=t-q.t-j*.32;if(e<=0)continue;const f=e/2.2;if(f>=1)continue;const rr=(4+40*(1-Math.pow(1-f,2)))*k;
      g.beginPath();g.ellipse(cx+q.x*.8*W/2,cy+q.y*78*k,rr,rr*TILT,0,0,TAU);g.lineWidth=(1.7-f)*k;g.strokeStyle=`rgba(250,249,246,${((j?.4:.75)*Math.pow(1-f,1.4)).toFixed(3)})`;g.stroke()}
    if(!hit||sink<.12){const a=sm(t/T0),z=.46*k,st=cl(vy/(900*k),0,1),yy=hit?y+sink*vy*.55:y;g.save();
      g.beginPath();g.rect(0,0,W,cy+1.5*k);g.clip(); /* it goes in, rather than vanishing */
      g.translate(cx,yy-13*z);g.scale(z*(1-.1*st),z*(1+.16*st));g.globalAlpha=a;g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#faf9f6';g.stroke(new Path2D('M0 -29.75L-17.176 0A19.833 19.833 0 1 0 17.176 0Z'));g.restore()}}
  const run=n=>{if(!raf)return;if(!cv.isConnected){raf=0;return}step((n-last)/1000);last=n;raf=requestAnimationFrame(run)};
  return {step,start(){if(raf)return;last=performance.now();raf=requestAnimationFrame(run)},stop(){cancelAnimationFrame(raf);raf=0},landed:()=>hit,
    touch(x,y){if(hit&&touches.length<40)touches.push({x:cl(x,-1,1),y:cl(y,-1,1),t})},
    at:(px,py)=>({x:cl((px-cx)/(.8*W/2),-1,1),y:cl((py-cy)/(78*k),-1,1)})}};
})();
