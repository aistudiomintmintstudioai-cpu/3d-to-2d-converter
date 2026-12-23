{
const $=s=>document.querySelector(s), T=window.THREE;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c:d;
const toastEl=$('#toast');let tt;
const toast=m=>{toastEl.textContent=m;toastEl.hidden=false;clearTimeout(tt);tt=setTimeout(()=>toastEl.hidden=true,3200)};
if(!T||!T.OrbitControls){$('#info').textContent='Could not load three.js. Check your connection and reload the page.';throw new Error('three missing')}

/* ---------- settings ---------- */
const DEF={tab:'draw',v3c:'bw',v3m:'solid',v3sh:true,v3p:'persp',vw:['front','right','back','left','top','bottom','iso'],aTone:'gray',keepMat:false,dStyle:'dim',dTitle:true,dHuman:false,dDet:false,pPaper:'A3',pScale:'auto',pColor:'#1f74e6',up:'y',unit:'mm',crease:30,res:2048,paper:'A3',proj:'first',lw:0.5,hidden:true,iso:true,dims:true,names:true,
 title:'Bearing bracket',mat:'C45 steel',author:'',num:'DWG-001',org:'',
 laAuto:true,laContour:true,laHidden:false,laW:1.5,laBg:'none',
 spStyle:'toon',spN:8,spEl:30,spSize:128,spLine:'#27272a',spAuto:true,spLw2:1};
let S={...DEF};try{Object.assign(S,JSON.parse(localStorage.getItem('m3d2d')||'{}'))}catch(e){}
if(!S.v3){S.dStyle='arch';S.v3=1}if(S.dStyle==='tech'||S.dStyle==='dim')S.dStyle='mono';if(!S.v4){S.v3c='bw';S.v4=1}
const store=()=>{try{localStorage.setItem('m3d2d',JSON.stringify(S))}catch(e){}};
const PAPER={A4:[297,210],A3:[420,297],A2:[594,420],A1:[841,594]};
const UNIT={mm:1,cm:10,m:1000,in:25.4};
const SCALES=[50,20,10,5,4,2.5,2,1,.5,.4,.25,.2,.1,.05,.04,.025,.02,.01,.005,.002,.001];
const scaleTxt=s=>s>=1?`${fmtN(s)}:1`:`1:${fmtN(Math.round(10/s)/10)}`;
const fmt=n=>String(Math.abs(n)<10?Math.round(n*100)/100:Math.round(n*10)/10),fmtN=n=>String(n);
const V3=(x,y,z)=>new T.Vector3(x,y,z);

/* ---------- 3D ---------- */
const host=$('#v3');
const R=new T.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.setClearColor(0,0);
host.prepend(R.domElement);
const scene=new T.Scene();
let cam=new T.PerspectiveCamera(32,1,.01,1e5);const pcam=cam,ocam=new T.OrthographicCamera(-1,1,1,-1,.01,1e5);
const ctl=new T.OrbitControls(cam,R.domElement);ctl.enableDamping=true;
scene.add(new T.HemisphereLight(0xffffff,0x8a8a90,.5));
const sun=new T.DirectionalLight(0xffffff,.95);sun.position.set(.5,1,.75);scene.add(sun);
const fill=new T.DirectionalLight(0xbfd0ff,.35);fill.position.set(-1,.3,-.6);scene.add(fill);
let grid=new T.GridHelper(1,20,0x9a9aa2,0xc4c4ca);grid.visible=false;scene.add(grid);
const dark=()=>{const c=getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255];return +c[0]<100};
function themeGrid(){const s=grid.scale.x,d=dark(),L=c=>new T.Color(c).convertSRGBToLinear(),g=new T.GridHelper(1,20,L(d?0x4a4a52:0x9f9fa7),L(d?0x2e2e34:0xcbcbd1));g.scale.setScalar(s);g.material.transparent=true;g.material.opacity=.9;g.visible=false;scene.remove(grid);grid.geometry.dispose();grid=g;scene.add(g)}
themeGrid();new MutationObserver(themeGrid).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',themeGrid);
let root=new T.Group(),inner=null,M=null;scene.add(root);
const roV=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);pcam.aspect=w/h;pcam.updateProjectionMatrix();ofr();OLM.uniforms.uR.value.set(w,h)});roV.observe(host);
requestAnimationFrame(function loop(){requestAnimationFrame(loop);ctl.update();R.render(scene,cam);cubeSync()});

const pcol=()=>hex(S.pColor,'#1f74e6'),DM=new T.MeshStandardMaterial({color:new T.Color(pcol()).convertSRGBToLinear(),metalness:.12,roughness:.42}),defMat=()=>DM;

function sampleModel(){
 const m=defMat(),g=new T.Group();
 const ex=(sh,d)=>new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:48});
 const hole=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2,true);return p};
 const rr=(x,y,w,h,r)=>{const s=new T.Shape();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
 const base=rr(-70,-45,140,90,10);base.holes.push(hole(-50,-25,7),hole(50,-25,7));
 const b=new T.Mesh(ex(base,14),m);b.rotation.x=-Math.PI/2;g.add(b);
 const up=new T.Shape();up.moveTo(-50,14);up.lineTo(50,14);up.lineTo(50,64);up.absarc(0,64,50,0,Math.PI,false);up.lineTo(-50,14);up.holes.push(hole(0,64,22));
 const u=new T.Mesh(ex(up,14),m);u.position.z=-45;g.add(u);
 const ring=new T.Shape();ring.absarc(0,64,34,0,Math.PI*2,false);ring.holes.push(hole(0,64,22));
 const bo=new T.Mesh(ex(ring,16),m);bo.position.z=-31;g.add(bo);
 const tri=new T.Shape();tri.moveTo(-31,14);tri.lineTo(9,14);tri.lineTo(-31,58);tri.lineTo(-31,14);
 for(const x of [50,-40]){const r=new T.Mesh(ex(tri,10),m);r.rotation.y=-Math.PI/2;r.position.x=x;g.add(r)}
 return g;
}

function setModel(obj,name,opt={}){
 scene.remove(root);root.traverse(o=>{if(o.isMesh){o.geometry.dispose()}});
 root=new T.Group();inner=obj;root.add(obj);scene.add(root);
 obj.traverse(o=>{if(o.isMesh)o.userData.orig=(!o.material||opt.forceMat)?DM:o.material});
 M_hasOwn=opt.own||false;applyMat();
 if(opt.unit)S.unit=opt.unit;if(opt.up)S.up=opt.up;
 if(opt.title!=null)S.title=opt.title;
 syncAll();store();
 M={name,sample:!!opt.sample};PT.take();
 applyUp();
}
let M_hasOwn=false,BUILD=null;
function applyMat(){$('#keepRow').hidden=!M_hasOwn;const line=S.v3m==='line',bw=S.v3c==='bw',col=pcol(),lc=bw?'#27272a':shade(col,.42);
 OLM.uniforms.uC.value.set(lc);EDM.color.set(lc).convertSRGBToLinear();DLF.color.set(bw?'#ffffff':mix(col,.93)).convertSRGBToLinear();
 shMat.color.set(bw?'#000000':shade(col,.3)).convertSRGBToLinear();shMat.opacity=bw?.13:.2;ground.visible=S.v3sh!==false;
 root.traverse(o=>{if(!o.isMesh)return;if(o.userData.ol){o.visible=line;return}o.castShadow=true;
  o.userData.m0=S.keepMat&&M_hasOwn?o.userData.orig:DM;o.material=line?DLF:bw?DBW:o.userData.m0;
  if(line&&!o.userData.olm&&o.geometry.attributes.normal){const m=new T.Mesh(o.geometry,OLM);m.userData.ol=1;o.add(m);o.userData.olm=m}});
 PT.paint();edges()}
function applyUp(dir){
 if(!inner)return;
 inner.rotation.set(S.up==='z'?-Math.PI/2:0,0,0);root.position.set(0,0,0);root.updateMatrixWorld(true);
 const box=new T.Box3();root.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.ol)box.expandByObject(o)});const c=box.getCenter(V3());
 root.position.set(-c.x,-box.min.y,-c.z);root.updateMatrixWorld(true);
 PT.measure();if(dir!==0){extract();frame(dir);schedule()}
}

/* ---------- triangle mesh & edges ---------- */
function extract(){
 const parts=[];let nT=0;
 root.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.ol)return;const g=o.geometry,p=g.attributes.position;if(!p)return;const n=g.index?g.index.count:p.count;parts.push([o,p,g.index,n-n%3]);nT+=(n/3)|0});
 const tris=new Float32Array(nT*9),v=V3();let k=0;
 for(const [o,p,ix,n] of parts)for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld);tris[k++]=v.x;tris[k++]=v.y;tris[k++]=v.z}
 const box=new T.Box3();for(let i=0;i<tris.length;i+=3){v.set(tris[i],tris[i+1],tris[i+2]);box.expandByPoint(v)}
 const size=box.getSize(V3()).length()||1,q=1/(size*1e-5);
 const vmap=new Map(),vs=[],tv=new Int32Array(nT*3);
 for(let i=0;i<nT*3;i++){const x=tris[3*i],y=tris[3*i+1],z=tris[3*i+2],key=Math.round(x*q)+'_'+Math.round(y*q)+'_'+Math.round(z*q);let id=vmap.get(key);if(id===undefined){id=vs.length/3;vmap.set(key,id);vs.push(x,y,z)}tv[i]=id}
 const nV=vs.length/3,FN=new Float32Array(nT*3),emap=new Map(),ea=[],f1=[],f2=[],ec=[];
 const add=(p,r,t)=>{const lo=p<r?p:r,hi=p<r?r:p,key=lo*nV+hi;const e=emap.get(key);if(e===undefined){emap.set(key,ec.length);ea.push(lo,hi);f1.push(t);f2.push(-1);ec.push(1)}else{ec[e]++;if(ec[e]===2)f2[e]=t}};
 for(let t=0;t<nT;t++){const a=tv[3*t],b=tv[3*t+1],c=tv[3*t+2];if(a===b||b===c||a===c)continue;
  const ux=vs[3*b]-vs[3*a],uy=vs[3*b+1]-vs[3*a+1],uz=vs[3*b+2]-vs[3*a+2],wx=vs[3*c]-vs[3*a],wy=vs[3*c+1]-vs[3*a+1],wz=vs[3*c+2]-vs[3*a+2];
  let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz);if(l<1e-20)continue;
  FN[3*t]=nx/l;FN[3*t+1]=ny/l;FN[3*t+2]=nz/l;add(a,b,t);add(b,c,t);add(c,a,t)}
 const ne=ec.length,EN=new Float32Array(ne*6);
 for(let e=0;e<ne;e++){const a=f1[e],b=f2[e];EN[6*e]=FN[3*a];EN[6*e+1]=FN[3*a+1];EN[6*e+2]=FN[3*a+2];if(b>=0){EN[6*e+3]=FN[3*b];EN[6*e+4]=FN[3*b+1];EN[6*e+5]=FN[3*b+2]}}
 const center=box.getCenter(V3());let maxR=0,maxO=0;
 for(let i=0;i<nV;i++){const x=vs[3*i],y=vs[3*i+1],z=vs[3*i+2];maxR=Math.max(maxR,Math.hypot(x-center.x,y-center.y,z-center.z));maxO=Math.max(maxO,Math.hypot(x,y,z))}
 Object.assign(M,{nT,TV:tv,V:new Float32Array(vs),EA:new Int32Array(ea),EN,ec:Uint32Array.from(ec),EF:new Uint8Array(ne),box,size,center,maxR,maxO});
 classify();info();
}
let MVER=0;
function classify(){M.ver=++MVER;const c=Math.cos(S.crease*Math.PI/180),{ec,EN,EF}=M;for(let e=0;e<ec.length;e++){if(ec[e]!==2){EF[e]=2;continue}const d=EN[6*e]*EN[6*e+3]+EN[6*e+1]*EN[6*e+4]+EN[6*e+2]*EN[6*e+5];EF[e]=d<c?1:0}if(typeof edges==='function')edges()}
function unitCheck(){const s=M.box.getSize(V3()),mm=Math.max(s.x,s.y,s.z)*(UNIT[S.unit]||1);if(mm<5||mm>50000)toast('The model measures '+fmt(mm/10)+' cm; the units may be wrong. Change them under "File units".')}
function info(){const s=M.ex?PT.full():M.box.getSize(V3()),u=S.unit;let sharp=0;for(const f of M.EF)if(f)sharp++;
 $('#info').innerHTML=`<span><b>${esc(M.name)}</b>${M.sample?' · sample':''}</span><span>${fmt(s.x)} × ${fmt(s.y)} × ${fmt(s.z)} ${u}</span><span>${M.nT.toLocaleString('en-US')} triangles</span><span>${sharp.toLocaleString('en-US')} sharp edges</span>`}

function frame(dir){
 if(!M)return;const d=M.maxR/Math.sin(pcam.fov/2*Math.PI/180)*1.3/Math.min(1,(pcam.aspect||1)*1.1);
 dir=(dir||V3(1,.8,1.35)).clone().normalize();ctl.target.copy(M.center);ctl.target.y-=M.maxR*.12;cam.position.copy(M.center).addScaledVector(dir,d);
 cam.near=d/200;cam.far=d*50;if(cam===ocam){ocam.userData.h=M.maxR*1.3;ocam.zoom=1;ocam.near=-d*10;ofr()}cam.updateProjectionMatrix();ctl.update();
 const Ls=M.maxR*4,sc=sun.shadow.camera;sun.target.position.copy(M.center);sun.position.copy(M.center).addScaledVector(V3(.42,1,.7).normalize(),Ls);
 sc.left=sc.bottom=-M.maxR*1.6;sc.right=sc.top=M.maxR*1.6;sc.near=Ls-M.maxR*2;sc.far=Ls+M.maxR*3;sc.updateProjectionMatrix();ground.scale.setScalar(M.maxR*14);ground.position.set(M.center.x,-M.size*1e-4,M.center.z);
 const s=M.box.getSize(V3()),gs=Math.max(s.x,s.z)*2.2;grid.scale.setScalar(gs);
}
const DIRS={front:V3(0,0,1),top:V3(0,1,1e-4),right:V3(1,0,0),iso:V3(1,1,1)};
/* ---------- 3D view: shadow, display modes, projection, view cube ---------- */
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;scene.add(sun.target);
const shMat=new T.ShadowMaterial({opacity:.2}),ground=new T.Mesh(new T.PlaneGeometry(1,1),shMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const DBW=new T.MeshStandardMaterial({color:new T.Color('#4a4a50').convertSRGBToLinear(),metalness:.15,roughness:.5});
const DLF=new T.MeshBasicMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const OLM=new T.ShaderMaterial({side:T.BackSide,uniforms:{uC:{value:new T.Color()},uW:{value:1.5*Math.min(devicePixelRatio,2)},uR:{value:new T.Vector2(1,1)}},
 vertexShader:'uniform float uW;uniform vec2 uR;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 q=projectionMatrix*vec4(normalMatrix*normal,0.);float l=length(q.xy);if(l>1e-6)p.xy+=q.xy/l*uW*2./(uR*'+Math.min(devicePixelRatio,2).toFixed(2)+')*p.w;gl_Position=p;}',
 fragmentShader:'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}'});
const EDM=new T.LineBasicMaterial({color:0x27272a}),edgeObj=new T.LineSegments(new T.BufferGeometry(),EDM);edgeObj.visible=false;scene.add(edgeObj);
function edges(){edgeObj.geometry.dispose();edgeObj.geometry=new T.BufferGeometry();edgeObj.visible=false;if(S.v3m!=='line'||!M||!M.EA)return;
 const {EA,EF,V}=M,a=[];for(let e=0;e<EF.length;e++)if(EF[e]){const i=EA[2*e],j=EA[2*e+1];a.push(V[3*i],V[3*i+1],V[3*i+2],V[3*j],V[3*j+1],V[3*j+2])}
 edgeObj.geometry.setAttribute('position',new T.Float32BufferAttribute(a,3));edgeObj.visible=true}
const envV=()=>{const s=[grid.visible,OLM.visible,EDM.visible,shMat.visible];grid.visible=OLM.visible=EDM.visible=shMat.visible=false;return()=>{[grid.visible,OLM.visible,EDM.visible,shMat.visible]=s}};
function ofr(){const a=(host.clientWidth/host.clientHeight)||1,hh=ocam.userData.h||1;ocam.left=-hh*a;ocam.right=hh*a;ocam.top=hh;ocam.bottom=-hh;ocam.updateProjectionMatrix()}
function setProj(p,snap){S.v3p=p;store();const dist=cam.position.distanceTo(ctl.target),dir=cam.position.clone().sub(ctl.target).normalize();
 if(p==='iso'&&cam!==ocam){ocam.userData.h=dist*Math.tan(pcam.fov/2*Math.PI/180);ocam.zoom=1;ocam.position.copy(cam.position);ocam.up.copy(cam.up);ocam.near=-dist*10;ocam.far=dist*50;ofr();cam=ocam}
 else if(p==='persp'&&cam!==pcam){const d=(ocam.userData.h/ocam.zoom)/Math.tan(pcam.fov/2*Math.PI/180);pcam.position.copy(ctl.target).addScaledVector(dir,d);pcam.near=d/200;pcam.far=d*50;pcam.updateProjectionMatrix();cam=pcam}
 ctl.object=cam;cam.lookAt(ctl.target);ctl.update();v3Sync();if(p==='iso'&&snap)goDir(V3(1,1,1))}
let tw3=null;
function goDir(d,ms=450){if(!M)return;const a=cam.position.clone().sub(ctl.target),dist=a.length(),b=d.clone().normalize();a.normalize();
 const q=new T.Quaternion().setFromUnitVectors(a,b),q0=new T.Quaternion(),t0=performance.now();cancelAnimationFrame(tw3);
 const st=()=>{const t=Math.min(1,(performance.now()-t0)/ms),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,qq=q0.clone().slerp(q,e);
  cam.position.copy(ctl.target).addScaledVector(a.clone().applyQuaternion(qq),dist);cam.lookAt(ctl.target);ctl.update();
  if(t<1)tw3=requestAnimationFrame(st);else if(S.tab==='line'&&S.laAuto){dirty.line=true;schedule(false)}};st()}
/* view cube */
const FACES=[['front','Front',[0,0,1],[0,0,0]],['back','Back',[0,0,-1],[0,Math.PI,0]],['right','Right',[1,0,0],[0,Math.PI/2,0]],['left','Left',[-1,0,0],[0,-Math.PI/2,0]],['top','Top',[0,1,0],[-Math.PI/2,0,0]],['bottom','Bottom',[0,-1,0],[Math.PI/2,0,0]]];
const e3=v=>Math.abs(v)<1e-10?0:v;
const objCss=m=>{const e=m.elements;return'matrix3d('+[e[0],e[1],e[2],e[3],-e[4],-e[5],-e[6],-e[7],e[8],e[9],e[10],e[11],e[12],e[13],e[14],e[15]].map(e3).join(',')+')'};
const camCss=m=>{const e=m.elements;return'matrix3d('+[e[0],-e[1],e[2],e[3],e[4],-e[5],e[6],e[7],e[8],-e[9],e[10],e[11],e[12],-e[13],e[14],e[15]].map(e3).join(',')+')'};
for(const [k,t,p,r] of FACES){const f=document.createElement('div');f.className='fc';f.textContent=t;f.title='View from '+t.toLowerCase();
 const m=new T.Matrix4().compose(V3(p[0]*25,p[1]*25,p[2]*25),new T.Quaternion().setFromEuler(new T.Euler(r[0],r[1],r[2])),V3(1,1,1));
 f.style.transform='translate(-50%,-50%)'+objCss(m);f.onclick=()=>goDir(k==='top'?V3(0,1,1e-3):k==='bottom'?V3(0,-1,1e-3):V3(...p));$('#vcm').append(f)}
const cm4=new T.Matrix4();let lastC='';
function cubeSync(){cm4.copy(cam.matrixWorldInverse).setPosition(0,0,0);const s=camCss(cm4);if(s!==lastC){lastC=s;$('#vcm').style.transform=s}}
/* buttons */
function v3Sync(){document.querySelectorAll('[data-v3]').forEach(b=>b.setAttribute('aria-pressed',String(S[b.dataset.v3]===b.dataset.v)));$('#bShd').setAttribute('aria-pressed',String(S.v3sh!==false))}
document.querySelectorAll('[data-v3]').forEach(b=>b.onclick=()=>{const k=b.dataset.v3,v=b.dataset.v;if(k==='v3p'){setProj(v,true);return}S[k]=v;store();applyMat();v3Sync()});
$('#bShd').onclick=()=>{S.v3sh=S.v3sh===false;store();applyMat();v3Sync()};
$('#bHome').onclick=()=>goDir(cam===ocam?V3(1,1,1):V3(1,.8,1.35));
$('#bRot').onclick=()=>{ctl.autoRotate=!ctl.autoRotate;ctl.autoRotateSpeed=1.6;$('#bRot').setAttribute('aria-pressed',String(ctl.autoRotate))};
$('#bPan').onclick=()=>{const p=ctl.mouseButtons.LEFT!==T.MOUSE.PAN;ctl.mouseButtons.LEFT=p?T.MOUSE.PAN:T.MOUSE.ROTATE;ctl.mouseButtons.RIGHT=p?T.MOUSE.ROTATE:T.MOUSE.PAN;ctl.touches.ONE=p?T.TOUCH.PAN:T.TOUCH.ROTATE;$('#bPan').setAttribute('aria-pressed',String(p))};
v3Sync();if(S.v3p==='iso')setTimeout(()=>setProj('iso'),0);


/* ---------- hidden-line removal ---------- */
const depthMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uN:{value:0},uF:{value:1}},
 vertexShader:'varying float vD;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'precision highp float;uniform float uN;uniform float uF;varying float vD;void main(){float d=clamp((vD-uN)/(uF-uN),0.,.999999);vec3 e=fract(d*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(e,1.);}'});
const toneMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c1:{value:new T.Vector3()},c2:{value:new T.Vector3()},c3:{value:new T.Vector3()}},
 vertexShader:'varying vec3 vP;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vP=mv.xyz;gl_Position=projectionMatrix*mv;}',
 fragmentShader:'precision highp float;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;varying vec3 vP;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(n.z<0.)n=-n;float d=dot(n,normalize(vec3(-.45,.65,.6)));gl_FragColor=vec4(d>.62?.3333:(d>.28?.6667:1.),0.,0.,1.);}'});
/* trace filled regions on the pixel grid -> vector polygons */
function traceMask(lab,tw,th,test,tol){
 const W1=tw+1,nx=[],nyv=[],adj=new Map(),add=(a,b)=>{const i=nx.length;nx.push(a);nyv.push(b);let l=adj.get(a);if(!l)adj.set(a,l=[]);l.push(i)};
 const on=(x,y)=>x>=0&&y>=0&&x<tw&&y<th&&test(lab[y*tw+x]);
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){if(!on(x,y))continue;const v=y*W1+x;
  if(!on(x,y-1))add(v,v+1);if(!on(x+1,y))add(v+1,v+1+W1);if(!on(x,y+1))add(v+1+W1,v+W1);if(!on(x-1,y))add(v+W1,v)}
 const used=new Uint8Array(nx.length),out=[];
 for(let s=0;s<nx.length;s++){if(used[s])continue;const loop=[];let e=s;
  while(e>=0&&!used[e]){used[e]=1;loop.push(nx[e]);const l=adj.get(nyv[e]);e=-1;if(l)for(const k of l)if(!used[k]){e=k;break}}
  if(loop.length<4)continue;
  const m=loop.length,p=new Float64Array(m*2);let ar=0;
  for(let i=0;i<m;i++){const a=loop[i],b=loop[(i+1)%m];p[2*i]=((a%W1)+(b%W1))/2;p[2*i+1]=(((a/W1)|0)+((b/W1)|0))/2}
  for(let i=0;i<m;i++){const j=(i+1)%m;ar+=p[2*i]*p[2*j+1]-p[2*j]*p[2*i+1]}if(Math.abs(ar)<6)continue;
  const keep=new Uint8Array(m);keep[0]=1;let far=0,fd=-1;for(let i=1;i<m;i++){const d=Math.hypot(p[2*i]-p[0],p[2*i+1]-p[1]);if(d>fd){fd=d;far=i}}keep[far]=1;
  const st=[[0,far],[far,m]];while(st.length){const [a,b]=st.pop();const bi=b%m,ax=p[2*a],ay=p[2*a+1],bx=p[2*bi],by=p[2*bi+1],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1e-9;let md=-1,mi=-1;
   for(let i=a+1;i<b;i++){const d=Math.abs((p[2*i]-ax)*dy-(p[2*i+1]-ay)*dx)/L;if(d>md){md=d;mi=i}}if(md>tol){keep[mi]=1;st.push([a,mi],[mi,b])}}
  const q=[];for(let i=0;i<m;i++)if(keep[i])q.push(p[2*i],p[2*i+1]);if(q.length>=6)out.push(q)}
 return out}
const hv=c=>{const n=parseInt(c.slice(1),16);return new T.Vector3((n>>16)/255,((n>>8)&255)/255,(n&255)/255)};
function basis(fd,ud){const f=fd.clone().normalize(),r=V3().crossVectors(ud,f).normalize(),u=V3().crossVectors(f,r);return{f,r,u}}
function orthoCam(B,b){const K=M.maxO*3+M.size,oc=new T.OrthographicCamera(b.x0,b.x1,b.y1,b.y0,.1,1);oc.position.copy(B.f).multiplyScalar(K);oc.up.copy(B.u);oc.lookAt(0,0,0);return{oc,K}}

function computeView(fd,ud,o={}){
 const B=basis(fd,ud),{f,r,u}=B,V=M.V,n=V.length/3,P=new Float32Array(n*3);
 let x0=1e30,x1=-1e30,y0=1e30,y1=-1e30,d0=1e30,d1=-1e30;
 for(let i=0;i<n;i++){const X=V[3*i],Y=V[3*i+1],Z=V[3*i+2],px=X*r.x+Y*r.y+Z*r.z,py=X*u.x+Y*u.y+Z*u.z,pd=-(X*f.x+Y*f.y+Z*f.z);P[3*i]=px;P[3*i+1]=py;P[3*i+2]=pd;
  if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;if(pd<d0)d0=pd;if(pd>d1)d1=pd}
 const rb={x0,x1,y0,y1};let b=o.b;
 if(!b){const pad=Math.max(x1-x0,y1-y0)*.01+1e-6;b={x0:x0-pad,x1:x1+pad,y0:y0-pad,y1:y1+pad}}
 const w=b.x1-b.x0,h=b.y1-b.y0,res=o.res||S.res,W=Math.max(8,Math.round(w>=h?res:res*w/h)),H=Math.max(8,Math.round(h>=w?res:res*h/w));
 const {oc,K}=orthoCam(B,b),near=K+d0-M.size*.01,far=K+d1+M.size*.01;oc.near=near;oc.far=far;oc.updateProjectionMatrix();oc.updateMatrixWorld();
 const rt=new T.WebGLRenderTarget(W,H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 depthMat.uniforms.uN.value=near;depthMat.uniforms.uF.value=far;
 const envR=envV(),cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();
 scene.overrideMaterial=depthMat;R.setRenderTarget(rt);R.setClearColor(0xffffff,1);R.clear();R.render(scene,oc);
 const buf=new Uint8Array(W*H*4);R.readRenderTargetPixels(rt,0,0,W,H,buf);
 let img=null,tone=null;
 if(o.tone){const tw=Math.min(W,1400),th=Math.max(4,Math.round(H*tw/W)),rt2=new T.WebGLRenderTarget(tw,th);
  scene.overrideMaterial=toneMat;R.setRenderTarget(rt2);R.setClearColor(0,0);R.clear();R.render(scene,oc);
  const b2=new Uint8Array(tw*th*4);R.readRenderTargetPixels(rt2,0,0,tw,th,b2);rt2.dispose();
  const lab=new Uint8Array(tw*th);for(let i=0;i<tw*th;i++)lab[i]=Math.round(b2[4*i]*3/255);
  tone={lab,tw,th,kx:w/tw,ky:h/th}}
 R.setRenderTarget(null);scene.overrideMaterial=null;envR();R.setClearColor(cc,ca);rt.dispose();
 const sx=W/w,sy=H/h,ir=1/(far-near),eps=Math.max(2.5*w/W,M.size*.0006)*ir;
 const job={buf,W,H,bx0:b.x0,by0:b.y0,sx,sy,K,near,ir,eps,P,f:[f.x,f.y,f.z],pe:M.size*1e-5,pt:M.size*2e-4,pm:M.size*1.5e-3,tone};
 const fin=r=>({img:r.img||null,b,rb,B,visC:r.visC,visF:r.visF,hid:r.hid});
 if(o.sync||!HLW.ok())return fin(hlr(job,M));
 return HLW.run(job).then(fin,()=>fin(hlr(job,M)));
}
/* hidden-line test on the CPU: runs in a worker when possible */
function hlr(d,m){
 const {buf,W,H,bx0,by0,sx,sy,K,near,ir,eps,P,pe,pt,pm}=d,f={x:d.f[0],y:d.f[1],z:d.f[2]},b={x0:bx0,y0:by0};
 const dep=(ix,iy)=>{if(ix<0||iy<0||ix>=W||iy>=H)return 9;const k=(iy*W+ix)*4;return buf[k]/255+buf[k+1]/65025+buf[k+2]/16581375};
 const vt=(x,y,d)=>{const ix=Math.floor((x-b.x0)*sx),iy=Math.floor((y-b.y0)*sy),dn=(K+d-near)*ir-eps;
  return dn<=dep(ix,iy)||dn<=dep(ix+1,iy)||dn<=dep(ix-1,iy)||dn<=dep(ix,iy+1)||dn<=dep(ix,iy-1)};
 const visC=[],visF=[],hid=[],{EA,EN,EF}=m,ne=EF.length;let vs=new Uint8Array(64);
 for(let e=0;e<ne;e++){
  const t=EF[e];let sil=false;
  if(t!==2){const a=EN[6*e]*f.x+EN[6*e+1]*f.y+EN[6*e+2]*f.z,c=EN[6*e+3]*f.x+EN[6*e+4]*f.y+EN[6*e+5]*f.z;sil=(a>1e-7)!==(c>1e-7);if(!t&&!sil)continue}
  const i=EA[2*e]*3,j=EA[2*e+1]*3,ax=P[i],ay=P[i+1],ad=P[i+2],bx=P[j],by=P[j+1],bd=P[j+2];
  const L=Math.hypot((bx-ax)*sx,(by-ay)*sy);if(L<.05)continue;
  const ns=Math.max(1,Math.ceil(L/1.2));if(vs.length<ns)vs=new Uint8Array(ns*2);
  for(let k=0;k<ns;k++){const m=(k+.5)/ns;vs[k]=vt(ax+(bx-ax)*m,ay+(by-ay)*m,ad+(bd-ad)*m)?1:0}
  for(let k=1;k<ns-1;k++)if(vs[k-1]===vs[k+1]&&vs[k]!==vs[k-1])vs[k]=vs[k-1];
  const out=sil||t===2?visC:visF;let st=0;
  const push=(v,a0,a1)=>{(v?out:hid).push(ax+(bx-ax)*a0,ay+(by-ay)*a0,ax+(bx-ax)*a1,ay+(by-ay)*a1)};
  for(let k=1;k<ns;k++)if(vs[k]!==vs[k-1]){push(vs[k-1],st,k/ns);st=k/ns}
  push(vs[ns-1],st,1);
 }
 let img=null;if(d.tone){const {lab,tw,th,kx,ky}=d.tone,mp=L=>{for(const q of L)for(let i=0;i<q.length;i+=2){q[i]=bx0+q[i]*kx;q[i+1]=by0+q[i+1]*ky}return L},tl=.8;
  img={A:mp(traceMask(lab,tw,th,v=>v>0,tl)),B:mp(traceMask(lab,tw,th,v=>v===2,tl)),C:mp(traceMask(lab,tw,th,v=>v===3,tl))}}
 return{img,visC:polys(visC,pe,pt,pm,true),visF:polys(visF,pe,pt,pm,true),hid:polys(hid,pe,pt,pm*2,false)};
}
/* worker pool */
const HLW=(()=>{let pool=null,bad=false,seq=0;const wait=new Map();
 const make=()=>{try{const src=polys.toString()+'\n'+traceMask.toString()+'\n'+hlr.toString()+'\nlet MD=null;onmessage=e=>{const d=e.data;if(d.t==="m"){MD=d;return}try{const r=hlr(d,MD);postMessage({id:d.id,r})}catch(er){postMessage({id:d.id,err:String(er&&er.message||er)})}}';
   const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),n=Math.max(1,Math.min(4,(navigator.hardwareConcurrency||2)-1));
   pool=[...Array(n)].map(()=>{const w=new Worker(url);w.ver=-1;w.busy=0;w.onmessage=e=>{const p=wait.get(e.data.id);if(!p)return;wait.delete(e.data.id);w.busy--;e.data.err?p.rej(new Error(e.data.err)):p.res(e.data.r)};w.onerror=()=>{bad=true;for(const [k,p] of wait){wait.delete(k);p.rej(new Error('worker'))}};return w})}catch(e){bad=true}};
 return{ok(){if(!pool&&!bad)make();return!!pool&&!bad},
  run(job){const w=pool.reduce((a,b)=>b.busy<a.busy?b:a);if(w.ver!==M.ver){w.postMessage({t:'m',EA:M.EA,EN:M.EN,EF:M.EF});w.ver=M.ver}
   w.busy++;const id=++seq;job.id=id;return new Promise((res,rej)=>{wait.set(id,{res,rej});w.postMessage(job,[job.buf.buffer,job.P.buffer,...(job.tone?[job.tone.lab.buffer]:[])])})}}})();
