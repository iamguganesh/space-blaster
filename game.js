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
warn:()=>{tone(700,0,.12,'square',.05);tone(700,0,.12,'square',.05,.2)},
over:()=>[392,330,262,196].forEach((f,k)=>tone(f,0,.25,'triangle',.1,k*.18)),
go:()=>[523,659,784].forEach((f,k)=>tone(f,0,.15,'triangle',.08,k*.07))};
function sfx(n,a){if(AU.c&&AU.on)SFX[n](a)}
function hum(v){if(AU.hum)AU.hum.gain.setTargetAtTime(v,AU.c.currentTime,.3)}
function mute(){AU.on=!AU.on;try{localStorage.setItem('sb_mute',AU.on?0:1)}catch(e){}if(AU.m)AU.m.gain.value=AU.on?1:0;$('mute').textContent=AU.on?'🔊':'🔇'}
$('mute').textContent=AU.on?'🔊':'🔇';$('mute').addEventListener('click',e=>{mute();e.target.blur()});
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:!touch});
let PRX=Math.min(devicePixelRatio||1,touch?1.5:2);renderer.setPixelRatio(PRX);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0b0b30);scene.fog=new THREE.Fog(0x0b0b30,50,130);
const cam=new THREE.PerspectiveCamera(70,1,.1,200);
scene.add(new THREE.HemisphereLight(0xffffff,0x7755ff,1.2));
const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(3,6,8);scene.add(sun);
let BX=6,BY=3.5;
function resize(){const w=innerWidth,h=innerHeight,a=w/h;renderer.setSize(w,h,false);cam.aspect=a;cam.position.set(0,2.5,a<1?13:9);cam.lookAt(0,.5,-25);cam.updateProjectionMatrix();const hh=Math.tan(35*Math.PI/180)*cam.position.z*.8;BX=Math.max(2.2,Math.min(hh*a,7));BY=Math.min(hh,3.5);}
addEventListener('resize',resize);resize();

const PAL=[0xff5ea8,0xffc93c,0x4dd8ff,0x7cff6b,0xb07cff,0xff8a3d],mc={};
const lam=c=>mc['l'+c]||(mc['l'+c]=new THREE.MeshLambertMaterial({color:c,flatShading:true}));
const bas=c=>mc['b'+c]||(mc['b'+c]=new THREE.MeshBasicMaterial({color:c}));
const G={ico:new THREE.IcosahedronGeometry(1,0),box:new THREE.BoxGeometry(1,1,1),sph:new THREE.SphereGeometry(1,10,8),cone:new THREE.ConeGeometry(1,2,8),tri:new THREE.ConeGeometry(1,2,3),ring:new THREE.TorusGeometry(1,.06,6,20)};
function mesh(g,m,sx,sy,sz,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);return o}

// ---- Spaceship (nose points away from camera) ----
const ship=new THREE.Group();
const hull=new THREE.Group();ship.add(hull);
scene.add(ship);

// ---- Enemies: cute rocks, broken satellites, comets ----
const pool={rock:[],sat:[],comet:[]};let en=[];
function build(t){const g=new THREE.Group();let body;
if(t=='rock'){body=mesh(G.ico,lam(0xff5ea8),1,1,1);g.add(body,mesh(G.sph,bas(0xffffff),.22,.26,.1,-.35,.25,.9),mesh(G.sph,bas(0xffffff),.22,.26,.1,.35,.25,.9),mesh(G.sph,bas(0x222222),.1,.12,.1,-.35,.25,.97),mesh(G.sph,bas(0x222222),.1,.12,.1,.35,.25,.97))}
else if(t=='sat'){body=mesh(G.box,lam(0xcfd6e6),1.2,.8,.8);const p2=mesh(G.box,lam(0x3a7bff),1.6,.05,.8,1.5,0,0);p2.rotation.z=.5;g.add(body,mesh(G.box,lam(0x3a7bff),1.6,.05,.8,-1.5,0,0),p2,mesh(G.cone,lam(0xffc93c),.1,.5,.1,0,.9,0))}
else{body=mesh(G.sph,lam(0x4dd8ff),.9,.9,.9);const tl=mesh(G.cone,bas(0xbfefff),.7,1.6,.7,0,0,-1.8);tl.rotation.x=-Math.PI/2;g.add(body,tl)}
return{m:g,body,type:t}}
function spawn(t,sp){const e=pool[t].pop()||build(t);
const r=t=='rock'?.8+R()*.9:t=='sat'?1.1:.7;e.r=r;e.m.scale.setScalar(r);
e.hp=t=='rock'?1+Math.floor(time/18)+(r>1.4?1:0):t=='sat'?2+Math.floor(time/25):1;
if(t!='sat')e.body.material=lam(PAL[rnd(0,5)]);
e.m.position.set((R()*2-1)*(BX+.5),-1.8+R()*(BY+1.8),-110);
e.vz=sp*(.8+R()*.5)*(t=='comet'?1.5:1);e.sp=(R()-.5)*2;
scene.add(e.m);en.push(e)}
function drop(e){scene.remove(e.m);pool[e.type].push(e);en.splice(en.indexOf(e),1)}

