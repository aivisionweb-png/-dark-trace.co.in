import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Crosshair, Heart, Zap, Target, Volume2, VolumeX, Maximize2, RotateCcw, Play, Pause, Shield, Footprints } from 'lucide-react';

const RAW = 'https://raw.githubusercontent.com/Touhid-HZ/shooter-asset-library/main/assets/';
const ASSETS = {
  hero: RAW + 'characters/k-blocky-characters-character-a.glb',
  enemy: RAW + 'enemies/q-toonshooter-b-alien.glb',
  tree: RAW + 'nature/k-nature-tree-default.glb',
  tent: RAW + 'nature/k-mini-forest-tent.glb',
  weapon: RAW + 'weapons/k-blaster-blaster-a.glb',
  barricade: RAW + 'buildings/k-building-barricade-doorway-a.glb'
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

function makeMaterial(color, roughness=0.85, metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness});}
function box(w,h,d,color,x,y,z,group,roughness=0.85){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),makeMaterial(color,roughness));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function makeFallbackPerson(color=0x1b8d91){
 const g=new THREE.Group();
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.62,4,8),makeMaterial(color));torso.position.y=1.18;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),makeMaterial(0xd7a77c));head.position.y=1.88;g.add(head);
 for(const x of [-.17,.17]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.55,3,6),makeMaterial(0x202b3c));leg.position.set(x,.45,0);g.add(leg);}
 return g;
}
function Game(){
 const mount=useRef(null), engine=useRef(null), controls=useRef({forward:0,back:0,left:0,right:0,sprint:false,fire:false,jump:false,lookX:0,lookY:0});
 const [phase,setPhase]=useState('menu'),[health,setHealth]=useState(100),[ammo,setAmmo]=useState(24),[score,setScore]=useState(0),[cores,setCores]=useState(0),[wave,setWave]=useState(1),[muted,setMuted]=useState(true),[hint,setHint]=useState('Recover 5 relay fragments. Reach the abandoned station.'),[mobile,setMobile]=useState(false),[paused,setPaused]=useState(false);
 const [mission,setMission]=useState('Recover the five relay fragments. Reach the station and send the final transmission.');
 const phaseRef=useRef(phase), pausedRef=useRef(paused), mobileRef=useRef(mobile);
 useEffect(()=>{phaseRef.current=phase;},[phase]);
 useEffect(()=>{pausedRef.current=paused;},[paused]);
 useEffect(()=>{mobileRef.current=mobile;},[mobile]);
 useEffect(()=>{setMobile(('ontouchstart' in window)||navigator.maxTouchPoints>0);},[]);
 useEffect(()=>{
  const host=mount.current;if(!host)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x778b8b);scene.fog=new THREE.Fog(0x778b8b,58,190);
  const camera=new THREE.PerspectiveCamera(65,host.clientWidth/host.clientHeight,.1,260);
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;host.appendChild(renderer.domElement);
  const hemi=new THREE.HemisphereLight(0xd9f0ff,0x536047,2.1);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffe5bb,3.1);sun.position.set(-28,55,32);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
  const world=new THREE.Group();scene.add(world);
  const groundCanvas=document.createElement('canvas');groundCanvas.width=groundCanvas.height=512;const groundCtx=groundCanvas.getContext('2d');groundCtx.fillStyle='#596b4e';groundCtx.fillRect(0,0,512,512);for(let i=0;i<18000;i++){const n=Math.random();groundCtx.fillStyle=n>.72?'rgba(31,48,34,.18)':n>.4?'rgba(163,145,103,.10)':'rgba(205,194,151,.055)';const size=1+Math.random()*4;groundCtx.fillRect(Math.random()*512,Math.random()*512,size,size);}const groundTex=new THREE.CanvasTexture(groundCanvas);groundTex.wrapS=groundTex.wrapT=THREE.RepeatWrapping;groundTex.repeat.set(7,7);groundTex.colorSpace=THREE.SRGBColorSpace;const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({map:groundTex,color:0xffffff,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
  const grid=new THREE.GridHelper(180,45,0x71896d,0x71896d);grid.position.y=.015;grid.material.transparent=true;grid.material.opacity=.13;world.add(grid);
  const obstacles=[];
  const addBuilding=(x,z,w=8,h=5,d=7,color=0x777e78)=>{
   const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
   box(w,h,d,color,0,h/2,0,g);box(w+.5,.35,d+.5,0x333d40,0,h+.17,0,g);
   for(let yy=1.3;yy<h-0.5;yy+=1.8)for(let xx=-w/2+1;xx<w/2-.5;xx+=2.2){box(.9,.85,.08,0x263c43,xx,yy,d/2+.045,g,.3);}
   obstacles.push({x,z,w,d});return g;
  };
  addBuilding(-17,-15,12,7,9,0x777c75);addBuilding(16,-22,10,6,8,0x8c7a68);addBuilding(28,7,9,8,10,0x777d78);addBuilding(-30,16,11,6,8,0x827d6d);addBuilding(0,31,13,5,9,0x7d8278);addBuilding(-2,-37,9,7,11,0x777e78);
  // Story landmark: the abandoned relay station, with perimeter fencing, floodlights and antenna masts.
  const relay=new THREE.Group();relay.position.set(0,0,-43);world.add(relay);box(15,.22,13,0x4a514b,0,0.12,0,relay);box(7,4.8,6,0x555e59,0,2.5,0,relay);box(7.5,.28,6.5,0x29383a,0,5.05,0,relay);box(2.1,2.7,.12,0x263334,0,1.45,3.08,relay);box(.12,1.1,.14,0x9b8255,.78,1.55,3.17,relay);for(let x=-7;x<=7;x+=2){box(.16,1.5,.16,0x424a43,x,.75,7.1,relay);box(.16,1.5,.16,0x424a43,x,.75,-7.1,relay);}for(let z=-5;z<=5;z+=2){box(.16,1.5,.16,0x424a43,7.1,.75,z,relay);box(.16,1.5,.16,0x424a43,-7.1,.75,z,relay);}box(14,.12,.12,0x9b9b86,0,.85,7.1,relay);box(14,.12,.12,0x9b9b86,0,.85,-7.1,relay);box(.12,.12,14,0x9b9b86,7.1,.85,0,relay);box(.12,.12,14,0x9b9b86,-7.1,.85,0,relay);const mast=new THREE.Group();mast.position.set(0,5.2,0);relay.add(mast);const mastPole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,10,8),makeMaterial(0x424b4a));mastPole.position.y=5;mast.add(mastPole);for(let y=2;y<=8;y+=2){const dish=new THREE.Mesh(new THREE.TorusGeometry(1.05,.07,8,24),makeMaterial(0x9aab9d,.5,.45));dish.position.y=y;dish.rotation.x=Math.PI/2;mast.add(dish);}const beaconLamp=new THREE.PointLight(0x68e8c9,28,22);beaconLamp.position.set(0,8,0);relay.add(beaconLamp);
  // Distant ridgelines frame the playable valley and hide the hard map edge.
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2,r=112+(i%3)*7,h=18+(i%5)*7,rock=new THREE.Mesh(new THREE.ConeGeometry(10+(i%4)*2,h,6),makeMaterial(i%2?0x46534b:0x596354));rock.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);rock.rotation.z=(i%3-1)*.12;world.add(rock);}
  const pathCurve=new THREE.CatmullRomCurve3([v3(0,.13,9),v3(2,.13,-3),v3(-4,.13,-17),v3(1,.13,-30),v3(0,.13,-43)]);const path=new THREE.Mesh(new THREE.TubeGeometry(pathCurve,48,2.2,8,false),makeMaterial(0x71654d));world.add(path);
  for(let i=0;i<12;i++){const x=-10+i*1.8,z=8+(i%2)*.4;const post=box(.16,1.35,.16,0x4d554e,x,.67,z,world);if(i%3===0){const lamp=new THREE.PointLight(0xffbd78,3,9);lamp.position.set(x,2,z);world.add(lamp);}}
  // Abandoned road and perimeter barriers.
  box(13,.12,180,0x343d40,0,0.08,0,world);box(180,.12,13,0x343d40,0,.08,0,world);
  for(let i=-80;i<=80;i+=8){box(.22,.035,2.2,0xd5c58e,0,.16,i,world);box(2.2,.035,.22,0xd5c58e,i,.16,0,world);}
  for(let i=0;i<38;i++){
   const x=(Math.random()-.5)*145,z=(Math.random()-.5)*145;
   if(Math.abs(x)<13&&Math.abs(z)<13)continue;
   const tree=new THREE.Group();tree.position.set(x,0,z);world.add(tree);
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,1.7,6),makeMaterial(0x594633));trunk.position.y=.85;tree.add(trunk);
   const crown=new THREE.Mesh(new THREE.ConeGeometry(1.25,3.1,7),makeMaterial(i%3?0x3d6848:0x557a4d));crown.position.y=3;tree.add(crown);
  }
  // Environmental storytelling: a crashed evacuation transport and scattered field supplies.
  const wreck=new THREE.Group();wreck.position.set(-9,0,8);wreck.rotation.y=-.42;world.add(wreck);
  const chassis=box(5.8,1.25,2.5,0x394442,0,.95,0,wreck);chassis.rotation.z=-.08;
  box(2.2,1.35,2.3,0x58625b,1.1,2.05,-.05,wreck);
  box(1.6,.12,2.45,0x252e30,1.15,2.76,-.05,wreck);
  for(const x of [-2,2])for(const z of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.34,12),makeMaterial(0x171d1d));wheel.rotation.x=Math.PI/2;wheel.position.set(x,.65,z);wreck.add(wheel);}
  const brokenGlass=new THREE.Mesh(new THREE.BoxGeometry(1.1,.7,.06),new THREE.MeshStandardMaterial({color:0x8fb3b2,metalness:.25,roughness:.2,transparent:true,opacity:.45}));brokenGlass.position.set(1.1,2.18,1.13);wreck.add(brokenGlass);
  for(let i=0;i<7;i++){const crate=new THREE.Group();crate.position.set(-14+(i%3)*2.1,.0,5+Math.floor(i/3)*2.1);world.add(crate);box(1.25,1.1,1.25,0x74634a,0,.55,0,crate);box(1.3,.12,.12,0x3f463d,0,.55,.64,crate);box(.12,1.12,.12,0x3f463d,.58,.55,0,crate);}
  // Scenic props and cover.
  for(let i=0;i<15;i++){const x=(Math.random()-.5)*90,z=(Math.random()-.5)*90;if(Math.abs(x)<10&&Math.abs(z)<10)continue;box(2.2,1.1,1.1,0x6a665c,x,.55,z,world);}
  const loader=new GLTFLoader();let heroModel=null,enemyModel=null,weaponModel=null;
  const load=(url,cb,onError=()=>{})=>loader.load(url,g=>{const obj=g.scene;obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});cb(obj);},undefined,onError);
  load(ASSETS.tree,obj=>{[[-43,-32],[-48,8],[42,35],[49,-9],[7,48],[-8,-51],[55,22],[-55,-22]].forEach((p,i)=>{const tree=obj.clone(true);tree.position.set(p[0],0,p[1]);tree.scale.setScalar(2.4+(i%3)*.35);world.add(tree);});});
  load(ASSETS.tent,obj=>{const tent=obj.clone(true);tent.position.set(-10,0,22);tent.scale.setScalar(1.8);world.add(tent);});
  load(ASSETS.barricade,obj=>{[[-8,13],[9,16],[20,-4],[-22,2]].forEach((p,i)=>{const b=obj.clone(true);b.position.set(p[0],0,p[1]);b.rotation.y=i*.7;b.scale.setScalar(1.5);world.add(b);});});
  const player=new THREE.Group();player.position.set(0,0,5);scene.add(player);
  const fallback=makeFallbackPerson();player.add(fallback);
  load(ASSETS.hero,obj=>{if(!engine.current?.alive)return;
   // Normalize the downloaded character so it cannot load tiny, buried, or off-centre.
   const bounds=new THREE.Box3().setFromObject(obj);const size=bounds.getSize(new THREE.Vector3());
   const targetHeight=1.95;const fitScale=size.y>0?targetHeight/size.y:1;
   obj.scale.setScalar(fitScale);
   const fittedBounds=new THREE.Box3().setFromObject(obj);
   const center=fittedBounds.getCenter(new THREE.Vector3());
   obj.position.set(-center.x,-fittedBounds.min.y,-center.z);
   // The asset's authored forward axis points opposite the game's -Z travel direction.
   obj.rotation.y=Math.PI;
   obj.traverse(n=>{if(n.isMesh){n.visible=true;n.frustumCulled=false;n.castShadow=true;}});
   fallback.visible=false;player.add(obj);heroModel=obj;
  },()=>{fallback.visible=true;});
  load(ASSETS.weapon,obj=>{if(!engine.current?.alive)return;obj.scale.setScalar(.45);obj.position.set(.42,1.1,-.35);player.add(obj);weaponModel=obj;});
  const enemies=[];const enemyPositions=[[-12,-8],[12,-12],[24,18],[-26,25],[5,39],[-39,-18],[38,-34]];
  function spawnEnemy(pos){
   const group=new THREE.Group();group.position.set(pos[0],0,pos[1]);scene.add(group);
   const body=makeFallbackPerson(0x8c453d);body.scale.set(.9,.92,.9);group.add(body);
   const hp=3;const enemy={group,hp,maxHp:hp,lastHit:0,alive:true,body};enemies.push(enemy);
   if(!enemyModel)load(ASSETS.enemy,obj=>{enemyModel=obj;enemies.forEach(e=>{if(e.alive&&e.body){e.body.visible=false;const clone=obj.clone(true);clone.scale.setScalar(.85);clone.position.y=0;e.group.add(clone);e.body=null;e.model=clone;}});});
  }
  enemyPositions.forEach(spawnEnemy);
  const pickups=[];for(let i=0;i<5;i++){
   const a=(i/5)*Math.PI*2+.5,r=25+(i%2)*8,x=Math.cos(a)*r,z=Math.sin(a)*r;
   const g=new THREE.Group();g.position.set(x,1,z);world.add(g);
   const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.75),new THREE.MeshStandardMaterial({color:0x42f5d7,emissive:0x10bfa8,emissiveIntensity:2,metalness:.2,roughness:.2}));g.add(gem);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(1.15,.045,8,32),new THREE.MeshBasicMaterial({color:0x73ffdf}));ring.rotation.x=Math.PI/2;g.add(ring);
   pickups.push({group:g,mesh:gem,active:true});
  }
  const extract=new THREE.Group();extract.position.set(0,0,-52);world.add(extract);
  const beacon=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,.18,32),new THREE.MeshStandardMaterial({color:0x16c8a3,emissive:0x087c65,emissiveIntensity:1.5}));beacon.position.y=.12;extract.add(beacon);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.55,8,16,1,true),new THREE.MeshBasicMaterial({color:0x48f5c9,transparent:true,opacity:.28,side:THREE.DoubleSide}));beam.position.y=4;extract.add(beam);
  const clock=new THREE.Clock();let yaw=0,pitch=-.12,healthNow=100,ammoNow=24,scoreNow=0,coreCount=0,shootAt=0,reloadAt=0,damageAt=0,gameOver=false,won=false,flash=0,elapsed=0;
  const raycaster=new THREE.Raycaster();const center=new THREE.Vector2(0,0);
  function shoot(){
   if(gameOver||won||ammoNow<=0||performance.now()-shootAt<230)return;
   shootAt=performance.now();ammoNow--;setAmmo(ammoNow);flash=.08;
   raycaster.setFromCamera(center,camera);
   const targets=[];enemies.forEach(e=>{if(e.alive)e.group.traverse(o=>{if(o.isMesh)targets.push(o);});});
   const hits=raycaster.intersectObjects(targets,false);
   if(hits.length){let hit=hits[0].object;let enemy=enemies.find(e=>e.alive&&e.group.getObjectById(hit.id));if(!enemy){enemy=enemies.find(e=>e.alive&&hit.parent&&e.group===hit.parent);}if(!enemy){let p=hit;while(p&&!enemy){enemy=enemies.find(e=>e.alive&&e.group===p);p=p.parent;}}
    if(enemy){enemy.hp--;if(enemy.hp<=0){enemy.alive=false;scene.remove(enemy.group);scoreNow+=100;setScore(scoreNow);}}
   }
  }
  function reload(){if(ammoNow===24||reloadAt>0)return;reloadAt=1.15;}
  function jump(){if(player.position.y<.06)player.userData.vy=6.2;}
  function movePlayer(dt){
   const c=controls.current;let f=(c.forward?1:0)-(c.back?1:0),s=(c.right?1:0)-(c.left?1:0);
   const len=Math.hypot(f,s)||1;f/=len;s/=len;
   const speed=c.sprint?10:6.2;
   const forwardX=Math.sin(yaw),forwardZ=-Math.cos(yaw);
   const rightX=Math.cos(yaw),rightZ=Math.sin(yaw);
   const dx=(forwardX*f+rightX*s)*speed*dt;
   const dz=(forwardZ*f+rightZ*s)*speed*dt;
   const nx=clamp(player.position.x+dx,-76,76),nz=clamp(player.position.z+dz,-76,76);
   let blocked=false;for(const o of obstacles){if(Math.abs(nx-o.x)<o.w/2+.7&&Math.abs(nz-o.z)<o.d/2+.7){blocked=true;break;}}
   if(!blocked){player.position.x=nx;player.position.z=nz;}
   const moving=Math.abs(f)+Math.abs(s)>.01;if(moving)player.rotation.y=yaw+Math.atan2(s,f);
   if(player.userData.vy!==undefined){player.position.y+=player.userData.vy*dt;player.userData.vy-=17*dt;if(player.position.y<0){player.position.y=0;player.userData.vy=0;}}
   // Build movement and camera from one shared forward vector: W always travels where the camera faces.
   const forward=v3(Math.sin(yaw),0,-Math.cos(yaw));
   const desired=player.position.clone().addScaledVector(forward,-5.8);desired.y=player.position.y+2.85;
   camera.position.lerp(desired,1-Math.pow(.001,dt));
   const look=player.position.clone().addScaledVector(forward,1.35);look.y=player.position.y+1.25+pitch*2.2;
   camera.lookAt(look);
   return moving;
  }
  function updateEnemies(dt,t){
   enemies.forEach(e=>{if(!e.alive)return;const dx=player.position.x-e.group.position.x,dz=player.position.z-e.group.position.z,dist=Math.hypot(dx,dz);
    if(dist>1.55){e.group.position.x+=dx/dist*dt*(1.1+wave*.18);e.group.position.z+=dz/dist*dt*(1.1+wave*.18);e.group.rotation.y=Math.atan2(dx,dz);}
    else if(t-e.lastHit>1.15){e.lastHit=t;healthNow=Math.max(0,healthNow-8);setHealth(healthNow);if(healthNow<=0){gameOver=true;setPhase('dead');}}
   });
  }
  function updatePickups(dt,t){
   pickups.forEach(p=>{if(!p.active)return;p.group.rotation.y+=dt*.9;p.mesh.rotation.y+=dt*1.5;p.group.position.y=1+Math.sin(t*2+p.group.position.x)*.18;
    if(player.position.distanceTo(v3(p.group.position.x,0,p.group.position.z))<2.1){p.active=false;p.group.visible=false;coreCount++;setCores(coreCount);scoreNow+=250;setScore(scoreNow);const transmissions=['MARA: Relay fragment recovered. The evacuation channel is still dead.','MARA: I found the second fragment. Someone shut this station down from inside.','MARA: Third fragment secured. I can hear movement near the ridge.','MARA: Almost there. If this signal gets out, someone will know we survived.','MARA: All fragments recovered. The relay station is our only way home.'];setHint(transmissions[coreCount-1]+' '+(5-coreCount)+' remaining.');}
   });
   if(coreCount>=5&&player.position.distanceTo(extract.position)<4){won=true;setPhase('won');setHint('MARA: Relay online. Emergency transmission sent. If anyone is listening, Sector 9 is still alive.');}
  }
  function frame(){
   if(!engine.current?.alive)return;requestAnimationFrame(frame);
   const dt=Math.min(clock.getDelta(),.045);elapsed+=dt;const t=elapsed;
   if(phaseRef.current==='playing'&&!pausedRef.current&&!gameOver&&!won){
    const moving=movePlayer(dt);updateEnemies(dt,t);updatePickups(dt,t);
    if(controls.current.fire)shoot();
    if(reloadAt>0){reloadAt-=dt;if(reloadAt<=0){ammoNow=24;setAmmo(24);}}
    if(controls.current.jump){jump();controls.current.jump=false;}
    if(ammoNow===0&&reloadAt===0)reload();
   }else{camera.position.lerp(v3(13,16,22),.018);camera.lookAt(0,0,0);}
   if(flash>0)flash-=dt;
   renderer.render(scene,camera);
  }
  engine.current={alive:true,scene,camera,renderer,player,shoot,reload,jump,reset:()=>{gameOver=false;won=false;healthNow=100;ammoNow=24;scoreNow=0;coreCount=0;reloadAt=0;shootAt=0;player.position.set(0,0,5);enemies.forEach((e,i)=>{e.alive=true;e.hp=e.maxHp;e.group.visible=true;e.group.position.set(enemyPositions[i][0],0,enemyPositions[i][1]);scene.add(e.group);});pickups.forEach(p=>{p.active=true;p.group.visible=true;});}};
  frame();
  function resize(){const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
  const ro=new ResizeObserver(resize);ro.observe(host);
  const keyDown=e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();const c=controls.current;switch(e.code){case'KeyW':case'ArrowUp':c.forward=1;break;case'KeyS':case'ArrowDown':c.back=1;break;case'KeyA':case'ArrowLeft':c.left=1;break;case'KeyD':case'ArrowRight':c.right=1;break;case'ShiftLeft':case'ShiftRight':c.sprint=true;break;case'Space':c.jump=true;break;case'KeyR':reload();break;}}
  const keyUp=e=>{const c=controls.current;switch(e.code){case'KeyW':case'ArrowUp':c.forward=0;break;case'KeyS':case'ArrowDown':c.back=0;break;case'KeyA':case'ArrowLeft':c.left=0;break;case'KeyD':case'ArrowRight':c.right=0;break;case'ShiftLeft':case'ShiftRight':c.sprint=false;break;}}
  const down=e=>{if(phaseRef.current==='playing'&&!mobileRef.current){controls.current.fire=true;shoot();}};
  const up=()=>{controls.current.fire=false;};
  const look=e=>{if(phaseRef.current!=='playing'||mobileRef.current)return;if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0024;pitch=clamp(pitch-e.movementY*.0018,-.65,.45);}};
  const click=()=>{if(phaseRef.current==='playing'&&!mobileRef.current)renderer.domElement.requestPointerLock?.();};
  window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('mousedown',down);window.addEventListener('mouseup',up);window.addEventListener('mousemove',look);renderer.domElement.addEventListener('click',click);
  const touchLookStart=e=>{if(e.target.closest('.touch-ui'))return;const touch=e.touches[0];renderer.domElement.dataset.tx=touch.clientX;renderer.domElement.dataset.ty=touch.clientY;};
  const touchLookMove=e=>{if(!mobileRef.current||phaseRef.current!=='playing'||!e.touches.length)return;const t=e.touches[0];if(t.clientX<host.clientWidth*.42)return;const px=Number(renderer.domElement.dataset.tx||t.clientX),py=Number(renderer.domElement.dataset.ty||t.clientY);yaw-=(t.clientX-px)*.008;pitch=clamp(pitch-(t.clientY-py)*.006,-.65,.45);renderer.domElement.dataset.tx=t.clientX;renderer.domElement.dataset.ty=t.clientY;};
  renderer.domElement.addEventListener('touchstart',touchLookStart,{passive:true});renderer.domElement.addEventListener('touchmove',touchLookMove,{passive:true});
  return ()=>{engine.current={alive:false};ro.disconnect();window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('mousedown',down);window.removeEventListener('mouseup',up);window.removeEventListener('mousemove',look);renderer.domElement.removeEventListener('click',click);renderer.domElement.removeEventListener('touchstart',touchLookStart);renderer.domElement.removeEventListener('touchmove',touchLookMove);renderer.dispose();if(host.contains(renderer.domElement))host.removeChild(renderer.domElement);};
 },[]);
 const start=()=>{engine.current?.reset?.();setHealth(100);setAmmo(24);setScore(0);setCores(0);setHint('Recover 5 relay fragments. Reach the abandoned station.');setPhase('playing');setPaused(false);};
 const setMove=(key,value)=>{controls.current[key]=value;};
 const fire=down=>{controls.current.fire=down;if(down)engine.current?.shoot?.();};
 const mobileLook=useRef(null);
 const joystickStart=e=>{e.currentTarget.setPointerCapture(e.pointerId);mobileLook.current={x:e.clientX,y:e.clientY};};
 const joystickMove=e=>{if(!mobileLook.current)return;const dx=e.clientX-mobileLook.current.x,dy=e.clientY-mobileLook.current.y;const x=clamp(dx/35,-1,1),y=clamp(dy/35,-1,1);controls.current.forward=y<-.2;controls.current.back=y>.2;controls.current.left=x<-.2;controls.current.right=x>.2;};
 const joystickEnd=()=>{mobileLook.current=null;['forward','back','left','right'].forEach(k=>controls.current[k]=false);};
 return <main className="game-shell">
  <div className="game-stage" ref={mount}>
   <div className="top-hud"><div className="brand"><span className="brand-mark">O</span><div><b>OUTLAND</b><small>LAST SIGNAL</small></div></div><div className="objective"><span>MISSION 01</span><b>{mission}</b></div><div className="top-actions"><button onClick={()=>setMuted(!muted)} aria-label="Toggle sound">{muted?<VolumeX/>:<Volume2/>}</button><button onClick={()=>{if(document.fullscreenElement)document.exitFullscreen?.();else mount.current?.requestFullscreen?.();}} aria-label="Fullscreen"><Maximize2/></button></div></div>
   <div className="hud-left"><div className="stat"><Heart/><div><small>VITALS</small><b>{health}%</b><div className="bar"><i style={{width:health+'%'}}/></div></div></div><div className="stat"><Shield/><div><small>RELAY FRAGMENTS</small><b>{cores} / 5</b></div></div><div className="stat"><Target/><div><small>ELIMINATIONS</small><b>{Math.floor(score/100)}</b></div></div></div>
   <div className="hud-right"><div className="ammo"><span>BLASTER</span><b>{ammo}<small> / 24</small></b><button onClick={()=>engine.current?.reload?.()}>RELOAD <kbd>R</kbd></button></div><div className="wave">ZONE <b>01</b><span> • </span>THREAT <b>ACTIVE</b></div></div>
   <div className="crosshair"><i/><i/><i/><i/><b/></div>
   <div className="mission-toast">{hint}</div>
   <div className="bottom-hud"><div><small>SCORE</small><b>{score.toString().padStart(5,'0')}</b></div><div className="bottom-center"><span>WAVE 01</span><i/></div><div><small>RELAY STATION</small><b>{cores>=5?'READY':'OFFLINE'}</b></div></div>
   {mobile&&phase==='playing'&&<div className="touch-ui"><div className="joystick" onPointerDown={joystickStart} onPointerMove={joystickMove} onPointerUp={joystickEnd} onPointerCancel={joystickEnd}><span/><small>MOVE</small></div><div className="touch-actions"><button className="fire-btn" onPointerDown={e=>{e.preventDefault();fire(true);}} onPointerUp={()=>fire(false)} onPointerCancel={()=>fire(false)}>FIRE</button><button onPointerDown={()=>{controls.current.jump=true;}}>JUMP</button><button onPointerDown={()=>{controls.current.sprint=true;}} onPointerUp={()=>{controls.current.sprint=false;}}>RUN</button><button onClick={()=>engine.current?.reload?.()}>RELOAD</button></div></div>}
   {phase==='menu'&&<div className="overlay"><div className="menu-card"><div className="eyebrow"><span/> STORY CAMPAIGN · CHAPTER 01 <span/></div><h1>THE DEAD<br/><em>FREQUENCY.</em></h1><p>You are Mara Voss, the last field operative in Sector 9. The evacuation channel went silent after the relay station fell. Recover its five signal fragments, survive what is hunting in the valley, and bring the station back online.</p><div className="menu-meta"><span><b>09</b> SECTOR</span><span><b>05</b> SIGNAL FRAGMENTS</span><span><b>∞</b> THREATS</span></div><button className="primary-cta" onClick={start}><Play fill="currentColor"/> ENTER THE OUTLAND</button><div className="controls-copy"><b>CONTROLS</b><span>WASD MOVE</span><span>SHIFT SPRINT</span><span>SPACE JUMP</span><span>MOUSE AIM / FIRE</span></div></div></div>}
   {phase==='dead'&&<div className="overlay"><div className="result-card"><div className="eyebrow">SIGNAL LOST</div><h2>YOU DIDN'T<br/><em>MAKE IT OUT.</em></h2><p>Score {score} · Cores {cores}/5</p><button className="primary-cta" onClick={start}><RotateCcw/> TRY AGAIN</button></div></div>}
   {phase==='won'&&<div className="overlay"><div className="result-card"><div className="eyebrow">EMERGENCY TRANSMISSION SENT</div><h2>THE SIGNAL<br/><em>IS ALIVE.</em></h2><p>Score {score} · All five signal fragments recovered. The relay is transmitting.</p><button className="primary-cta" onClick={start}><RotateCcw/> PLAY AGAIN</button></div></div>}
   {paused&&phase==='playing'&&<div className="overlay"><div className="result-card"><div className="eyebrow">PAUSED</div><h2>TAKE A<br/><em>BREATHER.</em></h2><button className="primary-cta" onClick={()=>setPaused(false)}><Play/> RESUME</button></div></div>}
  </div>
  <footer className="game-footer"><span>OUTLAND <b>v0.1</b></span><span>3D SURVIVAL EXPERIENCE</span><span>NO LOGIN · JUST PLAY</span><button onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>} {paused?'RESUME':'PAUSE'}</button></footer>
 </main>;
}
export default Game;