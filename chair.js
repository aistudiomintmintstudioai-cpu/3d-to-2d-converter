/* Tube-frame chair builder: a handful of numbers → a 3D model (mm, Y up, front at +Z).
   Bends, splay and anything the form does not ask for follow fixed rules learned from a sold bar stool. */
(function(){
const T=window.THREE,D2R=Math.PI/180;
const TYPES={
 bar:{label:'Bar stool with back',width:547,depth:544,height:1025,seat:750,back:12.5,tube:25,slats:4,slatW:90,backSlats:2,stretcher:260,foot:true},
 dining:{label:'Dining chair with back',width:450,depth:520,height:820,seat:450,back:10,tube:22,slats:5,slatW:70,backSlats:3,stretcher:150,foot:false},
 stool:{label:'Backless stool',width:420,depth:420,height:450,seat:450,back:0,tube:22,slats:4,slatW:80,backSlats:0,stretcher:150,foot:false}
};
const V=(x,y,z)=>new T.Vector3(x,y,z);

/* a path through points with each inner corner rounded (quadratic curve ≈ arc) */
function bentPath(pts,radii){
 const path=new T.CurvePath();let from=pts[0].clone();
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i],a=pts[i-1].clone().sub(p),b=pts[i+1].clone().sub(p),la=a.length(),lb=b.length();a.normalize();b.normalize();
  const th=Math.acos(Math.max(-1,Math.min(1,a.dot(b))));let t=radii[i-1]/Math.tan(th/2);t=Math.min(t,la*.45,lb*.45);
  const s=p.clone().addScaledVector(a,t),e=p.clone().addScaledVector(b,t);
  if(from.distanceTo(s)>.01)path.add(new T.LineCurve3(from,s));
  path.add(new T.QuadraticBezierCurve3(s,p.clone(),e));from=e;
 }
 path.add(new T.LineCurve3(from,pts[pts.length-1].clone()));return path;
}
function tube(path,r,m,name){const L=path.getLength(),g=new T.TubeGeometry(path,Math.max(64,Math.round(L/6)),r,24,false),o=new T.Mesh(g,m);o.name=name;return o}
function rod(a,b,r,m,name){const d=b.clone().sub(a),L=d.length(),g=new T.CylinderGeometry(r,r,L,24,1,false),o=new T.Mesh(g,m);
 o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.name=name;return o}
/* a slat: thin plate with a rib under it; X = length, up = plate normal, fwd = across the slat */
function slat(c,up,fwd,len,ribLen,w,m,name){
 const g=new T.Group(),x=V(1,0,0),M4=new T.Matrix4().makeBasis(x,up,fwd);g.quaternion.setFromRotationMatrix(M4);g.position.copy(c);g.name=name;
 const pl=new T.Mesh(new T.BoxGeometry(len,2,w),m);pl.position.y=1;pl.name=name+' plate';g.add(pl);
 if(ribLen>0){const rb=new T.Mesh(new T.BoxGeometry(ribLen,10,Math.min(20,w*.4)),m);rb.position.y=-5;rb.name=name+' rib';g.add(rb)}
 return g;
}

