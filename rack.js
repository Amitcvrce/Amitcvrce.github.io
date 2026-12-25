// Career rack: one server per role, height = years in the role
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const box=document.getElementById('crack'),jobs=[...document.querySelectorAll('.career .job')],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
await Promise.all(['600 90px "IBM Plex Sans"','400 50px "IBM Plex Sans"','500 50px "IBM Plex Mono"'].map(f=>document.fonts.load(f))).catch(()=>{});
// page order: newest first
const D=[[5,'2021','DC service delivery','Mercedes-Benz R&D'],[5,'2016','EDC infrastructure','Mercedes-Benz R&D'],[2,'2014','DB2 DBA','Guardian Life'],[1,'2013','DemandTec'],[1,'2012','Royal Bank of Scotland'],[3,'2009','Mainframe DB2','Lloyds']];
const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;box.append(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(26,1,.1,60),G=new T.Group();S.add(G);
S.add(new T.HemisphereLight('#cfeedd','#0c1f15',1.8));const key=new T.DirectionalLight('#eafff2',2.4);key.position.set(4,6,8);S.add(key);
const U=.3,WD=2.5,HT=17*U,steel=new T.MeshStandardMaterial({color:'#33473d',roughness:.55,metalness:.15});
const bar=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),steel);m.position.set(x,y,z);G.add(m)};
for(const x of[-1,1])for(const z of[-.75,.75])bar(.12,HT+.24,.12,x*(WD/2+.1),0,z);
for(const y of[-1,1]){bar(WD+.32,.12,1.62,0,y*(HT/2+.12),0)}
function face(h,d){const w=1024,H=Math.round(h/WD*w),c=document.createElement('canvas');c.width=w;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#14251c';g.fillRect(0,0,w,H);g.fillStyle='#294536';g.fillRect(0,0,w,5);g.fillRect(0,H-5,w,5);
 g.fillStyle='#0a140e';for(let y=26;y<H-24;y+=22)for(let x=800;x<975;x+=22)g.fillRect(x,y,13,12);
 g.textBaseline='middle';if(d.length<4){g.fillStyle='#35f07f';g.font='500 62px "IBM Plex Mono"';g.fillText(d[1],84,H/2+2);g.fillStyle='#edf4ef';g.font='600 60px "IBM Plex Sans"';g.fillText(d[2],258,H/2+2,520)}
 else{const m=H/2,k=d[0]>3?1.4:d[0]>2?1.25:.95;g.fillStyle='#35f07f';g.font=`500 ${52*k}px "IBM Plex Mono"`;g.fillText(d[1],84,m-68*k);g.fillStyle='#edf4ef';g.font=`600 ${66*k}px "IBM Plex Sans"`;g.fillText(d[2],84,m,690);g.fillStyle='#a3b6aa';g.font=`400 ${50*k}px "IBM Plex Sans"`;g.fillText(d[3],84,m+68*k,690)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
let top=HT/2;const units=D.map((d,i)=>{const h=d[0]*U-.035,t=face(h,d),side=new T.MeshStandardMaterial({color:'#24382d',roughness:.6}),fr=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.25,roughness:.7});
 const m=new T.Mesh(new T.BoxGeometry(WD,h,1.45),[side,side,side,side,fr,side]);m.position.y=top-d[0]*U/2;top-=d[0]*U;m.userData.i=i;
 const leds=[];for(let k=0;k<d[0];k++){const l=new T.Mesh(new T.PlaneGeometry(.055,.055),new T.MeshBasicMaterial({color:'#35f07f',toneMapped:false}));l.position.set(-WD/2+.1,h/2-U*(k+.5)+.018,.73);m.add(l);leds.push(l)}
 const edge=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:'#35f07f',transparent:true,opacity:0,toneMapped:false}));m.add(edge);G.add(m);return{m,fr,leds,edge,z:7,on:0}});
let W=1,H=1;function size(){W=box.clientWidth;H=box.clientHeight;if(!W)return;R.setSize(W,H,false);C.aspect=W/H;const need=Math.max((HT+.75)/2,(WD+.95)/2/C.aspect);C.position.set(0,.25,need/Math.tan(13*Math.PI/180)+1.4);C.lookAt(0,0,0);C.updateProjectionMatrix()}
let act=0,hov=-1,px=0,yaw=.5,t0=0,vis=false,last=0;
const pick=()=>{const y=innerHeight*.42;let a=0;jobs.forEach((j,i)=>{if(j.getBoundingClientRect().top<=y)a=i});act=a};addEventListener('scroll',pick,{passive:true});pick();
function loop(t){if(!vis)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;t0+=dt;
 yaw+=((calm?.32:.32+px*.35+Math.sin(t0*.5)*.05)-yaw)*Math.min(1,dt*4);G.rotation.y=yaw;G.rotation.x=.05;
 units.forEach((u,i)=>{const go=calm||t0>.25+(units.length-1-i)*.24,k=Math.min(1,dt*(calm?60:6));u.m.visible=go||u.z<6.9;
  if(go)u.z+=((i==act?.42:i==hov?.2:0)-u.z)*k;u.m.position.z=u.z;u.on+=((i==act?1:i==hov?.5:0)-u.on)*k;u.fr.emissiveIntensity=.22+u.on*.85;u.edge.material.opacity=u.on;
  if(!calm&&Math.random()<.12){const l=u.leds[Math.random()*u.leds.length|0];l.material.color.set(Math.random()<.75?'#35f07f':'#1d4a30')}});
 R.render(S,C)}
new IntersectionObserver(e=>{const n=e[e.length-1].isIntersecting;if(n&&!vis){vis=true;last=performance.now();requestAnimationFrame(loop)}else vis=n}).observe(box);
new ResizeObserver(size).observe(box);size();
const ray=new T.Raycaster(),mp=new T.Vector2(),hit=e=>{const r=box.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);px=mp.x;ray.setFromCamera(mp,C);const h=ray.intersectObjects(units.map(u=>u.m),false)[0];return h?h.object.userData.i:-1};
box.addEventListener('pointermove',e=>{hov=hit(e);box.style.cursor=hov<0?'':'pointer'});box.addEventListener('pointerleave',()=>{hov=-1;px=0});
box.addEventListener('click',e=>{const i=hit(e);if(i>=0)scrollTo({top:jobs[i].getBoundingClientRect().top+scrollY-110,behavior:calm?'auto':'smooth'})});
window.rackState=()=>({act,z:units.map(u=>+u.z.toFixed(2)),vis});