/* section A-A: cut through the middle (plane x = centre), seen from the right */
function sectionView(){
 const c=M.center.x,V=M.V,TV=M.TV,{r,u}=basis(V3(1,0,0),V3(0,1,0)),seg=[];
 for(let t=0;t+2<TV.length;t+=3){const id=[TV[t]*3,TV[t+1]*3,TV[t+2]*3],d=id.map(i=>V[i]-c),p=[];
  for(let k=0;k<3;k++){const i=id[k],j=id[(k+1)%3],di=d[k],dj=d[(k+1)%3];if((di<0)!==(dj<0)){const s=di/(di-dj),x=V[i]+(V[j]-V[i])*s,y=V[i+1]+(V[j+1]-V[i+1])*s,z=V[i+2]+(V[j+2]-V[i+2])*s;p.push(x*r.x+y*r.y+z*r.z,x*u.x+y*u.y+z*u.z)}}
  if(p.length===4)seg.push(p[0],p[1],p[2],p[3])}
 const L=polys(seg,M.size*1e-5,M.size*2e-4,M.size*4e-4,false),cl=M.size*2e-3,closed=L.filter(p=>p.length>=6&&Math.hypot(p[0]-p[p.length-2],p[1]-p[p.length-1])<cl);
 const bx=M.box,rb={x0:-bx.max.z,x1:-bx.min.z,y0:bx.min.y,y1:bx.max.y};
 return{rb,b:rb,visC:[],visF:[],hid:[],cut:L,fill:closed};
}
/* chain segments into polylines, simplify, smooth */
function polys(seg,eps,tol,minLen,smooth){
 const n=seg.length/4;if(!n)return[];
 const q=1/eps,key=(x,y)=>Math.round(x*q)+','+Math.round(y*q),adj=new Map(),ka=new Array(n),kb=new Array(n),used=new Uint8Array(n);
 const add=(k,i)=>{let a=adj.get(k);if(!a)adj.set(k,a=[]);a.push(i)};
 for(let i=0;i<n;i++){ka[i]=key(seg[4*i],seg[4*i+1]);kb[i]=key(seg[4*i+2],seg[4*i+3]);if(ka[i]===kb[i]){used[i]=1;continue}add(ka[i],i);add(kb[i],i)}
 const walk=(pts,k,dx,dy)=>{for(;;){const c=adj.get(k);let best=-1,bd=-3,bf=true;
   for(const j of c){if(used[j])continue;const fw=ka[j]===k,sx=fw?seg[4*j]:seg[4*j+2],sy=fw?seg[4*j+1]:seg[4*j+3],ex=fw?seg[4*j+2]:seg[4*j],ey=fw?seg[4*j+3]:seg[4*j+1],l=Math.hypot(ex-sx,ey-sy)||1,d=((ex-sx)*dx+(ey-sy)*dy)/l;if(d>bd){bd=d;best=j;bf=fw}}
   if(best<0)return;used[best]=1;const j=best,sx=bf?seg[4*j]:seg[4*j+2],sy=bf?seg[4*j+1]:seg[4*j+3],ex=bf?seg[4*j+2]:seg[4*j],ey=bf?seg[4*j+3]:seg[4*j+1],l=Math.hypot(ex-sx,ey-sy)||1;
   pts.push(ex,ey);dx=(ex-sx)/l;dy=(ey-sy)/l;k=bf?kb[j]:ka[j]}};
 const rdp=p=>{const m=p.length/2;if(m<3)return p;const keep=new Uint8Array(m);keep[0]=keep[m-1]=1;const st=[[0,m-1]];
  while(st.length){const [a,b]=st.pop();const ax=p[2*a],ay=p[2*a+1],bx=p[2*b],by=p[2*b+1],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1e-12;let md=-1,mi=-1;
   const cl=L<1e-9;for(let i=a+1;i<b;i++){const d=cl?Math.hypot(p[2*i]-ax,p[2*i+1]-ay):Math.abs((p[2*i]-ax)*dy-(p[2*i+1]-ay)*dx)/L;if(d>md){md=d;mi=i}}
   if(md>tol){keep[mi]=1;st.push([a,mi],[mi,b])}}
  const o=[];for(let i=0;i<m;i++)if(keep[i])o.push(p[2*i],p[2*i+1]);return o};
 const chaikin=p=>{const m=p.length/2;if(m<3)return p;const o=[p[0],p[1]];
  for(let i=1;i<m-1;i++){const x0=p[2*i-2],y0=p[2*i-1],x1=p[2*i],y1=p[2*i+1],x2=p[2*i+2],y2=p[2*i+3],l1=Math.hypot(x1-x0,y1-y0)||1,l2=Math.hypot(x2-x1,y2-y1)||1,c=((x1-x0)*(x2-x1)+(y1-y0)*(y2-y1))/(l1*l2);
   if(c>.8){const t1=Math.min(.25,tol*25/l1),t2=Math.min(.25,tol*25/l2);o.push(x1+(x0-x1)*t1,y1+(y0-y1)*t1,x1+(x2-x1)*t2,y1+(y2-y1)*t2)}else o.push(x1,y1)}
  o.push(p[2*m-2],p[2*m-1]);return o};
 const out=[];
 for(let i=0;i<n;i++){if(used[i])continue;used[i]=1;
  const x0=seg[4*i],y0=seg[4*i+1],x1=seg[4*i+2],y1=seg[4*i+3],l=Math.hypot(x1-x0,y1-y0)||1,dx=(x1-x0)/l,dy=(y1-y0)/l;
  const fw=[x0,y0,x1,y1];walk(fw,kb[i],dx,dy);const bk=[];walk(bk,ka[i],-dx,-dy);
  let p=bk.length?[]:fw;if(bk.length){for(let j=bk.length-2;j>=0;j-=2)p.push(bk[j],bk[j+1]);p=p.concat(fw)}
  let len=0;for(let j=2;j<p.length;j+=2)len+=Math.hypot(p[j]-p[j-2],p[j+1]-p[j-1]);if(len<minLen)continue;
  p=rdp(p);if(smooth){p=chaikin(p);p=chaikin(p)}out.push(p)}
 return out;
}
const pth=(L,X,Y)=>{let s='';for(const p of L){s+='M'+X(p[0]).toFixed(2)+' '+Y(p[1]).toFixed(2);for(let i=2;i<p.length;i+=2)s+='L'+X(p[i]).toFixed(2)+' '+Y(p[i+1]).toFixed(2)}return s};

/* ---------- technical drawing ---------- */
const OUT={};
async function buildDrawing(){
 if(S.dStyle!=='tech')return buildDim();
 const [PW,PH]=PAPER[S.paper]||PAPER.A3,um=UNIT[S.unit]||1,third=S.proj==='third',Y=V3(0,1,0);
 const t=third,Z3=V3(0,0,1),vw=(id,nm,f,u,r,c)=>({id,nm,v:computeView(f,u),r,c});let L;
 const on=vsel(),D=[['front','A · Front view',Z3,Y,1,1],['top','B · Top view',Y,V3(0,0,-1),t?0:2,1],['bottom','E · Bottom view',V3(0,-1,0),Z3,t?2:0,1],
  [t?'right':'left',t?'D · Right view':'C · Left view',V3(t?1:-1,0,0),Y,1,2],[t?'left':'right',t?'C · Left view':'D · Right view',V3(t?-1:1,0,0),Y,1,0],['back','F · Rear view',V3(0,0,-1),Y,1,3],['iso','Isometric view',V3(1,1,1),Y,0,3]];
 L=D.filter(d=>on.includes(d[0])).map(d=>{const o=vw(...d);o.id=d[0]==='left'||d[0]==='right'?(d[1][0]==='C'?'side':'side2'):d[0];return o});
 if(!L.some(o=>o.id==='side'))L.forEach(o=>{if(o.id==='side2')o.id='side'});
 if(!L.some(o=>o.id==='front')){const f=L.find(o=>o.id!=='iso'&&o.id!=='top'&&o.id!=='bottom');if(f)f.id='front'}
 await Promise.all(L.map(async o=>{o.v=await o.v}));
 const rk=[...new Set(L.map(o=>o.r))].sort(),ck=[...new Set(L.map(o=>o.c))].sort();for(const o of L){o.r=rk.indexOf(o.r);o.c=ck.indexOf(o.c)}
 const nc=Math.max(...L.map(o=>o.c))+1,nr=Math.max(...L.map(o=>o.r))+1,cw=Array(nc).fill(0),rh=Array(nr).fill(0),sum=a=>a.reduce((s,v)=>s+v,0);
 for(const o of L){const b=o.v.rb;o.w=b.x1-b.x0;o.h=b.y1-b.y0;cw[o.c]=Math.max(cw[o.c],o.w);rh[o.r]=Math.max(rh[o.r],o.h)}
 const small=S.paper==='A4',x0=20,y0=10,x1=PW-10,y1=PH-10,TB=small?32:40,TW=small?150:180;
 const ax0=x0+4,ay0=y0+4,ax1=x1-4,ay1=y1-TB-4,g=S.dims?24:16;
 const s0=Math.min((ax1-ax0-g*(nc+1))/sum(cw),(ay1-ay0-g*(nr+1))/sum(rh))/um;
 const s=SCALES.find(v=>v<=s0*1.0001)||SCALES[SCALES.length-1],k=s*um;
 const uw=k*sum(cw)+g*(nc-1),uh=k*sum(rh)+g*(nr-1),ox=ax0+(ax1-ax0-uw)/2,oy=ay0+(ay1-ay0-uh)/2;
 const CX=cw.map((w,i)=>ox+k*sum(cw.slice(0,i))+g*i+k*w/2),CY=rh.map((v,i)=>oy+k*sum(rh.slice(0,i))+g*i+k*v/2);
 const lw=S.lw;let body='';
 const arrow=(x,y,a)=>`<path class="a" d="M0 0L3 -.9L3 .9Z" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a})"/>`;
 const dimH=(xa,xb,yo,yd,t)=>`<path class="t" d="M${xa.toFixed(2)} ${(yo+1.5).toFixed(2)}V${(yd+2).toFixed(2)}M${xb.toFixed(2)} ${(yo+1.5).toFixed(2)}V${(yd+2).toFixed(2)}M${xa.toFixed(2)} ${yd.toFixed(2)}H${xb.toFixed(2)}"/>${arrow(xa,yd,0)}${arrow(xb,yd,180)}<text x="${((xa+xb)/2).toFixed(2)}" y="${(yd-1.2).toFixed(2)}" text-anchor="middle" font-size="3.5">${t}</text>`;
 const dimV=(ya,yb,xo,xd,t)=>`<path class="t" d="M${(xo-1.5).toFixed(2)} ${ya.toFixed(2)}H${(xd-2).toFixed(2)}M${(xo-1.5).toFixed(2)} ${yb.toFixed(2)}H${(xd-2).toFixed(2)}M${xd.toFixed(2)} ${ya.toFixed(2)}V${yb.toFixed(2)}"/>${arrow(xd,ya,90)}${arrow(xd,yb,-90)}<text transform="translate(${(xd-1.2).toFixed(2)} ${((ya+yb)/2).toFixed(2)}) rotate(-90)" text-anchor="middle" font-size="3.5">${t}</text>`;
 for(const o of L){
  const b=o.v.rb,cx=CX[o.c],cy=CY[o.r],mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2,X=x=>cx+(x-mx)*k,Yf=y=>cy-(y-my)*k;
  if(S.hidden&&o.id!=='iso')body+=`<path class="h" d="${pth(o.v.hid,X,Yf)}"/>`;
  body+=`<path class="v" d="${pth(o.v.visF,X,Yf)}${pth(o.v.visC,X,Yf)}"/>`;
  const bot=Yf(b.y0);let lab=bot+7;
  if(S.dims&&(o.id==='front'||o.id==='side')){body+=dimH(X(b.x0),X(b.x1),bot,bot+9,fmt(o.w*um));lab=bot+16}
  if(S.dims&&o.id==='front')body+=dimV(Yf(b.y1),bot,X(b.x0),X(b.x0)-9,fmt(o.h*um));
  if(S.names)body+=`<text x="${cx.toFixed(2)}" y="${lab.toFixed(2)}" text-anchor="middle" font-size="3.5" letter-spacing=".2">${o.nm}</text>`;
 }
 const tx=x1-TW,ty=y1-TB,c1=TW*.55,h2=TB/2,d=new Date(),date=`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
 const cell=(x,y,l,v,fs=3.5,b)=>`<text x="${(x+1.5).toFixed(2)}" y="${(y+3).toFixed(2)}" font-size="2.2" fill="#555">${l}</text><text x="${(x+1.5).toFixed(2)}" y="${(y+(fs>4?h2-4:h2/2+.4)+fs*.35+1.5).toFixed(2)}" font-size="${fs}"${b?' font-weight="700"':''}>${esc(v)}</text>`;
 const b4=[0,TW*.25,TW*.5,TW*.78,TW];
 let tb=`<rect class="k" x="${tx}" y="${ty}" width="${TW}" height="${TB}"/><path class="k" d="M${tx} ${ty+h2}H${tx+TW}M${tx+c1} ${ty}V${ty+h2}M${tx+c1} ${ty+h2/2}H${tx+TW}M${tx+c1+(TW-c1)/2} ${ty+h2/2}V${ty+h2}${b4.slice(1,4).map(v=>`M${tx+v} ${ty+h2}V${ty+TB}`).join('')}"/>`;
 tb+=cell(tx,ty,'Drawing title'+(S.org?' · '+esc(S.org):''),S.title,small?5:6,1)+cell(tx+c1,ty,'Material',S.mat,3)+cell(tx+c1,ty+h2/2,'Scale',scaleTxt(s),3,1)+cell(tx+c1+(TW-c1)/2,ty+h2/2,'Units','mm',3);
 tb+=cell(tx,ty+h2,'Drawn by',S.author,3)+cell(tx+b4[1],ty+h2,'Date',date,3)+cell(tx+b4[2],ty+h2,'Drawing no.',S.num,3,1);
 const px=tx+(b4[3]+b4[4])/2,py=ty+h2+h2/2+1.2,cone=xa=>`<path class="t" style="stroke-width:.35" d="M${xa} ${py-3.5}L${xa+7} ${py-1.8}V${py+1.8}L${xa} ${py+3.5}Z"/>`,circ=xc=>`<circle class="t" style="stroke-width:.35" cx="${xc}" cy="${py}" r="3.5"/><circle class="t" style="stroke-width:.35" cx="${xc}" cy="${py}" r="1.8"/>`;
 tb+=`<text x="${(tx+b4[3]+1.5).toFixed(2)}" y="${(ty+h2+3).toFixed(2)}" font-size="2.2" fill="#555">Projection</text>`+(third?cone(px-9)+circ(px+5.5):circ(px-5.5)+cone(px+2));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}mm" height="${PH}mm" font-family="Inter,Arial,sans-serif"><style>.v{fill:none;stroke:${pcol()};stroke-width:${lw};stroke-linecap:round;stroke-linejoin:round}.h{fill:none;stroke:${pcol()};stroke-width:${lw/2};stroke-dasharray:3 1.5}.t{fill:none;stroke:#000;stroke-width:.18}.k{fill:none;stroke:#000;stroke-width:.5}.a{fill:#000}text{fill:#000}</style><rect width="${PW}" height="${PH}" fill="#fff"/><rect class="k" style="stroke-width:.7" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/>${body}${tb}</svg>`;
 OUT.draw={svg,w:PW*4,h:PH*4,px:[Math.round(PW/25.4*200),Math.round(PH/25.4*200)],cap:`<b>Drawing ${esc(S.paper)}</b> · scale ${scaleTxt(s)} · ${third?'third-angle projection':'first-angle projection'}`};
}

/* ---------- Dimensions style ---------- */
const HUMAN=[[.03,.87],[.1,.835],[.128,.8],[.14,.66],[.152,.53],[.15,.47],[.12,.468],[.118,.6],[.1,.72],[.092,.62],[.088,.55],[.1,.48],[.088,.26],[.078,.05],[.105,.008],[.1,0],[.022,0],[.028,.26],[.012,.45],[0,.455]];
const mix=(c,t)=>{const n=parseInt(c.slice(1),16),m=v=>Math.round(v+(255-v)*t);return'#'+[n>>16,(n>>8)&255,n&255].map(v=>m(v).toString(16).padStart(2,'0')).join('')};
async function buildDim(){
 const um=UNIT[S.unit]||1,Y=V3(0,1,0),col=pcol(),gr="#52525b",tint=mix(col,.78);
 const mono=S.dStyle==='mono',arch=S.dStyle==='arch',gT=S.aTone!=='product',tones=gT?['#f1f1f3','#dcdce1','#bfbfc6']:[mix(col,.86),mix(col,.68),mix(col,.46)],lc=gT?'#3f3f46':shade(col,.5),shc=gT?'#e7e7ea':mix(col,.9),op=arch?{tone:tones}:{};
 const on=vsel(),vw=(k,nm,f,u,x={})=>on.includes(k)?Object.assign({nm,v:computeView(f,u,op)},x):null;
 const rows=[[vw('front','Front',V3(0,0,1),Y),vw('right','Right',V3(1,0,0),Y),vw('back','Back',V3(0,0,-1),Y),vw('left','Left',V3(-1,0,0),Y)],[vw('top','Top',Y,V3(0,0,-1),{dp:1}),vw('bottom','Bottom',V3(0,-1,0),V3(0,0,1)),vw('iso','Isometric',V3(1,1,1),Y),on.includes('sec')?{nm:'Section A–A',sec:1,v:sectionView()}:null]].map(r=>r.filter(Boolean)).filter(r=>r.length);
 {const f=rows[0][0];if(!f.dp&&f.nm!=='Isometric')f.dh=1;else if(f.nm==='Isometric'&&rows[0][1])rows[0][1].dh=1}
 const all=rows.flat();await Promise.all(all.map(async o=>{o.v=await o.v}));for(const o of all){const b=o.v.rb;o.w=b.x1-b.x0;o.h=b.y1-b.y0}
 const md=Math.max(...all.map(o=>Math.max(o.w,o.h))),hu=S.dHuman?1700/um:0,gap=md*.42;
 const bgv=all.find(o=>o.nm==='Right')||all.find(o=>o.nm==='Left');let secBg=null;
 const levels=o=>{const b=o.v.rb,q=o.h*.012,ys=new Map();
  for(const L of [o.v.visC,o.v.visF])for(const p of L)for(let i=2;i<p.length;i+=2){const dx=Math.abs(p[i]-p[i-2]),dy=Math.abs(p[i+1]-p[i-1]);if(dy<o.h*.003&&dx>o.w*.03){const k=Math.round((p[i+1]+p[i-1])/2/q);ys.set(k,(ys.get(k)||0)+dx)}}
  const ks=[...ys.keys()].sort((a,b)=>a-b),gs=[];for(const k of ks){const g=gs[gs.length-1];if(g&&k-g.k1<=1){g.k1=k;g.len+=ys.get(k);g.ws+=k*ys.get(k)}else gs.push({k1:k,len:ys.get(k),ws:k*ys.get(k)})}
  return gs.map(g=>({y:g.ws/g.len*q,len:g.len})).filter(g=>g.y-b.y0>o.h*.06&&b.y1-g.y>o.h*.05&&g.len>o.w*.2).sort((a,b)=>b.len-a.len).slice(0,3).sort((a,b)=>a.y-b.y)};
 const detDims=(o,X,Yf)=>{const b=o.v.rb,lv=o.lv;if(!lv.length)return'';const xb=X(b.x1),yb=Yf(b.y0),f=v=>v.toFixed(1);let s='';
  lv.forEach((l,i)=>{const y=Yf(l.y),x=xb+(mono?56:40)+i*(mono?64:52),mm=(l.y-b.y0)*um;
   if(mono)s+=`<path class="md" d="M${f(x)} ${f(yb)}V${f(y)}M${f(x-13)} ${f(y)}H${f(x+13)}M${f(x-13)} ${f(yb)}H${f(x+13)}M${f(xb+8)} ${f(y)}H${f(x-16)}"/><text class="mt" transform="translate(${f(x+44)} ${f((y+yb)/2)}) rotate(-90)" text-anchor="middle">${Math.round(mm)}</text>`;
   else s+=`<path class="d" d="M${f(x)} ${f(yb)}V${f(y)}M${f(xb+6)} ${f(y)}H${f(x+8)}"/>${ah(x,y,90)}${ah(x,yb,-90)}<text class="t" transform="translate(${f(x+26)} ${f((y+yb)/2)}) rotate(-90)" text-anchor="middle">${fcm(mm)}</text>`});
  return s};
 for(const o of all){o.lv=S.dDet&&!o.dp&&!o.sec&&/^(Front|Right|Back|Left)$/.test(o.nm)?levels(o):[];o.ex=o.lv.length?(mono?56+64*(o.lv.length-1)+70:40+52*(o.lv.length-1)+50):0}
 const exr=rows.map(r=>r.reduce((s,o)=>s+o.ex,0));
 const rw=rows.map((r,i)=>r.reduce((s,o)=>s+o.w,0)+gap*(r.length-1)+(i===0&&hu?gap+hu*.32:0)),rh=rows.map((r,i)=>Math.max(...r.map(o=>o.h),i===0?hu:0));
 const mL=150,mR=170,k=Math.min((1600-mL-mR)/Math.max(...rw),980/rh.reduce((s,v)=>s+v,0)),W=Math.max(900,Math.round(Math.max(...rw.map((w,i)=>w*k+exr[i]))+mL+mR)),top=(S.dTitle?150:100)+(mono?50:0),rowGap=170;
 const fin=mm=>{const v=mm/25.4;return fmtN(v<4?Math.round(v*100)/100:Math.round(v*4)/4)+'”'},fcm=mm=>fmtN(mm<10?Math.round(mm)/10:Math.round(mm/10*10)/10)+' cm',du=mm=>`${fin(mm)} | ${fcm(mm)}`;
 const ah=(x,y,a)=>`<path class="d" d="M10 -5L0 0L10 5" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})"/>`;

 let body='',gy=top;
 rows.forEach((r,ri)=>{
  gy+=rh[ri]*k+(ri?rowGap:0);let x=mL+((W-mL-mR)-rw[ri]*k-exr[ri])/2;
  if(ri===0&&!mono)body+=`<path class="gl" d="M${mL-60} ${gy.toFixed(1)}H${W-mR+60}"/>`;
  for(const o of r){
   const b=o.v.rb,x0=x,X=v=>x0+(v-b.x0)*k,Yf=v=>gy-(v-b.y0)*k,dc=pth(o.v.visC,X,Yf),df=pth(o.v.visF,X,Yf);
   if(o.sec){const bg=bgv&&bgv.v;if(bg&&bg.rb){const dxx=(bg.rb.x0-b.x0),Xb=v=>X(v-dxx);body+=`<path class="sb" d="${pth(bg.visC,Xb,Yf)}${pth(bg.visF,Xb,Yf)}"/>`}
    const pz=L=>!L.length?'':pth(L,X,Yf).replace(/M/g,'ZM').slice(1)+'Z';body+=`<path class="sh" d="${pz(o.v.fill)}"/><path class="so" d="${pth(o.v.cut,X,Yf)}"/>`}
   else if(arch&&o.v.img){const sd=Math.max(5,md*k*.035),pz=L=>!L.length?'':pth(L,X,Yf).replace(/M/g,'ZM').slice(1)+'Z',a=pz(o.v.img.A);
    body+=`<path class="s0" transform="translate(${sd.toFixed(1)} ${(sd*.8).toFixed(1)})" d="${a}"/><path class="s1" d="${a}"/><path class="s2" d="${pz(o.v.img.B)}"/><path class="s3" d="${pz(o.v.img.C)}"/><path class="af" d="${df}"/><path class="al" d="${dc}"/>`}
   else if(mono)body+=`<path class="mf" d="${df}"/><path class="ml" d="${dc}"/>`;
   else body+=`<path class="u" d="${dc}"/><path class="lf" d="${df}"/><path class="l" d="${dc}"/>`;
   if(!mono||all.length>1)body+=`<text class="n" x="${(x0+o.w*k/2).toFixed(1)}" y="${(gy+(mono?60:48)).toFixed(1)}">${o.nm}</text>`;
   if(mono&&o.nm!=='Isometric'&&!M.ex){const xa=X(b.x0),xb=X(b.x1),ya=Yf(b.y1),yb=Yf(b.y0),mm=v=>String(Math.round(v*um)),tk=13,f=v=>v.toFixed(1),G=56,T=20;
    const wd=o.dp?0:1,hd=1;
    if(wd){const y=ya-G;body+=`<path class="md" d="M${f(xa)} ${f(y)}H${f(xb)}M${f(xa)} ${f(y-tk)}V${f(y+tk)}M${f(xb)} ${f(y-tk)}V${f(y+tk)}"/><text class="mt" x="${f((xa+xb)/2)}" y="${f(y-T)}" text-anchor="middle">${mm(o.w)}</text>`}
    if(o.dp){const y=ya-G;body+=`<path class="md" d="M${f(xa)} ${f(y)}H${f(xb)}M${f(xa)} ${f(y-tk)}V${f(y+tk)}M${f(xb)} ${f(y-tk)}V${f(y+tk)}"/><text class="mt" x="${f((xa+xb)/2)}" y="${f(y-T)}" text-anchor="middle">${mm(o.w)}</text>`}
    if(hd){const x=xa-G;body+=`<path class="md" d="M${f(x)} ${f(ya)}V${f(yb)}M${f(x-tk)} ${f(ya)}H${f(x+tk)}M${f(x-tk)} ${f(yb)}H${f(x+tk)}"/><text class="mt" transform="translate(${f(x-T)} ${f((ya+yb)/2)}) rotate(-90)" text-anchor="middle">${mm(o.h)}</text>`}}
   else if(o.dh&&!M.ex){const xl=X(b.x0)-30,yt=Yf(b.y1);body+=`<path class="d" d="M${xl} ${gy.toFixed(1)}V${yt.toFixed(1)}M${xl-8} ${yt.toFixed(1)}H${(X(b.x0)-6).toFixed(1)}"/>${ah(xl,yt,90)}${ah(xl,gy,-90)}<text class="t" text-anchor="end" x="${xl-12}" y="${((yt+gy)/2-4).toFixed(1)}">${fin(o.h*um)}</text><text class="t" text-anchor="end" x="${xl-12}" y="${((yt+gy)/2+16).toFixed(1)}">${fcm(o.h*um)}</text>`}
   if(o.lv.length&&!M.ex)body+=detDims(o,X,Yf);
   if(o.nm==='Front'&&on.includes('sec')){const xc=X(M.center.x),y1=Yf(b.y1)-44,y2=gy+26,f=v=>v.toFixed(1),q=mono?24:16;body+=`<path class="cl" d="M${f(xc)} ${f(y1)}V${f(y2)}"/><path class="ce" d="M${f(xc)} ${f(y1)}v${q}M${f(xc)} ${f(y2)}v${-q}"/><text class="n" style="text-anchor:start" x="${f(xc+10)}" y="${f(y1+(mono?18:12))}">A</text><text class="n" style="text-anchor:start" x="${f(xc+10)}" y="${f(y2+2)}">A</text>`}
   if(o.dp&&!mono&&!M.ex){const yt=Yf(b.y1)-28,xa=X(b.x0),xb=X(b.x1),xr=xb+30,yb=Yf(b.y0),ya=Yf(b.y1);
    body+=`<path class="d" d="M${xa.toFixed(1)} ${yt.toFixed(1)}H${xb.toFixed(1)}M${xa.toFixed(1)} ${(yt-8).toFixed(1)}V${(ya-6).toFixed(1)}M${xb.toFixed(1)} ${(yt-8).toFixed(1)}V${(ya-6).toFixed(1)}M${xr.toFixed(1)} ${ya.toFixed(1)}V${yb.toFixed(1)}M${(xb+6).toFixed(1)} ${ya.toFixed(1)}H${(xr+8).toFixed(1)}M${(xb+6).toFixed(1)} ${yb.toFixed(1)}H${(xr+8).toFixed(1)}"/>${ah(xa,yt,0)}${ah(xb,yt,180)}${ah(xr,ya,90)}${ah(xr,yb,-90)}`;
    body+=`<text class="t g" x="${((xa+xb)/2).toFixed(1)}" y="${(yt+5).toFixed(1)}" text-anchor="middle">${du(o.w*um)}</text><text class="t" x="${xr+12}" y="${((ya+yb)/2-4).toFixed(1)}">${fin(o.h*um)}</text><text class="t" x="${xr+12}" y="${((ya+yb)/2+16).toFixed(1)}">${fcm(o.h*um)}</text>`}
   x+=o.w*k+gap*k+o.ex;
  }
  if(ri===0&&hu){const s=hu*k,cx=x+s*.16,pt=p=>`${(cx+p[0]*s).toFixed(1)} ${(gy-p[1]*s).toFixed(1)}`,pts=[...HUMAN.map(pt),...HUMAN.slice().reverse().map(p=>pt([-p[0],p[1]]))];
   body+=`<path class="p" d="M${pts.join('L')}Z"/><circle class="p" cx="${cx.toFixed(1)}" cy="${(gy-.935*s).toFixed(1)}" r="${(.065*s).toFixed(1)}"/><text class="n" x="${cx.toFixed(1)}" y="${(gy+(mono?60:48)).toFixed(1)}">Human 170 cm</text>`}
 });
 const H=Math.round(gy+110);
 const head=S.dTitle?`<text x="${mL}" y="80" font-weight="700" font-size="${mono?38:22}" fill="#27272a">${esc(M.pt||S.title)}</text>`:'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Inter,Arial,sans-serif"><style>.ml{fill:none;stroke:#2e2b28;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}.mf{fill:none;stroke:#2e2b28;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.md{fill:none;stroke:#6f6a63;stroke-width:2}.mt{fill:#2e2b28;font-size:38px;font-weight:700}.s0,.s1,.s2,.s3{fill-rule:evenodd;stroke-linejoin:round}.s0{fill:${shc}}.s1{fill:${tones[0]}}.s2{fill:${tones[1]};stroke:${tones[1]};stroke-width:.4}.s3{fill:${tones[2]};stroke:${tones[2]};stroke-width:.4}.al{fill:none;stroke:${lc};stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round}.af{fill:none;stroke:${lc};stroke-width:.7;stroke-opacity:.75;stroke-linecap:round;stroke-linejoin:round}.u{fill:none;stroke:${tint};stroke-width:6;stroke-linecap:round;stroke-linejoin:round}.l{fill:none;stroke:${col};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.lf{fill:none;stroke:${col};stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}.d{fill:none;stroke:${gr};stroke-width:1.4;stroke-linecap:round}.p{fill:none;stroke:${mono?'#8f8a82':'#a1a1aa'};stroke-width:${mono?3:2};stroke-dasharray:1 ${mono?7:5};stroke-linecap:round}.t{fill:${gr};font-size:22px;font-weight:700}.g{paint-order:stroke;stroke:#fff;stroke-width:14px}.n{fill:${mono?'#2e2b28':'#3f3f46'};font-size:${mono?38:22}px;font-weight:700;text-anchor:middle}.gl{stroke:#a1a1aa;stroke-width:2;stroke-dasharray:1 6;stroke-linecap:round}.sb{fill:none;stroke:#c9c9ce;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}.sh{fill:url(#hat);fill-rule:evenodd}.so{fill:none;stroke:${mono?'#2e2b28':lc};stroke-width:${mono?4:2.4};stroke-linecap:round;stroke-linejoin:round}.cl{fill:none;stroke:${mono?'#2e2b28':gr};stroke-width:1.6;stroke-dasharray:28 8 4 8}.ce{fill:none;stroke:${mono?'#2e2b28':gr};stroke-width:${mono?6:4}}</style><defs><pattern id="hat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12" stroke="${mono?'#6f6a63':'#8a8a93'}" stroke-width="1.6"/></pattern></defs>${mono?'':`<rect width="${W}" height="${H}" fill="#fff"/>`}${head}${body}</svg>`;
 OUT.draw={svg,w:W,h:H,px:[W*2,H*2],bare:mono,mmpx:um/k,cap:`<b>${mono?'Black line':arch?'Architectural':'Dimensions'} style</b> · ${all.length} view${all.length>1?'s':''} · ${M.ex?'exploded, no dimensions':'dimensions in '+(mono?'mm':'inch | cm')}`};
}

