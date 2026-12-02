(()=>{
const $=id=>document.getElementById(id),R=Math.random,rnd=(a,b)=>a+Math.floor(R()*(b-a+1));
const touch=matchMedia('(pointer:coarse)').matches;
if(touch)document.body.classList.add('touch');
let best=0;try{best=+localStorage.getItem('sb_best')||0}catch(e){}
// ---- Sound (synthesized with WebAudio: zero file size) ----
const AU={c:null,m:null,nb:null,hum:null,on:true,last:0};
try{AU.on=localStorage.getItem('sb_mute')!='1'}catch(e){}
function aInit(){if(AU.c){if(AU.c.state=='suspended')AU.c.resume();return}
const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=AU.c=new C();
AU.m=c.createGain();AU.m.gain.value=AU.on?1:0;AU.m.connect(c.destination);
const b=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.nb=b;
const o=c.createOscillator(),f=c.createBiquadFilter(),g=AU.hum=c.createGain();o.type='sawtooth';o.frequency.value=55;f.type='lowpass';f.frequency.value=180;g.gain.value=0;o.connect(f);f.connect(g);g.connect(AU.m);o.start()}
function tone(f1,f2,d,type,v,dl){const c=AU.c,t=c.currentTime+(dl||0),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AU.m);o.start(t);o.stop(t+d+.02)}
function noise(d,f,v){const c=AU.c,t=c.currentTime,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.nb;fl.type='lowpass';fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(100,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(AU.m);s.start(t);s.stop(t+d)}
const SFX={
laser:l=>tone(900+l*120,250,.08,'square',.03),
tick:()=>{const n=performance.now();if(n-AU.last>45){AU.last=n;tone(620,480,.05,'triangle',.05)}},
boom:()=>{noise(.3,2500,.18);tone(180,40,.25,'sine',.15)},
praise:i=>[0,4,7].forEach((s,k)=>tone(520*Math.pow(2,(s+i)/12),0,.14,'triangle',.07,k*.06)),
up:()=>[0,4,7,12].forEach((s,k)=>tone(400*Math.pow(2,s/12),0,.18,'square',.05,k*.08)),
hurt:()=>{noise(.4,1500,.25);tone(300,50,.35,'sawtooth',.12)},
shoot:()=>tone(420,160,.12,'sawtooth',.03),
warn:()=>{tone(700,0,.12,'square',.05);tone(700,0,.12,'square',.05,.2)},
over:()=>[392,330,262,196].forEach((f,k)=>tone(f,0,.25,'triangle',.1,k*.18)),
go:()=>[523,659,784].forEach((f,k)=>tone(f,0,.15,'triangle',.08,k*.07))};
function sfx(n,a){if(AU.c&&AU.on)SFX[n](a)}
function hum(v){if(AU.hum)AU.hum.gain.setTargetAtTime(v,AU.c.currentTime,.3)}
function mute(){AU.on=!AU.on;try{localStorage.setItem('sb_mute',AU.on?0:1)}catch(e){}if(AU.m)AU.m.gain.value=AU.on?1:0;$('mute').textContent=AU.on?'🔊':'🔇'}
$('mute').textContent=AU.on?'🔊':'🔇';$('mute').addEventListener('click',e=>{mute();e.target.blur()});
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:!touch,alpha:true});renderer.setClearColor(0x000000,0);
let PRX=Math.min(devicePixelRatio||1,touch?1.5:2);renderer.setPixelRatio(PRX);
const scene=new THREE.Scene();const BG=new THREE.Color(0x0b0b30);scene.background=BG;scene.fog=new THREE.Fog(0x0b0b30,50,130);
const cam=new THREE.PerspectiveCamera(70,1,.1,200),pcam=new THREE.PerspectiveCamera(45,1,.1,100);pcam.position.set(0,1.9,8.6);pcam.lookAt(0,.1,.3);
scene.add(new THREE.HemisphereLight(0xffffff,0x7755ff,1.2));
const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(3,6,8);scene.add(sun);
let BX=6,BY=3.5;
function resize(){const w=innerWidth,h=innerHeight,a=w/h;renderer.setSize(w,h,false);cam.aspect=a;cam.position.set(0,2.5,a<1?13:9);cam.lookAt(0,.5,-25);cam.updateProjectionMatrix();const hh=Math.tan(35*Math.PI/180)*cam.position.z*.8;BX=Math.max(2.2,Math.min(hh*a,7));BY=Math.min(hh,3.5);}
addEventListener('resize',resize);resize();

const PAL=[0xff5ea8,0xffc93c,0x4dd8ff,0x7cff6b,0xb07cff,0xff8a3d],mc={};
const lam=c=>mc['l'+c]||(mc['l'+c]=new THREE.MeshLambertMaterial({color:c,flatShading:true}));
const bas=c=>mc['b'+c]||(mc['b'+c]=new THREE.MeshBasicMaterial({color:c}));
const tb=(c,o)=>mc['t'+c]||(mc['t'+c]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o}));
const G={ico:new THREE.IcosahedronGeometry(1,0),box:new THREE.BoxGeometry(1,1,1),sph:new THREE.SphereGeometry(1,10,8),cone:new THREE.ConeGeometry(1,2,8),tri:new THREE.ConeGeometry(1,2,3),ring:new THREE.TorusGeometry(1,.06,6,20)};
function mesh(g,m,sx,sy,sz,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);return o}

// ---- Spaceship (nose points away from camera) ----
const ship=new THREE.Group();
const hull=new THREE.Group();ship.add(hull);const MG=new THREE.Group();ship.add(MG);
scene.add(ship);

// ---- Enemies: cute rocks, broken satellites, comets ----
const pool={rock:[],sat:[],comet:[],ufo:[],zig:[],boss:[]};let en=[];
function build(t){const g=new THREE.Group();let body,orb;
if(t=='rock'){body=mesh(G.ico,lam(0xff5ea8),1,1,1);g.add(body,mesh(G.sph,bas(0xffffff),.22,.26,.1,-.35,.25,.9),mesh(G.sph,bas(0xffffff),.22,.26,.1,.35,.25,.9),mesh(G.sph,bas(0x222222),.1,.12,.1,-.35,.25,.97),mesh(G.sph,bas(0x222222),.1,.12,.1,.35,.25,.97))}
else if(t=='boss'){body=mesh(G.ico,lam(0x3b1d5a),1.25,1,1);const rz=(m,a)=>(m.rotation.z=a,m);g.add(body);
[-1,1].forEach(s=>g.add(mesh(G.sph,bas(0xff3d3d),.3,.2,.14,s*.45,.28,.9),rz(mesh(G.box,bas(0x111111),.5,.09,.1,s*.45,.58,.95),s*.45),rz(mesh(G.cone,lam(0xffd84a),.18,.5,.18,s*.7,1,.2),-s*.35)));
for(let i=-2;i<=2;i++)g.add(mesh(G.box,bas(0xffffff),.12,.22,.08,i*.2,-.4,.93));
for(let i=0;i<6;i++){const a=i*Math.PI/3;g.add(rz(mesh(G.cone,lam(0xb07cff),.16,.4,.16,Math.cos(a)*1.3,Math.sin(a)*1.05,0),a-Math.PI/2))}
orb=[0,1,2].map(()=>{const o=mesh(G.sph,bas(0x4dd8ff),.2,.2,.2);g.add(o);return o})}
else if(t=='ufo'){body=mesh(G.sph,lam(0xcfd6e6),1.2,.35,1.2);g.add(body,mesh(G.sph,lam(0x4dd8ff),.6,.5,.6,0,.3,0),...[-.8,0,.8].map(x=>mesh(G.sph,bas(0xffe45c),.12,.12,.12,x,0,.9)))}else if(t=='sat'){body=mesh(G.box,lam(0xcfd6e6),1.2,.8,.8);const p2=mesh(G.box,lam(0x3a7bff),1.6,.05,.8,1.5,0,0);p2.rotation.z=.5;g.add(body,mesh(G.box,lam(0x3a7bff),1.6,.05,.8,-1.5,0,0),p2,mesh(G.cone,lam(0xffc93c),.1,.5,.1,0,.9,0))}
else{body=mesh(G.sph,lam(0x4dd8ff),.9,.9,.9);const tl=mesh(G.cone,bas(0xbfefff),.7,1.6,.7,0,0,-1.8);tl.rotation.x=-Math.PI/2;g.add(body,tl)}
return{m:g,body,type:t,orb}}
function spawn(t,sp,ox,oy){const e=pool[t].pop()||build(t);
const r=t=='rock'?.8+R()*.9:t=='sat'?1.1:t=='boss'?4.2:t=='ufo'?1.3:.7;e.r=r;e.m.scale.setScalar(r);e.gone=0;
e.hp=e.mh=Math.ceil(DF*(t=='rock'?1+Math.floor(time/18)+(r>1.4?1:0):t=='sat'?2+Math.floor(time/25):t=='boss'?Math.round(34+time*.6):t=='ufo'?3+Math.floor(time/30):1));
if(t!='sat'&&t!='ufo')e.body.material=lam(t=='boss'?BC[bidx%3]:PAL[rnd(0,5)]);
e.m.position.set(ox!==undefined?ox:(R()*2-1)*(BX+.5),oy!==undefined?oy:-1.8+R()*(BY+1.8),-110);
e.vz=sp*(.8+R()*.5)*(t=='comet'||t=='zig'?1.4:1);e.sp=(R()-.5)*2;
if(t=='zig'){e.x0=e.m.position.x;e.ph=R()*6}
if(t=='ufo'||t=='boss'){const b=t=='boss';e.hv=b?40:10;e.hz=b?-48:-58;e.x0=b?0:(R()-.5)*BX;e.ph=R()*6;e.am=BX*(b?.7:.6);e.sw=b?.9:1.3;e.fr=b?1.5:Math.max(.9,2-time*.004)/(1+.1*(DF-1));e.ft=e.fr;e.vz=b?30:28;e.m.position.set(e.x0,b?1.2:.5+R()*2,-110);if(b){e.bi=bidx++;e.bp=0;e.t2=4;e.t3=5}}
scene.add(e.m);en.push(e);return e}
function drop(e){scene.remove(e.m);pool[e.type].push(e);en.splice(en.indexOf(e),1);if(e.type=='boss'){bossOn=false;$('bb').style.display='none'}}

