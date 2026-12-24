// 3D data hall: 40 racks, one for each data center
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const box=document.getElementById('hall'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
box.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color('#060d09');S.fog=new T.Fog('#060d09',11,27);
const C=new T.PerspectiveCamera(42,1,.1,60);
S.add(new T.HemisphereLight('#a9d8bd','#0c1f15',1.9));
const sun=new T.DirectionalLight('#dff5e8',2.6);sun.position.set(9,6,4);S.add(sun);
for(const z of[-3.4,0,3.4]){const l=new T.PointLight('#5dffa0',5.5,6,1.6);l.position.set(0,1.9,z);S.add(l)}
// rack front, drawn once
const cv=document.createElement('canvas');cv.width=256;cv.height=640;const g=cv.getContext('2d');
g.fillStyle='#0a100d';g.fillRect(0,0,256,640);
for(let i=0;i<20;i++){const y=16+i*30.4;g.fillStyle=i%5==4?'#26332c':'#1a2520';g.fillRect(14,y,228,26);g.fillStyle='#34453b';g.fillRect(14,y,228,2);g.fillStyle='#0b110e';for(let x=74;x<206;x+=7)g.fillRect(x,y+8,4,12);g.fillStyle='#3d5146';g.fillRect(18,y+5,5,17);g.fillRect(233,y+5,5,17)}
const front=new T.CanvasTexture(cv);front.colorSpace=T.SRGBColorSpace;front.anisotropy=8;
const hc=document.createElement('canvas');hc.width=hc.height=64;const h=hc.getContext('2d'),gr=h.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(.3,'rgba(255,255,255,.2)');gr.addColorStop(1,'rgba(255,255,255,0)');h.fillStyle=gr;h.fillRect(0,0,64,64);
const N=40,U=20,L=N*U*2,hall=new T.Group();
const body=new T.InstancedMesh(new T.BoxGeometry(1.1,2.4,.9),new T.MeshStandardMaterial({color:'#2f4138',roughness:.6,metalness:.1}),N);
const face=new T.InstancedMesh(new T.PlaneGeometry(.84,2.3),new T.MeshStandardMaterial({map:front,roughness:.6,metalness:.05}),N);
const led=new T.InstancedMesh(new T.PlaneGeometry(.03,.03),new T.MeshBasicMaterial({toneMapped:false}),L);
const halo=new T.InstancedMesh(new T.PlaneGeometry(.2,.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(hc),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.75}),L);
const rows=[[-4.2,-1],[-1.7,1],[1.7,-1],[4.2,1]],o=new T.Object3D(),on=new T.Color('#35f07f'),hot=new T.Color('#c9ffdd'),off=new T.Color('#0d2a19'),racks=[];
let n=0,k=0;rows.forEach(([x,d])=>{for(let i=0;i<10;i++){const z=(i-4.5)*.97;racks.push([x,z]);
 o.rotation.set(0,0,0);o.position.set(x,1.25,z);o.updateMatrix();body.setMatrixAt(n,o.matrix);
 o.rotation.y=d*Math.PI/2;o.position.x=x+d*.552;o.updateMatrix();face.setMatrixAt(n++,o.matrix);
 for(let u=0;u<U;u++)for(let s=0;s<2;s++){o.position.set(x+d*.56,.17+u*.1093,z+d*(.24-s*.055));o.updateMatrix();led.setMatrixAt(k,o.matrix);o.position.x+=d*.004;o.updateMatrix();halo.setMatrixAt(k,o.matrix);const c=Math.random()<.72?on:off;led.setColorAt(k,c);halo.setColorAt(k,c);k++}}});
