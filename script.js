const _vendingPos=typeof VENDING_POS!=='undefined'?VENDING_POS:new THREE.Vector3(-6.4,.14,-6.5),_gravePos=typeof GRAVE_POS!=='undefined'?GRAVE_POS:new THREE.Vector3(35.5,0,35.5),_cellTowerPos=typeof CELL_TOWER_POS!=='undefined'?CELL_TOWER_POS:new THREE.Vector3(34,0,-28),_trashCans=typeof TRASH_CANS!=='undefined'?TRASH_CANS:[],_halfBorder=typeof HALF_BORDER!=='undefined'?HALF_BORDER:40,_crosswalkZ=typeof CROSSWALK_Z!=='undefined'?CROSSWALK_Z:[-18,18],_crosswalkHalfDepth=typeof CROSSWALK_HALF_DEPTH!=='undefined'?CROSSWALK_HALF_DEPTH:2.2,TRANSFORMER_POS=new THREE.Vector3(7.61,5.85,-22),TOWER_ROD_RADIUS=14,$=id=>document.getElementById(id),G=()=>new THREE.Group(),M=(g,m,p,s,r)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);if(s)o.scale.set(...s);if(r)o.rotation.set(...r);return o;};
(function initRendererAndShadowQuality(){
if(typeof renderer!=='undefined'){
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
}
if(typeof scene!=='undefined'){
scene.traverse(o=>{
if(o.isDirectionalLight&&o.castShadow){
o.shadow.mapSize.set(512,512);
o.shadow.radius=2;
o.shadow.bias=-0.0007;
o.shadow.normalBias=0.04;
if(o.shadow.camera){Object.assign(o.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:120});o.shadow.camera.updateProjectionMatrix();}
}else if((o.isSpotLight||o.isPointLight)&&o.castShadow){
o.shadow.mapSize.set(256,256);
o.shadow.radius=2;
o.shadow.bias=-0.0007;
o.shadow.normalBias=0.03;
}
});
}
})();
const rig={root:G(),pelvis:G(),midTorso:G(),upperTorso:G(),neck:G(),headGroup:G(),leftArm:{shoulder:G(),elbow:G(),wrist:G()},rightArm:{shoulder:G(),elbow:G(),wrist:G()},leftLeg:{hip:G(),knee:G(),ankle:G()},rightLeg:{hip:G(),knee:G(),ankle:G()},phoneProp:null,flashlightProp:null,cardProp:null,medkitProp:null,bandaidProp:null,spiteProp:null,waterProp:null,bignacProp:null,chipsProp:null,pregtestProp:null,armBandaidWrap:null};
const setLayerRec=(o,l)=>{o.layers.set(l);o.children.forEach(c=>setLayerRec(c,l));};
(function buildRig(){
const skin=new THREE.MeshStandardMaterial({color:0xf1c27d,roughness:.65}),shirt=new THREE.MeshStandardMaterial({color:0x0284c7}),jacket=new THREE.MeshStandardMaterial({color:0x0369a1}),pants=new THREE.MeshStandardMaterial({color:0x1e293b}),shoe=new THREE.MeshStandardMaterial({color:0x0f172a}),hair=new THREE.MeshStandardMaterial({color:0x2c1e16});
scene.add(rig.root);rig.pelvis.position.y=.92;rig.root.add(rig.pelvis);rig.pelvis.add(M(new THREE.CylinderGeometry(.165,.16,.18,12),pants,null,[1.12,1,.72]));
rig.midTorso.position.y=.09;rig.pelvis.add(rig.midTorso);rig.midTorso.add(M(new THREE.CylinderGeometry(.185,.165,.22,12),shirt,[0,.11,0],[1.12,1,.72]));
rig.upperTorso.position.y=.22;rig.midTorso.add(rig.upperTorso);rig.upperTorso.add(M(new THREE.CylinderGeometry(.2,.185,.24,12),jacket,[0,.12,0],[1.15,1,.74]));
rig.neck.position.y=.24;rig.upperTorso.add(rig.neck);rig.headGroup.position.y=.09;rig.neck.add(rig.headGroup);
rig.headGroup.add(M(new THREE.SphereGeometry(.135,14,12),skin,[0,.14,0],[.95,1.06,1]),M(new THREE.SphereGeometry(.143,14,10,0,Math.PI*2,0,Math.PI*.62),hair,[0,.145,.008],null,[.18,0,0]));
const eyeW=new THREE.MeshBasicMaterial({color:0xffffff}),pup=new THREE.MeshBasicMaterial({color:0x0f172a});
[-.048,.048].forEach(ex=>rig.headGroup.add(M(new THREE.CircleGeometry(.02,10),eyeW,[ex,.16,-.132],null,[0,Math.PI,0]),M(new THREE.CircleGeometry(.01,8),pup,[ex,.16,-.134],null,[0,Math.PI,0])));
const buildArm=(a,s)=>{a.shoulder.position.set(s*.265,.21,0);rig.upperTorso.add(a.shoulder);a.shoulder.add(M(new THREE.CylinderGeometry(.054,.048,.25,10),jacket,[0,-.125,0]),a.elbow);a.elbow.position.y=-.25;a.elbow.add(M(new THREE.CylinderGeometry(.046,.038,.23,10),skin,[0,-.115,0]),a.wrist);a.wrist.position.y=-.23;a.wrist.add(M(new THREE.SphereGeometry(.044,8,8),skin,[0,-.045,0]));};
buildArm(rig.leftArm,-1);buildArm(rig.rightArm,1);
rig.armBandaidWrap=M(new THREE.CylinderGeometry(.045,.043,.055,10),new THREE.MeshStandardMaterial({color:0xd69e66,roughness:.8}),[0,-.11,0]);rig.armBandaidWrap.visible=false;rig.leftArm.elbow.add(rig.armBandaidWrap);
const addProp=(mesh,pos,rotX=0)=>{mesh.position.set(...pos);if(rotX)mesh.rotation.x=rotX;mesh.visible=false;rig.rightArm.wrist.add(mesh);return mesh;};
rig.phoneProp=addProp(M(new THREE.BoxGeometry(.085,.165,.012),new THREE.MeshStandardMaterial({color:0x0f172a})),[-.02,-.055,-.055]);
rig.flashlightProp=addProp(M(new THREE.CylinderGeometry(.022,.02,.16,8),new THREE.MeshStandardMaterial({color:0x1e293b})),[0,-.05,-.05],Math.PI/2);
const cc=G();cc.add(M(new THREE.BoxGeometry(.085,.054,.006),new THREE.MeshStandardMaterial({color:0x1d4ed8,roughness:.35,metalness:.4})),M(new THREE.BoxGeometry(.016,.012,.008),new THREE.MeshBasicMaterial({color:0xfacc15}),[-.024,.005,0]));rig.cardProp=addProp(cc,[-.01,-.055,-.055]);
rig.medkitProp=addProp(M(new THREE.BoxGeometry(.18,.13,.14),new THREE.MeshStandardMaterial({color:0xf8fafc})),[0,-.07,-.06]);
rig.bandaidProp=addProp(M(new THREE.BoxGeometry(.16,.015,.055),new THREE.MeshStandardMaterial({color:0xd69e66,roughness:.8})),[0,-.05,-.05]);
const makeBottle=(bMat,cMat)=>{const g=G();g.add(M(new THREE.CylinderGeometry(.036,.036,.16,10),bMat),M(new THREE.CylinderGeometry(.016,.016,.03,8),cMat,[0,.095,0]));return addProp(g,[0,-.05,-.055]);};
rig.spiteProp=makeBottle(new THREE.MeshStandardMaterial({color:0x16a34a,roughness:.25}),new THREE.MeshStandardMaterial({color:0xfacc15}));
rig.waterProp=makeBottle(new THREE.MeshStandardMaterial({color:0x38bdf8,roughness:.2,transparent:true,opacity:.85}),new THREE.MeshStandardMaterial({color:0x0284c7}));
const burger=G(),bunMat=new THREE.MeshStandardMaterial({color:0xd97706});burger.add(M(new THREE.CylinderGeometry(.068,.064,.025,10),bunMat),M(new THREE.CylinderGeometry(.07,.07,.025,10),new THREE.MeshStandardMaterial({color:0x451a03}),[0,.024,0]),M(new THREE.SphereGeometry(.068,10,6,0,Math.PI*2,0,Math.PI/2),bunMat,[0,.036,0]));rig.bignacProp=addProp(burger,[0,-.06,-.06]);
rig.chipsProp=addProp(M(new THREE.BoxGeometry(.11,.15,.045),new THREE.MeshStandardMaterial({color:0xef4444,roughness:.45})),[0,-.055,-.055]);
const pt=G();pt.add(M(new THREE.BoxGeometry(.024,.15,.012),new THREE.MeshStandardMaterial({color:0xf8fafc,roughness:.3})),M(new THREE.BoxGeometry(.026,.04,.014),new THREE.MeshStandardMaterial({color:0xf472b6}),[0,-.065,0]),M(new THREE.BoxGeometry(.014,.032,.014),new THREE.MeshBasicMaterial({color:0xe2e8f0}),[0,.015,0]),M(new THREE.BoxGeometry(.012,.003,.015),new THREE.MeshBasicMaterial({color:0xef4444}),[0,.022,0]));rig.pregtestProp=addProp(pt,[0,-.05,-.055]);
const buildLeg=(l,s)=>{l.hip.position.set(s*.11,-.08,0);rig.pelvis.add(l.hip);l.hip.add(M(new THREE.CylinderGeometry(.072,.06,.38,10),pants,[0,-.19,0]),l.knee);l.knee.position.y=-.38;l.knee.add(M(new THREE.CylinderGeometry(.058,.048,.38,10),pants,[0,-.19,0]),l.ankle);l.ankle.position.y=-.38;l.ankle.add(M(new THREE.BoxGeometry(.13,.08,.24),shoe,[0,-.04,-.05]));};
buildLeg(rig.leftLeg,-1);buildLeg(rig.rightLeg,1);
rig.root.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=false;}});setLayerRec(rig.headGroup,1);rig.headGroup.visible=false;
})();
const maintSystem={state:'idle',dispatchTimer:0,phaseTimer:0,truckZ:-48,parkZ:-20.2,truckX:2.35,waved:false,offeredMoney:false,tipCollected:false,honkCooldown:0,beaconPhase:0,truckGroup:G(),beaconMesh:null,workerGroup:G(),workerLArm:G(),workerRArm:G(),workerLLeg:G(),workerRLeg:G(),ladderGroup:G(),smokePuffs:[],truckCollider:{minX:999,maxX:999,minZ:999,maxZ:999,maxY:0},workerCollider:{minX:999,maxX:999,minZ:999,maxZ:999,maxY:0}};
(function buildMaintenanceAssets(){
const tG=maintSystem.truckGroup,bodyMat=new THREE.MeshStandardMaterial({color:0xf8fafc,roughness:.4,metalness:.3}),stripeMat=new THREE.MeshStandardMaterial({color:0xf59e0b,roughness:.4}),darkMat=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.7}),glassMat=new THREE.MeshStandardMaterial({color:0x38bdf8,roughness:.15,transparent:true,opacity:.65});tG.visible=false;
const cab=M(new THREE.BoxGeometry(2.15,1.35,2.1),bodyMat,[0,1.05,1.15]),bed=M(new THREE.BoxGeometry(2.2,.92,2.7),bodyMat,[0,.84,-1.25]);cab.castShadow=bed.castShadow=true;
const wGeo=new THREE.CylinderGeometry(.42,.42,.32,10);wGeo.rotateZ(Math.PI/2);[[-1.08,.42,1.45],[1.08,.42,1.45],[-1.08,.42,-1.55],[1.08,.42,-1.55]].forEach(p=>tG.add(M(wGeo,darkMat,p)));
const beacon=M(new THREE.CylinderGeometry(.14,.18,.2,8),new THREE.MeshBasicMaterial({color:0xf97316}),[0,1.82,1.1]);maintSystem.beaconMesh=beacon;
tG.add(cab,M(new THREE.BoxGeometry(1.9,.58,.08),glassMat,[0,1.32,2.18]),bed,M(new THREE.BoxGeometry(2.24,.22,4.82),stripeMat,[0,.85,-.2]),beacon,M(new THREE.BoxGeometry(.55,.12,3.8),new THREE.MeshStandardMaterial({color:0xcbd5e1,metalness:.7}),[.65,1.82,-.4]));scene.add(tG);
const wG=maintSystem.workerGroup,wSkin=new THREE.MeshStandardMaterial({color:0xe0ac69,roughness:.65}),wVest=new THREE.MeshStandardMaterial({color:0x84cc16,roughness:.6}),wJeans=new THREE.MeshStandardMaterial({color:0x1d4ed8,roughness:.8}),wHat=new THREE.MeshStandardMaterial({color:0xfacc15,roughness:.3});wG.visible=false;
const torso=M(new THREE.CylinderGeometry(.19,.17,.56,10),wVest,[0,1.18,0]);torso.castShadow=true;
const armGeo=new THREE.CylinderGeometry(.048,.04,.48,8),legGeo=new THREE.CylinderGeometry(.068,.055,.78,8);
maintSystem.workerLArm.position.set(-.24,1.42,0);maintSystem.workerLArm.add(M(armGeo,wSkin,[0,-.22,0]));
maintSystem.workerRArm.position.set(.24,1.42,0);maintSystem.workerRArm.add(M(armGeo,wSkin,[0,-.22,0]),M(new THREE.BoxGeometry(.03,.22,.05),new THREE.MeshStandardMaterial({color:0x94a3b8,metalness:.8}),[0,-.45,.08]));
maintSystem.workerLLeg.position.set(-.1,.9,0);maintSystem.workerLLeg.add(M(legGeo,wJeans,[0,-.39,0]));
maintSystem.workerRLeg.position.set(.1,.9,0);maintSystem.workerRLeg.add(M(legGeo,wJeans,[0,-.39,0]));
wG.add(torso,M(new THREE.SphereGeometry(.135,12,12),wSkin,[0,1.62,0]),M(new THREE.SphereGeometry(.15,12,8,0,Math.PI*2,0,Math.PI*.55),wHat,[0,1.65,0]),M(new THREE.CylinderGeometry(.18,.18,.025,12),wHat,[0,1.65,.03]),maintSystem.workerLArm,maintSystem.workerRArm,maintSystem.workerLLeg,maintSystem.workerRLeg);scene.add(wG);
const lG=maintSystem.ladderGroup,railMat=new THREE.MeshStandardMaterial({color:0xe2e8f0,metalness:.75,roughness:.35});lG.visible=false;
[-.24,.24].forEach(rx=>{const r=M(new THREE.BoxGeometry(.05,5.7,.08),railMat,[rx,2.85,0]);r.castShadow=true;lG.add(r);});
for(let r=0;r<14;r++)lG.add(M(new THREE.CylinderGeometry(.018,.018,.48,6),railMat,[0,.38+r*.38,0],null,[0,0,Math.PI/2]));
lG.position.set(6.45,0,-22);lG.rotation.z=-.16;scene.add(lG);
const sGeo=new THREE.SphereGeometry(.18,6,6),sMat=new THREE.MeshBasicMaterial({color:0x64748b,transparent:true,opacity:.65});
for(let i=0;i<8;i++){const sp=new THREE.Mesh(sGeo,sMat.clone());sp.visible=false;scene.add(sp);maintSystem.smokePuffs.push({mesh:sp,age:Math.random()*1.5,vx:(Math.random()-.5)*.6,vz:(Math.random()-.5)*.6});}
if(typeof colliders!=='undefined')colliders.push(maintSystem.truckCollider,maintSystem.workerCollider);
})();
let cachedEmissiveLamps=null;
function setPowerOutage(isOut){
if(typeof streetLampLights!=='undefined')streetLampLights.forEach(l=>l.intensity=isOut?.05:1.4);
if(!cachedEmissiveLamps){cachedEmissiveLamps=[];scene.traverse(o=>{if(o.isMesh&&o.material?.emissive?.getHex()===0xfacc15)cachedEmissiveLamps.push(o);});}
cachedEmissiveLamps.forEach(o=>o.material.emissiveIntensity=isOut?.05:.9);
}
function playCarHorn(){if(!phoneSettings.sound)return;try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const now=audioCtx.currentTime;[370,466].forEach(f=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,now);g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.18,now+.03);g.gain.setValueAtTime(.18,now+.34);g.gain.exponentialRampToValueAtTime(.001,now+.42);o.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+.44);});}catch(e){}}
function triggerTransformerStrike(){lightningFlashIntensity=1.25;if(typeof spawnLightningBoltVisual==='function')spawnLightningBoltVisual(TRANSFORMER_POS.x,TRANSFORMER_POS.z,false);playThunderSound(false);if(maintSystem.state==='idle'){maintSystem.state='damaged';maintSystem.dispatchTimer=20.8+Math.random()*4.2;setPowerOutage(true);showStatusToast('⚡ Lightning hit the pole transformer! Power out!','#f59e0b');}}
function updateMaintenanceSystem(dt){
const m=maintSystem;if(m.honkCooldown>0)m.honkCooldown-=dt;
const showSmoke=m.state==='damaged'||m.state==='arriving'||m.state==='setup'||(m.state==='fixing'&&m.phaseTimer<4.5);
if(showSmoke){m.smokePuffs.forEach(p=>{p.mesh.visible=true;if((p.age+=dt)>1.4){p.age=0;p.mesh.position.set(TRANSFORMER_POS.x+(Math.random()-.5)*.25,TRANSFORMER_POS.y+.35,TRANSFORMER_POS.z+(Math.random()-.5)*.25);}p.mesh.position.y+=1.35*dt;p.mesh.position.x+=p.vx*dt;p.mesh.position.z+=p.vz*dt;p.mesh.scale.setScalar(.6+p.age*1.1);p.mesh.material.opacity=Math.max(0,.65*(1-p.age/1.4));});}else if(m.smokePuffs[0]?.mesh.visible)m.smokePuffs.forEach(p=>p.mesh.visible=false);
if(m.state==='idle')return;
if(m.state==='damaged'){if((m.dispatchTimer-=dt)<=0){m.state='arriving';m.truckZ=-48;m.truckGroup.visible=true;m.waved=m.offeredMoney=m.tipCollected=false;}return;}
if(m.truckGroup.visible){m.beaconPhase+=dt*10;if(m.beaconMesh)m.beaconMesh.material.color.setHex(Math.sin(m.beaconPhase)>0?0xf97316:0x7c2d12);Object.assign(m.truckCollider,{minX:m.truckX-1.2,maxX:m.truckX+1.2,minZ:m.truckZ-2.45,maxZ:m.truckZ+2.45,maxY:1.9});}else if(m.truckCollider.maxY!==0)Object.assign(m.truckCollider,{minX:999,maxX:999,minZ:999,maxZ:999,maxY:0});
if(m.workerGroup.visible){const wx=m.workerGroup.position.x,wz=m.workerGroup.position.z;Object.assign(m.workerCollider,{minX:wx-.32,maxX:wx+.32,minZ:wz-.32,maxZ:wz+.32,maxY:1.8});}else if(m.workerCollider.maxY!==0)Object.assign(m.workerCollider,{minX:999,maxX:999,minZ:999,maxZ:999,maxY:0});
const distToWorker=m.workerGroup.visible?Math.hypot(player.position.x-m.workerGroup.position.x,player.position.z-m.workerGroup.position.z):999;
if(m.workerGroup.visible&&!m.waved&&distToWorker<3.4&&(m.state==='setup'||m.state==='packup'||m.state==='fixing')){m.waved=true;m.offeredMoney=true;showStatusToast('👷 "Hey there! Here\'s $1 for keeping clear!" [Press E]','#facc15');}
if(m.state==='arriving'){m.truckZ+=11.5*dt;m.truckGroup.position.set(m.truckX,0,m.truckZ);if(m.truckZ>=m.parkZ){m.truckZ=m.parkZ;m.truckGroup.position.z=m.parkZ;m.state='setup';m.phaseTimer=0;m.workerGroup.visible=true;m.workerGroup.position.set(m.truckX+1.4,.14,m.parkZ+.5);}}
else if(m.state==='setup'){m.phaseTimer+=dt;const dx=6.1-m.workerGroup.position.x,dz=-22-m.workerGroup.position.z,d=Math.hypot(dx,dz);if(d>.15){m.workerGroup.position.x+=(dx/d)*2.4*dt;m.workerGroup.position.z+=(dz/d)*2.4*dt;m.workerGroup.rotation.y=Math.atan2(dx,dz);const sw=Math.sin(clock.elapsedTime*10)*.5;m.workerLLeg.rotation.x=sw;m.workerRLeg.rotation.x=-sw;}else{m.workerLLeg.rotation.x=m.workerRLeg.rotation.x=0;m.ladderGroup.visible=true;m.state='fixing';m.phaseTimer=0;}}
else if(m.state==='fixing'){m.phaseTimer+=dt;const climbT=Math.min(1,m.phaseTimer/1.4),descendT=m.phaseTimer>6.6?Math.min(1,(m.phaseTimer-6.6)/1.4):0,hRatio=climbT-descendT;m.workerGroup.position.set(6.45-hRatio*.65,.14+hRatio*4.35,-22);m.workerGroup.rotation.y=Math.PI/2;if(m.waved&&m.phaseTimer<2.2){m.workerGroup.rotation.y=Math.atan2(player.position.x-m.workerGroup.position.x,player.position.z-m.workerGroup.position.z);m.workerLArm.rotation.x=2.6;m.workerLArm.rotation.z=-.35+Math.sin(clock.elapsedTime*14)*.35;}else{m.workerLArm.rotation.x=.4;m.workerLArm.rotation.z=0;}if(hRatio>.85)m.workerRArm.rotation.x=1.65+Math.sin(clock.elapsedTime*15)*.45;else{const cl=Math.sin(clock.elapsedTime*11)*.4;m.workerRArm.rotation.x=1.2+cl;m.workerLLeg.rotation.x=cl;m.workerRLeg.rotation.x=-cl;}if(m.phaseTimer>=8){setPowerOutage(false);showStatusToast('✅ Utility worker restored power!','#22c55e');m.ladderGroup.visible=false;m.workerGroup.position.set(6.1,.14,-22);m.workerRArm.rotation.x=m.workerLArm.rotation.x=m.workerLArm.rotation.z=0;m.state='packup';m.phaseTimer=0;}}
else if(m.state==='packup'){m.phaseTimer+=dt;const dx=m.truckX+1.4-m.workerGroup.position.x,dz=m.parkZ+.5-m.workerGroup.position.z,d=Math.hypot(dx,dz);if(d>.15){m.workerGroup.position.x+=(dx/d)*2.5*dt;m.workerGroup.position.z+=(dz/d)*2.5*dt;m.workerGroup.rotation.y=Math.atan2(dx,dz);const sw=Math.sin(clock.elapsedTime*10)*.5;m.workerLLeg.rotation.x=sw;m.workerRLeg.rotation.x=-sw;}else{m.workerGroup.visible=false;m.state='leaving';}}
else if(m.state==='leaving'){if(Math.abs(player.position.x-m.truckX)<1.85&&player.position.z>m.truckZ+1.8&&player.position.z<m.truckZ+8.5){if(m.honkCooldown<=0){playCarHorn();m.honkCooldown=1.35;showStatusToast('📯 BEEP BEEP! Move out from in front of the truck!','#facc15');}}else{m.truckZ+=13.5*dt;m.truckGroup.position.set(m.truckX,0,m.truckZ);if(m.truckZ>54){m.truckGroup.visible=false;m.state='idle';}}}
}
const bandaidApplyAnim={active:false,timer:0,duration:.75},lightningAnim={active:false,timer:0,duration:1.5,startX:0,startZ:0,knockX:0,knockZ:0,camPos:new THREE.Vector3(),camLook:new THREE.Vector3()};
function startLightningAnimation(){const a=Math.random()*Math.PI*2;Object.assign(lightningAnim,{active:true,timer:0,startX:player.position.x,startZ:player.position.z,knockX:Math.cos(a)*2.2,knockZ:Math.sin(a)*2.2});if(phoneOpen)togglePhone(false);closeVendingModal();player.isCrouching=false;setLayerRec(rig.pelvis,0);setLayerRec(rig.headGroup,0);rig.headGroup.visible=true;}
function updateLightningAnimation(dt){if(!lightningAnim.active)return;lightningAnim.timer+=dt;const t=lightningAnim.timer,p=player.position;lightningAnim.camPos.set(p.x+4.4,2.75,p.z+4.6);lightningAnim.camLook.set(p.x,1,p.z);camera.position.lerp(lightningAnim.camPos,Math.min(1,10*dt));camera.lookAt(lightningAnim.camLook);if(t>.35&&t<1.15){const f=(t-.35)/.8;p.x=THREE.MathUtils.clamp(lightningAnim.startX+lightningAnim.knockX*f,-MAX_BOUND,MAX_BOUND);p.z=THREE.MathUtils.clamp(lightningAnim.startZ+lightningAnim.knockZ*f,-MAX_BOUND,MAX_BOUND);resolveWorldCollisions();}if(t>=lightningAnim.duration){lightningAnim.active=false;p.y=player.groundY+player.currentHeight;if(!carEvent.active&&!rebirthAnim.active){rig.headGroup.visible=false;setLayerRec(rig.headGroup,1);}if(player.health<=0)triggerPlayerDeath('lightning');}}
let animCycleTime=0,lastBodyLayer=0,lastHeadVisible=false,lastHeldProp=null;
const PROP_KEYS=['flashlight','phone','medkit','bandaid','card','spite','water','bignac','chips','pregtest'];
function updatePlayerRigAnimation(dt,horizSpeed,isRunning,isCrouching,isGrounded){
rig.root.position.set(player.position.x,player.groundY,player.position.z);rig.root.rotation.y=player.yaw;rig.neck.rotation.x=player.pitch*.55;
const heldType=getHeldItem()?.type||null;if(heldType!==lastHeldProp){lastHeldProp=heldType;PROP_KEYS.forEach(k=>rig[`${k}Prop`].visible=heldType===k);}rig.armBandaidWrap.visible=player.activeBandaidTimer>0;
const isCutscene=carEvent.active||rebirthAnim.active||lightningAnim.active,isSelfieActive=phoneOpen&&cameraSelfieMode&&$('app-camera')?.style.display==='flex',showHead=isCutscene||isSelfieActive,targetBodyLayer=(isCrouching&&!showHead)?1:0;
if(showHead!==lastHeadVisible){lastHeadVisible=showHead;rig.headGroup.visible=showHead;setLayerRec(rig.headGroup,showHead?0:1);}
if(targetBodyLayer!==lastBodyLayer){lastBodyLayer=targetBodyLayer;setLayerRec(rig.pelvis,targetBodyLayer);setLayerRec(rig.headGroup,showHead?0:1);setLayerRec(rig.rightArm.shoulder,0);if(bandaidApplyAnim.active)setLayerRec(rig.leftArm.shoulder,0);}
const isMoving=horizSpeed>.25;animCycleTime=isMoving?animCycleTime+dt*(isRunning?14.5:(isCrouching?6.5:9)):0;
const s=Math.sin(animCycleTime),c=Math.cos(animCycleTime);let pelvisY=.92,pelvisPitch=0,midTorsoPitch=0,upperTorsoPitch=0,lHipX=0,lKneeX=0,lAnkleX=0,rHipX=0,rKneeX=0,rAnkleX=0,lShldrX=0,lElbowX=0,rShldrX=0,rElbowX=0,lShldrZ=0,rShldrZ=0;
if(lightningAnim.active){const t=lightningAnim.timer;if(t<.45){const j=Math.sin(t*75);pelvisY=.98+Math.abs(j)*.14;pelvisPitch=-.25+j*.15;midTorsoPitch=-.3+j*.18;lShldrX=2.3+j*.4;rShldrX=2.3-j*.4;lElbowX=rElbowX=.65;lHipX=.45;lKneeX=-.85;rHipX=-.35;rKneeX=-.65;}else{const g=Math.max(0,(t-1.1)/.4);pelvisY=THREE.MathUtils.lerp(.28,.92,g);pelvisPitch=THREE.MathUtils.lerp(1.3,0,g);lHipX=-.35*(1-g);lKneeX=-.45*(1-g);rHipX=.35*(1-g);rKneeX=-.75*(1-g);}}
else if(rebirthAnim.active){const t=rebirthAnim.timer;if(t<1.35){const d=Math.sin(t*24);pelvisY=-.65+(t/1.35)*.55;pelvisPitch=.25;lShldrX=1.9+d*.65;rShldrX=1.9-d*.65;lElbowX=rElbowX=.85;lHipX=rHipX=.5;lKneeX=rKneeX=-1;}else{const p=Math.min(1,(t-1.35)/.95);pelvisY=THREE.MathUtils.lerp(-.1,.92,p)+Math.sin(p*Math.PI)*1.15;lShldrX=rShldrX=1.35*(1-p*.5);}}
else if(carEvent.active&&carEvent.phase==='dodge_anim'){const t=Math.min(1,carEvent.animTimer/.85);pelvisY=.92+Math.sin(t*Math.PI)*.95;pelvisPitch=-.35*Math.sin(t*Math.PI);lHipX=.85;lKneeX=-1.35;rHipX=.65;rKneeX=-1.1;lShldrX=rShldrX=1.2;}
else if(carEvent.active&&carEvent.phase==='hit_anim'){const t=Math.min(1,carEvent.animTimer/1.1);pelvisY=Math.max(.28,.92+Math.sin(t*Math.PI)*1.3-t*.65);pelvisPitch=t*1.35;lHipX=-.4;lKneeX=-.5;rHipX=.3;rKneeX=-.7;lShldrX=1.4;rShldrX=1.1;}
else if(!isGrounded){pelvisY=.96+(player.position.y-player.currentHeight-player.groundY);lHipX=.65;lKneeX=-1.15;rHipX=.35;rKneeX=-.75;lShldrX=.75;rShldrX=.55;}
else if(isCrouching){const st=isMoving?.38:0;pelvisY=.56+(isMoving?Math.abs(c)*.025:0);pelvisPitch=-.12;lHipX=.85+s*st;rHipX=.85-s*st;lKneeX=rKneeX=-1.45;lAnkleX=rAnkleX=.6;lShldrX=.18-s*.25;rShldrX=.18+s*.25;lElbowX=rElbowX=.55;}
else if(isMoving&&isRunning){pelvisY=.9+Math.abs(c)*.06;pelvisPitch=-.1;lHipX=s*.85;lKneeX=-Math.max(0,-s)*1.15-.15;rHipX=-s*.85;rKneeX=-Math.max(0,s)*1.15-.15;lShldrX=-s*.85;rShldrX=s*.85;lElbowX=rElbowX=.85;}
else if(isMoving){pelvisY=.91+Math.abs(c)*.025;lHipX=s*.48;lKneeX=-Math.max(0,-s)*.55;rHipX=-s*.48;rKneeX=-Math.max(0,s)*.55;lShldrX=-s*.42;rShldrX=s*.42;lElbowX=rElbowX=.25;}
else{midTorsoPitch=Math.sin(clock.elapsedTime*2.2)*.015;lElbowX=rElbowX=.12;}
if(bandaidApplyAnim.active){bandaidApplyAnim.timer+=dt;const bt=Math.min(1,bandaidApplyAnim.timer/bandaidApplyAnim.duration),pulse=Math.sin(bt*Math.PI);setLayerRec(rig.leftArm.shoulder,0);lShldrX=1.05*pulse+player.pitch*.6;lElbowX=1.25*pulse;lShldrZ=-.35*pulse;rShldrX=1.15*pulse+player.pitch*.6;rElbowX=1.35*pulse;rShldrZ=.45*pulse;if(bt>=1){bandaidApplyAnim.active=false;lastBodyLayer=-1;}}
else if(!isCutscene&&isSelfieActive){rShldrX=1.45;rElbowX=.35;rShldrZ=.18;}
else if(!isCutscene&&heldType){if(heldType==='phone'||heldType==='card'||heldType==='pregtest'){rShldrX=.85+player.pitch*.45;rElbowX=.95;}else if(heldType==='flashlight'){rShldrX=flashlightOn?(.95+player.pitch*.5):.45;rElbowX=.5;}else{rShldrX=.78;rElbowX=.72;}}
const lr=Math.min(1,20*dt),L=(o,p,v)=>o[p]=THREE.MathUtils.lerp(o[p],v,lr);
L(rig.pelvis.position,'y',pelvisY);L(rig.pelvis.rotation,'x',pelvisPitch);L(rig.midTorso.rotation,'x',midTorsoPitch);L(rig.upperTorso.rotation,'x',upperTorsoPitch);L(rig.leftLeg.hip.rotation,'x',lHipX);L(rig.leftLeg.knee.rotation,'x',lKneeX);L(rig.leftLeg.ankle.rotation,'x',lAnkleX);L(rig.rightLeg.hip.rotation,'x',rHipX);L(rig.rightLeg.knee.rotation,'x',rKneeX);L(rig.rightLeg.ankle.rotation,'x',rAnkleX);L(rig.leftArm.shoulder.rotation,'x',lShldrX);L(rig.leftArm.shoulder.rotation,'z',lShldrZ);L(rig.leftArm.elbow.rotation,'x',lElbowX);L(rig.rightArm.shoulder.rotation,'x',rShldrX);L(rig.rightArm.shoulder.rotation,'z',rShldrZ);L(rig.rightArm.elbow.rotation,'x',rElbowX);
}
const WEEK_DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];let currentWeather='Clear',currentDayNumber=1,weatherTimer=0,nextWeatherDuration=180,lightningFlashIntensity=0,nextLightningCooldown=5;
const genWeather=()=>['Clear','Clear','Clear','Rain','Rain','Thunder'][Math.floor(Math.random()*6)];
let sevenDayForecast=Array.from({length:7},(_,i)=>{const w=i===0?'Clear':genWeather(),high=w==='Clear'?75:(w==='Rain'?65:61);return{weather:w,high,low:high-16};});
const makeToastEl=(top,bg,border,color,zIndex,shadow,txt='')=>{const el=document.createElement('div');Object.assign(el.style,{position:'fixed',top,left:'50%',transform:'translateX(-50%)',background:bg,border:`2px solid ${border}`,color,padding:'7px 18px',borderRadius:'10px',fontWeight:'700',fontSize:'14px',display:'none',zIndex,boxShadow:shadow,pointerEvents:'none'});if(txt)el.textContent=txt;document.body.appendChild(el);return el;};
const ozoneWarningEl=makeToastEl('68px','rgba(14,116,144,0.92)','#67e8f9','#ecfeff','36','0 0 22px rgba(34,211,238,0.65)','⚡ you smell ozone and feel tingly'),statusToastEl=makeToastEl('112px','rgba(15,23,42,0.94)','#38bdf8','#f8fafc','37','0 6px 20px rgba(0,0,0,0.5)');
let statusToastTimeout=null;function showStatusToast(msg,borderColor='#38bdf8'){statusToastEl.textContent=msg;statusToastEl.style.borderColor=borderColor;statusToastEl.style.display='block';clearTimeout(statusToastTimeout);statusToastTimeout=setTimeout(()=>statusToastEl.style.display='none',3000);}
const SETTINGS_KEY='sandbox3d_phone_settings_v1',PHOTOS_KEY='sandbox3d_phone_photos_v1',BADGES_STORAGE_KEY='sandbox3d_unlocked_badges_v1',PHONE_MAX_BYTES=3*1024*1024,DISPLAY_TOTAL_GB=32,OS_SHARE=.16,APPS_SHARE=.24,CAMERA_RES_MODES={HD:{w:256,h:144,badge:'256×144 • HD',q:.42},'4K':{w:854,h:480,badge:'854×480 • 4K',q:.55}};
let phoneSettings={brightness:100,sound:true},savedPhotos=[],pendingPhotoCapture=false,cameraFlashOn=false,cameraSelfieMode=false,cameraResMode='HD',activePhotoIdx=-1;
try{const s=JSON.parse(localStorage.getItem(SETTINGS_KEY));if(s)phoneSettings={brightness:Math.min(100,Math.max(25,Number(s.brightness)||100)),sound:s.sound!==false};const p=JSON.parse(localStorage.getItem(PHOTOS_KEY));if(Array.isArray(p))savedPhotos=p;}catch(e){}
const saveSettings=()=>{try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(phoneSettings));}catch(e){}},savePhotos=()=>{try{localStorage.setItem(PHOTOS_KEY,JSON.stringify(savedPhotos));return true;}catch(e){showStatusToast('Phone storage full!','#ef4444');return false;}};
function playPhoneTone(freq=880,dur=.08,type='sine',vol=.14){if(!phoneSettings.sound)return;try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const osc=audioCtx.createOscillator(),gn=audioCtx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,audioCtx.currentTime);gn.gain.setValueAtTime(vol,audioCtx.currentTime);gn.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);osc.connect(gn);gn.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+dur);}catch(e){}}
const directStrikeState={pending:false,timer:0,chance:.045,transformerChance:.015};let audioCtx=null;
function playFootstepSound(surface = 'concrete', isRunning = false) {
  if (typeof phoneSettings !== 'undefined' && !phoneSettings.sound) return;
  try {
    const ctx = (typeof audioCtx !== 'undefined' && audioCtx)
      ? audioCtx
      : (window._stepAudioCtx = window._stepAudioCtx || new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const isGrass = surface === 'grass';
    const dur = isGrass ? 0.095 : 0.065;
    const pitchJitter = 0.9 + Math.random() * 0.2;

    // 1. Filtered noise burst for shoe texture / scuff
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * (isGrass ? 0.032 : 0.018)));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = isGrass ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime((isGrass ? 1500 : 650) * pitchJitter, now);
    if (isGrass) filter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    const vol = isRunning ? 0.16 : 0.09;
    noiseGain.gain.setValueAtTime(vol, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Subtle low thump for heel impact
    const osc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime((isGrass ? 95 : 135) * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.055);

    thumpGain.gain.setValueAtTime(vol * 0.9, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  } catch (e) {}
}
function playThunderSound(direct=false){if(!phoneSettings.sound)return;try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const dur=direct?2.8:2.2,len=audioCtx.sampleRate*dur,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(audioCtx.sampleRate*(direct?.95:.75)));const src=audioCtx.createBufferSource(),flt=audioCtx.createBiquadFilter(),gn=audioCtx.createGain();src.buffer=buf;flt.type='lowpass';flt.frequency.setValueAtTime(direct?480:190,audioCtx.currentTime);flt.frequency.exponentialRampToValueAtTime(45,audioCtx.currentTime+dur);gn.gain.setValueAtTime(direct?.75:.45,audioCtx.currentTime);gn.gain.exponentialRampToValueAtTime(.01,audioCtx.currentTime+dur);src.connect(flt);flt.connect(gn);gn.connect(audioCtx.destination);src.start();}catch(e){}}
const isNearCellTower=()=>Math.hypot(player.position.x-_cellTowerPos.x,player.position.z-_cellTowerPos.z)<=TOWER_ROD_RADIUS;
function triggerLightningStrike(targetPlayer=false){
const protectedByTower=isNearCellTower();if(targetPlayer&&protectedByTower){lightningFlashIntensity=1.05;if(typeof spawnLightningBoltVisual==='function')spawnLightningBoltVisual(_cellTowerPos.x,_cellTowerPos.z,false);playThunderSound(false);showStatusToast('🗼 Cell tower lightning rod absorbed the strike!','#38bdf8');return;}
lightningFlashIntensity=targetPlayer?1.4:1;const a=Math.random()*Math.PI*2,dist=45+Math.random()*95,bx=targetPlayer?player.position.x:(protectedByTower?_cellTowerPos.x:player.position.x+Math.cos(a)*dist),bz=targetPlayer?player.position.z:(protectedByTower?_cellTowerPos.z:player.position.z+Math.sin(a)*dist);
if(typeof spawnLightningBoltVisual==='function')spawnLightningBoltVisual(bx,bz,targetPlayer);playThunderSound(targetPlayer);if(targetPlayer&&!player.isDead&&!rebirthAnim.active){unlockBadge('lightning_lucky');player.health=Math.max(0,player.health-30);player.damageFlash=1;startLightningAnimation();}
}
function updateWeatherEffects(dt){
if((weatherTimer+=dt)>=nextWeatherDuration){currentWeather=sevenDayForecast[1].weather;sevenDayForecast[0].weather=currentWeather;sevenDayForecast[1].weather=genWeather();weatherTimer=0;nextWeatherDuration=160+Math.random()*80;if(typeof setRainVisible==='function')setRainVisible(currentWeather!=='Clear');if(currentWeather!=='Thunder'){directStrikeState.pending=false;ozoneWarningEl.style.display='none';}renderWeatherUI();}
if(typeof updateRainParticles==='function')updateRainParticles(dt,player.position.x,player.position.z);
if(directStrikeState.pending){if(isNearCellTower()){directStrikeState.pending=false;ozoneWarningEl.style.display='none';triggerLightningStrike(true);nextLightningCooldown=6;}else if((directStrikeState.timer-=dt)<=0){directStrikeState.pending=false;ozoneWarningEl.style.display='none';triggerLightningStrike(true);nextLightningCooldown=6;}}
else if(currentWeather==='Thunder'&&(nextLightningCooldown-=dt)<=0){const r=Math.random();if(maintSystem.state==='idle'&&r<directStrikeState.transformerChance){triggerTransformerStrike();nextLightningCooldown=5+Math.random()*7;}else if(!player.isDead&&!rebirthAnim.active&&!carEvent.active&&!lightningAnim.active&&!isNearCellTower()&&r<directStrikeState.transformerChance+directStrikeState.chance){directStrikeState.pending=true;directStrikeState.timer=1.2;ozoneWarningEl.style.display='block';}else{triggerLightningStrike(false);nextLightningCooldown=4+Math.random()*8;}}
if(lightningFlashIntensity>0)lightningFlashIntensity=Math.max(0,lightningFlashIntensity-dt*3.8);if(typeof updateLightningVisualIntensity==='function')updateLightningVisualIntensity(lightningFlashIntensity);
}
const TOTAL_CYCLE=1200;let cycleElapsed=120,lastDisplayedSecond=-1,currentPhaseName="Day",lastPhaseName="";
const dom=Object.fromEntries(['phone-top-time','app-clock-time','app-clock-phase','weather-icon','weather-temp','weather-desc','weather-sky','weather-wind','forecast-list','phone-modal','phone-home','health-fill','health-text','stamina-fill','stamina-text','hunger-fill','hunger-text','thirst-fill','thirst-text','bleed-warning','bleed-timer','qte-overlay','qte-progress-fill','interact-prompt','death-screen','red-vignette','eyelid-top','eyelid-bottom','badges-list','badges-count-text','badge-toast','badge-toast-icon','badge-toast-name','vending-modal','vending-items-grid','vending-balance'].map(id=>[id.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),$(id)]));
const BADGE_DEFS=[{id:'crashed',name:'crashed',icon:'🚗',desc:'Die from a car crash'},{id:'botched_operation',name:'botched operation',icon:'🫀',desc:'Die after throwing away your own kidney'},{id:'depression',name:'depression',icon:'🪦',desc:'Accept your fate early at the grave'},{id:'good_pedestrian',name:'good pedestrian badge',icon:'♻️',desc:'Throw away a used bandaid for the first time'},{id:'lightning_lucky',name:"I'm lucky... or unlucky",icon:'⚡',desc:'Get struck directly by lightning'},{id:'certified_doctor',name:'certified doctor',icon:'🩺',desc:'Use a medkit or bandaid'},{id:'clutch',name:'clutch',icon:'⏱️',desc:'Save yourself with less than 5 seconds left'},{id:'frequent_flyer',name:'frequent flyer',icon:'✈️',desc:'Avoid a car crash'},{id:'false_alarm',name:'false alarm',icon:'🧪',desc:'Take a pregnancy test (always negative)'}];
let unlockedBadges={};try{unlockedBadges=JSON.parse(localStorage.getItem(BADGES_STORAGE_KEY))||{};}catch(e){}
if(dom.badgeToast)Object.assign(dom.badgeToast.style,{display:'flex',transform:'translateX(calc(100% + 28px))',opacity:'0',transition:'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease'});
let badgeToastTimeout=null;function showBadgeToast(badge){if(!dom.badgeToast)return;dom.badgeToastIcon.textContent=badge.icon;dom.badgeToastName.textContent=badge.name;dom.badgeToast.style.display='flex';void dom.badgeToast.offsetWidth;dom.badgeToast.style.transform='translateX(0)';dom.badgeToast.style.opacity='1';clearTimeout(badgeToastTimeout);badgeToastTimeout=setTimeout(()=>{dom.badgeToast.style.transform='translateX(calc(100% + 28px))';dom.badgeToast.style.opacity='0';},3600);}
function renderBadgesUI(){if(!dom.badgesList||!dom.badgesCountText)return;dom.badgesCountText.textContent=`${BADGE_DEFS.filter(b=>!!unlockedBadges[b.id]).length} / ${BADGE_DEFS.length}`;dom.badgesList.innerHTML=BADGE_DEFS.map(b=>{const u=!!unlockedBadges[b.id];return`<div class="badge-item ${u?'':'locked'}"><div class="badge-icon">${u?b.icon:'🔒'}</div><div class="badge-info"><div class="badge-title">${b.name}</div><div class="badge-desc">${b.desc}</div></div></div>`;}).join('');}
function unlockBadge(id){if(unlockedBadges[id])return;const badge=BADGE_DEFS.find(b=>b.id===id);if(!badge)return;unlockedBadges[id]=true;try{localStorage.setItem(BADGES_STORAGE_KEY,JSON.stringify(unlockedBadges));}catch(e){}applyPhoneSettingsUI();renderBadgesUI();showBadgeToast(badge);}
const HOTBAR_SIZE=10,slots=document.querySelectorAll('.hotbar-slot'),ITEM_META={flashlight:{icon:'🔦',label:'Light',stackable:false},phone:{icon:'📱',label:'Phone',stackable:false},card:{icon:'💳',label:'Card',stackable:false},medkit:{icon:'🧰',label:'Medkit',stackable:false},bandaid:{icon:'🩹',label:'Bandaid',stackable:true},spite:{icon:'🍾',label:'Spite',stackable:true},water:{icon:'💧',label:'Water',stackable:true},bignac:{icon:'🍔',label:'Big Nac',stackable:true},chips:{icon:'🍟',label:'Chips',stackable:true},pregtest:{icon:'🧪',label:'Test',stackable:true},trash:{icon:'🗑️',label:'Trash',stackable:true}};
let hotbarSlots=Array(HOTBAR_SIZE).fill(null),selectedSlot=0,flashlightOn=false,phoneOpen=false,vendingOpen=false,dragSourceSlot=null,dragMoved=false,suppressSlotClick=false,dragStartX=0,dragStartY=0;
function initDefaultInventory(){hotbarSlots=Array(HOTBAR_SIZE).fill(null);['flashlight','phone','card'].forEach((type,i)=>hotbarSlots[i]={type,count:1});renderHotbarUI();}
const getHeldItem=()=>hotbarSlots[selectedSlot]||null,isHoldingNothing=()=>getHeldItem()===null,getTotalItemCount=type=>hotbarSlots.reduce((s,item)=>(item?.type===type?s+item.count:s),0);
function addItemToInventory(type,amount=1){const meta=ITEM_META[type];if(!meta)return false;if(meta.stackable){const idx=hotbarSlots.findIndex(item=>item?.type===type);if(idx!==-1){hotbarSlots[idx].count+=amount;renderHotbarUI();return idx;}}const emptyIdx=hotbarSlots.findIndex(item=>item===null);if(emptyIdx===-1)return false;hotbarSlots[emptyIdx]={type,count:amount};renderHotbarUI();return emptyIdx;}
function consumeItemAtSlot(slotIdx,amount=1){const item=hotbarSlots[slotIdx];if(!item)return;if((item.count-=amount)<=0)hotbarSlots[slotIdx]=null;renderHotbarUI();}
function removeItemsByType(type,amount){let rem=amount;for(let i=0;i<HOTBAR_SIZE&&rem>0;i++){if(hotbarSlots[i]?.type===type){const take=Math.min(hotbarSlots[i].count,rem);rem-=take;if((hotbarSlots[i].count-=take)<=0)hotbarSlots[i]=null;}}renderHotbarUI();}
function swapHotbarSlots(fromIdx,toIdx){if(fromIdx===null||toIdx===null||fromIdx===toIdx||fromIdx<0||fromIdx>=HOTBAR_SIZE||toIdx<0||toIdx>=HOTBAR_SIZE)return;[hotbarSlots[fromIdx],hotbarSlots[toIdx]]=[hotbarSlots[toIdx],hotbarSlots[fromIdx]];if(selectedSlot===fromIdx)selectHotbarSlot(toIdx);else if(selectedSlot===toIdx)selectHotbarSlot(fromIdx);else renderHotbarUI();}
function renderHotbarUI(){slots.forEach((el,idx)=>{const keyNum=idx===9?'0':String(idx+1),item=hotbarSlots[idx];el.classList.toggle('active',idx===selectedSlot);el.style.opacity=(dragSourceSlot===idx&&dragMoved)?'.45':'1';if(!item){el.innerHTML=`<span class="slot-key">${keyNum}</span>`;return;}const meta=ITEM_META[item.type],dot=item.type==='flashlight'?`<span class="status-dot ${flashlightOn?'on':''}"></span>`:(item.type==='phone'?`<span class="status-dot ${phoneOpen?'on':''}"></span>`:'');el.innerHTML=`<span class="slot-key">${keyNum}</span>${dot}<span style="font-size:18px;pointer-events:none;">${meta.icon}</span><span class="slot-label" style="pointer-events:none;">${meta.stackable?`${meta.label} (${item.count})`:meta.label}</span>`;});}
const dragGhost=document.createElement('div');Object.assign(dragGhost.style,{position:'fixed',pointerEvents:'none',zIndex:'60',display:'none',width:'48px',height:'48px',borderRadius:'10px',background:'rgba(14, 116, 144, 0.9)',border:'2px solid #38bdf8',color:'#fff',fontSize:'22px',alignItems:'center',justifyContent:'center',boxShadow:'0 8px 20px rgba(0,0,0,0.5)',transform:'translate(-50%, -50%)'});document.body.appendChild(dragGhost);
const beginHotbarDrag=(idx,x,y)=>{if(hotbarSlots[idx]){dragSourceSlot=idx;dragMoved=false;dragStartX=x;dragStartY=y;}},moveHotbarDrag=(x,y)=>{if(dragSourceSlot===null)return;if(!dragMoved&&Math.hypot(x-dragStartX,y-dragStartY)>6){dragMoved=true;if(hotbarSlots[dragSourceSlot]){dragGhost.textContent=ITEM_META[hotbarSlots[dragSourceSlot].type].icon;dragGhost.style.display='flex';}renderHotbarUI();}if(dragMoved){dragGhost.style.left=`${x}px`;dragGhost.style.top=`${y}px`;}},endHotbarDrag=(x,y)=>{if(dragSourceSlot===null)return;dragGhost.style.display='none';if(dragMoved){suppressSlotClick=true;const targetEl=document.elementFromPoint(x,y)?.closest('.hotbar-slot'),targetIdx=targetEl?Array.from(slots).indexOf(targetEl):-1;if(targetIdx!==-1)swapHotbarSlots(dragSourceSlot,targetIdx);}dragSourceSlot=null;dragMoved=false;renderHotbarUI();};
window.addEventListener('mousemove',e=>moveHotbarDrag(e.clientX,e.clientY));window.addEventListener('mouseup',e=>endHotbarDrag(e.clientX,e.clientY));window.addEventListener('touchmove',e=>{if(dragSourceSlot!==null&&e.touches.length)moveHotbarDrag(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});window.addEventListener('touchend',e=>{if(dragSourceSlot!==null&&e.changedTouches.length)endHotbarDrag(e.changedTouches[0].clientX,e.changedTouches[0].clientY);});
const VENDING_CATALOG=[{id:'spite',name:'Spite',icon:'🍾',price:2,desc:'Green bottle (+30 Thirst, +5 Stamina)'},{id:'water',name:'Water Bottle',icon:'💧',price:1.5,desc:'Crisp hydration (+45 Thirst)'},{id:'bignac',name:'Big Nac',icon:'🍔',price:4.5,desc:'Double burger (+45 Hunger, +10 HP)'},{id:'chips',name:'Chips',icon:'🍟',price:1.75,desc:'Salty crunch (+20 Hunger, -5 Thirst)'},{id:'medkit',name:'Medkit',icon:'🧰',price:8,desc:'+20 HP & cures non-kidney bleed'},{id:'bandaid',name:'Bandaid',icon:'🩹',price:1.5,desc:'+5 HP or +2s bleed time'},{id:'pregtest',name:'Pregnancy Test',icon:'🧪',price:6,desc:'Take test to check status'}];
function openVendingModal(){if(!dom.vendingModal)return;if(phoneOpen)togglePhone(false);vendingOpen=true;renderVendingUI();dom.vendingModal.style.display='flex';}
window.closeVendingModal=()=>{vendingOpen=false;if(dom.vendingModal)dom.vendingModal.style.display='none';};
function renderVendingUI(){if(!dom.vendingItemsGrid||!dom.vendingBalance)return;dom.vendingBalance.textContent=`$${player.balance.toFixed(2)}`;dom.vendingItemsGrid.innerHTML=VENDING_CATALOG.map(i=>`<div class="vending-item-row"><div class="vending-item-left"><span class="vending-item-icon">${i.icon}</span><div><div class="vending-item-name">${i.name}</div><div class="vending-item-desc">${i.desc}</div></div></div><button class="vending-buy-btn" type="button" ${player.balance>=i.price?'':'disabled'} onclick="buyVendingItem('${i.id}')">$${i.price.toFixed(2)}</button></div>`).join('');}
window.buyVendingItem=itemId=>{const item=VENDING_CATALOG.find(i=>i.id===itemId);if(!item)return;if(player.balance<item.price)return showStatusToast('Insufficient card balance!','#ef4444');if(item.id==='medkit'&&getTotalItemCount('medkit')>0)return showStatusToast('You already have a Medkit!','#f59e0b');const slotIdx=addItemToInventory(item.id,1);if(slotIdx===false)return showStatusToast('Inventory full!','#ef4444');addWalletTransaction(-item.price,`Vending: ${item.name}`);selectHotbarSlot(slotIdx);renderVendingUI();showStatusToast(`Bought ${item.name} (-$${item.price.toFixed(2)})`,'#22c55e');};
const walletTransactions=[{reason:'Starting Balance',amount:20}];
(function buildExtraPhoneApps(){
if(!dom.phoneHome||!dom.phoneModal)return;const screen=dom.phoneHome.parentElement,brightnessOverlay=document.createElement('div');
Object.assign(brightnessOverlay.style,{position:'absolute',inset:'0',background:'#000',opacity:'0',pointerEvents:'none',zIndex:'30',transition:'opacity 0.1s linear'});screen.appendChild(brightnessOverlay);dom.phoneBrightnessOverlay=brightnessOverlay;
const addHomeApp=(id,label,icon,bg)=>{const btn=document.createElement('div');btn.className='app-icon-btn';btn.innerHTML=`<div class="app-icon-box" style="background:${bg};">${icon}</div><span style="font-size:11px;color:#e2e8f0;font-weight:600;">${label}</span>`;btn.onclick=()=>window.openApp(id);dom.phoneHome.appendChild(btn);};
[['wallet','Wallet','💳','linear-gradient(135deg,#059669,#10b981)'],['camera','Camera','📷','linear-gradient(135deg,#334155,#0f172a)'],['photos','Photos','🖼️','linear-gradient(135deg,#e11d48,#f59e0b)'],['settings','Settings','⚙️','linear-gradient(135deg,#475569,#1e293b)']].forEach(a=>addHomeApp(...a));
const makeView=(id,html)=>{const v=document.createElement('div');v.id=`app-${id}`;v.className='app-view';v.innerHTML=html;screen.appendChild(v);};
makeView('wallet',`<div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span style="font-weight:700;font-size:13px;">Wallet</span><span style="width:44px;"></span></div><div class="wallet-card"><div style="font-size:10px;opacity:0.8;letter-spacing:0.6px;text-transform:uppercase;">Credit Card Balance</div><div id="wallet-balance-text" style="font-size:24px;font-weight:800;margin:2px 0;">$20.00</div><div style="font-size:11px;opacity:0.85;font-family:monospace;">•••• •••• •••• 4026</div></div><div style="font-size:11px;font-weight:700;color:#94a3b8;margin-top:2px;">Recent Activity</div><div id="wallet-tx-list"></div>`);
dom.walletBalanceText=$('wallet-balance-text');dom.walletTxList=$('wallet-tx-list');
makeView('camera',`<div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span id="cam-app-title" style="font-weight:700;font-size:13px;">HD Cam</span><span id="cam-storage-mini" style="font-size:10px;color:#38bdf8;font-weight:700;"></span></div><div style="flex:1;position:relative;border-radius:12px;overflow:hidden;border:1px solid rgba(148,163,184,0.28);background:#020617;display:flex;align-items:center;justify-content:center;"><img id="cam-live-preview" alt="Camera Viewfinder" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated;"><div id="cam-res-badge" style="position:absolute;top:6px;left:6px;background:rgba(2,6,23,0.75);color:#facc15;font-size:9px;font-weight:800;padding:2px 6px;border-radius:5px;">256×144 • HD</div><button id="cam-res-btn" type="button" onclick="toggleCameraRes()" style="position:absolute;top:6px;right:6px;background:rgba(2,6,23,0.82);color:#38bdf8;border:1px solid rgba(56,189,248,0.45);border-radius:5px;padding:2px 7px;font-size:9px;font-weight:800;cursor:pointer;">HD</button><div id="cam-last-thumb" onclick="openApp('photos')" title="Open Photos" style="display:none;position:absolute;bottom:6px;right:6px;width:44px;height:28px;border-radius:5px;border:1.5px solid #fff;overflow:hidden;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.6);"></div></div><div style="display:flex;gap:5px;align-items:center;"><button id="cam-flash-btn" type="button" onclick="toggleCameraFlash()" style="background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px;font-size:11px;font-weight:700;cursor:pointer;">⚡</button><button id="cam-flip-btn" type="button" onclick="toggleCameraFlip()" title="Flip Camera (Selfie)" style="background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px;font-size:11px;font-weight:700;cursor:pointer;">🔄</button><button id="cam-snap-btn" type="button" onclick="take144pPhoto()" style="flex:1;background:linear-gradient(135deg,#0284c7,#0ea5e9);color:#fff;border:none;border-radius:9px;padding:9px 6px;font-size:12px;font-weight:800;cursor:pointer;">📸 Snap HD</button><button type="button" onclick="openApp('photos')" style="background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px;font-size:11px;font-weight:700;cursor:pointer;">🖼️</button></div>`);
makeView('photos',`<div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span style="font-weight:700;font-size:13px;">Photos</span><span id="photos-count-text" style="font-size:11px;color:#94a3b8;font-weight:700;">0</span></div><div id="photos-grid" style="flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(2,1fr);gap:7px;align-content:start;padding-right:2px;"></div><div id="photo-viewer" style="display:none;flex:1;flex-direction:column;gap:7px;background:rgba(15,23,42,0.92);border-radius:12px;padding:8px;"><img id="photo-viewer-img" alt="Saved Photo" style="width:100%;height:140px;object-fit:contain;background:#020617;border-radius:8px;image-rendering:pixelated;"><div id="photo-viewer-meta" style="font-size:10px;color:#cbd5e1;text-align:center;"></div><div style="display:flex;gap:6px;"><button type="button" onclick="closePhotoViewer()" style="flex:1;background:#334155;color:#fff;border:none;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;">Back</button><button type="button" onclick="deleteActivePhoto()" style="flex:1;background:#dc2626;color:#fff;border:none;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;">🗑️ Delete</button></div></div>`);
makeView('settings',`<div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span style="font-weight:700;font-size:13px;">Settings</span><span style="width:44px;"></span></div><div style="display:flex;flex-direction:column;gap:9px;overflow-y:auto;padding-right:2px;"><div style="background:rgba(30,41,59,0.85);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;"><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;"><span>☀️ Brightness</span><span id="set-bright-val" style="color:#38bdf8;">100%</span></div><input id="set-bright-slider" type="range" min="25" max="100" value="100" style="width:100%;accent-color:#38bdf8;cursor:pointer;"></div><div style="background:rgba(30,41,59,0.85);border-radius:12px;padding:10px;display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;font-weight:700;">🔊 Phone & Game Sound</span><button id="set-sound-btn" type="button" onclick="togglePhoneSound()" style="background:#22c55e;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-size:11px;font-weight:800;cursor:pointer;">ON</button></div><div style="background:rgba(30,41,59,0.85);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;"><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;"><span>💾 Storage</span><span id="set-storage-left" style="color:#34d399;">19.20 GB free</span></div><div style="width:100%;height:9px;background:#0f172a;border-radius:99px;overflow:hidden;display:flex;"><div id="seg-os" style="height:100%;width:16%;background:#38bdf8;"></div><div id="seg-apps" style="height:100%;width:24%;background:#a855f7;"></div><div id="seg-sys" style="height:100%;width:0%;background:#facc15;transition:width 0.2s;"></div><div id="seg-photos" style="height:100%;width:0%;background:#22c55e;transition:width 0.2s;"></div></div><div id="set-storage-detail" style="font-size:10px;color:#94a3b8;">12.80 GB used of 32.0 GB</div><div id="set-storage-legend" style="display:grid;grid-template-columns:1fr 1fr;gap:3px 6px;font-size:9.5px;color:#cbd5e1;margin-top:1px;"></div><button type="button" onclick="clearAllPhotos()" style="margin-top:2px;background:rgba(239,68,68,0.85);color:#fff;border:none;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;">Clear Saved Photos</button></div></div>`);
$('set-bright-slider')?.addEventListener('input',e=>{phoneSettings.brightness=Number(e.target.value);saveSettings();applyPhoneSettingsUI();});
})();
const lowResCanvas=Object.assign(document.createElement('canvas'),{width:256,height:144}),lowResCtx=lowResCanvas.getContext('2d');lowResCtx.imageSmoothingEnabled=false;let viewfinderFrameSkip=0;
function syncCameraCanvasSize(){const cfg=CAMERA_RES_MODES[cameraResMode];if(lowResCanvas.width!==cfg.w||lowResCanvas.height!==cfg.h){lowResCanvas.width=cfg.w;lowResCanvas.height=cfg.h;lowResCtx.imageSmoothingEnabled=false;}return cfg;}
function drawViewfinderToLowRes(cfg){lowResCtx.save();if(cameraSelfieMode){lowResCtx.translate(cfg.w,0);lowResCtx.scale(-1,1);}lowResCtx.drawImage(canvas,0,0,cfg.w,cfg.h);lowResCtx.restore();}
function getPhoneStorageStats(){
const reservedBytes=Math.round(PHONE_MAX_BYTES*(OS_SHARE+APPS_SHARE)),dynamicCapBytes=PHONE_MAX_BYTES-reservedBytes;
const sysRealBytes=new Blob([localStorage.getItem(BADGES_STORAGE_KEY)||'{}',localStorage.getItem(SETTINGS_KEY)||'{}']).size;
const photosRealBytes=new Blob([localStorage.getItem(PHOTOS_KEY)||'[]']).size;
const totalRealUsed=Math.min(PHONE_MAX_BYTES,reservedBytes+sysRealBytes+photosRealBytes),leftRealBytes=Math.max(0,PHONE_MAX_BYTES-totalRealUsed);
const toGB=bytes=>(bytes/PHONE_MAX_BYTES)*DISPLAY_TOTAL_GB,toPct=bytes=>(bytes/PHONE_MAX_BYTES)*100;
return{leftRealBytes,dynamicCapBytes,sysRealBytes,photosRealBytes,osGB:DISPLAY_TOTAL_GB*OS_SHARE,appsGB:DISPLAY_TOTAL_GB*APPS_SHARE,sysGB:toGB(sysRealBytes),photosGB:toGB(photosRealBytes),usedGB:toGB(totalRealUsed),leftGB:toGB(leftRealBytes),sysPct:toPct(sysRealBytes),photosPct:toPct(photosRealBytes)};
}
function applyPhoneSettingsUI(){
if(dom.phoneBrightnessOverlay)dom.phoneBrightnessOverlay.style.opacity=((100-phoneSettings.brightness)/100*.72).toFixed(2);
if($('set-bright-val'))$('set-bright-val').textContent=`${phoneSettings.brightness}%`;
if($('set-bright-slider'))$('set-bright-slider').value=phoneSettings.brightness;
if($('set-sound-btn')){$('set-sound-btn').textContent=phoneSettings.sound?'ON':'OFF';$('set-sound-btn').style.background=phoneSettings.sound?'#22c55e':'#475569';}
const st=getPhoneStorageStats();
if($('set-storage-left'))$('set-storage-left').textContent=`${st.leftGB.toFixed(2)} GB free`;
if($('seg-sys'))$('seg-sys').style.width=`${st.sysPct.toFixed(2)}%`;
if($('seg-photos'))$('seg-photos').style.width=`${st.photosPct.toFixed(2)}%`;
if($('set-storage-detail'))$('set-storage-detail').textContent=`${st.usedGB.toFixed(2)} GB used of ${DISPLAY_TOTAL_GB.toFixed(1)} GB (${savedPhotos.length} photos)`;
if($('set-storage-legend'))$('set-storage-legend').innerHTML=`<span><b style="color:#38bdf8;">■</b> OS: ${st.osGB.toFixed(2)} GB</span><span><b style="color:#a855f7;">■</b> Apps: ${st.appsGB.toFixed(2)} GB</span><span><b style="color:#facc15;">■</b> Sys Data: ${st.sysGB.toFixed(2)} GB</span><span><b style="color:#22c55e;">■</b> Photos: ${st.photosGB.toFixed(2)} GB</span>`;
if($('cam-storage-mini'))$('cam-storage-mini').textContent=`${st.leftGB.toFixed(1)} GB`;
}
window.togglePhoneSound=()=>{phoneSettings.sound=!phoneSettings.sound;saveSettings();applyPhoneSettingsUI();if(phoneSettings.sound)playPhoneTone(740,.09);};
window.toggleCameraFlash=()=>{cameraFlashOn=!cameraFlashOn;const b=$('cam-flash-btn');if(b)Object.assign(b.style,{borderColor:cameraFlashOn?'#facc15':'rgba(148,163,184,0.3)',color:cameraFlashOn?'#fde047':'#e2e8f0'});};
window.toggleCameraFlip=()=>{cameraSelfieMode=!cameraSelfieMode;const b=$('cam-flip-btn');if(b)Object.assign(b.style,{borderColor:cameraSelfieMode?'#38bdf8':'rgba(148,163,184,0.3)',color:cameraSelfieMode?'#38bdf8':'#e2e8f0'});playPhoneTone(660,.06,'sine',.1);};
window.toggleCameraRes=()=>{cameraResMode=cameraResMode==='HD'?'4K':'HD';const cfg=syncCameraCanvasSize();if($('cam-app-title'))$('cam-app-title').textContent=`${cameraResMode} Cam`;if($('cam-res-badge'))$('cam-res-badge').textContent=cfg.badge;if($('cam-res-btn')){$('cam-res-btn').textContent=cameraResMode;Object.assign($('cam-res-btn').style,{color:cameraResMode==='4K'?'#facc15':'#38bdf8',borderColor:cameraResMode==='4K'?'rgba(250,204,21,0.55)':'rgba(56,189,248,0.45)'});}if($('cam-snap-btn'))$('cam-snap-btn').textContent=`📸 Snap ${cameraResMode}`;playPhoneTone(880,.06,'sine',.1);};
window.take144pPhoto=()=>getPhoneStorageStats().leftRealBytes<(cameraResMode==='4K'?14000:2500)?showStatusToast('Not enough phone storage left!','#ef4444'):(pendingPhotoCapture=true);
function capture144pFrame(){const cfg=syncCameraCanvasSize();drawViewfinderToLowRes(cfg);if(cameraFlashOn){lowResCtx.fillStyle='rgba(255,255,255,0.28)';lowResCtx.fillRect(0,0,cfg.w,cfg.h);}const dataUrl=lowResCanvas.toDataURL('image/jpeg',cfg.q);savedPhotos.unshift({dataUrl,day:currentDayNumber,time:dom.phoneTopTime?.textContent||'08:00 AM',weather:currentWeather,resLabel:cameraResMode,dims:`${cfg.w}×${cfg.h}`,selfie:cameraSelfieMode});if(!savePhotos()){savedPhotos.shift();return;}playPhoneTone(1046,.07,'triangle',.16);applyPhoneSettingsUI();renderPhotosUI();if($('cam-last-thumb')){$('cam-last-thumb').style.display='block';$('cam-last-thumb').innerHTML=`<img src="${dataUrl}" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated;">`;}showStatusToast(`📸 Saved ${cameraResMode}${cameraSelfieMode?' selfie':' photo'}!`,'#38bdf8');}
function renderPhotosUI(){if($('photos-count-text'))$('photos-count-text').textContent=`${savedPhotos.length}`;if(!$('photos-grid'))return;$('photos-grid').innerHTML=savedPhotos.length?savedPhotos.map((p,i)=>`<div onclick="openPhotoViewer(${i})" style="background:rgba(30,41,59,0.85);border:1px solid rgba(148,163,184,0.22);border-radius:9px;overflow:hidden;cursor:pointer;"><img src="${p.dataUrl}" alt="Photo ${i+1}" style="width:100%;height:64px;object-fit:cover;display:block;image-rendering:pixelated;"><div style="padding:3px 6px;font-size:9px;color:#cbd5e1;display:flex;justify-content:space-between;"><span>D${p.day} • ${p.resLabel||'HD'}</span><span>${p.time}</span></div></div>`).join(''):`<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:11px;padding:28px 8px;">No photos saved.<br>Open <b>Camera</b> to take one!</div>`;}
window.openPhotoViewer=idx=>{const p=savedPhotos[idx];if(!p)return;activePhotoIdx=idx;if($('photos-grid'))$('photos-grid').style.display='none';if($('photo-viewer'))$('photo-viewer').style.display='flex';if($('photo-viewer-img'))$('photo-viewer-img').src=p.dataUrl;if($('photo-viewer-meta'))$('photo-viewer-meta').textContent=`Day ${p.day} • ${p.time} • ${p.weather} (${p.dims||'256×144'} ${p.resLabel||'HD'}${p.selfie?' Selfie':''})`;};
window.closePhotoViewer=()=>{activePhotoIdx=-1;if($('photo-viewer'))$('photo-viewer').style.display='none';if($('photos-grid'))$('photos-grid').style.display='grid';};
window.deleteActivePhoto=()=>{if(activePhotoIdx>=0){savedPhotos.splice(activePhotoIdx,1);savePhotos();closePhotoViewer();renderPhotosUI();applyPhoneSettingsUI();}};
window.clearAllPhotos=()=>{savedPhotos=[];savePhotos();closePhotoViewer();renderPhotosUI();applyPhoneSettingsUI();showStatusToast('Cleared all saved photos','#f59e0b');};
function renderWalletUI(){if(!dom.walletBalanceText||!dom.walletTxList)return;dom.walletBalanceText.textContent=`$${player.balance.toFixed(2)}`;dom.walletTxList.innerHTML=walletTransactions.map(tx=>`<div class="wallet-tx-row"><span style="font-size:11px;color:#e2e8f0;line-height:1.25;">${tx.reason}</span><span style="font-size:11px;font-weight:700;color:${tx.amount>=0?'#34d399':'#f87171'};white-space:nowrap;">${tx.amount>=0?'+':'-'}$${Math.abs(tx.amount).toFixed(2)}</span></div>`).join('');}
function addWalletTransaction(amount,reason){player.balance=Math.max(0,Math.round((player.balance+amount)*100)/100);walletTransactions.unshift({reason,amount});if(walletTransactions.length>25)walletTransactions.pop();renderWalletUI();}
const COL_DAY=new THREE.Color(0x7dd3fc),COL_DUSK=new THREE.Color(0xf97316),COL_NIGHT=new THREE.Color(0x060b19),COL_DAWN=new THREE.Color(0xfb7185),COL_STORM=new THREE.Color(0x1e293b),COL_WHITE=new THREE.Color(0xffffff),skyTarget=new THREE.Color(),lightCol=new THREE.Color();
function renderWeatherUI(){if(!dom.weatherTemp)return;const temp=(currentPhaseName==='Day'?74:(currentPhaseName==='Night'?54:62))-(currentWeather==='Rain'?7:(currentWeather==='Thunder'?11:0)),icons={Clear:'☀️',Rain:'🌧️',Thunder:'⛈️'};dom.weatherTemp.textContent=`${temp}°F`;dom.weatherIcon.textContent=currentWeather==='Clear'?(currentPhaseName==='Night'?'🌙':'☀️'):icons[currentWeather];dom.weatherDesc.textContent=currentWeather==='Clear'?'Clear Sky':(currentWeather==='Rain'?'Steady Rain':'Thunderstorm');dom.weatherSky.textContent=currentWeather==='Clear'?'Clear':'Overcast';dom.weatherWind.textContent=currentWeather==='Thunder'?'24 mph NNW':'8 mph W';dom.forecastList.innerHTML=sevenDayForecast.map((e,i)=>`<div class="forecast-row"><span style="color:#e2e8f0;width:74px;">${i===0?'Today':`${WEEK_DAYS[(currentDayNumber+i)%7]} (D${currentDayNumber+i})`}</span><span>${icons[e.weather]} ${e.weather}</span><span style="font-weight:600;color:#38bdf8">${e.high}° / <span style="color:#94a3b8">${e.low}°</span></span></div>`).join('');}
let shadowRefreshSkip=0;
function updateDayNightCycle(dt){
if((cycleElapsed+=dt)>=TOTAL_CYCLE){cycleElapsed%=TOTAL_CYCLE;currentDayNumber++;sevenDayForecast.shift();const w=genWeather(),high=w==='Clear'?75:63;sevenDayForecast.push({weather:w,high,low:high-16});currentWeather=sevenDayForecast[0].weather;if(typeof setRainVisible==='function')setRainVisible(currentWeather!=='Clear');renderWeatherUI();}
let ang=0,sInt=1.15,aInt=.5,hrs=6,stars=0;
if(cycleElapsed<660){currentPhaseName="Day";const t=cycleElapsed/660;ang=t*Math.PI;hrs=6+t*12;skyTarget.copy(COL_DAY);lightCol.setHex(0xfffbeb);}
else if(cycleElapsed<720){currentPhaseName="Dusk";const t=(cycleElapsed-660)/60;ang=Math.PI+t*.18;hrs=18+t*1.5;skyTarget.lerpColors(COL_DUSK,COL_NIGHT,t);lightCol.setHex(0xfb923c);sInt=.4;aInt=.2;stars=t*.9;}
else if(cycleElapsed<1140){currentPhaseName="Night";const t=(cycleElapsed-720)/420;ang=Math.PI+.18+t*2.78;hrs=(19.5+t*9)%24;skyTarget.copy(COL_NIGHT);lightCol.setHex(0x3b82f6);sInt=.25;aInt=.14;stars=.95;}
else{currentPhaseName="Dawn";const t=(cycleElapsed-1140)/60;ang=6.1+t*.18;hrs=4.5+t*1.5;skyTarget.lerpColors(COL_NIGHT,COL_DAWN,t);lightCol.setHex(0xfb923c);sInt=.6;aInt=.3;stars=(1-t)*.9;}
let fogDensity=.011;if(currentWeather!=='Clear'){skyTarget.lerp(COL_STORM,.78);sInt*=.45;stars*=.1;fogDensity=.015;}if(lightningFlashIntensity>0)skyTarget.lerp(COL_WHITE,Math.min(1,lightningFlashIntensity*.6));
if(typeof updateSkyAndSunVisuals==='function')updateSkyAndSunVisuals({skyTarget,lightCol,sInt,aInt,stars,ang,isClear:currentWeather==='Clear',fogDensity,playerX:player.position.x,playerZ:player.position.z});
if(typeof renderer!=='undefined'&&renderer.shadowMap.enabled&&(++shadowRefreshSkip%4===0))renderer.shadowMap.needsUpdate=true;
const sec=Math.floor(hrs*3600);if(sec!==lastDisplayedSecond){lastDisplayedSecond=sec;const h24=Math.floor(hrs),m=Math.floor((hrs-h24)*60),tStr=`${String(h24%12||12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${h24>=12?'PM':'AM'}`;if(dom.phoneTopTime)dom.phoneTopTime.textContent=tStr;if(dom.appClockTime)dom.appClockTime.textContent=tStr;}
if(currentPhaseName!==lastPhaseName){lastPhaseName=currentPhaseName;if(dom.appClockPhase)dom.appClockPhase.textContent=`Day ${currentDayNumber} • ${currentPhaseName}`;renderWeatherUI();}
}
const flashLight=new THREE.SpotLight(0xfff9db,2.8,45,Math.PI/5.5,.35,2),flashTarget=new THREE.Object3D();flashLight.castShadow=false;flashLight.position.set(.25,-.2,-.2);flashTarget.position.set(0,0,-10);flashLight.target=flashTarget;scene.add(camera);
function selectHotbarSlot(i){if(i>=0&&i<HOTBAR_SIZE){selectedSlot=i;togglePhone(getHeldItem()?.type==='phone');renderHotbarUI();}}
function toggleFlashlight(){flashlightOn=!flashlightOn;if(flashlightOn)camera.add(flashLight,flashTarget);else camera.remove(flashLight,flashTarget);renderHotbarUI();}
function togglePhone(f){phoneOpen=typeof f==='boolean'?f:!phoneOpen;if(phoneOpen&&vendingOpen)closeVendingModal();if(dom.phoneModal)dom.phoneModal.style.display=phoneOpen?'flex':'none';if(phoneOpen)applyPhoneSettingsUI();renderHotbarUI();}
function activateHeldItem(){const held=getHeldItem();if(!held)return;({flashlight:toggleFlashlight,phone:togglePhone,medkit:useMedkit,bandaid:useBandaid,spite:useSpite,water:useWaterBottle,bignac:useBigNac,chips:useChips,pregtest:usePregnancyTest,card:()=>{togglePhone(true);window.openApp('wallet');}})[held.type]?.();}
slots.forEach((el,idx)=>{const busy=()=>carEvent.active||rebirthAnim.active||lightningAnim.active||player.isDead;el.addEventListener('mousedown',e=>{if(e.button===0&&!busy()){e.stopPropagation();beginHotbarDrag(idx,e.clientX,e.clientY);}});el.addEventListener('touchstart',e=>{if(!busy()&&e.touches.length)beginHotbarDrag(idx,e.touches[0].clientX,e.touches[0].clientY);},{passive:true});el.addEventListener('click',()=>{if(suppressSlotClick){suppressSlotClick=false;return;}if(!busy())selectedSlot===idx?activateHeldItem():selectHotbarSlot(idx);});});
window.openApp=n=>{if(dom.phoneHome)dom.phoneHome.style.display='none';document.querySelectorAll('.app-view').forEach(v=>v.style.display='none');if($(`app-${n}`))$(`app-${n}`).style.display='flex';if(n==='wallet')renderWalletUI();if(n==='badges')renderBadgesUI();if(n==='photos'){closePhotoViewer();renderPhotosUI();}if(n==='settings'||n==='camera')applyPhoneSettingsUI();};
window.goHome=()=>{document.querySelectorAll('.app-view').forEach(v=>v.style.display='none');if(dom.phoneHome)dom.phoneHome.style.display='grid';};
const player={position:new THREE.Vector3(-8,1.66,0),velocity:new THREE.Vector3(),yaw:0,pitch:0,radius:.38,standingHeight:1.66,crouchHeight:.98,currentHeight:1.66,groundY:0,isGrounded:true,isCrouching:false,health:100,maxHealth:100,stamina:100,maxStamina:100,hunger:100,maxHunger:100,thirst:100,maxThirst:100,staminaRegenDelay:0,bleeding:false,bleedRemaining:0,bleedTotal:45,bleedCause:null,kidneyRemoved:false,isDead:false,activeBandaidTimer:0,damageFlash:0,balance:20};
function triggerPlayerDeath(cause=null){if(player.isDead)return;if(cause==='depression')unlockBadge('depression');else if(player.kidneyRemoved)unlockBadge('botched_operation');else if(cause==='car'||player.bleedCause==='car')unlockBadge('crashed');Object.assign(player,{health:0,isDead:true,bleeding:false,bleedCause:null,activeBandaidTimer:0});directStrikeState.pending=false;ozoneWarningEl.style.display='none';closeVendingModal();if(dom.interactPrompt)dom.interactPrompt.style.display='none';if(dom.bleedWarning)dom.bleedWarning.style.display='none';if(dom.redVignette)dom.redVignette.style.opacity='.85';if(dom.eyelidTop&&dom.eyelidBottom)dom.eyelidTop.style.height=dom.eyelidBottom.style.height='50vh';if(dom.deathScreen)dom.deathScreen.style.display='flex';}
const rebirthAnim={active:false,timer:0,duration:2.3,burstSpawned:false,camPos:new THREE.Vector3(),camLook:new THREE.Vector3()};
window.rebirthPlayer=()=>{Object.assign(player,{health:100,stamina:100,hunger:100,thirst:100,staminaRegenDelay:0,bleeding:false,bleedRemaining:0,bleedTotal:45,bleedCause:null,kidneyRemoved:false,isDead:false,activeBandaidTimer:0,damageFlash:0,isCrouching:false,yaw:Math.PI,pitch:0});player.position.set(_gravePos.x,1.66,_gravePos.z+.15);player.velocity.set(0,0,0);initDefaultInventory();selectHotbarSlot(0);closeVendingModal();if(dom.bleedWarning)dom.bleedWarning.style.display='none';if(dom.deathScreen)dom.deathScreen.style.display='none';if(dom.redVignette)dom.redVignette.style.opacity='0';endCarEvent();lightningAnim.active=false;Object.assign(rebirthAnim,{active:true,timer:0,burstSpawned:false});setLayerRec(rig.pelvis,0);setLayerRec(rig.headGroup,0);rig.headGroup.visible=true;};
function updateRebirthAnimation(dt){if(!rebirthAnim.active)return;rebirthAnim.timer+=dt;const t=rebirthAnim.timer,openF=Math.max(0,1-t/.65);if(dom.eyelidTop&&dom.eyelidBottom)dom.eyelidTop.style.height=dom.eyelidBottom.style.height=`${openF*50}vh`;rebirthAnim.camPos.set(_gravePos.x-3.6,2.35,_gravePos.z+3.8);rebirthAnim.camLook.set(_gravePos.x,.95,_gravePos.z-.1);camera.position.lerp(rebirthAnim.camPos,Math.min(1,10*dt));camera.lookAt(rebirthAnim.camLook);if(t>=1.35){if(!rebirthAnim.burstSpawned){rebirthAnim.burstSpawned=true;if(typeof spawnDirtBurst==='function')spawnDirtBurst();}player.position.z=THREE.MathUtils.lerp(_gravePos.z+.15,_gravePos.z+1.55,Math.min(1,(t-1.35)/.95));}if(t>=rebirthAnim.duration){rebirthAnim.active=false;if(dom.eyelidTop&&dom.eyelidBottom)dom.eyelidTop.style.height=dom.eyelidBottom.style.height='0vh';rig.headGroup.visible=false;setLayerRec(rig.headGroup,1);lastBodyLayer=-1;lastHeadVisible=false;}}
const carEvent={active:false,phase:'none',progress:22,carZ:-45,laneX:0,dodgeSide:1,dodgeStartX:0,dodgeTargetX:6,animTimer:0,cooldown:0,camPos:new THREE.Vector3(),camLook:new THREE.Vector3()},isOnCrosswalk=z=>_crosswalkZ.some(cz=>Math.abs(z-cz)<=_crosswalkHalfDepth);
function triggerCarEvent(){const side=player.position.x>=0?1:-1;Object.assign(carEvent,{active:true,phase:'qte',progress:24,laneX:player.position.x,carZ:player.position.z-46,dodgeSide:side,dodgeStartX:player.position.x,dodgeTargetX:side*6,animTimer:0});if(typeof spawnCarOnRoad==='function')spawnCarOnRoad(carEvent.laneX,carEvent.carZ);if(phoneOpen)togglePhone(false);closeVendingModal();player.isCrouching=false;setLayerRec(rig.pelvis,0);setLayerRec(rig.headGroup,0);rig.headGroup.visible=true;if(dom.qteOverlay)dom.qteOverlay.style.display='flex';if(dom.qteProgressFill)dom.qteProgressFill.style.width='24%';}
function mashQTE(){if(!carEvent.active||carEvent.phase!=='qte')return;carEvent.progress=Math.min(100,carEvent.progress+15);if(dom.qteProgressFill)dom.qteProgressFill.style.width=`${carEvent.progress}%`;if(carEvent.progress>=100){unlockBadge('frequent_flyer');carEvent.phase='dodge_anim';carEvent.animTimer=0;if(dom.qteOverlay)dom.qteOverlay.style.display='none';}}
$('qte-mash-btn')?.addEventListener('mousedown',e=>{e.stopPropagation();mashQTE();});$('qte-mash-btn')?.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();mashQTE();});
function endCarEvent(){Object.assign(carEvent,{active:false,phase:'none',cooldown:3});if(typeof hideCarOnRoad==='function')hideCarOnRoad();if(!rebirthAnim.active&&!lightningAnim.active){rig.headGroup.visible=false;setLayerRec(rig.headGroup,1);lastBodyLayer=-1;lastHeadVisible=false;}}
function updateCarEvent(dt){if(carEvent.cooldown>0)carEvent.cooldown-=dt;if(!carEvent.active){if(!player.isDead&&!rebirthAnim.active&&!lightningAnim.active&&carEvent.cooldown<=0&&Math.abs(player.position.x)<4.4&&!isOnCrosswalk(player.position.z))triggerCarEvent();return;}const p=player.position;carEvent.camPos.set(p.x+carEvent.dodgeSide*6.5,3.2,p.z+5.5);carEvent.camLook.set(p.x*.5,1.1,p.z-2);camera.position.lerp(carEvent.camPos,Math.min(1,10*dt));camera.lookAt(carEvent.camLook);if(carEvent.phase==='qte'){carEvent.carZ+=30*dt;if(typeof updateCarPosition==='function')updateCarPosition(carEvent.laneX,carEvent.carZ);carEvent.progress=Math.max(0,carEvent.progress-22*dt);if(dom.qteProgressFill)dom.qteProgressFill.style.width=`${carEvent.progress}%`;if(carEvent.carZ>=p.z-2.2){carEvent.phase='hit_anim';carEvent.animTimer=0;if(dom.qteOverlay)dom.qteOverlay.style.display='none';Object.assign(player,{health:Math.max(5,player.health-30),bleeding:true,bleedCause:'car',bleedTotal:45,bleedRemaining:45,damageFlash:1});}}else if(carEvent.phase==='dodge_anim'){const t=Math.min(1,(carEvent.animTimer+=dt)/.85);p.x=THREE.MathUtils.lerp(carEvent.dodgeStartX,carEvent.dodgeTargetX,t);p.y=Math.sin(t*Math.PI)*1.1+player.standingHeight;carEvent.carZ+=46*dt;if(typeof updateCarPosition==='function')updateCarPosition(carEvent.laneX,carEvent.carZ);if(t>=1){p.y=.14+player.standingHeight;endCarEvent();}}else if(carEvent.phase==='hit_anim'){const t=Math.min(1,(carEvent.animTimer+=dt)/1.1);p.x=THREE.MathUtils.lerp(carEvent.dodgeStartX,carEvent.dodgeSide*6.8,t);p.z+=4.5*dt;carEvent.carZ+=44*dt;if(typeof updateCarPosition==='function')updateCarPosition(carEvent.laneX,carEvent.carZ);if(t>=1){p.y=.14+player.standingHeight;endCarEvent();}}}
function useMedkit(){if(getHeldItem()?.type!=='medkit')return;unlockBadge('certified_doctor');if(player.bleeding&&!player.kidneyRemoved&&player.bleedRemaining<5)unlockBadge('clutch');player.health=Math.min(player.maxHealth,player.health+20);consumeItemAtSlot(selectedSlot,1);player.damageFlash=0;if(!player.kidneyRemoved){Object.assign(player,{bleeding:false,bleedCause:null,bleedRemaining:0});if(dom.bleedWarning)dom.bleedWarning.style.display='none';if(dom.redVignette)dom.redVignette.style.opacity='0';if(dom.eyelidTop&&dom.eyelidBottom)dom.eyelidTop.style.height=dom.eyelidBottom.style.height='0vh';}}
function useBandaid(){const held=getHeldItem();if(held?.type!=='bandaid'||held.count<=0)return;unlockBadge('certified_doctor');const wasUnder5=player.bleeding&&!player.kidneyRemoved&&player.bleedRemaining<5;consumeItemAtSlot(selectedSlot,1);if(player.bleeding&&!player.kidneyRemoved){player.bleedRemaining+=2;if(wasUnder5&&player.bleedRemaining>=5)unlockBadge('clutch');}else if(!player.bleeding)player.health=Math.min(player.maxHealth,player.health+5);player.activeBandaidTimer=60;Object.assign(bandaidApplyAnim,{active:true,timer:0});}
const useConsumable=(type,fn)=>{const held=getHeldItem();if(held?.type===type&&held.count>0){consumeItemAtSlot(selectedSlot,1);fn();}},useSpite=()=>useConsumable('spite',()=>{player.thirst=Math.min(player.maxThirst,player.thirst+30);player.stamina=Math.min(player.maxStamina,player.stamina+5);showStatusToast('Drank Spite (+30 Thirst, +5 Stamina)','#22c55e');}),useWaterBottle=()=>useConsumable('water',()=>{player.thirst=Math.min(player.maxThirst,player.thirst+45);showStatusToast('Drank Water Bottle (+45 Thirst)','#38bdf8');}),useBigNac=()=>useConsumable('bignac',()=>{player.hunger=Math.min(player.maxHunger,player.hunger+45);player.health=Math.min(player.maxHealth,player.health+10);showStatusToast('Ate Big Nac (+45 Hunger, +10 HP)','#f59e0b');}),useChips=()=>useConsumable('chips',()=>{player.hunger=Math.min(player.maxHunger,player.hunger+20);player.thirst=Math.max(0,player.thirst-5);showStatusToast('Ate Chips (+20 Hunger, -5 Thirst)','#f59e0b');}),usePregnancyTest=()=>useConsumable('pregtest',()=>{unlockBadge('false_alarm');showStatusToast('🧪 Pregnancy Test Result: NEGATIVE (1 Line)','#f472b6');});
const HUD_BARS=[['health','maxHealth'],['stamina','maxStamina'],['hunger','maxHunger'],['thirst','maxThirst']];
let lastPromptText=null,lastHudCache={};
function updateVitalsAndProps(dt){
if(!player.isDead&&!rebirthAnim.active){player.hunger=Math.max(0,player.hunger-.12*dt);player.thirst=Math.max(0,player.thirst-.18*dt);if((player.hunger<=0||player.thirst<=0)&&(player.health=Math.max(0,player.health-1.2*dt))<=0)return triggerPlayerDeath('starvation');}
if(player.activeBandaidTimer>0&&!player.isDead&&(player.activeBandaidTimer-=dt)<=0){player.activeBandaidTimer=0;if(typeof spawnDroppedBandaid==='function')spawnDroppedBandaid(player.position.x,player.position.z);if(!player.bleeding)player.health=Math.min(player.maxHealth,player.health+5);}
let prompt=null;const distSqTo=(x,z)=>{const dx=player.position.x-x,dz=player.position.z-z;return dx*dx+dz*dz;};
if(!carEvent.active&&!rebirthAnim.active&&!lightningAnim.active&&!player.isDead&&!vendingOpen){
if(maintSystem.workerGroup.visible&&maintSystem.offeredMoney&&!maintSystem.tipCollected&&distSqTo(maintSystem.workerGroup.position.x,maintSystem.workerGroup.position.z)<11.56)prompt='Press [E] to Accept $1.00 Tip from Utility Worker';
else if(distSqTo(_vendingPos.x,_vendingPos.z)<5.76)prompt='Press [E] to Use Vending Machine';
else if((player.bleeding||player.health<=15)&&distSqTo(_gravePos.x,_gravePos.z)<6.76)prompt='Press [E] to End Yourself Early';
else if(typeof usedBandaids!=='undefined'&&usedBandaids.some(b=>distSqTo(b.position.x,b.position.z)<3.61))prompt='Press [E] to Pick Up Used Bandaid';
else if(_trashCans.some(c=>distSqTo(c.x,c.z)<4.41)){const tc=getTotalItemCount('trash');if(tc>0)prompt=`Press [E] to Throw Away Used Bandaids (${tc}) (+$${(tc*.25).toFixed(2)})`;else if(!player.kidneyRemoved&&isHoldingNothing())prompt='Press [E] to Throw Away Your Own Kidney (Uncurable)';}
}
if(dom.interactPrompt&&prompt!==lastPromptText){lastPromptText=prompt;dom.interactPrompt.textContent=prompt||'';dom.interactPrompt.style.display=prompt?'block':'none';}
if(player.damageFlash>0)player.damageFlash=Math.max(0,player.damageFlash-dt*1.4);
if(player.bleeding&&!player.isDead){player.bleedRemaining=Math.max(0,player.bleedRemaining-dt);player.health=Math.max(0,player.health-(player.health/Math.max(.1,player.bleedRemaining))*dt);if(dom.bleedWarning)dom.bleedWarning.style.display='block';if(dom.bleedTimer)dom.bleedTimer.textContent=`${player.bleedRemaining.toFixed(1)}s`;const urgency=1-Math.min(1,player.bleedRemaining/player.bleedTotal),pulse=(Math.sin(clock.elapsedTime*(4+urgency*10))*.5+.5)*.25;if(dom.redVignette)dom.redVignette.style.opacity=Math.min(1,.28+urgency*.55+pulse+player.damageFlash*.4).toFixed(3);if(dom.eyelidTop&&dom.eyelidBottom){const barVh=player.bleedRemaining<=5?Math.min(50,(1-player.bleedRemaining/5)*50):0;dom.eyelidTop.style.height=dom.eyelidBottom.style.height=`${barVh.toFixed(1)}vh`;}if(player.health<=0||player.bleedRemaining<=0)triggerPlayerDeath(player.bleedCause);}
else if(!rebirthAnim.active&&!player.isDead){if(dom.bleedWarning&&dom.bleedWarning.style.display!=='none')dom.bleedWarning.style.display='none';if(dom.redVignette)dom.redVignette.style.opacity=player.damageFlash.toFixed(3);if(dom.eyelidTop&&dom.eyelidBottom&&dom.eyelidTop.style.height!=='0vh')dom.eyelidTop.style.height=dom.eyelidBottom.style.height='0vh';}
HUD_BARS.forEach(([k,m])=>{const val=Math.ceil(player[k]);if(lastHudCache[k]!==val){lastHudCache[k]=val;if(dom[`${k}Fill`])dom[`${k}Fill`].style.width=`${(player[k]/player[m])*100}%`;if(dom[`${k}Text`])dom[`${k}Text`].textContent=val;}});
}
const keys={},forwardVec=new THREE.Vector3(),rightVec=new THREE.Vector3(),moveDirVec=new THREE.Vector3();
function handleInteract(){
if(carEvent.active||rebirthAnim.active||lightningAnim.active||player.isDead)return;if(vendingOpen)return closeVendingModal();const distTo=(x,z)=>Math.hypot(player.position.x-x,player.position.z-z);
if(maintSystem.workerGroup.visible&&maintSystem.offeredMoney&&!maintSystem.tipCollected&&distTo(maintSystem.workerGroup.position.x,maintSystem.workerGroup.position.z)<3.4){maintSystem.tipCollected=true;addWalletTransaction(1,'Utility worker tip');showStatusToast('👷 Utility worker handed you $1.00!','#facc15');playPhoneTone(987,.1,'triangle',.16);return;}
if(distTo(_vendingPos.x,_vendingPos.z)<2.4)return openVendingModal();if((player.bleeding||player.health<=15)&&distTo(_gravePos.x,_gravePos.z)<2.6)return triggerPlayerDeath('depression');
if(typeof usedBandaids!=='undefined'){for(let i=usedBandaids.length-1;i>=0;i--){if(distTo(usedBandaids[i].position.x,usedBandaids[i].position.z)<1.9){const slotIdx=addItemToInventory('trash',1);if(slotIdx!==false){scene.remove(usedBandaids[i]);usedBandaids.splice(i,1);selectHotbarSlot(slotIdx);}return;}}}
if(_trashCans.some(c=>distTo(c.x,c.z)<2.1)){const tc=getTotalItemCount('trash');if(tc>0){unlockBadge('good_pedestrian');for(let b=0;b<tc;b++)addWalletTransaction(.25,'picking up and not littering');removeItemsByType('trash',tc);return;}if(!player.kidneyRemoved&&isHoldingNothing()){Object.assign(player,{kidneyRemoved:true,health:Math.max(1,player.health-30),bleeding:true,bleedCause:'kidney',bleedTotal:8,bleedRemaining:8,damageFlash:1});return;}}
activateHeldItem();
}
const tryJump=()=>{if(!vendingOpen&&player.isGrounded&&player.stamina>=12){player.velocity.y=7.8;player.isGrounded=false;player.isCrouching=false;player.stamina=Math.max(0,player.stamina-12);player.staminaRegenDelay=.2;}};
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&vendingOpen)return closeVendingModal();if(carEvent.active){if(e.code==='Space'&&!e.repeat)mashQTE();return;}if(rebirthAnim.active||lightningAnim.active||player.isDead)return;keys[e.code]=true;if(e.code.startsWith('Digit')){const d=parseInt(e.code.slice(5),10);selectHotbarSlot(d===0?9:d-1);}if(e.code==='KeyC'&&!e.repeat&&!vendingOpen)player.isCrouching=!player.isCrouching;if(e.code==='Space')tryJump();if(e.code==='KeyE'&&!e.repeat)handleInteract();});
window.addEventListener('keyup',e=>keys[e.code]=false);
let isDragging=false,prevMouse={x:0,y:0};
canvas.addEventListener('mousedown',e=>{if(!carEvent.active&&!rebirthAnim.active&&!lightningAnim.active&&!player.isDead&&!vendingOpen){isDragging=true;prevMouse={x:e.clientX,y:e.clientY};}});
window.addEventListener('mouseup',()=>isDragging=false);
window.addEventListener('mousemove',e=>{if(!isDragging||carEvent.active||rebirthAnim.active||lightningAnim.active||player.isDead||vendingOpen)return;player.yaw-=(e.clientX-prevMouse.x)*.004;player.pitch=THREE.MathUtils.clamp(player.pitch-(e.clientY-prevMouse.y)*.004,-Math.PI/2.1,Math.PI/2.1);prevMouse={x:e.clientX,y:e.clientY};});
document.querySelectorAll('.t-btn').forEach(btn=>{const code=btn.getAttribute('data-key');btn.addEventListener('touchstart',e=>{e.preventDefault();if(carEvent.active){if(code==='Space')mashQTE();return;}if(rebirthAnim.active||lightningAnim.active||player.isDead)return;keys[code]=true;if(code==='KeyC'&&!vendingOpen)player.isCrouching=!player.isCrouching;if(code==='Space')tryJump();if(code==='KeyE')handleInteract();});btn.addEventListener('touchend',e=>{e.preventDefault();keys[code]=false;});});
window.addEventListener('resize',()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.setSize(window.innerWidth,window.innerHeight);});
function resolveWorldCollisions(){const r=player.radius,rSq=r*r,feetY=player.position.y-player.currentHeight;let highest=(Math.abs(player.position.x)>=4.5&&Math.abs(player.position.x)<=6.9)?.14:0;if(typeof colliders!=='undefined'){for(let i=0;i<colliders.length;i++){const b=colliders[i];if(player.position.x+r<b.minX||player.position.x-r>b.maxX||player.position.z+r<b.minZ||player.position.z-r>b.maxZ)continue;const cx=THREE.MathUtils.clamp(player.position.x,b.minX,b.maxX),cz=THREE.MathUtils.clamp(player.position.z,b.minZ,b.maxZ),dx=player.position.x-cx,dz=player.position.z-cz,dSq=dx*dx+dz*dz;if(dSq<rSq){if(feetY>=b.maxY-.25&&player.velocity.y<=0)highest=Math.max(highest,b.maxY);else if(feetY<b.maxY-.25){const dist=Math.sqrt(dSq);if(dist>.0001){player.position.x+=(dx/dist)*(r-dist);player.position.z+=(dz/dist)*(r-dist);}else player.position.z+=r;}}}}player.groundY=highest;}
const clock=new THREE.Clock(),MAX_BOUND=_halfBorder-.6,origCamPos=new THREE.Vector3(),origCamRot=new THREE.Euler(),bobState={phase:0,weight:0};
let lastFootstepBeat=0;
function animate(){
requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.1);
updateWeatherEffects(dt);updateMaintenanceSystem(dt);updateDayNightCycle(dt);updateVitalsAndProps(dt);updateCarEvent(dt);updateRebirthAnimation(dt);updateLightningAnimation(dt);if(typeof updateDirtClods==='function')updateDirtClods(dt);
let horizSpeed=0,isRunning=false;
if(!carEvent.active&&!rebirthAnim.active&&!lightningAnim.active&&!player.isDead&&!vendingOpen){
if(keys['ArrowLeft'])player.yaw+=2*dt;if(keys['ArrowRight'])player.yaw-=2*dt;if(keys['ArrowUp'])player.pitch+=2*dt;if(keys['ArrowDown'])player.pitch-=2*dt;
player.pitch=THREE.MathUtils.clamp(player.pitch,-Math.PI/2.1,Math.PI/2.1);
const wantsRun=!!(keys['ShiftLeft']||keys['ShiftRight'])&&!player.isCrouching,sinY=Math.sin(player.yaw),cosY=Math.cos(player.yaw);forwardVec.set(-sinY,0,-cosY);rightVec.set(cosY,0,-sinY);moveDirVec.set(0,0,0);
if(keys['KeyW'])moveDirVec.add(forwardVec);if(keys['KeyS'])moveDirVec.sub(forwardVec);if(keys['KeyD'])moveDirVec.add(rightVec);if(keys['KeyA'])moveDirVec.sub(rightVec);
const isMoving=moveDirVec.lengthSq()>0;isRunning=wantsRun&&isMoving&&player.stamina>1;const moveSpeed=player.isCrouching?4:(isRunning?12.5:7);
if(isMoving){moveDirVec.normalize();player.position.x+=moveDirVec.x*moveSpeed*dt;player.position.z+=moveDirVec.z*moveSpeed*dt;horizSpeed=moveSpeed;}
// Replace these two lines in animate():
// player.position.x=THREE.MathUtils.clamp(player.position.x,-MAX_BOUND,MAX_BOUND);
// player.position.z=THREE.MathUtils.clamp(player.position.z,-MAX_BOUND,MAX_BOUND);

// With this corridor-aware boundary check:
const ROAD_WALK_MAX_X = 6.9 - player.radius; // 6.52 (outer edge of both sidewalks)
const EXTENDED_MAX_Z = _halfBorder + 200 - 0.6; // 239.4 (200 units past the 40 border)

if (Math.abs(player.position.z) > MAX_BOUND) {
  // Past Z = ±39.4: keep player inside the road + sidewalk corridor, and cap Z at ±239.4
  player.position.x = THREE.MathUtils.clamp(player.position.x, -ROAD_WALK_MAX_X, ROAD_WALK_MAX_X);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -EXTENDED_MAX_Z, EXTENDED_MAX_Z);
} else {
  // Inside main 80x80 platform: normal ±39.4 X limit, and allow walking onto the Z corridor if within road/sidewalk width
  player.position.x = THREE.MathUtils.clamp(player.position.x, -MAX_BOUND, MAX_BOUND);
  if (Math.abs(player.position.x) > ROAD_WALK_MAX_X) {
    player.position.z = THREE.MathUtils.clamp(player.position.z, -MAX_BOUND, MAX_BOUND);
  }
}