// ---- Lasers (auto upgrades) ----
const W=[{n:1,rate:.3,c:0x4dd8ff,t:''},{n:2,rate:.26,c:0x7cff6b,t:'Double Laser!'},{n:3,rate:.24,c:0xffc93c,t:'Triple Laser!'},{n:3,rate:.16,c:0xff8a3d,t:'Rapid Fire!'},{n:4,rate:.15,c:0xff5ea8,t:'Quad Laser!'},{n:5,rate:.12,c:0xb07cff,t:'Mega Spread!'}];
const bp=[],bl=[];
function fire(){const w=W[Math.min(up,W.length-1)],dmg=1+Math.max(0,up-W.length+1);sfx('laser',Math.min(up,5));
for(let i=0;i<w.n;i++){const k=i-(w.n-1)/2;addB(ship.position.x+k*.5,ship.position.y,k*(w.n>2?5:0),w.c,dmg)}
if(has('twin'))[-1,1].forEach(q=>addB(ship.position.x+q*1.25,ship.position.y+.05,0,0xffffff,dmg))}

// ---- Particles & stars ----
const pp=[];for(let i=0;i<100;i++){const m=mesh(G.sph,bas(PAL[0]),.1,.1,.1);m.visible=false;scene.add(m);pp.push({m,v:new THREE.Vector3(),l:0})}
let pi=0;
function burst(p,n,c){for(let i=0;i<n;i++){const q=pp[pi++%100];q.m.visible=true;q.m.material=bas(c||PAL[rnd(0,5)]);q.m.position.copy(p);q.v.set((R()-.5)*12,(R()-.5)*12,(R()-.5)*12);q.l=.7}}
const N=350,sa=new Float32Array(N*3),sg=new THREE.BufferGeometry();
for(let i=0;i<N;i++){sa[i*3]=(R()-.5)*90;sa[i*3+1]=(R()-.5)*50;sa[i*3+2]=-150+R()*160}
sg.setAttribute('position',new THREE.BufferAttribute(sa,3));
const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.35}));stars.frustumCulled=false;scene.add(stars);