hall.add(body,face,led,halo);
const steel=new T.MeshStandardMaterial({color:'#3a4d43',roughness:.5,metalness:.15});
rows.forEach(([x])=>{const t=new T.Mesh(new T.BoxGeometry(.5,.05,10.4),steel);t.position.set(x,2.92,0);hall.add(t);for(let z=-4.5;z<=4.5;z+=3){const p=new T.Mesh(new T.BoxGeometry(.04,.46,.04),steel);p.position.set(x,2.68,z);hall.add(p)}});
// data moving along the cable trays
const pk=new T.InstancedMesh(new T.BoxGeometry(.05,.04,.42),new T.MeshBasicMaterial({color:'#7dffb0',toneMapped:false}),28);pk.frustumCulled=false;const P=Array.from({length:28},(_,i)=>({x:rows[i%4][0]+(Math.random()-.5)*.36,z:Math.random()*10.4-5.2,v:(1+Math.random()*1.8)*(i%2?1:-1)}));hall.add(pk);
S.add(hall);
const mirror=new T.Group();[body,face,led].forEach(m=>mirror.add(m.clone()));mirror.scale.y=-1;S.add(mirror);
const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({color:'#08120c',transparent:true,opacity:.74}));floor.rotation.x=-Math.PI/2;S.add(floor);
const grid=new T.GridHelper(48,48,'#1d3a29','#12241a');grid.position.y=.004;S.add(grid);
// case-study labels fixed to racks
const tags=[...box.querySelectorAll('[data-rack]')].map(el=>{const[x,z]=racks[+el.dataset.rack];return{el,p:new T.Vector3(x,3.15,z)}});
let W=1,H=1;function size(){W=box.clientWidth;H=box.clientHeight;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();if(!vis)draw(0)}
let yaw=0,tilt=0,ty=0,tt=0,mode=1,b=1,walk=0,vis=false,last=0,time=0;
const a=new T.Vector3(),la=new T.Vector3(),q=new T.Vector3(),lq=new T.Vector3(),v=new T.Vector3();
function draw(dt){time+=dt;yaw+=(ty-yaw)*Math.min(1,dt*7||1);tilt+=(tt-tilt)*Math.min(1,dt*7||1);
 b=calm||!dt?mode:b+(mode-b)*Math.min(1,dt*2.2);const e=b*b*(3-2*b);
 const r=13.6*Math.max(1,1.3/C.aspect),th=.72+yaw+Math.sin(time*.16)*.16*(calm?0:1),ph=1.1-tilt*.5;
 a.set(Math.sin(th)*Math.sin(ph)*r,Math.cos(ph)*r+.7,Math.cos(th)*Math.sin(ph)*r);la.set(0,.55,0);S.fog.near=6+(r-6)*(1-e);S.fog.far=20+(r+4)*(1-e);
 if(mode&&!calm)walk+=dt*.24;const z=5.7-(1-Math.cos(walk))*4.4;q.set(0,1.62,z);const w=yaw*1.1;lq.set(-Math.sin(w)*5,1.45+tilt*2,z-Math.cos(w)*5);
 C.position.lerpVectors(a,q,e);v.lerpVectors(la,lq,e);C.lookAt(v);
 if(dt&&!calm){for(let i=0;i<26;i++){const j=Math.random()*L|0,c=Math.random()<.72?(Math.random()<.07?hot:on):off;led.setColorAt(j,c);halo.setColorAt(j,c)}led.instanceColor.needsUpdate=halo.instanceColor.needsUpdate=true}
 o.rotation.set(0,0,0);P.forEach((p,i)=>{p.z+=p.v*(calm?0:dt);if(p.z>5.1)p.z=-5.1;if(p.z<-5.1)p.z=5.1;o.position.set(p.x,2.97,p.z);o.updateMatrix();pk.setMatrixAt(i,o.matrix)});pk.instanceMatrix.needsUpdate=true;
 R.render(S,C);
 tags.forEach(t=>{v.copy(t.p).project(C);const x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H,ok=b<.25&&v.z<1&&x>40&&x<W-40&&y>20;t.el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;t.el.classList.toggle('hid',!ok)})}
function loop(t){if(!vis)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;draw(dt)}
new IntersectionObserver(e=>{const now=e[e.length-1].isIntersecting;if(now&&!vis){vis=true;last=performance.now();requestAnimationFrame(loop)}else vis=now}).observe(box);
new ResizeObserver(size).observe(box);size();
let d=null;const el=R.domElement;el.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!d)return;ty-=(e.clientX-d[0])*.006;tt=Math.max(-.6,Math.min(.9,tt+(e.clientY-d[1])*.004));d=[e.clientX,e.clientY]});
['pointerup','pointercancel'].forEach(x=>el.addEventListener(x,()=>d=null));
box.querySelectorAll('[data-mode]').forEach(x=>x.onclick=()=>{mode=+x.dataset.mode;ty=tt=0;if(mode)walk=0;box.querySelectorAll('[data-mode]').forEach(y=>y.setAttribute('aria-pressed',y==x))});
box.classList.add('ready');window.hallStats=()=>({calls:R.info.render.calls,tris:R.info.render.triangles,tags:tags.filter(t=>!t.el.classList.contains('hid')).length,mode,b});
