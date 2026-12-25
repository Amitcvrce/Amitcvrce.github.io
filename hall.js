// The whole data center: control room, server hall, network, storage, power, cooling, security
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const box=document.getElementById('hall'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
box.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color('#060d09');S.fog=new T.Fog('#060d09',40,95);
const C=new T.PerspectiveCamera(38,1,.1,200);
S.add(new T.HemisphereLight('#e6edf0','#1c2326',1.75));
const sun=new T.DirectionalLight('#ffffff',2.5);sun.position.set(14,26,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-28,right:28,top:22,bottom:-22,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;S.add(sun);
const G='#35f07f',AMB='#ffc061',ICE='#5fbcff',RED='#ff5a4f',INK='#edf4ef',MUTE='#a3b6aa';
const o=new T.Object3D(),unit=new T.BoxGeometry(1,1,1);
// boxes are collected first, then drawn together. y is the bottom of the box
const solid=[],glow=[],glass=[];
const b=(x,y,z,w,h,d,c,l=solid)=>l.push([x,y+h/2,z,w,h,d,c]);
const cyl=[],discs=[];
const flush=(list,geo,mat,shadow)=>{const m=new T.InstancedMesh(geo,mat,list.length),c=new T.Color();list.forEach((p,i)=>{o.rotation.set(0,0,0);o.position.set(p[0],p[1],p[2]);o.scale.set(p[3],p[4],p[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(p[6]))});o.scale.set(1,1,1);m.castShadow=m.receiveShadow=!!shadow;S.add(m);return m};
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

// rooms: floor and low glass walls
const rooms=[[-1,-4,15,12.4,'#4a5358'],[11.7,-4,9.4,12.4,'#465055'],[-13.2,-4,8.4,12.4,'#3b3a34'],[-1,8.6,15,9,'#2b363d'],[11.7,8.6,9.4,9,'#37403d'],[-13.2,8.6,8.4,9,'#343c3f']];
b(-.4,-.3,2,35.4,.28,24.4,'#111d17');
rooms.forEach(([x,z,w,d,c])=>{b(x,-.02,z,w,.05,d,c);
 [[x,z-d/2,w,.1],[x,z+d/2,w,.1]].forEach(([a,e,u,v])=>{b(a,0,e,u,.12,v,'#6b767b');b(a,.12,e,u,1.05,.05,'#d3e8f2',glass)});
 [[x-w/2,z,.1,d],[x+w/2,z,.1,d]].forEach(([a,e,u,v])=>{b(a,0,e,u,.12,v,'#6b767b');b(a,.12,e,.05,1.05,v,'#d3e8f2',glass)})});
const tiles=(x,z,w,d,c)=>{const p=[];for(let i=-w/2;i<=w/2+.01;i+=.6)p.push(x+i,.036,z-d/2,x+i,.036,z+d/2);for(let i=-d/2;i<=d/2+.01;i+=.6)p.push(x-w/2,.036,z+i,x+w/2,.036,z+i);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));S.add(new T.LineSegments(g,new T.LineBasicMaterial({color:c})))};
tiles(-1,-4,15,12.4,'#646f75');tiles(11.7,-4,9.4,12.4,'#5f6a70');

// rack fronts
const slots=(g,n,f)=>{g.fillStyle='#0b120e';g.fillRect(0,0,256,640);const h=608/n;for(let i=0;i<n;i++)f(16+i*h,h-4,i)};
const bay=(g,y,h,c)=>{g.fillStyle=c;g.fillRect(14,y,228,h);g.fillStyle='rgba(255,255,255,.09)';g.fillRect(14,y,228,2)};
const fronts={
 server:canvas(256,640,g=>slots(g,20,(y,h,i)=>{bay(g,y,h,['#23272a','#2b3034','#1d2123','#343a3f'][i%7%4]);if(i%5==3){for(let k=0;k<6;k++){g.fillStyle='#454d53';g.fillRect(76+k*26,y+5,22,17)}}else{g.fillStyle='#0a0c0d';for(let x=74;x<230;x+=6)g.fillRect(x,y+7,3,13)}})),
 network:canvas(256,640,g=>slots(g,12,(y,h,i)=>{bay(g,y,h,i%3==2?'#17191b':'#2a3036');if(i%3==2)return;for(let k=0;k<13;k++){g.fillStyle='#08090a';g.fillRect(66+k*13,y+8,10,10);g.fillRect(66+k*13,y+24,10,10);if((k*7+i*3)%5){g.fillStyle=[ICE,AMB,'#e9edf0',ICE][(k+i)%4];g.fillRect(69+k*13,y+16,4,h-18)}}})),
 storage:canvas(256,640,g=>slots(g,8,(y,h)=>{bay(g,y,h,'#30363a');for(let k=0;k<11;k++){g.fillStyle='#565f65';g.fillRect(56+k*17,y+7,13,h-14)}}))};
const plane=new T.PlaneGeometry(1,1),lists={server:[],network:[],storage:[]};
const rack=(x,z,d,kind)=>{b(x,.04,z,.77,2.15,1,'#24282b');lists[kind].push([x,1.12,z+d*.506,d])};
[[-8.5,1],[-5.3,-1],[-3.7,1],[-.5,-1]].forEach(([z,d])=>{for(let i=0;i<15;i++)rack(-6.6+i*.8,z,d,'server')});
for(let i=0;i<9;i++){rack(8.5+i*.8,-7.4,1,'network');rack(8.5+i*.8,-2.6,1,'storage')}
Object.entries(lists).forEach(([k,l])=>{const m=new T.InstancedMesh(plane,new T.MeshStandardMaterial({map:fronts[k],emissive:'#fff',emissiveMap:fronts[k],emissiveIntensity:.35,roughness:.6}),l.length);l.forEach(([x,y,z,d],i)=>{o.position.set(x,y,z);o.rotation.set(0,d>0?0:Math.PI,0);o.scale.set(.68,2.04,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});o.scale.set(1,1,1);S.add(m)});
// status lights: mostly green, with blue, amber, white and the odd red
const LEDS=[],mix=()=>{const q=Math.random();return q<.5?G:q<.72?ICE:q<.86?AMB:q<.95?'#f2f7ff':q<.965?RED:'#15191b'};
Object.values(lists).forEach(l=>l.forEach(([x,y,z,d])=>{for(let u=0;u<20;u++)for(let s=0;s<3;s++)LEDS.push([x+d*(-.275+s*.045),.145+u*.0968,z+d*.006])}));
const led=new T.InstancedMesh(unit,new T.MeshBasicMaterial({toneMapped:false}),LEDS.length),lc=new T.Color();LEDS.forEach((p,i)=>{o.position.set(...p);o.rotation.set(0,0,0);o.scale.set(.021,.021,.01);o.updateMatrix();led.setMatrixAt(i,o.matrix);led.setColorAt(i,lc.set(mix()))});o.scale.set(1,1,1);led.frustumCulled=false;S.add(led);
// two contained cold aisles: perforated floor, light strips, end doors, glass roof
const perf=canvas(256,256,g=>{g.fillStyle='#b9c4c9';g.fillRect(0,0,256,256);g.fillStyle='#59646a';for(let x=0;x<14;x++)for(let y=0;y<14;y++){g.beginPath();g.arc(30+x*15,30+y*15,3.6,0,7);g.fill()}g.strokeStyle='#7d888e';g.lineWidth=6;g.strokeRect(0,0,256,256)});perf.wrapS=perf.wrapT=T.RepeatWrapping;perf.repeat.set(17,3);
const sign=n=>canvas(512,96,g=>{g.fillStyle='#1767a8';g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='600 54px "IBM Plex Sans",Arial';g.textAlign='center';g.fillText('Cold aisle '+n,256,67)});
[-6.9,-2.1].forEach((z,n)=>{const m=new T.Mesh(plane,new T.MeshStandardMaterial({map:perf,roughness:.7}));m.rotation.x=-Math.PI/2;m.scale.set(12.2,2.16,1);m.position.set(-1,.045,z);m.receiveShadow=true;S.add(m);
 for(const s of[-1.09,1.09]){b(-1,.045,z+s,12.1,.03,.04,'#d8f1ff',glow);b(-1,2.2,z+s,12.2,.07,.07,'#9aa5ab')}
 b(-1,2.24,z,12.2,.03,2.1,'#d3e8f2',glass);for(let i=0;i<=6;i++)b(-7.05+i*2.02,2.22,z,.05,.06,2.18,'#9aa5ab');
 for(const x of[-7.05,5.05]){for(const s of[-1.06,0,1.06])b(x,.05,z+s,.07,2.2,.06,'#9aa5ab');b(x,.05,z,.03,2.15,2.1,'#d3e8f2',glass);for(const s of[-1,1]){const q=new T.Mesh(plane,new T.MeshBasicMaterial({map:sign(n+1)}));q.position.set(x+s*.05,1.96,z);q.rotation.y=s*Math.PI/2;q.scale.set(1.3,.24,1);S.add(q)}}});
[-8.5,-4.5,-.5].forEach(z=>b(-1,2.75,z,12.6,.06,.45,'#7b868c'));
[-7.4,-2.6].forEach(z=>b(8.4,2.75,z,9,.06,.4,'#7b868c'));b(5.6,2.75,-4.5,.4,.06,8.4,'#7b868c');

// cooling: units on the back wall, chillers and pipes outside
for(let i=0;i<6;i++){const x=-6.9+i*2.36;b(x,.04,-9.75,1.5,2.3,.7,'#8f9a9f');b(x,1.45,-9.385,1.2,.6,.03,'#1a2623');for(let k=0;k<4;k++)b(x,1.52+k*.14,-9.36,1.1,.04,.03,ICE,glow);b(x,2.3,-10.6,.16,.16,2,'#6aa9c4')}
b(-1,2.28,-11.6,13,.2,.2,'#6aa9c4');b(-1,1.9,-11.6,13,.2,.2,'#4d7f95');
const fans=[];for(let i=0;i<4;i++){const x=-6.4+i*3.6;b(x,0,-13.6,3,1.5,2.2,'#8b969b');b(x,.25,-12.49,2.6,.95,.03,'#25332d');for(const dx of[-.75,.75]){cyl.push([x+dx,1.56,-13.6,.62,.16,.62,'#2a3933']);fans.push([x+dx,1.67,-13.6])}b(x+1.1,1.2,-12.2,.14,.8,1.3,'#6aa9c4')}

// power: switchgear, UPS, batteries, generators outside
for(let i=0;i<7;i++){b(-16.2+i*.98,.04,-9.4,.92,2.3,.9,'#55594c');b(-16.2+i*.98,1.6,-8.93,.5,.28,.03,AMB,glow);b(-16.2+i*.98,.9,-8.94,.6,.06,.03,'#1d1f18')}
for(let i=0;i<4;i++){b(-16+i*1.8,.04,-5.6,1.5,2,1,'#6a6d5c');b(-16+i*1.8,1.25,-5.08,.7,.4,.03,'#ffd79a',glow);b(-16+i*1.8,.3,-5.08,1.2,.5,.03,'#2a2b22')}
for(let r=0;r<2;r++)for(let i=0;i<5;i++)for(let s=0;s<3;s++){b(-16.2+i*1.45,.1+s*.55,-2.4+r*1.7,1.3,.42,.8,'#3d4136');b(-16.6+i*1.45,.3+s*.55,-1.99+r*1.7,.12,.08,.02,AMB,glow)}
for(let i=0;i<2;i++){const z=-7.4+i*4.6;b(-21,0,z,4,2.1,2.4,'#6c705e');b(-21,.4,z+1.21,3,1.1,.03,'#272a20');b(-19.5,2.1,z,.9,.5,1.4,'#4b4f41');cyl.push([-22.2,2.7,z,.16,1.2,.16,'#8a8e7a']);b(-18.4,1.4,z,2.2,.14,.14,'#b98a3f')}
b(-8.8,2.95,-3.3,17,.12,.2,'#b98a3f');b(-16,2.95,-6,.2,.12,5.6,'#b98a3f');

for(let i=0;i<4;i++)for(let k=0;k<3;k++)b(-16.45+i*1.8+k*.16,1.72,-5.08,.09,.06,.03,k==2?AMB:G,glow);
for(let i=0;i<7;i++){b(-16.42+i*.98,2.02,-8.93,.08,.08,.03,G,glow);b(-16.2+i*.98,1.15,-8.93,.1,.24,.06,'#c9372c')}
b(-13.2,.035,-4,6.9,.012,.09,'#d8b23a');b(-13.2,.035,-7.6,6.9,.012,.09,'#d8b23a');
b(-9.6,.05,-9.6,.34,1.15,.34,'#c4342b');b(-9.6,1.2,-9.6,.14,.16,.14,'#20262a');
// firewall and load balancer cabinet lights, patch cables between rows
for(let i=0;i<9;i++)b(8.5+i*.8,2.2,-6.88,.5,.05,.03,i<2?RED:i<4?AMB:ICE,glow);
// security and access: desk, gates, cameras
b(-15,.04,7,2.8,1,.8,'#6a747a');b(-15,1.04,6.9,.8,.5,.06,'#0f1814');b(-15,1.08,6.94,.72,.42,.03,G,glow);
for(let i=0;i<4;i++){b(-12.9+i*1.05,.04,9.6,.22,1,1.5,'#a5afb4');b(-12.9+i*1.05,1.04,10.2,.16,.05,.22,G,glow);if(i<3)b(-12.4+i*1.05,.2,9.6,.76,.75,.04,'#d3e8f2',glass)}
b(-9.05,.04,6.2,.14,2.3,1.7,'#7c878d');b(-9.15,1.2,7.3,.05,.3,.2,G,glow);

// people
const head=[],torso=[];
const person=(x,z,sit,c='#4f6b86')=>{const y=sit?.5:.86;torso.push([x,y+.36,z,.24,.36,.2,c]);head.push([x,y+.94,z,.125,.15,.13,'#c9b7a8']);if(sit){b(x,.42,z+.06,.5,.1,.5,'#22272b');b(x,.5,z+.32,.46,.6,.07,'#22272b');b(x,.05,z+.06,.07,.38,.07,'#1a1d20')}else{b(x-.1,.05,z,.13,.85,.16,'#23282d');b(x+.1,.05,z,.13,.85,.16,'#23282d')}};
b(-16.9,.05,8.4,.5,.42,1.9,'#4a5359');b(-16.9,.05,11,.5,.42,1.9,'#4a5359');for(const z of[5,12.4]){b(-9.3,2.3,z,.1,.1,.34,'#e4eaed');b(-9.3,2.33,z+.18,.05,.05,.03,RED,glow)}person(-10.9,7.4,0,'#4f6b86');person(-15,6.1,0);person(-11.85,10.9,0,'#6d7f91');
// control room
const wc=document.createElement('canvas');wc.width=2600;wc.height=700;const wg=wc.getContext('2d'),wall=new T.CanvasTexture(wc);wall.colorSpace=T.SRGBColorSpace;wall.anisotropy=8;
const font=(s,w=500)=>wg.font=`${w} ${s}px "IBM Plex Sans",Arial,sans-serif`;
const lamp=(x,y,rad,c,on)=>{wg.globalAlpha=on?1:.16;if(on){wg.shadowColor=c;wg.shadowBlur=22}wg.fillStyle=c;wg.beginPath();wg.arc(x,y,rad,0,7);wg.fill();wg.globalAlpha=1;wg.shadowBlur=0};
const rag=(x,y,s,rad=15,gap=42)=>[RED,AMB,G].forEach((c,i)=>lamp(x+i*gap,y,rad,c,s==i));
// sample data for display only
function paint(t){const g=wg,P=20,cw=625,X=i=>P+i*(cw+P)+32,w=x=>Math.sin(t*x);g.fillStyle='#04070a';g.fillRect(0,0,2600,700);g.textAlign='left';
 ['Service health','Service levels','Incidents and changes','Facility'].forEach((n,i)=>{g.fillStyle='#0d151c';g.fillRect(P+i*(cw+P),P,cw,610);font(42,600);g.fillStyle='#f1f5f8';g.fillText(n,X(i),86)});
 ['Linux','Windows','Databases','VMware','Network','Storage','Backup','Middleware'].forEach((n,i)=>{const y=148+i*60;font(35);g.fillStyle='#c2ccd4';g.fillText(n,X(0),y+12);const s=i==5?1:i==7&&w(.35)>.3?0:i==7?1:2;rag(X(0)+455,y,s)});
 [['Availability',.86],['Response',.74],['Resolution',.6]].forEach(([n,v],i)=>{const cx=X(1)+(i==2?280:i?420:140),cy=i==2?530:290,q=Math.max(.05,Math.min(.97,v+.035*w(.7+i*.3))),A=u=>Math.PI*(1+u);g.lineWidth=26;[[0,.4,RED],[.4,.7,AMB],[.7,1,G]].forEach(([a,e,c])=>{g.strokeStyle=c;g.beginPath();g.arc(cx,cy,112,A(a)+.02,A(e)-.02);g.stroke()});g.strokeStyle='#f1f5f8';g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(A(q))*88,cy+Math.sin(A(q))*88);g.stroke();g.lineCap='butt';lamp(cx,cy,12,'#f1f5f8');font(33);g.textAlign='center';g.fillStyle='#c2ccd4';g.fillText(n,cx,cy+54);g.textAlign='left'});
 const x=X(2);font(31);g.fillStyle='#c2ccd4';g.fillText('Opened',x+34,142);g.fillText('Closed',x+204,142);g.fillStyle=AMB;g.fillRect(x,120,22,22);g.fillStyle=ICE;g.fillRect(x+170,120,22,22);
 g.strokeStyle='#23303a';g.lineWidth=2;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x,185+k*55);g.lineTo(x+560,185+k*55);g.stroke()}
 [[AMB,0],[ICE,1.1]].forEach(([c,o2])=>{g.strokeStyle=c;g.lineWidth=7;g.beginPath();for(let k=0;k<=28;k++){const y=270+Math.sin(k*.55+t*.25-o2)*42+Math.sin(k*1.3+t*.2)*14;k?g.lineTo(x+k*20,y):g.moveTo(x,y)}g.stroke()});
 font(31);g.fillStyle='#c2ccd4';g.fillText('Changes by day',x,420);[.5,.8,.62,.95,.45,.25,.2].forEach((h,k)=>{const hh=h*130;g.fillStyle=ICE;g.fillRect(x+k*80,575-hh,54,hh);g.fillStyle='#8fa0ac';font(26);g.fillText('MTWTFSS'[k],x+16+k*80,608)});
 const f=X(3);['Power','Cooling','Fire safety','Access'].forEach((n,i)=>{const y=148+i*60;font(35);g.fillStyle='#c2ccd4';g.fillText(n,f,y+12);rag(f+455,y,i==1&&w(.22)>.55?1:2)});
 font(31);g.fillStyle='#c2ccd4';g.fillText('Hall temperature',f,420);g.fillStyle='rgba(53,240,127,.13)';g.fillRect(f,480,560,70);g.strokeStyle=G;g.lineWidth=6;g.beginPath();for(let k=0;k<=28;k++){const y=515+Math.sin(k*.4+t*.3)*18+Math.sin(k*1.1+t*.2)*8;k?g.lineTo(f+k*20,y):g.moveTo(f,y)}g.stroke();
 font(27);g.fillStyle='#8fa0ac';g.fillText('Sample data, for illustration',P+12,674);wall.needsUpdate=true}