/* ---------- line art ---------- */
async function buildLine(){
 cam.updateMatrixWorld();
 const f=cam.position.clone().sub(ctl.target).normalize(),u=V3().setFromMatrixColumn(cam.matrixWorld,1),v=await computeView(f,u),b=v.rb;
 const w=b.x1-b.x0,h=b.y1-b.y0,k=1000/Math.max(w,h,1e-9),pad=40,W=Math.round(w*k+pad*2),H=Math.round(h*k+pad*2);
 const X=x=>pad+(x-b.x0)*k,Y=y=>pad+(b.y1-y)*k,c=pcol(),lw=S.laW;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${S.laBg==='white'?`<rect width="${W}" height="${H}" fill="#fff"/>`:''}<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">${S.laHidden?`<path d="${pth(v.hid,X,Y)}" stroke-width="${lw*.6}" stroke-dasharray="${lw*4} ${lw*3}" opacity=".45"/>`:''}<path d="${pth(v.visF,X,Y)}" stroke-width="${lw}"/><path d="${pth(v.visC,X,Y)}" stroke-width="${S.laContour?lw*2:lw}"/></g></svg>`;
 OUT.line={svg,w:W,h:H,px:[W*2,H*2],mmpx:(UNIT[S.unit]||1)/k,cap:`<b>Line art</b> · parallel projection from the camera angle · ${W} × ${H}`};
}

/* ---------- sprite sheet ---------- */
let RS=null,grad=null,animT=null;
const shade=(c,t)=>{const n=parseInt(c.slice(1),16);return'#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(v*(1-t)).toString(16).padStart(2,'0')).join('')};
const DIRN=['Front','Front right','Right','Back right','Back','Back left','Left','Front left'];
const STN={toon:'Toon',shade:'Shaded',line:'Line',sil:'Silhouette',pixel:'Pixel'};
function buildSprites(){
 if(!RS){RS=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});RS.outputEncoding=T.sRGBEncoding;RS.setPixelRatio(1)}
 if(!grad){grad=new T.DataTexture(new Uint8Array([120,190,255]),3,1,T.RedFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true}
 const N=S.spN,cell=S.spSize,el=Math.min(S.spEl,85)*Math.PI/180,st=S.spStyle,pix=st==='pixel';
 const ss=pix?1:Math.max(2,Math.min(4,Math.ceil(512/cell))),cols=N<=4?N:N<=16?4:8,rows=Math.ceil(N/cols);
 const sheet=document.createElement('canvas');sheet.width=cols*cell;sheet.height=rows*cell;const g=sheet.getContext('2d');
 const fc=document.createElement('canvas');fc.width=fc.height=cell*ss;const fg=fc.getContext('2d');
 RS.setSize(cell*ss,cell*ss,false);
 const lc=S.spAuto?shade(pcol(),.6):hex(S.spLine,'#27272a'),made=[];
 const mk=m=>{let n;const col=m&&m.color?m.color.clone():new T.Color(0xcccccc);
  if(st==='toon'||st==='pixel')n=new T.MeshToonMaterial({color:col,map:m&&m.map||null,gradientMap:grad});
  else if(st==='line')n=new T.MeshBasicMaterial({color:0xffffff});
  else if(st==='sil')n=new T.MeshBasicMaterial({color:new T.Color(lc).convertSRGBToLinear()});
  else return m;made.push(n);return n};
 root.traverse(o=>{if(o.isMesh&&!o.userData.ol){const m0=o.userData.m0;o.material=Array.isArray(m0)?m0.map(mk):mk(m0)}});const envS=envV();
 const R0=M.maxR*1.02,frames=[],gv=grid.visible,lines=(st==='toon'||st==='line'||st==='shade')&&S.spLw2>0;
 const lw=S.spLw2*ss*Math.sqrt(cell/128);
 for(let i=0;i<N;i++){
  const az=i*Math.PI*2/N,f=V3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)),B=basis(f,V3(0,1,0));
  const cx=M.center.dot(B.r),cy=M.center.dot(B.u),bb={x0:cx-R0,x1:cx+R0,y0:cy-R0,y1:cy+R0};
  const {oc,K}=orthoCam(B,bb);oc.near=K-M.maxO*1.3-1;oc.far=K+M.maxO*1.3+1;oc.updateProjectionMatrix();
  grid.visible=false;RS.setClearColor(0,0);RS.render(scene,oc);grid.visible=gv;
  fg.clearRect(0,0,fc.width,fc.height);fg.drawImage(RS.domElement,0,0);
  if(lines){
   const v=computeView(f,V3(0,1,0),{b:bb,res:Math.min(2048,cell*ss),sync:true}),kk=cell*ss/(2*R0),X=x=>(x-bb.x0)*kk,Y=y=>(bb.y1-y)*kk;
   fg.save();fg.strokeStyle=lc;fg.lineCap='round';fg.lineJoin='round';
   for(const [a,w,al] of [[v.visF,lw*.7,st==='line'?1:.45],[v.visC,lw,1]]){fg.globalAlpha=al;fg.lineWidth=w;fg.beginPath();for(const p of a){fg.moveTo(X(p[0]),Y(p[1]));for(let j=2;j<p.length;j+=2)fg.lineTo(X(p[j]),Y(p[j+1]))}fg.stroke()}
   fg.restore();
  }
  const X0=(i%cols)*cell,Y0=Math.floor(i/cols)*cell;g.imageSmoothingEnabled=!pix;g.imageSmoothingQuality='high';g.drawImage(fc,X0,Y0,cell,cell);
  const deg=Math.round(az*1800/Math.PI)/10;
  frames.push({index:i,x:X0,y:Y0,w:cell,h:cell,azimuthDeg:deg,elevationDeg:S.spEl,name:deg%45===0?DIRN[deg/45]:''});
 }
 envS();applyMat();made.forEach(m=>m.dispose());
 if(pix){const id=g.getImageData(0,0,sheet.width,sheet.height),d=id.data,W=sheet.width,H=sheet.height,lv=16,o=[parseInt(lc.slice(1,3),16),parseInt(lc.slice(3,5),16),parseInt(lc.slice(5,7),16)];
  for(let p=0;p<d.length;p+=4){if(d[p+3]<128){d[p+3]=0;continue}const a=255/d[p+3];d[p+3]=255;for(let c=0;c<3;c++)d[p+c]=Math.min(255,Math.round(d[p+c]*a/255*lv)/lv*255)}
  if(S.spLw2>0){const a=new Uint8Array(W*H);for(let p=0;p<W*H;p++)a[p]=d[p*4+3]?1:0;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;if(a[p])continue;if((x>0&&a[p-1])||(x<W-1&&a[p+1])||(y>0&&a[p-W])||(y<H-1&&a[p+W])){d[p*4]=o[0];d[p*4+1]=o[1];d[p*4+2]=o[2];d[p*4+3]=255}}}
  g.putImageData(id,0,0)}
 const meta={image:'sprites.png',cell,directions:N,columns:cols,rows,style:st,frames};
 const dc=Math.max(104,Math.min(168,cell)),pv=Math.max(240,Math.min(360,dc*2+12)),gap=12;
 const gw=cols*dc+(cols-1)*gap,gh=rows*(dc+28)+(rows-1)*gap,W=24+pv+32+gw+24,H=24+Math.max(pv+34,gh)+24;
 const view=document.createElement('div');view.className='spv'+(pix?' px':'');view.style.width=W+'px';view.style.height=H+'px';
 view.innerHTML=`<div class="spa"><canvas width="${pv*2}" height="${pv*2}" style="width:${pv}px;height:${pv}px"></canvas><div class="spm"><b>Preview</b><span>${N} directions · ${STN[st]||''}</span></div></div><div class="spg" style="grid-template-columns:repeat(${cols},${dc}px)">${frames.map(f=>`<figure><canvas width="${cell}" height="${cell}"></canvas><figcaption>${f.index} · ${f.name||f.azimuthDeg+'°'}</figcaption></figure>`).join('')}</div>`;
 view.querySelectorAll('.spg canvas').forEach((c,i)=>{const f=frames[i];c.getContext('2d').drawImage(sheet,f.x,f.y,f.w,f.h,0,0,cell,cell)});
 OUT.sprite={canvas:sheet,view,meta,w:W,h:H,pix,cap:`<b>Sprite sheet</b> · ${N} directions · cell ${cell} px · sheet ${sheet.width} × ${sheet.height}`};
}
function playAnim(){
 clearInterval(animT);const o=OUT.sprite;
 if(!o||S.tab!=='sprite')return;
 const c=o.view.querySelector('.spa canvas'),g=c.getContext('2d'),s=c.width,fr=o.meta.frames;g.imageSmoothingEnabled=!o.pix;g.imageSmoothingQuality='high';let i=0;
 const draw=()=>{const f=fr[i%fr.length];g.clearRect(0,0,s,s);g.drawImage(o.canvas,f.x,f.y,f.w,f.h,0,0,s,s);i++};
 draw();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animT=setInterval(draw,Math.max(60,Math.min(250,2400/fr.length)));
}

/* ---------- 2D view: pan & zoom ---------- */
const out=$('#out'),stage=$('#stage'),Z={s:1,x:0,y:0,key:''};
const apply=()=>{stage.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`};
function fit(){const o=OUT[S.tab];if(!o)return;const W=out.clientWidth,H=out.clientHeight;if(!W||!H)return;Z.s=Math.min((W-40)/o.w,(H-200)/o.h);Z.x=(W-o.w*Z.s)/2;Z.y=70+(H-200-o.h*Z.s)/2;apply()}
function zoomAt(f,mx,my){const ns=Math.min(40,Math.max(.03,Z.s*f));Z.x=mx-(mx-Z.x)*ns/Z.s;Z.y=my-(my-Z.y)*ns/Z.s;Z.s=ns;apply()}
out.addEventListener('wheel',e=>{e.preventDefault();const r=out.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
const pts=new Map();let pinch=0;
out.addEventListener('pointerdown',e=>{out.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);out.classList.add('drag');if(pts.size===2){const [a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
out.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;
 if(pts.size===2){pts.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=out.getBoundingClientRect();if(pinch)zoomAt(d/pinch,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pinch=d;return}
 Z.x+=e.clientX-p[0];Z.y+=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);apply()});
const up=e=>{pts.delete(e.pointerId);pinch=0;if(!pts.size)out.classList.remove('drag')};
out.addEventListener('pointerup',up);out.addEventListener('pointercancel',up);
$('#zFit').onclick=fit;
function toggleMax(el){const on=!el.classList.contains('max');document.querySelectorAll('.max').forEach(e=>e.classList.remove('max'));if(on)el.classList.add('max');const mn=document.querySelector('main');mn.classList.remove('mx2','mx3');if(on)mn.classList.add(el.id==='v3'?'mx3':'mx2');document.querySelectorAll('.chip.mx').forEach(b=>{const m=b.closest('.max');b.setAttribute('aria-label',m?'Restore':'Expand');b.title=m?'Restore (Esc)':'Expand (Esc to restore)'})}
$('#mx3').onclick=()=>toggleMax($('#v3'));$('#mx2').onclick=()=>toggleMax($('#v2'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.max'))toggleMax(document.querySelector('.max'))});$('#zIn').onclick=()=>zoomAt(1.25,out.clientWidth/2,out.clientHeight/2);$('#zOut').onclick=()=>zoomAt(.8,out.clientWidth/2,out.clientHeight/2);
const roO=new ResizeObserver(()=>fit());roO.observe(out);

function show(){
 const o=OUT[S.tab];stage.textContent='';
 if(!o){$('#cap').textContent='2D result';clearInterval(animT);return}
 if(o.svg){const tpl=document.createElement('template');tpl.innerHTML=o.svg;const el=tpl.content.firstElementChild;el.style.width=o.w+'px';el.style.height=o.h+'px';stage.appendChild(el)}
 else stage.appendChild(o.view);
 $('#cap').innerHTML=o.cap;{const d=S.tab==='draw';$('#vq').hidden=S.tab==='sprite';$('[data-q=all]').hidden=!d;$('[data-q=sec]').hidden=!d;vSync();$('#bHum').hidden=!d||S.dStyle==='tech';const sv=stage.querySelector('svg');if(sv&&o.bare)sv.classList.add('bare')}
 const key=S.tab+o.w+'x'+o.h;if(key!==Z.key){Z.key=key;fit()}
 playAnim();
}

/* ---------- scheduling ---------- */
let dirty={draw:true,line:true,sprite:true},tm=null;
const busyEl=$('#busy');
const busy=t=>{busyEl.hidden=!t;if(t)$('#busyT').textContent=t};
let BV=0,building=false;
function schedule(all=true){BV++;if(all)dirty={draw:true,line:true,sprite:true};clearTimeout(tm);tm=setTimeout(run,160)}
function run(){
 const t=S.tab;if(!M||!M.EA)return;if(!dirty[t])return show();
 busy(t==='sprite'?'Rendering sprites…':'Building views and computing hidden lines…');
 if(building)return;building=true;const v0=BV;
 setTimeout(async()=>{try{if(t==='draw')await buildDrawing();else if(t==='line')await buildLine();else buildSprites();if(BV===v0&&S.tab===t){dirty[t]=false;show()}}catch(e){console.error(e);toast('Build error: '+(e.message||e))}building=false;busy(false);if(BV!==v0||S.tab!==t)run()},40);
}
ctl.addEventListener('start',()=>{if(S.tab==='line'&&S.laQ){S.laQ='';vSync()}});
ctl.addEventListener('end',()=>{if(S.tab==='line'&&S.laAuto){dirty.line=true;schedule(false)}});

/* ---------- collapsible sidebar ---------- */
function sideSync(){const c=!!S.sideC;document.querySelector('main').classList.toggle('sc',c);$('#bSide').setAttribute('aria-pressed',String(!c));$('#bSide').setAttribute('aria-label',c?'Expand settings':'Collapse settings')}
$('#bSide').onclick=()=>{S.sideC=!S.sideC;store();sideSync();setTimeout(fit,60)};sideSync();

/* ---------- view selection ---------- */
const VALL=['front','right','back','left','top','bottom','iso','sec'];
const vsel=()=>{const v=Array.isArray(S.vw)?S.vw.filter(k=>VALL.includes(k)):VALL;return v.length?v:['front']};
function vSync(){const v=vsel();document.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',String(S.tab==='line'?b.dataset.q===S.laQ:b.dataset.q==='all'?v.length===VALL.length:v.length===1&&v[0]===b.dataset.q)));const hb=$('#bHum');if(hb)hb.setAttribute('aria-pressed',String(!!S.dHuman));document.querySelectorAll('[data-vw]').forEach(b=>b.setAttribute('aria-pressed',String(v.includes(b.dataset.vw))))}
document.querySelectorAll('[data-vw]').forEach(b=>b.onclick=()=>{let v=vsel().slice();const k=b.dataset.vw;if(v.includes(k)){if(v.length===1){toast('Keep at least one view');return}v=v.filter(x=>x!==k)}else v.push(k);S.vw=VALL.filter(x=>v.includes(x));vSync();changed('vw')});
const QD={front:V3(0,0,1),right:V3(1,0,0),top:V3(0,1,1e-3),iso:V3(1,1,1)};
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(S.tab==='line'){const q=b.dataset.q;if(!QD[q])return;S.laQ=q;vSync();goDir(QD[q]);setTimeout(()=>{dirty.line=true;schedule(false)},520);return}S.vw=b.dataset.q==='all'?VALL.slice():[b.dataset.q];vSync();changed('vw')});
$('#bHum').onclick=()=>{S.dHuman=!S.dHuman;syncAll();changed('dHuman')};
document.querySelectorAll('[data-vp]').forEach(b=>b.onclick=()=>{S.vw=b.dataset.vp==='all'?VALL.slice():['front','right','top'];vSync();changed('vw')});

/* ---------- form ---------- */
const syncers=[];
function syncAll(){syncers.forEach(f=>f());vSync()}
function changed(k){
 store();const o=document.querySelector(`[data-o="${k}"]`);if(o)o.textContent=S[k]+(k==='crease'||k==='spEl'?'°':'');
 if(k==='dStyle'||k==='spAuto')dsVis();
 if(k==='pColor')syncAll();
 if(k==='keepMat')applyMat();
 if(k==='up')return applyUp();
 if(k==='crease'){if(M&&M.EA){classify();info()}}
 if(k==='unit'&&M&&M.EA)info();
 schedule();
}
for(const el of document.querySelectorAll('[data-k]')){
 const k=el.dataset.k;
 if(el.classList.contains('seg')){
  const sync=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(String(S[k])===b.dataset.v)));
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S[k]=b.dataset.v;sync();changed(k)});
  syncers.push(sync);continue}
 const sync=()=>{if(el.type==='checkbox')el.checked=!!S[k];else el.value=S[k];const o=document.querySelector(`[data-o="${k}"]`);if(o)o.textContent=S[k]+(k==='crease'||k==='spEl'?'°':'')};
 el.addEventListener('input',()=>{S[k]=el.type==='checkbox'?el.checked:(el.type==='range'||el.dataset.num)?+el.value:el.value;changed(k)});
 syncers.push(sync);
}
const SW=['#1f74e6','#e5484d','#f97316','#eab308','#16a34a','#0ea5a4','#7c3aed','#18181b'],pcs=$('#pcs');
pcs.innerHTML=SW.map(c=>`<button type="button" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')+'<input type="color" id="k-pColor" aria-label="Custom color">';
const pcInp=$('#k-pColor');
const setPC=c=>{S.pColor=c;if(S.keepMat){S.keepMat=false;applyMat()}DM.color.set(c).convertSRGBToLinear();changed('pColor')};
pcs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setPC(b.dataset.c)});
pcInp.addEventListener('input',()=>setPC(pcInp.value));
syncers.push(()=>{const c=pcol();pcInp.value=c;pcs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===c)))});
syncAll();
function dsVis(){$('#archRow').hidden=S.dStyle!=='arch';$('#spLineRow').hidden=!!S.spAuto;document.querySelectorAll('[data-ds]').forEach(d=>d.hidden=d.dataset.ds!==(S.dStyle==='tech'?'tech':'dim'))}
dsVis();
function setTab(t){S.tab=t;store();document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===t)));document.querySelectorAll('[data-p]').forEach(p=>p.hidden=p.dataset.p!==t);Z.key='';show();run()}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));

/* ---------- export ---------- */
let DL=null;try{const p=window.claude&&window.claude.use&&window.claude.use('downloads');if(p&&p.then)p.then(d=>{DL=d},()=>{})}catch(e){}
const base=()=>(M&&M.name?M.name.replace(/\.[^.]+$/,'')+(M.pt?'-'+M.pt:''):'mo-hinh').replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,60)||'mo-hinh';
async function saveFile(name,data){
 if(DL){try{await DL.save({filename:name,data});toast('Saved '+name)}catch(e){if(e&&e.code==='declined')return;toast('Could not save: '+(e&&e.message||e))}return}
 try{const blob=data instanceof Blob?data:new Blob([data]),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Downloading '+name)}
 catch(e){toast('The browser blocks downloads here; use Copy SVG instead')}
}
const svgPng=(svg,w,h)=>new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);URL.revokeObjectURL(url);c.toBlob(b=>b?res(b):rej(new Error('PNG')),'image/png')};img.onerror=()=>rej(new Error('Could not convert the SVG'));img.src=url});
const need=t=>{if(!OUT[t]||dirty[t]){toast('Rebuilding, try again in a moment');run();return null}return OUT[t]};
const copy=async t=>{const o=need(t);if(!o)return;try{await navigator.clipboard.writeText(o.svg);toast('SVG copied to the clipboard')}catch(e){toast('The browser blocked copying')}};
$('#eDrawSvg').onclick=()=>{const o=need('draw');if(o)saveFile(base()+'-ban-ve.svg',o.svg)};
$('#eDrawPng').onclick=async()=>{const o=need('draw');if(!o)return;try{saveFile(base()+'-ban-ve.png',await svgPng(o.svg,o.px[0],o.px[1]))}catch(e){toast(e.message)}};
$('#eDrawCopy').onclick=()=>copy('draw');
$('#eLineSvg').onclick=()=>{const o=need('line');if(o)saveFile(base()+'-line-art.svg',o.svg)};
$('#eLinePng').onclick=async()=>{const o=need('line');if(!o)return;try{saveFile(base()+'-line-art.png',await svgPng(o.svg,o.px[0],o.px[1]))}catch(e){toast(e.message)}};
$('#eLineCopy').onclick=()=>copy('line');
$('#eLineNow').onclick=()=>{dirty.line=true;run()};

/* ---------- CAD (DXF) and PDF export ---------- */
function svgHost(svg){const host=document.createElement('div');host.style.cssText='position:fixed;left:-20000px;top:0;visibility:hidden;pointer-events:none';host.innerHTML=svg;document.body.appendChild(host);return host}
function elMatrix(el,root){let m=new DOMMatrix();for(let e=el;e&&e!==root;e=e.parentNode){const tl=e.transform&&e.transform.baseVal;if(tl&&tl.numberOfItems){const c=tl.consolidate().matrix;m=new DOMMatrix([c.a,c.b,c.c,c.d,c.e,c.f]).multiply(m)}}return m}
function pathPolys(d){const t=d.match(/[MLHVZmlhvz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g)||[],out=[];let cur=null,x=0,y=0,sx=0,sy=0,cmd='',i=0;const num=()=>parseFloat(t[i++]);
 const pt=()=>{if(!cur){cur={p:[x,y],closed:false};out.push(cur)}else cur.p.push(x,y)};
 while(i<t.length){const k=t[i];if(/^[a-z]$/i.test(k)){cmd=k;i++;if(cmd==='Z'||cmd==='z'){if(cur){cur.closed=true;x=sx;y=sy}cur=null}continue}
  if(cmd==='M'||cmd==='m'){const a=num(),b=num();x=cmd==='m'?x+a:a;y=cmd==='m'?y+b:b;cur={p:[x,y],closed:false};out.push(cur);sx=x;sy=y;cmd=cmd==='m'?'l':'L';continue}
  if(cmd==='L'){x=num();y=num()}else if(cmd==='l'){x+=num();y+=num()}else if(cmd==='H')x=num();else if(cmd==='h')x+=num();else if(cmd==='V')y=num();else if(cmd==='v')y+=num();else{i++;continue}
  pt()}
 return out}
const LAYN={ml:'OUTLINE',al:'OUTLINE',l:'OUTLINE',v:'OUTLINE',mf:'DETAIL',af:'DETAIL',lf:'DETAIL',u:'DETAIL',md:'DIMENSION',d:'DIMENSION',t:'TEXT',mt:'TEXT',n:'TEXT',p:'HUMAN',s0:'SHADOW',s1:'TONE-1',s2:'TONE-2',s3:'TONE-3',sb:'SECTION-BG',so:'SECTION',sh:'SECTION-HATCH',cl:'CUT-LINE',gl:'GROUND',h:'HIDDEN',k:'FRAME',a:'DIMENSION'};
const LAYC={OUTLINE:7,DETAIL:8,DIMENSION:3,TEXT:7,HUMAN:9,SHADOW:254,'TONE-1':254,'TONE-2':253,'TONE-3':252,'SECTION-BG':9,SECTION:1,'SECTION-HATCH':1,'CUT-LINE':1,GROUND:9,HIDDEN:8,FRAME:7};
function toDXF(svg,mmpx){
 const host=svgHost(svg),root=host.querySelector('svg'),E=[],lay=new Set(['0']),n=v=>(Math.round(v*1e4)/1e4).toString();
 const tx=s=>s.replace(/[^\x20-\x7e]/g,c=>'\\U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'));
 try{for(const el of root.querySelectorAll('path,circle,text,rect,line')){
  if(el.closest('defs,pattern,style'))continue;const cs=getComputedStyle(el);if(cs.display==='none')continue;
  const cls=(el.getAttribute('class')||'').split(/\s+/)[0],L=LAYN[cls]||(el.tagName==='text'?'TEXT':'OUTLINE'),m=elMatrix(el,root),sc=Math.hypot(m.a,m.b)*mmpx;
  const P=(x,y)=>[(m.a*x+m.c*y+m.e)*mmpx,-(m.b*x+m.d*y+m.f)*mmpx];const tag=el.tagName.toLowerCase();
  const poly=(p,closed)=>{if(p.length<4)return;lay.add(L);E.push('0\nPOLYLINE\n8\n'+L+'\n66\n1\n70\n'+(closed?1:0)+'\n10\n0\n20\n0\n30\n0');for(let i=0;i<p.length;i+=2){const [X,Y]=P(p[i],p[i+1]);E.push('0\nVERTEX\n8\n'+L+'\n10\n'+n(X)+'\n20\n'+n(Y)+'\n30\n0')}E.push('0\nSEQEND\n8\n'+L)};
  if(tag==='path'){if(cls==='sh')continue;for(const q of pathPolys(el.getAttribute('d')||''))poly(q.p,q.closed)}
  else if(tag==='line')poly([+el.getAttribute('x1')||0,+el.getAttribute('y1')||0,+el.getAttribute('x2')||0,+el.getAttribute('y2')||0],false);
  else if(tag==='rect'){if(cs.stroke==='none'||!cls)continue;const x=+el.getAttribute('x')||0,y=+el.getAttribute('y')||0,w=+el.getAttribute('width')||0,hh=+el.getAttribute('height')||0;poly([x,y,x+w,y,x+w,y+hh,x,y+hh],true)}
  else if(tag==='circle'){const [X,Y]=P(+el.getAttribute('cx')||0,+el.getAttribute('cy')||0);lay.add(L);E.push('0\nCIRCLE\n8\n'+L+'\n10\n'+n(X)+'\n20\n'+n(Y)+'\n30\n0\n40\n'+n((+el.getAttribute('r')||0)*sc))}
  else if(tag==='text'){const s=el.textContent.trim();if(!s)continue;const fs=parseFloat(cs.fontSize)||12,[X,Y]=P(+el.getAttribute('x')||0,+el.getAttribute('y')||0),ang=-Math.atan2(m.b,m.a)*180/Math.PI,an=cs.textAnchor==='middle'?1:cs.textAnchor==='end'?2:0;
   lay.add('TEXT');E.push('0\nTEXT\n8\nTEXT\n10\n'+n(X)+'\n20\n'+n(Y)+'\n30\n0\n40\n'+n(fs*.72*sc)+'\n1\n'+tx(s)+'\n50\n'+n(ang)+(an?'\n72\n'+an+'\n11\n'+n(X)+'\n21\n'+n(Y)+'\n31\n0':''))}
 }}finally{host.remove()}
 const lt=[...lay].map(l=>'0\nLAYER\n2\n'+l+'\n70\n0\n62\n'+(LAYC[l]||7)+'\n6\nCONTINUOUS').join('\n');
 return ['0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n9\n$MEASUREMENT\n70\n1\n0\nENDSEC',
  '0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLTYPE\n70\n1\n0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0\n0\nENDTAB\n0\nTABLE\n2\nLAYER\n70\n'+lay.size+'\n'+lt+'\n0\nENDTAB\n0\nENDSEC',
  '0\nSECTION\n2\nENTITIES'+(E.length?'\n'+E.join('\n'):'')+'\n0\nENDSEC\n0\nEOF\n'].join('\n').replace(/\n/g,'\r\n')}
const libJs=(src,g)=>window[g]?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load a library; check the connection'));document.head.appendChild(s)});
let pdfFont=null;
async function pdfFonts(doc){
 if(!pdfFont){const ld=u=>fetch(u).then(r=>{if(!r.ok)throw new Error('font');return r.arrayBuffer()}).then(b=>{let s='';const a=new Uint8Array(b);for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)});
  const F='vendor/fonts/';pdfFont=Promise.all([ld(F+'NotoSans-Regular.ttf'),ld(F+'NotoSans-Bold.ttf')])}
 const [r,b]=await pdfFont;doc.addFileToVFS('NotoSans-R.ttf',r);doc.addFileToVFS('NotoSans-B.ttf',b);
 for(const nm of ['Inter','Arial','sans-serif']){doc.addFont('NotoSans-R.ttf',nm,'normal');doc.addFont('NotoSans-B.ttf',nm,'bold')}}