function build(inp){
 const p={...TYPES[inp.type]||TYPES.bar,...inp},warn=[];
 const m=new T.MeshStandardMaterial({color:0xa1a1aa,metalness:.3,roughness:.5}),g=new T.Group();g.name=p.name||'Tube chair';
 const back=p.type!=='stool'&&p.backSlats>=0&&p.height>p.seat+150;
 const d=p.tube,r=d/2,rd=Math.max(12,d-1),rr=rd/2,G=10,H=back?p.height:p.seat;
 const sideT=Math.tan(3.5*D2R),frontT=Math.tan(1.7*D2R),slopeT=Math.tan((p.type==='stool'?0:3)*D2R);
 const xR0=p.width/2-r,xF0=back?xR0-20:xR0,zF0=p.depth/2-r,zR0=-(p.depth/2-r);
 const ys=p.seat-r;
 const sideF=back?Math.tan(2.5*D2R):sideT,xF=y=>xF0-sideF*(y-G),zF=y=>zF0-frontT*(y-G),xR=y=>xR0-sideT*(y-G);
 /* rear rake: lean the rear legs so the top rail lands over the rear feet (overall depth stays as given) */
 let rearT=frontT,yr=ys,yt=H-r;
 if(back){yr=ys-slopeT*(zF(ys)-zR0);const bt=Math.tan(p.back*D2R);rearT=bt*(yt-yr)/(yr-G);
  const lo=Math.tan(2*D2R),hi=Math.tan(10*D2R);if(rearT<lo||rearT>hi){warn.push('Rear legs limited to 2–10°, so the overall depth differs from the form');rearT=Math.min(hi,Math.max(lo,rearT))}}
 const zR=y=>zR0+rearT*(y-G);
 if(!back)yr=ys-slopeT*(zF(ys)-zR(ys));
 /* front frame: one bent tube, leg → seat front rail → leg */
 g.add(tube(bentPath([V(-xF(G),G,zF(G)),V(-xF(ys),ys,zF(ys)),V(xF(ys),ys,zF(ys)),V(xF(G),G,zF(G))],[1.4*d,1.4*d]),r,m,'Front frame'));
 const xk=xR(yr),zk=zR(yr);let zt=zk,xs=xF(ys)-r-rr-10;
 if(back){
  zt=zk-Math.tan(p.back*D2R)*(yt-yr);
  g.add(tube(bentPath([V(-xR(G),G,zR(G)),V(-xk,yr,zk),V(-xk,yt,zt),V(xk,yt,zt),V(xk,yr,zk),V(xR(G),G,zR(G))],[2.4*d,2.1*d,2.1*d,2.4*d]),r,m,'Rear frame'));
  g.add(rod(V(-xk,yr,zk),V(xk,yr,zk),rr,m,'Seat rear rail'));
 }else g.add(tube(bentPath([V(-xR(G),G,zR(G)),V(-xR(yr),yr,zR(yr)),V(xR(yr),yr,zR(yr)),V(xR(G),G,zR(G))],[1.4*d,1.4*d]),r,m,'Rear frame'));
 xs=Math.min(xs,xk-r-rr-10);
 const fr=V(0,ys,zF(ys)),rk=V(0,yr,back?zk:zR(yr));
 for(const s of [-1,1])g.add(rod(V(s*xs,ys,fr.z),V(s*xs,yr,rk.z),rr,m,'Slat support '+(s<0?'L':'R')));
 /* seat slats on the two supports */
 const u=rk.clone().sub(fr),Ls=u.length();u.normalize();const fwd=u.clone().negate(),up=new T.Vector3().crossVectors(fwd,V(1,0,0)).normalize();
 const n=Math.max(1,Math.round(p.slats)),w=p.slatW,use=Ls-r-rr;let gap=n>1?(use-n*w)/(n-1):0;
 if(gap<3){warn.push('Seat slats do not fit: '+n+' × '+w+' mm is more than the '+Math.round(use)+' mm between the rails');gap=3}
 const sl=2*xs+rd,ribL=2*xs-rd-4;
 for(let i=0;i<n;i++){const t=r+w/2+i*(w+gap),c=fr.clone().addScaledVector(u,t).addScaledVector(up,rr);c.x=0;
  g.add(slat(c,up,fwd,sl,ribL,w,m,'Seat slat '+(i+1)))}
 /* back slats between the posts */
 if(back&&p.backSlats>0){const v=V(0,yt-yr,zt-zk),Lb=v.length();v.normalize();const nf=new T.Vector3().crossVectors(V(1,0,0),v).normalize();
  const bl=2*xk-d,base=V(0,yr,zk);let k=0;
  for(let i=0;i<p.backSlats;i++){const t=Lb-r-20-w/2-i*(w+20);if(t-w/2<30){warn.push('Only '+i+' back slats fit');break}
   const c=base.clone().addScaledVector(v,t);g.add(slat(c,nf,v.clone().negate(),bl,bl-30,w,m,'Back slat '+(++k)))}}
 /* stretchers and footrest */
 const hs=p.stretcher;
 if(hs>G+r&&hs<Math.min(ys,yr)-d){const xa=xF(hs),za=zF(hs),xb=xR(hs),zb=zR(hs);
  for(const s of [-1,1])g.add(rod(V(s*xa,hs,za),V(s*xb,hs,zb),r,m,'Side stretcher '+(s<0?'L':'R')));
  if(p.foot){const t=.25,x=xa+(xb-xa)*t,z=za+(zb-za)*t;g.add(rod(V(-x,hs,z),V(x,hs,z),8,m,'Footrest bar'))}}
 else if(hs)warn.push('Stretcher height must be between the floor and the seat');
 /* glides */
 for(const [x,z] of [[-xF(0),zF(0)],[xF(0),zF(0)],[-xR(0),zR(0)],[xR(0),zR(0)]]){const o=new T.Mesh(new T.CylinderGeometry(r,r*.8,G,24),m);o.position.set(x,G/2,z);o.name='Glide';g.add(o)}
 return{group:g,warn,params:p};
}
window.TubeChair={TYPES,build};
})();