paint(0);
const screen=(tex,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}));m.position.set(x,y,z);S.add(m);b(x,y-h/2-.1,z-.12,w+.24,h+.2,.18,'#1b2023')};
screen(wall,-1,2.5,4.75,13.4,3.6);b(-1,.05,4.65,13.4,.6,.3,'#39434a');
// RAG beacon beside the wall
b(6.15,.05,5.1,.1,1.9,.1,'#9aa5ab');const beacon=[[RED,2.55],[AMB,2.25],[G,1.95]].map(([c,y])=>{const m=new T.Mesh(new T.CylinderGeometry(.17,.17,.27,20),new T.MeshBasicMaterial({color:c,toneMapped:false}));m.position.set(6.15,y+.13,5.1);S.add(m);return[m,new T.Color(c)]});
const desk=(x,z)=>{b(x,.72,z,2.5,.07,.95,'#7f8b92');b(x-1.1,.05,z,.08,.68,.8,'#3a4247');b(x+1.1,.05,z,.08,.68,.8,'#3a4247');for(const d of[-.58,.58]){b(x+d,.92,z-.2,1.02,.6,.05,'#101315');b(x+d,.96,z-.165,.94,.52,.02,'#0e1a24',glow);const q=Math.abs(Math.round(x*3+d*7+z*2))%3;if(q==0)for(let k=0;k<5;k++)b(x+d-.34+k*.17,1.01,z-.15,.1,.1+((k*3+q+Math.round(x+20))%4)*.09,.01,k==3?AMB:ICE,glow);else if(q==1)for(let k=0;k<3;k++)for(let c=0;c<4;c++)b(x+d-.33+c*.22,1.03+k*.15,z-.15,.13,.08,.01,k==1&&c==2?AMB:k==2&&c==0&&x>0?RED:G,glow);else for(let k=0;k<12;k++)b(x+d-.38+k*.069,1.14+Math.sin(k*.9+x)*.09+k*.008,z-.15,.06,.03,.01,k>8?AMB:G,glow);b(x+d,.78,z-.2,.1,.16,.1,'#101315')}};
[-5.6,-2.55,.55,3.6].forEach((x,i)=>{desk(x,8);person(x,9.05,1,i%2?'#6d7f91':'#3f5f7f')});
[-4,-1,2].forEach((x,i)=>{desk(x,10.6);person(x,11.65,1,i==1?'#7d8b98':'#4f6b86')});
// service review room
const rev=canvas(1100,560,(g,W,H)=>{g.fillStyle='#0b1a12';g.fillRect(0,0,W,H);g.fillStyle=G;g.fillRect(0,0,W,8);g.font='600 66px "IBM Plex Sans",Arial';g.fillStyle=INK;g.fillText('Service review',50,110);g.font='500 46px "IBM Plex Sans",Arial';['Service levels','Open escalations','Planned changes','Improvements'].forEach((t,i)=>{g.fillStyle=G;g.fillRect(54,176+i*88,30,30);g.fillStyle=MUTE;g.fillText(t,112,206+i*88)})});
screen(rev,11.7,2.1,4.75,5,2.55);b(11.7,.72,9,2,.09,4.8,'#8a7a66');b(11.7,.05,9,.6,.68,3.4,'#3a4247');
for(let i=0;i<3;i++)for(const s of[-1,1]){const x=11.7+s*1.6,z=7.5+i*1.5;person(x,z,1,s>0?'#8b8468':'#4f6b86');b(11.7+s*.62,.82,z,.42,.02,.3,'#2b6f9f',glow)}