async function toPDF(o,kind,list){
 busy('Making the PDF…');
 try{await libJs('vendor/jspdf.umd.min.js','jspdf');await libJs('vendor/svg2pdf.umd.min.js','svg2pdf');
  const pages=list||[{o,t:M.pt||S.title||base()}];let doc=null;for(const pg of pages){o=pg.o;
  const [PW,PH]=PAPER[S.pPaper]||PAPER.A3,x0=10,y0=10,x1=PW-10,y1=PH-10,TB=24,ax0=x0+6,ay0=y0+6,ax1=x1-6,ay1=y1-TB-6,aw=ax1-ax0,ah=ay1-ay0;
  const dw=o.w*o.mmpx,dh=o.h*o.mmpx,STD=[1,2,5,10,20,25,50,100,200,500,1000];let d=S.pScale==='auto'?null:+S.pScale;
  if(!d)d=STD.find(v=>dw/v<=aw&&dh/v<=ah)||1000;else if(dw/d>aw||dh/d>ah)toast('At 1:'+d+' the drawing is larger than '+S.pPaper+'; it will be cut off. Pick a smaller scale or bigger paper.');
  const f=o.mmpx/d,gw=o.w*f,gh=o.h*f,ox=ax0+(aw-gw)/2,oy=ay0+(ah-gh)/2;
  const inner=o.svg.replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/,`<svg$1 x="${ox.toFixed(2)}" y="${oy.toFixed(2)}" width="${gw.toFixed(2)}" height="${gh.toFixed(2)}"`);
  const dt=new Date(),date=`${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}/${dt.getFullYear()}`,TW=Math.min(190,x1-x0),tx=x1-TW,ty=y1-TB;
  const cols=[['Scale','1:'+d],['Units','mm'],['Paper',S.pPaper],['Date',date],['Drawn by',S.author||'—'],['Drawing no.',S.num||'—']],cw=TW/cols.length;
  let tb=`<rect x="${tx}" y="${ty}" width="${TW}" height="${TB}" fill="#fff" stroke="#000" stroke-width=".5"/><path d="M${tx} ${ty+12}H${x1}${cols.slice(1).map((c,i)=>`M${(tx+cw*(i+1)).toFixed(2)} ${ty+12}V${y1}`).join('')}" stroke="#000" stroke-width=".25" fill="none"/>`;
  tb+=`<text x="${tx+2}" y="${ty+3.6}" font-size="2.3" fill="#666">${kind==='line'?'Line art':'Drawing'}</text><text x="${tx+2}" y="${ty+9.6}" font-size="5.2" font-weight="bold">${esc(pg.t)}</text>`;
  cols.forEach((c,i)=>{const cx=tx+cw*i+1.6;tb+=`<text x="${cx.toFixed(2)}" y="${ty+15.4}" font-size="2.2" fill="#666">${c[0]}</text><text x="${cx.toFixed(2)}" y="${ty+21}" font-size="3.4" font-weight="${i===0?'bold':'normal'}">${esc(c[1])}</text>`});
  const page=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}" font-family="Inter,Arial,sans-serif"><rect width="${PW}" height="${PH}" fill="#fff"/><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#000" stroke-width=".7"/>${inner}${tb}</svg>`;
  if(doc)doc.addPage([PW,PH],PW>PH?'landscape':'portrait');else{doc=new jspdf.jsPDF({orientation:PW>PH?'landscape':'portrait',unit:'mm',format:[PW,PH],compress:true});
  try{await pdfFonts(doc)}catch(e){}}
  const host=svgHost(page);try{await svg2pdf.svg2pdf(host.querySelector('svg'),doc,{x:0,y:0,width:PW,height:PH})}finally{host.remove()}}
  doc.setProperties({title:S.title||base(),creator:'3D to 2D Converter'});
  await saveFile(base()+(list?'-parts':kind==='line'?'-line-art':'-ban-ve')+'.pdf',doc.output('blob'))}
 catch(e){console.error(e);toast('Could not make the PDF: '+(e&&e.message||e))}
 busy(false)}
const dxfOut=(t,sfx)=>{const o=need(t);if(!o)return;try{saveFile(base()+sfx+'.dxf',new Blob([toDXF(o.svg,o.mmpx||1)],{type:'application/dxf'}))}catch(e){console.error(e);toast('Could not make the DXF: '+(e&&e.message||e))}};
$('#eDrawDxf').onclick=()=>dxfOut('draw','-ban-ve');
$('#eLineDxf').onclick=()=>dxfOut('line','-line-art');
$('#eDrawPdf').onclick=()=>{const o=need('draw');if(o)toPDF(o,'draw')};
$('#eLinePdf').onclick=()=>{const o=need('line');if(o)toPDF(o,'line')};
$('#eSpPng').onclick=()=>{const o=need('sprite');if(o)o.canvas.toBlob(b=>saveFile(base()+'-sprites.png',b),'image/png')};
$('#eSpJson').onclick=()=>{const o=need('sprite');if(o)saveFile(base()+'-sprites.json',JSON.stringify({...o.meta,image:base()+'-sprites.png'},null,2))};

/* ---------- model library ---------- */
let PEND=null;
function LIB(){
 const CATS=['Chairs','Tables','Sofas','Beds','Storage','Lighting','Decor','Outdoor','Mechanical','Other'];
 const dlg=$('#lib'),G=$('#libG'),C=$('#libC'),E=$('#libE'),F=$('#libF'),Nt=$('#libNote'),St=$('#libS');
 let items=[],cat='',q='',st=null,ready=false;
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 /* local store (IndexedDB) when no shared store */
 const local=()=>new Promise((res,rej)=>{const r=indexedDB.open('m3d2d-lib',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const tx=(d,m,f)=>new Promise((res,rej)=>{const t=d.transaction('m',m),o=f(t.objectStore('m'));t.oncomplete=()=>res(o&&o.result);t.onerror=()=>rej(t.error)});
 const urls=new Map(),ou=b=>{if(!b)return null;if(!urls.has(b))urls.set(b,URL.createObjectURL(b));return urls.get(b)};
 async function mkLocal(){const d=await local();let cb=null;const pull=async()=>{const all=await tx(d,'readonly',s=>s.getAll());cb&&cb(all.map(r=>({...r,thumbUrl:ou(r.thumbB)})))};
  return{kind:'local',canEdit:true,sub(f){cb=f;pull()},
   async add(meta,file,thumb){await tx(d,'readwrite',s=>s.put({...meta,id:'m'+Date.now().toString(36),fileB:file,thumbB:thumb}));pull()},
   async remove(it){await tx(d,'readwrite',s=>s.delete(it.id));pull()},
   async update(it,p,th){const r=await tx(d,'readonly',s=>s.get(it.id));if(!r)throw new Error('Not found');await tx(d,'readwrite',s=>s.put({...r,...p,...(th?{thumbB:th}:{})}));pull()},
   async blob(it){return it.fileB}}}
 const toB64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(f)});
 const fromB64=s=>{const b=atob(s.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Blob([u])};
 function mkCloud(db,as){const col=db.collection('lib');
  return{kind:'cloud',canEdit:!!as,
   sub(f,err){col.onSnapshot(s=>{f(s.docs.map(x=>{const v=x.data()||{};return{...v,id:x.id,thumbUrl:v.thumb?'/_blob/'+v.thumb:null}}),s.metadata)},err)},
   async add(meta,file,thumb){const a=await as.upload(new Blob([await toB64(file)],{type:'text/plain'}),{type:'text/plain'});meta={...meta,enc:'b64'};let t=null;if(thumb)try{t=(await as.upload(thumb,{type:'image/png'})).id}catch(e){}
    await col.doc().set({...meta,file:a.id,thumb:t})},
   async remove(it){await col.doc(it.id).delete();for(const k of [it.file,it.thumb])if(k)try{await as.delete(k)}catch(e){}},
   async update(it,p,th){const {id,thumbUrl,...cur}=it;let t=cur.thumb;if(th){t=(await as.upload(th,{type:'image/png'})).id}await col.doc(id).set({...cur,...p,thumb:t||null});if(th&&cur.thumb&&cur.thumb!==t)try{await as.delete(cur.thumb)}catch(e){}},
   async blob(it){const r=await fetch('/_blob/'+it.file);if(!r.ok)throw new Error('Could not load the file ('+r.status+')');return it.enc==='b64'?fromB64(await r.text()):r.blob()}}}
 /* shared server store (Vercel Blob + /api) */
 try{localStorage.removeItem('m3d2d-admin')}catch(e){} /* older versions kept the password here */
 async function mkServer(){
  const call=async(m,url,body)=>{const r=await fetch(url,{method:m,...(body?{headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{})});
   const ct=r.headers.get('content-type')||'',d=ct.includes('json')?await r.json().catch(()=>null):null;
   if(r.status===429)throw new Error(d&&typeof d.error==='string'?d.error:'Too many requests. Wait a few seconds and try again.');
   if(r.status===401&&url!=='/api/session'&&o.canEdit){o.canEdit=false;admUI();render();throw new Error('Your 48-hour session has ended. Sign in again.')}
   if(!r.ok||!d)throw new Error(d&&typeof d.error==='string'?d.error:'HTTP '+r.status);return d};
  const get=async()=>{const me=await call('GET','/api/session').catch(()=>({admin:false}));return{admin:!!me.admin,items:(await call('GET','/api/lib'+(me.admin?'?t='+Date.now():''))).items||[]}};
  const fix=a=>a.map(it=>({...it,thumbUrl:it.thumb||null}));let cb=null;
  const send=async(id,nm,b,ct)=>{if(!(await call('GET','/api/session')).admin){o.canEdit=false;admUI();render();throw new Error('Your 48-hour session has ended. Sign in again.')}
   const {upload}=await import('./vendor/blob-client.js');return(await upload('lib/files/'+id+'/'+nm,b,{access:'public',handleUploadUrl:'/api/upload',contentType:ct,multipart:b.size>8e6})).url};
  const o={kind:'server',canEdit:false,sub(f){cb=f;f(fix(first.items))},
   async pull(){const d=await get();o.canEdit=d.admin;cb&&cb(fix(d.items))},
   async signIn(p){await call('POST','/api/session',{password:p});await o.pull()},
   async signOut(){await call('DELETE','/api/session');o.canEdit=false;await o.pull()},
   async add(meta,file,thumb){const id='m'+Date.now().toString(36)+[...crypto.getRandomValues(new Uint8Array(6))].map(v=>(v%36).toString(36)).join('');
    const f=await send(id,'model.'+(meta.ext||'glb').replace(/[^a-z0-9]/gi,'').toLowerCase(),file,'application/octet-stream');
    let t=null;if(thumb)try{t=await send(id,'thumb.png',thumb,'image/png')}catch(e){}
    await call('POST','/api/lib',{id,meta,file:f,thumb:t});await o.pull()},
   async update(it,p,th){const t=th?await send(it.id,'thumb.png',th,'image/png'):null;await call('PATCH','/api/lib',{id:it.id,...p,...(t?{thumb:t}:{})});await o.pull()},
   async remove(it){await call('DELETE','/api/lib?id='+encodeURIComponent(it.id));await o.pull()},
   async restore(it){await call('PATCH','/api/lib',{id:it.id,restore:true});await o.pull()},
   trash(){return call('GET','/api/lib?trash=1')},log(){return call('GET','/api/log')},
   async blob(it){const r=await fetch(it.file);if(!r.ok)throw new Error('Could not load the file ('+r.status+')');return r.blob()}};
  const first=await get();o.canEdit=first.admin;return o}
 const Adm=$('#libAdm'),Tr=$('#libTr');
 function admUI(){const sv=!!st&&st.kind==='server';Adm.hidden=!sv;Tr.hidden=!sv||!st.canEdit;if(!sv)return;Adm.textContent=st.canEdit?'Sign out':'Admin sign in';
  St.textContent=st.canEdit?'Shared online · you can add and delete models':'Shared online · view only'}
 const AD=$('#adm');
 function admIn(){return new Promise(res=>{const P=$('#admP'),Er=$('#admE'),ok=$('#admOk');P.value='';Er.hidden=true;let done=false;const fin=v=>{if(done)return;done=true;P.value='';if(AD.open)AD.close();res(v)};
  $('#admC').onclick=()=>fin(false);AD.oncancel=()=>fin(false);
  $('#admF').onsubmit=async e=>{e.preventDefault();const p=P.value.trim();if(!p)return;ok.disabled=true;ok.textContent='Checking…';let er='';
   try{await st.signIn(p)}catch(x){er=x.message}ok.disabled=false;ok.textContent='Sign in';
   if(!st.canEdit){Er.hidden=false;Er.textContent=er||'Could not sign in. Try again.';P.select();return}
   admUI();render();toast('Signed in for 48 hours');fin(true)};
  AD.showModal();P.focus()})}
 Adm.onclick=async()=>{if(st.canEdit){try{await st.signOut()}catch(e){toast('Could not sign out: '+e.message)}admUI();render()}else await admIn()};
 const ACT={'sign-in':'Signed in',add:'Added',edit:'Edited',delete:'Deleted',restore:'Restored'},TD=$('#trd');
 async function trashUI(){const L=$('#trL'),A=$('#trA');L.textContent=A.textContent='Loading…';
  try{const d=await st.trash();L.textContent=d.items.length?'':'The trash is empty.';
   for(const it of d.items){const r=el('div','trr'),left=Math.max(1,Math.ceil((it.del+d.days*864e5-Date.now())/864e5)),b=el('button','btn','Restore');b.setAttribute('aria-label','Restore '+it.name);
    b.onclick=async()=>{b.disabled=true;try{await st.restore(it);toast('Restored '+it.name);trashUI()}catch(e){toast('Could not restore: '+e.message);b.disabled=false}};
    r.append(el('b',null,it.name),el('span',null,left+' day'+(left>1?'s':'')+' left'),b);L.append(r)}}catch(e){L.textContent=e.message}
  try{const d=await st.log();A.textContent=d.log.length?'':'Nothing yet.';
   for(const g of d.log){const r=el('div','trr');r.append(el('b',null,(ACT[g.act]||g.act)+(g.name?' '+g.name:'')),el('span',null,new Date(g.at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})+' · '+g.ip+(g.country?' ('+g.country+')':'')));A.append(r)}}catch(e){A.textContent=e.message}}
 Tr.onclick=()=>{TD.showModal();trashUI()};$('#trX').onclick=()=>TD.close();
 /* connect */
 (async()=>{let db=null,as=null;try{if(window.claude&&claude.use){[db,as]=await Promise.all([claude.use('db'),claude.use('assets')])}}catch(e){}
  try{st=db?mkCloud(db,as):await mkServer().catch(()=>mkLocal())}catch(e){st=null}
  if(!st){St.textContent='Not available in this view';E.hidden=false;E.textContent='The library needs this page opened on Claude while signed in.';return}
  St.textContent=st.kind==='cloud'?(st.canEdit?'Shared with everyone who views this page':'View only; editors can add models'):'Saved on this device';admUI();
  let tmo=setTimeout(()=>{if(!ready){Nt.hidden=false;Nt.textContent='Could not reach the library yet; the list may be incomplete.'}},10000);
  let deep=null;try{deep=new URLSearchParams(location.search).get('m')}catch(e){}
  st.sub((list,meta)=>{items=list;if(!meta||!meta.fromCache){ready=true;clearTimeout(tmo);Nt.hidden=true}render();if(deep){const it=items.find(i=>i.id===deep);if(it){deep=null;open(it)}else if(ready){deep=null;toast('That shared model is no longer in the library')}}},e=>{clearTimeout(tmo);Nt.hidden=false;Nt.textContent='The library is not connected ('+(e&&e.code||'error')+').'});
  render()})();
 const cats=()=>{const s=new Set(CATS);for(const i of items)if(i.cat)s.add(i.cat);return[...s]};
 const LD=$('#led');let edIt=null,shown=48;
 function editItem(it){edIt=it;$('#ledN').value=it.name||'';const s=$('#ledC');s.textContent='';const cs=cats();if(it.cat&&!cs.includes(it.cat))cs.push(it.cat);for(const c of cs)s.append(new Option(c,c));s.append(new Option('+ New category…','__new'));s.value=it.cat||cs[0];$('#ledNew').hidden=true;$('#ledNew').value='';
  const can=M&&!M.sample;$('#ledT2').checked=false;$('#ledT2').disabled=!can;$('#ledT2').parentNode.title=can?'':'Open a model first';LD.showModal();$('#ledN').focus()}
 $('#ledC').onchange=()=>{$('#ledNew').hidden=$('#ledC').value!=='__new';if(!$('#ledNew').hidden)$('#ledNew').focus()};
 $('#ledX').onclick=()=>LD.close();
 $('#ledF').onsubmit=async e=>{e.preventDefault();if(!edIt)return;let c=$('#ledC').value;if(c==='__new'){c=$('#ledNew').value.trim();if(!c){$('#ledNew').focus();return}}
  const b=$('#ledOk'),name=$('#ledN').value.trim()||edIt.name;b.disabled=true;b.textContent='Saving…';
  try{const th=$('#ledT2').checked?await thumb():null;await st.update(edIt,{name,cat:c},th);LD.close();toast('Saved changes to '+name)}catch(er){toast('Could not save: '+(er&&er.message||er))}
  b.disabled=false;b.textContent='Save changes'};
 const linkOf=it=>location.origin+location.pathname+'?m='+encodeURIComponent(it.id);
 function render(){
  $('#libN').textContent=items.length;
  const cs=cats(),cnt=c=>items.filter(i=>i.cat===c).length;C.textContent='';
  const cb=(lab,v,k)=>{const b=el('button');b.append(el('b',null,lab),el('span',null,k));b.style.fontWeight='500';b.firstChild.style.fontWeight='inherit';b.setAttribute('aria-pressed',String(cat===v));b.onclick=()=>{cat=v;shown=48;render()};C.append(b)};
  cb('All','',items.length);for(const c of cs){const k=cnt(c);if(k||CATS.includes(c))cb(c,c,k)}
  const ql=q.trim().toLowerCase(),list=items.filter(i=>(!cat||i.cat===cat)&&(!ql||(i.name||'').toLowerCase().includes(ql))).sort((a,b)=>(b.at||0)-(a.at||0));
  G.textContent='';
  for(const it of list.slice(0,shown)){const c=el('div','lcard');c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Open '+(it.name||'model'));
   const im=el('div','im');if(it.thumbUrl){const i=el('img');i.alt='';i.loading='lazy';i.src=it.thumbUrl;i.onerror=()=>{i.remove();im.textContent='No preview'};im.append(i)}else im.textContent=(it.ext||'').toUpperCase();
   const t=el('div','tx');t.append(el('b',null,it.name||'Untitled'),el('span',null,[it.cat,it.dims,(it.ext||'').toUpperCase()].filter(Boolean).join(' · ')));c.append(im,t);
   c.onclick=()=>open(it);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(it)}};
   if(st&&st.canEdit){const d=el('button','del','Delete');d.setAttribute('aria-label','Delete '+(it.name||''));d.onclick=async e=>{e.stopPropagation();if(!d.classList.contains('sure')){d.classList.add('sure');d.textContent='Click again to delete';setTimeout(()=>{d.classList.remove('sure');d.textContent='Delete'},3500);return}
     d.disabled=true;try{await st.remove(it);toast(st.kind==='server'?'Moved '+(it.name||'model')+' to the trash for 30 days':'Deleted '+(it.name||'model'))}catch(er){toast('Could not delete: '+(er&&er.message||er));d.disabled=false}};c.append(d);
     if(st.update){const ed=el('button','ed','Edit');ed.setAttribute('aria-label','Edit '+(it.name||''));ed.onclick=e=>{e.stopPropagation();editItem(it)};c.append(ed)}}
   if(st&&st.kind==='server'){const lk=el('button','lk','Copy link');lk.setAttribute('aria-label','Copy link to '+(it.name||''));lk.onclick=async e=>{e.stopPropagation();try{await navigator.clipboard.writeText(linkOf(it));toast('Link copied: anyone with it opens this model')}catch(er){prompt('Copy this link',linkOf(it))}};c.append(lk)}
   G.append(c)}
  if(list.length>shown){const mb=el('button','btn more','Show '+Math.min(48,list.length-shown)+' more ('+(list.length-shown)+' left)');mb.onclick=()=>{shown+=48;render()};G.append(mb)}
  E.hidden=!!list.length;if(!list.length)E.textContent=!ready&&st?'Loading library…':items.length?'No models match.':(st&&st.canEdit?'The library is empty. Open a GLB, OBJ or STL file, then click "Save to library".':'The library is empty.');
  const sel=$('#libCat'),cur=sel.value;sel.textContent='';for(const c of cs)sel.append(new Option(c,c));sel.append(new Option('+ New category…','__new'));sel.value=cur&&[...sel.options].some(o=>o.value===cur)?cur:(cat||cs[0]);$('#libNew').hidden=sel.value!=='__new';
  syncForm()}
 function syncForm(){const can=st&&st.canEdit;F.hidden=!can;if(!can)return;const has=M&&M.file;$('#libSave').disabled=!has;
  if(!has){$('#libName').placeholder='Open a model file first';$('#libName').disabled=true}else{$('#libName').disabled=false;$('#libName').placeholder='Model name';if(!$('#libName').value)$('#libName').value=(M.name||'').replace(/\.[^.]+$/,'')}}
 $('#libCat').onchange=()=>{$('#libNew').hidden=$('#libCat').value!=='__new';if(!$('#libNew').hidden)$('#libNew').focus()};
 function thumb(){return new Promise(res=>{try{const gv=grid.visible;grid.visible=false;R.render(scene,cam);grid.visible=gv;const s=R.domElement,w=480,hh=Math.round(w*.75),c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d'),k=Math.max(w/s.width,hh/s.height),dw=s.width*k,dh=s.height*k;x.drawImage(s,(w-dw)/2,(hh-dh)/2,dw,dh);c.toBlob(b=>res(b),'image/png')}catch(e){res(null)}})}
 /* models that need linked files (textures, .bin, .mtl) are packed into one GLB for the library */
 async function libFile(){if(M.stale)return PT.file();if(!M.files||M.files.length<2)return M.file;
  await needEx('exporters/GLTFExporter.js');const ms=[];root.traverse(o=>{if(o.isMesh){ms.push([o,o.material,o.visible]);if(o.userData.ol)o.visible=false;else o.material=o.userData.orig||o.material}});
  const rx=inner.rotation.clone();inner.rotation.set(0,0,0);inner.updateMatrixWorld(true);
  try{const b=await new Promise((r,j)=>new T.GLTFExporter().parse(inner,r,j,{binary:true,onlyVisible:true}));return new File([b],stem(M.file.name)+'.glb')}
  finally{for(const [o,m,v] of ms){o.material=m;o.visible=v}inner.rotation.copy(rx);inner.updateMatrixWorld(true)}}
 F.onsubmit=async e=>{e.preventDefault();if(!st||!M||!M.file)return;let c=$('#libCat').value;if(c==='__new'){c=$('#libNew').value.trim();if(!c){$('#libNew').focus();return}}
  const name=$('#libName').value.trim()||M.name,b=$('#libSave');b.disabled=true;b.textContent='Saving…';
  try{const sz=M.box?M.box.getSize(V3()):null,um=UNIT[S.unit]||1,dims=sz?[sz.x,sz.z,sz.y].map(v=>Math.round(v*um/10)).join(' × ')+' cm':'';
   const lf=await libFile(),ext=(lf.name.split('.').pop()||'').toLowerCase();
   await st.add({name,cat:c,ext,dims,unit:S.unit,up:S.up,size:lf.size,at:Date.now()},lf,await thumb());
   cat=c;$('#libName').value='';$('#libNew').value='';toast('Saved '+name+' to '+c);render()}
  catch(er){toast(er&&er.code==='too_large'?'The file is too large (about 24 MB max).':er&&er.code==='quota_or_state'?'The library is out of storage.':'Could not save: '+(er&&er.message||er))}
  b.textContent='Save to library';syncForm()};
 async function open(it){if(!st)return;dlg.close();busy('Loading '+(it.name||'model')+'…');
  try{const b=await st.blob(it);PEND={unit:it.unit,up:it.up,title:it.name};await loadFile(new File([b],(it.name||'mo-hinh')+'.'+(it.ext||'glb')))}catch(e){PEND=null;busy(false);toast('Could not open: '+(e&&e.message||e))}}
 $('#libQ').oninput=e=>{q=e.target.value;shown=48;render()};
 $('#bLib').onclick=()=>{render();dlg.showModal()};
 $('#bSave').onclick=async()=>{PT.pick(-1);if(!M||!M.file){toast('Open a model file first (the sample model can’t be saved)');return}if(st&&st.kind==='server'&&!st.canEdit){render();dlg.showModal();if(!await admIn())return}else if(!st||!st.canEdit){toast('Only editors of this page can save to the library');return}render();if(!dlg.open)dlg.showModal();const i=$('#libName');i.focus();i.select()};$('#libX').onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
}

/* ---------- open file ---------- */
const MAIN=['glb','gltf','fbx','obj','dae','3dm','3mf','3ds','ply','stl','usdz'];
const EXJ='vendor/three/',exDone=new Set();
const needEx=async(...p)=>{for(const f of p)if(!exDone.has(f)){for(let i=0;;i++){try{await new Promise((res,rej)=>{const s=document.createElement('script');s.src=EXJ+f+(i?'?retry='+i:'');s.onload=res;s.onerror=()=>{s.remove();rej(new Error('Could not load the reader for this format; check the connection'))};document.head.appendChild(s)});break}catch(e){if(i>=3)throw e;await new Promise(r=>setTimeout(r,600*(i+1)))}}exDone.add(f)}};
const extOf=f=>(f.name.split('.').pop()||'').toLowerCase(),stem=n=>n.replace(/\.[^.]+$/,'');
/* rebuild objects that come from another copy of three.js (USDZ loader runs as a module) */
function adopt(src){const g=new T.Group();src.updateMatrixWorld(true);src.traverse(o=>{if(!o.isMesh||!o.geometry)return;const sg=o.geometry,ng=new T.BufferGeometry();
 for(const k in sg.attributes){const a=sg.attributes[k];ng.setAttribute(k,new T.BufferAttribute(a.array,a.itemSize,a.normalized))}if(sg.index)ng.setIndex(new T.BufferAttribute(sg.index.array,1));
 const sm=Array.isArray(o.material)?o.material[0]:o.material,mt=new T.MeshStandardMaterial({color:sm&&sm.color?sm.color.getHex():0xcccccc,roughness:sm&&sm.roughness!=null?sm.roughness:.6,metalness:sm&&sm.metalness||0});
 const m=new T.Mesh(ng,mt);m.applyMatrix4(new T.Matrix4().fromArray(o.matrixWorld.elements));g.add(m)});return g}
async function loadFile(input){
 const files=[...(input instanceof File?[input]:input)].filter(Boolean);if(!files.length)return;
 const file=MAIN.map(x=>files.find(f=>extOf(f)===x)).find(Boolean);
 if(!file){toast('No 3D model in the selection. Supported: '+MAIN.map(x=>x.toUpperCase()).join(', ')+'.');return}
 const ext=extOf(file),title=stem(file.name),res=new Map(),urls=[];
 for(const f of files)if(f!==file){const u=URL.createObjectURL(f);urls.push(u);res.set(f.name.toLowerCase(),u)}
 const man=new T.LoadingManager(),miss=new Set();
 man.setURLModifier(u=>{if(/^(blob:|data:)/.test(u))return u;const k=decodeURIComponent(u.split(/[\\/]/).pop().split('?')[0]).toLowerCase(),v=res.get(k);if(!v)miss.add(k);return v||u});
 busy('Reading '+file.name+' ('+(file.size/1048576).toFixed(1)+' MB)…');
 try{
  const buf=()=>file.arrayBuffer(),txt=()=>file.text(),own={own:true,title};let obj,opt;
  if(ext==='glb'||ext==='gltf'){const g=await new Promise(async(r,j)=>new T.GLTFLoader(man).parse(await buf(),'',r,j));obj=g.scene;opt={...own,unit:'m',up:'y'}}
  else if(ext==='obj'){const mf=files.find(f=>extOf(f)==='mtl'),L=new T.OBJLoader(man);if(mf){await needEx('loaders/MTLLoader.js');const ml=new T.MTLLoader(man).parse(await mf.text(),'');ml.preload();L.setMaterials(ml)}obj=L.parse(await txt());opt={...(mf?own:{}),title,up:'y'}}
  else if(ext==='stl'){const geo=new T.STLLoader().parse(await buf());geo.computeVertexNormals();obj=new T.Mesh(geo,defMat());opt={title,unit:'mm',up:'z'}}
  else if(ext==='fbx'){await needEx('libs/fflate.min.js','loaders/FBXLoader.js');obj=new T.FBXLoader(man).parse(await buf(),'');opt={...own,unit:'cm',up:'y'}}
  else if(ext==='dae'){await needEx('loaders/ColladaLoader.js');const c=new T.ColladaLoader(man).parse(await txt(),'');if(!c||!c.scene)throw new Error('Not a valid Collada file');obj=c.scene;opt={...own,unit:'m',up:'y'}}
  else if(ext==='3mf'){await needEx('libs/fflate.min.js','loaders/3MFLoader.js');obj=new T.ThreeMFLoader(man).parse(await buf());opt={...own,unit:'mm',up:'z'}}
  else if(ext==='3ds'){await needEx('loaders/TDSLoader.js');obj=new T.TDSLoader(man).parse(await buf(),'');opt={...own,unit:'mm',up:'z'}}
  else if(ext==='ply'){await needEx('loaders/PLYLoader.js');const geo=new T.PLYLoader().parse(await buf());if(!geo.index&&geo.attributes.position.count%3)throw new Error('This PLY is a point cloud with no faces');if(!geo.attributes.normal)geo.computeVertexNormals();const vc=!!geo.attributes.color;obj=new T.Mesh(geo,vc?new T.MeshStandardMaterial({vertexColors:true,roughness:.7}):defMat());opt={...(vc?own:{}),title,unit:'m',up:'y'}}
  else if(ext==='3dm'){await needEx('loaders/3DMLoader.js');const L=new T.Rhino3dmLoader();L.setLibraryPath('vendor/rhino3dm/');obj=await new Promise(async(r,j)=>L.parse(await buf(),r,j));L.dispose();
   let has=false;obj.traverse(o=>{if(o.isMesh)has=true});if(!has)throw new Error('No meshes in this Rhino file. In Rhino, run Mesh on the objects (or save with render meshes) and try again');opt={...own,unit:'mm',up:'z'}}
  else if(ext==='usdz'){const {USDZLoader}=await import('./vendor/usdz.js');let g;try{g=new USDZLoader().parse(await buf())}catch(er){throw new Error('This USDZ uses the binary USDC format, which the browser reader cannot open. Export as GLB instead')}obj=adopt(g);opt={...own,unit:'m',up:'y'};let has=false;obj.traverse(o=>{if(o.isMesh)has=true});if(!has)throw new Error('No meshes found in this USDZ (binary USDC is not supported). Export as GLB instead')}
  let tris=0;obj.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position)tris++});if(!tris)throw new Error('The file has no 3D surfaces');
  setModel(obj,file.name,opt);
  M.file=file;M.files=files;M.ext=ext;
  if(miss.size)setTimeout(()=>toast('Missing linked files: '+[...miss].slice(0,3).join(', ')+(miss.size>3?'…':'')+'. Select or drop them together with the model.'),2600);
  if(PEND){const p=PEND;PEND=null;S.unit=p.unit||S.unit;S.up=p.up||S.up;if(p.title)S.title=p.title;syncAll();store();applyUp();toast(p.msg||'Opened '+p.title+' from the library')}
  else{toast('Opened '+file.name+(files.length>1?' with '+(files.length-1)+' linked file'+(files.length>2?'s':''):'')+'. Check the units and up axis.');setTimeout(unitCheck,3400)}
 }catch(e){console.error(e);toast(miss.size?'This model needs its linked files ('+[...miss].slice(0,3).join(', ')+'). Select or drop them together with the model, or export one GLB file.':'Could not open the file: '+(e&&e.message||e));busy(false)}
}
/* collect files from a drop, including folders */
async function dropFiles(dt){const its=[...(dt.items||[])].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);if(!its.length)return[...dt.files];
 const out=[],walk=async en=>{if(en.isFile)out.push(await new Promise((r,j)=>en.file(r,j)));else if(en.isDirectory){const rd=en.createReader();for(;;){const b=await new Promise((r,j)=>rd.readEntries(r,j));if(!b.length)break;for(const x of b)await walk(x)}}};
 for(const en of its)await walk(en);return out}
