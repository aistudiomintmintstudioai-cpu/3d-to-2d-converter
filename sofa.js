/* Upholstered sofa from a few numbers: mm, Y up, back of the sofa at z = 0, front towards +Z, centred on x.
   window.Sofa = { PRESETS, LIM, clamp, build }. build(p) -> { group, p, info, checks } */
(()=>{'use strict';
const T=window.THREE;if(!T)return;
const D2R=Math.PI/180,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d)=>Number.isFinite(+v)?+v:d;

/* limits (mm, degrees) */
const LIM={W:[600,4200],D:[600,1300],H:[550,1200],SH:[300,560],AH:[300,900],AW:[60,350],LH:[0,350],ST:[60,260],BT:[60,300],BA:[0,30],CL:[1100,2400],CW:[600,1300],seats:[1,4]};
const BASE={layout:'straight',seats:3,arms:'track',back:'loose',seat:'cushions',legs:'taper',W:2200,D:950,H:850,SH:440,AH:620,AW:180,LH:150,ST:160,BT:180,BA:12,CL:1600,CW:850};
const PRESETS={
 sofa3:{label:'3-seat sofa',...BASE},
 sofa2:{label:'2-seat sofa',...BASE,seats:2,W:1750},
 arm:{label:'Armchair',...BASE,seats:1,W:900,D:920,AW:170},
 chaise:{label:'Sofa with chaise',...BASE,layout:'chaiseR',seats:2,W:2700},
 lounge:{label:'Low lounge sofa',...BASE,W:2400,D:1050,H:760,SH:400,AH:560,AW:240,arms:'round',seat:'bench',legs:'plinth',LH:60,BA:15}};
const OPT={layout:['straight','chaiseL','chaiseR'],arms:['track','slope','round','none'],back:['loose','tight'],seat:['cushions','bench'],legs:['taper','block','metal','plinth']};

/* make a set of numbers buildable; comfort limits are reported by checks, not forced */
function clamp(i){
 const p={...BASE};for(const k in OPT)p[k]=OPT[k].includes(i&&i[k])?i[k]:BASE[k];
 for(const k in LIM)p[k]=Math.round(cl(num(i&&i[k],BASE[k]),LIM[k][0],LIM[k][1])*10)/10;
 p.seats=Math.round(p.seats);if(i&&i.name)p.name=String(i.name).slice(0,80);
 if(p.legs!=='plinth')p.LH=Math.max(p.LH,60);
 p.ST=Math.min(p.ST,p.SH-p.LH-60);if(p.ST<60){p.ST=60;p.SH=p.LH+120}
 p.H=Math.max(p.H,p.SH+200);
 const arms=p.arms!=='none';if(arms){p.AW=Math.min(p.AW,p.W/4);p.AH=cl(p.AH,p.SH-p.ST+60,p.H)}
 const IW=p.W-2*(arms?p.AW:0),ch=p.layout!=='straight';
 if(ch){p.CW=Math.min(p.CW,IW-300*p.seats);if(p.CW<500){p.CW=500;p.W=500+300*p.seats+2*(arms?p.AW:0)}p.CL=Math.max(p.CL,p.D+250)}
 p.BT=Math.min(p.BT,p.D-500);return p}

/* rounded box: flat faces with a soft edge of radius r; crown bulges one face (axis 'y' top, 'z' front) */
function rbox(w,h,d,r,crown=0,axis='y',seg=4){
 r=Math.max(1,Math.min(r,w/2-.5,h/2-.5,d/2-.5));const n=seg*2+1,g=new T.BoxGeometry(1,1,1,n,n,n),P=g.attributes.position,N=g.attributes.normal,hs=.5/n;
 const bx=w/2-r,by=h/2-r,bz=d/2-r,v=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const sx=Math.sign(v.x),sy=Math.sign(v.y),sz=Math.sign(v.z);
  q.set(v.x-sx*hs,v.y-sy*hs,v.z-sz*hs).normalize();
  let x=bx*sx+q.x*r,y=by*sy+q.y*r,z=bz*sz+q.z*r;
  if(crown){const f=(a,b)=>Math.max(0,Math.cos(cl(a/b,-1,1)*Math.PI/2));
   if(axis==='y'&&y>0)y+=crown*f(x,w/2)*f(z,d/2)*Math.min(1,y/(h/2));
   if(axis==='z'&&z>0)z+=crown*f(x,w/2)*f(y,h/2)*Math.min(1,z/(d/2))}
  P.setXYZ(i,x,y,z);N.setXYZ(i,q.x,q.y,q.z)}
 g.computeBoundingBox();g.computeBoundingSphere();return g}
