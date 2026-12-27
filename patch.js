// Skill patch panel: certificates on the left, skills in the middle, real work on the right, cables show the proof
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const pp=document.getElementById('pp'),box=pp.querySelector('.pps'),info=pp.querySelector('.ppi'),keys=pp.querySelector('.ppk'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const GREEN='#35f07f',BLUE='#58b8ff';
// everything is read from the plain list, so both versions always say the same
const skills=[],certs=new Map,work=new Map,links=[];
pp.querySelectorAll('.ppa details').forEach((d,s)=>{skills.push({t:d.querySelector('summary').textContent,p:d.querySelector('p').textContent,k:'s'});
 d.querySelectorAll('[data-pc]').forEach(e=>{certs.has(e.dataset.pc)||certs.set(e.dataset.pc,{t:e.querySelector('b').textContent,u:e.querySelector('small').textContent,img:e.querySelector('img'),dk:!!e.querySelector('.dk'),o:+e.dataset.o,k:'c'});links.push({s,k:'c',id:e.dataset.pc})});
 d.querySelectorAll('[data-pw]').forEach(e=>{work.has(e.dataset.pw)||work.set(e.dataset.pw,{t:e.querySelector('b').textContent,u:e.querySelector('small').textContent,cs:e.dataset.pw,o:+e.dataset.o,k:'w'});links.push({s,k:'w',id:e.dataset.pw})})});
const order=m=>[...m.entries()].sort((a,b)=>a[1].o-b[1].o).map(([id,v])=>(v.id=id,v)),C=order(certs),W=order(work);
await Promise.all([...C.map(c=>{const i=new Image;i.src=c.img.src;c.im=i;return i.decode().catch(()=>c.im=null)}),...['600 50px "IBM Plex Sans"','400 40px "IBM Plex Sans"','500 40px "IBM Plex Mono"'].map(f=>document.fonts.load(f).catch(()=>{}))]);
const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;box.append(R.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,80),G=new T.Group();S.add(G);
S.add(new T.HemisphereLight('#d6f0e2','#0c1f15',1.9));const key=new T.DirectionalLight('#eafff2',2);key.position.set(2,6,9);S.add(key);
const PW=3.5,PH=6.2,steel=new T.MeshStandardMaterial({color:'#33473d',roughness:.5,metalness:.2}),sideM=new T.MeshStandardMaterial({color:'#24382d',roughness:.6});
function face(d,h){const w=900,H=Math.round(h/PW*w),c=document.createElement('canvas');c.width=w;c.height=H;const g=c.getContext('2d');
 g.fillStyle=d.k=='s'?'#1b3326':'#14251c';g.fillRect(0,0,w,H);g.fillStyle='#2d4a3b';g.fillRect(0,0,w,3);g.fillRect(0,H-3,w,3);g.textBaseline='middle';
 let x=d.k=='c'?28:74;
 if(d.k=='c'){const lh=H-30,lw=130;g.fillStyle=d.dk?'#10243a':'#fff';g.beginPath();g.roundRect(x,15,lw,lh,12);g.fill();if(d.im){const k=Math.min((lw-20)/d.im.width,(lh-16)/d.im.height);g.drawImage(d.im,x+(lw-d.im.width*k)/2,15+(lh-d.im.height*k)/2,d.im.width*k,d.im.height*k)}x+=lw+24}
 const max=w-x-(d.k=='w'?30:74),fit=(s,wt,px)=>{do g.font=`${wt} ${px}px "IBM Plex Sans"`;while(g.measureText(s).width>max&&--px>20)};
 g.fillStyle='#edf4ef';if(d.k=='s'){g.textAlign='center';fit(d.t,600,56);g.fillText(d.t,w/2,H/2+2)}
 else{fit(d.t,600,46);g.fillText(d.t,x,H/2-19);g.fillStyle='#a9bdb1';fit(d.u,400,34);g.fillText(d.u,x,H/2+27)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
const units=[],hits=[];
function panel(list,x,z,ry){const p=new T.Group();p.position.set(x,0,z);p.rotation.y=ry;G.add(p);
 for(const s of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(.1,PH+.2,.5),steel);b.position.set(s*(PW/2+.09),0,-.1);p.add(b)}
 for(const s of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(PW+.28,.09,.5),steel);b.position.set(0,s*(PH/2+.1),-.1);p.add(b)}
 const h=PH/list.length;list.forEach((d,i)=>{const t=face(d,h-.05),fr=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.3,roughness:.7}),m=new T.Mesh(new T.BoxGeometry(PW,h-.05,.34),[sideM,sideM,sideM,sideM,fr,sideM]);
  m.position.y=PH/2-h*(i+.5);p.add(m);const col=d.k=='w'?BLUE:GREEN,edge=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:col,transparent:true,opacity:0,toneMapped:false}));m.add(edge);
  const port=s=>{const o=new T.Mesh(new T.BoxGeometry(.17,.17,.06),new T.MeshBasicMaterial({color:'#07100b'}));o.position.set(s*(PW/2-.15),0,.18);m.add(o);return o};
  Object.assign(d,{m,fr,edge,i,on:0,L:d.k!='c'?port(-1):null,R:d.k!='w'?port(1):null});m.userData.d=d;units.push(d);hits.push(m)})}