$('#bOpen').onclick=()=>$('#file').click();
$('#file').onchange=e=>{const f=[...e.target.files];if(f.length)loadFile(f);e.target.value=''};
/* ---------- new product: sketch + main sizes → tube-frame chair (chair.js) ---------- */
{const TC=window.TubeChair,dl=$('#npd'),err=m=>{const e=$('#npE');e.textContent=m;e.hidden=false};
 const NF=[['width','Overall width',250,900],['depth','Overall depth',250,900],['height','Overall height (top of back)',300,1400],['seat','Seat height (top of front rail)',300,950],['back','Back angle from vertical (°)',0,30,.5],['tube','Frame tube Ø',12,50],['slats','Seat slats',1,12],['slatW','Slat width',20,200],['backSlats','Back slats',0,8],['stretcher','Stretcher height (0 = none)',0,700]];
 if(!TC)$('#bNew').hidden=true;else{
 $('#npN').innerHTML=NF.map(([k,l,a,b,s])=>`<label class="f">${esc(l)}<input type="number" id="np_${k}" min="${a}" max="${b}" step="${s||1}" required></label>`).join('')+'<label class="c"><input type="checkbox" id="np_foot">Footrest bar between the stretchers</label>';
 const hid=()=>{const st=$('#np_type').value==='stool';for(const k of ['height','back','backSlats'])$('#np_'+k).closest('label').hidden=st};
 const fill=v=>{$('#np_type').value=v.type;$('#np_name').value=v.name||'';for(const [k] of NF)$('#np_'+k).value=v[k];$('#np_foot').checked=!!v.foot;hid()};
 let last=null;try{last=JSON.parse(localStorage.getItem('m3d2d-np')||'null')}catch(e){}
 fill(last&&TC.TYPES[last.type]?last:{...TC.TYPES.bar,type:'bar',name:''});
 $('#np_type').onchange=()=>{const t=$('#np_type').value;fill({...TC.TYPES[t],type:t,name:$('#np_name').value})};
 /* sketch pad: strokes on their own layer over an optional photo */
 const C=$('#npC'),cx=C.getContext('2d'),L=document.createElement('canvas');L.width=C.width;L.height=C.height;const lx=L.getContext('2d');
 let bg=null,strokes=[],cur=null,er=false;
 const draw1=(st,a,b)=>{lx.globalCompositeOperation=st.er?'destination-out':'source-over';lx.strokeStyle='#18181b';lx.lineCap=lx.lineJoin='round';lx.lineWidth=st.er?28:1.6+3.2*(b[2]||.5);lx.beginPath();lx.moveTo(a[0],a[1]);lx.lineTo(b[0],b[1]);lx.stroke()};
 const comp=()=>{cx.globalCompositeOperation='source-over';cx.fillStyle='#fff';cx.fillRect(0,0,C.width,C.height);if(bg){const k=Math.min(C.width/bg.width,C.height/bg.height),w=bg.width*k,hh=bg.height*k;cx.drawImage(bg,(C.width-w)/2,(C.height-hh)/2,w,hh)}cx.drawImage(L,0,0)};
 const redraw=()=>{lx.clearRect(0,0,L.width,L.height);for(const st of strokes){const p=st.pts;if(p.length===1)draw1(st,p[0],[p[0][0]+.1,p[0][1],p[0][2]]);for(let i=1;i<p.length;i++)draw1(st,p[i-1],p[i])}comp()};
 const at=e=>{const r=C.getBoundingClientRect();return[(e.clientX-r.left)*C.width/r.width,(e.clientY-r.top)*C.height/r.height,e.pointerType==='pen'?e.pressure:.5]};
 C.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();C.setPointerCapture(e.pointerId);cur={er:er||e.button===5,pts:[at(e)]};strokes.push(cur);const p=cur.pts[0];draw1(cur,p,[p[0]+.1,p[1],p[2]]);comp()};
 C.onpointermove=e=>{if(!cur)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const ev of evs){const p=at(ev),q=cur.pts[cur.pts.length-1];cur.pts.push(p);draw1(cur,q,p)}comp()};
 C.onpointerup=C.onpointercancel=()=>{cur=null};
 const tool=e2=>{er=e2;$('#npPen').classList.toggle('on',!er);$('#npEr').classList.toggle('on',er);$('#npPen').setAttribute('aria-pressed',!er);$('#npEr').setAttribute('aria-pressed',er)};
 $('#npPen').onclick=()=>tool(false);$('#npEr').onclick=()=>tool(true);
 $('#npUn').onclick=()=>{strokes.pop();redraw()};$('#npCl').onclick=()=>{if((strokes.length||bg)&&!confirm('Clear the sketch?'))return;strokes=[];bg=null;redraw()};
 dl.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();strokes.pop();redraw()}});
 $('#npS').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{bg=im;comp();URL.revokeObjectURL(u)};im.onerror=()=>{URL.revokeObjectURL(u);err('Could not read that image.')};im.src=u};
 comp();
 $('#bNew').onclick=()=>{$('#npE').hidden=true;dl.showModal()};$('#npX').onclick=()=>dl.close();
 $('#npF').onsubmit=async e=>{e.preventDefault();$('#npE').hidden=true;
  const t=$('#np_type').value,v={type:t,name:$('#np_name').value.trim()||TC.TYPES[t].label,foot:$('#np_foot').checked};
  for(const [k] of NF)v[k]=+$('#np_'+k).value;
  if(t==='stool'){v.height=v.seat;v.backSlats=0}else if(v.height<v.seat+150){err('For a chair with a back, the overall height must be at least 150 mm above the seat.');return}
  try{localStorage.setItem('m3d2d-np',JSON.stringify(v))}catch(e){}
  const ok=$('#npOk');ok.disabled=true;
  try{const {group,warn}=TC.build(v);await needEx('exporters/GLTFExporter.js');
   group.updateMatrixWorld(true);const k=new T.Matrix4().makeScale(.001,.001,.001),out=new T.Group();out.name=group.name;
   group.traverse(o=>{if(o.isMesh){const m=new T.Mesh(o.geometry.clone().applyMatrix4(k.clone().multiply(o.matrixWorld)),o.material);m.name=o.name;out.add(m)}});
   const b=await new Promise((r,j)=>new T.GLTFExporter().parse(out,r,j,{binary:true}));
   dl.close();PEND={unit:'m',up:'y',title:v.name,msg:warn.length?warn.join('. '):'Built '+v.name+'. To change a size, open New product again.'};
   await loadFile(new File([b],(v.name.replace(/[\\/:*?"<>|]+/g,'').trim()||'tube-chair')+'.glb'))}
  catch(er){err('Could not build the model: '+(er&&er.message||er))}finally{ok.disabled=false}};
 }}
/* ---------- sofa designer: drag the shape on side, front and plan views (sofa.js) ---------- */
{const SF=window.Sofa,dl=$('#sfd'),DR=Math.PI/180;
 const sofaOf=()=>{let f=null;if(inner)inner.traverse(o=>{if(!f&&o.userData&&o.userData.sofa)f=o.userData.sofa});return f};
 $('#bNew').onclick=()=>{const c=SF&&sofaOf();$('#npwSofa b').textContent=c?'Edit this sofa':'Upholstered sofa';$('#npwSofa').hidden=true;$('#npwChair').hidden=!window.TubeChair;$('#npw').showModal()};
 $('#npwX').onclick=()=>$('#npw').close();
 $('#npwChair').onclick=()=>{$('#npw').close();$('#npE').hidden=true;$('#npd').showModal()};
 if(SF&&dl){
 const A=$('#sfA'),V=$('#sfV'),C=$('#sfC'),SV=$('#sfS'),O3=$('#sf3');
 let sec=true,CP=new T.Plane(new T.Vector3(1,0,0),0),P=null,res=null,hist=[],hi=-1,RR=null,sc=null,mdl=null,cams=null,ctl3=null,cells=null,drag=null,raf=0;
 const FIELDS=[['W','Overall width'],['D','Overall depth'],['H','Overall height'],['SH','Seat height'],['AH','Arm height'],['AW','Arm width'],['LH','Leg height'],['ST','Seat cushion'],['BT','Back cushion'],['BA','Back angle (°)',.5],['CL','Chaise length'],['CW','Chaise width']];
 const SEL=[['layout','Layout',[['straight','Sofa'],['chaiseL','Chaise on left'],['chaiseR','Chaise on right']]],['arms','Arms',[['track','Square (track)'],['slope','Sloped'],['round','Rounded'],['none','No arms']]],['back','Back',[['loose','Loose cushions'],['tight','Tight back']]],['seat','Seat',[['cushions','Cushion per seat'],['bench','One bench cushion']]],['legs','Legs',[['taper','Tapered wood'],['block','Block'],['metal','Slim metal'],['plinth','Plinth base']]]];
 A.innerHTML='<label>Start from<select id="sf_pre"><option value="">Choose a preset…</option>'+Object.entries(SF.PRESETS).map(([k,v])=>`<option value="${k}">${esc(v.label)}</option>`).join('')+'</select></label>'
  +SEL.map(([k,l,o])=>`<label>${esc(l)}<select id="sf_${k}">${o.map(([v,t])=>`<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`).join('')
  +'<label>Seats<input type="number" id="sf_seats" min="1" max="4" step="1"></label><h3>Sizes (mm)</h3>'
  +FIELDS.map(([k,l,st])=>`<label>${esc(l)}<input type="number" id="sf_${k}" min="${SF.LIM[k][0]}" max="${SF.LIM[k][1]}" step="${st||1}"></label>`).join('')
  +'<h3>Result</h3><dl id="sfI"></dl><h3>Comfort checks</h3><ul id="sfK"></ul><p class="sfn">Drag the blue points on the side, front and plan views. Hold Shift for 1 mm steps.</p>';
 const ub=()=>{$('#sfU').disabled=hi<=0;$('#sfR').disabled=hi>=hist.length-1};
 const commit=()=>{const s=JSON.stringify(P);if(hist[hi]===s)return;hist=hist.slice(0,hi+1);hist.push(s);if(hist.length>200)hist.shift();hi=hist.length-1;ub();try{localStorage.setItem('m3d2d-sofa',s)}catch(e){}};
 function put(p,keep){P=SF.clamp(p);for(const [k] of SEL)$('#sf_'+k).value=P[k];
  for(const k of ['seats',...FIELDS.map(f=>f[0])]){const i=$('#sf_'+k);if(i!==keep)i.value=P[k]}
  for(const k of ['CL','CW'])$('#sf_'+k).closest('label').hidden=P.layout==='straight';
  for(const k of ['AH','AW'])$('#sf_'+k).closest('label').hidden=P.arms==='none';
  rebuild()}
 function rebuild(){if(!sc)return;if(mdl){sc.remove(mdl);mdl.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
  res=SF.build(P);mdl=res.group;mdl.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide});sc.add(mdl);CP.constant=-res.info.cutX;readout();if(!drag)fit();overlay()}
 function readout(){const i=res.info,r=[['Seat depth',i.SD+' mm'],['Seat width',i.seatW+' mm per seat'],['Inside width',i.IW+' mm']];
  if(i.chaiseSD)r.push(['Chaise seat depth',i.chaiseSD+' mm']);if(i.armOver!=null)r.push(['Arm above seat',i.armOver+' mm']);r.push(['Back above seat',i.backOver+' mm']);
  $('#sfI').innerHTML=r.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('#sfK').innerHTML=res.checks.map(c=>`<li class="${c.ok?'':'no'}">${esc(c.t)}</li>`).join('')}
 A.addEventListener('change',e=>{const t=e.target;if(t.id==='sf_pre'){if(t.value){put({...SF.PRESETS[t.value]});fit3();commit()}t.value='';return}
  const k=t.id.slice(3);if(!k)return;put({...P,[k]:t.type==='number'?+t.value:t.value});commit()});
 A.addEventListener('input',e=>{const t=e.target;if(t.type!=='number')return;const k=t.id.slice(3),L=k==='seats'?[1,4]:SF.LIM[k],v=+t.value;if(t.value!==''&&v>=L[0]&&v<=L[1])put({...P,[k]:v},t)});
 /* renderer: one canvas, four views */
 function init(){RR=new T.WebGLRenderer({canvas:C,antialias:true});RR.setPixelRatio(Math.min(devicePixelRatio,2));RR.outputEncoding=T.sRGBEncoding;RR.setClearColor(0xffffff,1);RR.setScissorTest(true);
  sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x8a8a90,.62));const d1=new T.DirectionalLight(0xffffff,.8);d1.position.set(-.6,1,.9);sc.add(d1);const d2=new T.DirectionalLight(0xffffff,.32);d2.position.set(.8,.4,-.6);sc.add(d2);
  const oc=()=>new T.OrthographicCamera(-1,1,1,-1,1,60000);cams={side:oc(),front:oc(),top:oc(),p3:new T.PerspectiveCamera(30,1,10,60000)};
  ctl3=new T.OrbitControls(cams.p3,O3);ctl3.enableDamping=true;
  new ResizeObserver(()=>{if(!dl.open)return;layout();fit();overlay()}).observe(V)}
 function layout(){const w=V.clientWidth,h=V.clientHeight;if(!w||!h)return;RR.setSize(w,h,false);
  if(w<640){const q=Math.floor(h/4);cells={side:[0,0,w,q],front:[0,q,w,q],top:[0,2*q,w,q],p3:[0,3*q,w,h-3*q]}}
  else{const a=Math.floor(w/2),b=Math.floor(h/2);cells={side:[0,0,a,b],front:[a,0,w-a,b],top:[0,b,a,h-b],p3:[a,b,w-a,h-b]}}
  const c=cells.p3;Object.assign(O3.style,{left:c[0]+'px',top:c[1]+'px',width:c[2]+'px',height:c[3]+'px'});cams.p3.aspect=c[2]/c[3];cams.p3.updateProjectionMatrix()}
 function fit(){if(!cells||!res)return;const i=res.info,dz=Math.max(i.zc,i.zf),W=P.W,H=P.H,ext={side:[dz,H],front:[W,H],top:[W,dz]};let k=Infinity;
  const K=v=>Math.max(.01,Math.min((cells[v][2]-130)/ext[v][0],(cells[v][3]-90)/ext[v][1]));for(const v of ['front','top'])k=Math.min(k,K(v));const ks=K('side');
  const set=(v,pos,tgt,up)=>{const cam=cams[v],c=cells[v],kk=v==='side'?ks:k,hw=c[2]/2/kk,hh=c[3]/2/kk;Object.assign(cam,{left:-hw,right:hw,top:hh,bottom:-hh});cam.up.set(...up);cam.position.set(...pos);cam.lookAt(...tgt);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
  const cy=H/2-8/k,cz=dz/2,cys=H/2-8/ks;set('side',[-30000,cys,cz],[0,cys,cz],[0,1,0]);set('front',[0,cy,30000],[0,cy,0],[0,1,0]);set('top',[0,30000,cz],[0,0,cz],[0,0,-1])}
 function fit3(){if(!res)return;const i=res.info,dz=Math.max(i.zc,i.zf),r=Math.hypot(P.W,dz,P.H)/2,t=new T.Vector3(0,P.H*.4,dz/2),cam=cams.p3,d=r/Math.sin(15*DR)*Math.max(1,1/cam.aspect)*.95;
  ctl3.target.copy(t);cam.position.copy(t).add(new T.Vector3(-.55,.42,.72).normalize().multiplyScalar(d));cam.near=d/50;cam.far=d*10;cam.updateProjectionMatrix();ctl3.update()}
 function renderAll(){const H=V.clientHeight;for(const v in cells){const [x,y,w,h]=cells[v];RR.setViewport(x,H-y-h,w,h);RR.setScissor(x,H-y-h,w,h);RR.clippingPlanes=v==='side'&&sec?[CP]:[];RR.render(sc,cams[v])}RR.clippingPlanes=[]}
 function loop(){if(!dl.open){raf=0;return}ctl3.update();renderAll();raf=requestAnimationFrame(loop)}
 /* screen <-> model */
 const pr=(v,x,y,z)=>{const q=new T.Vector3(x,y,z).project(cams[v]),c=cells[v];return[c[0]+(q.x+1)/2*c[2],c[1]+(1-q.y)/2*c[3]]};
 const un=(v,px,py)=>{const c=cells[v];return new T.Vector3((px-c[0])/c[2]*2-1,1-(py-c[1])/c[3]*2,0).unproject(cams[v])};
 function handles(){const i=res.info,p=P,L=[],ch=p.layout!=='straight',s=p.layout==='chaiseL'?-1:1;
  L.push({v:'side',w:[0,i.top.y,i.top.z],t:'Back: up/down = height, sideways = angle',f:(q,i0)=>({H:q.y,BA:Math.round(Math.atan2(i0.F0.z-q.z,q.y-i0.F0.y)/DR*2)/2})});
  L.push({v:'side',w:[0,p.SH,i.zf],t:'Seat front: up/down = seat height, sideways = depth',f:q=>({SH:q.y,D:q.z})});
  L.push({v:'side',w:[0,i.deck,i.zf],t:'Seat cushion thickness',f:q=>({ST:P.SH-q.y})});
  if(p.arms!=='none')L.push({v:'side',w:[0,p.AH,i.zf-70],t:'Arm height',f:q=>({AH:q.y})});
  L.push({v:'side',w:[0,p.LH,i.zf-140],t:'Leg height',f:q=>({LH:q.y})});
  L.push({v:'front',w:[i.xo,(p.LH+Math.min(p.AH,p.H))/2,0],t:'Overall width',f:q=>({W:2*q.x})});
  if(p.arms!=='none')L.push({v:'front',w:[i.xi,p.AH-40,0],t:'Arm width',f:(q,i0)=>({AW:i0.xo-q.x})});
  if(ch){const xin=s>0?i.chX[0]:i.chX[1];L.push({v:'front',w:[xin,p.SH,0],t:'Chaise width',f:(q,i0)=>({CW:s>0?i0.chX[1]-q.x:q.x-i0.chX[0]})});
   L.push({v:'top',w:[(i.chX[0]+i.chX[1])/2,0,i.zc],t:'Chaise length',f:q=>({CL:q.z})})}
  const mx=ch?(s>0?(-i.xi+i.chX[0])/2:(i.chX[1]+i.xi)/2):0;L.push({v:'top',w:[mx,0,i.zf],t:'Overall depth',f:q=>({D:q.z})});
  L.push({v:'top',w:[i.xo,0,i.zf/2],t:'Overall width',f:q=>({W:2*q.x})});
  return L}
 let HS=[];
 function overlay(){if(!res||!cells)return;const i=res.info,p=P,f=n=>Math.round(n);let s='';
  const T1=(x,y,t,a='middle',rot)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}"${rot?` transform="rotate(-90 ${x.toFixed(1)} ${y.toFixed(1)})"`:''}>${t}</text>`;
  const dim=(v,a,b,o,t)=>{const A=pr(v,...a),B=pr(v,...b),A2=[A[0]+o[0],A[1]+o[1]],B2=[B[0]+o[0],B[1]+o[1]],vert=Math.abs(A[0]-B[0])<Math.abs(A[1]-B[1]);
   s+=`<path class="ex" d="M${A[0]},${A[1]}L${A2[0]},${A2[1]}M${B[0]},${B[1]}L${B2[0]},${B2[1]}"/><path class="dm" d="M${A2[0]},${A2[1]}L${B2[0]},${B2[1]}"/>`;
   const m=[(A2[0]+B2[0])/2,(A2[1]+B2[1])/2],n=Math.hypot(o[0],o[1])||1;s+=T1(m[0]+o[0]/n*(vert?5:0)+(vert?(o[0]<0?-2:9):0),m[1]+(vert?0:o[1]/n*5+(o[1]>0?9:-2)),t,'middle',vert)};
  for(const [v,t] of [['side',sec?'Side · section through a seat':'Side · outside'],['front','Front'],['top','Plan'],['p3','3D · drag to turn, scroll to zoom']]){const c=cells[v];s+=`<rect class="cf" x="${c[0]+.5}" y="${c[1]+.5}" width="${c[2]-1}" height="${c[3]-1}"/><text class="vt" x="${c[0]+12}" y="${c[1]+20}">${t}</text>`}
  for(const v of ['side','front']){const L=v==='side'?[[0,0,-60],[0,0,Math.max(i.zc,i.zf)+60]]:[[-i.xo-60,0,0],[i.xo+60,0,0]],a=pr(v,...L[0]),b=pr(v,...L[1]);s+=`<path class="fl" d="M${a[0]},${a[1]}L${b[0]},${b[1]}"/>`}
  const dz=Math.max(i.zc,i.zf);
  dim('side',[0,0,0],[0,p.H,0],[-26,0],f(p.H));dim('side',[0,0,i.zf],[0,p.SH,i.zf],[26,0],f(p.SH));if(p.arms!=='none')dim('side',[0,0,i.zf],[0,p.AH,i.zf],[50,0],f(p.AH));
  dim('side',[0,0,0],[0,0,i.zf],[0,24],f(p.D));dim('side',[0,p.SH,i.zf-i.SD],[0,p.SH,i.zf],[0,-16],'seat '+i.SD);
  dim('front',[-i.xo,0,0],[i.xo,0,0],[0,24],f(p.W));if(p.arms!=='none')dim('front',[i.xi,p.AH,0],[i.xo,p.AH,0],[0,-14],f(p.AW));
  if(i.chX)dim('front',[i.chX[0],p.H,0],[i.chX[1],p.H,0],[0,-14],'chaise '+f(i.chX[1]-i.chX[0]));
  const sR=p.layout==='chaiseL'?-1:1;dim('top',[-sR*i.xo,0,0],[-sR*i.xo,0,i.zf],[-sR*26,0],f(p.D));if(i.chX)dim('top',[sR*i.xo,0,0],[sR*i.xo,0,i.zc],[sR*26,0],f(p.CL));
  dim('top',[-i.xo,0,dz],[i.xo,0,dz],[0,24],f(p.W));
  {const c=cells.side;s+=`<text class="tg" x="${c[0]+c[2]-12}" y="${c[1]+20}" text-anchor="end">${sec?'Show outside':'Show section'}</text>`}
  HS=handles();HS.forEach((h,j)=>{const q=pr(h.v,...h.w);s+=`<circle class="hd${drag&&drag.j===j?' on':''}" data-j="${j}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="8"><title>${esc(h.t)}</title></circle>`});
  SV.innerHTML=s}
 const xy=e=>{const r=V.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 SV.addEventListener('click',e=>{if(e.target.classList.contains('tg')){sec=!sec;overlay()}});
 SV.addEventListener('pointerdown',e=>{const j=e.target.dataset&&e.target.dataset.j;if(j==null)return;e.preventDefault();SV.setPointerCapture(e.pointerId);drag={j:+j,h:HS[+j],i0:res.info,p0:P};overlay()});
 SV.addEventListener('pointermove',e=>{if(!drag)return;const q=un(drag.h.v,...xy(e)),st=e.shiftKey?1:5,ch=drag.h.f(q,drag.i0),o={};
  for(const k in ch)o[k]=k==='BA'?ch[k]:Math.round(ch[k]/st)*st;put({...P,...o})});
 const end=()=>{if(!drag)return;drag=null;fit();overlay();commit()};SV.addEventListener('pointerup',end);SV.addEventListener('pointercancel',end);
 const undo=()=>{if(hi>0){hi--;put(JSON.parse(hist[hi]));ub()}},redo=()=>{if(hi<hist.length-1){hi++;put(JSON.parse(hist[hi]));ub()}};
 $('#sfU').onclick=undo;$('#sfR').onclick=redo;$('#sfX').onclick=()=>dl.close();
 dl.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||/INPUT|SELECT/.test(document.activeElement.tagName))return;const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();undo()}else if(k==='y'||k==='z'&&e.shiftKey){e.preventDefault();redo()}});
 function openSofa(){for(const d of ['#npw','#npd'])if($(d).open)$(d).close();if(dl.open)return;const c=sofaOf();let p=c;if(!p)try{p=JSON.parse(localStorage.getItem('m3d2d-sofa')||'null')}catch(e){}
  if(!p)p={...SF.PRESETS.sofa3};$('#sf_name').value=(c&&(c.name||(M&&M.name||'').replace(/\.[^.]+$/,'')))||p.name||'';
  dl.showModal();if(!RR)init();layout();hist=[];hi=-1;put(p);commit();fit3();overlay();if(!raf)loop()}
 $('#npwSofa').onclick=openSofa;
 async function make(){const ok=$('#sfOk');ok.disabled=true;
  try{const name=$('#sf_name').value.trim()||'Sofa',r=SF.build({...P,name});await needEx('exporters/GLTFExporter.js');
   r.group.updateMatrixWorld(true);const k=new T.Matrix4().makeScale(.001,.001,.001),out=new T.Group();out.name=name;
   r.group.traverse(o=>{if(o.isMesh){const m=new T.Mesh(o.geometry.clone().applyMatrix4(k.clone().multiply(o.matrixWorld)),o.material);m.name=o.name;out.add(m)}});
   out.userData={sofa:{...r.p,name},kind:'sofa'};
   const b=await new Promise((rs,j)=>new T.GLTFExporter().parse(out,rs,j,{binary:true}));
   r.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
   try{localStorage.setItem('m3d2d-sofa',JSON.stringify({...r.p,name}))}catch(er){}
   const bad=r.checks.filter(c=>!c.ok);dl.close();
   PEND={unit:'m',up:'y',title:name,msg:'Built '+name+(bad.length?'. Check: '+bad.map(c=>c.t).join('; '):'')+'. To change it, click New product → Edit this sofa.'};
   await loadFile(new File([b],(name.replace(/[\\/:*?"<>|]+/g,'').trim()||'sofa')+'.glb'));return{name,p:r.p,info:r.info,checks:r.checks}}
  catch(er){toast('Could not build the sofa: '+(er&&er.message||er));throw er}finally{ok.disabled=false}}
 $('#sfF').onsubmit=e=>{e.preventDefault();make().catch(()=>{})};
 /* sketch pad: the person draws the sofa (or marks up a photo); Claude reads it with sofa_sketch */
 const KC=$('#skC'),kx=KC.getContext('2d'),KL=document.createElement('canvas');KL.width=KC.width;KL.height=KC.height;const kl=KL.getContext('2d'),KP=$('#sfKP'),KB=$('#sfKb');
 let kbg=null,kbgU='',ks=[],kcur=null,ker=false;
 const kd1=(st,a,b)=>{kl.globalCompositeOperation=st.er?'destination-out':'source-over';kl.strokeStyle='#18181b';kl.lineCap=kl.lineJoin='round';kl.lineWidth=st.er?30:1.8+3.4*(b[2]==null?.5:b[2]);kl.beginPath();kl.moveTo(a[0],a[1]);kl.lineTo(b[0],b[1]);kl.stroke()};
 const kcomp=()=>{kx.globalCompositeOperation='source-over';kx.fillStyle='#fff';kx.fillRect(0,0,KC.width,KC.height);if(kbg){const k=Math.min(KC.width/kbg.width,KC.height/kbg.height),w=kbg.width*k,hh=kbg.height*k;kx.drawImage(kbg,(KC.width-w)/2,(KC.height-hh)/2,w,hh)}kx.drawImage(KL,0,0)};
 const kredraw=()=>{kl.clearRect(0,0,KL.width,KL.height);for(const st of ks){const p=st.pts;if(p.length===1)kd1(st,p[0],[p[0][0]+.1,p[0][1],p[0][2]]);for(let i=1;i<p.length;i++)kd1(st,p[i-1],p[i])}kcomp()};
 const ksave=()=>{try{localStorage.setItem('m3d2d-sofa-sk',JSON.stringify({s:ks,bg:kbgU}))}catch(e){toast('The sketch is too large to keep after a reload.')}};
 const kat=e=>{const r=KC.getBoundingClientRect(),q=v=>Math.round(v*10)/10;return[q((e.clientX-r.left)*KC.width/r.width),q((e.clientY-r.top)*KC.height/r.height),e.pointerType==='pen'?Math.round(e.pressure*100)/100:.5]};
 KC.onpointerdown=e=>{if(e.button>0&&e.button!==5)return;e.preventDefault();KC.setPointerCapture(e.pointerId);kcur={er:ker||e.button===5,pts:[kat(e)]};ks.push(kcur);const p=kcur.pts[0];kd1(kcur,p,[p[0]+.1,p[1],p[2]]);kcomp()};
 KC.onpointermove=e=>{if(!kcur)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const ev of evs){const p=kat(ev),q=kcur.pts[kcur.pts.length-1];kcur.pts.push(p);kd1(kcur,q,p)}kcomp()};
 KC.onpointerup=KC.onpointercancel=()=>{if(kcur){kcur=null;ksave()}};
 const ktool=v=>{ker=v;$('#skPen').classList.toggle('on',!v);$('#skEr').classList.toggle('on',v);$('#skPen').setAttribute('aria-pressed',!v);$('#skEr').setAttribute('aria-pressed',v)};
 $('#skPen').onclick=()=>ktool(false);$('#skEr').onclick=()=>ktool(true);
 $('#skUn').onclick=()=>{ks.pop();kredraw();ksave()};
 $('#skCl').onclick=()=>{if((ks.length||kbg)&&!confirm('Clear the sketch?'))return;ks=[];kbg=null;kbgU='';kredraw();ksave()};
 $('#skS').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);kbgU=c.toDataURL('image/jpeg',.85);const b=new Image();b.onload=()=>{kbg=b;kcomp();ksave()};b.src=kbgU};
  im.onerror=()=>{URL.revokeObjectURL(u);toast('Could not read that image.')};im.src=u};
 const kshow=on=>{KP.hidden=!on;KP.parentElement.classList.toggle('k',on);KB.classList.toggle('on',on);KB.setAttribute('aria-pressed',on);try{localStorage.setItem('m3d2d-sofa-sko',on?'1':'')}catch(e){}};
 KB.onclick=()=>kshow(KP.hidden);
 try{const o=JSON.parse(localStorage.getItem('m3d2d-sofa-sk')||'null');if(o){ks=Array.isArray(o.s)?o.s:[];if(o.bg){kbgU=o.bg;const b=new Image();b.onload=()=>{kbg=b;kcomp()};b.src=o.bg}}if(localStorage.getItem('m3d2d-sofa-sko')==='1')kshow(true)}catch(e){}
 kredraw();
 const ksnap=()=>{const c=document.createElement('canvas');c.width=1200;c.height=900;const x=c.getContext('2d');x.drawImage(KC,0,0);return c.toDataURL('image/jpeg',.88).split(',')[1]};
 /* mark-up: red strokes over the views ("make this lower", a circle round the arm); stored as fractions of the views area */
 const MC=$('#sfM'),mx=MC.getContext('2d'),MB=$('#sfMk'),MT=$('#sfMT');let ms=[],mcur=null;
 const mdraw=()=>{const w=MC.width,hh=MC.height,d=devicePixelRatio||1;mx.clearRect(0,0,w,hh);mx.strokeStyle='#dc2626';mx.lineCap=mx.lineJoin='round';mx.lineWidth=3.2*d;
  for(const s of ms){mx.beginPath();s.forEach((p,i)=>i?mx.lineTo(p[0]*w,p[1]*hh):mx.moveTo(p[0]*w,p[1]*hh));if(s.length===1)mx.lineTo(s[0][0]*w+.5,s[0][1]*hh);mx.stroke()}};
 const msize=()=>{const d=devicePixelRatio||1,w=V.clientWidth,hh=V.clientHeight;if(!w||!hh)return;MC.width=Math.round(w*d);MC.height=Math.round(hh*d);mdraw()};
 const msave=()=>{try{localStorage.setItem('m3d2d-sofa-mk',JSON.stringify(ms))}catch(e){}};
 const mat=e=>{const r=MC.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*1e4)/1e4,Math.round((e.clientY-r.top)/r.height*1e4)/1e4]};
 MC.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();e.stopPropagation();MC.setPointerCapture(e.pointerId);mcur=[mat(e)];ms.push(mcur);mdraw()};
 MC.onpointermove=e=>{if(!mcur)return;e.stopPropagation();for(const ev of(e.getCoalescedEvents?e.getCoalescedEvents():[e]))mcur.push(mat(ev));mdraw()};
 MC.onpointerup=MC.onpointercancel=()=>{if(mcur){mcur=null;msave()}};
 MC.onwheel=e=>e.preventDefault();
 const mmode=on=>{V.classList.toggle('mk',on);MT.hidden=!on;MB.classList.toggle('on',on);MB.setAttribute('aria-pressed',on)};
 MB.onclick=()=>mmode(!V.classList.contains('mk'));$('#mkX').onclick=()=>mmode(false);
 $('#mkUn').onclick=()=>{ms.pop();mdraw();msave()};$('#mkCl').onclick=()=>{ms=[];mdraw();msave()};
 try{const o=JSON.parse(localStorage.getItem('m3d2d-sofa-mk')||'[]');if(Array.isArray(o))ms=o}catch(e){}
 new ResizeObserver(msize).observe(V);
 /* Claude bridge: the sofa-designer connector (a small MCP server on this computer, port 5191) sends tool calls
    from the Claude app; this page runs them on the designer and answers with numbers and a picture of the views */
 const LOC=location.port==='5191',BR=LOC?location.origin:'http://127.0.0.1:5191',PID=Math.random().toString(36).slice(2,10),AI=$('#sfAI');let es=null,fails=0,again=0;
 const bst=(t,on)=>{AI.textContent=t;AI.classList.toggle('on',!!on)};
 const SVGCSS="text{font:11.5px Arial,sans-serif;fill:#3f3f46}path{fill:none}.cf{fill:none;stroke:#e4e4e7}.vt{font-size:12.5px;font-weight:600;fill:#52525b}.fl{stroke:#a1a1aa;stroke-dasharray:3 4}.ex{stroke:#a1a1aa;stroke-width:.8}.dm{stroke:#52525b;stroke-width:1}";
 async function snap(){const w=V.clientWidth,h=V.clientHeight,k=Math.min(1,1400/w),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);renderAll();x.drawImage(C,0,0,c.width,c.height);
  try{const g=SV.cloneNode(true);g.setAttribute('xmlns','http://www.w3.org/2000/svg');g.setAttribute('width',w);g.setAttribute('height',h);g.querySelectorAll('.hd,.tg').forEach(e=>e.remove());
   const st=document.createElementNS('http://www.w3.org/2000/svg','style');st.textContent=SVGCSS;g.prepend(st);
   const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(g));await im.decode();x.drawImage(im,0,0,c.width,c.height)}catch(e){}
  if(ms.length)x.drawImage(MC,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.86).split(',')[1]}
 const report=(want)=>{const i=res.info,diff=[];if(want)for(const k in want)if(k in SF.BASE&&want[k]!==P[k])diff.push(`${k}: asked ${want[k]}, used ${P[k]}`);
  return JSON.stringify({name:$('#sf_name').value||'',settings:Object.fromEntries(Object.keys(SF.BASE).map(k=>[k,P[k]])),
   derived:{seatDepth:i.SD,seatWidthPerSeat:i.seatW,insideWidth:i.IW,chaiseSeatDepth:i.chaiseSD,armAboveSeat:i.armOver,backAboveSeat:i.backOver},
   checks:res.checks.map(c=>(c.ok?'OK  ':'FIX ')+c.t),adjusted:diff.length?diff:undefined,
   markup:ms.length?'The person drew red marks over the views (see the picture). Read them as the changes they want: a circle points at a part, an arrow shows a direction, written numbers are sizes. The marks stay where they were drawn until the person clears them, so after you change the design they may no longer line up.':undefined,
   picture:'Side = section through a seat (front to the right); Front; Plan (front at the bottom); 3D. Sizes in mm.'},null,1)};
 async function tool(name,a){
  if(name==='sofa_design'||name==='sofa_current'){openSofa();
   if(name==='sofa_design'){const base=a.start&&a.start!=='current'&&SF.PRESETS[a.start]?{...SF.PRESETS[a.start]}:{...P},want={};
    for(const k in a)if(k in SF.BASE)want[k]=a[k];if(a.name)$('#sf_name').value=String(a.name).slice(0,80);
    put({...base,...want});commit();if(a.start&&a.start!=='current')fit3();overlay();
    return{text:report(want),image:await snap(),mime:'image/jpeg'}}
   return{text:report(),image:await snap(),mime:'image/jpeg'}}
  if(name==='sofa_sketch'){openSofa();if(!ks.some(s=>!s.er)&&!kbg&&ms.length)return{text:'The sketch pad is empty, but the person drew red marks over the design views. Here is the design with their marks:\n'+report(),image:await snap(),mime:'image/jpeg'};
   if(!ks.some(s=>!s.er)&&!kbg){kshow(true);return{text:'The sketch pad is empty. It is now open next to the views: ask the person to draw the sofa there (or add a photo with the Photo button), then call sofa_sketch again.'}}
   return{text:'The person\'s hand sketch from the sketch pad in the sofa designer'+(kbg?', drawn over a photo they added':'')+'. There is no scale unless sizes are written on it.',image:ksnap(),mime:'image/jpeg'}}
  if(name==='sofa_make_drawing'){openSofa();if(a.name)$('#sf_name').value=String(a.name).slice(0,80);
   const r=await make(),bad=r.checks.filter(c=>!c.ok);
   return{text:`Built "${r.name}": ${r.p.W} × ${r.p.D} × ${r.p.H} mm (W × D × H). The 3D model and the dimensioned drawing are open in the converter; the person can export PDF, DXF or SVG or save it to the library.`+(bad.length?' Comfort checks to review: '+bad.map(c=>c.t).join('; ')+'.':'')}}
  if(name.startsWith('render_')&&window.srTool)return window.srTool(name,a);
  return{error:'This page does not know the tool '+name}}
 function bridge(on){clearTimeout(again);if(es){es.close();es=null}try{localStorage.setItem('m3d2d-claude',on?'1':'')}catch(e){}
  if(!on){bst('Connect Claude');return}
  bst('Connecting…');fails=0;es=new EventSource(BR+'/bridge/events?page='+PID);
  es.onopen=()=>{fails=0;bst('Claude connected',true)};
  es.onerror=()=>{if(++fails>=3||es.readyState===2){es.close();es=null;bst('Waiting for the Claude app…');again=setTimeout(()=>{if(!es)bridge(true)},8000)}else bst('Reconnecting…')};
  es.onmessage=async ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}let out;try{out=await tool(m.name,m.args||{})}catch(er){out={error:String(er&&er.message||er)}}
   fetch(BR+'/bridge/result',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({page:PID,id:m.id,...out})}).catch(()=>{})}}
 AI.onclick=()=>{if(es&&AI.classList.contains('on')){bridge(false);toast('Claude disconnected')}else bridge(true)};
 const toFront=window.brFront=()=>{if(es&&AI.classList.contains('on'))fetch(BR+'/bridge/focus',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({page:PID})}).catch(()=>{})};
 addEventListener('focus',toFront);
 try{if(LOC||localStorage.getItem('m3d2d-claude')==='1')bridge(true)}catch(e){}

 }}
