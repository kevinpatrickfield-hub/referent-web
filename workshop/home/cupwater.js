/* the cup, drawn large, with water in it (Kevin, Dec 23: the weekly talk is a cup; the drop is only for live Sundays). The same cup as its
   sign in signs.js. You look down into it a little, so as it empties the back edge of the water comes toward you, under the front rim.
   The field guide fills it while a talk is recorded; the cup's page empties it while the talk is heard. A voice moves the water.
   const c=referentCupWater(canvas,{paper}); each frame: c.draw(share, voice, dt, {dim}); share 0 to 1, voice 0 to about 1.2.
   c.face(lesson): the talk's own sign on the front of the cup (Kevin, Dec 24), from signs.js; face(0) takes it away. referentCupWater.NAMES: which practice each lesson is. c.on(x,y): is that point on the cup */
window.referentCupWater=function(cv,o0){const paper=!!(o0&&o0.paper),INK=paper?'#0a0a0a':'#faf9f6',INK3=paper?'10,10,10':'250,249,246',BG=paper?'#f4f2ec':'#000',BG3=paper?'244,242,236':'0,0,0'; /* paper: ink on paper, for the field guide (Dec 24) */
  const g=cv.getContext('2d'),RX=27.1,RY=9.6,RIM=-18.8,FULL=-11.58,DRY=RIM+2*RY,N=61,h=new Float32Array(N),v=new Float32Array(N),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CUP=new Path2D('M-32 -18.8A32 14.5 0 1 1 32 -18.8A32 14.5 0 1 1 -32 -18.8ZM-32 -18.8C-32 23.5 -26 33.2 0 33.2S32 23.5 32 -18.8');
  let W=0,H=0,D=1,z=1,y0=0,t=0,lv=0,since=0,rings=[];
  const F=document.createElementNS('http://www.w3.org/2000/svg','svg');F.setAttribute('viewBox','-32 -32 64 64');F.setAttribute('aria-hidden','true');F.style.cssText='position:absolute;pointer-events:none;overflow:visible;opacity:0';cv.after(F);let on=0,want=0,fa=0;
  /* every sign fits the same small space on the front, under the rim: a maker's mark, well under half what it was (Kevin, Dec 24) */
  const put=()=>{const n=referentCupWater.NAMES[want],d=referentCupWater.DRAWN[n]||n;F.innerHTML='<g>'+(n==='quale'?referentSign.academy(INK,0,.85):referentSign.day(d,INK,false)||referentSign.g(d,INK))+'</g>';const b=F.firstChild.getBBox();if(!b.width)return;const k=Math.min(11.5/(b.width+5),7.7/(b.height+5));F.firstChild.setAttribute('transform',`translate(0 14) scale(${k.toFixed(4)}) translate(${(-b.x-b.width/2).toFixed(2)} ${(-b.y-b.height/2).toFixed(2)})`);on=want};
  const size=()=>{W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;z=Math.min(H*.3,280,W*.46)/66;y0=H*.4;F.style.width=F.style.height=64*z+'px';F.style.left=W/2-32*z+'px';F.style.top=y0-32*z+'px'};addEventListener('resize',size);size();
  return {size,on:(x,y)=>Math.abs(x-W/2)<z*38&&Math.abs(y-y0)<z*40,
    draw(share,voice,dt,o){t+=dt;lv+=(voice-lv)*(1-Math.exp(-dt/(voice>lv?.05:.22)));
      for(let k=0;k<4;k++){const q=dt/4,push=still?0:lv*Math.sin(t*14+k*.06)*150;for(let i=0;i<N;i++){const x=(i-N/2)/6;v[i]+=q*(700*(h[Math.max(0,i-1)]+h[Math.min(N-1,i+1)]-2*h[i])-2*v[i]-9*h[i]+push*Math.exp(-x*x))}for(let i=0;i<N;i++)h[i]+=q*v[i]}
      since+=dt;if(!still&&lv>.12&&since>.3){since=0;rings.push({r:.05,a:Math.min(1,lv)})}rings.forEach(r=>r.r+=dt*.42);rings=rings.filter(r=>r.r<1.1);
      g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);const gl=g.createRadialGradient(W/2,y0-z*10,z*8,W/2,y0-z*10,z*76);gl.addColorStop(0,`rgba(${INK3},${(.05+.13*lv)*(paper?.6:1)})`);gl.addColorStop(1,`rgba(${INK3},0)`);g.fillStyle=gl;g.fillRect(0,0,W,H);
      g.save();g.translate(W/2,y0);g.scale(z,z);g.globalAlpha=1-.65*((o&&o.dim)||0);g.fillStyle=BG;g.fill(CUP);g.beginPath();g.ellipse(0,RIM,32,14.5,0,0,7);g.fill();
      if(share>.002){const c=DRY+(FULL-DRY)*Math.min(1,share),a=Math.min(1,share*6);g.save();g.beginPath();g.ellipse(0,RIM,RX,RY,0,0,7);g.clip();
        g.beginPath();g.moveTo(-RX,c);for(let i=0;i<N;i++){const x=-RX+2*RX*i/(N-1);g.lineTo(x,c-RY*Math.sqrt(Math.max(0,1-(x/RX)**2))+(h[i]*.34+.12*Math.sin(t*1.3+i*.12))*a)}g.lineTo(RX,20);g.lineTo(-RX,20);g.closePath();g.fillStyle=INK;g.fill();g.clip();
        g.lineWidth=.55;for(const r of rings){g.strokeStyle=`rgba(${BG3},${(.55*r.a*(1-r.r/1.1)).toFixed(3)})`;g.beginPath();g.ellipse(0,(c-RY+RIM+RY)/2,RX*r.r,RY*r.r,0,0,7);g.stroke()}
        g.restore()}
      g.lineWidth=3.2;g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.stroke(CUP);g.restore();
      fa+=((want?1:0)-fa)*(1-Math.exp(-dt/.35));F.style.opacity=fa<.004?0:fa*(1-.65*((o&&o.dim)||0));if(!want&&fa<.004)on=0},
    face(n){n=referentCupWater.NAMES[n]?n:0;if(n===want)return;want=n;if(n&&n!==on){fa=0;put()}}}};
/* the lessons, by number; dwell is drawn as wonder, and open, the old last week, as bloom */
referentCupWater.NAMES={1:'arrive',2:'become',3:'notice',4:'know',9:'name',5:'dwell',7:'flow',10:'droplet',6:'witness',11:'stream',12:'dream',13:'quale',8:'open'};referentCupWater.DRAWN={open:'bloom',dwell:'wonder'};