const boxAt=(x0,x1,y0,y1,z0,z1,r,crown,axis)=>{const g=rbox(x1-x0,y1-y0,z1-z0,r,crown,axis);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g};

/* 2D helpers: round the corners of a polygon, shrink it by r (for the bevel) */
function roundPoly(pts,rad){const out=[],n=pts.length;
 for(let i=0;i<n;i++){const c=pts[i],R=Array.isArray(rad)?rad[i]:rad;if(!R){out.push(c);continue}
  const a=pts[(i+n-1)%n],b=pts[(i+1)%n],d1=[a[0]-c[0],a[1]-c[1]],d2=[b[0]-c[0],b[1]-c[1]],l1=Math.hypot(...d1),l2=Math.hypot(...d2);
  d1[0]/=l1;d1[1]/=l1;d2[0]/=l2;d2[1]/=l2;const th=Math.acos(cl(d1[0]*d2[0]+d1[1]*d2[1],-1,1));if(th<.01||th>Math.PI-.01){out.push(c);continue}
  let t=R/Math.tan(th/2);t=Math.min(t,l1*.48,l2*.48);const rr=t*Math.tan(th/2),p1=[c[0]+d1[0]*t,c[1]+d1[1]*t],p2=[c[0]+d2[0]*t,c[1]+d2[1]*t];
  const bi=[d1[0]+d2[0],d1[1]+d2[1]],bl=Math.hypot(...bi),k=rr/Math.sin(th/2),o=[c[0]+bi[0]/bl*k,c[1]+bi[1]/bl*k];
  let a1=Math.atan2(p1[1]-o[1],p1[0]-o[0]),a2=Math.atan2(p2[1]-o[1],p2[0]-o[0]),da=a2-a1;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  const m=Math.max(3,Math.ceil(Math.abs(da)/(Math.PI/16)));for(let j=0;j<=m;j++){const an=a1+da*j/m;out.push([o[0]+rr*Math.cos(an),o[1]+rr*Math.sin(an)])}}
 return out}
function inset(pts,r){const n=pts.length;let A=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1,out=[];
 for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],c=pts[i],b=pts[(i+1)%n];
  const n1=(()=>{const dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l*s,dx/l*s]})(),n2=(()=>{const dx=b[0]-c[0],dy=b[1]-c[1],l=Math.hypot(dx,dy)||1;return[-dy/l*s,dx/l*s]})();
  const m=[n1[0]+n2[0],n1[1]+n2[1]],dt=1+n1[0]*n2[0]+n1[1]*n2[1];if(dt<.05){out.push([c[0]+n1[0]*r,c[1]+n1[1]*r]);continue}
  out.push([c[0]+m[0]*r/dt,c[1]+m[1]*r/dt])}
 return out}