const lampM=new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),lamps=flush([-5.5,-3.1,-.7,1.7,4.1].map(x=>[x,3.3,-2.1,1.3,.04,.5,'#fff']),unit,lampM),aisle=[-4.5,-.8,3].map(x=>{const q=new T.PointLight('#f3f9ff',7,7,1.4);q.position.set(x,2.05,-2.1);S.add(q);return q});
flush(solid,unit,new T.MeshStandardMaterial({roughness:.62,metalness:.12}),1);
flush(glow,unit,new T.MeshBasicMaterial({toneMapped:false}));
flush(glass,unit,new T.MeshStandardMaterial({transparent:true,opacity:.13,depthWrite:false,roughness:.1}));
flush(cyl,new T.CylinderGeometry(1,1,1,24),new T.MeshStandardMaterial({roughness:.6}),1);
flush(torso,new T.CapsuleGeometry(.8,.7,4,12),new T.MeshStandardMaterial({roughness:.8}),1);flush(head,new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({roughness:.8}),1);
const ground=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshStandardMaterial({color:'#0a1510',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.31;ground.receiveShadow=true;S.add(ground);
const blade=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:'#9fd6ea'}),fans.length*2);blade.frustumCulled=false;S.add(blade);
// what flows: data green, power amber, cooling blue
const paths=[];const run=(c,n,sp,...p)=>{for(let i=0;i<n;i++)paths.push({c,p,u:i/n,sp})};
[-8.5,-4.5,-.5].forEach(z=>run(G,7,.09,[-7.2,2.84,z],[5.6,2.84,z],[5.6,2.84,-7.4],[12.6,2.84,-7.4]));run(G,5,.1,[12.6,2.84,-2.6],[5.6,2.84,-2.6],[5.6,2.84,-5]);
run(AMB,8,.07,[-16,3.06,-8.8],[-16,3.06,-3.3],[-.4,3.06,-3.3]);[-7.4,-2.8].forEach(z=>run(AMB,2,.25,[-19.4,1.52,z],[-17.4,1.52,z]));
run(ICE,9,.06,[-7.4,2.5,-11.6],[5.4,2.5,-11.6]);run(ICE,9,.06,[5.4,2.12,-11.6],[-7.4,2.12,-11.6]);
paths.forEach(q=>{q.v=q.p.map(a=>new T.Vector3(...a));q.d=[0];for(let i=1;i<q.v.length;i++)q.d.push(q.d[i-1]+q.v[i].distanceTo(q.v[i-1]))});
const flow=new T.InstancedMesh(unit,new T.MeshBasicMaterial({toneMapped:false}),paths.length);flow.frustumCulled=false;paths.forEach((q,i)=>flow.setColorAt(i,new T.Color(q.c)));S.add(flow);

