/* the cup, drawn large, with water in it (Kevin, Dec 23: the weekly talk is a cup; the drop is only for live Sundays). The same cup as its
   sign in signs.js. You look down into it a little, so as it empties the back edge of the water comes toward you, under the front rim.
   The field guide fills it while a talk is recorded; the cup's page empties it while the talk is heard. A voice moves the water.
   const c=referentCupWater(canvas,{paper}); each frame: c.draw(share, voice, dt, {dim}); share 0 to 1, voice 0 to about 1.2.
   c.face(lesson): the talk's own sign on the front of the cup (Kevin, Dec 24), from signs.js; face(0) takes it away. referentCupWater.NAMES: which practice each lesson is. c.on(x,y): is that point on the cup */
window.referentCupWater=function(cv,o0){const paper=!!(o0&&o0.paper),INK=paper?'#0a0a0a':'#faf9f6',INK3=paper?'10,10,10':'250,249,246',BG=paper?'#f4f2ec':'#000',BG3=paper?'244,242,236':'0,0,0'; /* paper: ink on paper, for the field guide (Dec 24) */
  const g=cv.getContext('2d'),RX=27.1,RY=9.6,RIM=-18.8,FULL=-11.58,DRY=RIM+2*RY,N=61,h=new Float32Array(N),v=new Float32Array(N),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CUP=new Path2D('M-32 -18.8A32 14.5 0 1 1 32 -18.8A32 14.5 0 1 1 -32 -18.8ZM-32 -18.8C-32 23.5 -26 33.2 0 33.2S32 23.5 32 -18.8');
  let W=0,H=0,D=1,z=1,y0=0,t=0,lv=0,since=0,rings=[];
  /* the sign goes round the cup (Kevin, Dec 24: "wrapping like against the cup"): its lines are followed point by point and bent as the cup turns away,
     the sides narrowing and lifting as the rim does, then drawn as lines like the cup's own. No picture in between, which Safari may cut up badly (Kevin saw become come out wrong).
     ROUND: how tightly it turns, about as the cup truly does; any tighter and become's bars bend. LIFT: how far down we look on it (know's and name's long
     flat lines need a little more to look wrapped). AT: the middle of the cup's face, between the rim's lower edge and the inside of the bottom */
  const ROUND=25,LIFTS={know:9.5,name:7.5},AT=14.45,BOXW=31,BOXH=20.5;let on=0,want=0,fa=0,F=[];
  const put=()=>{const n=referentCupWater.NAMES[want],lift=LIFTS[n]||4.5,d=referentCupWater.DRAWN[n]||n,s=document.createElementNS('http://www.w3.org/2000/svg','svg');on=want;F=[];
    s.style.cssText='position:absolute;left:0;top:0;width:100px;height:100px;opacity:0;pointer-events:none';s.setAttribute('viewBox','-50 -50 100 100');s.innerHTML='<g>'+(n==='quale'?referentSign.academy(INK,0,.85):referentSign.day(d,INK,false)||referentSign.g(d,INK))+'</g>';
    document.body.append(s);const root=s.firstChild,b=root.getBBox();if(!b.width){s.remove();return}
    const k=Math.min(BOXW/(b.width+5),BOXH/(b.height+5)),cx=b.x+b.width/2,cy=b.y+b.height/2,up=lift*(1-Math.cos(b.width*k/2/ROUND)),out=root.getCTM().inverse();
    const bend=(x,y)=>{const a=(x-cx)*k/ROUND;return [ROUND*Math.sin(a),(y-cy)*k-lift*(1-Math.cos(a))+up/2]};
    root.querySelectorAll('path,line,circle,rect').forEach(el=>{const m=out.multiply(el.getCTM()),c=getComputedStyle(el),len=el.getTotalLength(),N=Math.max(2,Math.ceil(len*2)),p=new Path2D();
      let q=null;for(let i=0;i<=N;i++){const o=el.getPointAtLength(len*i/N),x=m.a*o.x+m.c*o.y+m.e,y=m.b*o.x+m.d*o.y+m.f,[X,Y]=bend(x,y);if(!q||Math.hypot(x-q[0],y-q[1])>3)p.moveTo(X,Y);else p.lineTo(X,Y);q=[x,y]} /* a leap is a new line */
      if(/^(circle|rect)$/.test(el.tagName)||/z\s*$/i.test(el.getAttribute('d')||''))p.closePath();
      F.push({p,fill:c.fill,stroke:c.stroke,w:parseFloat(c.strokeWidth)*Math.hypot(m.a,m.b)*k,cap:c.strokeLinecap,join:c.strokeLinejoin})});s.remove()};
  const size=()=>{W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;z=Math.min(H*.3,280,W*.46)/66;y0=H*.4};addEventListener('resize',size);size();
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
      fa+=((want?1:0)-fa)*(1-Math.exp(-dt/.35));if(fa>.004&&F.length){g.save();g.translate(W/2,y0+AT*z);g.scale(z,z);g.globalAlpha=fa*(1-.65*((o&&o.dim)||0));for(const l of F){if(l.fill!=='none'){g.fillStyle=l.fill;g.fill(l.p)}if(l.stroke!=='none'){g.strokeStyle=l.stroke;g.lineWidth=l.w;g.lineCap=l.cap;g.lineJoin=l.join;g.stroke(l.p)}}g.restore()}if(!want&&fa<.004)on=0},
    face(n){n=referentCupWater.NAMES[n]?n:0;if(n===want)return;want=n;if(n&&n!==on){fa=0;put()}}}};
/* the lessons, by number; speak (dwell, then express, until Dec 24) is drawn as wonder, and open, the old last week, as bloom */
referentCupWater.NAMES={1:'arrive',2:'become',3:'notice',4:'know',9:'name',5:'speak',7:'flow',10:'droplet',6:'witness',11:'stream',12:'dream',13:'quale',8:'open'};referentCupWater.DRAWN={open:'bloom',speak:'wonder'};
