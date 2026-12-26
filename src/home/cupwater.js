/* the cup, drawn large, with water in it (Kevin, Dec 23: the weekly talk is a cup; the drop is only for live Sundays). The same cup as its
   sign in signs.js. You look down into it a little, so as it empties the back edge of the water comes toward you, under the front rim.
   The field guide fills it while a talk is recorded; the cup's page empties it while the talk is heard. A voice moves the water.
   const c=referentCupWater(canvas,{paper}); each frame: c.draw(share, voice, dt, {dim}); share 0 to 1, voice 0 to about 1.2.
   c.face(lesson): the talk's own sign on the front of the cup (Kevin, Dec 24), from signs.js; face(0) takes it away. referentCupWater.NAMES: which practice each lesson is. c.on(x,y): is that point on the cup */
window.referentCupWater=function(cv,o0){const paper=!!(o0&&o0.paper),INK=paper?'#6b3322':'#f4dfba',INK3=paper?'107,51,34':'244,223,186',BG=paper?'#dccaa8':'#000',BG3=paper?'220,202,168':'0,0,0'; /* paper: ink on paper, for the field guide (Dec 24), in the tan and ink of the family's field notes. No glow there: so faint a brown turns green */
  const g=cv.getContext('2d'),RX=27.1,RY=9.6,RIM=-18.8,FULL=-11.58,DRY=RIM+2*RY,N=61,h=new Float32Array(N),v=new Float32Array(N),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CUP=new Path2D('M-32 -18.8A32 14.5 0 1 1 32 -18.8A32 14.5 0 1 1 -32 -18.8ZM-32 -18.8C-32 23.5 -26 33.2 0 33.2S32 23.5 32 -18.8');
  let W=0,H=0,D=1,z=1,y0=0,t=0,lv=0,since=0,rings=[];
  /* the sign goes round the cup (Kevin, Dec 24: "wrapping like against the cup"): its lines are followed point by point and bent as the cup turns away,
     the sides narrowing and lifting as the rim does, then drawn as lines like the cup's own. No picture in between, which Safari may cut up badly (Kevin saw become come out wrong).
     ROUND: how tightly it turns, about as the cup truly does; any tighter and become's bars bend. LIFT: how far down we look on it (know's and name's long
     flat lines need a little more to look wrapped). AT: the middle of the cup's face, between the rim's lower edge and the inside of the bottom */
  const ROUND=25,LIFTS={know:9.5,name:7.5},AT=14.45,BOXW=31,BOXH=20.5;let on=0,want=0,fa=0,F=[];
  /* a sign's lines as points, worked out here and never asked of the browser: Safari's own answers left become, then the flower, broken (Kevin, Dec 24).
     Each line: its points, whether it closes, and its look. The signs use only these shapes and path letters */
  const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
  const turn=t=>{let m=[1,0,0,1,0,0];for(const [,k,v] of (t||'').matchAll(/(\w+)\(([^)]*)\)/g)){const a=v.trim().split(/[\s,]+/).map(Number),r=a[0]*Math.PI/180;m=mul(m,k==='translate'?[1,0,0,1,a[0],a[1]||0]:k==='scale'?[a[0],0,0,a[1]==null?a[0]:a[1],0,0]:[Math.cos(r),Math.sin(r),-Math.sin(r),Math.cos(r),0,0])}return m};
  const walk=(f,n)=>{const o=[];for(let i=1;i<=n;i++)o.push(f(i/n));return o};
  const to=(a,b)=>walk(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)));
  const curve=(a,b,c,d)=>walk(t=>{const u=1-t;return [0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])},60);
  const arc=(a,rx,ry,big,way,b)=>{let x=(a[0]-b[0])/2,y=(a[1]-b[1])/2;const l=x*x/(rx*rx)+y*y/(ry*ry);if(l>1){rx*=Math.sqrt(l);ry*=Math.sqrt(l)}const q=rx*rx*y*y+ry*ry*x*x,k=(big===way?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-q)/q)),u=k*rx*y/ry,v=-k*ry*x/rx,cx=u+(a[0]+b[0])/2,cy=v+(a[1]+b[1])/2,
    A=Math.atan2((y-v)/ry,(x-u)/rx);let D=Math.atan2((-y-v)/ry,(-x-u)/rx)-A;if(way&&D<0)D+=2*Math.PI;if(!way&&D>0)D-=2*Math.PI;return walk(t=>[cx+rx*Math.cos(A+D*t),cy+ry*Math.sin(A+D*t)],60)};
  const path=d=>{const T=d.match(/[a-z]|-?\d*\.?\d+(?:e-?\d+)?/gi),out=[];let i=0,c='',p=[0,0],h=null,L=null;const n=()=>+T[i++];
    while(i<T.length){if(/[a-z]/i.test(T[i]))c=T[i++];if(c==='Z'||c==='z'){L.shut=true;p=L.pts[0];continue}
      if(c==='M'){p=[n(),n()];out.push(L={pts:[p],shut:false});c='L';h=null;continue}
      let e;if(c==='L'){e=to(p,[n(),n()]);h=null}else if(c==='V'){e=to(p,[p[0],n()]);h=null}else if(c==='H'){e=to(p,[n(),p[1]]);h=null}
      else if(c==='A'){const rx=n(),ry=n();n();const big=n(),way=n();e=arc(p,rx,ry,big,way,[n(),n()]);h=null}
      else{const b=c==='S'?(h?[2*p[0]-h[0],2*p[1]-h[1]]:p):[n(),n()];h=[n(),n()];e=curve(p,b,h,[n(),n()])}
      L.pts.push(...e);p=e[e.length-1]}
    return out};
  const lines=(el,m,out)=>{for(const e of el.children){const g=k=>+e.getAttribute(k),a=k=>e.getAttribute(k),M=mul(m,turn(a('transform')));if(e.tagName==='g'){lines(e,M,out);continue}let P=[];
      if(e.tagName==='path')P=path(a('d'));else if(e.tagName==='line')P=[{pts:[[g('x1'),g('y1')],...to([g('x1'),g('y1')],[g('x2'),g('y2')])]}];
      else if(e.tagName==='circle')P=[{pts:walk(t=>[g('cx')+g('r')*Math.cos(t*2*Math.PI),g('cy')+g('r')*Math.sin(t*2*Math.PI)],120),shut:true}];
      else if(e.tagName==='rect'){const x=g('x'),y=g('y'),X=x+g('width'),Y=y+g('height'),r=g('rx')||0;P=path(`M${x+r} ${y}L${X-r} ${y}`+(r?`A${r} ${r} 0 0 1 ${X} ${y+r}`:'')+`L${X} ${Y-r}`+(r?`A${r} ${r} 0 0 1 ${X-r} ${Y}`:'')+`L${x+r} ${Y}`+(r?`A${r} ${r} 0 0 1 ${x} ${Y-r}`:'')+`L${x} ${y+r}`+(r?`A${r} ${r} 0 0 1 ${x+r} ${y}`:'')+'Z')}
      const hole=/--paper/.test(a('style')||'');for(const l of P){const pts=l.pts.map(([x,y])=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]]).filter((q,i,z)=>!i||Math.hypot(q[0]-z[i-1][0],q[1]-z[i-1][1])>.02);
        if(l.shut&&pts.length>2&&Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<.05)pts.pop(); /* a point doubled where a line closes makes a spike there */
        out.push({pts,shut:l.shut,fill:hole?BG:a('fill')||'none',stroke:hole?'none':a('stroke')||'none',w:(g('stroke-width')||1)*Math.hypot(M[0],M[1]),cap:a('stroke-linecap')||'butt',join:a('stroke-linejoin')||'miter'})}}return out};
  const put=()=>{const n=referentCupWater.NAMES[want],lift=LIFTS[n]||4.5,d=referentCupWater.DRAWN[n]||n;on=want;F=[];
    const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+(d==='quale'?referentSign.academy(INK,0,.85):referentSign.day(d,INK,false)||referentSign.g(d,INK))+'</svg>','image/svg+xml'),S=lines(doc.documentElement,[1,0,0,1,0,0],[]);if(!S.length)return;
    const X=S.flatMap(l=>l.pts.map(p=>p[0])),Y=S.flatMap(l=>l.pts.map(p=>p[1])),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=Math.min(BOXW/(x1-x0+5),BOXH/(y1-y0+5)),cx=(x0+x1)/2,cy=(y0+y1)/2,up=lift*(1-Math.cos((x1-x0)*k/2/ROUND));
    F=S.map(l=>{const p=new Path2D();l.pts.forEach(([x,y],i)=>{const a=(x-cx)*k/ROUND,u=ROUND*Math.sin(a),v=(y-cy)*k-lift*(1-Math.cos(a))+up/2;i?p.lineTo(u,v):p.moveTo(u,v)});if(l.shut)p.closePath();return {...l,p,w:l.w*k}})};
  const size=()=>{W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;z=Math.min(H*.3,280,W*.46)/66;y0=H*.4};addEventListener('resize',size);size();
  return {size,on:(x,y)=>Math.abs(x-W/2)<z*38&&Math.abs(y-y0)<z*40,
    draw(share,voice,dt,o){t+=dt;lv+=(voice-lv)*(1-Math.exp(-dt/(voice>lv?.05:.22)));
      for(let k=0;k<4;k++){const q=dt/4,push=still?0:lv*Math.sin(t*14+k*.06)*150;for(let i=0;i<N;i++){const x=(i-N/2)/6;v[i]+=q*(700*(h[Math.max(0,i-1)]+h[Math.min(N-1,i+1)]-2*h[i])-2*v[i]-9*h[i]+push*Math.exp(-x*x))}for(let i=0;i<N;i++)h[i]+=q*v[i]}
      since+=dt;if(!still&&lv>.12&&since>.3){since=0;rings.push({r:.05,a:Math.min(1,lv)})}rings.forEach(r=>r.r+=dt*.42);rings=rings.filter(r=>r.r<1.1);
      g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);const gl=g.createRadialGradient(W/2,y0-z*10,z*8,W/2,y0-z*10,z*76);gl.addColorStop(0,`rgba(${INK3},${(.05+.13*lv)*(paper?0:1)})`);gl.addColorStop(1,`rgba(${INK3},0)`);g.fillStyle=gl;g.fillRect(0,0,W,H);
      g.save();g.translate(W/2,y0);g.scale(z,z);g.globalAlpha=1-.65*((o&&o.dim)||0);g.fillStyle=BG;g.fill(CUP);g.beginPath();g.ellipse(0,RIM,32,14.5,0,0,7);g.fill();
      if(share>.002){const c=DRY+(FULL-DRY)*Math.min(1,share),a=Math.min(1,share*6);g.save();g.beginPath();g.ellipse(0,RIM,RX,RY,0,0,7);g.clip();
        g.beginPath();g.moveTo(-RX,c);for(let i=0;i<N;i++){const x=-RX+2*RX*i/(N-1);g.lineTo(x,c-RY*Math.sqrt(Math.max(0,1-(x/RX)**2))+(h[i]*.34+.12*Math.sin(t*1.3+i*.12))*a)}g.lineTo(RX,20);g.lineTo(-RX,20);g.closePath();g.fillStyle=INK;g.fill();g.clip();
        g.lineWidth=.55;for(const r of rings){g.strokeStyle=`rgba(${BG3},${(.55*r.a*(1-r.r/1.1)).toFixed(3)})`;g.beginPath();g.ellipse(0,(c-RY+RIM+RY)/2,RX*r.r,RY*r.r,0,0,7);g.stroke()}
        g.restore()}
      g.lineWidth=3.2;g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.stroke(CUP);g.restore();
      fa+=((want?1:0)-fa)*(1-Math.exp(-dt/.35));if(fa>.004&&F.length){g.save();g.translate(W/2,y0+AT*z);g.scale(z,z);g.globalAlpha=fa*(1-.65*((o&&o.dim)||0));for(const l of F){if(l.fill!=='none'){g.fillStyle=l.fill;g.fill(l.p)}if(l.stroke!=='none'){g.strokeStyle=l.stroke;g.lineWidth=l.w;g.lineCap=l.cap;g.lineJoin=l.join;g.stroke(l.p)}}g.restore()}if(!want&&fa<.004)on=0},
    face(n){n=referentCupWater.NAMES[n]?n:0;if(n===want)return;want=n;if(n&&n!==on){fa=0;put()}}}};
/* the lessons, by number; speak (5), receive (6) and echo (14) are wonder's, with name (9), a talk for each of its four weeks (Dec 26), so they wear the eye, and droplet (10) has no talk of its own now (Kevin, Dec 25); speak was dwell, then express, until Dec 24, and open, the old last week, as bloom */
referentCupWater.NAMES={1:'arrive',2:'become',3:'notice',4:'know',9:'name',5:'speak',7:'flow',14:'echo',10:'drop',6:'receive',11:'stream',12:'dream',13:'taste',8:'open'};referentCupWater.DRAWN={drop:'droplet',open:'bloom',receive:'witness',echo:'witness',speak:'witness',taste:'quale'};
