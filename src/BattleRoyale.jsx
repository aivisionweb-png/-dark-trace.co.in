import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {Heart, Crosshair, Shield, Package, Play, RotateCcw, Maximize2} from 'lucide-react';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mat=(c,r=.78,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const box=(p,s,c,material)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...s),material||mat(c));o.position.set(...p);o.castShadow=true;o.receiveShadow=true;return o;};
const sphere=(p,s,c,material)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),material||mat(c));o.position.set(...p);o.scale.set(...s);o.castShadow=true;return o;};
function makeSoldier(enemy=false){
 const root=new THREE.Group(), rig={};
 const cloth=mat(enemy?0x493c37:0x253b3b),dark=mat(0x172326),armor=mat(enemy?0x6b5145:0x465a58,.55),skin=mat(enemy?0x9b7059:0xc58f70),metal=mat(0x182225,.38,.65),visor=mat(enemy?0x8d382d:0x263b3c,.2,.25);
 const pelvis=new THREE.Group();root.add(pelvis);rig.pelvis=pelvis;
 pelvis.add(box([0,.83,0],[.52,.3,.3],0,cloth));
 const torso=new THREE.Group();torso.position.y=.98;pelvis.add(torso);rig.torso=torso;
 torso.add(sphere([0,.34,0],[.38,.52,.23],0,cloth));
 torso.add(box([0,.34,.205],[.52,.48,.12],0,armor));
 torso.add(box([0,.43,.278],[.22,.18,.025],0,metal));
 torso.add(box([-.27,.36,0],[.12,.35,.26],0,dark));torso.add(box([.27,.36,0],[.12,.35,.26],0,dark));
 // chest straps and shoulder plates
 for(const side of [-1,1]){const strap=box([side*.13,.38,.28],[.055,.48,.035],0,metal);strap.rotation.z=side*.22;torso.add(strap);torso.add(sphere([side*.36,.65,0],[.18,.16,.18],0,armor));}
 // backpack
 torso.add(box([0,.38,-.27],[.48,.52,.18],0,dark));torso.add(box([0,.55,-.38],[.28,.25,.06],0,armor));
 const neck=new THREE.Group();neck.position.y=.78;torso.add(neck);neck.add(new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.15,10),skin));
 const head=new THREE.Group();head.position.y=.96;torso.add(head);rig.head=head;
 head.add(sphere([0,.08,0],[.23,.29,.2],0,skin));
 head.add(sphere([0,.27,-.005],[.25,.12,.22],0,dark)); // helmet
 head.add(box([0,.2,.17],[.26,.07,.035],0,armor));
 // face, eyes, nose and mouth visible on front (+Z)
 for(const side of [-1,1])head.add(sphere([side*.085,.105,.181],[.035,.027,.018],0,visor));
 head.add(box([0,.025,.195],[.08,.018,.012],0,dark));
 const limbs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.43,.66,0);torso.add(arm);rig['arm'+side]=arm;
  arm.add(sphere([0,-.22,0],[.13,.28,.14],0,cloth));
  arm.add(sphere([0,-.48,.025],[.105,.12,.11],0,skin));
  const fore=new THREE.Group();fore.position.y=-.47;arm.add(fore);rig['fore'+side]=fore;
  fore.add(sphere([0,-.2,.015],[.095,.23,.1],0,cloth));
  fore.add(sphere([0,-.39,.05],[.085,.09,.085],0,dark));
  const leg=new THREE.Group();leg.position.set(side*.17,.78,0);pelvis.add(leg);rig['leg'+side]=leg;
  leg.add(sphere([0,-.25,0],[.15,.3,.16],0,cloth));
  const knee=sphere([0,-.48,.02],[.15,.13,.17],0,armor);leg.add(knee);
  const shin=new THREE.Group();shin.position.y=-.5;leg.add(shin);rig['shin'+side]=shin;
  shin.add(sphere([0,-.22,0],[.12,.25,.13],0,dark));
  shin.add(box([0,-.43,.08],[.22,.13,.34],0,metal));
 }
 // rifle held in both hands, on right side of torso facing +Z
 const gun=new THREE.Group();gun.position.set(.22,.23,.31);torso.add(gun);rig.gun=gun;
 gun.add(box([0,0,.23],[.13,.13,.68],0,metal));
 gun.add(box([0,.1,.19],[.17,.08,.38],0,armor));
 gun.add(box([0,-.12,.03],[.09,.22,.12],0,dark));
 gun.add(box([0,.1,.52],[.055,.06,.18],0,dark));
 gun.add(box([0,.1,.62],[.08,.08,.1],0,visor));
 root.userData.rig=rig;root.userData.enemy=enemy;
 return root;
}
function AppGame(){
 const mount=useRef(null),sim=useRef(null),input=useRef({f:0,b:0,l:0,r:0,sprint:false,fire:false,jump:false});
 const [screen,setScreen]=useState('menu'),[hp,setHp]=useState(100),[ammo,setAmmo]=useState(30),[kills,setKills]=useState(0),[alive,setAlive]=useState(13),[loot,setLoot]=useState(0),[zone,setZone]=useState(100),[note,setNote]=useState('DROP IN • LOOT UP • BE THE LAST SURVIVOR');
 const screenRef=useRef(screen),touch=useRef(null),[isMobile,setIsMobile]=useState(false);
 useEffect(()=>{screenRef.current=screen;},[screen]);
 useEffect(()=>{setIsMobile(('ontouchstart'in window)||navigator.maxTouchPoints>0);},[]);
 useEffect(()=>{
  const host=mount.current;if(!host)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x9aa9a3);scene.fog=new THREE.Fog(0x9aa9a3,85,190);
  const camera=new THREE.PerspectiveCamera(68,host.clientWidth/host.clientHeight,.1,300);
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xd9e9ff,0x536047,2));
  const sun=new THREE.DirectionalLight(0xffe5c2,3);sun.position.set(-35,60,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(0x647452));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const grid=new THREE.GridHelper(220,55,0x52694e,0x52694e);grid.position.y=.02;grid.material.transparent=true;grid.material.opacity=.13;scene.add(grid);
  const obstacles=[];
  function building(x,z,w,d,h=5){
   const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);g.add(box([0,h/2,0],[w,h,d],0,mat(0x77786c)));g.add(box([0,h+.12,0],[w+.4,.25,d+.4],0,mat(0x303a39)));
   for(let yy=1.2;yy<h;yy+=1.7)for(let xx=-w/2+1;xx<w/2;xx+=2.5)g.add(box([xx,yy,d/2+.02],[.8,.65,.05],0,mat(0x263a3a,.3)));
   obstacles.push({x,z,w,d});return g;
  }
  building(-22,-18,12,10,6);building(19,-24,13,10,5);building(30,14,10,12,7);building(-34,18,12,9,5);building(2,34,15,10,5);building(-4,-48,12,12,6);building(45,-42,11,11,5);
  for(let i=0;i<55;i++){const a=Math.random()*Math.PI*2,r=18+Math.random()*82,x=Math.cos(a)*r,z=Math.sin(a)*r;if(obstacles.some(o=>Math.abs(x-o.x)<o.w/2+3&&Math.abs(z-o.z)<o.d/2+3))continue;const tree=new THREE.Group();tree.position.set(x,0,z);tree.add(new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2,7),mat(0x594632)));tree.children[0].position.y=1;const crown=new THREE.Mesh(new THREE.ConeGeometry(1.5,4,7),mat(0x365b3b));crown.position.y=3.6;tree.add(crown);scene.add(tree);}
  // Playable hero: articulated human proportions, visible face, tactical gear and rifle.
  const player=new THREE.Group();scene.add(player);const hero=makeSoldier(false);player.add(hero);player.position.set(0,0,8);
  const bots=[];const drops=[];
  const spawnPoints=[[-15,-4],[14,-9],[28,27],[-29,30],[5,48],[-48,-22],[47,-33],[40,4],[-8,-58],[58,38],[-55,42],[4,-30]];
  for(let i=0;i<12;i++){const bot=new THREE.Group();const model=makeSoldier(true);bot.add(model);bot.position.set(spawnPoints[i][0],0,spawnPoints[i][1]);scene.add(bot);bots.push({group:bot,model,hp:100,alive:true,shot:0,think:0,strafe:Math.random()<.5?-1:1});}
  // Loot crates and collectible weapon/ammo/medkit pickups.
  function makeDrop(x,z,type){const g=new THREE.Group();g.position.set(x,.6,z);const color=type==='MED' ? 0x48d58a : type==='AMMO'?0xe7bd54:0x4abbe0;g.add(box([0,0,0],[.8,.8,.8],0,mat(0x554b3b)));g.add(box([0,.43,0],[.86,.08,.86],0,mat(color,.4,.3)));const glow=new THREE.PointLight(color,1.5,5);glow.position.y=1;g.add(glow);scene.add(g);drops.push({group:g,type,active:true});}
  for(let i=0;i<22;i++){const p=spawnPoints[i%spawnPoints.length];makeDrop(p[0]+(Math.random()-.5)*7,p[1]+(Math.random()-.5)*7,['MED','AMMO','AMMO','WEAPON'][i%4]);}
  const zoneMesh=new THREE.Mesh(new THREE.RingGeometry(.985,1,96),new THREE.MeshBasicMaterial({color:0x46d7ee,side:THREE.DoubleSide,transparent:true,opacity:.9}));zoneMesh.rotation.x=-Math.PI/2;zoneMesh.position.y=.08;scene.add(zoneMesh);
  const zoneFill=new THREE.Mesh(new THREE.CircleGeometry(1,96),new THREE.MeshBasicMaterial({color:0x3bbbd3,transparent:true,opacity:.045,side:THREE.DoubleSide}));zoneFill.rotation.x=-Math.PI/2;zoneFill.position.y=.04;scene.add(zoneFill);
  let yaw=0,pitch=.16,health=100,mag=30,reserve=120,killCount=0,remaining=12,zoneRadius=100,elapsed=0,shotTimer=0,gameEnded=false,clock=new THREE.Clock();
  const ray=new THREE.Raycaster(),v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const setNoteSafe=t=>setNote(t);
  function reset(){
   health=100;mag=30;reserve=120;killCount=0;remaining=12;zoneRadius=100;elapsed=0;shotTimer=0;gameEnded=false;yaw=0;pitch=.16;player.position.set(0,0,8);bots.forEach((b,i)=>{b.alive=true;b.hp=100;b.group.visible=true;b.group.position.set(spawnPoints[i][0],0,spawnPoints[i][1]);b.shot=0;});drops.forEach(d=>{d.active=true;d.group.visible=true;});setHp(100);setAmmo(30);setKills(0);setAlive(13);setLoot(0);setZone(100);setNote('Find weapons and supplies. Stay inside the safe zone.');setScreen('playing');
  }
  function fire(){
   if(gameEnded||mag<=0||elapsed-shotTimer<.16)return;shotTimer=elapsed;mag--;setAmmo(mag);
   const origin=camera.position.clone(),direction=new THREE.Vector3();camera.getWorldDirection(direction);ray.set(origin,direction);ray.far=85;
   const meshes=[];bots.forEach(b=>{if(b.alive)b.group.traverse(o=>{if(o.isMesh)meshes.push(o);});});
   const hit=ray.intersectObjects(meshes,false)[0];if(hit){let b=bots.find(q=>q.alive&&q.group.getObjectById(hit.object.id));if(!b){let p=hit.object;while(p&&!b){b=bots.find(q=>q.alive&&q.group===p);p=p.parent;}}
    if(b){b.hp-=34;if(b.hp<=0){b.alive=false;b.group.visible=false;remaining--;killCount++;setKills(killCount);setAlive(remaining+1);makeDrop(b.group.position.x,b.group.position.z,'AMMO');if(remaining===0){gameEnded=true;setScreen('won');setNoteSafe('WINNER WINNER — LAST SURVIVOR');}}}
   }
  }
  function hurt(amount){health=Math.max(0,health-amount);setHp(Math.round(health));if(health<=0&&!gameEnded){gameEnded=true;setScreen('dead');}}
  function pose(model,moving,t,aim){const r=model.userData.rig,sw=moving?Math.sin(t*10)*.58:Math.sin(t*1.7)*.025;r['leg-1'].rotation.x=sw;r['leg1'].rotation.x=-sw;r['shin-1'].rotation.x=Math.max(0,-sw)*.9;r['shin1'].rotation.x=Math.max(0,sw)*.9;r['arm-1'].rotation.x=aim?-.95:-sw*.65-.12;r['arm1'].rotation.x=aim?-.95:sw*.65-.12;r['fore-1'].rotation.x=-.5;r['fore1'].rotation.x=-.5;r.torso.rotation.x=aim?-.08:0;r.head.rotation.x=0;}
  function update(dt,t){
   const c=input.current;const f=(c.f?1:0)-(c.b?1:0),s=(c.r?1:0)-(c.l?1:0),len=Math.hypot(f,s)||1,ff=f/len,ss=s/len;
   const forward=v(Math.sin(yaw),0,-Math.cos(yaw)),right=v(Math.cos(yaw),0,Math.sin(yaw));const speed=c.sprint?8.7:5.2;
   player.position.addScaledVector(forward,ff*speed*dt);player.position.addScaledVector(right,ss*speed*dt);player.position.x=clamp(player.position.x,-98,98);player.position.z=clamp(player.position.z,-98,98);
   const moving=Math.abs(f)+Math.abs(s)>.01;if(moving)player.rotation.y=yaw+Math.atan2(ss,ff)+Math.PI;else player.rotation.y=yaw+Math.PI;if(c.jump&&player.position.y<=.01)player.userData.vy=5.4;c.jump=false;if(player.userData.vy){player.position.y+=player.userData.vy*dt;player.userData.vy-=15*dt;if(player.position.y<0){player.position.y=0;player.userData.vy=0;}}
   pose(hero,moving,t,c.fire);
   const behind=v(-Math.sin(yaw)*5.6,2.65+pitch*1.6,Math.cos(yaw)*5.6);const camPos=player.position.clone().add(behind);camera.position.lerp(camPos,1-Math.pow(.001,dt));const look=player.position.clone().add(v(Math.sin(yaw)*.4,1.5+pitch*3,-Math.cos(yaw)*.4));camera.lookAt(look);
   if(c.fire)fire();
   // Bot squads acquire the player, strafe, aim, and fire; they also fight at close range.
   bots.forEach(b=>{if(!b.alive)return;
    // Pick the nearest living opponent: bots can fight the player or each other.
    let target={kind:'player',object:player,dist:Infinity};
    const pd=Math.hypot(player.position.x-b.group.position.x,player.position.z-b.group.position.z);target.dist=pd;
    bots.forEach(other=>{if(other===b||!other.alive)return;const d=Math.hypot(other.group.position.x-b.group.position.x,other.group.position.z-b.group.position.z);if(d<target.dist){target={kind:'bot',object:other,dist:d};}});
    const tx=target.object.position.x,tz=target.object.position.z,dx=tx-b.group.position.x,dz=tz-b.group.position.z,dist=target.dist;b.group.rotation.y=Math.atan2(dx,dz);
    if(dist<52){if(dist>13){b.group.position.x+=dx/dist*dt*2.5;b.group.position.z+=dz/dist*dt*2.5;}else{b.group.position.x+=(-dz/dist)*b.strafe*dt*1.35;b.group.position.z+=(dx/dist)*b.strafe*dt*1.35;}pose(b.model,dist>14,t,false);
     b.shot+=dt;if(dist<39&&b.shot>1.0){b.shot=0;const chance=clamp(.82-dist/55,.16,.68);if(Math.random()<chance){if(target.kind==='player')hurt(5);else{target.object.hp-=17;if(target.object.hp<=0&&target.object.alive){target.object.alive=false;target.object.group.visible=false;remaining--;setAlive(remaining+1);if(remaining===0){gameEnded=true;setScreen('won');setNoteSafe('WINNER WINNER — LAST SURVIVOR');}}}}}
    }else{b.think+=dt;if(b.think>3){b.think=0;b.group.position.x+=(Math.random()-.5)*5;b.group.position.z+=(Math.random()-.5)*5;}}
   });
   // Battle-royale storm contracts continuously; outside the circle drains health.
   zoneRadius=Math.max(13,100-t*.32);zoneMesh.scale.set(zoneRadius,zoneRadius,1);zoneFill.scale.set(zoneRadius,zoneRadius,1);setZone(Math.round(zoneRadius));
   const d=Math.hypot(player.position.x,player.position.z);if(d>zoneRadius)hurt(dt*5.5);
   // Collect loot by proximity.
   drops.forEach(drop=>{if(!drop.active)return;drop.group.rotation.y+=dt*.5;if(player.position.distanceTo(v(drop.group.position.x,0,drop.group.position.z))<2.1){drop.active=false;drop.group.visible=false;setLoot(n=>n+1);if(drop.type==='MED'){health=Math.min(100,health+30);setHp(Math.round(health));}else if(drop.type==='AMMO'){reserve+=30;}else{mag=Math.min(30,mag+12);setAmmo(mag);}setNote(drop.type==='MED'?'MEDKIT COLLECTED':drop.type==='AMMO'?'AMMO COLLECTED':'WEAPON CACHE LOOTED');}});
  }
  let raf=0;
  function frame(){raf=requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;if(screenRef.current==='playing'&&!gameEnded)update(dt,elapsed);renderer.render(scene,camera);}
  frame();
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(host);
  const down=e=>{if(e.code==='KeyW'||e.code==='ArrowUp')input.current.f=1;if(e.code==='KeyS'||e.code==='ArrowDown')input.current.b=1;if(e.code==='KeyA'||e.code==='ArrowLeft')input.current.l=1;if(e.code==='KeyD'||e.code==='ArrowRight')input.current.r=1;if(e.code==='ShiftLeft')input.current.sprint=true;if(e.code==='Space')input.current.jump=true;if(e.code==='KeyR'&&reserve>0){const n=Math.min(30-mag,reserve);mag+=n;reserve-=n;setAmmo(mag);}};
  const up=e=>{if(e.code==='KeyW'||e.code==='ArrowUp')input.current.f=0;if(e.code==='KeyS'||e.code==='ArrowDown')input.current.b=0;if(e.code==='KeyA'||e.code==='ArrowLeft')input.current.l=0;if(e.code==='KeyD'||e.code==='ArrowRight')input.current.r=0;if(e.code==='ShiftLeft')input.current.sprint=false;};
  const mouseDown=()=>{if(screenRef.current==='playing'){input.current.fire=true;fire();}};const mouseUp=()=>input.current.fire=false;
  const mouseMove=e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0024;pitch=clamp(pitch-e.movementY*.0018,-.2,.8);}};
  const click=()=>{if(screenRef.current==='playing'&&!isMobile)renderer.domElement.requestPointerLock?.();};
  let touchLookPoint=null;
  const touchStart=e=>{if(!isMobile||screenRef.current!=='playing')return;const t=e.changedTouches[0];if(t.clientX>host.clientWidth*.38)touchLookPoint={x:t.clientX,y:t.clientY};};
  const touchMove=e=>{if(!touchLookPoint||!e.changedTouches.length)return;const t=e.changedTouches[0];yaw-=(t.clientX-touchLookPoint.x)*.008;pitch=clamp(pitch-(t.clientY-touchLookPoint.y)*.006,-.2,.8);touchLookPoint={x:t.clientX,y:t.clientY};};
  const touchEnd=()=>{touchLookPoint=null;};
  renderer.domElement.addEventListener('touchstart',touchStart,{passive:true});renderer.domElement.addEventListener('touchmove',touchMove,{passive:true});renderer.domElement.addEventListener('touchend',touchEnd,{passive:true});
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('mousedown',mouseDown);window.addEventListener('mouseup',mouseUp);window.addEventListener('mousemove',mouseMove);renderer.domElement.addEventListener('click',click);
  sim.current={reset,fire,renderer};
  return ()=>{cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('mousedown',mouseDown);window.removeEventListener('mouseup',mouseUp);window.removeEventListener('mousemove',mouseMove);renderer.domElement.removeEventListener('click',click);renderer.domElement.removeEventListener('touchstart',touchStart);renderer.domElement.removeEventListener('touchmove',touchMove);renderer.domElement.removeEventListener('touchend',touchEnd);renderer.dispose();if(host.contains(renderer.domElement))host.removeChild(renderer.domElement);};
 },[isMobile]);
 const start=()=>sim.current?.reset();
 const mobileMove=(key,val)=>{input.current[key]=val;};
 const stickStart=e=>{e.currentTarget.setPointerCapture(e.pointerId);touch.current={x:e.clientX,y:e.clientY};};
 const stickMove=e=>{if(!touch.current)return;const dx=e.clientX-touch.current.x,dy=e.clientY-touch.current.y;input.current.f=dy< -12;input.current.b=dy>12;input.current.l=dx< -12;input.current.r=dx>12;};
 const stickEnd=()=>{touch.current=null;['f','b','l','r'].forEach(k=>input.current[k]=false);};
 return <main className="game-shell br-shell"><div className="game-stage br-stage" ref={mount}>
  <header className="br-top"><div className="br-logo"><b>OUTLAND</b><small>BATTLE ROYALE</small></div><div className="br-status"><span>ALIVE <b>{alive}</b></span><span>KILLS <b>{kills}</b></span><span>ZONE <b>{zone}m</b></span></div><button className="br-full" onClick={()=>mount.current?.requestFullscreen?.()}><Maximize2 size={17}/></button></header>
  <div className="br-left"><div><Heart/><span>HEALTH <b>{hp}</b></span><i><em style={{width:hp+'%'}}/></i></div><div><Shield/><span>ARMOR <b>0</b></span><i><em style={{width:'0%'}}/></i></div><div><Package/><span>LOOT <b>{loot}</b></span></div></div>
  <div className="br-right"><b>{ammo}<small> / 30</small></b><span>ASSAULT RIFLE</span><small>R TO RELOAD</small></div>
  <div className="br-cross"><i/><i/><i/><i/></div><div className="br-note">{note}</div>
  {isMobile&&screen==='playing'&&<div className="br-touch"><div className="br-stick" onPointerDown={stickStart} onPointerMove={stickMove} onPointerUp={stickEnd} onPointerCancel={stickEnd}><span>MOVE</span></div><div className="br-touch-actions"><button onPointerDown={()=>mobileMove('fire',true)} onPointerUp={()=>mobileMove('fire',false)}>FIRE</button><button onPointerDown={()=>mobileMove('sprint',true)} onPointerUp={()=>mobileMove('sprint',false)}>RUN</button><button onPointerDown={()=>mobileMove('jump',true)}>JUMP</button></div></div>}
  {screen==='menu'&&<div className="br-overlay"><div className="br-card"><small>SECTOR 09 · LAST ONE STANDING</small><h1>OUT<span>LAND</span></h1><h2>BATTLE ROYALE</h2><p>Drop into the valley. Search abandoned buildings for supplies. Fight hostile survivors. Stay inside the shrinking storm. Only one makes it out.</p><div className="br-stats"><span><b>13</b> PLAYERS</span><span><b>1</b> WINNER</span><span><b>100m</b> SAFE ZONE</span></div><button className="br-start" onClick={start}><Play size={17} fill="currentColor"/> DEPLOY</button><div className="br-controls">WASD MOVE · MOUSE AIM / SHOOT · SHIFT RUN · SPACE JUMP · R RELOAD</div></div></div>}
  {(screen==='dead'||screen==='won')&&<div className="br-overlay"><div className="br-card"><small>{screen==='won'?'CHAMPION':'ELIMINATED'}</small><h1>{screen==='won'?'WINNER':'GAME OVER'}</h1><p>{screen==='won'?'You are the last survivor in Sector 09.':'You were eliminated. Drop again and change your strategy.'}</p><div className="br-stats"><span><b>{kills}</b> KILLS</span><span><b>{alive}</b> REMAINING</span></div><button className="br-start" onClick={start}><RotateCcw size={17}/> PLAY AGAIN</button></div></div>}
 </div><footer className="game-footer"><span>OUTLAND <b>BR-01</b></span><span>13 SURVIVORS · SHRINKING SAFE ZONE</span><span>NO LOGIN · SOLO MATCH</span></footer></main>;
}
export default AppGame;