const tags=[...box.querySelectorAll('[data-p]')].map(el=>({el,m:+el.dataset.m,p:new T.Vector3(...el.dataset.p.split(',').map(Number))}));
// zoom views: camera position, then the point it looks at
const ZOOM={3:[[-11.5,6.4,4.6],[-15.3,.7,-5.2]],4:[[1.8,7.2,-3.4],[-.9,.3,-12.2]],5:[[13.6,4.3,3],[11.6,.9,-5]],6:[[-10.6,4.4,15.2],[-12.7,.7,7.6]],7:[[13.6,4,15],[11.7,1.2,7]]};
let W=1,H=1,vis=false,mode=0,yaw=0,tilt=0,ty=0,tt=0,last=0,time=0,walk=0,tick=0,wt=0;
const pos=new T.Vector3(),look=new T.Vector3(),p=new T.Vector3(),l=new T.Vector3(),v=new T.Vector3();let first=true;
function size(){W=box.clientWidth;H=box.clientHeight;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();first=true;if(!vis)draw(0)}
function aim(){const s=calm?0:Math.sin(time*.18),n=Math.max(0,1.5/C.aspect-1);
 if(mode==0){const r=39*(1+n*.62),th=(n?.05:.2)+yaw+s*.1,ph=(n>.5?.5:.68)-tilt*.45;S.fog.near=r+6;S.fog.far=r*2.4;l.set(-2.2,-.4,1.1);p.set(l.x+Math.sin(th)*Math.sin(ph)*r,Math.cos(ph)*r,l.z+Math.cos(th)*Math.sin(ph)*r)}
 else if(mode==1){const x=-1+s*(n?4.2:.9);p.set(x+yaw*4,4.7+tilt*3,17.6+n*2);l.set(x+yaw*-5,1.75,4.8)}
 else if(mode>2){const[a,e]=ZOOM[mode],w=yaw+s*.06,q=1+n*.5,X=(a[0]-e[0])*q,Z=(a[2]-e[2])*q;l.set(...e);p.set(e[0]+X*Math.cos(w)+Z*Math.sin(w),Math.max(1,e[1]+(a[1]-e[1])*q+tilt*4),e[2]-X*Math.sin(w)+Z*Math.cos(w))}
 else{const x=-6.2+(1-Math.cos(walk))*4.4;p.set(x,1.6,-2.1);l.set(x+Math.cos(yaw)*5,1.3+tilt*2,-2.1+Math.sin(-yaw)*5)}}