/* ---------- closed skin for torn AI meshes ---------- */
/* P: positions, I: indices (null = none) of a torn surface -> closed skin {pos, idx}. N = cells along the longest side */
function solidSkin(P,I,N,passes){
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){const x=i%3;if(P[i]<lo[x])lo[x]=P[i];if(P[i]>hi[x])hi[x]=P[i]}
 const h=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/N,pad=4,O=lo.map(v=>v-pad*h),nx=Math.ceil((hi[0]-lo[0])/h)+2*pad,ny=Math.ceil((hi[1]-lo[1])/h)+2*pad,nz=Math.ceil((hi[2]-lo[2])/h)+2*pad,sy=nx,sz=nx*ny,T=sz*nz;
 /* 1. mark the cells the surface goes through, keeping the middle of the surface inside each */
 const g=new Uint8Array(T),slot=new Int32Array(T).fill(-1);let S=new Float32Array(4e6),ns=0;
 const n=I?I.length:P.length/3;
 for(let i=0;i<n;i+=3){const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,c=(I?I[i+2]:i+2)*3;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],l=Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(ux-vx,uy-vy,uz-vz)),k=Math.max(1,Math.ceil(l/(h*.5)));
  for(let s=0;s<=k;s++)for(let t=0;t<=k-s;t++){const x=P[a]+(ux*s+vx*t)/k,y=P[a+1]+(uy*s+vy*t)/k,z=P[a+2]+(uz*s+vz*t)/k,q=((x-O[0])/h|0)+((y-O[1])/h|0)*sy+((z-O[2])/h|0)*sz;
   let e=slot[q];if(e<0){e=slot[q]=ns++;g[q]=1;if(ns*4>=S.length){const w=new Float32Array(S.length*2);w.set(S);S=w}}e*=4;S[e]+=x;S[e+1]+=y;S[e+2]+=z;S[e+3]++}}
 /* 2. grow by one cell to close the tears, flood from outside, shrink back */
 const D=[1,-1,sy,-sy,sz,-sz],grow=(a,v,w)=>{const o=a.slice();for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1,i=1+y*sy+z*sz;x<nx-1;x++,i++)if(a[i]===v)for(const d of D)o[i+d]=w;return o};
 let c=g;for(let p=0;p<passes;p++)c=grow(c,1,1);
 const out=new Uint8Array(T),st=new Int32Array(T);let top=0;st[top++]=0;out[0]=1;
 while(top){const i=st[--top],x=i%nx,y=(i/sy|0)%ny,z=i/sz|0;const go=j=>{if(!out[j]&&!c[j]){out[j]=1;st[top++]=j}};if(x)go(i-1);if(x<nx-1)go(i+1);if(y)go(i-sy);if(y<ny-1)go(i+sy);if(z)go(i-sz);if(z<nz-1)go(i+sz)}
 let o=out;for(let p=0;p<passes;p++)o=grow(o,1,1);
 for(let i=0;i<T;i++)if(g[i])o[i]=0;      // 0 = solid
 /* loose crumbs away: keep pieces of at least 0.2 % of the solid */
 const lab=new Int32Array(T),siz=[0];let tot=0;for(let i=0;i<T;i++)if(!o[i]&&!lab[i]){const L=siz.length;let m=0;top=0;st[top++]=i;lab[i]=L;while(top){const j=st[--top];m++;for(const d of D){const k=j+d;if(!o[k]&&!lab[k]){lab[k]=L;st[top++]=k}}}siz.push(m);tot+=m}
 for(let i=0;i<T;i++)if(lab[i]&&siz[lab[i]]<tot*.002)o[i]=1;
 /* 3. skin between solid and empty (surface nets) */
 const vi=new Int32Array(T).fill(-1),pos=[],idx=[],sd=i=>o[i]?0:1;
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0,i=y*sy+z*sz;x<nx-1;x++,i++){let m=0,cx=0,cy=0,cz=0,e=0;for(let k=0;k<8;k++)if(sd(i+(k&1)+(k>>1&1)*sy+(k>>2)*sz))m|=1<<k;if(!m||m===255)continue;
  for(let k=0;k<8;k++)for(let b=0;b<3;b++){const j=k|1<<b;if(j===k)continue;if((m>>k&1)!==(m>>j&1)){cx+=(k&1)+(b===0?.5:0);cy+=(k>>1&1)+(b===1?.5:0);cz+=(k>>2)+(b===2?.5:0);e++}}
  vi[i]=pos.length/3;pos.push(O[0]+(x+.5+cx/e)*h,O[1]+(y+.5+cy/e)*h,O[2]+(z+.5+cz/e)*h)}
 const quad=(a,b,c,d,f)=>f?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1,i=1+y*sy+z*sz;x<nx-1;x++,i++){const s=sd(i);
  if(s!==sd(i+1))quad(vi[i-sy-sz],vi[i-sz],vi[i],vi[i-sy],s);if(s!==sd(i+sy))quad(vi[i-1-sz],vi[i-1],vi[i],vi[i-sz],s);if(s!==sd(i+sz))quad(vi[i-1-sy],vi[i-sy],vi[i],vi[i-1],s)}
 /* 4. pull the skin onto the real surface, then smooth without shrinking (Taubin) */
 const p=Float32Array.from(pos),m=p.length/3,near=new Float32Array(m*3),has=new Uint8Array(m);
 const snap=()=>{for(let j=0;j<m;j++){const X=(p[j*3]-O[0])/h|0,Y=(p[j*3+1]-O[1])/h|0,Z=(p[j*3+2]-O[2])/h|0;let a=0,b=0,c2=0,w=0;
   for(let z=-1;z<2;z++)for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const e=slot[X+x+(Y+y)*sy+(Z+z)*sz];if(e<0)continue;const n1=S[e*4+3],qx=S[e*4]/n1,qy=S[e*4+1]/n1,qz=S[e*4+2]/n1,d=((qx-p[j*3])**2+(qy-p[j*3+1])**2+(qz-p[j*3+2])**2)/(h*h),k=Math.exp(-d*2);a+=qx*k;b+=qy*k;c2+=qz*k;w+=k}
   if(w>1e-3){has[j]=1;p[j*3]=a/w;p[j*3+1]=b/w;p[j*3+2]=c2/w}}};
 const d=new Float32Array(m*3),ct=new Uint16Array(m),sm=r0=>{for(let r=0;r<r0;r++){const w=r%2?-.53:.5;d.fill(0);ct.fill(0);for(let i=0;i<idx.length;i+=3)for(let e=0;e<3;e++){const a=idx[i+e],b=idx[i+(e+1)%3];for(let x=0;x<3;x++)d[a*3+x]+=p[b*3+x]-p[a*3+x];ct[a]++}for(let j=0;j<m;j++)if(ct[j])for(let x=0;x<3;x++)p[j*3+x]+=w*d[j*3+x]/ct[j]}};
 sm(6);snap();sm(20);
 /* small dents left by the tears would show as dots on the drawing: find the short, isolated creases and flatten just those spots */
 const F=idx.length/3,fn=new Float32Array(F*3),dent=()=>{for(let t=0;t<F;t++){const a=idx[t*3]*3,b=idx[t*3+1]*3,c=idx[t*3+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;fn[t*3]=x/l;fn[t*3+1]=y/l;fn[t*3+2]=z/l}
  const E=new Map(),up=new Int32Array(m).fill(-1),fi=x=>{while(up[x]!==x)x=up[x]=up[up[x]];return x};
  for(let t=0;t<F;t++)for(let e=0;e<3;e++){const a=idx[t*3+e],b=idx[t*3+(e+1)%3],k=a<b?a*m+b:b*m+a,q=E.get(k);if(q===undefined){E.set(k,t);continue}if(fn[t*3]*fn[q*3]+fn[t*3+1]*fn[q*3+1]+fn[t*3+2]*fn[q*3+2]>.9)continue;if(up[a]<0)up[a]=a;if(up[b]<0)up[b]=b;const x=fi(a),y=fi(b);if(x!==y)up[x]=y}
  const bx=new Map();for(let j=0;j<m;j++)if(up[j]>=0){const r=fi(j);let q=bx.get(r);if(!q)bx.set(r,q=[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let x=0;x<3;x++){const v=p[j*3+x];if(v<q[x])q[x]=v;if(v>q[x+3])q[x+3]=v}}
  let on=new Uint8Array(m),any=0;for(let j=0;j<m;j++)if(up[j]>=0){const q=bx.get(fi(j));if(q[1]>lo[1]+4*h&&Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2])<9*h){on[j]=1;any++}}
  for(let r=0;r<3;r++){const z=on.slice();for(let t=0;t<F;t++){const a=idx[t*3],b=idx[t*3+1],c=idx[t*3+2];if(on[a]||on[b]||on[c])z[a]=z[b]=z[c]=1}on=z}
  for(let r=0;r<40;r++){d.fill(0);ct.fill(0);for(let i=0;i<idx.length;i+=3)for(let e=0;e<3;e++){const a=idx[i+e];if(!on[a])continue;const b=idx[i+(e+1)%3];for(let x=0;x<3;x++)d[a*3+x]+=p[b*3+x]-p[a*3+x];ct[a]++}for(let j=0;j<m;j++)if(ct[j])for(let x=0;x<3;x++)p[j*3+x]+=.5*d[j*3+x]/ct[j]}
  return any};
 for(let r=0;r<3&&dent();r++);
 return{pos:p,idx:Uint32Array.from(idx)}}