const shape=pts=>{const s=new T.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);s.closePath();return s};
const ext=(pts,len,r)=>new T.ExtrudeGeometry(shape(inset(pts,r)),{depth:Math.max(1,len-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelOffset:0,bevelSegments:3,curveSegments:8});
/* profile seen from the side (z,y), solid from x0 to x1 */
function sideSolid(pts,x0,x1,r){const g=ext(pts,x1-x0,r);g.applyMatrix4(new T.Matrix4().makeRotationY(-Math.PI/2));g.translate(x1-r,0,0);return g}
/* profile seen from the front (x,y), solid from z0 to z1 */
function frontSolid(pts,z0,z1,r){const g=ext(pts,z1-z0,r);g.translate(0,0,z0+r);return g}

function build(inp){
 const p=clamp(inp),g=new T.Group();g.name=p.name||'Sofa';
 const mFab=new T.MeshStandardMaterial({color:0xb9b2a6,roughness:.93}),mCus=new T.MeshStandardMaterial({color:0xcdc6ba,roughness:.96}),
  mLeg=new T.MeshStandardMaterial({color:p.legs==='metal'?0x2e2e33:0x7a5232,roughness:p.legs==='metal'?.35:.6,metalness:p.legs==='metal'?.7:0});
 const add=(geo,mat,name)=>{const m=new T.Mesh(geo,mat);m.name=name;g.add(m);return m};
 const arms=p.arms!=='none',AW=arms?p.AW:0,xo=p.W/2,xi=xo-AW,ch=p.layout!=='straight',s=p.layout==='chaiseL'?-1:1;
 const zb=0,zf=p.D,zc=ch?p.CL:zf,deck=p.SH-p.ST,a=p.BA*D2R,ta=Math.tan(a),ca=Math.cos(a),sa=Math.sin(a),LH=p.LH;
 const loose=p.back==='loose',BT=loose?p.BT:Math.min(p.BT,110),Hp=loose?p.H-60:p.H;
 const btT=90,btB=btT+(Hp-deck)*ta,zP=y=>zb+btB-(y-deck)*ta;
 /* chaise and main seat regions along x */
 const cx0=s>0?xi-p.CW:-xi,cx1=s>0?xi:-xi+p.CW,mx0=ch?(s>0?-xi:cx1):-xi,mx1=ch?(s>0?cx0:xi):xi;
 /* base frame under the cushions, back frame */
 add(boxAt(-xi,xi,LH,deck,zb,zf,22),mFab,'Base');
 if(ch)add(boxAt(cx0,cx1,LH,deck,zf-60,zc,22),mFab,'Chaise base');
 add(sideSolid(roundPoly([[zb,LH],[zb+btB,LH],[zb+btB,deck],[zb+btT,Hp],[zb,Hp]],[0,0,0,38,38]),-xi,xi,18),mFab,'Back frame');
 /* arms */
 if(arms)for(const sx of [-1,1]){const x0=sx>0?xi:-xo,x1=sx>0?xo:-xi,z1=ch&&sx===s?zc:zf,nm='Arm '+(sx>0?'R':'L');
  if(p.arms==='track')add(boxAt(x0,x1,LH,p.AH,zb,z1,Math.min(36,AW/2-2)),mFab,nm);
  else if(p.arms==='slope'){const top=Math.min(170,(z1-zb)*.3);add(sideSolid(roundPoly([[zb,LH],[z1,LH],[z1,p.AH-95],[z1-top,p.AH],[zb,p.AH]],[0,0,45,60,30]),x0,x1,18),mFab,nm)}
  else{const ry=Math.min(AW/2,100,(p.AH-LH)/2),rx=AW/2,xc=(x0+x1)/2,yc=p.AH-ry,pts=[[x0,LH],[x1,LH]];
   for(let j=0;j<=24;j++){const t=j/24*Math.PI;pts.push([xc+rx*Math.cos(t),yc+ry*Math.sin(t)])}
   add(frontSolid(pts,zb,z1,14),mFab,nm)}}
 /* seat cushions */
 const zs=zP(deck)-6,rS=Math.min(42,p.ST/2-6),crS=Math.min(14,p.ST*.09);let k=0;
 const seats=(x0,x1,n,z1,name)=>{const w=(x1-x0)/n;for(let i=0;i<n;i++)add(boxAt(x0+w*i+1,x0+w*(i+1)-1,deck,p.SH-crS,zs,z1,rS,crS,'y'),mCus,name+(n>1||name==='Seat cushion'?' '+(++k):''))};
 seats(mx0,mx1,p.seat==='bench'?1:p.seats,zf,'Seat cushion');if(ch)seats(cx0,cx1,1,zc,'Chaise cushion');
 /* back cushions (or one tight back pad) leaning at the back angle */
 const y0=p.SH-25,P0={z:zP(y0),y:y0},rB=Math.min(loose?52:36,BT/2-.5),hc=Math.max(120,(p.H-(loose?0:28)-y0-BT*sa+rB*(ca+sa-1))/ca),crB=loose?18:8;
 const backAt=(x0,x1,name)=>{const geo=rbox(x1-x0-2,hc,BT,rB,crB,'z');geo.applyMatrix4(new T.Matrix4().makeRotationX(-a));
  geo.translate((x0+x1)/2,P0.y+ca*hc/2+sa*BT/2,P0.z-sa*hc/2+ca*BT/2);add(geo,mCus,name)};
 if(loose){const n=p.seats,w=(mx1-mx0)/n;for(let i=0;i<n;i++)backAt(mx0+w*i,mx0+w*(i+1),'Back cushion '+(i+1));if(ch)backAt(cx0,cx1,'Back cushion '+(n+1))}
 else backAt(-xi,xi,'Back pad');
 /* legs or plinth */
 const legs=[];
 if(p.legs==='plinth'){if(LH>=8){const r=Math.min(8,LH/2-1),q=45;add(boxAt(-xo+q,xo-q,0,LH,zb+q,zf-q,r),mLeg,'Plinth');if(ch)add(boxAt((s>0?cx0:-xo)+q,(s>0?xo:cx1)-q,0,LH,zf-80,zc-q,r),mLeg,'Chaise plinth')}}
 else{const q=58;legs.push([-xo+q,zb+q],[xo-q,zb+q],[-s*(xo-q),zf-q]);if(ch){legs.push([s*(xo-q),zc-q],[s>0?cx0+q:cx1-q,zc-q])}else legs.push([s*(xo-q),zf-q]);
  if(p.W>1700){legs.push([0,zb+q]);if(!ch||(s>0?cx0>2*q:cx1<-2*q))legs.push([0,zf-q])}
  legs.forEach(([x,z],i)=>{const geo=p.legs==='taper'?new T.CylinderGeometry(20,13,LH,20):p.legs==='block'?rbox(52,LH,52,4):new T.CylinderGeometry(9,9,LH,16);geo.translate(x,LH/2,z);add(geo,mLeg,'Leg '+(i+1))})}
 /* derived sizes for read-outs, handles and checks */
 const F0={z:P0.z+ca*BT,y:P0.y+sa*BT},zBF=F0.z-(p.SH-F0.y)*ta,SD=Math.round(zf-zBF),seatW=Math.round((mx1-mx0)/p.seats);
 const top={z:P0.z-sa*hc+ca*BT,y:P0.y+ca*hc+sa*BT};
 const info={cutX:mx0+(mx1-mx0)/(2*p.seats),xo,xi,zb,zf,zc,deck,SD,seatW,IW:Math.round(2*xi),chX:ch?[cx0,cx1]:null,F0,top,armOver:arms?Math.round(p.AH-p.SH):null,backOver:Math.round(p.H-p.SH),chaiseSD:ch?Math.round(zc-zBF):null};
 const checks=[];const chk=(ok,t)=>checks.push({ok,t});
 chk(p.SH>=400&&p.SH<=470,`Seat height ${p.SH} mm (comfortable 400–470)`);
 chk(SD>=500&&SD<=(p.SH<=410?720:640),`Seat depth ${SD} mm (${p.SH<=410?'lounge 500–720':'500–640'})`);
 chk(seatW>=520,`Seat width ${seatW} mm per seat (at least 520)`);
 if(arms)chk(info.armOver>=150&&info.armOver<=260,`Arm ${info.armOver} mm above the seat (150–260)`);
 chk(info.backOver>=330,`Back ${info.backOver} mm above the seat (at least 330)`);
 chk(p.BA>=8&&p.BA<=20,`Back angle ${p.BA}° (8–20°)`);
 if(ch)chk(p.CL-p.D>=450,`Chaise sticks out ${Math.round(p.CL-p.D)} mm (at least 450)`);
 g.userData.sofa={...p};
 return{group:g,p,info,checks}}

window.Sofa={PRESETS,LIM,OPT,clamp,build,BASE};
})();