function draw(dt){time+=dt;if(dt&&!calm){if(++tick%5==0){for(let i=0;i<LEDS.length*.035;i++)led.setColorAt(Math.random()*LEDS.length|0,lc.set(mix()));led.instanceColor.needsUpdate=true}if(time-wt>.12&&mode<2){wt=time;if(mode==1||tick%30==0)paint(time)}}beacon.forEach(([m,c],i)=>m.material.color.copy(c).multiplyScalar(i==(calm||Math.sin(time*.35)<.72?2:1)?1:.16));if(mode==2)walk+=dt*.2;yaw+=(ty-yaw)*Math.min(1,dt*7||1);tilt+=(tt-tilt)*Math.min(1,dt*7||1);aim();
 const k=first||calm?1:Math.min(1,dt*2.6);pos.lerp(p,k);look.lerp(l,k);first=false;C.position.copy(pos);C.lookAt(look);
 paths.forEach((q,i)=>{if(dt&&!calm)q.u=(q.u+dt*q.sp)%1;const D=q.d[q.d.length-1]*q.u;let j=1;while(q.d[j]<D)j++;const a=q.v[j-1],e=q.v[j];o.position.lerpVectors(a,e,(D-q.d[j-1])/(q.d[j]-q.d[j-1]));o.rotation.set(0,Math.abs(e.x-a.x)>Math.abs(e.z-a.z)?0:Math.PI/2,0);o.scale.set(.5,.06,.08);o.updateMatrix();flow.setMatrixAt(i,o.matrix)});flow.instanceMatrix.needsUpdate=true;
 fans.forEach((f,i)=>{for(let q=0;q<2;q++){o.position.set(...f);o.rotation.set(0,(calm?0:time*5)+q*Math.PI/2+i,0);o.scale.set(1.05,.03,.16);o.updateMatrix();blade.setMatrixAt(i*2+q,o.matrix)}});blade.instanceMatrix.needsUpdate=true;o.scale.set(1,1,1);
 const inHall=mode==2&&pos.distanceTo(p)<7;lamps.visible=inHall;aisle.forEach(q=>q.intensity=inHall?7:0);R.render(S,C);const near=pos.distanceTo(p)<3;
 tags.forEach(t=>{v.copy(t.p).project(C);const hw=t.el.offsetWidth/2+6,x=(v.x*.5+.5)*W,y=(-v.y*.5+.5)*H,ok=near&&t.m==mode&&v.z<1&&x>0&&x<W&&y>44&&y<H-60;t.el.style.transform=`translate(${Math.max(hw,Math.min(W-hw,x))}px,${y}px) translate(-50%,-100%)`;t.el.classList.toggle('hid',!ok)})}