// ---- Lasers (auto upgrades) ----
const W=[{n:1,rate:.3,c:0x4dd8ff,t:''},{n:2,rate:.26,c:0x7cff6b,t:'Double Laser!'},{n:3,rate:.24,c:0xffc93c,t:'Triple Laser!'},{n:3,rate:.16,c:0xff8a3d,t:'Rapid Fire!'},{n:4,rate:.15,c:0xff5ea8,t:'Quad Laser!'},{n:5,rate:.12,c:0xb07cff,t:'Mega Spread!'}];
const bp=[],bl=[];
function fire(){const w=W[Math.min(up,W.length-1)],dmg=1+Math.max(0,up-W.length+1);sfx('laser',Math.min(up,5));
for(let i=0;i<w.n;i++){const k=i-(w.n-1)/2;let b=bp.pop();if(!b)b={m:mesh(G.box,bas(0x4dd8ff),.14,.14,1.6)};
b.m.material=bas(w.c);b.vx=k*(w.n>2?5:0);b.dmg=dmg;b.m.position.set(ship.position.x+k*.5,ship.position.y,ship.position.z-1.5);scene.add(b.m);bl.push(b)}}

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
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;keys[e.code]=1;if(e.code=='KeyM')mute();if(e.code=='KeyP'||e.code=='Escape')pause();if((e.code=='Space'||e.code=='Enter')&&st!='play'&&$('rp').classList.contains('hide'))go()});
addEventListener('keyup',e=>keys[e.code]=0);
function jm(e){const r=stick.getBoundingClientRect(),dx0=e.clientX-(r.left+r.width/2),dy0=e.clientY-(r.top+r.height/2),m=r.width/2,d=Math.hypot(dx0,dy0),k=d>m?m/d:1,dx=dx0*k,dy=dy0*k;joy.x=dx/m;joy.y=-dy/m;knob.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{jid=e.pointerId;stick.setPointerCapture(jid);jm(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
const jend=e=>{if(e.pointerId===jid){jid=null;joy.x=joy.y=0;knob.style.transform=''}};
stick.addEventListener('pointerup',jend);stick.addEventListener('pointercancel',jend);
function inp(){let x=joy.x,y=joy.y;if(keys.ArrowLeft||keys.KeyA)x--;if(keys.ArrowRight||keys.KeyD)x++;if(keys.ArrowUp||keys.KeyW)y++;if(keys.ArrowDown||keys.KeyS)y--;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return[x,y]}

// ---- Game state ----
let st='menu',score=0,lives=3,maxL=3,spd=16,upn=0,nohit=0,rpu=0,rsb=0,time=0,up=0,fireT=0,spT=0,combo=0,comboT=0,inv=0,evT=0,evK=0,evLeft=0,evType='rock';
const PR=[[5,'Nice!'],[10,'Great!'],[20,'Awesome!'],[35,'Super!'],[50,'Fantastic!'],[75,'Incredible!'],[100,'LEGENDARY!']];
function say(t,id){const el=$(id||'praise');el.textContent=t;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
function bump(e){e.classList.remove('bp');void e.offsetWidth;e.classList.add('bp')}
function hearts(){$('lives').textContent='♥'.repeat(Math.max(lives,0))+'♡'.repeat(Math.max(maxL-lives,0))}
// ---- Power-ups, shield, camera shake ----
let shield=0,shake=0;
const shM=mesh(G.sph,new THREE.MeshBasicMaterial({color:0x4dd8ff,transparent:true,opacity:.25}),1.7,1.5,2);shM.visible=false;ship.add(shM);
const pus=[],puPool=[];
function dropPU(p){if(R()>.07)return;const heal=lives<maxL&&R()<.5,u=puPool.pop()||{m:mesh(G.ico,bas(0x4dd8ff),.5,.5,.5)};u.k=heal?'h':'s';u.m.material=bas(heal?0xff5ea8:0x4dd8ff);u.m.position.copy(p);scene.add(u.m);pus.push(u)}
function clearPU(){pus.splice(0).forEach(u=>{scene.remove(u.m);puPool.push(u)});shield=0;shake=0;shM.visible=false}
function updPU(dt,p){for(let i=pus.length-1;i>=0;i--){const u=pus[i],q=u.m.position;q.z+=26*dt;u.m.rotation.y+=dt*3;u.m.rotation.x+=dt*2;let gone=q.z>6;
if(!gone&&Math.abs(q.z-p.z)<1.5&&(q.x-p.x)**2+(q.y-p.y)**2<2.2){gone=true;rpu++;if(u.k=='h'){lives=Math.min(maxL,lives+1);hearts();say('💖 Extra life!','toast')}else{shield=8;say('🛡️ Shield!','toast')}sfx('up');burst(q,10,0x4dd8ff)}
if(gone){scene.remove(u.m);puPool.push(u);pus.splice(i,1)}}
shield=Math.max(0,shield-dt);shM.visible=shield>0&&(shield>2||((shield*8)|0)%2==0);
if(shake>0){shake-=dt;cam.position.x=(R()-.5)*shake*1.2;cam.position.y=2.5+(R()-.5)*shake*1.2;if(shake<=0){cam.position.x=0;cam.position.y=2.5}}}
// ---- v2.0: progress, ships, achievements, menus, leaderboard ----
const SV={stars:0,kills:0,score:0,runs:0,pu:0,ev:0,sb:0,days:[],ach:{},own:['pink'],skin:'pink',sid:0,sp:0,tier:0,badges:[],tro:[]};
try{Object.assign(SV,JSON.parse(localStorage.getItem('sb_save')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('sb_save',JSON.stringify(SV))}catch(e){}};
let rk=0,rmax=0,rhit=0,rev=0,tab=0,hof=[],ENG=[],ORB=[],SP=null,CUR=null,tt=0,bd=null,resetAt=0,tok=null,me='';const news=[];
const WIN=48*36e5,S0=10393,sidNow=()=>Math.floor(Date.now()/WIN),nf=v=>v.toLocaleString('en-IN');
const lvl=()=>Math.floor(Math.sqrt(SV.stars/15))+1,LT=['Cadet','Pilot','Ace','Captain','Commander','Admiral','Legend'];
const cdn=t=>Math.floor(t/86400)+'d '+Math.floor(t%86400/3600)+'h '+Math.floor(t%3600/60)+'m';
const GN={sc:'🎯 Score in one game',cb:'🔥 Combos',tm:'⏱️ Survival',nh:'🛡️ No-hit streak',kl:'💥 Destroyer',pu:'🎁 Power-ups',ev:'☄️ Space events',gm:'🎮 Games played',dy:'📅 Loyalty',sb:'🔰 Shield',x:'🏆 Special'};
const ACH=[],sr=(g,i,ns,vs,d,xp,f,p)=>vs.forEach((v,k)=>ACH.push({id:g+v,g,i,n:ns[k],d:d(v),s:xp[k],t:()=>f(v),p:p&&(()=>[p(),v])}));
sr('sc','🎯',['Spark','Rising Star','Star Pilot','Ace','Legend','Champion','Cosmic Master'],[1000,3000,5000,10000,25000,50000,100000],v=>'Score '+nf(v)+' in one game',[10,15,20,40,80,150,300],v=>score>=v);
sr('cb','🔥',['Combo Kid','Chain Pro','Combo Master','Combo King','Unstoppable'],[10,25,50,100,200],v=>'Reach a '+v+' combo',[15,30,50,100,250],v=>rmax>=v);
sr('tm','⏱️',['Warm Up','Survivor','Steady Flyer','Space Hero','Veteran','Immortal'],[30,60,120,180,300,600],v=>'Survive '+(v<60?v+' seconds':v/60+' min')+' in one game',[10,20,40,60,120,250],v=>time>=v);
sr('nh','🛡️',['Clean Flyer','Slippery','Untouchable'],[30,60,120],v=>'Fly '+v+' seconds without a hit',[20,40,100],v=>nohit>=v);
sr('kl','💥',['Rock Breaker','Crusher','Destroyer','Annihilator','Space Reaper'],[50,200,500,1000,5000],v=>'Destroy '+nf(v)+' things in total',[15,30,60,120,300],v=>SV.kills+rk>=v,()=>SV.kills+rk);
sr('pu','🎁',['Collector','Power Seeker','Orb Master'],[5,25,100],v=>'Collect '+v+' power-up orbs',[15,40,100],v=>SV.pu+rpu>=v,()=>SV.pu+rpu);
sr('ev','☄️',['Storm Rider','Storm Chaser','Storm Lord'],[1,5,20],v=>'Survive '+v+' space events',[20,50,120],v=>SV.ev+rev>=v,()=>SV.ev+rev);
sr('gm','🎮',['Rookie','Regular','Dedicated'],[5,25,100],v=>'Play '+v+' games',[10,40,120],v=>SV.runs>=v,()=>SV.runs);
sr('dy','📅',['Comeback','Loyal Pilot','Space Veteran'],[3,7,14],v=>'Play on '+v+' different days',[30,70,150],v=>SV.days.length>=v,()=>SV.days.length);
sr('sb','🔰',['Shield Up','Shield Master'],[1,10],v=>'Block '+(v>1?v+' hits':'a hit')+' with a shield',[15,60],v=>SV.sb+rsb>=v,()=>SV.sb+rsb);
[['up5','🚀','Mega Ship','Upgrade to Mega Spread',40,()=>up>=5],['lb10','🏆','Top 10','Reach the leaderboard Top 10',50],['lb3','🥉','Podium','Reach the Top 3',100],['lb1','👑','Number One','Reach #1 on the leaderboard',250],
['tr3','🎯','Season Climber','Reach season tier 3',60,()=>SV.tier>=3],['tr5','💎','Season Master','Reach season tier 5',150,()=>SV.tier>=5],['win','🏅','Season Winner','Finish in the Top 3 of a season',300,()=>SV.tro.length>0],
['own3','🚀','Hangar Builder','Own 3 ships',30,()=>SV.own.length>=3],['own6','🛸','Fleet Admiral','Own 6 ships',100,()=>SV.own.length>=6],['lv5','⭐','Level 5','Reach pilot level 5',40,()=>lvl()>=5],['lv10','🌟','Level 10','Reach pilot level 10',120,()=>lvl()>=10]]
.forEach(([id,i,n,d,s,t])=>ACH.push({id,g:'x',i,n,d,s,t:t||(()=>0)}));
const AID={};ACH.forEach(a=>AID[a.id]=a);const achN=()=>ACH.filter(a=>SV.ach[a.id]).length;
const TI=[{p:2000,s:20},{p:8000,s:40},{p:20000,s:80},{p:50000,s:150},{p:100000,s:300,skin:'royal'}];
// ---- Ships: rarity, starting power (L lives, u start weapon level, v speed) ----
const RAR={C:['Common','#9aa5bd'],R:['Rare','#4dd8ff'],E:['Epic','#b07cff'],L:['Legendary','#ffc93c'],M:['Mythic','#ff5ea8'],G:['Grand','#ffffff'],X:['Exclusive','#7cff6b']};
const SK=[
{id:'pink',n:'Pinky',r:'C',L:3,u:0,v:16,b:0xff5ea8,w:0xffc93c,a:0x4dd8ff,g:0xff9a3d,sp:1.9,en:1,fin:1},
{id:'comet',n:'Comet',r:'C',L:3,u:0,v:20,b:0x4dd8ff,w:0xffffff,a:0xff5ea8,g:0x7cff6b,sp:1.5,en:1,req:['sc3000']},
{id:'guard',n:'Guardian',r:'R',L:4,u:0,v:16,b:0x2f9bff,w:0xbfefff,a:0xffffff,g:0x4dd8ff,sp:2.3,en:2,req:['tm60']},
{id:'blaze',n:'Blaze',r:'R',L:3,u:1,v:16,b:0xff6a3d,w:0xffc93c,a:0xff3d3d,g:0xffe45c,sp:2.1,en:2,req:['cb25']},
{id:'phantom',n:'Phantom',r:'E',L:3,u:2,v:18,b:0x3a2a7a,w:0xb07cff,a:0xff5ea8,g:0xb07cff,sp:2.4,en:2,ex:'orbs',req:['cb50','sc10000']},
{id:'titan',n:'Titan',r:'E',L:5,u:1,v:15,b:0x7f8c9a,w:0x3fae6a,a:0xffc93c,g:0x7cff6b,sp:2.6,en:3,req:['tm180','nh60']},
{id:'solar',n:'Solar',r:'L',L:4,u:3,v:17,b:0xfff1a8,w:0xffc93c,a:0xff8a3d,g:0xffe45c,sp:2.5,en:3,ex:'halo',req:['sc25000','cb100']},
{id:'nebula',n:'Nebula',r:'M',L:4,u:3,v:19,hue:1,g:0x4dd8ff,sp:2.8,en:3,ex:'orbs',req:['sc50000','tm300','nh120'],cnt:25},
{id:'zenon',n:'Zenon Grand',r:'G',L:5,u:4,v:18,b:0x15151f,w:0xffc93c,a:0xffd84a,g:0xffd84a,sp:3,en:3,ex:'crown',req:['sc100000','cb200'],cnt:35},
{id:'royal',n:'Royal',r:'X',L:4,u:2,v:17,b:0xb07cff,w:0xffe45c,a:0xffd84a,g:0xffd84a,sp:2.5,en:2,ex:'crown',lock:'Season tier 5 reward'},
{id:'champ',n:'Champion',r:'X',L:5,u:3,v:18,b:0xffffff,w:0xffc93c,a:0xff5ea8,g:0xffc93c,sp:2.9,en:3,ex:'crown',lock:'Season #1 prize'},
{id:'silver',n:'Silver Wings',r:'X',L:4,u:2,v:18,b:0xcfd6e6,w:0x9aa5bd,a:0xffffff,g:0xffffff,sp:2.6,en:2,lock:'Season #2 prize'},
{id:'bronze',n:'Bronze Wings',r:'X',L:4,u:1,v:17,b:0xd98a4a,w:0x8a4f24,a:0xffc93c,g:0xffc93c,sp:2.4,en:2,lock:'Season #3 prize'}];
const cur=()=>SK.find(x=>x.id==SV.skin)||SK[0];
const RM=[0,1,2].map(()=>new THREE.MeshLambertMaterial({flatShading:true}));let rh=0;
function rain(dt){rh+=dt*.4;RM.forEach((m,i)=>m.color.setHSL((rh+i/3)%1,.9,.6))}
function buildShip(k){CUR=k;while(hull.children.length)hull.remove(hull.children[0]);ENG=[];ORB=[];SP=null;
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
if(k.ex=='orbs')[-1,1].forEach(s=>ORB.push(P(G.sph,gl,.15,.15,.15,s*(tx+.35),.1,1.2)))}
function animShip(dt){tt+=dt;if(CUR.hue)rain(dt);const f=1+Math.sin(tt*40)*.18;ENG.forEach(g=>g.scale.set(.16*f,.16*f,.09));ORB.forEach((o,i)=>o.position.y=.1+Math.sin(tt*4+i*3)*.15);if(SP)SP.rotation.z+=dt}
function shipsCheck(){const n=achN();for(const k of SK)if(k.req&&!SV.own.includes(k.id)&&k.req.every(r=>SV.ach[r])&&n>=(k.cnt||0)){SV.own.push(k.id);const m='🚀 New ship: '+k.n+' ('+RAR[k.r][0]+')!';if(st=='play')say(m,'toast');else news.push(m)}}
function grant(a){SV.ach[a.id]=1;SV.stars+=a.s;save();if(st=='play'){say(a.i+' '+a.n+'! +'+a.s+'⭐','toast');sfx('up')}else news.push(a.i+' '+a.n+' +'+a.s+'⭐');shipsCheck()}
function checkAch(){for(const a of ACH)if(!SV.ach[a.id]&&a.t())grant(a)}
function give(id){const a=AID[id];if(a&&!SV.ach[id])grant(a)}
function seasonCheck(){const n=sidNow();if(SV.sid!==n){if(SV.sid&&SV.tier>0){SV.badges.push([SV.sid-S0+1,SV.tier]);SV.badges=SV.badges.slice(-30)}SV.sid=n;SV.sp=0;SV.tier=0;save()}}
function endRewards(){news.length=0;SV.kills+=rk;SV.pu+=rpu;SV.ev+=rev;SV.sb+=rsb;SV.runs++;SV.score+=score;rk=rpu=rev=rsb=0;
const g=Math.floor(score/100);SV.stars+=g;seasonCheck();SV.sp+=score;
while(SV.tier<TI.length&&SV.sp>=TI[SV.tier].p){const t=TI[SV.tier++];SV.stars+=t.s;news.push('🎁 Season tier '+SV.tier+' reached! +'+t.s+'⭐'+(t.skin?' + Royal ship!':''));if(t.skin&&!SV.own.includes(t.skin))SV.own.push(t.skin)}
checkAch();save();return '<br>⭐ +'+g+' XP'+news.map(x=>'<br>'+x).join('')}
// ---- Menus ----
const mk=(t,c,x,p)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.appendChild(e);return e};
const open=()=>!$('rp').classList.contains('hide');
function homeUI(){const l=lvl(),a=(l-1)**2*15,b=l*l*15,k=cur();$('lvb').textContent=l;$('lv').textContent=LT[Math.min(6,(l-1)/3|0)]+' · Best '+nf(best);$('xpb').style.width=Math.min(100,(SV.stars-a)/(b-a)*100)+'%';$('shn').textContent='🚀 '+k.n+' · '+RAR[k.r][0]}
function renderRw(){seasonCheck();$('rstars').textContent='⭐ '+nf(SV.stars)+' XP · Lv '+lvl();
document.querySelectorAll('#rtabs button').forEach(b=>b.classList.toggle('on',+b.dataset.t===tab));const c=$('rbody');c.textContent='';
if(tab==0){if(!API||!bd){mk('div','sp2',API?'Loading the leaderboard...':'Leaderboard is offline',c);return}
mk('div','lh','🏆 Top 10 · resets in '+cdn(Math.max(0,(resetAt-Date.now())/1000|0)),c);
if(bd.prev)mk('div','lp','👑 Last winner: '+bd.prev.n+' · '+nf(bd.prev.s),c);
bd.top.forEach((x,i)=>{const r=mk('div','lr'+(x.n===me?' you':''),null,c);mk('span',null,(i+1)+'. '+x.n+(x.w?' 👑'+(x.w>1?'×'+x.w:''):''),r);mk('b',null,nf(x.s),r)});
if(!bd.top.length)mk('div','sp2','Be the first on the board!',c)}
else if(tab==1){mk('div','sh','🏅 '+achN()+' / '+ACH.length+' badges earned',c);let g='';
ACH.forEach(a=>{if(a.g!=g){g=a.g;mk('div','sh2',GN[g],c)}const d=SV.ach[a.id],r=mk('div','ri'+(d?' done':''),null,c);mk('span','ic',a.i,r);const m=mk('div','tx',null,r);mk('b',null,a.n,m);mk('div',null,a.d,m);if(a.p&&!d){const[v,x]=a.p();mk('div','pr',Math.min(v,x)+' / '+x,m)}mk('span','rw',d?'✔':'+'+a.s,r)})}
else if(tab==2){mk('div','sp2','Ships are earned with skill. Rarer ships start with more lives, a stronger laser or more speed.',c);
SK.forEach(k=>{const own=SV.own.includes(k.id),on=SV.skin==k.id,r=mk('div','ri'+(on?' done':''),null,c),w=mk('span','sw',null,r);
w.style.background=k.hue?'linear-gradient(90deg,#ff5ea8,#ffc93c,#4dd8ff,#b07cff)':'#'+k.b.toString(16).padStart(6,'0');w.style.borderColor=RAR[k.r][1];
const m=mk('div','tx',null,r),t=mk('b',null,k.n+' · ',m);mk('span',null,RAR[k.r][0],t).style.color=RAR[k.r][1];
mk('div',null,'❤ '+k.L+'   ⚡ Laser Lv'+k.u+'   💨 '+k.v,m);
if(!own)mk('div','pr','🔒 '+(k.lock||k.req.map(x=>AID[x].d).join(' + ')+(k.cnt?' + '+k.cnt+' badges':'')),m);
else{const b=mk('button','rb',on?'Equipped':'Equip',r);b.onclick=()=>{SV.skin=k.id;buildShip(k);save();renderRw()}}})}
else{const t=Math.max(0,((sidNow()+1)*WIN-Date.now())/1000|0);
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
document.querySelectorAll('#hb button').forEach(b=>b.onclick=()=>openP(+b.dataset.p));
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
function home(){document.body.classList.add('hm');st='menu';$('ov').classList.add('hide');$('home').classList.remove('hide');$('pz').style.display='none';clearPU();ship.visible=true;ship.position.set(0,0,0);ship.rotation.set(0,0,0);homeUI();board()}
$('pz').onclick=pause;$('hm').onclick=home;$('pl').onclick=start;
$('sh').onclick=async()=>{const u=location.href.split('#')[0],t='I scored '+nf(score)+' in Space Blaster! Can you beat me? 🚀';try{if(navigator.share)await navigator.share({title:'Space Blaster',text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);$('sh').textContent='✅ Copied!'}}catch(e){}};
function showOv(title,sub,btn,end){document.body.classList.remove('hm');$('home').classList.add('hide');$('sh').style.display=end?'block':'none';$('sh').textContent='📤 Share score';$('pz').style.display='none';$('ttl').textContent=title;$('sub').innerHTML=sub;$('go').textContent=btn;$('ov').classList.remove('hide')}
function start(){document.body.classList.remove('hm');aInit();setName();const k=cur();rk=rmax=rhit=rev=rpu=rsb=nohit=upn=0;news.length=0;clearPU();$('home').classList.add('hide');$('pz').style.display='block';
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

function hit(e){combo++;if(combo>rmax)rmax=combo;comboT=1.6;PR.forEach((p,i)=>{if(combo===p[0]){say(p[1]);sfx('praise',i)}});
$('combo').textContent=combo>1?'Combo x'+combo:'';burst(e.m.position,3);
if(e.hp>0)sfx('tick');else{sfx('boom');rk++;dropPU(e.m.position);score+=rnd(7,97)*(1+Math.floor(combo/15));$('score').textContent=score.toLocaleString('en-IN');bump($('score'));burst(e.m.position,16);drop(e)}}

function update(dt){if(st=='pause')return;animShip(dt);
for(let i=0;i<N;i++){const k=i*3+2;sa[k]+=dt*(evLeft>0&&st=='play'?90:45);if(sa[k]>12){sa[k]=-150;sa[k-2]=(R()-.5)*90;sa[k-1]=(R()-.5)*50}}
sg.attributes.position.needsUpdate=true;
for(const q of pp)if(q.l>0){q.l-=dt;q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(.04+.2*Math.max(q.l,0));if(q.l<=0)q.m.visible=false}
if(st!='play'){ship.position.y=Math.sin(performance.now()/500)*.3;
for(const e of en){e.m.position.z+=e.vz*dt;if(e.m.position.z>6)drop(e)}return}
time+=dt;nohit+=dt;if((time|0)!==((time-dt)|0))checkAch();const p=ship.position,[ix,iy]=inp();
p.x=Math.max(-BX,Math.min(BX,p.x+ix*spd*dt));p.y=Math.max(-2.2,Math.min(BY,p.y+iy*spd*dt));
updPU(dt,p);const s=Math.min(1,dt*8);ship.rotation.z+=(-ix*.6-ship.rotation.z)*s;ship.rotation.x+=(iy*.25-ship.rotation.x)*s;
if(inv>0)inv-=dt;ship.visible=inv<=0||Math.floor(inv*12)%2==0;
if(time>(upn+1)*14){up++;upn++;const w=W[Math.min(up,W.length-1)];say(up<W.length?w.t:'Power Boost!','upg');sfx('up');burst(p,20,0xffe45c)}
fireT-=dt;if(fireT<=0){fire();fireT=W[Math.min(up,W.length-1)].rate}
if(comboT>0){comboT-=dt;if(comboT<=0){combo=0;$('combo').textContent=''}}
evT+=dt;if(evT>30){evT=0;evLeft=6;evType=evK++%2?'sat':'rock';say(evType=='rock'?'☄ Meteor Shower!':'🛰 Junk Zone!','banner');sfx('warn')}
if(evLeft>0){evLeft-=dt;if(evLeft<=0)rev++}
spT-=dt;if(spT<=0){spT=Math.max(.22,.6-time*.004)*(evLeft>0?.35:1);const sp=30+Math.min(time*.25,35),c=1+(R()<Math.min(.5,time/120)?1:0);
for(let i=0;i<c;i++){const r=R();spawn(evLeft>0?evType:(r<.6||time<10?'rock':r<.85?'sat':'comet'),sp)}}
for(let i=bl.length-1;i>=0;i--){const b=bl[i],q=b.m.position;q.z-=70*dt;q.x+=b.vx*dt;let gone=q.z<-120;
if(!gone)for(const e of en){const z=e.m.position;if(Math.abs(q.z-z.z)<e.r+1&&(q.x-z.x)**2+(q.y-z.y)**2<(e.r+.2)**2){gone=true;e.hp-=b.dmg;hit(e);break}}
if(gone){scene.remove(b.m);bp.push(b);bl.splice(i,1)}}
for(let i=en.length-1;i>=0;i--){const e=en[i],z=e.m.position;z.z+=e.vz*dt;
if(e.type=='rock'){e.body.rotation.x+=dt*e.sp;e.body.rotation.y+=dt*e.sp}else if(e.type=='sat')e.m.rotation.z+=dt*e.sp;
if(z.z>6){drop(e);continue}
if(inv<=0&&Math.abs(z.z-p.z)<e.r+.8&&(p.x-z.x)**2+(p.y-z.y)**2<(e.r+.7)**2){burst(z,18);drop(e);if(shield>0){shield=0;rsb++;inv=.6;sfx('tick');continue}lives--;rhit=1;nohit=0;shake=.35;if(navigator.vibrate)navigator.vibrate(60);sfx('hurt');hearts();bump($('lives'));inv=1.5;combo=0;comboT=0;$('combo').textContent='';if(lives<=0){over();return}}}}

let last=performance.now();
let slow=0,fr=0;
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)pause();if(AU.c){if(document.hidden)AU.c.suspend();else if(st=='play'||AU.on)AU.c.resume()}});
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;
if(raw<.5){fr++;slow+=raw>.03?1:-.5;if(slow<0)slow=0;if(slow>90&&PRX>1){PRX=Math.max(1,PRX-.25);renderer.setPixelRatio(PRX);resize();slow=0}}
update(dt);renderer.render(scene,cam)}
requestAnimationFrame(loop);
})();