/* ---------- Sketch & render: sketch → realistic picture from the image AI on this computer → sketch over it → render again ---------- */
{const dl=$('#srd');if(dl){
 const LOC=location.protocol==='http:'&&/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&location.port!=='5193',BR=LOC?location.origin:'http://127.0.0.1:5191',C=$('#srC'),cx=C.getContext('2d'),L=document.createElement('canvas');L.width=C.width;L.height=C.height;const lx=L.getContext('2d');
 let st=[],redo=[],cur=null,pw=4,er=false,line=false,photo=null,base=null,hist=[],sel=-1,busy=false,cv='front',sk={},slot={},phase='',mdl=null,halt=false,cuts=false,net=/\.vercel\.app$/.test(location.hostname)?'ask':'',ab=null,dirty=false;
 const VW={front:'Front',left:'Left side',right:'Right side',top:'Top',back:'Back'},VP={front:'front view',left:'side view from the left, profile',right:'side view from the right, profile',top:'top view, seen straight from above',back:'back view, rear of the product'},M3=['front','left','back','right'];
 const seg=(s,a,b)=>{lx.globalCompositeOperation=s.er?'destination-out':'source-over';lx.strokeStyle='#111';lx.lineCap=lx.lineJoin='round';lx.lineWidth=s.er?s.w*6:s.w*(.45+.9*(b[2]==null?.5:b[2]));lx.beginPath();lx.moveTo(a[0],a[1]);lx.lineTo(b[0],b[1]);lx.stroke()};
 const one=s=>{const p=s.pts;if(p.length===1)seg(s,p[0],[p[0][0]+.1,p[0][1],p[0][2]]);for(let i=1;i<p.length;i++)seg(s,p[i-1],p[i])};
 const fitImg=(x,im,a)=>{if(!im)return;const k=Math.min(C.width/im.width,C.height/im.height),w=im.width*k,h=im.height*k;x.globalAlpha=a;x.drawImage(im,(C.width-w)/2,(C.height-h)/2,w,h);x.globalAlpha=1};
 const comp=()=>{cx.fillStyle='#fff';cx.fillRect(0,0,C.width,C.height);if(base)fitImg(cx,base,1);else fitImg(cx,photo,$('#srOp').value/100);cx.drawImage(L,0,0)};
 const redraw=()=>{lx.clearRect(0,0,L.width,L.height);for(const s of st)one(s);comp()};
 const at=e=>{const r=C.getBoundingClientRect();return[(e.clientX-r.left)*C.width/r.width,(e.clientY-r.top)*C.height/r.height,e.pointerType==='pen'?e.pressure:.5]};
 const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
 const save=()=>{try{sk[cv]=st;localStorage.setItem('m3d2d-sr',JSON.stringify({st,base:base?base.src:'',hist:hist.slice(-8),sel,p:$('#srP').value,n:$('#sr_name').value,cv,sk,slot,dim:['w','d','h','s'].map(k=>$('#sr3'+k).value)}))}catch(e){try{hist=hist.slice(-3);localStorage.setItem('m3d2d-sr',JSON.stringify({st,base:base?base.src:'',hist,sel:Math.min(sel,hist.length-1),p:$('#srP').value,n:$('#sr_name').value,cv,sk,slot}))}catch(e2){}}};
 C.onpointerdown=e=>{if(e.button>0&&e.button!==5)return;e.preventDefault();C.setPointerCapture(e.pointerId);const p=at(e);cur={er:er||e.button===5,w:pw,line:line||e.shiftKey,pts:[p],sm:p};st.push(cur);redo=[];if(!cur.line){seg(cur,p,[p[0]+.1,p[1],p[2]]);comp()}};
 C.onpointermove=e=>{if(!cur)return;
  if(cur.line){cur.pts=[cur.pts[0],at(e)];redraw();return}
  for(const ev of(e.getCoalescedEvents?e.getCoalescedEvents():[e])){const r=at(ev);cur.raw=r;const q=cur.sm,p=[q[0]+(r[0]-q[0])*.45,q[1]+(r[1]-q[1])*.45,r[2]];cur.sm=p;const a=cur.pts[cur.pts.length-1];if(Math.hypot(p[0]-a[0],p[1]-a[1])<.8)continue;cur.pts.push(p.map(v=>Math.round(v*10)/10));seg(cur,a,p)}comp()};
 C.onpointerup=C.onpointercancel=()=>{if(cur){const r=cur.raw;if(r&&!cur.line){const a=cur.pts[cur.pts.length-1];cur.pts.push(r.map(v=>Math.round(v*10)/10));seg(cur,a,r);comp()}delete cur.sm;delete cur.raw;cur=null;dirty=true;save()}};
 const tog=(b,on)=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)};
 for(const b of dl.querySelectorAll('[data-pw]'))b.onclick=()=>{pw=+b.dataset.pw;er=false;tog($('#srEr'),false);for(const o of dl.querySelectorAll('[data-pw]'))o.classList.toggle('on',o===b)};
 $('#srEr').onclick=()=>{er=!er;tog($('#srEr'),er)};$('#srLn').onclick=()=>{line=!line;tog($('#srLn'),line)};
 const undo=()=>{if(st.length){redo.push(st.pop());redraw();save()}},again=()=>{if(redo.length){st.push(redo.pop());redraw();save()}};
 $('#srUn').onclick=undo;$('#srRe').onclick=again;
 dl.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;const k=e.key.toLowerCase();if(k==='z'&&!e.shiftKey){e.preventDefault();undo()}else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();again()}});
 $('#srCl').onclick=()=>{if(st.length&&!confirm('Clear the lines you drew?'))return;st=[];redo=[];redraw();save()};
 $('#srPh').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);try{const p0=await img(u);if(base)setBase(null);if(st.length&&confirm('Clear the lines already on the pad?')){st=[];redo=[];redraw()}photo=await img(jpg(p0,1600));dirty=true;$('#srOpL').hidden=$('#srTrL').hidden=false;$('#srTr').checked=false;mode();comp()}catch(x){toast('Could not read that image.')}finally{URL.revokeObjectURL(u)}};
 $('#srOp').oninput=comp;
 const mode=()=>{$('#srDL').hidden=!base;$('#srNew').hidden=!base;$('#srMode').textContent=base?'Drawing on a picture: draw the changes (a new arm shape, a lower back, a different leg) in black. Render again to apply them.':photo&&!$('#srTr').checked?'Render keeps this photo as the front view and makes the other sides from it. Lines you draw on it are changes to the product.':'Sketch the product. Lines are smoothed; hold Shift for a straight line.'};
 const setBase=im=>{base=im;mode();redraw();save()};
 $('#srNew').onclick=()=>{if(st.length&&!confirm('Start a new sketch? The lines on this render are cleared.'))return;st=[];redo=[];setBase(null)};
 /* results */
 const show=i=>{sel=i;const r=hist[i];$('#srI').src=r?r.src:'';$('#srI').hidden=!r;$('#srE').hidden=!!r;$('#srOv').disabled=$('#srDl').disabled=!r;
  $('#srH').innerHTML=hist.map((h,k)=>`<span class="srt"><button type="button" class="${k===i?'on':''}" data-k="${k}" aria-label="Render ${k+1}"><img src="${h.src}" alt=""></button><button type="button" class="srtx" data-x="${k}" aria-label="Delete render ${k+1}" title="Delete">×</button></span>`).join('');};
 /* deleting a picture also empties the boxes that show it, and the AI sides made from it */
 $('#srAllX').onclick=()=>{if(busy){toast('Wait until the render has finished, or stop it.');return}if(!confirm('Delete all pictures, the views and the sketch? This cannot be undone.'))return;
  st=[];redo=[];sk={};slot={};hist=[];mdl=null;photo=null;dirty=false;$('#srOpL').hidden=$('#srTrL').hidden=true;$('#srTr').checked=false;$('#srP').value=$('#sr_name').value='';for(const k of 'wdhs')$('#sr3'+k).value='';est();cv='front';$('#srV').value=cv;setBase(null);slots();show(-1);save();toast('Cleared. Ready for a new product.')};
 $('#srH').onclick=e=>{const x=e.target.closest('[data-x]');if(x){if(busy){toast('Wait until the render has finished, or stop it.');return}const k=+x.dataset.x,s=hist[k].src;hist.splice(k,1);if(slot.front&&slot.front.src===s)for(const v in slot)if(slot[v].auto)delete slot[v];for(const v in slot)if(slot[v].src===s)delete slot[v];slots();show(sel>k?sel-1:Math.min(sel,hist.length-1));save();return}
  const b=e.target.closest('[data-k]');if(b){show(+b.dataset.k);save()}};
 $('#srOv').onclick=async()=>{const r=hist[sel];if(!r)return;if(st.length&&!confirm('Sketch over this render? The current lines are cleared.'))return;st=[];redo=[];photo=null;$('#srOpL').hidden=true;setBase(await img(r.src))};
 $('#srDl').onclick=()=>{const r=hist[sel];if(!r)return;const a=document.createElement('a');a.href=r.src;a.download=($('#sr_name').value.trim()||'render').replace(/[\\/:*?"<>|]+/g,'-')+'-'+(sel+1)+'.png';a.click()};
 for(const id of ['#srP','#sr_name'])$(id).onchange=save;
 /* the image AI on this computer, through the sofa-designer connector */
 const stat=(t,k)=>{const s=$('#srSt');s.textContent=t;s.className='srst '+(k||'')};
 /* leaving the page loses the render that is under way */
 addEventListener('beforeunload',e=>{if(busy&&!ask){e.preventDefault();e.returnValue=''}});
 /* Claude listening in the chat: it calls render_wait every few seconds; Render then asks Claude instead of the AI on this computer */
 const NOC='Waiting for Claude: open the Claude app and type “nối lại”';let heard=0,ask=null,hT=0,bT=0,lost=0,inst=true;const claude=()=>LOC&&!net&&Date.now()-heard<20000;
 /* no image AI on this computer: everything goes to Claude, and a request simply waits until Claude hears it */
 const viaC=()=>LOC&&!net&&(claude()||!inst);
 const lab=()=>{$('#srAllT').textContent=(viaC()?'Also make both sides, the back and the top (':'Also make both sides and the top (')+(viaC()?'by Claude, 2 to 3 minutes; the picture is sent to Rayon':net==='on'?'about a minute':'about 8 minutes on this computer, keep this page open')+')'};
 const fresh=()=>{if(busy||!dl.open)lab();else check()};
 const heardNow=t=>{const was=claude();heard=t||Date.now();if(!was)fresh();clearTimeout(hT);hT=setTimeout(fresh,20500);if(!t)try{localStorage.setItem('m3d2d-heard',heard)}catch(e){}};
 /* calls go to the page used last: while this screen is open and visible, and Claude is not heard, or while pictures are awaited here, say that it is this one */
 setInterval(()=>{if(LOC&&dl.open&&(ask||!document.hidden&&!claude())&&window.brFront)window.brFront()},1000);
 /* only the tab used last gets the call: it tells the other open tabs */
 addEventListener('storage',e=>{if(e.key==='m3d2d-heard'&&+e.newValue)heardNow(+e.newValue)});
 const seek=async(b,t)=>{if(!LOC||net||viaC())return;busy=true;b.disabled=true;b.textContent='Looking for Claude…';for(let i=0;i<24&&!claude();i++)await new Promise(r=>setTimeout(r,250));busy=false;b.disabled=false;b.textContent=t};
 /* the same picture cannot be two views of a product */
 const dup=(src,v)=>hist.some(h=>h.src===src&&h.v!==v)||Object.keys(slot).some(k=>k!==v&&slot[k].src===src);
 /* only: views to make from the front that is there, whatever is on the pad */
 async function askClaude(asIs,only){if(window.brFront)window.brFront();const v0=cv,all=v0==='front'&&$('#srAll').checked;if(only)asIs=true;else if(asIs)put1(v0,jpg(photo,1600));else dirty=true;
  const need=new Set(only||[...(asIs?[]:[v0]),...(all?['left','right','top','back'].filter(v=>!slot[v]||slot[v].auto||dup(slot[v].src,v)):[])]);if(!need.size){toast('All views are there already. Remove one with × to make it again.');return}
  busy=true;$('#srGo').disabled=$('#sr3Go').disabled=true;$('#srStop').hidden=false;if(!asIs)$('#srBox').classList.add('busy');stat('Claude is rendering','ok');let t0=Date.now(),got=claude();
  const show1=()=>{if(!got&&claude()){got=true;t0=Date.now()}if(!got&&Date.now()-t0>15000)stat(NOC,'no');else stat('Claude is rendering','ok');$('#srGo').textContent=(got?'Claude is rendering… ':'Sent, waiting for Claude… ')+(s=>s<60?s+' s':Math.floor(s/60)+' min '+s%60+' s')(Math.round((Date.now()-t0)/1000))};show1();
  const msg=await new Promise(done=>{ask={id:Math.random().toString(36).slice(2,10),need,done,front:!!only};ask.tick=setInterval(()=>{show1();if(Date.now()-t0>(got?360000:1800000))done('Claude has not answered. Check the chat, or press Render again.')},1000)});
  clearInterval(ask.tick);ask=null;busy=false;$('#srGo').disabled=$('#sr3Go').disabled=false;$('#srGo').textContent='Render';$('#srStop').hidden=true;$('#srBox').classList.remove('busy');toast(msg);check()}
 async function makeView(v){if(busy)return;if(!slot.front){toast('Render the front view first.');return}
  if(!LOC||net){toast('Open http://127.0.0.1:5191 on the design computer to make this view, or draw it.');return}
  return askClaude(true,[v])}
 async function check(){if(net)try{const a=await(await fetch('/api/views',{cache:'no-store'})).json();net=a.admin?'on':'ask'}catch(e){net='ask'}
  lab();
  try{const r=await(await fetch(BR+'/bridge/render/status',{cache:'no-store'})).json();
   cuts=!!r.cuts;inst=!!r.installed;lab();$('#sr3Go').disabled=busy||!(r.has3d||viaC());$('#sr3N').textContent=viaC()?'Built by Claude part by part from the views, with real sizes. Enter one size if you know it.':r.has3d?'Uses the shape already worked out for the views, or takes about 7 minutes. The model opens in the converter, sized to the measurements above, ready for the 2D drawing.':'The 3D model AI is not installed on this computer.';
   clearTimeout(bT);if(r.busy&&!busy)bT=setTimeout(()=>{if(dl.open&&!busy)check()},8000);
   if(ask)return r;if(claude()){lost=0;stat('Claude is ready to render','ok')}else if(net==='on')stat('Rendering online','ok');else if(!r.installed){if(!lost)lost=Date.now();if(Date.now()-lost<15000){stat('Connecting to Claude…','');bT=setTimeout(()=>{if(dl.open&&!busy)check()},3000)}else stat(NOC,'no')}else if(r.busy&&!busy)stat('Image AI is still finishing an earlier render','no');else if(r.running)stat('Image AI ready'+(r.last?' · about '+Math.round(r.last/1000)+' s a render':''),'ok');else stat('Image AI starts with the first render (about a minute)','ok');return r}
  catch(e){$('#sr3Go').disabled=true;if(net==='on')stat('Rendering online','ok');else stat(LOC?'The connector is not running':net?'Sign in as admin (top of the page) to render online':'Rendering works at http://127.0.0.1:5191 on the design computer','no');return null}}
 /* online: one picture per call, admin only; without credit on the account the next render goes to the AI on this computer */
 const jpg=(im,max)=>{const w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(w0,h0)),o=document.createElement('canvas');o.width=Math.round(w0*k);o.height=Math.round(h0*k);const y=o.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,o.width,o.height);y.drawImage(im,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.9)};
 async function online(view,image,v){const r=await fetch('/api/views',{method:'POST',signal:ab&&ab.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({view,image,prompt:[$('#srP').value.trim(),v&&v!=='front'?VP[v]:''].filter(Boolean).join(', ')})});
  if(!r.ok){const j=await r.json().catch(()=>({}));if(j.code==='card')net='';throw Object.assign(new Error((j.error||'Online rendering failed')+(j.code==='card'?' Press Render again to use the AI on this computer.':'')),{ai:1})}
  const u=URL.createObjectURL(await r.blob());try{return jpg(await img(u),1024)}finally{URL.revokeObjectURL(u)}}
 async function others2(){for(const v in slot)if(slot[v].auto)delete slot[v];slots();$('#srStop').hidden=false;const fi=hist.length-1,front=jpg(await img(slot.front.src),1024),todo=['left','right','top'].filter(v=>!slot[v]);let n=0,er=null;
  phase='Sides and top (0 of '+todo.length+')…';stat('Making the sides and top','ok');
  await Promise.all(todo.map(async v=>{try{const s=await online(v,front);put1(v,s,undefined,1);phase='Sides and top ('+(++n)+' of '+todo.length+')…'}catch(e){er=er||e}}));
  if(hist[fi]){show(fi);save()}
  if(halt)toast('Stopped. The views made so far are kept.');else if(er)toast(er.message);else toast('Front, both sides and top are ready');check()}
 const ink=()=>st.reduce((n,s)=>{if(!s.er)for(let i=1;i<s.pts.length;i++)n+=Math.hypot(s.pts[i][0]-s.pts[i-1][0],s.pts[i][1]-s.pts[i-1][1]);return n},0);
 const dropPhoto=()=>{photo=null;$('#srOpL').hidden=$('#srTrL').hidden=true};
 $('#srTr').onchange=()=>{dirty=true;mode()};
 async function go(){if(busy)return;
  /* pressed right after the page opened: give Claude a few seconds to be heard before using the slow AI on this computer */
  await seek($('#srGo'),'Render');
  /* a photo on the pad is the product. Lines on it are changes to it, a stray mark is ignored; only "Render my lines only" drops the photo */
  const keepPh=photo&&!base&&!$('#srTr').checked;if(keepPh&&ink()>=60){setBase(photo);dropPhoto()}
  const asIs=keepPh&&!base;
  /* another view asked for with nothing new for it on the pad: make it from the front */
  if(cv!=='front'&&slot.front&&!base&&(asIs?dup(jpg(photo,1600),cv):ink()<60)){makeView(cv);return}
  if(!base&&!asIs&&st.length&&ink()<60){toast('There is only a small mark on the pad. Draw the product, or add a photo with Trace photo.');return}if(!st.some(s=>!s.er)&&!base&&!asIs){toast('Draw the product first, or add a photo.');return}
  if(viaC())return askClaude(asIs);
  const W=512,H=344,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
  if(base){const k=Math.min(C.width/base.width,C.height/base.height),w=base.width*k,h=base.height*k;x.drawImage(base,(C.width-w)/2*W/C.width,(C.height-h)/2*H/C.height,w*W/C.width,h*H/C.height)}
  /* over a render: send the render alone, the new lines alone, and a soft mask round each new line (only that area is repainted) */
  let extra={};
  if(base){const ln=document.createElement('canvas');ln.width=W;ln.height=H;const lc=ln.getContext('2d');lc.fillStyle='#fff';lc.fillRect(0,0,W,H);lc.drawImage(L,0,0,W,H);
   const mk=document.createElement('canvas');mk.width=W;mk.height=H;const mc=mk.getContext('2d');mc.fillStyle='#000';mc.fillRect(0,0,W,H);mc.filter='blur(8px)';mc.fillStyle='#fff';let any=false;
   for(const s of st){if(s.er||!s.pts.length)continue;any=true;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of s.pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
    const pad=C.width*.07;mc.fillRect((x0-pad)*W/C.width,(y0-pad)*H/C.height,(x1-x0+2*pad)*W/C.width,(y1-y0+2*pad)*H/C.height)}
   if(any)extra={lines:ln.toDataURL('image/png').split(',')[1],mask:mk.toDataURL('image/png').split(',')[1]}}
  else x.drawImage(L,0,0,W,H);
  busy=true;$('#srGo').disabled=$('#sr3Go').disabled=true;$('#srBox').classList.add('busy');const t0=Date.now(),tick=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000);$('#srGo').textContent=phase+' '+(s<60?s+' s':Math.floor(s/60)+' min '+s%60+' s')},1000);phase='Rendering…';halt=false;ab=new AbortController();$('#srGo').textContent=phase;
  try{
   /* a photo with nothing drawn on it is the front view as it is: no repainting */
   if(asIs){const k=Math.min(1,1024/Math.max(photo.width,photo.height)),o=document.createElement('canvas');o.width=Math.round(photo.width*k);o.height=Math.round(photo.height*k);const y=o.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,o.width,o.height);y.drawImage(photo,0,0,o.width,o.height);
    put1(cv,o.toDataURL('image/jpeg',.9));$('#srBox').classList.remove('busy');if(cv==='front'&&$('#srAll').checked)await(net==='on'?others2():others());return}
   if(net==='on'){const o=document.createElement('canvas');o.width=C.width;o.height=C.height;const y=o.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,o.width,o.height);if(base)fitImg(y,base,1);y.drawImage(L,0,0);
    put1(cv,await online(base?'over':'sketch',jpg(o,1200),cv));$('#srBox').classList.remove('busy');if(cv==='front'&&$('#srAll').checked)await others2();else check();return}
   const r=await(await fetch(BR+'/bridge/render',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({...extra,image:c.toDataURL('image/png').split(',')[1],mode:base?'over':'sketch',prompt:[$('#srP').value.trim(),VP[cv],'isolated on a plain white background'].filter(Boolean).join(', '),...(cv!=='front'&&slot.front&&Number.isInteger(slot.front.seed)?{seed:slot.front.seed}:{}),strength:+$('#srS').value,denoise:+$('#srD').value,steps:16,w:W,h:H})})).json();
   if(r.error){toast(r.error);stat('Render failed','no');return}
   const big=await img('data:image/png;base64,'+r.image),k=document.createElement('canvas');k.width=big.width;k.height=big.height;k.getContext('2d').drawImage(big,0,0);
   put1(cv,k.toDataURL('image/jpeg',.9),r.seed);$('#srBox').classList.remove('busy');if(cv==='front'&&$('#srAll').checked)await others();else check()}
  catch(e){if(halt)return;if(e&&e.ai){toast(e.message);check();return}toast(LOC?'Could not reach the connector.':'Open http://127.0.0.1:5191 on the design computer to render.');check()}
  finally{busy=false;clearInterval(tick);$('#srGo').disabled=$('#sr3Go').disabled=false;$('#srGo').textContent='Render';$('#srStop').hidden=true;$('#srBox').classList.remove('busy')}}
 $('#srGo').onclick=go;
 const put1=(v,src,seed,auto)=>{if(v==='front'){dirty=false;/* sides made from another front no longer belong */for(const k in slot)if(k!=='front'&&slot[k].auto)delete slot[k]}hist.push({src,seed,p:$('#srP').value.trim(),v});show(hist.length-1);slot[v]={src,seed,...(auto?{auto:+auto}:{})};slots();save()};
 $('#srStop').onclick=()=>{if(ask){ask.done('Stopped waiting. Pictures Claude has already started may still arrive.');return}halt=true;phase='Stopping…';if(ab)ab.abort();if(net!=='on')fetch(BR+'/bridge/render/stop',{method:'POST',headers:{'Content-Type':'text/plain'},body:'{}'}).catch(()=>{})};
 /* the 3D shape behind the front view (plus any view the person or Claude (auto 2) made; auto 1 came from the shape itself); kept until one of those pictures changes */
 async function shape(){const ck='claude|'+slot.front.src;if(mdl&&mdl.key===ck)return mdl;if(viaC())return shapeC(ck);
  const vs=M3.filter(v=>slot[v]&&slot[v].auto!==1),key=vs.map(v=>v+slot[v].src).join('|');if(mdl&&mdl.key===key)return mdl;
  const body={};for(const v of vs)body[v]=await clean(slot[v].src);
  const r=await(await fetch(BR+'/bridge/make3d',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)})).json();if(r.error)throw Object.assign(new Error(r.error),{ai:1});
  return measure(key,Uint8Array.from(atob(r.glb),ch=>ch.charCodeAt(0)).buffer,r.cut||body.front)}
 async function measure(key,bin,cut,fine){if(bin.isObject3D)fine=false;const g=bin.isObject3D?{scene:bin}:await new Promise((ok,no)=>new T.GLTFLoader().parse(bin,'',ok,no)),g0=g.scene;g0.updateMatrixWorld(true);const obj=fine?closed(g0):g0;if(fine)await deepen(obj);
  obj.updateMatrixWorld(true);obj.traverse(o=>{if(o.isMesh&&!o.geometry.attributes.normal)o.geometry.computeVertexNormals()});
  const bb=new T.Box3().setFromObject(obj),sz=bb.getSize(new T.Vector3());mdl={key,obj,bb,sz,seat:bin.seat||seatOf(obj,bb,sz),cut,real:!!bin.isObject3D};est();return mdl}
 /* the shape made by Claude from the front picture (Rayon); render_model hands over the address of the GLB */
 async function shapeC(key){if(window.brFront)window.brFront();$('#srStop').hidden=false;stat('Claude is making the 3D model','ok');
  const v=await new Promise(done=>{ask={id:Math.random().toString(36).slice(2,10),need:new Set(['model']),done};let t0=Date.now(),got=false;ask.t=setInterval(()=>{if(!got&&claude()){got=true;t0=Date.now()}if(got)stat('Claude is making the 3D model','ok');else if(Date.now()-t0>15000)stat(NOC,'no');if(Date.now()-t0>(got?600000:1800000))done('Claude has not answered. Check the chat, or press the button again.')},1000)});
  clearInterval(ask.t);ask=null;$('#srStop').hidden=true;if(typeof v==='string')throw Object.assign(new Error(v),{ai:1});return measure(key,v,await clean(slot.front.src),true)}
 /* AI meshes are torn in many small places, which turns into stray lines on the drawing: a closed skin is built round them */
 function closed(obj){const v=new T.Vector3(),p=[];obj.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;for(let i=0;i<n;i++){v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(o.matrixWorld);p.push(v.x,v.y,v.z)}});
  const w=weld(p),s=w||solidSkin(Float32Array.from(p),null,220,2),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(s.pos,3));g.setIndex(new T.BufferAttribute(s.idx,1));g.computeVertexNormals();const r=new T.Group();r.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0x8a8a8e,roughness:.8})));r.updateMatrixWorld(true);return r}
 /* a mesh that is closed already keeps its own crisp surface: corners joined, loose crumbs dropped. null when it is torn */
 function weld(p){const n=p.length/3,t=n/3;let m=0;for(const v of p)m=Math.max(m,Math.abs(v));const q=1e5/(m||1),M=new Map(),id=new Uint32Array(n),pos=[];
  for(let i=0;i<n;i++){const k=Math.round(p[i*3]*q)+','+Math.round(p[i*3+1]*q)+','+Math.round(p[i*3+2]*q);let j=M.get(k);if(j===undefined){j=M.size;M.set(k,j);pos.push(p[i*3],p[i*3+1],p[i*3+2])}id[i]=j}
  const c=M.size,E=new Map(),par=new Uint32Array(c).map((_,i)=>i),fd=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
  for(let i=0;i<n;i+=3){const a=id[i],b=id[i+1],d=id[i+2];if(a===b||b===d||a===d)continue;par[fd(a)]=fd(b);par[fd(b)]=fd(d);for(const[u,v]of[[a,b],[b,d],[d,a]]){const k=u<v?u*c+v:v*c+u;E.set(k,(E.get(k)||0)+1)}}
  let open=0;for(const v of E.values())if(v===1)open++;if(!E.size||open>E.size*.002)return null;
  const size=new Uint32Array(c);for(let i=0;i<n;i+=3)size[fd(id[i])]++;const idx=[];for(let i=0;i<n;i+=3){const a=id[i],b=id[i+1],d=id[i+2];if(a!==b&&b!==d&&a!==d&&size[fd(a)]>=t*.001)idx.push(a,b,d)}
  return{pos:Float32Array.from(pos),idx:Uint32Array.from(idx)}}
 /* one front picture says little about the depth: it is taken from the side and top views on the page when they are there */
 async function outline(src){const i=await img('data:image/png;base64,'+await clean(src)),N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,N,N);x.drawImage(i,0,0,N,N);
  const p=x.getImageData(0,0,N,N).data,X=new Uint16Array(N),Y=new Uint16Array(N);for(let k=0;k<N*N;k++)if(Math.min(p[k*4],p[k*4+1],p[k*4+2])<225){X[k%N]++;Y[(k-k%N)/N]++}
  const len=a=>{let u=0,v=N-1;while(u<N&&a[u]<6)u++;while(v>u&&a[v]<6)v--;return v-u};return{w:len(X),h:len(Y)}}
 async function deepen(obj){obj.updateMatrixWorld(true);const z=new T.Box3().setFromObject(obj).getSize(new T.Vector3()),d=[];
  for(const v of['left','right','top'])if(slot[v]){const o=await outline(slot[v].src);if(o.w>40&&o.h>40)d.push(v==='top'?z.x*o.h/o.w:z.y*o.w/o.h)}
  if(!d.length)return;d.sort((a,b)=>a-b);const k=d[(d.length-1)>>1]/z.z;if(k>.6&&k<1.8){obj.scale.z*=k;obj.updateMatrixWorld(true)}}
 /* the seat: the height with the most upward-facing surface in the front, middle part of the product; as a share of the overall height, 0 when there is no clear one */
 function seatOf(obj,bb,sz){const N=100,h=new Float32Array(N),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();
  obj.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position,I=o.geometry.index,k=I?I.count:P.count,g=(v,i)=>v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(o.matrixWorld);
   for(let i=0;i+2<k;i+=3){g(a,i);g(b,i+1);g(c,i+2);const x=((a.x+b.x+c.x)/3-bb.min.x)/sz.x,y=((a.y+b.y+c.y)/3-bb.min.y)/sz.y,z=((a.z+b.z+c.z)/3-bb.min.z)/sz.z;if(x<.25||x>.75||z<.4||y<.15||y>.85)continue;
    n.crossVectors(b.sub(a),c.sub(a));const l=n.length();if(l&&n.y/l>.85)h[Math.min(N-1,Math.floor(y*N))]+=l/2}});
  let m=0,at=0;for(let i=2;i<N-2;i++){const s=h[i-2]+h[i-1]+h[i]+h[i+1]+h[i+2];if(s>m){m=s;at=i}}
  if(m<sz.x*sz.z*.3*.2)return 0;let t=0;for(let i=at-2;i<=at+2;i++)t+=(i+.5)/N*h[i];return t/m}
 /* to the real size (mm → m): width on X, height on Y, depth on Z */
 const dims=()=>['w','d','h','s'].map(k=>+$('#sr3'+k).value||0);
 const real=({sz,seat})=>{const d=dims(),f=[d[0]?d[0]/1000/sz.x:0,d[2]?d[2]/1000/sz.y:d[3]&&seat?d[3]/1000/(sz.y*seat):0,d[1]?d[1]/1000/sz.z:0],u=f.filter(Boolean),avg=u.length?u.reduce((a,b)=>a+b)/u.length:1;return new T.Vector3(f[0]||f[1]||avg,f[1]||f[0]||avg,f[2]||avg)}; /* width and height come straight from the front picture, so they keep to each other */
 /* the sizes that follow from the ones typed in, shown in the empty boxes once the shape is known */
 const sizes=m=>{const s=real(m),r=v=>Math.round(v*100)*10,d=dims(),o={w:d[0]||r(m.sz.x*s.x),d:d[1]||r(m.sz.z*s.z),h:d[2]||r(m.sz.y*s.y)};o.s=d[3]||(m.seat?r(m.sz.y*s.y*m.seat):0);return o};
 const est=()=>{const o=mdl&&dims().some(Boolean)?sizes(mdl):{};for(const k of 'wdhs')$('#sr3'+k).placeholder=o[k]?'≈ '+o[k]:'mm'};
 /* pictures of the shape from the sides and the top: once with the colours of the front view carried along the depth, once plain (for its edges) */
 async function shots(m,views){const N=512,W=512,H=344,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,N,N);x.drawImage(await img('data:image/png;base64,'+m.cut),0,0,N,N);
  const p=x.getImageData(0,0,N,N).data,fg=new Uint8Array(N*N);let x0=N,x1=0,y0=N,y1=0;
  for(let i=0;i<N*N;i++)if(Math.min(p[i*4],p[i*4+1],p[i*4+2])<248){fg[i]=1;const X=i%N,Y=(i-X)/N;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
  if(x1<=x0||y1<=y0)throw new Error('The product could not be found in the front view');
  /* pixels well inside the product, so no background fringe is picked up; 5 × 5 average */
  const ins=new Uint8Array(N*N);for(let Y=3;Y<N-3;Y++)for(let X=3;X<N-3;X++){const i=Y*N+X;ins[i]=fg[i]&&fg[i-3]&&fg[i+3]&&fg[i-3*N]&&fg[i+3*N]?1:0}
  const memo=new Map(),col=(X,Y)=>{X=Math.max(0,Math.min(N-1,Math.round(X)));Y=Math.max(0,Math.min(N-1,Math.round(Y)));const k=Y*N+X;let v=memo.get(k);if(v)return v;let b=-1;
   /* same height first: a cushion's end must not take the colour of the arm below it */
   for(let r=0;r<N&&b<0;r++)for(const q of[X-r,X+r])if(b<0&&q>=0&&q<N&&ins[Y*N+q])b=Y*N+q;
   for(let r=0;r<N&&b<0;r++){let bd=1e9;for(let t=-r;t<=r;t++)for(const[a,q]of[[X+t,Y-r],[X+t,Y+r],[X-r,Y+t],[X+r,Y+t]])if(a>=0&&q>=0&&a<N&&q<N&&ins[q*N+a]){const d=(a-X)**2+(q-Y)**2;if(d<bd){bd=d;b=q*N+a}}}
   if(b<0)b=k;let R=0,G=0,B=0,n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const q=b+j*N+i;if(ins[q]){R+=p[q*4];G+=p[q*4+1];B+=p[q*4+2];n++}}v=n?[R/n/255,G/n/255,B/n/255]:[.6,.6,.6];memo.set(k,v);return v};
  const sc=real(m),ctr=m.bb.getCenter(new T.Vector3()),S=new T.Vector3().copy(m.sz).multiply(sc),scene=new T.Scene(),parts=[];
  m.obj.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld),P=g.attributes.position,n=P.count,tex=new Float32Array(n*3);
   for(let i=0;i<n;i++){const v=col(x0+(P.getX(i)-m.bb.min.x)/m.sz.x*(x1-x0),y1-(P.getY(i)-m.bb.min.y)/m.sz.y*(y1-y0));tex.set(v,i*3)}
   g.translate(-ctr.x,-ctr.y,-ctr.z);g.scale(sc.x,sc.y,sc.z);g.computeVertexNormals();const C3=new Float32Array(n*3);g.setAttribute('color',new T.BufferAttribute(C3,3));
   scene.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));parts.push({g,tex,C3,n})});
  const rr=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.setPixelRatio(1);rr.setSize(W,H,false);rr.setClearColor(0xffffff,1);
  const CAM={left:[[-1,0,0],[0,1,0],S.z,S.y,[-.75,.6,.3]],right:[[1,0,0],[0,1,0],S.z,S.y,[.75,.6,.3]],top:[[0,1,0],[0,0,-1],S.x,S.z,[-.25,.85,.45]]},out={},far=S.length()*2;
  try{for(const v of views){const[d,up,w,h,l]=CAM[v],k=Math.max(w/(W*.8),h/(H*.8)),cam=new T.OrthographicCamera(-W*k/2,W*k/2,H*k/2,-H*k/2,far*.01,far*2);cam.position.set(...d).multiplyScalar(far);cam.up.set(...up);cam.lookAt(0,0,0);
   const L3=new T.Vector3(...l).normalize(),shoot=plain=>{for(const o of parts){const Q=o.g.attributes.normal;for(let i=0;i<o.n;i++){const s=(plain?.3:.62)+(plain?.6:.42)*Math.max(0,Q.getX(i)*L3.x+Q.getY(i)*L3.y+Q.getZ(i)*L3.z);for(let j=0;j<3;j++)o.C3[i*3+j]=plain?s:Math.min(1,o.tex[i*3+j]*s)}o.g.attributes.color.needsUpdate=true}rr.render(scene,cam);return rr.domElement.toDataURL('image/png').split(',')[1]};
   out[v]={image:shoot(false),guide:shoot(true)}}}
  finally{for(const o of parts)o.g.dispose();rr.dispose();rr.forceContextLoss()}
  return out}
 /* after the front: both sides and the top, from the 3D shape. Views the person rendered themself are kept */
 async function others(){for(const v in slot)if(slot[v].auto)delete slot[v];slots();$('#srStop').hidden=false;const fi=hist.length-1,seed=slot.front.seed,todo=['left','right','top'].filter(v=>!slot[v]);let n=0;
  try{phase='Working out the shape…';stat('Making the sides and top','ok');const m=await shape();if(halt)throw 0;const sh=await shots(m,todo);
   for(const v of todo){phase=VW[v]+' ('+(++n)+' of '+todo.length+')…';
    const r=await(await fetch(BR+'/bridge/render',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({image:sh[v].image,guide:sh[v].guide,mode:'over',prompt:[$('#srP').value.trim(),VP[v],'isolated on a plain white background'].filter(Boolean).join(', '),...(Number.isInteger(seed)?{seed}:{}),strength:.8,denoise:.5,steps:24,w:512,h:344})})).json();
    if(halt)throw 0;if(r.error)throw Object.assign(new Error(r.error),{ai:1});
    const b=await img('data:image/png;base64,'+r.image),k=document.createElement('canvas');k.width=b.width;k.height=b.height;k.getContext('2d').drawImage(b,0,0);put1(v,k.toDataURL('image/jpeg',.9),r.seed,1)}
   toast('Front, both sides and top are ready')}
  catch(e){if(halt)toast('Stopped. The views made so far are kept.');else toast(e&&e.ai?e.message:'Could not make the other views: '+(e&&e.message||e))}
  finally{if(hist[fi]){show(fi);save()}check()}}
 /* views for the 3D model: each view keeps its own sketch; the latest render of a view fills its box */
 function slots(){$('#sr3V').innerHTML=Object.keys(VW).map(v=>{const s=slot[v];return '<button type="button" data-v="'+v+'" class="'+(s?'has ':'')+(v===cv?'cur':'')+'" aria-label="'+VW[v]+' view for the 3D model">'+(s?'<img src="'+s.src+'" alt=""><i data-x="'+v+'" title="Remove">×</i>':'')+'<b>'+VW[v]+(s||v==='front'?'':slot.front?' · click to make it':' (optional)')+'</b></button>'}).join('')}
 $('#sr3V').onclick=e=>{const x=e.target.closest('[data-x]');if(x){delete slot[x.dataset.x];slots();save();return}const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v,s=slot[v];if(!s){v==='front'?toast('Draw the front or add a photo, then press Render.'):makeView(v);return}const k=hist.findIndex(h=>h.src===s.src);if(k>=0){show(k);save()}};
 $('#srV').onchange=()=>{sk[cv]=st;cv=$('#srV').value;st=Array.isArray(sk[cv])?sk[cv]:[];redo=[];photo=null;$('#srOpL').hidden=true;setBase(null);slots()};
 for(const k of 'wdhs'){$('#sr3'+k).onchange=save;$('#sr3'+k).oninput=est}
 /* a 512 square for the 3D AI. The connector cuts the product out itself (cuts); without that, flood the studio background white here.
    Never both: the flood can eat pale fabric */
 async function clean(src){const im=await img(src),N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,N,N);
  const k=Math.min(N*.92/im.width,N*.92/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,(N-w)/2,(N-h)/2,w,h);if(cuts)return c.toDataURL('image/png').split(',')[1];
  const d=x.getImageData(0,0,N,N),p=d.data,seen=new Uint8Array(N*N),q=[];
  const push=(i,r,g,b)=>{if(seen[i])return;const o=i*4,dn=Math.abs(p[o]-r)+Math.abs(p[o+1]-g)+Math.abs(p[o+2]-b),lum=Math.max(p[o],p[o+1],p[o+2])-Math.min(p[o],p[o+1],p[o+2]);if(dn<14&&lum<26){seen[i]=1;q.push(i)}};
  /* the white padding is done; the flood starts from the edge of the picture itself */
  const x0=Math.ceil((N-w)/2),y0=Math.ceil((N-h)/2),x1=Math.floor((N+w)/2)-1,y1=Math.floor((N+h)/2)-1;
  for(let i=0;i<N*N;i++){const X=i%N,Y=(i-X)/N;if(X<x0||X>x1||Y<y0||Y>y1)seen[i]=1}
  for(let X=x0;X<=x1;X++)for(const i of[y0*N+X,y1*N+X]){if(!seen[i]){seen[i]=1;q.push(i)}}
  for(let Y=y0;Y<=y1;Y++)for(const i of[Y*N+x0,Y*N+x1]){if(!seen[i]){seen[i]=1;q.push(i)}}
  while(q.length){const i=q.pop(),o=i*4,r=p[o],g=p[o+1],b=p[o+2],X=i%N,Y=(i-X)/N;p[o]=p[o+1]=p[o+2]=255;
   if(X>0)push(i-1,r,g,b);if(X<N-1)push(i+1,r,g,b);if(Y>0)push(i-N,r,g,b);if(Y<N-1)push(i+N,r,g,b)}
  x.putImageData(d,0,0);return c.toDataURL('image/png').split(',')[1]}
 $('#sr3Go').onclick=async()=>{if(busy)return;const own=mdl&&mdl.real&&mdl.key==='claude|'+(slot.front?slot.front.src:'');if(!slot.front&&!own){toast('Render the front view first.');return}
  if(!own)await seek($('#sr3Go'),'Make 3D model');
  busy=true;$('#sr3Go').disabled=$('#srGo').disabled=true;const t0=Date.now(),tick=setInterval(()=>{$('#sr3Go').textContent='Making the 3D model… '+Math.floor((Date.now()-t0)/60000)+' min '+(Math.round((Date.now()-t0)/1000)%60)+' s'},1000);$('#sr3Go').textContent='Making the 3D model…';stat('Making the 3D model','ok');
  try{const m=own?mdl:await shape(),{obj:o0,bb,sz}=m,obj=o0.clone(true),dd=dims();if(dd[3]&&!m.seat&&!dd[0]&&!dd[1]&&!dd[2])throw new Error('the seat was not found on this shape. Enter the width, depth or height instead.');if(dd[3]&&dd[2]&&dd[3]>=dd[2])throw new Error('the seat height must be less than the overall height.');
   /* the floor at Y = 0 */
   const sc=real(m),grp=new T.Group();
   /* both heights given: the part below the seat and the part above it are each stretched to fit */
   if(dd[2]&&dd[3]&&m.seat){const s0=m.seat,s1=dd[3]/dd[2],v=new T.Vector3(),inv=new T.Matrix4();obj.updateMatrixWorld(true);obj.traverse(o=>{if(!o.isMesh)return;const g=o.geometry=o.geometry.clone(),P=g.attributes.position;inv.copy(o.matrixWorld).invert();
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const y=(v.y-bb.min.y)/sz.y;v.y=bb.min.y+sz.y*(y<=s0?y/s0*s1:s1+(y-s0)/(1-s0)*(1-s1));v.applyMatrix4(inv);P.setXYZ(i,v.x,v.y,v.z)}P.needsUpdate=true;delete o.userData.part;g.computeVertexNormals()})}grp.add(obj);obj.scale.copy(sc);obj.position.set(-(bb.min.x+sz.x/2)*sc.x,-bb.min.y*sc.y,-(bb.min.z+sz.z/2)*sc.z);
   await needEx('exporters/GLTFExporter.js');const out=await new Promise((ok,no)=>new T.GLTFExporter().parse(grp,ok,no,{binary:true}));
   const name=($('#sr_name').value.trim()||'Sketch model').replace(/[\\/:*?"<>|]+/g,'-');
   dl.close();await loadFile(new File([out],name+'.glb',{type:'model/gltf-binary'}));stat('Image AI ready','ok');toast('3D model made in '+(Date.now()-t0<90000?Math.round((Date.now()-t0)/1000)+' s':Math.round((Date.now()-t0)/60000)+' min')+((mdl&&mdl.real)||dims().some(Boolean)?(o=>' · '+o.w+' × '+o.d+' × '+o.h+' mm'+(o.s?', seat '+o.s:''))(sizes(m)):' · enter one size for the real scale'))}
  catch(e){toast(LOC?'Could not make the 3D model: '+(e&&e.message||e):'Open http://127.0.0.1:5191 on the design computer to make 3D models.');check()}
  finally{busy=false;$('#srStop').hidden=true;clearInterval(tick);$('#sr3Go').disabled=$('#srGo').disabled=false;$('#sr3Go').textContent='Make 3D model'}};
 /* a product built from parts with real sizes, in mm: X to the right, Y up from the floor, Z to the front.
    slab: x,y,z = [from,to]; axis = the thin direction, corner = radius of the outline, edge = radius of the edges, puff = crown of the faces, rib = [pitch,depth] of vertical pleats (side: 1, -1 or both)
    prism: pts = [[u,v,radius]…] seen along axis (x: u=z v=y, y: u=x v=z, z: u=x v=y), at = [from,to], edge = bevel · rod: from,to = [x,y,z], d, d2 */
 function build(list){if(!Array.isArray(list)||!list.length||list.length>300)throw new Error('parts must be a list of 1 to 300 parts');const G=new T.Group(),num=v=>{if(typeof v!=='number'||!isFinite(v)||Math.abs(v)>20000)throw new Error('sizes must be numbers in mm');return v},
   pair=v=>{const a=num(v[0]),b=num(v[1]);if(b-a<1)throw new Error('a part is thinner than 1 mm');return[a,b]};
  const run=(L,band,step)=>{band=Math.min(band,L/2);const o=[],n=band>1?10:1;for(let i=0;i<n;i++)o.push(band*(1-Math.cos(i/n*Math.PI/2)));const m=Math.max(1,Math.ceil((L-2*band)/step));for(let i=0;i<=m;i++)o.push(band+(L-2*band)*i/m);for(let i=n-1;i>=0;i--)o.push(L-band*(1-Math.cos(i/n*Math.PI/2)));return o.filter((v,i)=>!i||v-o[i-1]>1e-4)};
  const slab=p=>{const R={x:pair(p.x),y:pair(p.y),z:pair(p.z)},ax=p.axis||'z',[ua,va]={x:['z','y'],y:['x','z'],z:['x','y']}[ax],W=R[ua][1]-R[ua][0],H=R[va][1]-R[va][0],D=R[ax][1]-R[ax][0];
   const C=Math.min(num(p.corner||0),W/2-.01,H/2-.01),e=Math.max(.5,Math.min(num(p.edge===undefined?3:p.edge),D/2,W/2,H/2)),pf=num(p.puff||0),rb=p.rib&&[Math.max(8,num(p.rib[0])),num(p.rib[1])],rs=p.side||0;
   const band=Math.max(C,e),us=run(W,band,rb?rb[0]/12:Math.max(12,W/24)),vs=run(H,band,Math.max(12,H/24)),pos=[],idx=[],n=vs.length,N=us.length*n;
   const sd=(u,v)=>{const x=Math.abs(u-W/2)-(W/2-C),y=Math.abs(v-H/2)-(H/2-C);return Math.max(0,C-Math.hypot(Math.max(x,0),Math.max(y,0))-Math.min(Math.max(x,y),0))};
   for(const sg of[1,-1])for(const u of us){const k=Math.min(u,W-u),cut=k<C?C-Math.sqrt(Math.max(0,C*C-(C-k)**2)):0;for(const q of vs){const v=cut+q/H*(H-2*cut),d=sd(u,v),t=d<e?e-Math.sqrt(Math.max(0,e*e-(e-d)**2)):0;let h=D/2-t;const a=2*u/W-1,b=2*v/H-1;h+=pf*(1-a*a)*(1-b*b);
     if(rb&&(!rs||rs===sg)){const c=Math.max(1,Math.round(W/rb[0]));h-=rb[1]*(1-Math.pow(Math.abs(Math.sin(Math.PI*u/W*c)),.55))*Math.min(1,Math.max(0,d-e*.6)/18)}
     const o={};o[ua]=R[ua][0]+u;o[va]=R[va][0]+v;o[ax]=(R[ax][0]+R[ax][1])/2+sg*h;pos.push(o.x/1000,o.y/1000,o.z/1000)}}
   /* turned the right way round whatever the axis */
   const flip=ax==='z'?1:-1,tri=(a,b,c)=>flip>0?idx.push(a,b,c):idx.push(a,c,b);
   for(let i=0;i+1<us.length;i++)for(let j=0;j+1<n;j++){const a=i*n+j,b=a+n;tri(a,b,b+1);tri(a,b+1,a+1);tri(N+a,N+b+1,N+b);tri(N+a,N+a+1,N+b+1)}
   const ring=[];for(let i=0;i<us.length;i++)ring.push(i*n);for(let j=1;j<n;j++)ring.push((us.length-1)*n+j);for(let i=us.length-2;i>=0;i--)ring.push(i*n+n-1);for(let j=n-2;j>0;j--)ring.push(j);
   for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];tri(a,N+a,N+b);tri(a,N+b,b)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
  const prism=p=>{const at=pair(p.at),P=p.pts.map(q=>[num(q[0]),num(q[1]),num(q[2]||0)]),m=P.length,o=[];if(m<3)throw new Error('a prism needs 3 points or more');
   P.forEach((c,i)=>{const a=P[(i+m-1)%m],b=P[(i+1)%m],la=Math.hypot(a[0]-c[0],a[1]-c[1]),lb=Math.hypot(b[0]-c[0],b[1]-c[1]),ua=[(a[0]-c[0])/la,(a[1]-c[1])/la],ub=[(b[0]-c[0])/lb,(b[1]-c[1])/lb],an=Math.acos(Math.max(-1,Math.min(1,ua[0]*ub[0]+ua[1]*ub[1])))/2;
    if(!c[2]||an>1.55){o.push(new T.Vector2(c[0],c[1]));return}const l=Math.min(c[2]/Math.tan(an),la*.49,lb*.49),r=l*Math.tan(an),bx=ua[0]+ub[0],by=ua[1]+ub[1],bl=Math.hypot(bx,by),cx=c[0]+bx/bl*r/Math.sin(an),cy=c[1]+by/bl*r/Math.sin(an),s0=Math.atan2(c[1]+ua[1]*l-cy,c[0]+ua[0]*l-cx);let dd=Math.atan2(c[1]+ub[1]*l-cy,c[0]+ub[0]*l-cx)-s0;dd=Math.atan2(Math.sin(dd),Math.cos(dd));for(let k=0;k<=10;k++){const t=s0+dd*k/10;o.push(new T.Vector2(cx+r*Math.cos(t),cy+r*Math.sin(t)))}});
   const e=Math.min(num(p.edge||0),(at[1]-at[0])/2-.01),g=new T.ExtrudeGeometry(new T.Shape(o),{depth:at[1]-at[0]-2*e,bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:3,steps:1});g.translate(0,0,at[0]+e);
   const M=new T.Matrix4();if(p.axis==='x')M.set(0,0,1,0, 0,1,0,0, 1,0,0,0, 0,0,0,1);else if(p.axis==='y')M.set(1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1);g.applyMatrix4(M);if(p.axis==='x'||p.axis==='y'){const a=g.attributes.position;for(let i=0;i<a.count;i+=3){const v=[a.getX(i+1),a.getY(i+1),a.getZ(i+1)];a.setXYZ(i+1,a.getX(i+2),a.getY(i+2),a.getZ(i+2));a.setXYZ(i+2,...v)}}
   g.scale(.001,.001,.001);g.deleteAttribute('uv');g.computeVertexNormals();return g};
  const rod=p=>{const a=new T.Vector3(...p.from.map(num)),b=new T.Vector3(...p.to.map(num)),d=b.clone().sub(a),g=new T.CylinderGeometry(num(p.d2||p.d)/2,num(p.d)/2,d.length(),32);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())));const c=a.add(b).multiplyScalar(.5);g.translate(c.x,c.y,c.z);g.scale(.001,.001,.001);g.deleteAttribute('uv');return g};
  for(const p of list){const mk={slab,prism,rod}[p.type||'slab'];if(!mk)throw new Error('unknown part type '+p.type);let g;try{g=mk(p)}catch(e){throw new Error((p.name||p.type||'part')+': '+(e.message||e))}
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color(/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:'#8a8a8e'),roughness:.8}));m.name=String(p.name||'').slice(0,60);m.userData.part=p;G.add(m)}
  G.updateMatrixWorld(true);return G}
 BUILD=build;
 /* a finished shape for the front on the page: opens like Make 3D model does */
 const give=async bin=>{mdl=null;const f=slot.front;await measure('claude|'+(f?f.src:''),bin,f?await clean(f.src):null,true);await $('#sr3Go').onclick()};
 /* Claude renders in the chat: render_get hands over what is on the pad (or the front), render_put brings a finished view back */
 window.srTool=async(name,a)=>{const open=()=>{for(const d of document.querySelectorAll('dialog[open]'))if(d!==dl)d.close();if(!dl.open)dl.showModal();check()};
  if(name==='render_wait'){heardNow();return{text:ask?'request '+JSON.stringify({id:ask.id,need:[...ask.need]}):'idle '+JSON.stringify({screen:dl.open,hidden:document.hidden,busy,front:!!slot.front,button:$('#sr3Go').textContent,status:$('#srSt').textContent,toast:$('#toast').textContent.slice(0,120)})}}
  if(name==='render_fail'){if(ask)ask.done(String(a.message||'Claude could not render this picture.').slice(0,200));return{text:'ok'}}
  if(busy&&!ask)return{error:'The page is rendering right now. Try again when it has finished.'};
  if(name==='render_parts'){if(!a.parts){let p=null;try{p=JSON.parse(localStorage.getItem('m3d2d-parts')||'null')}catch(e){}return{text:p?JSON.stringify(p):'No product built from parts yet.'}}
   let g;try{g=build(a.parts)}catch(e){return{error:e.message}}const h=new T.Box3().setFromObject(g).getSize(new T.Vector3());if(a.seat)g.seat=a.seat/1000/h.y;
   try{localStorage.setItem('m3d2d-parts',JSON.stringify({name:a.name||'',seat:a.seat||0,parts:a.parts}))}catch(e){}if(a.name&&!$('#sr_name').value)$('#sr_name').value=String(a.name).slice(0,80);
   const q=ask&&ask.need.has('model')?ask:null;if(q)q.done(g);else{open();await give(g)}return{text:'Built: '+[h.x,h.z,h.y].map(v=>Math.round(v*1000)).join(' × ')+' mm (W × D × H). It is opening in the converter.'}}
  if(name==='render_model'){if(!/^https:\/\/files\.rayon\.design\/3D\/[a-f0-9]{64}\.glb$/.test(a.url||''))return{error:'Only 3D files from https://files.rayon.design/3D/ are accepted.'};const q=ask&&ask.need.has('model')?ask:null;if(!q&&!slot.front)return{error:'There is no front view on the page.'};const r=await fetch(a.url);if(!r.ok)return{error:'The 3D file could not be read ('+r.status+').'};const bin=await r.arrayBuffer();if(q)q.done(bin);else{open();if(a.seat)$('#sr3s').value=a.seat;await give(bin)}return{text:'The model is opening in the converter.'}}
  if(name==='render_get'){open();const drawn=ink()>=60;let kind,src;if(ask&&(ask.front||ask.need.has('model'))){kind='front';src=slot.front.src}
   if(!kind&&photo&&!base&&!$('#srTr').checked&&(dirty||!slot.front)){if(ink()>=60){setBase(photo);dropPhoto();dirty=true}else if(cv==='front'||!dup(jpg(photo,1600),cv)){put1(cv,jpg(photo,1600));kind='photo';src=slot[cv].src}else{kind='front';src=slot.front?slot.front.src:jpg(photo,1600)}}
   if(!kind){if((dirty||!slot.front)&&(drawn||base)){const o=document.createElement('canvas');o.width=C.width;o.height=C.height;const y=o.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,o.width,o.height);if(base)fitImg(y,base,1);y.drawImage(L,0,0);src=jpg(o,1200);kind=base?'over':'sketch'}
   else if(slot.front){kind='front';src=slot.front.src}
   else return{error:'Nothing to render yet. The page is open: ask the person to draw the product or add a photo with Trace photo.'}}
   return{text:JSON.stringify({kind,view:kind==='front'?'front':cv,description:$('#srP').value.trim(),name:$('#sr_name').value.trim(),...(ask?{need:[...ask.need]}:{}),views:Object.fromEntries(Object.keys(slot).map(v=>[v,slot[v].auto?'made by AI':'chosen by the person']))}),image:src.split(',')[1],mime:'image/jpeg'}}
  if(name==='render_put'){if(!VW[a.view])return{error:'Unknown view'};open();const im=await img('data:'+a.mime+';base64,'+a.data),o=document.createElement('canvas');o.width=im.width;o.height=im.height;const y=o.getContext('2d');if(a.mirror){y.translate(o.width,0);y.scale(-1,1)}y.drawImage(im,0,0);
   const keep=slot.front&&slot.front.src;put1(a.view,jpg(o,1024),undefined,a.view==='front'?0:2);if(keep&&a.view!=='front'){const k=hist.findIndex(h=>h.src===keep);if(k>=0){show(k);save()}}
   toast(VW[a.view]+' view added by Claude');if(ask){ask.need.delete(a.view);if(!ask.need.size)ask.done('All views are ready')}return{text:'Shown in the '+VW[a.view]+' box.'}}
  return{error:'Unknown tool'}};
 /* open, restore */
 const back=(async()=>{try{const o=JSON.parse(localStorage.getItem('m3d2d-sr')||'null');if(!o)return;st=Array.isArray(o.st)?o.st:[];if(!o.base&&ink()<60)st=[];hist=Array.isArray(o.hist)?o.hist:[];$('#srP').value=o.p||'';$('#sr_name').value=o.n||'';if(o.sk&&typeof o.sk==='object')sk=o.sk;if(o.slot&&typeof o.slot==='object'){slot=o.slot;if(slot.front)for(const v in slot)if(v!=='front'&&slot[v].src===slot.front.src)delete slot[v]}if(VW[o.cv])cv=o.cv;$('#srV').value=cv;if(Array.isArray(o.dim))['w','d','h','s'].forEach((k,i)=>$('#sr3'+k).value=o.dim[i]||'');slots();
   if(o.base)base=await img(o.base);mode();redraw();show(Math.min(hist.length-1,o.sel==null?hist.length-1:o.sel))}catch(e){}})();
 /* a link from Claude that opens a product built from parts: #parts=<deflated JSON, base64url> */
 back.then(async()=>{const m=/^#parts=([\w-]{20,30000})$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname);
  try{const b=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),j=JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()),r=await window.srTool('render_parts',j);if(r.error)toast('Could not open the product: '+r.error)}
  catch(e){toast('Could not open the product: '+(e&&e.message||e))}});
 /* a link from Claude that opens a finished model: #model=<GLB in Rayon>&front=<picture in Rayon>&seat=<mm> */
 back.then(async()=>{const m=/^#model=([a-f0-9]{64})&front=([a-f0-9]{64})(?:&seat=(\d{3,4}))?(?:&depth=(\d{3,4}))?$/.exec(location.hash);if(!m||!LOC)return;history.replaceState(null,'',location.pathname);
  try{toast('Opening the 3D model…');const g=async u=>{const r=await fetch('https://files.rayon.design/'+u);if(!r.ok)throw new Error('the file could not be read ('+r.status+')');return r};
   const u=URL.createObjectURL(await(await g('Image/'+m[2])).blob());put1('front',jpg(await img(u),1024));URL.revokeObjectURL(u);const bin=await(await g('3D/'+m[1]+'.glb')).arrayBuffer();if(m[3]&&!dims().some(Boolean)){$('#sr3s').value=m[3];if(m[4])$('#sr3d').value=m[4]}await give(bin)}
  catch(e){toast('Could not open the 3D model: '+(e&&e.message||e))}});
 mode();redraw();slots();
 $('#npwRender').onclick=()=>{$('#npw').close();dl.showModal();check()};
 $('#srX').onclick=()=>dl.close();
}}
$('#bSample').onclick=()=>setModel(sampleModel(),'Bearing bracket',{sample:true,unit:'mm',up:'y',title:'Bearing bracket'});
const drop=$('#drop');let dc=0;
addEventListener('dragenter',e=>{e.preventDefault();dc++;drop.hidden=false});
addEventListener('dragleave',()=>{if(--dc<=0){dc=0;drop.hidden=true}});
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',async e=>{e.preventDefault();dc=0;drop.hidden=true;const f=await dropFiles(e.dataTransfer);if(f.length)loadFile(f)});