function loop(t){if(!vis)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;draw(dt)}
new IntersectionObserver(e=>{const now=e[e.length-1].isIntersecting;if(now&&!vis){vis=true;last=performance.now();requestAnimationFrame(loop)}else vis=now}).observe(box);
new ResizeObserver(size).observe(box);size();
let d=null;const el=R.domElement;el.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!d)return;ty-=(e.clientX-d[0])*.005;if(mode==1)ty=Math.max(-.9,Math.min(.9,ty));tt=Math.max(-.6,Math.min(.9,tt+(e.clientY-d[1])*.004));d=[e.clientX,e.clientY]});
['pointerup','pointercancel'].forEach(x=>el.addEventListener(x,()=>d=null));
const info=document.getElementById('hinfo'),btns=[...box.querySelectorAll('[data-mode]')],say=t=>{info.textContent=t;info.hidden=!t};
const row=btns[0].parentNode,view=m=>{mode=m;ty=tt=0;walk=0;const a=box.querySelector(`[data-go="${m}"]`);say(a?a.dataset.info:'');btns.forEach(y=>{const on=+y.dataset.mode==m;y.setAttribute('aria-pressed',on);if(on)row.scrollTo({left:y.offsetLeft-row.clientWidth/2+y.offsetWidth/2,behavior:calm?'auto':'smooth'})});if(!vis||calm)draw(0)};
btns.forEach(x=>x.onclick=()=>view(+x.dataset.mode));
box.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>view(+x.dataset.go));
box.querySelectorAll('[data-info]:not([data-go])').forEach(x=>x.onclick=()=>say(x.dataset.info));
box.classList.add('ready');window.hallStats=()=>({calls:R.info.render.calls,tris:R.info.render.triangles,tags:tags.filter(t=>!t.el.classList.contains('hid')).length,mode});