player.currentHeight=THREE.MathUtils.lerp(player.currentHeight,player.isCrouching?player.crouchHeight:player.standingHeight,12*dt);player.velocity.y-=20*dt;player.position.y+=player.velocity.y*dt;
const floor=player.groundY+player.currentHeight;if(player.position.y<=floor){player.position.y=floor;player.velocity.y=0;player.isGrounded=true;}else player.isGrounded=false;
if(isRunning){player.stamina=Math.max(0,player.stamina-22*dt);player.staminaRegenDelay=.2;}else if(!player.isGrounded)player.staminaRegenDelay=Math.max(player.staminaRegenDelay,.2);else if(!wantsRun){if(player.staminaRegenDelay>0)player.staminaRegenDelay=Math.max(0,player.staminaRegenDelay-dt);else player.stamina=Math.min(player.maxStamina,player.stamina+16*dt);}
const activeBob=isMoving&&player.isGrounded;bobState.weight=THREE.MathUtils.lerp(bobState.weight,activeBob?1:0,Math.min(1,12*dt));if(activeBob)bobState.phase+=dt*(isRunning?14.5:(player.isCrouching?6.5:9));else if(bobState.weight<.02)bobState.phase=0;
const footstepBeat=Math.floor(bobState.phase/Math.PI);
if(activeBob&&footstepBeat!==lastFootstepBeat){
  playFootstepSound('concrete',isRunning);
}
lastFootstepBeat=footstepBeat;
const bobAmp=(isRunning?.075:(player.isCrouching?.022:.042))*bobState.weight,bobY=Math.abs(Math.sin(bobState.phase))*bobAmp,bobSide=Math.cos(bobState.phase)*bobAmp*.65;
camera.rotation.set(player.pitch+Math.sin(bobState.phase*2)*bobAmp*.12,player.yaw,Math.cos(bobState.phase)*bobAmp*.18,'YXZ');
camera.position.set(player.position.x-sinY*.14+cosY*bobSide,player.position.y+bobY,player.position.z-cosY*.14-sinY*bobSide);
}
updatePlayerRigAnimation(dt,horizSpeed,isRunning,player.isCrouching,player.isGrounded);if(typeof updateClouds==='function')updateClouds(dt,currentWeather==='Thunder'?3.2:(currentWeather==='Rain'?2:1));
const isCameraViewOpen=phoneOpen&&$('app-camera')?.style.display==='flex',shouldUpdateViewfinder=isCameraViewOpen&&(++viewfinderFrameSkip%6===0);
if((pendingPhotoCapture||shouldUpdateViewfinder)&&cameraSelfieMode){
origCamPos.copy(camera.position);origCamRot.copy(camera.rotation);
const sinY=Math.sin(player.yaw),cosY=Math.cos(player.yaw);
camera.position.set(player.position.x-sinY*.85+cosY*.28,player.position.y-.05,player.position.z-cosY*.85-sinY*.28);
camera.lookAt(player.position.x,player.position.y-.12,player.position.z);
renderer.render(scene,camera);
const cfg=syncCameraCanvasSize();
if(pendingPhotoCapture){pendingPhotoCapture=false;capture144pFrame();}
if(shouldUpdateViewfinder){drawViewfinderToLowRes(cfg);const pv=$('cam-live-preview');if(pv)pv.src=lowResCanvas.toDataURL('image/jpeg',.35);}
camera.position.copy(origCamPos);camera.rotation.copy(origCamRot);
renderer.render(scene,camera);
}else{
renderer.render(scene,camera);
if(pendingPhotoCapture||shouldUpdateViewfinder){const cfg=syncCameraCanvasSize();if(pendingPhotoCapture){pendingPhotoCapture=false;capture144pFrame();}if(shouldUpdateViewfinder){drawViewfinderToLowRes(cfg);const pv=$('cam-live-preview');if(pv)pv.src=lowResCanvas.toDataURL('image/jpeg',.35);}}
}
}
// Complete standalone multiplayer block
/* Multiplayer avatar, onboarding, and remote-event improvements. Loaded after script.js. */
(function installWorld3DMultiplayerEnhancements() {
  'use strict';

  const $ = id => document.getElementById(id);
  const state = {
    name: MPAPI?.getUsername?.() || 'Player',
    color: '#0284c7',
    lastHealth: null,
    lastSentHealth: null,
    syncTimer: null,
    syncBusy: false,
    remotes: new Map(),
    lastRoadEvent: 0
  };
  const safeColor = value => /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : '#0284c7';
  const cleanName = value => String(value || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'Player';
  const nowMs = () => performance.now();
  const clamp01 = value => Math.max(0, Math.min(1, value));
  const lerp = (a, b, t) => a + (b - a) * t;

  function setLocalClothingColor(color) {
    state.color = safeColor(color);
    if (typeof rig === 'undefined' || !rig.root) return;
    rig.root.traverse(object => {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => {
        if (!material?.color) return;
        const hex = material.color.getHex();
        if (hex === 0x0284c7 || hex === 0x0369a1) {
          material.color.set(state.color);
          material.needsUpdate = true;
        }
      });
    });
  }

  // Add a visible name and clothing picker to the existing start screen while
  // retaining its account controls and handlers.
  const overlay = Array.from(document.body.children).find(element =>
    element.style?.zIndex === '100000' && element.querySelector('#mp-singleplayer')
  );
  if (overlay) {
    const nameInput = $('mp-username');
    const modeSelect = $('mp-mode-select');
    const accountBox = $('mp-account');
    if (nameInput && modeSelect) {
      nameInput.placeholder = 'Player name';
      nameInput.value = localStorage.getItem('sandbox3d_mp_name') || '';
      Object.assign(nameInput.style, {
        boxSizing: 'border-box', width: '100%', padding: '10px', marginBottom: '8px',
        border: '1px solid #475569', borderRadius: '8px', background: '#0f172a', color: 'white'
      });
      modeSelect.parentElement.insertBefore(nameInput, modeSelect);
    }
    if (accountBox) {
      const colorLabel = document.createElement('label');
      colorLabel.htmlFor = 'mp-clothing-color';
      colorLabel.textContent = 'Clothing color';
      Object.assign(colorLabel.style, { display: 'block', margin: '4px 0', color: '#cbd5e1', fontSize: '12px' });
      const colorInput = document.createElement('input');
      colorInput.id = 'mp-clothing-color';
      colorInput.type = 'color';
      colorInput.value = localStorage.getItem('sandbox3d_mp_color') || '#0284c7';
      Object.assign(colorInput.style, { width: '100%', height: '38px', marginBottom: '6px', border: '1px solid #475569', borderRadius: '8px', background: '#0f172a' });
      accountBox.insertBefore(colorInput, accountBox.firstChild);
      accountBox.insertBefore(colorLabel, colorInput);
    }
    overlay.querySelector('div[style*="width:min(420px"]')?.style.setProperty('max-height', '92vh');
    overlay.querySelector('div[style*="width:min(420px"]')?.style.setProperty('overflow-y', 'auto');

    const applyProfile = () => {
      state.name = cleanName($('mp-username')?.value || state.name);
      state.color = safeColor($('mp-clothing-color')?.value || state.color);
      try {
        localStorage.setItem('sandbox3d_mp_name', state.name);
        localStorage.setItem('sandbox3d_mp_color', state.color);
      } catch (_) {}
      if (typeof MPAPI !== 'undefined') MPAPI.setUsername(state.name);
      setLocalClothingColor(state.color);
      // Spawn from a short fall onto the normal world floor.
      if (typeof player !== 'undefined') {
        player.position.y = (player.groundY || 0) + player.currentHeight + 8;
        player.velocity.y = 0;
        player.isGrounded = false;
      }
    };
    $('mp-singleplayer')?.addEventListener('click', applyProfile, true);
    $('mp-account-submit')?.addEventListener('click', applyProfile, true);
    $('mp-clothing-color')?.addEventListener('input', event => setLocalClothingColor(event.target.value));
  }

  // Include the selected outfit color in encrypted account profiles, and load
  // it back after successful decryption. Passwords remain handled by API.js.
  if (typeof window.createEncryptedAccount === 'function') {
    const createAccount = window.createEncryptedAccount;
    window.createEncryptedAccount = (name, password, profile = {}) =>
      createAccount(name, password, { ...profile, clothingColor: safeColor($('mp-clothing-color')?.value || state.color) });
  }
  if (typeof window.loadEncryptedAccount === 'function') {
    const loadAccount = window.loadEncryptedAccount;
    window.loadEncryptedAccount = async (name, password) => {
      const account = await loadAccount(name, password);
      if (account?.clothingColor) {
        state.color = safeColor(account.clothingColor);
        try { localStorage.setItem('sandbox3d_mp_color', state.color); } catch (_) {}
        setLocalClothingColor(state.color);
        if ($('mp-clothing-color')) $('mp-clothing-color').value = state.color;
      }
      return account;
    };
  }
  setLocalClothingColor(localStorage.getItem('sandbox3d_mp_color') || state.color);

  // The legacy MP renderer is still used for its login, chat, and world clock.
  // Hide its simpler avatars; the segment rig below renders the synchronized ones.
  const rawSync = MPAPI.sync.bind(MPAPI);
  MPAPI.sync = async payload => {
    const response = await rawSync(payload);
    return { ...response, players: [] };
  };

  const makeGroup = () => new THREE.Group();
  const addMesh = (parent, geometry, material, position, scale) => {
    const mesh = new THREE.Mesh(geometry, material);
    if (position) mesh.position.set(...position);
    if (scale) mesh.scale.set(...scale);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const material = (color, roughness = .72) => new THREE.MeshStandardMaterial({ color, roughness });

  function buildRemoteAvatar() {
    const root = makeGroup();
    const pelvis = makeGroup();
    const midTorso = makeGroup();
    const upperTorso = makeGroup();
    const neck = makeGroup();
    const head = makeGroup();
    const skin = material(0xf1c27d);
    const shirt = material(state.color);
    const jacket = material(state.color);
    const pants = material(0x1e293b);
    const shoes = material(0x0f172a);
    pelvis.position.y = .92;
    root.add(pelvis);
    addMesh(pelvis, new THREE.CylinderGeometry(.165, .16, .18, 12), pants, [0, 0, 0], [1.12, 1, .72]);
    midTorso.position.y = .09;
    pelvis.add(midTorso);
    addMesh(midTorso, new THREE.CylinderGeometry(.185, .165, .22, 12), shirt, [0, .11, 0], [1.12, 1, .72]);
    upperTorso.position.y = .22;
    midTorso.add(upperTorso);
    addMesh(upperTorso, new THREE.CylinderGeometry(.2, .185, .24, 12), jacket, [0, .12, 0], [1.15, 1, .74]);
    neck.position.y = .24;
    upperTorso.add(neck);
    head.position.y = .09;
    neck.add(head);
    addMesh(head, new THREE.SphereGeometry(.135, 14, 12), skin, [0, .14, 0], [.95, 1.06, 1]);
    addMesh(head, new THREE.SphereGeometry(.143, 14, 10, 0, Math.PI * 2, 0, Math.PI * .62), material(0x2c1e16), [0, .145, .008]);

    const makeLimb = (parent, side, isArm) => {
      const joints = { upper: makeGroup(), lower: makeGroup(), end: makeGroup() };
      if (isArm) {
        joints.upper.position.set(side * .265, .21, 0);
        upperTorso.add(joints.upper);
        addMesh(joints.upper, new THREE.CylinderGeometry(.054, .048, .25, 10), jacket, [0, -.125, 0]);
        joints.lower.position.y = -.25;
        joints.upper.add(joints.lower);
        addMesh(joints.lower, new THREE.CylinderGeometry(.046, .038, .23, 10), skin, [0, -.115, 0]);
        joints.end.position.y = -.23;
        joints.lower.add(joints.end);
        addMesh(joints.end, new THREE.SphereGeometry(.044, 8, 8), skin, [0, -.045, 0]);
      } else {
        joints.upper.position.set(side * .11, -.08, 0);
        pelvis.add(joints.upper);
        addMesh(joints.upper, new THREE.CylinderGeometry(.072, .06, .38, 10), pants, [0, -.19, 0]);
        joints.lower.position.y = -.38;
        joints.upper.add(joints.lower);
        addMesh(joints.lower, new THREE.CylinderGeometry(.058, .048, .38, 10), pants, [0, -.19, 0]);
        joints.end.position.y = -.38;
        joints.lower.add(joints.end);
        addMesh(joints.end, new THREE.BoxGeometry(.13, .08, .24), shoes, [0, -.04, -.05]);
      }
      return joints;
    };
    const leftArm = makeLimb(upperTorso, -1, true);
    const rightArm = makeLimb(upperTorso, 1, true);
    const leftLeg = makeLimb(pelvis, -1, false);
    const rightLeg = makeLimb(pelvis, 1, false);

    // Lightweight scratch marks appear when health is falling or bleeding.
    const scratchMat = new THREE.MeshBasicMaterial({ color: 0x9f1239, transparent: true, opacity: .9, depthWrite: false });
    const scratches = makeGroup();
    [[-.07, .16, -.188, -.22], [0, .12, -.192, .18], [.07, .18, -.188, -.2]].forEach(([x, y, z, angle]) => {
      const mark = addMesh(scratches, new THREE.BoxGeometry(.012, .105, .006), scratchMat, [x, y, z]);
      mark.rotation.z = angle;
      mark.castShadow = false;
    });
    upperTorso.add(scratches);
    scratches.visible = false;

    // Simple held-item models attached to the segmented wrist/hand.
    const heldGroup = makeGroup();
    heldGroup.position.set(0, -.055, -.065);
    rightArm.end.add(heldGroup);
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 256;
    nameCanvas.height = 64;
    const nameContext = nameCanvas.getContext('2d');
    const nameTexture = new THREE.CanvasTexture(nameCanvas);
    const nameSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTexture, transparent: true, depthTest: false, depthWrite: false }));
    nameSprite.scale.set(1.7, .42, 1);
    nameSprite.position.y = 2.38;
    root.add(nameSprite);

    root.userData = {
      pelvis, midTorso, upperTorso, leftArm, rightArm, leftLeg, rightLeg,
      shirt, jacket, scratches, heldGroup, nameCanvas, nameContext, nameTexture,
      nameSprite, lastName: '', target: null, previousX: null, previousZ: null,
      inRoad: false, roadMotion: '', roadTimer: 0, health: 100, bleeding: false,
      dead: false, rebirthCooldownUntil: 0, animState: 'idle', animTimer: 0
    };
    scene.add(root);
    return root;
  }

  function updateNameplate(remote, name) {
    const data = remote.userData;
    if (data.lastName === name) return;
    data.lastName = name;
    const context = data.nameContext;
    context.clearRect(0, 0, 256, 64);
    context.fillStyle = 'rgba(2,6,23,.88)';
    context.beginPath();
    context.roundRect(6, 8, 244, 48, 12);
    context.fill();
    context.fillStyle = '#fff';
    context.font = 'bold 24px system-ui';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(String(name).slice(0, 16), 128, 33);
    data.nameTexture.needsUpdate = true;
  }

  function setHeldItem(remote, item) {
    const group = remote.userData.heldGroup;
    while (group.children.length) {
      const child = group.children.pop();
      child.parent = null;
      child.traverse?.(object => {
        object.geometry?.dispose?.();
        if (Array.isArray(object.material)) object.material.forEach(m => m.dispose?.());
        else object.material?.dispose?.();
      });
    }
    const mat = color => material(color, .38);
    switch (String(item || '').toLowerCase()) {
      case 'phone': addMesh(group, new THREE.BoxGeometry(.085, .165, .012), mat(0x0f172a), [0, 0, 0]); break;
      case 'card': addMesh(group, new THREE.BoxGeometry(.085, .054, .008), mat(0x1d4ed8), [0, 0, 0]); break;
      case 'flashlight': addMesh(group, new THREE.CylinderGeometry(.022, .02, .16, 8), mat(0x1e293b), [0, 0, 0]); break;
      case 'medkit': addMesh(group, new THREE.BoxGeometry(.14, .11, .11), mat(0xf8fafc), [0, 0, 0]); break;
      case 'bandaid': addMesh(group, new THREE.BoxGeometry(.13, .015, .045), mat(0xd69e66), [0, 0, 0]); break;
      case 'spite': addMesh(group, new THREE.CylinderGeometry(.036, .036, .16, 10), mat(0x16a34a), [0, 0, 0]); break;
      case 'water': addMesh(group, new THREE.CylinderGeometry(.036, .036, .16, 10), mat(0x38bdf8), [0, 0, 0]); break;
      case 'bignac': addMesh(group, new THREE.CylinderGeometry(.068, .064, .05, 10), mat(0xd97706), [0, 0, 0]); break;
      case 'chips': addMesh(group, new THREE.BoxGeometry(.11, .15, .045), mat(0xef4444), [0, 0, 0]); break;
      case 'pregtest': addMesh(group, new THREE.BoxGeometry(.024, .15, .012), mat(0xf8fafc), [0, 0, 0]); break;
    }
    remote.userData.held = item || '';
  }

  function applyRemoteState(remote, peer) {
    const data = remote.userData;
    const x = Number.isFinite(peer.x) ? peer.x : 0;
    const z = Number.isFinite(peer.z) ? peer.z : 0;
    const y = peer.ground === false ? Math.max(0, (Number(peer.y) || 1.66) - 1.66) : 0;
    const health = Number.isFinite(peer.health) ? peer.health : 100;
    const rapidLoss = Number.isFinite(data.health) && data.health - health > 1.25;
    data.target = { x, y, z, yaw: Number(peer.yaw) || 0 };
    data.bleeding = Boolean(peer.bleeding || peer.bandaidBleeding || rapidLoss);
    data.health = health;
    data.dead = Boolean(peer.dead);
    data.animState = peer.dead ? 'dead' : (peer.animState || 'idle');
    data.animTimer = Number(peer.animTimer) || 0;
    data.running = Boolean(peer.run);
    data.crouching = Boolean(peer.crouch);
    data.grounded = peer.ground !== false;
    data.healthStats = [peer.stamina, peer.hunger, peer.thirst];

    const held = peer.heldItem || peer.held || '';
    if (held !== data.held) setHeldItem(remote, held);
    const color = safeColor(peer.clothingColor || peer.color || '#0284c7');
    data.shirt.color.set(color);
    data.jacket.color.set(color);
    updateNameplate(remote, cleanName(peer.name));

    const onRoad = Math.abs(x) < 4.35 && Math.abs(z) < 240;
    const previousPosition = data.previousX === null ? null : { x: data.previousX, z: data.previousZ };
    if (onRoad && !data.inRoad && !data.dead) {
      data.roadMotion = 'road_enter';
      data.roadTimer = .75;
    } else if (!onRoad && data.inRoad && !data.dead) {
      const dx = previousPosition ? Math.abs(x - previousPosition.x) : 0;
      data.roadMotion = dx > 1.2 ? 'road_flip' : 'road_exit';
      data.roadTimer = data.roadMotion === 'road_flip' ? 1.05 : .55;
    }
    data.inRoad = onRoad;
    data.previousX = x;
    data.previousZ = z;

    const fullVitals = health >= 99 && data.healthStats.every(value => Number(value) >= 99);
    const nearGrave = Math.hypot(x - (typeof _gravePos !== 'undefined' ? _gravePos.x : 35.5), z - (typeof _gravePos !== 'undefined' ? _gravePos.z : 35.5)) < 4;
    const rebirthReported = peer.animState === 'rebirth';
    if (!data.dead && fullVitals && nearGrave && nowMs() >= data.rebirthCooldownUntil && (rebirthReported || data.wasDead)) {
      data.roadMotion = 'rebirth';
      data.roadTimer = 2.3;
      data.rebirthCooldownUntil = nowMs() + 5000;
    }
    data.wasDead = data.dead;
  }

  function animateAvatar(remote, dt, time) {
    const d = remote.userData;
    if (!d.target) return;
    const t = Math.min(1, dt * 12);
    remote.position.x = lerp(remote.position.x, d.target.x, t);
    remote.position.y = lerp(remote.position.y, d.target.y, t);
    remote.position.z = lerp(remote.position.z, d.target.z, t);
    remote.rotation.y = d.target.yaw;
    d.roadTimer = Math.max(0, d.roadTimer - dt);
    const phase = time * (d.running ? 14.5 : d.crouching ? 6.5 : 9);
    const moving = d.running || d.moving;
    let pelvisY = .92, torsoPitch = 0;
    let leftHip = 0, rightHip = 0, leftKnee = 0, rightKnee = 0;
    let leftArm = .05, rightArm = .05, leftElbow = .1, rightElbow = .1;
    const stateName = d.animState;

    if (d.dead || stateName === 'dead') {
      pelvisY = .28; torsoPitch = 1.35; leftHip = rightHip = -.5;
      leftArm = 1.4; rightArm = 1.1;
    } else if (d.roadTimer > 0 && d.roadMotion === 'rebirth') {
      const p = 1 - d.roadTimer / 2.3;
      pelvisY = lerp(-.55, .92, clamp01(p));
      leftArm = rightArm = 1.7 * (1 - p);
      leftHip = rightHip = .35 * (1 - p);
    } else if (stateName === 'rebirth') {
      const p = clamp01(d.animTimer / 2.3);
      pelvisY = lerp(-.55, .92, p);
      leftArm = rightArm = 1.7 * (1 - p);
      leftHip = rightHip = .35 * (1 - p);
    } else if (stateName === 'car_hit') {
      const p = clamp01(d.animTimer / 1.1);
      pelvisY = Math.max(.28, .92 + Math.sin(p * Math.PI) * 1.1 - p * .55);
      torsoPitch = p * 1.25; leftArm = 1.4; rightArm = 1.1;
      leftHip = -.4; rightHip = .3;
    } else if (stateName === 'car_dodge' || stateName === 'lightning') {
      pelvisY = .98 + Math.abs(Math.sin(time * 24)) * .08;
      leftArm = rightArm = 1.9; leftHip = .5; rightHip = -.35;
    } else if (d.roadTimer > 0 && d.roadMotion === 'road_flip') {
      const p = 1 - d.roadTimer / 1.05;
      pelvisY = .92 + Math.sin(p * Math.PI) * 1.05;
      remote.rotation.z = Math.sin(p * Math.PI * 2) * 2.5;
      leftArm = rightArm = 1.5; leftHip = .75; rightHip = -.6;
    } else if (d.roadTimer > 0 && d.roadMotion === 'road_exit') {
      const p = 1 - d.roadTimer / .55;
      pelvisY = .92 + Math.sin(p * Math.PI) * .75;
      leftArm = rightArm = 1.15;
    } else if (d.roadTimer > 0 && d.roadMotion === 'road_enter') {
      pelvisY = .92 + Math.abs(Math.sin(time * 10)) * .08;
      leftArm = .35; rightArm = -.25;
    } else if (d.crouching) {
      pelvisY = .56; torsoPitch = -.12; leftHip = rightHip = .85;
      leftKnee = rightKnee = -1.35; leftArm = rightArm = .18;
    } else if (!d.grounded || stateName === 'jump') {
      pelvisY = 1.02; leftHip = .65; rightHip = .35;
      leftKnee = -1.0; rightKnee = -.6; leftArm = .75; rightArm = .55;
    } else if (moving) {
      const swing = Math.sin(phase);
      const stride = d.running ? .85 : .48;
      pelvisY = .91 + Math.abs(Math.cos(phase)) * (d.running ? .05 : .025);
      leftHip = swing * stride; rightHip = -swing * stride;
      leftKnee = -Math.max(0, -swing) * (d.running ? 1.1 : .55);
      rightKnee = -Math.max(0, swing) * (d.running ? 1.1 : .55);
      leftArm = -swing * stride * .85; rightArm = swing * stride * .85;
      leftElbow = rightElbow = d.running ? .75 : .25;
    }

    if (d.held && !d.dead && d.roadMotion !== 'road_flip') {
      rightArm = d.held === 'flashlight' ? .85 : .78;
      rightElbow = .8;
    }
    if (d.bleeding && !d.dead) {
      d.scratches.visible = true;
      d.scratches.children.forEach((mark, index) => {
        mark.material.opacity = .58 + Math.sin(time * 5 + index) * .22;
      });
    } else d.scratches.visible = false;

    d.pelvis.position.y = lerp(d.pelvis.position.y, pelvisY, Math.min(1, dt * 14));
    d.pelvis.rotation.x = lerp(d.pelvis.rotation.x, torsoPitch, Math.min(1, dt * 12));
    d.midTorso.rotation.x = lerp(d.midTorso.rotation.x, torsoPitch * .35, Math.min(1, dt * 12));
    const setRot = (joint, x) => { joint.rotation.x = lerp(joint.rotation.x, x, Math.min(1, dt * 16)); };
    setRot(d.leftLeg.upper, leftHip); setRot(d.rightLeg.upper, rightHip);
    setRot(d.leftLeg.lower, leftKnee); setRot(d.rightLeg.lower, rightKnee);
    setRot(d.leftArm.upper, leftArm); setRot(d.rightArm.upper, rightArm);
    setRot(d.leftArm.lower, leftElbow); setRot(d.rightArm.lower, rightElbow);
    setRot(d.leftLeg.end, 0); setRot(d.rightLeg.end, 0);
    if (d.roadMotion !== 'road_flip' || d.roadTimer <= 0) remote.rotation.z = lerp(remote.rotation.z, 0, Math.min(1, dt * 10));
  }

  function applyPeers(response) {
    const peers = Array.isArray(response?.players) ? response.players : [];
    const seen = new Set();
    peers.forEach(peer => {
      if (!peer || !peer.id || peer.id === MPAPI.getPlayerId()) return;
      seen.add(peer.id);
      let remote = state.remotes.get(peer.id);
      if (!remote) {
        remote = buildRemoteAvatar();
        state.remotes.set(peer.id, remote);
      }
      applyRemoteState(remote, peer);
    });
    state.remotes.forEach((remote, id) => {
      if (!seen.has(id)) {
        scene.remove(remote);
        remote.traverse(object => {
          object.geometry?.dispose?.();
          if (Array.isArray(object.material)) object.material.forEach(m => m.dispose?.());
          else object.material?.dispose?.();
        });
        state.remotes.delete(id);
      }
    });
  }

  function localAnimationState() {
    if (player.isDead) return 'dead';
    if (rebirthAnim.active) return 'rebirth';
    if (lightningAnim.active) return 'lightning';
    if (carEvent.active && carEvent.phase === 'hit_anim') return 'car_hit';
    if (carEvent.active && carEvent.phase === 'dodge_anim') return 'car_dodge';
    if (!player.isGrounded) return 'jump';
    return 'idle';
  }
  function localState() {
    const moving = Boolean(keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD);
    const health = Number(player.health) || 0;
    const healthDelta = state.lastSentHealth === null ? 0 : Math.max(0, state.lastSentHealth - health);
    state.lastSentHealth = health;
    return {
      x: player.position.x, y: player.position.y, z: player.position.z,
      yaw: player.yaw, pitch: player.pitch,
      run: Boolean(moving && (keys.ShiftLeft || keys.ShiftRight)), moving,
      crouch: Boolean(player.isCrouching), ground: Boolean(player.isGrounded),
      held: getHeldItem()?.type || '', heldItem: getHeldItem()?.type || '',
      flashlightOn: Boolean(flashlightOn), bandaid: player.activeBandaidTimer > 0,
      health, healthDelta, bleeding: Boolean(player.bleeding),
      stamina: player.stamina, hunger: player.hunger, thirst: player.thirst,
      clothingColor: state.color, animState: localAnimationState(),
      animTimer: rebirthAnim.active ? rebirthAnim.timer : (carEvent.active ? carEvent.animTimer : lightningAnim.timer),
      dead: Boolean(player.isDead)
    };
  }

  async function enhancedSync() {
    if (state.syncBusy || document.hidden || window.world3dMode !== 'server') return;
    state.syncBusy = true;
    try {
      const response = await rawSync(localState());
      if (response?.worldTime && window.World3DMultiplayer) {
        // The existing multiplayer wrapper continues to consume its own clock.
      }
      applyPeers(response);
    } catch (_) {
      // Server may be offline; keep the local game responsive.
    } finally {
      state.syncBusy = false;
    }
  }

  function animateRemotes() {
    const dt = Math.min(.05, Math.max(.001, (nowMs() - (state.lastFrame || nowMs())) / 1000));
    state.lastFrame = nowMs();
    const time = nowMs() / 1000;
    state.remotes.forEach(remote => animateAvatar(remote, dt, time));
    requestAnimationFrame(animateRemotes);
  }
  animateRemotes();

  function startEnhancedSync() {
    if (window.world3dMode !== 'server') return;
    clearInterval(state.syncTimer);
    enhancedSync();
    state.syncTimer = setInterval(enhancedSync, MPAPI.pollMs || 250);
  }
  function stopEnhancedSync() {
    clearInterval(state.syncTimer);
    state.syncTimer = null;
    state.remotes.forEach(remote => scene.remove(remote));
    state.remotes.clear();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopEnhancedSync();
    else startEnhancedSync();
  });
  window.addEventListener('pagehide', stopEnhancedSync);
  const originalStartGame = window.startGame;
  if (typeof originalStartGame === 'function') {
    window.startGame = function(...args) {
      const result = originalStartGame.apply(this, args);
      startEnhancedSync();
      return result;
    };
  }
  // The mode choice happens after this script is installed; click capture runs
  // before the legacy handler starts the game.
  $('mp-singleplayer')?.addEventListener('click', () => {
    window.world3dMode = 'single';
    stopEnhancedSync();
  }, true);
  $('mp-account-submit')?.addEventListener('click', () => {
    state.name = cleanName($('mp-username')?.value || state.name);
    setTimeout(startEnhancedSync, 0);
  }, true);
  $('mp-server')?.addEventListener('click', () => { window.world3dMode = 'server'; });
  window.World3DEnhancedMultiplayer = { start: startEnhancedSync, stop: stopEnhancedSync, getRemotes: () => state.remotes };
})();
  // Single-player-only commands
  (function installSingleplayerDebug() {
    let timeSpeed = 1;
    const originalUpdate = updateDayNightCycle;

    updateDayNightCycle = function(dt) {
      originalUpdate(dt * timeSpeed);
    };

    const panel = document.createElement('div');
    Object.assign(panel.style, {
      display: 'none',
      position: 'fixed',
      top: '12px',
      right: '12px',
      width: 'min(370px,calc(100vw - 24px))',
      padding: '10px',
      border: '1px solid #38bdf8',
      borderRadius: '8px',
      background: 'rgba(2,6,23,.96)',
      color: '#e2e8f0',
      font: '12px monospace',
      zIndex: '99999',
      boxShadow: '0 6px 24px rgba(0,0,0,.5)'
    });

    const output = document.createElement('div');
    Object.assign(output.style, {
      height: '130px',
      overflowY: 'auto',
      whiteSpace: 'pre-wrap',
      marginBottom: '8px'
    });

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Type ;help';
    input.autocomplete = 'off';

    Object.assign(input.style, {
      boxSizing: 'border-box',
      width: '100%',
      padding: '8px',
      border: '1px solid #475569',
      borderRadius: '5px',
      background: '#0f172a',
      color: '#f8fafc',
      font: '12px monospace'
    });

    panel.append(output, input);
    document.body.appendChild(panel);

    const log = text => {
      output.textContent += text + '\n';
      output.scrollTop = output.scrollHeight;
    };

    function number(text) {
      const value = Number(text);
      return Number.isFinite(value) ? value : null;
    }

    function run(raw) {
      const parts = raw.trim().replace(/^;/, '').trim().split(/\s+/);
      const command = (parts[0] || '').toLowerCase();
      const arg = (parts[1] || '').toLowerCase();
      const amount = number(parts[1]);

      switch (command) {
        case 'help':
          log([
            ';timespeed <multiplier>',
            ';smite',
            ';damage <amount>',
            ';heal <amount>',
            ';die',
            ';weather clear|rain|thunder'
          ].join('\n'));
          break;

        case 'timespeed':
          if (amount === null || amount < 0) {
            log('Usage: ;timespeed <multiplier>');
          } else {
            timeSpeed = amount;
            log(`Time speed set to ${timeSpeed}x.`);
          }
          break;

        case 'smite':
          triggerLightningStrike(true);
          log('Smited the local player.');
          break;

        case 'damage':
          if (amount === null || amount < 0) {
            log('Usage: ;damage <amount>');
          } else {
            player.health = Math.max(0, player.health - amount);
            player.damageFlash = 1;
            if (player.health <= 0) triggerPlayerDeath();
            log(`Health: ${player.health.toFixed(1)}`);
          }
          break;

        case 'heal':
          if (amount === null || amount < 0) {
            log('Usage: ;heal <amount>');
          } else {
            player.health =
              Math.min(player.maxHealth, player.health + amount);
            log(`Health: ${player.health.toFixed(1)}`);
          }
          break;

        case 'die':
          triggerPlayerDeath();
          log('Local player killed.');
          break;

        case 'weather':
          if (!['clear', 'rain', 'thunder'].includes(arg)) {
            log('Usage: ;weather clear|rain|thunder');
          } else {
            currentWeather =
              arg === 'clear' ? 'Clear'
              : arg === 'rain' ? 'Rain'
              : 'Thunder';

            if (sevenDayForecast[0]) {
              sevenDayForecast[0].weather = currentWeather;
            }

            weatherTimer = 0;
            if (typeof setRainVisible === 'function') {
              setRainVisible(currentWeather !== 'Clear');
            }
            renderWeatherUI();
            log(`Weather set to ${currentWeather}.`);
          }
          break;

        default:
          log(`Unknown command: ${raw}. Type ;help.`);
      }
    }

    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      run(input.value);
      input.value = '';
    });

    window.addEventListener('keydown', event => {
      if (!event.ctrlKey ||
          (event.code !== 'Slash' && event.key !== '/')) return;

      if (window.world3dMode !== 'single') return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const opening = panel.style.display === 'none';
      panel.style.display = opening ? 'block' : 'none';

      if (opening) {
        Object.keys(keys).forEach(code => {
          keys[code] = false;
        });
        input.focus();
      }
    }, true);
  })();

  window.World3DMultiplayer = {
    getMode: () => mode,
    getUsername: () => username,
    stop: stopMultiplayer
  };

  // The original load listener at the bottom will call this wrapper.
  // Removing/replacing the original standalone multiplayer block is required.
})();
// Single-player-only debug command panel. Toggle with Ctrl+/
(function installSingleplayerCommands(){
  let timeSpeed=1;

  const originalDayNightUpdate=updateDayNightCycle;
  updateDayNightCycle=function(dt){
    originalDayNightUpdate(dt*timeSpeed);
  };

  const panel=document.createElement('div');
  Object.assign(panel.style,{
    display:'none',
    position:'fixed',
    top:'12px',
    right:'12px',
    width:'min(370px,calc(100vw - 24px))',
    padding:'10px',
    border:'1px solid #38bdf8',
    borderRadius:'8px',
    background:'rgba(2,6,23,.96)',
    color:'#e2e8f0',
    font:'12px monospace',
    zIndex:'99999',
    boxShadow:'0 6px 24px rgba(0,0,0,.5)'
  });

  const title=document.createElement('div');
  title.textContent='Singleplayer Commands — Ctrl+/ to close';
  title.style.cssText='color:#7dd3fc;margin-bottom:8px;font-weight:bold';

  const output=document.createElement('div');
  Object.assign(output.style,{
    height:'130px',
    overflowY:'auto',
    whiteSpace:'pre-wrap',
    marginBottom:'8px'
  });

  const input=document.createElement('input');
  input.type='text';
  input.placeholder='Type ;help';
  input.autocomplete='off';
  Object.assign(input.style,{
    boxSizing:'border-box',
    width:'100%',
    padding:'8px',
    border:'1px solid #475569',
    borderRadius:'5px',
    outline:'none',
    background:'#0f172a',
    color:'#f8fafc',
    font:'12px monospace'
  });

  panel.append(title,output,input);
  document.body.appendChild(panel);

  const log=text=>{
    output.textContent+=text+'\n';
    output.scrollTop=output.scrollHeight;
  };

  const parseNumber=text=>{
    if(text===undefined)return null;
    const value=Number(text);
    return Number.isFinite(value)?value:null;
  };

  function runCommand(raw){
    const parts=raw.trim().replace(/^;/,'').trim().split(/\s+/);
    const command=(parts[0]||'').toLowerCase();
    const arg=(parts[1]||'').toLowerCase();
    const amount=parseNumber(parts[1]);

    try{
      switch(command){
        case 'help':
          log([
            ';timespeed <multiplier>',
            ';smite',
            ';heal <amount>',
            ';damage <amount>',
            ';die',
            ';weather clear|rain|thunder'
          ].join('\n'));
          break;

        case 'timespeed':
          if(amount===null||amount<0){
            log('Usage: ;timespeed <non-negative multiplier>');
            break;
          }
          timeSpeed=amount;
          log(`Day/night speed set to ${timeSpeed}x.`);
          break;

        case 'smite':
          triggerLightningStrike(true);
          log('Triggered a player-targeted lightning strike.');
          break;

        case 'heal':
          if(amount===null||amount<0){
            log('Usage: ;heal <amount>');
            break;
          }
          player.health=Math.min(player.maxHealth,player.health+amount);
          player.bleeding=false;
          player.bleedRemaining=0;
          player.bleedCause=null;
          log(`Health: ${player.health.toFixed(1)}.`);
          break;

        case 'damage':
          if(amount===null||amount<0){
            log('Usage: ;damage <amount>');
            break;
          }
          player.health=Math.max(0,player.health-amount);
          player.damageFlash=1;
          if(player.health<=0)triggerPlayerDeath();
          log(`Health: ${player.health.toFixed(1)}.`);
          break;

        case 'die':
          triggerPlayerDeath();
          log('Triggered player death.');
          break;

        case 'weather':
          if(!['clear','rain','thunder'].includes(arg)){
            log('Usage: ;weather clear|rain|thunder');
            break;
          }

          currentWeather=arg==='clear'?'Clear':
                        arg==='rain'?'Rain':'Thunder';

          if(sevenDayForecast[0]){
            sevenDayForecast[0].weather=currentWeather;
          }

          weatherTimer=0;
          if(typeof setRainVisible==='function'){
            setRainVisible(currentWeather!=='Clear');
          }
          renderWeatherUI();
          log(`Weather set to ${currentWeather}.`);
          break;

        default:
          log(`Unknown command: ${raw}. Type ;help.`);
      }
    }catch(error){
      log(`Command failed: ${error.message}`);
    }
  }

  input.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.key==='Enter'){
      event.preventDefault();
      runCommand(input.value);
      input.value='';
    }
  });

  window.addEventListener('keydown',event=>{
    const isToggle=event.ctrlKey&&
      (event.code==='Slash'||event.key==='/');

    if(isToggle){
      // Do not open the debug panel during a server session.
      if(window.world3dMode!=='single')return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const opening=panel.style.display==='none';
      panel.style.display=opening?'block':'none';
      if(opening)input.focus();
      return;
    }

    // Suppress game controls while the single-player console is open.
    if(panel.style.display!=='none'&&event.target!==input){
      event.stopImmediatePropagation();
    }
  },true);

  log('Ready. Type ;help. Available only in Singleplayer.');
})();
function startGame(){initDefaultInventory();renderWeatherUI();renderWalletUI();renderBadgesUI();renderPhotosUI();applyPhoneSettingsUI();if(typeof updateClouds==='function')updateClouds(0,1);animate();}
document.readyState==='complete'?startGame():window.addEventListener('load',startGame);