panel(C,-5.35,.75,.3);panel(skills,0,0,0);panel(W,5.35,.75,-.3);G.updateMatrixWorld(true);
const at=(o,z=.05)=>o.localToWorld(new T.Vector3(0,0,z));
links.forEach(l=>{const s=skills[l.s],d=(l.k=='c'?C:W).find(x=>x.id==l.id),sg=l.k=='c'?-1:1,a=at(sg<0?s.L:s.R),b=at(sg<0?d.R:d.L);l.d=d;l.sk=s;
 const mid=(a.y+b.y)/2-.18,cu=new T.CatmullRomCurve3([a,new T.Vector3(a.x+sg*.12,a.y-.02,a.z+.38),new T.Vector3((a.x+b.x)/2,mid,Math.max(a.z,b.z)+.42),new T.Vector3(b.x-sg*.12,b.y-.02,b.z+.32),b]);l.cu=cu;
 const dim=new T.Mesh(new T.TubeGeometry(cu,36,.016,6),new T.MeshStandardMaterial({color:'#3a5547',transparent:true,opacity:.5,roughness:.8}));G.add(dim);
 const col=l.k=='c'?GREEN:BLUE;l.geo=new T.TubeGeometry(cu,60,.04,10);l.n=l.geo.index.count;l.geo.setDrawRange(0,0);G.add(new T.Mesh(l.geo,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.45,roughness:.5})));
 l.dot=new T.Mesh(new T.SphereGeometry(.075,14,14),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}));l.dot.visible=false;G.add(l.dot);l.g=0;l.ph=Math.random()});
let sel=null,hov=null;
const linked=d=>links.filter(l=>l.sk==d||l.d==d);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
function pick(d){sel=d;const ls=linked(d);links.forEach(l=>{l.act=ls.includes(l);if(l.act)l.g=0});d.lit=true;units.forEach(u=>u.lit=u==d||ls.some(l=>l.sk==u||l.d==u));
 info.replaceChildren();const a=el('div'),b=el('div','ppb');a.append(el('small','ppt',{s:'Selected skill',c:'Selected certificate',w:'Selected experience'}[d.k]),el('b','',d.t),el('p','',d.k=='s'?d.p:(d.k=='c'?'This certificate supports: ':'This work shows: ')+ls.map(l=>l.sk.t).join(', ')+'.'));
 const ws=d.k=='s'?ls.filter(l=>l.k=='w').map(l=>l.d):d.k=='w'?[d]:[];if(ws.length)b.append(el('small','ppt',d.k=='s'?'Where I used it (click to read)':'Click to read'));ws.forEach(w=>{const q=el('button','',w.t+' →');q.type='button';q.title='Read the case study';q.onclick=()=>openCS(w.cs);b.append(q)});info.append(a,b);
 keys.querySelectorAll('button').forEach((k,i)=>k.setAttribute('aria-pressed',skills[i]==d))}
skills.forEach(s=>{const b=el('button','',s.t);b.type='button';b.onclick=b.onfocus=()=>sel!=s&&pick(s);keys.append(b)});
let w=1,h=1;function size(){w=box.clientWidth;h=box.clientHeight;if(!w)return;R.setSize(w,h,false);cam.aspect=w/h;const tn=Math.tan(12*Math.PI/180),D=Math.max((PH+.75)/2/tn+1.3,(5.35*2+PW+.3)/2/tn/cam.aspect+1.3);cam.position.set(0,.35,D);cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();const v=new T.Vector3(5.35,PH/2,.75).project(cam);pp.querySelector(".pph").style.maxWidth=Math.round(v.x*w/2*3)+"px"}
let vis=false,last=0,tt=0,mx=0,my=0;
function loop(t){if(!vis)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;tt+=dt;const k=calm?1:Math.min(1,dt*7);
 G.rotation.y+=((calm?0:mx*.07)-G.rotation.y)*Math.min(1,dt*4);G.rotation.x+=((calm?0:my*.035)-G.rotation.x)*Math.min(1,dt*4);
 units.forEach(u=>{u.on+=((u.lit?1:u==hov?.45:0)-u.on)*k;u.m.position.z=u.on*(u==sel?.16:.07);u.fr.emissiveIntensity=.2+u.on*.75;u.edge.material.opacity=u.on;for(const p of[u.L,u.R])p&&p.material.color.set(u.lit?(p==u.L&&u.k=='s'?GREEN:u.k=='s'?BLUE:u.k=='w'?BLUE:GREEN):'#07100b')});
 links.forEach(l=>{l.g=l.act?(calm?1:Math.min(1,l.g+dt*1.7)):Math.max(0,l.g-dt*4);const e=1-(1-l.g)**3;l.geo.setDrawRange(0,Math.floor(l.n*e/60)*60);l.dot.visible=!calm&&l.act&&l.g>=1;if(l.dot.visible)l.dot.position.copy(l.cu.getPointAt((tt*.38+l.ph)%1))});
 R.render(S,cam)}
let first=true;new IntersectionObserver(e=>{const n=e[e.length-1];if(n.intersectionRatio>.35&&first){first=false;if(!sel)pick(skills[0])}const v=n.isIntersecting;if(v&&!vis){vis=true;last=performance.now();requestAnimationFrame(loop)}else vis=v},{threshold:[0,.4]}).observe(box);
new ResizeObserver(size).observe(box);size();
const ray=new T.Raycaster,mp=new T.Vector2,hit=e=>{const r=box.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*2-1;my=(e.clientY-r.top)/r.height*2-1;mp.set(mx,-my);ray.setFromCamera(mp,cam);const o=ray.intersectObjects(hits,false)[0];return o?o.object.userData.d:null};
box.addEventListener('pointermove',e=>{hov=hit(e);box.style.cursor=hov?'pointer':''});box.addEventListener('pointerleave',()=>{hov=null;mx=my=0});box.addEventListener('click',e=>{const d=hit(e);if(d)pick(d)});
pp.classList.add('on3d');
window.patchState=()=>({sel:sel&&sel.t,active:links.filter(l=>l.act).map(l=>l.sk.t+' > '+l.id),links:links.length,vis});