/* ---------- parts: list, show and hide, take apart, resize, one drawing per part ---------- */
const PT=(()=>{
 let C=[],sel=-1,only=-1,ex=0,undo=[];const box=$('#ptList'),HL=new T.MeshStandardMaterial({color:new T.Color('#2f7df6').convertSRGBToLinear(),roughness:.55,metalness:.1});
 const um=()=>UNIT[S.unit]||1,real=o=>o.isMesh&&!o.userData.ol,meshes=n=>{const a=[];n.traverse(o=>{if(real(o))a.push(o)});return a};
 const label=(n,i)=>{const u=n.userData||{};return String((u.part&&u.part.name)||u.label||u.name||(n.name||'').replace(/_/g,' ')).trim()||'Part '+(i+1)};
 /* one row per named object; pieces that one object is cut into by its materials stay together */
 function take(){C=[];sel=only=-1;ex=0;undo=[];const seen=new Set();
  inner.traverse(o=>{if(!real(o)||!o.geometry.attributes.position)return;let n=o;const p=o.parent;if(p&&p!==inner&&p!==root&&p.name&&p.children.length>1&&p.children.every(c=>c.isMesh)&&p.children.every(c=>!c.name||c.name.startsWith(p.name)))n=p;if(seen.has(n))return;seen.add(n);C.push({n})});
  if(C.length>400)C=[{n:inner}];C.forEach((c,i)=>{c.name=label(c.n,i);c.m=meshes(c.n);c.on=true;if(!c.n.matrixAutoUpdate){c.n.matrix.decompose(c.n.position,c.n.quaternion,c.n.scale);c.n.matrixAutoUpdate=true}c.p0=c.n.position.clone();c.off=V3()})}
 const vis=()=>{C.forEach((c,i)=>{const v=only>=0?i===only:c.on;for(const m of c.m)m.visible=v});M.pt=only>=0?C[only].name:'';M.ex=ex>0&&only<0};
 /* sizes in mm, always of the assembled product */
 function measure(){if(!C.length)return;root.updateMatrixWorld(true);const all=new T.Box3();for(const c of C){const b=new T.Box3();for(const m of c.m){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))}c.b=b.translate(c.off.clone().negate());all.union(c.b)}
  const k=um();for(const c of C){const s=c.b.getSize(V3());c.s=[s.x*k,s.y*k,s.z*k];c.at=[(c.b.min.x-all.min.x)*k,(c.b.min.y-all.min.y)*k,(c.b.min.z-all.min.z)*k]}c0=all.getCenter(V3());sz=all.getSize(V3());ui()}
 let c0=V3(),sz=V3();
 const dirNow=()=>cam.position.clone().sub(ctl.target);
 function spread(){for(const c of C){c.off.set(0,0,0);c.n.position.copy(c.p0)}applyUp(0);if(ex>0&&only<0){for(const c of C){c.off.copy(c.b.getCenter(V3())).sub(c0).multiplyScalar(ex*1.6);c.n.parent.updateMatrixWorld(true);const m=new T.Matrix4().copy(c.n.parent.matrixWorld).invert();
    /* the shift, turned into the coordinates of the object it hangs from */
    const a=V3().applyMatrix4(m),b=c.off.clone().applyMatrix4(m);c.n.position.copy(c.p0).add(b.sub(a))}}}
 const redo=fr=>{vis();spread();applyUp(dirNow());applyMat()};
 function paint(){if(sel<0||!C[sel]||S.v3m==='line')return;if(only<0)for(const m of C[sel].m)m.material=HL}
 const pick=i=>{if(i===sel)return;sel=i;applyMat();ui();const q=box.querySelector('.on');if(q){const y=q.offsetTop-box.offsetTop;if(y<box.scrollTop||y+190>box.scrollTop+box.clientHeight)box.scrollTop=y-46}};
 const mm=v=>v<10?Math.round(v*10)/10:Math.round(v);
 const editable=c=>c.m.length===1&&c.m[0].userData.part&&BUILD&&S.up==='y';
 const AX=['x','y','z'],SZ=[['W',0],['D',2],['H',1]],PS=[['From left',0],['From back',2],['From floor',1]];
 function ui(){const N=$('#ptN');N.textContent=C.length;$('#ptOne').hidden=C.length>1;$('#ptMany').hidden=C.length<2;$('#ptUndo').hidden=!undo.length;$('#ptAll').hidden=only<0&&C.every(c=>c.on);
  const top=box.scrollTop;box.textContent='';if(C.length<2&&!editable(C[0]||{m:[]}))return;
  C.forEach((c,i)=>{const r=document.createElement('div');r.className='ptr'+(i===sel?' on':'')+((only>=0?i===only:c.on)?'':' off');
   const e=document.createElement('input');e.type='checkbox';e.checked=only>=0?i===only:c.on;e.setAttribute('aria-label','Show '+c.name);e.onchange=()=>{if(only>=0){C.forEach((q,j)=>q.on=j===only);only=-1}c.on=e.checked;if(!C.some(q=>q.on)){c.on=true;e.checked=true;toast('At least one part stays visible')}redo()};
   const b=document.createElement('button');b.type='button';b.setAttribute('aria-expanded',i===sel);const n=document.createElement('b'),d=document.createElement('span');n.textContent=c.name;d.textContent=[0,2,1].map(k=>mm(c.s[k])).join(' × ');b.append(n,d);b.onclick=()=>pick(i===sel?-1:i);r.append(e,b);box.append(r);
   if(i!==sel)return;const x=document.createElement('div');x.className='pte';
   if(editable(c)){for(const[L,get,fn]of[[SZ,'s',size],[PS,'at',move]])for(const[t,k]of L){const l=document.createElement('label'),q=document.createElement('input');l.textContent=t;q.type='number';q.step='1';q.value=mm(c[get][k]);q.onchange=()=>fn(i,k,+q.value);l.append(q);x.append(l)}}
   const o=document.createElement('button');o.type='button';o.className='btn';o.textContent=only===i?'Show the whole product':'Draw only this part';o.onclick=()=>{only=only===i?-1:i;redo()};x.append(o);box.append(x)});
  box.scrollTop=top}
 /* a part built from a recipe is rebuilt at the new size, so radii and pleats keep their real sizes */
 function edit(i,fn){const c=C[i],m=c.m[0],old=JSON.stringify(m.userData.part),p=JSON.parse(old);try{fn(p);setPart(m,p)}catch(e){toast('That size does not work for '+c.name+': '+(e.message||e));ui();return}
  undo.push([i,old]);if(undo.length>60)undo.shift();after()}
 function setPart(m,p){const g=BUILD([p]).children[0].geometry;m.geometry.dispose();m.geometry=g;m.userData.part=p;if(m.userData.olm)m.userData.olm.geometry=g}
 function after(){M.stale=true;if(C.every(c=>c.m.length===1&&c.m[0].userData.part))try{const o=JSON.parse(localStorage.getItem('m3d2d-parts')||'{}');localStorage.setItem('m3d2d-parts',JSON.stringify({name:S.title||o.name||'',seat:0,parts:C.map(c=>c.m[0].userData.part)}))}catch(e){}
  redo()}
 const ratio=(c,k)=>{const s=V3().setFromMatrixScale(c.m[0].matrixWorld);return s.getComponent(k)*um()/1000};
 const uv=p=>({x:['z','y'],y:['x','z'],z:['x','y']}[p.axis||'z']);
 function shift(p,a,d,whole,mid){/* whole: move the part; otherwise only its far side moves */
  if((p.type||'slab')==='slab'){p[a]=[p[a][0]+(whole?d:0),p[a][1]+d]}
  else if(p.type==='prism'){if((p.axis||'z')===a)p.at=[p.at[0]+(whole?d:0),p.at[1]+d];else{const j=uv(p).indexOf(a),v=p.pts.map(q=>q[j]),h=(Math.min(...v)+Math.max(...v))/2;p.pts.forEach(q=>{if(whole||q[j]>h)q[j]+=d})}}
  else{const j=AX.indexOf(a);if(whole){p.from[j]+=d;p.to[j]+=d}else if(Math.abs(p.from[j]-p.to[j])<1){p.d+=d;if(p.d2)p.d2+=d;if(p.d<1)throw new Error('too thin')}else(p.from[j]>p.to[j]?p.from:p.to)[j]+=d}}
 function size(i,k,v){const c=C[i];if(!(v>=2&&v<=20000)){toast('Enter a size between 2 and 20,000 mm');ui();return}const d=(v-c.s[k])/ratio(c,k);if(Math.abs(d)>.01)edit(i,p=>shift(p,AX[k],d,false))}
 function move(i,k,v){const c=C[i];if(!(Math.abs(v)<=20000)){ui();return}const d=(v-c.at[k])/ratio(c,k);if(Math.abs(d)>.01)edit(i,p=>shift(p,AX[k],d,true))}
 /* a model that came as one object: its loose pieces become parts */
 function split(){const c=C[0];if(!c||C.length>1)return;const out=[];
  for(const m of c.m){const g=m.geometry,P=g.attributes.position,I=g.index,n=(I?I.count:P.count),t=Math.floor(n/3),at=i=>I?I.getX(i):i,ids=new Map(),id=new Int32Array(t*3);if(!g.boundingBox)g.computeBoundingBox();const q=1e5/(g.boundingBox.getSize(V3()).length()||1);
   for(let i=0;i<t*3;i++){const v=at(i),k=Math.round(P.getX(v)*q)+','+Math.round(P.getY(v)*q)+','+Math.round(P.getZ(v)*q);let j=ids.get(k);if(j===undefined){j=ids.size;ids.set(k,j)}id[i]=j}
   const par=new Int32Array(ids.size).map((_,i)=>i),fd=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};for(let i=0;i<t*3;i+=3){par[fd(id[i])]=fd(id[i+1]);par[fd(id[i+1])]=fd(id[i+2])}
   const by=new Map();for(let i=0;i<t;i++){const r=fd(id[i*3]);let a=by.get(r);if(!a)by.set(r,a=[]);a.push(i)}let L=[...by.values()].sort((a,b)=>b.length-a.length);const small=L.filter((a,i)=>i>=120||a.length<t*.0005),big=L.filter(a=>!small.includes(a));if(small.length)big.push(small.flat());
   for(const a of big){const ng=new T.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],z=A.itemSize,arr=new Float32Array(a.length*3*z);let w=0;for(const f of a)for(let j=0;j<3;j++){const v=at(f*3+j);for(let y=0;y<z;y++)arr[w++]=y===0?A.getX(v):y===1?A.getY(v):y===2?A.getZ(v):A.getW(v)}ng.setAttribute(k,new T.BufferAttribute(arr,z))}out.push([m,ng])}}
  if(out.length<2){toast('This model is one solid piece, so it cannot be taken apart. Ask Claude to build it from parts.');return}
  out.forEach(([m,g],i)=>{const o=new T.Mesh(g,m.material);o.userData={orig:m.userData.orig,label:'Part '+(i+1)};o.position.copy(m.position);o.quaternion.copy(m.quaternion);o.scale.copy(m.scale);(m===inner?root:m.parent).add(o);o._from=m});
  if(c.m.includes(inner)){const G=new T.Group();G.rotation.copy(inner.rotation);for(const[,] of out);const kids=root.children.filter(o=>o._from);for(const o of kids){o.rotation.set(0,0,0);o.position.set(0,0,0);o.scale.set(1,1,1);G.add(o)}root.remove(inner);G.scale.copy(inner.scale);inner=G;root.add(G)}else for(const m of c.m)m.parent.remove(m);
  root.traverse(o=>delete o._from);take();M.stale=true;applyMat();redo();toast(C.length+' parts found')}
 /* the product as it is now, in one GLB */
 async function file(){await needEx('exporters/GLTFExporter.js');const k0=ex,o0=only;ex=0;only=-1;vis();spread();const G=new T.Group(),iv=new T.Matrix4().copy(inner.matrixWorld).invert(),L=new T.Matrix4().compose(inner.position,new T.Quaternion(),inner.scale);
  for(const c of C)for(const m of c.m){const o=new T.Mesh(m.geometry,m.userData.orig&&m.userData.orig.isMaterial?m.userData.orig:DM);o.name=c.name;o.userData={label:c.name};if(m.userData.part)o.userData.part=m.userData.part;o.applyMatrix4(L.clone().multiply(iv).multiply(m.matrixWorld));G.add(o)}
  ex=k0;only=o0;try{const b=await new Promise((r,j)=>new T.GLTFExporter().parse(G,r,j,{binary:true}));return new File([b],stem(M.name)+'.glb')}finally{redo()}}
 /* equal parts are counted together */
 const groups=()=>{const L=[];C.forEach((c,i)=>{const n=c.name.replace(/[\s_-]*(left|right|front|back|\d+)$/i,'').trim()||c.name,g=L.find(q=>q.n===n&&q.c.s.every((v,k)=>Math.abs(v-c.s[k])<1.5));if(g)g.q++;else L.push({n,c,i,q:1})});return L};
 const csv=()=>{const e=v=>/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':/^[=+@-]/.test(v)?"'"+v:v,R=groups().map((g,i)=>[i+1,e(g.q>1?g.n:g.c.name),g.q,mm(g.c.s[0]),mm(g.c.s[2]),mm(g.c.s[1]),'',''].join(','));const k=M.pt;M.pt='';const nm=base();M.pt=k;saveFile(nm+'-parts.csv',new Blob(['\ufeffNo.,Part,Qty,Width (mm),Depth (mm),Height (mm),Material,Note\r\n'+R.join('\r\n')+'\r\n'],{type:'text/csv'}))};
 async function pdf(){if(building){toast('Rebuilding, try again in a moment');return}const L=groups().slice(0,60),keep=[ex,only],tab=S.tab,pages=[];building=true;ex=0;const t0=S.title||stem(M.name);
  try{for(const g of[null,...L]){busy(g?'Drawing part '+(pages.length)+' of '+L.length+'…':'Drawing the whole product…');await new Promise(r=>setTimeout(r,20));only=g?g.i:-1;const on=C.map(c=>c.on);if(!g)C.forEach(c=>c.on=true);vis();spread();const nm=g?(g.q>1?g.n+' ('+g.q+' pcs)':g.c.name):'';M.pt=nm;applyUpQuiet();await buildDrawing();C.forEach((c,i)=>c.on=on[i]);pages.push({o:OUT.draw,t:t0+(nm?' · '+nm:'')})}}
  catch(e){console.error(e);toast('Could not draw the parts: '+(e.message||e));pages.length=0}
  building=false;[ex,only]=keep;S.tab=tab;redo();if(pages.length)await toPDF(null,'draw',pages)}
 const applyUpQuiet=()=>{applyUp(0);extract()};
 $('#ptEx').oninput=e=>{if(only>=0){only=-1;ui()}ex=+e.target.value/100;vis();spread();moved=true};let moved=false;$('#ptEx').onchange=()=>{if(moved){moved=false;redo()}};
 $('#ptAll').onclick=()=>{only=-1;C.forEach(c=>c.on=true);redo()};$('#ptUndo').onclick=()=>{const u=undo.pop();if(u){setPart(C[u[0]].m[0],JSON.parse(u[1]));after()}};
 $('#ptSplit').onclick=split;$('#ptCsv').onclick=csv;$('#ptPdf').onclick=pdf;$('#ptGlb').onclick=async()=>{try{pick(-1);const b=await file();saveFile(b.name,b)}catch(e){toast('Could not make the 3D file: '+(e.message||e))}};
 /* a click on the model picks the part under the pointer */
 let dn=null;R.domElement.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);R.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>4||C.length<2||e.button){dn=null;return}dn=null;const r=R.domElement.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
  const h=rc.intersectObjects(C.flatMap(c=>c.m.filter(m=>m.visible)),false)[0];const i=h?C.findIndex(c=>c.m.includes(h.object)):-1;pick(i);if(i>=0)$('#ptBox').open=true});
 const res=()=>{$('#ptEx').value=ex*100};
 return{full:()=>sz,take:()=>{take();res()},measure,paint,pick,file}})();

LIB();
setModel(sampleModel(),'Bearing bracket',{sample:true,unit:'mm',up:'y',title:'Bearing bracket'});
setTab(['draw','line','sprite'].includes(S.tab)?S.tab:'draw');
}
