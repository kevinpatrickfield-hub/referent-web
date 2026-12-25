/* the cup, drawn large, with water in it (Kevin, Dec 23: the weekly talk is a cup; the drop is only for live Sundays). The same cup as its
   sign in signs.js. You look down into it a little, so as it empties the back edge of the water comes toward you, under the front rim.
   The field guide fills it while a talk is recorded; the cup's page empties it while the talk is heard. A voice moves the water.
   const c=referentCupWater(canvas,{paper}); each frame: c.draw(share, voice, dt, {dim}); share 0 to 1, voice 0 to about 1.2.
   c.face(lesson): the talk's own sign on the front of the cup (Kevin, Dec 24), from signs.js; face(0) takes it away. referentCupWater.NAMES: which practice each lesson is. c.on(x,y): is that point on the cup */
window.referentCupWater=function(cv,o0){const paper=!!(o0&&o0.paper),INK=paper?'#0a0a0a':'#faf9f6',INK3=paper?'10,10,10':'250,249,246',BG=paper?'#f4f2ec':'#000',BG3=paper?'244,242,236':'0,0,0'; /* paper: ink on paper, for the field guide (Dec 24) */
  const g=cv.getContext('2d'),RX=27.1,RY=9.6,RIM=-18.8,FULL=-11.58,DRY=RIM+2*RY,N=61,h=new Float32Array(N),v=new Float32Array(N),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CUP=new Path2D('M-32 -18.8A32 14.5 0 1 1 32 -18.8A32 14.5 0 1 1 -32 -18.8ZM-32 -18.8C-32 23.5 -26 33.2 0 33.2S32 23.5 32 -18.8');
  let W=0,H=0,D=1,z=1,y0=0,t=0,lv=0,since=0,rings=[];
  /* the sign goes round the cup (Kevin, Dec 24: "wrapping like against the cup"): drawn flat once, then laid on a column at a time, its sides
     narrowing and lifting as the cup turns away, as the rim does. ROUND: how tightly it turns; LIFT: how far down we look on it (know's and name's long flat lines need a little more to look wrapped; Kevin, Dec 24); AT: the middle of the cup's face, between the rim's lower edge and the inside of the bottom.
     About as the cup truly turns: any tighter and become's bars bend (Kevin, Dec 24) */
  const ROUND=25,LIFTS={know:9.5,name:7.5},AT=14.45,BOXW=31,BOXH=20.5,F=document.createElement('canvas');let on=0,want=0,fa=0,made=0;
  const put=()=>{const id=++made,n=referentCupWater.NAMES[want],LIFT=LIFTS[n]||4.5,d=referentCupWater.DRAWN[n]||n,NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');on=want;F.width=0;
    s.style.cssText='position:absolute;opacity:0;pointer-events:none';s.setAttribute('viewBox','-50 -50 100 100');s.innerHTML='<g>'+(n==='quale'?referentSign.academy(INK,0,.85):referentSign.day(d,INK,false)||referentSign.g(d,INK))+'</g>';
    document.body.append(s);const b=s.firstChild.getBBox();s.remove();if(!b.width)return;
    const m=3,w=b.width+2*m,h=b.height+2*m,k=Math.min(BOXW/(b.width+5),BOXH/(b.height+5)),q=z*D,big=3,im=new Image; /* q: the screen's pixels in one of the cup's units */
    s.removeAttribute('style');s.setAttribute('xmlns',NS);s.setAttribute('viewBox',`${b.x-m} ${b.y-m} ${w} ${h}`);s.setAttribute('width',Math.ceil(w*k*q*big));s.setAttribute('height',Math.ceil(h*k*q*big));
    im.onload=()=>{if(id!==made)return;const U=w*k/2,X=ROUND*Math.sin(Math.min(1.5,U/ROUND)),up=LIFT*(1-Math.cos(Math.min(1.5,U/ROUND)));F.width=Math.ceil(2*X*q);F.height=Math.ceil((h*k+up)*q)+2;F.up=up;const c=F.getContext('2d');
      for(let x=0;x<F.width;x++){const e=t=>Math.asin(Math.max(-1,Math.min(1,(t/q-X)/ROUND))),a=e(x),o=e(x+1),l=(a*ROUND+U)/(2*U)*im.width,r=(o*ROUND+U)/(2*U)*im.width;
        c.drawImage(im,Math.max(0,l),0,Math.max(.5,Math.min(im.width,r)-Math.max(0,l)),im.height,x,(up-LIFT*(1-Math.cos((a+o)/2)))*q,1,h*k*q)}};
    im.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(s))};
  const size=()=>{W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;z=Math.min(H*.3,280,W*.46)/66;y0=H*.4;if(want)put()};addEventListener('resize',size);size();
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
      fa+=((want?1:0)-fa)*(1-Math.exp(-dt/.35));if(fa>.004&&F.width){g.globalAlpha=fa*(1-.65*((o&&o.dim)||0));g.setTransform(1,0,0,1,0,0);g.drawImage(F,Math.round(W/2*D-F.width/2),Math.round((y0+AT*z)*D-F.height/2));g.globalAlpha=1}if(!want&&fa<.004)on=0},
    face(n){n=referentCupWater.NAMES[n]?n:0;if(n===want)return;want=n;if(n&&n!==on){fa=0;put()}}}};
/* the lessons, by number; express (it was dwell until Dec 24) is drawn as wonder, and open, the old last week, as bloom */
referentCupWater.NAMES={1:'arrive',2:'become',3:'notice',4:'know',9:'name',5:'express',7:'flow',10:'droplet',6:'witness',11:'stream',12:'dream',13:'quale',8:'open'};referentCupWater.DRAWN={open:'bloom',express:'wonder'};