// ---- Input ----
const keys={},joy={x:0,y:0},stick=$('stick'),knob=$('knob');let jid=null;
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;if(hgOn()){if(e.code=='ArrowLeft')hgMove(-1);if(e.code=='ArrowRight')hgMove(1);if(e.code=='Escape')closeHangar();return}keys[e.code]=1;if(e.code=='KeyM')mute();if(e.code=='KeyP'||e.code=='Escape')pause();if((e.code=='Space'||e.code=='Enter')&&st!='play'&&$('rp').classList.contains('hide'))go()});
addEventListener('keyup',e=>keys[e.code]=0);
function jm(e){const r=stick.getBoundingClientRect(),dx0=e.clientX-(r.left+r.width/2),dy0=e.clientY-(r.top+r.height/2),m=r.width/2,d=Math.hypot(dx0,dy0),k=d>m?m/d:1,dx=dx0*k,dy=dy0*k;joy.x=dx/m;joy.y=-dy/m;knob.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{jid=e.pointerId;stick.setPointerCapture(jid);jm(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
const jend=e=>{if(e.pointerId===jid){jid=null;joy.x=joy.y=0;knob.style.transform=''}};
stick.addEventListener('pointerup',jend);stick.addEventListener('pointercancel',jend);
function inp(){let x=joy.x,y=joy.y;if(keys.ArrowLeft||keys.KeyA)x--;if(keys.ArrowRight||keys.KeyD)x++;if(keys.ArrowUp||keys.KeyW)y++;if(keys.ArrowDown||keys.KeyS)y--;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return[x,y]}

// ---- Game state ----
let st='menu',score=0,lives=3,maxL=3,spd=16,upn=0,nohit=0,rpu=0,rsb=0,rbs=0,boss=null,bossOn=false,bossT=60,ufoT=30,wallT=26,slowT=0,usedPh=false,agT=8,phxGo=0,rc=0,rkT=2,wgT=0,wgF=.5,tsT=1,rpT=45,DF=1,dfLv=1,bidx=0,lb=null,time=0,up=0,fireT=0,spT=0,combo=0,comboT=0,inv=0,evT=0,evK=0,evLeft=0,evType='rock';
const PR=[[5,'Nice!'],[10,'Great!'],[20,'Awesome!'],[35,'Super!'],[50,'Fantastic!'],[75,'Incredible!'],[100,'LEGENDARY!']];
function say(t,id){const el=$(id||'praise');el.textContent=t;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
function mul(){return Math.min(4,1+Math.floor(combo/25))}
function bump(e){e.classList.remove('bp');void e.offsetWidth;e.classList.add('bp')}
function hearts(){$('lives').textContent='♥'.repeat(Math.max(lives,0))+'♡'.repeat(Math.max(maxL-lives,0))}
// ---- Power-ups, shield, camera shake ----
let shield=0,shake=0;
const shM=mesh(G.sph,new THREE.MeshBasicMaterial({color:0x4dd8ff,transparent:true,opacity:.25}),1.7,1.5,2);shM.visible=false;ship.add(shM);
const pus=[],puPool={h:[],s:[],n:[],t:[]};
const PUC={h:0xff5ea8,s:0x4dd8ff,n:0xffe45c,t:0xb07cff},PUI={h:'❤️',s:'🛡️',n:'💥',t:'⏱️'},PUT={};
function puTex(k){if(PUT[k])return PUT[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='46px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(PUI[k],32,36);return PUT[k]=new THREE.CanvasTexture(c)}
function mkPU(k){const g=new THREE.Group(),col=PUC[k],rg=mesh(G.ring,bas(0xffffff),1.2,1.2,1.2),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:puTex(k),transparent:true,depthTest:false}));sp.scale.set(1.3,1.3,1);g.add(mesh(G.sph,tb(col,.3),1,1,1),mesh(G.sph,bas(col),.45,.45,.45),rg,sp);return{m:g,ring:rg,k}}
function dropPU(p,f){if(!f&&R()>(CUR.ex=='grav'?.14:.07))return;const heal=lives<maxL&&R()<.35,k=heal?'h':['s','s','n','t'][rnd(0,3)],u=puPool[k].pop()||mkPU(k);u.m.position.copy(p);scene.add(u.m);pus.push(u);burst(p,8,PUC[k]);
if(!SV.tb){SV.tb=1;save();say('✨ Glowing bubble = boost! Fly into it','toast')}}
function clearPU(){pus.splice(0).forEach(u=>{scene.remove(u.m);puPool[u.k].push(u)});shield=0;shake=0;slowT=0;if(lb){scene.remove(lb.m);lb=null}ms.splice(0).forEach(m=>{scene.remove(m.m);msp.push(m)});zl.splice(0).forEach(o=>{scene.remove(o.m);zp.push(o)});shM.visible=false;ob.splice(0).forEach(o=>{scene.remove(o.m);obp.push(o)})}
function updPU(dt,p){for(let i=pus.length-1;i>=0;i--){const u=pus[i],q=u.m.position;q.z+=26*dt;if(CUR.ex=='grav'){const dx=p.x-q.x,dy=p.y-q.y;if(dx*dx+dy*dy<64&&q.z>-40){q.x+=dx*3*dt;q.y+=dy*3*dt;q.z+=20*dt}}u.ring.rotation.z+=dt*2.5;u.m.scale.setScalar(1+Math.sin(tt*6)*.1);let gone=q.z>6;
if(!gone&&Math.abs(q.z-p.z)<1.5&&(q.x-p.x)**2+(q.y-p.y)**2<3){gone=true;rpu++;if(u.k=='h'){lives=Math.min(maxL,lives+1);hearts();say('💖 Extra life!','toast')}else if(u.k=='n')nova();else if(u.k=='t'){slowT=5;say('⏱️ Slow-mo!','toast')}else{shield=8;say('🛡️ Shield!','toast')}sfx('up');burst(q,10,0x4dd8ff)}
if(gone){scene.remove(u.m);puPool[u.k].push(u);pus.splice(i,1)}}
shield=Math.max(0,shield-dt);slowT=Math.max(0,slowT-dt);shM.visible=shield>0&&(shield>2||((shield*8)|0)%2==0);
if(shake>0){shake-=dt;cam.position.x=(R()-.5)*shake*1.2;cam.position.y=2.5+(R()-.5)*shake*1.2;if(shake<=0){cam.position.x=0;cam.position.y=2.5}}}
// ---- v2.1: enemy shots, hover enemies (UFO, boss), walls, nova ----
const ob=[],obp=[];
function shoot(z,n){for(let k=0;k<n;k++){const o=obp.pop()||{m:mesh(G.ico,bas(0xff3d3d),.42,.42,.42)},dx=ship.position.x-z.x+(k-(n-1)/2)*3.2,dy=ship.position.y-z.y,dz=-z.z,d=Math.hypot(dx,dy,dz)||1;
o.vx=dx/d*24;o.vy=dy/d*24;o.vz=dz/d*24;o.m.position.copy(z);scene.add(o.m);ob.push(o)}sfx('shoot')}
function hurt(){if(inv>0)return false;if(shield>0){shield=0;rsb++;inv=.6;sfx('tick');return false}
if(has('wing')&&wgT<=0){wgT=25;inv=.6;burst(ship.position,10,0x4dd8ff);sfx('tick');say('🛸 Wingman blocked a hit!','toast');return false}
lives--;rhit=1;nohit=0;shake=.35;if(navigator.vibrate)navigator.vibrate(60);sfx('hurt');hearts();bump($('lives'));inv=1.5;combo=0;comboT=0;$('combo').textContent='';
if(lives<=0){if(CUR.ex=='phx'&&!usedPh){usedPh=true;lives=2;hearts();shield=3;inv=1.5;phxGo=1;say('🔥 Phoenix Rebirth!','banner');sfx('up');return false}over();return true}return false}
function updOrbs(d,p){const SD=has('shd')?[p.x+Math.cos(tt*3)*2.1,p.y+Math.sin(tt*3)*1.47+.3]:null;for(let i=ob.length-1;i>=0;i--){const o=ob[i],q=o.m.position;q.x+=o.vx*d;q.y+=o.vy*d;q.z+=o.vz*d;let g=q.z>5||q.z<-130;if(!g&&SD&&Math.abs(q.z-p.z)<2.5&&(q.x-SD[0])**2+(q.y-SD[1])**2<2.2){g=true;burst(q,8,0x4dd8ff);rc+=2;coinTxt()}
if(!g&&Math.abs(q.z-p.z)<1.2&&(q.x-p.x)**2+(q.y-p.y)**2<.9){g=true;burst(q,8,0xff3d3d);if(hurt())return}
if(g){scene.remove(o.m);obp.push(o);ob.splice(i,1)}}}
function hov(e,z,d){if(e.hv>0){if(z.z<e.hz)z.z+=e.vz*d;else{e.hv-=d;z.x=e.x0+Math.sin(time*e.sw+e.ph)*e.am;if(e.type=='boss')bossAI(e,z,d);else{e.ft-=d;if(e.ft<=0){e.ft=e.fr;shoot(z,1)}}}}else{z.z-=45*d;if(z.z<-125)e.gone=1}}
function nova(){say('💥 NOVA!','toast');shake=.5;sfx('boom');ob.splice(0).forEach(o=>{scene.remove(o.m);obp.push(o)});en.slice().forEach(e=>{e.hp-=e.type=='boss'?Math.ceil(e.mh*.2):9999;hit(e)})}
function wall(sp){const S=BX>4?1.8:1.3,n=Math.ceil((2*BX+2)/S)+1,g=rnd(0,n-2),r0=rnd(0,1);
for(let i=0;i<n;i++)for(let j=0;j<3;j++){if((i==g||i==g+1)&&(j==r0||j==r0+1))continue;const e=spawn('rock',sp,-BX-1+i*S,-1.4+j*2);e.m.scale.setScalar(.85);e.r=.85;e.hp=e.mh=Math.ceil((1+Math.floor(time/40))*Math.sqrt(DF));e.vz=sp}}
function bossKill(e){score+=rnd(600,1200)*mul();rbs++;SV.sh+=has('loot')?6:4;gain(60);save();say('👑 Boss defeated! +'+(has('loot')?6:4)+' 💠','banner');shake=.6;burst(e.m.position,40);sfx('up');dropPU(e.m.position,1)}
// ---- v2.4: gear modules bought with coins ----
const MODS=[
{id:'twin',n:'Twin Guns',i:'🔫',t:'Weapon',p:1200,d:'Two extra side guns fire alongside your lasers.',mp:'Quick Reload: your main lasers fire 10% faster.'},
{id:'rkt',n:'Missile Launcher',i:'🚀',t:'Launcher',p:2500,d:'Fires a homing missile every 2.5 seconds. It explodes and hurts everything nearby.',mp:'Shockwave: missile blasts also destroy enemy shots.'},
{id:'loot',n:'Loot Drone',i:'💰',t:'Economy',p:3000,d:'A golden drone that earns you 50% more coins from everything.',mp:'Shard Finder: bosses drop 2 extra 💠 shards.'},
{id:'wing',n:'Wingman',i:'🛸',t:'Mini ship',p:4000,d:'A mini spaceship flies beside you and shoots its own lasers.',mp:'Bodyguard: blocks one hit every 25 seconds.'},
{id:'shd',n:'Shield Drone',i:'🔰',t:'Drone',p:5500,d:'A drone circles around you and blocks enemy shots.',mp:'Recycler: every shot it blocks turns into coins.'},
{id:'tes',n:'Tesla Coil',i:'⚡',t:'Weapon',p:7000,d:'Zaps the closest enemy every 1.2 seconds, and the lightning jumps to another one.',mp:'Static Field: enemies close to you move 20% slower.'},
{id:'rep',n:'Repair Bot',i:'🔧',t:'Support',p:9000,d:'A little robot that repairs 1 heart every 45 seconds.',mp:'Emergency Fix: repairs in only 20 seconds when you are on your last heart.'}];
const has=id=>SV.eq.includes(id);
function coinTxt(){$('coins').textContent='🪙 '+nf(SV.coins+rc)}
function gain(n){rc+=has('loot')?Math.ceil(n*1.5):n;coinTxt()}
function addB(x,y,vx,col,dmg){let b=bp.pop();if(!b)b={m:mesh(G.box,bas(0x4dd8ff),.14,.14,1.6)};b.m.material=bas(col);b.vx=vx;b.dmg=dmg;b.pr=CUR.ex=='volt'?3:1;b.last=null;b.m.position.set(x,y,ship.position.z-1.5);scene.add(b.m);bl.push(b)}
const ms=[],msp=[],zp=[],zl=[];
function launch(p){let t=null,bd=1e9;for(const e of en){const z=e.m.position;if(z.z>-95&&z.z<p.z-2){const d=Math.abs(z.x-p.x)+Math.abs(z.z)*.3;if(d<bd){bd=d;t=e}}}
if(!t)return;const m=msp.pop()||{m:mesh(G.cone,bas(0xff8a3d),.12,.35,.12)};m.m.rotation.x=-Math.PI/2;m.m.position.set(p.x,p.y+.4,p.z-1);m.t=t;m.vx=0;m.vy=0;scene.add(m.m);ms.push(m);sfx('shoot')}
function boom(q){burst(q,14,0xff8a3d);shake=Math.max(shake,.15);en.slice().forEach(e=>{const z=e.m.position;if((z.x-q.x)**2+(z.y-q.y)**2+(z.z-q.z)**2<(e.r+3)**2){e.hp-=3;hit(e)}});
for(let i=ob.length-1;i>=0;i--){const o=ob[i],z=o.m.position;if((z.x-q.x)**2+(z.y-q.y)**2+(z.z-q.z)**2<25){burst(z,6,0xff3d3d);scene.remove(o.m);obp.push(o);ob.splice(i,1)}}}
function beam(a,b){const o=zp.pop()||{m:mesh(G.box,bas(0xbfefff),.06,.06,1)},d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)||1;o.life=.12;o.m.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.m.scale.set(.06,.06,d);o.m.lookAt(b.x,b.y,b.z);scene.add(o.m);zl.push(o)}
function zap(p){const sc=e=>(e.m.position.x-p.x)**2+e.m.position.z**2*.2,L=en.filter(e=>e.m.position.z>-75&&e.m.position.z<p.z-1).sort((a,b)=>sc(a)-sc(b));if(!L.length)return;
const t1=L[0],z1=t1.m.position,t2=L.find(e=>e!==t1&&Math.hypot(e.m.position.x-z1.x,e.m.position.y-z1.y,e.m.position.z-z1.z)<8);
beam(p,z1);t1.hp-=2;hit(t1);if(t2){beam(z1,t2.m.position);t2.hp-=1;hit(t2)}sfx('shoot')}
function updMis(dt){for(let i=ms.length-1;i>=0;i--){const m=ms[i],q=m.m.position;if(m.t&&!en.includes(m.t))m.t=null;const t=m.t;
if(t){const z=t.m.position,dx=z.x-q.x,dy=z.y-q.y,dz=z.z-q.z,d=Math.hypot(dx,dy,dz)||1,k=Math.min(1,dt*5);m.vx+=(dx/d*48-m.vx)*k;m.vy+=(dy/d*48-m.vy)*k;q.x+=m.vx*dt;q.y+=m.vy*dt;q.z+=dz/d*48*dt;
if(d<t.r+1.2){boom(q);scene.remove(m.m);msp.push(m);ms.splice(i,1)}}else{q.z-=40*dt;if(q.z<-120){scene.remove(m.m);msp.push(m);ms.splice(i,1)}}}
for(let i=zl.length-1;i>=0;i--){zl[i].life-=dt;if(zl[i].life<=0){scene.remove(zl[i].m);zp.push(zl[i]);zl.splice(i,1)}}}
function gearUpd(dt,p){if(has('wing')){wgT-=dt;wgF-=dt;if(wgF<=0){wgF=.45;addB(p.x-2.4,p.y+.2,0,0x4dd8ff,1)}}
if(has('rkt')){rkT-=dt;if(rkT<=0){rkT=2.5;launch(p)}}
if(has('tes')){tsT-=dt;if(tsT<=0){tsT=1.2;zap(p)}}
if(has('rep')){rpT-=dt;if(rpT<=0){rpT=lives==1?20:45;if(lives<maxL){lives++;hearts();say('🔧 Repaired +1 ❤','toast');sfx('up')}}}
updMis(dt)}
const BN=['Overlord','Inferno','Frost Titan'],BC=[0x3b1d5a,0x7a1d10,0x1d4a7a];
function dpsNow(){const w=W[Math.min(up,W.length-1)],dm=1+Math.max(0,up-W.length+1);let d=w.n/w.rate*dm;if(has('twin'))d=d*1.11+2/w.rate*dm;if(has('wing'))d+=2.2;if(has('rkt'))d+=2.4;if(has('tes'))d+=2.5;if(CUR.ex=='volt')d*=1.6;return d}
function dpsStd(){const w=W[Math.min(5,Math.floor(time/14))];return w.n/w.rate}
function bossAI(e,z,d){const f=e.hp/e.mh,ph=f>.66?0:f>.33?1:2,k=1+.1*(DF-1);
if(ph!=e.bp){e.bp=ph;if(ph>0){say(ph==1?'😠 The boss is angry!':'😡 BOSS ENRAGED!','banner');shake=.4;sfx('warn')}}
z.y=1.2+Math.sin(time*1.3)*.8;e.orb.forEach((o,i)=>{const a=time*(1.5+ph)+i*2.1;o.position.set(Math.cos(a)*1.7,Math.sin(a)*1.2,.3)});
e.ft-=d;if(e.ft<=0){e.ft=Math.max(.6,(1.5-ph*.35)/k);shoot(z,ph==2?5:3)}
e.t2-=d;if(ph>0&&e.t2<=0){e.t2=(ph==2?3.2:4.5)/k;bossSpecial(e,z)}
e.t3-=d;if(ph==2&&e.t3<=0){e.t3=5;[-2.2,2.2].forEach(o=>{const m=spawn('zig',55,z.x+o,z.y);m.m.position.z=z.z+3})}}
function bossSpecial(e,z){const b=e.bi%3;sfx('warn');
if(b==0)shoot(z,9);
else if(b==1)for(let i=0;i<5;i++){const m=spawn('rock',75,ship.position.x+(i-2)*1.8,-1.8+R()*5);m.m.position.z=-44;m.hp=m.mh=1}
else{if(lb)scene.remove(lb.m);lb={x:ship.position.x,t:1.6,m:mesh(G.box,tb(0xff3d3d,.28),2.2,9,50,ship.position.x,1.2,-22)};scene.add(lb.m)}}
function updBeam(d,p){if(!lb)return;lb.t-=d;if(lb.t<=.6){lb.m.material=bas(0xff3d3d);if(Math.abs(p.x-lb.x)<1.2)hurt()}
if(lb&&lb.t<=0){scene.remove(lb.m);lb=null}}
function attachMods(){while(MG.children.length)MG.remove(MG.children[0]);MANI=[];const L=[...SV.eq];if(pvMod&&!L.includes(pvMod))L.push(pvMod);
const A=(g,m,sx,sy,sz,x,y,z)=>{const o=mesh(g,m,sx,sy,sz,x,y,z);MG.add(o);return o};
if(L.includes('twin'))[-1,1].forEach(s=>{A(G.box,lam(0x8a93a8),.1,.1,.9,s*1.25,.05,-.3);A(G.sph,bas(0xffffff),.09,.09,.09,s*1.25,.05,-.78)});
if(L.includes('rkt')){A(G.box,lam(0xc43d3d),.55,.24,.9,0,.55,.95);[-.15,.15].forEach(x=>{A(G.cone,lam(0xffd84a),.07,.2,.07,x,.62,.5).rotation.x=-Math.PI/2})}
if(L.includes('loot')){const o=A(G.sph,bas(0xffd84a),.2,.2,.2);MANI.push(()=>o.position.set(Math.cos(tt*1.8)*1.9,.5+Math.sin(tt*3)*.15,.8+Math.sin(tt*1.8)*.7))}
if(L.includes('wing')){const g=new THREE.Group(),c=mesh(G.cone,lam(0x4dd8ff),.17,.45,.17),w=mesh(G.tri,lam(0xffffff),.5,.35,.05,0,0,.1);c.rotation.x=-Math.PI/2;w.rotation.x=-Math.PI/2;g.add(c,w);MG.add(g);MANI.push(()=>g.position.set(-2.4,.2+Math.sin(tt*3)*.1,.9))}
if(L.includes('shd')){const o=A(G.ico,bas(0x4dd8ff),.24,.24,.24);MANI.push(()=>o.position.set(Math.cos(tt*3)*2.1,Math.sin(tt*3)*1.47+.3,.2))}
if(L.includes('tes')){A(G.cone,lam(0x6a4bd8),.16,.35,.16,0,.75,.55);const t=A(G.sph,bas(0xffffff),.13,.13,.13,0,1.12,.55);MANI.push(()=>t.scale.setScalar(.11+Math.abs(Math.sin(tt*9))*.07))}
if(L.includes('rep')){const g=new THREE.Group();g.add(mesh(G.sph,bas(0x7cff6b),.18,.18,.18),mesh(G.box,bas(0xffffff),.34,.07,.07),mesh(G.box,bas(0xffffff),.07,.34,.07));MG.add(g);MANI.push(()=>g.position.set(1,.75+Math.sin(tt*2.4)*.1,1.1))}}
// ---- v2.0: progress, ships, achievements, menus, leaderboard ----
const SV={v:21,stars:0,kills:0,score:0,runs:0,pu:0,ev:0,sb:0,bs:0,sh:0,bc:0,tb:0,coins:0,mods:[],eq:[],dm:null,days:[],ach:{},own:['pink'],skin:'pink',sid:0,sp:0,tier:0,badges:[],tro:[]};
try{const o=JSON.parse(localStorage.getItem('sb_save')||'{}');if(o.v===21)Object.assign(SV,o)}catch(e){}
const save=()=>{try{localStorage.setItem('sb_save',JSON.stringify(SV))}catch(e){}};
let rk=0,rmax=0,rhit=0,rev=0,tab=0,hof=[],ENG=[],ORB=[],ANI=[],SP=null,CUR=null,tt=0,pv=null,hi=0,gi=0,hgMode=0,pvMod=null,MANI=[],bd=null,resetAt=0,tok=null,me='';const news=[];
const WIN=48*36e5,S0=10393,sidNow=()=>Math.floor(Date.now()/WIN),nf=v=>v.toLocaleString('en-IN');
const lvl=()=>Math.floor(Math.sqrt(SV.stars/15))+1,LT=['Cadet','Pilot','Ace','Captain','Commander','Admiral','Legend'];
const cdn=t=>Math.floor(t/86400)+'d '+Math.floor(t%86400/3600)+'h '+Math.floor(t%3600/60)+'m';
const GN={sc:'🎯 Score in one game',cb:'🔥 Combos',tm:'⏱️ Survival',nh:'🛡️ No-hit streak',kl:'💥 Destroyer',pu:'🎁 Power-ups',ev:'☄️ Space events',bs:'👾 Bosses',gm:'🎮 Games played',dy:'📅 Loyalty',sb:'🔰 Shield',x:'🏆 Special'};
const ACH=[],sr=(g,i,ns,vs,d,xp,f,p)=>vs.forEach((v,k)=>ACH.push({id:g+v,g,i,n:ns[k],d:d(v),s:xp[k],t:()=>f(v),p:p&&(()=>[p(),v])}));
sr('sc','🎯',['Spark','Rising Star','Star Pilot','Ace','Legend','Champion','Cosmic Master'],[1000,3000,5000,10000,25000,50000,100000],v=>'Score '+nf(v)+' in one game',[10,15,20,40,80,150,300],v=>score>=v);
sr('cb','🔥',['Combo Kid','Chain Pro','Combo Master','Combo King','Unstoppable'],[10,25,50,100,200],v=>'Reach a '+v+' combo',[15,30,50,100,250],v=>rmax>=v);
sr('tm','⏱️',['Warm Up','Survivor','Steady Flyer','Space Hero','Veteran','Immortal'],[30,60,120,180,300,600],v=>'Survive '+(v<60?v+' seconds':v/60+' min')+' in one game',[10,20,40,60,120,250],v=>time>=v);
sr('nh','🛡️',['Clean Flyer','Slippery','Untouchable'],[30,60,120],v=>'Fly '+v+' seconds without a hit',[20,40,100],v=>nohit>=v);
sr('kl','💥',['Rock Breaker','Crusher','Destroyer','Annihilator','Space Reaper'],[50,200,500,1000,5000],v=>'Destroy '+nf(v)+' things in total',[15,30,60,120,300],v=>SV.kills+rk>=v,()=>SV.kills+rk);
sr('pu','🎁',['Collector','Power Seeker','Orb Master'],[5,25,100],v=>'Collect '+v+' power-up orbs',[15,40,100],v=>SV.pu+rpu>=v,()=>SV.pu+rpu);
sr('ev','☄️',['Storm Rider','Storm Chaser','Storm Lord'],[1,5,20],v=>'Survive '+v+' space events',[20,50,120],v=>SV.ev+rev>=v,()=>SV.ev+rev);
sr('bs','👾',['Boss Buster','Boss Slayer','Boss Crusher'],[1,5,20],v=>'Defeat '+v+' boss'+(v>1?'es':''),[40,100,250],v=>SV.bs+rbs>=v,()=>SV.bs+rbs);
sr('gm','🎮',['Rookie','Regular','Dedicated'],[5,25,100],v=>'Play '+v+' games',[10,40,120],v=>SV.runs>=v,()=>SV.runs);
sr('dy','📅',['Comeback','Loyal Pilot','Space Veteran'],[3,7,14],v=>'Play on '+v+' different days',[30,70,150],v=>SV.days.length>=v,()=>SV.days.length);
sr('sb','🔰',['Shield Up','Shield Master'],[1,10],v=>'Block '+(v>1?v+' hits':'a hit')+' with a shield',[15,60],v=>SV.sb+rsb>=v,()=>SV.sb+rsb);
[['up5','🚀','Mega Ship','Upgrade to Mega Spread',40,()=>up>=5],['lb10','🏆','Top 10','Reach the leaderboard Top 10',50],['lb3','🥉','Podium','Reach the Top 3',100],['lb1','👑','Number One','Reach #1 on the leaderboard',250],
['tr3','🎯','Season Climber','Reach season tier 3',60,()=>SV.tier>=3],['tr5','💎','Season Master','Reach season tier 5',150,()=>SV.tier>=5],['win','🏅','Season Winner','Finish in the Top 3 of a season',300,()=>SV.tro.length>0],
['own3','🚀','Hangar Builder','Own 3 ships',30,()=>SV.own.length>=3],['own6','🛸','Fleet Admiral','Own 6 ships',100,()=>SV.own.length>=6],['lv5','⭐','Level 5','Reach pilot level 5',40,()=>lvl()>=5],['lv10','🌟','Level 10','Reach pilot level 10',120,()=>lvl()>=10]]
.forEach(([id,i,n,d,s,t])=>ACH.push({id,g:'x',i,n,d,s,t:t||(()=>0)}));
const AID={};ACH.forEach(a=>AID[a.id]=a);const achN=()=>ACH.filter(a=>SV.ach[a.id]).length;
const MT=[{k:'kl',txt:n=>'Destroy '+n+' things',T:[80,150,250],xp:30,mode:'sum'},{k:'cb',txt:n=>'Reach a '+n+' combo',T:[20,35,60],xp:35,mode:'max'},{k:'tm',txt:n=>'Survive '+n+' seconds in one game',T:[60,90,150],xp:35,mode:'max'},{k:'pu',txt:n=>'Collect '+n+' power-up orbs',T:[2,3,5],xp:30,mode:'sum'},{k:'bs',txt:n=>'Defeat '+n+' boss',T:[1,1,1],xp:60,mode:'sum'},{k:'sc',txt:n=>'Score '+nf(n)+' in one game',T:[3000,8000,15000],xp:40,mode:'max'}];
function dmCheck(){const d=new Date().toISOString().slice(0,10);if(!SV.dm||SV.dm.d!==d){const dn=Math.floor(Date.now()/864e5);SV.dm={d,m:[0,2,4].map((o,i)=>{const t=MT[(dn+o)%6];return{k:t.k,n:t.T[(dn+i)%3],p:0,ok:0}})};save()}}
const TI=[{p:2000,s:20},{p:8000,s:40},{p:20000,s:80},{p:50000,s:150},{p:100000,s:300,skin:'royal'}];
// ---- Ships: rarity, starting power (L lives, u start weapon level, v speed) ----
const RAR={C:['Common','#9aa5bd'],R:['Rare','#4dd8ff'],E:['Epic','#b07cff'],L:['Legendary','#ffc93c'],M:['Mythic','#ff5ea8'],G:['Grand','#ffffff'],A:['Artifact','#ff6a2b'],X:['Exclusive','#7cff6b']};
const SK=[
{id:'pink',n:'Pinky',r:'C',L:3,u:0,v:16,b:0xff5ea8,w:0xffc93c,a:0x4dd8ff,g:0xff9a3d,sp:1.9,en:1,fin:1},
{id:'comet',n:'Comet',r:'C',L:3,u:0,v:20,b:0x4dd8ff,w:0xffffff,a:0xff5ea8,g:0x7cff6b,sp:1.5,en:1,req:['gm5']},
{id:'guard',n:'Guardian',r:'R',L:4,u:0,v:16,b:0x2f9bff,w:0xbfefff,a:0xffffff,g:0x4dd8ff,sp:2.3,en:2,req:['tm60','kl200'],lv:3},
{id:'blaze',n:'Blaze',r:'R',L:3,u:1,v:16,b:0xff6a3d,w:0xffc93c,a:0xff3d3d,g:0xffe45c,sp:2.1,en:2,req:['cb25','gm25'],lv:4},
{id:'phantom',n:'Phantom',r:'E',L:3,u:2,v:18,b:0x3a2a7a,w:0xb07cff,a:0xff5ea8,g:0xb07cff,sp:2.4,en:2,ex:'orbs',req:['cb50','sc10000','kl500'],lv:6},
{id:'titan',n:'Titan',r:'E',L:5,u:1,v:15,b:0x7f8c9a,w:0x3fae6a,a:0xffc93c,g:0x7cff6b,sp:2.6,en:3,req:['tm180','nh60','ev5'],lv:8},
{id:'solar',n:'Solar',r:'L',L:4,u:3,v:17,b:0xfff1a8,w:0xffc93c,a:0xff8a3d,g:0xffe45c,sp:2.5,en:3,ex:'halo',req:['sc25000','cb100','dy3'],lv:10},
{id:'nebula',n:'Nebula',r:'M',L:4,u:3,v:19,hue:1,g:0x4dd8ff,sp:2.8,en:3,ex:'orbs',req:['sc50000','tm300','nh120','dy7','bs1'],lv:13,cnt:25},
{id:'zenon',n:'Zenon Grand',r:'G',L:5,u:4,v:18,b:0x15151f,w:0xffc93c,a:0xffd84a,g:0xffd84a,sp:3,en:3,ex:'crown',req:['sc100000','cb200','dy14','lb3','bs5'],lv:16,cnt:35},
{id:'aegis',n:'Aegis Sentinel',r:'A',L:5,u:3,v:17,b:0x2b3a67,w:0x4dd8ff,a:0xffd84a,g:0x4dd8ff,sp:2.6,en:2,ex:'aegis',sh:12,lv:5,req:['bs1'],pn:'Aegis Field',pw:'A shield appears every 18 seconds and blocks one hit. Two drones guard you.'},
{id:'volt',n:'Voltaic',r:'A',L:4,u:4,v:21,b:0x1b2a49,w:0x7cf9ff,a:0xfff35c,g:0x7cf9ff,sp:2.2,en:2,ex:'volt',sh:24,lv:8,req:['bs1','cb50'],pn:'Piercing Lasers',pw:'Your lasers fly through up to 3 enemies in a row.'},
{id:'grav',n:'Gravitron',r:'A',L:5,u:4,v:18,b:0x2a1a55,w:0xb07cff,a:0xff5ea8,g:0xb07cff,sp:2.7,en:3,ex:'grav',sh:40,lv:11,req:['bs5'],pn:'Gravity Core',pw:'Pulls power-up orbs to you and doubles how often they drop.'},
{id:'chrono',n:'Chrono',r:'A',L:5,u:4,v:19,b:0x1a2a55,w:0xeaf6ff,a:0x4dd8ff,g:0x4dd8ff,sp:2.5,en:3,ex:'chrono',sh:60,lv:14,req:['bs5','tm300'],pn:'Time Warp',pw:'Enemies move 15% slower and your combo lasts much longer.'},
{id:'phx',n:'Phoenix',r:'A',L:5,u:5,v:20,b:0x5a1208,w:0xff6a1a,a:0xffd84a,g:0xffb21e,sp:2.9,en:3,ex:'phx',sh:90,lv:15,req:['bs5','sc50000'],pn:'Phoenix Rebirth',pw:'Once per game, when you would be destroyed, you rise again with 2 hearts and a blast.'},
{id:'royal',n:'Royal',r:'X',L:4,u:2,v:17,b:0xb07cff,w:0xffe45c,a:0xffd84a,g:0xffd84a,sp:2.5,en:2,ex:'crown',lock:'Season tier 5 reward'},
{id:'champ',n:'Champion',r:'X',L:5,u:3,v:18,b:0xffffff,w:0xffc93c,a:0xff5ea8,g:0xffc93c,sp:2.9,en:3,ex:'crown',lock:'Season #1 prize'},
{id:'silver',n:'Silver Wings',r:'X',L:4,u:2,v:18,b:0xcfd6e6,w:0x9aa5bd,a:0xffffff,g:0xffffff,sp:2.6,en:2,lock:'Season #2 prize'},
{id:'bronze',n:'Bronze Wings',r:'X',L:4,u:1,v:17,b:0xd98a4a,w:0x8a4f24,a:0xffc93c,g:0xffc93c,sp:2.4,en:2,lock:'Season #3 prize'}];
const reqOK=k=>k.req.every(r=>SV.ach[r])&&achN()>=(k.cnt||0)&&lvl()>=(k.lv||0);
const cur=()=>SK.find(x=>x.id==SV.skin)||SK[0];
const RM=[0,1,2].map(()=>new THREE.MeshLambertMaterial({flatShading:true}));let rh=0;
function rain(dt){rh+=dt*.4;RM.forEach((m,i)=>m.color.setHSL((rh+i/3)%1,.9,.6))}
function buildShip(k){CUR=k;while(hull.children.length)hull.remove(hull.children[0]);ENG=[];ORB=[];ANI=[];SP=null;
const hz=k.hue,bm=hz?RM[0]:lam(k.b),wm=hz?RM[1]:lam(k.w),am=hz?RM[2]:lam(k.a),gl=bas(k.g||0xff9a3d);if(hz)rain(0);
const P=(g,m,sx,sy,sz,x,y,z,rz)=>{const o=mesh(g,m,sx,sy,sz,x,y,z);if(rz)o.rotation.z=rz;hull.add(o);return o};
P(G.cone,bm,.55,1.3,.55).rotation.x=-Math.PI/2;
P(G.tri,wm,k.sp,1.1,.13,0,-.05,.6).rotation.x=-Math.PI/2;
P(G.box,bm,.8,.42,1,0,0,.95);P(G.sph,lam(0xbfefff),.3,.26,.75,0,.32,-.1);
const tx=.87*k.sp;
[-1,1].forEach(s=>{P(G.box,am,.06,.35,.5,s*tx,.12,1.45);P(G.sph,gl,.09,.09,.09,s*tx,.02,1.72);P(G.box,am,.07,.6,.55,s*.38,.42,1.15,-s*.3)});
({1:[0],2:[-.42,.42],3:[-.62,0,.62]})[k.en].forEach(x=>{P(G.sph,lam(0x555a6e),.22,.22,.55,x,-.02,1.35);ENG.push(P(G.sph,gl,.16,.16,.09,x,-.02,1.88))});
if(k.ex=='crown')[[-.2,.18],[0,.28],[.2,.18]].forEach(([x,h])=>P(G.cone,lam(0xffd84a),.1,h,.1,x,.6+h,.2));
if(k.ex=='halo')SP=P(G.ring,gl,1.5,1.5,1.5,0,.05,1.2);
if(k.ex=='orbs')[-1,1].forEach(s=>ORB.push(P(G.sph,gl,.15,.15,.15,s*(tx+.35),.1,1.2)));
if(k.ex=='phx'){const fw=P(G.tri,bas(0xff6a1a),k.sp*1.4,1.9,.08,0,.06,1.05);fw.rotation.x=-Math.PI/2;const fy=P(G.tri,bas(0xffd84a),k.sp*.95,1.3,.09,0,.1,1.25);fy.rotation.x=-Math.PI/2;
const FL=[-.62,0,.62].map(x=>{const f=P(G.cone,bas(0xffb21e),.2,1.2,.2,x,0,2.7);f.rotation.x=Math.PI/2;return f});
[-1,1].forEach(s=>ORB.push(P(G.sph,bas(0xffd84a),.17,.17,.17,s*(tx+.3),.1,1.3)));ANI.push(()=>FL.forEach((f,i)=>f.scale.set(.2,1.1+Math.sin(tt*30+i*2)*.35,.2)))}
if(k.ex=='volt'){[-1,1].forEach(s=>{P(G.box,bas(0x7cf9ff),.08,.08,1.3,s*.3,.05,-1.55);P(G.sph,bas(0xffffff),.12,.12,.12,s*.3,.05,-2.2);for(let i=0;i<3;i++)P(G.box,bas(0xfff35c),.55,.05,.12,s*(.95+i*.55),.12,.55+i*.25,(i%2?.55:-.55)*s)});
const rg=P(G.ring,bas(0x7cf9ff),1.15,1.15,1.15,0,.05,1.5);ANI.push(d=>rg.rotation.z+=d*3)}
if(k.ex=='grav'){P(G.sph,bas(0xb07cff),.42,.42,.42,0,.35,.4);const r1=P(G.ring,bas(0x7cf9ff),1.1,1.1,1.1,0,.35,.4),r2=P(G.ring,bas(0xff5ea8),1.5,1.5,1.5,0,.35,.4);r1.rotation.x=1.2;r2.rotation.y=1.2;ANI.push(d=>{r1.rotation.z+=d*2.2;r2.rotation.x+=d*1.6})}
if(k.ex=='chrono'){const R3=[[1,0x4dd8ff],[1.4,0xffffff],[1.8,0x4dd8ff]].map(([z,c],i)=>P(G.ring,bas(c),z,z,z,0,.1,1.9+i*.25)),hd=P(G.box,bas(0xffffff),.05,.9,.05,0,.1,1.7);ANI.push(d=>{R3.forEach((r,i)=>r.rotation.z+=d*(i%2?-1.5:1.5));hd.rotation.z+=d*4})}
if(k.ex=='aegis'){[-1,1].forEach(s=>P(G.box,bm,.5,.4,.9,s*.78,.15,.5));P(G.sph,tb(0x4dd8ff,.13),2.1,1.4,2.9,0,.1,.4);const D=[0,1].map(()=>P(G.ico,bas(0xffd84a),.18,.18,.18));ANI.push(()=>D.forEach((o,i)=>{const a=tt*2.2+i*Math.PI;o.position.set(Math.cos(a)*2.3,.3+Math.sin(a*2)*.2,.6+Math.sin(a)*.9)}))}
attachMods()}
function animShip(dt){tt+=dt;ANI.forEach(f=>f(dt));MANI.forEach(f=>f());if(CUR.hue)rain(dt);const f=1+Math.sin(tt*40)*.18;ENG.forEach(g=>g.scale.set(.16*f,.16*f,.09));ORB.forEach((o,i)=>o.position.y=.1+Math.sin(tt*4+i*3)*.15);if(SP)SP.rotation.z+=dt}
function shipsCheck(){const n=achN();for(const k of SK)if(k.req&&!SV.own.includes(k.id)&&!k.sh&&reqOK(k)){SV.own.push(k.id);const m='🚀 New ship: '+k.n+' ('+RAR[k.r][0]+')!';if(st=='play')say(m,'toast');else news.push(m)}}
function grant(a){SV.ach[a.id]=1;SV.stars+=a.s;save();if(st=='play'){say(a.i+' '+a.n+'! +'+a.s+'⭐','toast');sfx('up')}else news.push(a.i+' '+a.n+' +'+a.s+'⭐');shipsCheck()}
function checkAch(){for(const a of ACH)if(!SV.ach[a.id]&&a.t())grant(a)}
function give(id){const a=AID[id];if(a&&!SV.ach[id])grant(a)}
function seasonCheck(){const n=sidNow();if(SV.sid!==n){if(SV.sid&&SV.tier>0){SV.badges.push([SV.sid-S0+1,SV.tier]);SV.badges=SV.badges.slice(-30)}SV.sid=n;SV.sp=0;SV.tier=0;save()}}
function endRewards(){news.length=0;const cg=rc+Math.floor(time/10);SV.coins+=cg;rc=0;dmCheck();SV.dm.m.forEach(m=>{const t=MT.find(x=>x.k==m.k),v={kl:rk,cb:rmax,tm:time|0,pu:rpu,bs:rbs,sc:score}[m.k];m.p=t.mode=='sum'?m.p+v:Math.max(m.p,v);if(!m.ok&&m.p>=m.n){m.ok=1;SV.stars+=t.xp;news.push('📋 Mission done: '+t.txt(m.n)+' +'+t.xp+'⭐')}});SV.kills+=rk;SV.pu+=rpu;SV.ev+=rev;SV.sb+=rsb;SV.bs+=rbs;SV.bc=Math.max(SV.bc,rmax);SV.runs++;SV.score+=score;rk=rpu=rev=rsb=rbs=0;
const g=Math.min(120,Math.floor(score/250));SV.stars+=g;seasonCheck();SV.sp+=score;
while(SV.tier<TI.length&&SV.sp>=TI[SV.tier].p){const t=TI[SV.tier++];SV.stars+=t.s;news.push('🎁 Season tier '+SV.tier+' reached! +'+t.s+'⭐'+(t.skin?' + Royal ship!':''));if(t.skin&&!SV.own.includes(t.skin))SV.own.push(t.skin)}
checkAch();shipsCheck();save();return '<br>🪙 +'+cg+' coins · ⭐ +'+g+' XP'+news.map(x=>'<br>'+x).join('')}
// ---- 3D previews (home hero + hangar) ----
function renderPV(){const r=$(pv=='hangar'?'stage':'hero').getBoundingClientRect();renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.clear();
if(r.width<20||r.height<20)return;const y=innerHeight-r.bottom;renderer.setScissorTest(true);renderer.setViewport(r.left,y,r.width,r.height);renderer.setScissor(r.left,y,r.width,r.height);
pcam.aspect=r.width/r.height;pcam.updateProjectionMatrix();ship.rotation.y=tt*.7;ship.rotation.x=.14;ship.position.y=Math.sin(tt*2)*.12;ship.visible=true;renderer.render(scene,pcam);renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)}
const hgOn=()=>!$('hg').classList.contains('hide');
function hgUpdate(){$('hgsh').textContent='💠 '+SV.sh+'  🪙 '+nf(SV.coins);if(hgMode){gearUpdate();return}pvMod=null;const k=SK[hi],own=SV.own.includes(k.id),on=SV.skin==k.id,c=RAR[k.r][1];buildShip(k);
$('hgn').textContent=k.n;$('hgr').textContent=(k.r=='A'?'🔥 ':'')+RAR[k.r][0];$('hgr').className=k.r=='A'?'art':'';const P=$('hgp');P.style.display=k.pw?'block':'none';P.textContent=k.pw?'✨ '+k.pn+': '+k.pw:'';$('hgr').style.color=c;$('hgr').style.borderColor=c;
$('hgc').textContent='Ship '+(hi+1)+' of '+SK.length+' · '+SV.own.length+' owned';
$('stage').style.background='radial-gradient(circle at 50% 55%,'+c+(k.r=='A'?'66':'30')+',transparent 68%)';$('lockv').style.display=own?'none':'flex';
const S=$('hgs');S.textContent='';[['❤ Lives',k.L,5,'#ff5ea8'],['⚡ Laser power',k.u+1,6,'#ffc93c'],['💨 Speed',k.v,22,'#4dd8ff']].forEach(([n,v,mx,col])=>{const r=mk('div','st',null,S);mk('span',null,n,r);mk('i',null,null,mk('div','bar',null,r)).style.cssText='width:'+v/mx*100+'%;background:'+col;mk('b',null,v,r)});
const Q=$('hgq');Q.textContent='';if(!own){if(k.lock)mk('div','pr','🔒 '+k.lock,Q);else{const L=k.req.map(x=>[SV.ach[x],AID[x].d]);if(k.lv)L.push([lvl()>=k.lv,'Reach pilot level '+k.lv]);if(k.cnt)L.push([achN()>=k.cnt,'Earn '+k.cnt+' badges']);if(k.sh)L.push([SV.sh>=k.sh,'💠 '+SV.sh+' / '+k.sh+' shards (dropped by bosses)']);L.forEach(([d,t])=>mk('div',d?'ok':'pr',(d?'✔ ':'○ ')+t,Q))}}
const can=canForge(k),B=$('hge');B.textContent=on?'✔ Equipped':own?'Equip this ship':can?'🔥 Forge ship · 💠 '+k.sh:'🔒 Locked';B.disabled=!((own&&!on)||can);B.className=(own&&!on)||can?'go':''}
const canForge=k=>!SV.own.includes(k.id)&&k.sh&&reqOK(k)&&SV.sh>=k.sh;
function gearUpdate(){const m=MODS[gi],own=SV.mods.includes(m.id),on=SV.eq.includes(m.id),c='#7cf9ff';pvMod=m.id;buildShip(cur());
$('hgn').textContent=m.i+' '+m.n;$('hgr').textContent=m.t;$('hgr').className='';$('hgr').style.color=c;$('hgr').style.borderColor=c;
$('hgc').textContent='Gear '+(gi+1)+' of '+MODS.length+' · equipped '+SV.eq.length+' / 3 slots';$('stage').style.background='radial-gradient(circle at 50% 55%,#4dd8ff30,transparent 65%)';$('lockv').style.display='none';
$('hgs').textContent=m.d;const P=$('hgp');P.style.display='block';P.textContent='✨ Mini power · '+m.mp;
const Q=$('hgq');Q.textContent='';mk('div',own||SV.coins>=m.p?'ok':'pr',own?'✔ Owned':'🪙 '+nf(m.p)+(SV.coins>=m.p?'':'  (you have '+nf(SV.coins)+')'),Q);
const B=$('hge'),full=!on&&SV.eq.length>=3;B.textContent=!own?(SV.coins>=m.p?'Buy · 🪙 '+nf(m.p):'Need 🪙 '+nf(m.p-SV.coins)+' more'):on?'Unequip':full?'Slots full (3/3)':'Equip';
B.disabled=(!own&&SV.coins<m.p)||(own&&full);B.className=B.disabled?'':'go'}
function gearClick(){const m=MODS[gi];if(!SV.mods.includes(m.id)){if(SV.coins<m.p)return;SV.coins-=m.p;SV.mods.push(m.id);if(SV.eq.length<3)SV.eq.push(m.id);sfx('up')}
else if(SV.eq.includes(m.id))SV.eq=SV.eq.filter(x=>x!=m.id);else if(SV.eq.length<3)SV.eq.push(m.id);else return;save();gearUpdate()}
function setTabs(){document.querySelectorAll('#hgm button').forEach(b=>b.classList.toggle('on',+b.dataset.m===hgMode))}
document.querySelectorAll('#hgm button').forEach(b=>b.onclick=()=>{hgMode=+b.dataset.m;setTabs();hgUpdate()});
function openHangar(){hgMode=0;pvMod=null;setTabs();$('home').classList.add('hide');pv='hangar';hi=Math.max(0,SK.findIndex(k=>k.id==SV.skin));$('hg').classList.remove('hide');hgUpdate()}
function closeHangar(){$('hg').classList.add('hide');pvMod=null;hgMode=0;buildShip(cur());pv='home';$('home').classList.remove('hide');homeUI()}
function hgMove(d){if(hgMode)gi=(gi+d+MODS.length)%MODS.length;else hi=(hi+d+SK.length)%SK.length;sfx('tick');hgUpdate()}
$('hl').onclick=()=>hgMove(-1);$('hr').onclick=()=>hgMove(1);$('hgx').onclick=closeHangar;$('hero').onclick=openHangar;
$('hge').onclick=()=>{if(hgMode){gearClick();return}const k=SK[hi];if(canForge(k)){SV.sh-=k.sh;SV.own.push(k.id);SV.skin=k.id;save();sfx('up');checkAch();hgUpdate()}else if(SV.own.includes(k.id)){SV.skin=k.id;save();sfx('go');hgUpdate()}};
{let sx=null;$('stage').addEventListener('pointerdown',e=>{sx=e.clientX});$('stage').addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40)hgMove(e.clientX<sx?1:-1);sx=null})}
// ---- Menus ----
const mk=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e};
const open=()=>!$('rp').classList.contains('hide');
function homeUI(){const l=lvl(),a=(l-1)**2*15,b=l*l*15,k=cur();$('lvb').textContent=l;$('lv').textContent=LT[Math.min(6,(l-1)/3|0)]+' · 🏅 '+achN()+'/'+ACH.length;$('xpb').style.width=Math.min(100,(SV.stars-a)/(b-a)*100)+'%';$('shn').textContent='🪙 '+nf(SV.coins)+' · 🚀 '+k.n}
function renderRw(){seasonCheck();$('rstars').textContent='⭐ '+nf(SV.stars)+' XP · Lv '+lvl();
document.querySelectorAll('#rtabs button').forEach(b=>b.classList.toggle('on',+b.dataset.t===tab));const c=$('rbody');c.textContent='';
if(tab==0){if(!API||!bd){mk('div','sp2',API?'Loading the leaderboard...':'Leaderboard is offline',c);return}
mk('div','lh','🏆 Top 10 · resets in '+cdn(Math.max(0,(resetAt-Date.now())/1000|0)),c);
if(bd.prev)mk('div','lp','👑 Last winner: '+bd.prev.n+' · '+nf(bd.prev.s),c);
bd.top.forEach((x,i)=>{const r=mk('div','lr'+(x.n===me?' you':''),null,c);mk('span',null,(i+1)+'. '+x.n+(x.w?' 👑'+(x.w>1?'×'+x.w:''):''),r);mk('b',null,nf(x.s),r)});
if(!bd.top.length)mk('div','sp2','Be the first on the board!',c)}
else if(tab==1){const l=lvl(),a0=(l-1)**2*15,b0=l*l*15,h=mk('div','pf',null,c);mk('div','pfb',l,h);const pi=mk('div','pfi',null,h);mk('b',null,me||'Pilot',pi);mk('div',null,LT[Math.min(6,(l-1)/3|0)]+' · Level '+l,pi);mk('i',null,null,mk('div','bar',null,pi)).style.width=Math.min(100,(SV.stars-a0)/(b0-a0)*100)+'%';mk('div','sp2',nf(SV.stars)+' / '+nf(b0)+' XP · 🚀 '+cur().n,pi);
const GR=mk('div','stg',null,c);[['🏆 Best score',nf(best)],['🎮 Games',SV.runs],['💥 Destroyed',nf(SV.kills)],['👾 Bosses',SV.bs],['📅 Days played',SV.days.length],['🥇 Trophies',SV.tro.length],['💠 Shards',SV.sh],['🚀 Ships',SV.own.length+'/'+SK.length],['🔥 Best combo',SV.bc]].forEach(([n,v])=>{const d=mk('div','sc',null,GR);mk('b',null,v,d);mk('span',null,n,d)});
mk('div','sh','🏅 Achievements · '+achN()+' / '+ACH.length,c);let g='';
ACH.forEach(a=>{if(a.g!=g){g=a.g;mk('div','sh2',GN[g],c)}const d=SV.ach[a.id],r=mk('div','ri'+(d?' done':''),null,c);mk('span','ic',a.i,r);const m=mk('div','tx',null,r);mk('b',null,a.n,m);mk('div',null,a.d,m);if(a.p&&!d){const[v,x]=a.p();mk('div','pr',Math.min(v,x)+' / '+x,m)}mk('span','rw',d?'✔':'+'+a.s,r)})}
else{dmCheck();mk('div','sh','📋 Daily missions · new ones every day',c);SV.dm.m.forEach(m=>{const t=MT.find(x=>x.k==m.k),r=mk('div','ri'+(m.ok?' done':''),null,c);mk('span','ic',m.ok?'✔':'📋',r);const x=mk('div','tx',null,r);mk('b',null,t.txt(m.n),x);mk('i',null,null,mk('div','bar',null,x)).style.width=Math.min(100,m.p/m.n*100)+'%';mk('span','rw',m.ok?'✔':'+'+t.xp,r)});
const t=Math.max(0,((sidNow()+1)*WIN-Date.now())/1000|0);
mk('div','sh','Season '+(sidNow()-S0+1)+' · ends in '+cdn(t),c);
mk('div','sp2','Season points: '+nf(SV.sp)+'. Every game adds its score. Resets with the leaderboard.',c);
TI.forEach((x,i)=>{const d=SV.tier>i,r=mk('div','ri'+(d?' done':''),null,c);mk('span','ic',d?'✔':i+1,r);const m=mk('div','tx',null,r);mk('b',null,nf(x.p)+' points',m);mk('div',null,'+'+x.s+'⭐ XP'+(x.skin?' + Royal ship!':''),m);mk('i',null,null,mk('div','bar',null,m)).style.width=Math.min(100,SV.sp/x.p*100)+'%'});
mk('div','sh','🏆 Season prizes',c);mk('div','sp2','Finish in the top 3 when a season ends to win an exclusive ship that nobody else can get. #1 also gets a 👑 beside their name.',c);
if(SV.tro.length)mk('div','sp2','Your trophies: '+SV.tro.map(x=>'Season '+(x[0]-S0+1)+' #'+x[1]).join(' · '),c);
if(hof.length){mk('div','sh','👑 Past champions',c);hof.slice().reverse().forEach(x=>mk('div','sp2','Season '+(x.w-S0+1)+': '+x.n+' · '+nf(x.s),c))}
if(SV.badges.length){mk('div','sh','Past season badges',c);mk('div','sp2',SV.badges.map(b=>'Season '+b[0]+': tier '+b[1]).join(' · '),c)}}}
function openP(t){tab=t;$('rp').classList.remove('hide');if(t==0)board();renderRw()}
$('rx').onclick=()=>{$('rp').classList.add('hide');homeUI()};
document.querySelectorAll('#rtabs button').forEach(b=>b.onclick=()=>openP(+b.dataset.t));
document.querySelectorAll('#hb button').forEach(b=>b.onclick=()=>b.dataset.p=='h'?openHangar():openP(+b.dataset.p));
$('card').onclick=e=>{if(e.target.id!='nm')openP(1)};
// ---- Leaderboard (Cloudflare Worker) ----
const API='https://spaceblaster.guganeshkumar989.workers.dev';
try{me=localStorage.getItem('sb_name')||''}catch(e){}
$('nm').value=me;
const BAD=['fuck','shit','bitch','pussy','porn','nude','nigg','whore','slut','cunt','asshole','bastard','madarchod','bhenchod','punda','thevidiya','koothi'];
const bad=n=>{const t=n.toLowerCase().replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/[4@]/g,'a').replace(/[5$]/g,'s').replace(/[^a-z]/g,'');return BAD.some(w=>t.includes(w))};
function setName(){let n=$('nm').value.replace(/[^A-Za-z0-9 ]/g,'').replace(/\s+/g,' ').trim().slice(0,14);if(n.length<3||bad(n))n=me&&!bad(me)?me:'Player'+rnd(100,999);me=n;$('nm').value=n;try{localStorage.setItem('sb_name',n)}catch(e){}}
let pid='';try{pid=localStorage.getItem('sb_pid')||''}catch(e){}
if(!/^[a-f0-9]{32}$/.test(pid)){pid=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('sb_pid',pid)}catch(e){}}
const jf=(p,o)=>fetch(API+p,o).then(r=>r.json()),post=(p,b)=>jf(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
function board(){jf('/board').then(d=>{bd=d;resetAt=Date.now()+d.resetIn;hof=d.hof||[];claim();if(open())renderRw()}).catch(()=>{})}
function claim(){post('/claim',{pid}).then(d=>{let n=0;(d.wins||[]).forEach(x=>{if(SV.tro.some(t=>t[0]==x.w))return;SV.tro.push([x.w,x.r]);const id=['champ','silver','bronze'][x.r-1];if(id&&!SV.own.includes(id))SV.own.push(id);SV.stars+=[500,250,100][x.r-1]||0;n++;
if(st!='play')$('sub').innerHTML+='<br>🏆 You finished #'+(+x.r)+' in Season '+(x.w-S0+1)+'! New ship unlocked!'});if(n){give('win');save();homeUI();if(open())renderRw()}}).catch(()=>{})}
function lbSubmit(){const msg=t=>{$('sub').innerHTML+='<br>'+t};
if(tok&&score>0){const t=tok;tok=null;post('/score',{t,score,name:me,pid}).then(d=>{if(d.rank>0){msg('🎉 You are #'+(+d.rank)+' on the board!');const n0=news.length;give('lb10');if(d.rank<=3)give('lb3');if(d.rank==1)give('lb1');news.slice(n0).forEach(msg)}else if(d.ok)msg('Keep going to reach the Top 10!');else msg('⚠️ Score not saved ('+String(d.error).replace(/[^a-z ]/gi,'')+')');board()}).catch(()=>{msg('⚠️ Could not reach the leaderboard');board()})}else{if(score>0)msg('⚠️ Leaderboard was not connected when this game started');board()}}
// ---- Game flow: home, pause, share, start, over ----
function pause(){if(st!='play')return;st='pause';hum(0);showOv('Paused','Take a breather! 🌟','Resume')}
function go(){if(st=='pause'){st='play';hum(.025);$('pz').style.display='block';$('ov').classList.add('hide')}else start()}
function home(){if(rc){SV.coins+=rc;rc=0;save()}document.body.classList.add('hm');st='menu';$('ov').classList.add('hide');$('home').classList.remove('hide');$('pz').style.display='none';clearPU();en.slice().forEach(drop);bl.splice(0).forEach(b=>{scene.remove(b.m);bp.push(b)});$('hg').classList.add('hide');ship.visible=true;ship.position.set(0,0,0);ship.rotation.set(0,0,0);scene.background=null;pv='home';buildShip(cur());homeUI();board()}
$('pz').onclick=pause;$('hm').onclick=home;$('pl').onclick=start;
$('sh').onclick=async()=>{const u=location.href.split('#')[0],t='I scored '+nf(score)+' in Space Blaster! Can you beat me? 🚀';try{if(navigator.share)await navigator.share({title:'Space Blaster',text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);$('sh').textContent='✅ Copied!'}}catch(e){}};
function showOv(title,sub,btn,end){document.body.classList.remove('hm');$('home').classList.add('hide');$('sh').style.display=end?'block':'none';$('sh').textContent='📤 Share score';$('pz').style.display='none';$('ttl').textContent=title;$('sub').innerHTML=sub;$('go').textContent=btn;$('ov').classList.remove('hide')}
function start(){document.body.classList.remove('hm');pv=null;scene.background=BG;ship.rotation.set(0,0,0);buildShip(cur());aInit();setName();const k=cur();rk=rmax=rhit=rev=rpu=rsb=rbs=nohit=upn=0;bossT=60;bossOn=false;boss=null;usedPh=false;agT=8;phxGo=0;rc=0;rkT=2;wgT=0;wgF=.5;tsT=1;rpT=45;DF=1;dfLv=1;bidx=0;coinTxt();ufoT=30;wallT=26;$('bb').style.display='none';news.length=0;clearPU();$('home').classList.add('hide');$('pz').style.display='block';
{const d=new Date().toISOString().slice(0,10);if(!SV.days.includes(d)){SV.days.push(d);SV.days=SV.days.slice(-30);save()}}seasonCheck();
tok=null;jf('/start').then(d=>{tok=d.t}).catch(()=>{});sfx('go');hum(.025);en.slice().forEach(drop);bl.splice(0).forEach(b=>{scene.remove(b.m);bp.push(b)});
maxL=k.L;spd=k.v;score=0;lives=maxL;time=0;up=k.u;fireT=0;spT=1;combo=0;comboT=0;inv=1;evT=0;evK=0;evLeft=0;
ship.position.set(0,0,0);ship.visible=true;hearts();$('score').textContent='0';$('combo').textContent='';
$('ov').classList.add('hide');st='play'}
function over(){st='over';clearPU();sfx('over');hum(0);burst(ship.position,40);ship.visible=false;
if(score>best){best=score;try{localStorage.setItem('sb_best',best)}catch(e){}}
showOv('Oops! Boom!','Score: <b>'+nf(score)+'</b><br>Best: '+nf(best)+endRewards(),'Play Again',true);lbSubmit()}
$('go').addEventListener('click',go);
buildShip(cur());seasonCheck();home();

function hit(e){combo++;if(combo>rmax)rmax=combo;comboT=CUR.ex=='chrono'?2.6:1.6;PR.forEach((p,i)=>{if(combo===p[0]){say(p[1]);sfx('praise',i)}});
$('combo').textContent=combo>1?'Combo x'+combo+(mul()>1?' · ×'+mul()+' pts':''):'';burst(e.m.position,3);
if(e.hp>0)sfx('tick');else{sfx('boom');rk++;gain(rnd(2,5));if(e.type=='boss')bossKill(e);else dropPU(e.m.position);score+=rnd(7,97)*mul();$('score').textContent=score.toLocaleString('en-IN');bump($('score'));burst(e.m.position,16);drop(e)}}

function update(dt){if(st=='pause')return;animShip(dt);
for(let i=0;i<N;i++){const k=i*3+2;sa[k]+=dt*(evLeft>0&&st=='play'?90:45);if(sa[k]>12){sa[k]=-150;sa[k-2]=(R()-.5)*90;sa[k-1]=(R()-.5)*50}}
sg.attributes.position.needsUpdate=true;
for(const q of pp)if(q.l>0){q.l-=dt;q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(.04+.2*Math.max(q.l,0));if(q.l<=0)q.m.visible=false}
if(st!='play'){ship.position.y=Math.sin(performance.now()/500)*.3;
for(const e of en){e.m.position.z+=e.vz*dt;if(e.m.position.z>6)drop(e)}return}
time+=dt;nohit+=dt;const wd=dt*(slowT>0?.5:1)*(CUR.ex=='chrono'?.85:1),TS=has('tes');DF=Math.max(1,Math.min(6,Math.pow(dpsNow()/dpsStd(),.8)));{const lv=DF|0;if(lv>dfLv&&time>5){dfLv=lv;say('☠ Danger level '+lv+'!','banner')}}if((time|0)!==((time-dt)|0))checkAch();const p=ship.position,[ix,iy]=inp();
p.x=Math.max(-BX,Math.min(BX,p.x+ix*spd*dt));p.y=Math.max(-2.2,Math.min(BY,p.y+iy*spd*dt));
updPU(dt,p);if(CUR.ex=='aegis'){agT-=dt;if(agT<=0){agT=18;if(shield<=0){shield=5;say('🛡️ Aegis Field!','toast')}}}const s=Math.min(1,dt*8);ship.rotation.z+=(-ix*.6-ship.rotation.z)*s;ship.rotation.x+=(iy*.25-ship.rotation.x)*s;
if(inv>0)inv-=dt;ship.visible=inv<=0||Math.floor(inv*12)%2==0;
if(time>(upn+1)*14){up++;upn++;const w=W[Math.min(up,W.length-1)];say(up<W.length?w.t:'Power Boost!','upg');sfx('up');burst(p,20,0xffe45c)}
fireT-=dt;if(fireT<=0){fire();fireT=W[Math.min(up,W.length-1)].rate*(has('twin')?.9:1)}
gearUpd(dt,p);
if(comboT>0){comboT-=dt;if(comboT<=0){combo=0;$('combo').textContent=''}}
if(!bossOn)evT+=dt;if(evT>30){evT=0;evLeft=6;evType=evK++%2?'sat':'rock';say(evType=='rock'?'☄ Meteor Shower!':'🛰 Junk Zone!','banner');sfx('warn')}
if(evLeft>0){evLeft-=dt;if(evLeft<=0)rev++}
const SPD=(32+Math.min(time*.3,50))*(1+.05*(DF-1));
if(!bossOn){if(time>30){ufoT-=dt;if(ufoT<=0){ufoT=Math.max(9,18-time*.03);if(en.filter(x=>x.type=='ufo').length<(time>120?3:2))spawn('ufo',0)}}
if(time>20&&evLeft<=0){wallT-=dt;if(wallT<=0){wallT=Math.max(16,28-time*.03);wall(SPD);say('🧱 Rock Wall! Find the gap','banner');sfx('warn')}}
bossT-=dt;if(bossT<=0){bossT=75;bossOn=true;boss=spawn('boss',0);$('bb').style.display='block';say('👾 BOSS: '+BN[boss.bi%3]+'!','banner');sfx('warn')}}
spT-=dt;if(spT<=0){spT=Math.max(.12,.55-time*.005)*(evLeft>0?.35:1)*(bossOn?2.2:1)/(1+.12*(DF-1));const c=1+(DF>3&&R()<.4?1:0)+(R()<Math.min(.6,time/90)?1:0)+(time>60&&R()<Math.min(.5,(time-60)/120)?1:0);
for(let i=0;i<c&&en.length<45;i++){const r=R();spawn(evLeft>0?evType:(r<.55||time<10?'rock':r<.72?'sat':r<.86||time<25?'comet':'zig'),SPD)}}
for(let i=bl.length-1;i>=0;i--){const b=bl[i],q=b.m.position;q.z-=70*dt;q.x+=b.vx*dt;let gone=q.z<-120;
if(!gone)for(const e of en){const z=e.m.position;if(e!==b.last&&Math.abs(q.z-z.z)<e.r+1&&(q.x-z.x)**2+(q.y-z.y)**2<(e.r+.2)**2){e.hp-=b.dmg;hit(e);if(b.pr>1){b.pr--;b.last=e}else gone=true;break}}
if(gone){scene.remove(b.m);bp.push(b);bl.splice(i,1)}}
for(let i=en.length-1;i>=0;i--){const e=en[i],z=e.m.position;if(e.hv!==undefined){hov(e,z,wd);if(e.gone)drop(e);continue}z.z+=e.vz*wd*(TS&&z.z>-35?.8:1);if(e.type=='zig')z.x=e.x0+Math.sin(time*2.6+e.ph)*2.2;
if(e.type=='rock'){e.body.rotation.x+=dt*e.sp;e.body.rotation.y+=dt*e.sp}else if(e.type=='sat')e.m.rotation.z+=dt*e.sp;
if(z.z>6){drop(e);continue}
if(inv<=0&&Math.abs(z.z-p.z)<e.r+.8&&(p.x-z.x)**2+(p.y-z.y)**2<(e.r+.7)**2){burst(z,18);drop(e);if(hurt())return}}
updOrbs(wd,p);updBeam(wd,p);if(st!='play')return;if(phxGo){phxGo=0;nova()}if(bossOn&&boss)$('bbi').style.width=Math.max(0,boss.hp/boss.mh*100)+'%'}

let last=performance.now();
let slow=0,fr=0;
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)pause();if(AU.c){if(document.hidden)AU.c.suspend();else if(st=='play'||AU.on)AU.c.resume()}});
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;
if(raw<.5){fr++;slow+=raw>.03?1:-.5;if(slow<0)slow=0;if(slow>90&&PRX>1){PRX=Math.max(1,PRX-.25);renderer.setPixelRatio(PRX);resize();slow=0}}
update(dt);if(pv)renderPV();else{renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(scene,cam)}}
requestAnimationFrame(loop);
})();
