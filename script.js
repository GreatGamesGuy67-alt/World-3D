const getGravePos = () => (typeof GRAVE_POS !== 'undefined' ? GRAVE_POS : new THREE.Vector3(35.5, 0, 35.5));
const getTrashCans = () => (typeof TRASH_CANS !== 'undefined' ? TRASH_CANS : []);
const getHalfBorder = () => (typeof HALF_BORDER !== 'undefined' ? HALF_BORDER : 40);
const getCrosswalkZ = () => (typeof CROSSWALK_Z !== 'undefined' ? CROSSWALK_Z : [-18, 18]);
const getCrosswalkHalfDepth = () => (typeof CROSSWALK_HALF_DEPTH !== 'undefined' ? CROSSWALK_HALF_DEPTH : 2.2);
const getHouses = () => (typeof HOUSES !== 'undefined' ? HOUSES : []);
const getVendingMachines = () => (typeof VENDING_MACHINES !== 'undefined' ? VENDING_MACHINES : []);
const getBeds = () => (typeof BEDS !== 'undefined' ? BEDS : []);

const RANDOM_NAMES = ["Timmy", "John", "Gram", "Jaquavious Thomson", "Bartholomew", "Quandale", "Karen", "Becky", "Jessica", "Ashley", "Bubba", "Skibidi Bob"];
let playerName = "Timmy";
let playerGender = "Male";
let gameStarted = false;

const rig = {
    root: new THREE.Group(), pelvis: new THREE.Group(), midTorso: new THREE.Group(), upperTorso: new THREE.Group(),
    neck: new THREE.Group(), headGroup: new THREE.Group(),
    leftArm: { shoulder: new THREE.Group(), elbow: new THREE.Group(), wrist: new THREE.Group() },
    rightArm: { shoulder: new THREE.Group(), elbow: new THREE.Group(), wrist: new THREE.Group() },
    leftLeg: { hip: new THREE.Group(), knee: new THREE.Group(), ankle: new THREE.Group() },
    rightLeg: { hip: new THREE.Group(), knee: new THREE.Group(), ankle: new THREE.Group() },
    phoneProp: null, flashlightProp: null, cardProp: null, medkitProp: null, bandaidProp: null,
    spiteProp: null, waterProp: null, bignacProp: null, chipsProp: null, pregtestProp: null, keyProp: null,
    armBandaidWrap: null, hairBack: null, lashes: null, chestGroup: null, shirtMat: null, jacketMat: null, pelvisMesh: null, upperMesh: null
};

function setLayerRec(o, l) { o.layers.set(l); o.children.forEach(c => setLayerRec(c, l)); }

function buildRig() {
    if (rig.shirtMat) return;
    const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });
    rig.shirtMat = new THREE.MeshStandardMaterial({ color: 0x0284c7 });
    rig.jacketMat = new THREE.MeshStandardMaterial({ color: 0x0369a1 });
    const pants = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const shoe = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const hair = new THREE.MeshStandardMaterial({ color: 0x2c1e16 });

    scene.add(rig.root);
    rig.pelvis.position.y = 0.92;
    rig.root.add(rig.pelvis);

    const pM = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.16, 0.18, 14), pants);
    pM.scale.set(1.12, 1, 0.72);
    rig.pelvis.add(pM);
    rig.pelvisMesh = pM;

    rig.midTorso.position.y = 0.09;
    rig.pelvis.add(rig.midTorso);

    const mM = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.22, 14), rig.shirtMat);
    mM.scale.set(1.12, 1, 0.72);
    mM.position.y = 0.11;
    rig.midTorso.add(mM);

    rig.upperTorso.position.y = 0.22;
    rig.midTorso.add(rig.upperTorso);

    const uM = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.185, 0.24, 14), rig.jacketMat);
    uM.scale.set(1.15, 1, 0.74);
    uM.position.y = 0.12;
    rig.upperTorso.add(uM);
    rig.upperMesh = uM;

    const chestGroup = new THREE.Group();
    [-0.072, 0.072].forEach(cx => {
        const cMesh = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), rig.jacketMat);
        cMesh.scale.set(1.0, 0.95, 0.85);
        cMesh.position.set(cx, 0.135, -0.135);
        chestGroup.add(cMesh);
    });
    chestGroup.visible = false;
    rig.upperTorso.add(chestGroup);
    rig.chestGroup = chestGroup;

    rig.neck.position.y = 0.24;
    rig.upperTorso.add(rig.neck);

    rig.headGroup.position.y = 0.09;
    rig.neck.add(rig.headGroup);

    const hM = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 16), skin);
    hM.scale.set(0.95, 1.06, 1);
    hM.position.y = 0.14;

    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.143, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hair);
    hCap.position.set(0, 0.145, 0.008);
    hCap.rotation.x = 0.18;

    const hBack = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.24, 14), hair);
    hBack.position.set(0, 0.04, 0.06);
    hBack.visible = false;
    rig.hairBack = hBack;

    const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pup = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const lashGroup = new THREE.Group();
    [-0.048, 0.048].forEach(ex => {
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), eyeW);
        e.position.set(ex, 0.16, -0.132);
        e.rotation.y = Math.PI;
        const p = new THREE.Mesh(new THREE.CircleGeometry(0.01, 10), pup);
        p.position.set(ex, 0.16, -0.134);
        p.rotation.y = Math.PI;
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.006, 0.005), pup);
        l.position.set(ex, 0.182, -0.134);
        lashGroup.add(l);
        rig.headGroup.add(e, p);
    });
    lashGroup.visible = false;
    rig.lashes = lashGroup;
    rig.headGroup.add(hM, hCap, hBack, lashGroup);

    function buildArm(a, s) {
        a.shoulder.position.set(s * 0.265, 0.21, 0);
        rig.upperTorso.add(a.shoulder);
        const u = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.25, 12), rig.jacketMat);
        u.position.y = -0.125;
        a.shoulder.add(u);
        a.elbow.position.y = -0.25;
        a.shoulder.add(a.elbow);
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.23, 12), skin);
        f.position.y = -0.115;
        a.elbow.add(f);
        a.wrist.position.y = -0.23;
        a.elbow.add(a.wrist);
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skin);
        h.position.y = -0.045;
        a.wrist.add(h);
    }
    buildArm(rig.leftArm, -1);
    buildArm(rig.rightArm, 1);

    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.043, 0.055, 14), new THREE.MeshStandardMaterial({ color: 0xd69e66, roughness: 0.8 }));
    wrap.position.y = -0.11;
    wrap.visible = false;
    rig.leftArm.elbow.add(wrap);
    rig.armBandaidWrap = wrap;

    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.165, 0.012), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    ph.position.set(-0.02, -0.055, -0.055);
    ph.visible = false;
    rig.rightArm.wrist.add(ph);
    rig.phoneProp = ph;

    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    fl.rotation.x = Math.PI / 2;
    fl.position.set(0, -0.05, -0.05);
    fl.visible = false;
    rig.rightArm.wrist.add(fl);
    rig.flashlightProp = fl;

    const cc = new THREE.Group();
    const ccBody = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.054, 0.006), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.4 }));
    const ccChip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.008), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    ccChip.position.set(-0.024, 0.005, 0);
    cc.add(ccBody, ccChip);
    cc.position.set(-0.01, -0.055, -0.055);
    cc.visible = false;
    rig.rightArm.wrist.add(cc);
    rig.cardProp = cc;

    const keyGrp = new THREE.Group();
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 8, 12), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7 }));
    const keyBlade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.005), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7 }));
    keyBlade.position.y = -0.04;
    keyGrp.add(keyRing, keyBlade);
    keyGrp.position.set(0, -0.05, -0.055);
    keyGrp.visible = false;
    rig.rightArm.wrist.add(keyGrp);
    rig.keyProp = keyGrp;

    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.14), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    mk.position.set(0, -0.07, -0.06);
    mk.visible = false;
    rig.rightArm.wrist.add(mk);
    rig.medkitProp = mk;

    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.055), new THREE.MeshStandardMaterial({ color: 0xd69e66, roughness: 0.8 }));
    bd.position.set(0, -0.05, -0.05);
    bd.visible = false;
    rig.rightArm.wrist.add(bd);
    rig.bandaidProp = bd;

    const spiteGroup = new THREE.Group();
    const spiteBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25 }));
    const spiteCap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    spiteCap.position.y = 0.095;
    spiteGroup.add(spiteBody, spiteCap);
    spiteGroup.position.set(0, -0.05, -0.055);
    spiteGroup.visible = false;
    rig.rightArm.wrist.add(spiteGroup);
    rig.spiteProp = spiteGroup;

    const waterGroup = new THREE.Group();
    const waterBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.85 }));
    const waterCap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    waterCap.position.y = 0.095;
    waterGroup.add(waterBody, waterCap);
    waterGroup.position.set(0, -0.05, -0.055);
    waterGroup.visible = false;
    rig.rightArm.wrist.add(waterGroup);
    rig.waterProp = waterGroup;

    const burgerGroup = new THREE.Group();
    const bunBot = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.025, 12), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
    const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 12), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
    patty.position.y = 0.024;
    const bunTop = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
    bunTop.position.y = 0.036;
    burgerGroup.add(bunBot, patty, bunTop);
    burgerGroup.position.set(0, -0.06, -0.06);
    burgerGroup.visible = false;
    rig.rightArm.wrist.add(burgerGroup);
    rig.bignacProp = burgerGroup;

    const chipsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.045), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
    chipsMesh.position.set(0, -0.055, -0.055);
    chipsMesh.visible = false;
    rig.rightArm.wrist.add(chipsMesh);
    rig.chipsProp = chipsMesh;

    const ptGroup = new THREE.Group();
    const ptStick = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
    const ptCap = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.04, 0.014), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
    ptCap.position.y = -0.065;
    const ptWindow = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.032, 0.014), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    ptWindow.position.y = 0.015;
    const ptLine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.003, 0.015), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    ptLine.position.y = 0.022;
    ptGroup.add(ptStick, ptCap, ptWindow, ptLine);
    ptGroup.position.set(0, -0.05, -0.055);
    ptGroup.visible = false;
    rig.rightArm.wrist.add(ptGroup);
    rig.pregtestProp = ptGroup;

    function buildLeg(l, s) {
        l.hip.position.set(s * 0.11, -0.08, 0);
        rig.pelvis.add(l.hip);
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.06, 0.38, 12), pants);
        t.position.y = -0.19;
        l.hip.add(t);
        l.knee.position.y = -0.38;
        l.hip.add(l.knee);
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.38, 12), pants);
        sh.position.y = -0.19;
        l.knee.add(sh);
        l.ankle.position.y = -0.38;
        l.knee.add(l.ankle);
        const ft = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.24), shoe);
        ft.position.set(0, -0.04, -0.05);
        l.ankle.add(ft);
    }
    buildLeg(rig.leftLeg, -1);
    buildLeg(rig.rightLeg, 1);

    rig.root.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    setLayerRec(rig.headGroup, 1);
    rig.headGroup.visible = false;
}

function applyGenderAppearance(gender) {
    playerGender = gender;
    const isFemale = gender === 'Female';
    if (!rig.shirtMat) return;
    rig.hairBack.visible = isFemale;
    rig.lashes.visible = isFemale;
    rig.chestGroup.visible = isFemale;
    rig.shirtMat.color.setHex(isFemale ? 0xec4899 : 0x0284c7);
    rig.jacketMat.color.setHex(isFemale ? 0xdb2777 : 0x0369a1);
    rig.upperMesh.scale.set(isFemale ? 1.04 : 1.15, 1, isFemale ? 0.72 : 0.74);
    rig.pelvisMesh.scale.set(isFemale ? 1.18 : 1.12, 1, 0.74);
}

const bandaidApplyAnim = { active: false, timer: 0, duration: 0.75 };
const sleepAnim = { active: false, timer: 0, duration: 3.0, mode: 'sleep', applied: false };

window.startSleepCutscene = function(mode) {
    sleepAnim.active = true;
    sleepAnim.timer = 0;
    sleepAnim.mode = mode;
    sleepAnim.applied = false;
    closeBedModal();
    closeVendingModal();
    if (phoneOpen) togglePhone(false);
};

function updateSleepAnimation(dt) {
    if (!sleepAnim.active) return;
    sleepAnim.timer += dt;
    const t = sleepAnim.timer;
    const half = sleepAnim.duration * 0.5;
    let lidVh = 0;
    if (t < half) {
        lidVh = Math.min(50, (t / (half * 0.7)) * 50);
    } else {
        if (!sleepAnim.applied) {
            sleepAnim.applied = true;
            const m = sleepAnim.mode;
            const isSus = m.includes('sus');
            const isNap = m.startsWith('nap');
            if (isSus) {
                player.didSus = true;
                unlockBadge('sus_activity');
            }
            if (isNap) {
                cycleElapsed += 150;
                if (cycleElapsed >= TOTAL_CYCLE) {
                    cycleElapsed %= TOTAL_CYCLE;
                    advanceDay();
                }
                player.stamina = Math.min(player.maxStamina, player.stamina + 45);
                player.health = Math.min(player.maxHealth, player.health + 10);
                player.hunger = Math.max(0, player.hunger - 8);
                player.thirst = Math.max(0, player.thirst - 10);
                showStatusToast(isSus ? 'Took a 3hr nap (+ sus)...' : 'Took a refreshing 3hr nap!', '#38bdf8');
            } else {
                cycleElapsed = 0;
                advanceDay();
                player.stamina = player.maxStamina;
                player.health = Math.min(player.maxHealth, player.health + 25);
                player.hunger = Math.max(0, player.hunger - 22);
                player.thirst = Math.max(0, player.thirst - 26);
                showStatusToast(isSus ? 'Slept until morning (+ sus)...' : 'Slept until morning (Hungrier & Thirstier)', '#38bdf8');
            }
        }
        const openProg = (t - half) / half;
        lidVh = Math.max(0, (1 - openProg) * 50);
    }
    if (dom.eyelidTop && dom.eyelidBottom) {
        dom.eyelidTop.style.height = dom.eyelidBottom.style.height = `${lidVh.toFixed(1)}vh`;
    }
    if (t >= sleepAnim.duration) {
        sleepAnim.active = false;
        if (dom.eyelidTop && dom.eyelidBottom) {
            dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
        }
    }
}

const lightningAnim = { active: false, timer: 0, duration: 1.5, startX: 0, startZ: 0, knockX: 0, knockZ: 0, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };

function startLightningAnimation() {
    lightningAnim.active = true;
    lightningAnim.timer = 0;
    lightningAnim.startX = player.position.x;
    lightningAnim.startZ = player.position.z;
    const a = Math.random() * Math.PI * 2;
    lightningAnim.knockX = Math.cos(a) * 2.2;
    lightningAnim.knockZ = Math.sin(a) * 2.2;
    if (phoneOpen) togglePhone(false);
    closeVendingModal();
    closeBedModal();
    player.isCrouching = false;
    setLayerRec(rig.pelvis, 0);
    setLayerRec(rig.headGroup, 0);
    rig.headGroup.visible = true;
}

function updateLightningAnimation(dt) {
    if (!lightningAnim.active) return;
    lightningAnim.timer += dt;
    const t = lightningAnim.timer;
    const p = player.position;
    const maxBound = getHalfBorder() - 0.6;
    lightningAnim.camPos.set(p.x + 4.4, 2.75, p.z + 4.6);
    lightningAnim.camLook.set(p.x, 1.0, p.z);
    camera.position.lerp(lightningAnim.camPos, Math.min(1, 10 * dt));
    camera.lookAt(lightningAnim.camLook);

    if (t > 0.35 && t < 1.15) {
        const f = (t - 0.35) / 0.8;
        p.x = THREE.MathUtils.clamp(lightningAnim.startX + lightningAnim.knockX * f, -maxBound, maxBound);
        p.z = THREE.MathUtils.clamp(lightningAnim.startZ + lightningAnim.knockZ * f, -maxBound, maxBound);
        resolveWorldCollisions();
    }
    if (t >= lightningAnim.duration) {
        lightningAnim.active = false;
        p.y = player.groundY + player.currentHeight;
        if (!carEvent.active && !rebirthAnim.active) {
            rig.headGroup.visible = false;
            setLayerRec(rig.headGroup, 1);
        }
        if (player.health <= 0) triggerPlayerDeath('lightning');
    }
}

let animCycleTime = 0, lastBodyLayer = 0, lastHeadVisible = false;

function updatePlayerRigAnimation(dt, horizSpeed, isRunning, isCrouching, isGrounded) {
    rig.root.position.set(player.position.x, player.groundY, player.position.z);
    rig.root.rotation.y = player.yaw;
    rig.neck.rotation.x = player.pitch * 0.55;

    const held = getHeldItem();
    const heldType = held ? held.type : null;

    rig.flashlightProp.visible = (heldType === 'flashlight');
    rig.phoneProp.visible = (heldType === 'phone');
    rig.medkitProp.visible = (heldType === 'medkit');
    rig.bandaidProp.visible = (heldType === 'bandaid');
    rig.cardProp.visible = (heldType === 'card');
    rig.keyProp.visible = (heldType === 'key');
    rig.spiteProp.visible = (heldType === 'spite');
    rig.waterProp.visible = (heldType === 'water');
    rig.bignacProp.visible = (heldType === 'bignac');
    rig.chipsProp.visible = (heldType === 'chips');
    rig.pregtestProp.visible = (heldType === 'pregtest');
    rig.armBandaidWrap.visible = (player.activeBandaidTimer > 0);

    const isCutscene = carEvent.active || rebirthAnim.active || lightningAnim.active;
    const targetBodyLayer = (isCrouching && !isCutscene) ? 1 : 0;

    if (isCutscene !== lastHeadVisible) {
        lastHeadVisible = isCutscene;
        rig.headGroup.visible = isCutscene;
        setLayerRec(rig.headGroup, isCutscene ? 0 : 1);
    }
    if (targetBodyLayer !== lastBodyLayer) {
        lastBodyLayer = targetBodyLayer;
        setLayerRec(rig.pelvis, targetBodyLayer);
        setLayerRec(rig.headGroup, isCutscene ? 0 : 1);
        setLayerRec(rig.rightArm.shoulder, 0);
        if (bandaidApplyAnim.active) setLayerRec(rig.leftArm.shoulder, 0);
    }

    const isMoving = horizSpeed > 0.25;
    if (isMoving) animCycleTime += dt * (isRunning ? 14.5 : (isCrouching ? 6.5 : 9.0));
    else animCycleTime = 0;

    const s = Math.sin(animCycleTime), c = Math.cos(animCycleTime);
    let pelvisY = 0.92, pelvisPitch = 0, midTorsoPitch = 0, upperTorsoPitch = 0;
    let lHipX = 0, lKneeX = 0, lAnkleX = 0, rHipX = 0, rKneeX = 0, rAnkleX = 0;
    let lShldrX = 0, lElbowX = 0, rShldrX = 0, rElbowX = 0, lShldrZ = 0, rShldrZ = 0;

    if (lightningAnim.active) {
        const t = lightningAnim.timer;
        if (t < 0.45) {
            const j = Math.sin(t * 75);
            pelvisY = 0.98 + Math.abs(j) * 0.14; pelvisPitch = -0.25 + j * 0.15; midTorsoPitch = -0.3 + j * 0.18;
            lShldrX = 2.3 + j * 0.4; lElbowX = 0.65; rShldrX = 2.3 - j * 0.4; rElbowX = 0.65;
            lHipX = 0.45; lKneeX = -0.85; rHipX = -0.35; rKneeX = -0.65;
        } else {
            const getUpT = Math.max(0, (t - 1.1) / 0.4);
            pelvisY = THREE.MathUtils.lerp(0.28, 0.92, getUpT); pelvisPitch = THREE.MathUtils.lerp(1.3, 0, getUpT);
            lHipX = -0.35 * (1 - getUpT); lKneeX = -0.45 * (1 - getUpT); rHipX = 0.35 * (1 - getUpT); rKneeX = -0.75 * (1 - getUpT);
        }
    } else if (rebirthAnim.active) {
        const t = rebirthAnim.timer;
        if (t < 1.35) {
            const dFreq = Math.sin(t * 24);
            pelvisY = -0.65 + (t / 1.35) * 0.55; pelvisPitch = 0.25;
            lShldrX = 1.9 + dFreq * 0.65; lElbowX = 0.85; rShldrX = 1.9 - dFreq * 0.65; rElbowX = 0.85;
            lHipX = 0.5; lKneeX = -1.0; rHipX = 0.5; rKneeX = -1.0;
        } else {
            const popT = Math.min(1, (t - 1.35) / 0.95);
            pelvisY = THREE.MathUtils.lerp(-0.1, 0.92, popT) + Math.sin(popT * Math.PI) * 1.15;
            lShldrX = 1.35 * (1 - popT * 0.5); rShldrX = 1.35 * (1 - popT * 0.5);
        }
    } else if (carEvent.active && carEvent.phase === 'dodge_anim') {
        const t = Math.min(1, carEvent.animTimer / 0.85);
        pelvisY = 0.92 + Math.sin(t * Math.PI) * 0.95; pelvisPitch = -0.35 * Math.sin(t * Math.PI);
        lHipX = 0.85; lKneeX = -1.35; rHipX = 0.65; rKneeX = -1.1; lShldrX = 1.2; rShldrX = 1.2;
    } else if (carEvent.active && carEvent.phase === 'hit_anim') {
        const t = Math.min(1, carEvent.animTimer / 1.1);
        pelvisY = Math.max(0.28, 0.92 + Math.sin(t * Math.PI) * 1.3 - t * 0.65); pelvisPitch = t * 1.35;
        lHipX = -0.4; lKneeX = -0.5; rHipX = 0.3; rKneeX = -0.7; lShldrX = 1.4; rShldrX = 1.1;
    } else if (!isGrounded) {
        pelvisY = 0.96 + (player.position.y - player.currentHeight - player.groundY);
        lHipX = 0.65; lKneeX = -1.15; rHipX = 0.35; rKneeX = -0.75; lShldrX = 0.75; rShldrX = 0.55;
    } else if (isCrouching) {
        pelvisY = 0.56 + (isMoving ? Math.abs(c) * 0.025 : 0); pelvisPitch = -0.12;
        const st = isMoving ? 0.38 : 0;
        lHipX = 0.85 + s * st; lKneeX = -1.45; lAnkleX = 0.6; rHipX = 0.85 - s * st; rKneeX = -1.45; rAnkleX = 0.6;
        lShldrX = 0.18 - s * 0.25; lElbowX = 0.55; rShldrX = 0.18 + s * 0.25; rElbowX = 0.55;
    } else if (isMoving && isRunning) {
        pelvisY = 0.90 + Math.abs(c) * 0.06; pelvisPitch = -0.10;
        lHipX = s * 0.85; lKneeX = -Math.max(0, -s) * 1.15 - 0.15; rHipX = -s * 0.85; rKneeX = -Math.max(0, s) * 1.15 - 0.15;
        lShldrX = -s * 0.85; lElbowX = 0.85; rShldrX = s * 0.85; rElbowX = 0.85;
    } else if (isMoving) {
        pelvisY = 0.91 + Math.abs(c) * 0.025;
        lHipX = s * 0.48; lKneeX = -Math.max(0, -s) * 0.55; rHipX = -s * 0.48; rKneeX = -Math.max(0, s) * 0.55;
        lShldrX = -s * 0.42; lElbowX = 0.25; rShldrX = s * 0.42; rElbowX = 0.25;
    } else {
        pelvisY = 0.92; midTorsoPitch = Math.sin(clock.elapsedTime * 2.2) * 0.015; lElbowX = 0.12; rElbowX = 0.12;
    }

    if (bandaidApplyAnim.active) {
        bandaidApplyAnim.timer += dt;
        const bt = Math.min(1, bandaidApplyAnim.timer / bandaidApplyAnim.duration);
        const pulse = Math.sin(bt * Math.PI);
        setLayerRec(rig.leftArm.shoulder, 0);
        lShldrX = 1.05 * pulse + player.pitch * 0.6; lElbowX = 1.25 * pulse; lShldrZ = -0.35 * pulse;
        rShldrX = 1.15 * pulse + player.pitch * 0.6; rElbowX = 1.35 * pulse; rShldrZ = 0.45 * pulse;
        if (bt >= 1) { bandaidApplyAnim.active = false; lastBodyLayer = -1; }
    } else if (!isCutscene && heldType) {
        if (heldType === 'phone' || heldType === 'card' || heldType === 'pregtest' || heldType === 'key') {
            rShldrX = 0.85 + player.pitch * 0.45; rElbowX = 0.95;
        } else if (heldType === 'flashlight') {
            rShldrX = flashlightOn ? (0.95 + player.pitch * 0.5) : 0.45; rElbowX = 0.5;
        } else {
            rShldrX = 0.78; rElbowX = 0.72;
        }
    }

    const lr = Math.min(1, 20 * dt);
    rig.pelvis.position.y = THREE.MathUtils.lerp(rig.pelvis.position.y, pelvisY, lr);
    rig.pelvis.rotation.x = THREE.MathUtils.lerp(rig.pelvis.rotation.x, pelvisPitch, lr);
    rig.midTorso.rotation.x = THREE.MathUtils.lerp(rig.midTorso.rotation.x, midTorsoPitch, lr);
    rig.upperTorso.rotation.x = THREE.MathUtils.lerp(rig.upperTorso.rotation.x, upperTorsoPitch, lr);
    rig.leftLeg.hip.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.hip.rotation.x, lHipX, lr);
    rig.leftLeg.knee.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.knee.rotation.x, lKneeX, lr);
    rig.leftLeg.ankle.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.ankle.rotation.x, lAnkleX, lr);
    rig.rightLeg.hip.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.hip.rotation.x, rHipX, lr);
    rig.rightLeg.knee.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.knee.rotation.x, rKneeX, lr);
    rig.rightLeg.ankle.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.ankle.rotation.x, rAnkleX, lr);
    rig.leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(rig.leftArm.shoulder.rotation.x, lShldrX, lr);
    rig.leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(rig.leftArm.shoulder.rotation.z, lShldrZ, lr);
    rig.leftArm.elbow.rotation.x = THREE.MathUtils.lerp(rig.leftArm.elbow.rotation.x, lElbowX, lr);
    rig.rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(rig.rightArm.shoulder.rotation.x, rShldrX, lr);
    rig.rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(rig.rightArm.shoulder.rotation.z, rShldrZ, lr);
    rig.rightArm.elbow.rotation.x = THREE.MathUtils.lerp(rig.rightArm.elbow.rotation.x, rElbowX, lr);
}

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let currentWeather = 'Clear', currentDayNumber = 1, weatherTimer = 0, nextWeatherDuration = 180;
const genWeather = () => ['Clear', 'Clear', 'Clear', 'Rain', 'Rain', 'Thunder'][Math.floor(Math.random() * 6)];
let sevenDayForecast = Array.from({ length: 7 }, (_, i) => {
    const w = i === 0 ? 'Clear' : genWeather();
    const high = w === 'Clear' ? 75 : (w === 'Rain' ? 65 : 61);
    return { weather: w, high, low: high - 16 };
});

let lightningFlashIntensity = 0, nextLightningCooldown = 5;

const ozoneWarningEl = document.createElement('div');
ozoneWarningEl.textContent = '⚡ you smell ozone and feel tingly';
Object.assign(ozoneWarningEl.style, {
    position: 'fixed', top: '68px', left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(14,116,144,0.92)', border: '2px solid #67e8f9', color: '#ecfeff',
    padding: '7px 18px', borderRadius: '10px', fontWeight: '700', fontSize: '14px',
    display: 'none', zIndex: '36', boxShadow: '0 0 22px rgba(34,211,238,0.65)', pointerEvents: 'none'
});
document.body.appendChild(ozoneWarningEl);

const statusToastEl = document.createElement('div');
Object.assign(statusToastEl.style, {
    position: 'fixed', top: '112px', left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(15,23,42,0.94)', border: '2px solid #38bdf8', color: '#f8fafc',
    padding: '8px 18px', borderRadius: '10px', fontWeight: '700', fontSize: '14px',
    display: 'none', zIndex: '37', boxShadow: '0 6px 20px rgba(0,0,0,0.5)', pointerEvents: 'none'
});
document.body.appendChild(statusToastEl);

let statusToastTimeout = null;
function showStatusToast(msg, borderColor = '#38bdf8') {
    statusToastEl.textContent = msg;
    statusToastEl.style.borderColor = borderColor;
    statusToastEl.style.display = 'block';
    clearTimeout(statusToastTimeout);
    statusToastTimeout = setTimeout(() => { statusToastEl.style.display = 'none'; }, 3200);
}

const directStrikeState = { pending: false, timer: 0, chance: 0.045 };
let audioCtx = null;

function playThunderSound(direct = false) {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const dur = direct ? 2.8 : 2.2, len = audioCtx.sampleRate * dur;
        const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * (direct ? 0.95 : 0.75)));
        const src = audioCtx.createBufferSource(); src.buffer = buf;
        const flt = audioCtx.createBiquadFilter(); flt.type = 'lowpass';
        flt.frequency.setValueAtTime(direct ? 480 : 190, audioCtx.currentTime);
        flt.frequency.exponentialRampToValueAtTime(45, audioCtx.currentTime + dur);
        const gn = audioCtx.createGain();
        gn.gain.setValueAtTime(direct ? 0.75 : 0.45, audioCtx.currentTime);
        gn.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur);
        src.connect(flt); flt.connect(gn); gn.connect(audioCtx.destination); src.start();
    } catch (e) {}
}

function triggerLightningStrike(targetPlayer = false) {
    lightningFlashIntensity = targetPlayer ? 1.4 : 1.0;
    const a = Math.random() * Math.PI * 2, dist = 45 + Math.random() * 95;
    const bx = targetPlayer ? player.position.x : player.position.x + Math.cos(a) * dist;
    const bz = targetPlayer ? player.position.z : player.position.z + Math.sin(a) * dist;
    if (typeof spawnLightningBoltVisual === 'function') spawnLightningBoltVisual(bx, bz, targetPlayer);
    playThunderSound(targetPlayer);
    if (targetPlayer && !player.isDead && !rebirthAnim.active) {
        unlockBadge('lightning_lucky');
        player.health = Math.max(0, player.health - 30);
        player.damageFlash = 1.0;
        startLightningAnimation();
    }
}

function updateWeatherEffects(dt) {
    weatherTimer += dt;
    if (weatherTimer >= nextWeatherDuration) {
        currentWeather = sevenDayForecast[1].weather;
        sevenDayForecast[0].weather = currentWeather;
        sevenDayForecast[1].weather = genWeather();
        weatherTimer = 0;
        nextWeatherDuration = 160 + Math.random() * 80;
        if (typeof setRainVisible === 'function') setRainVisible(currentWeather !== 'Clear');
        if (currentWeather !== 'Thunder') { directStrikeState.pending = false; ozoneWarningEl.style.display = 'none'; }
        renderWeatherUI();
    }
    if (typeof updateRainParticles === 'function') updateRainParticles(dt, player.position.x, player.position.z);

    const indoors = typeof isPositionIndoors === 'function' ? isPositionIndoors(player.position.x, player.position.z) : null;
    if (indoors && directStrikeState.pending) {
        directStrikeState.pending = false;
        ozoneWarningEl.style.display = 'none';
    }

    if (directStrikeState.pending) {
        directStrikeState.timer -= dt;
        if (directStrikeState.timer <= 0) {
            directStrikeState.pending = false;
            ozoneWarningEl.style.display = 'none';
            triggerLightningStrike(!indoors);
            nextLightningCooldown = 6;
        }
    } else if (currentWeather === 'Thunder' && (nextLightningCooldown -= dt) <= 0) {
        if (!indoors && !player.isDead && !rebirthAnim.active && !carEvent.active && !lightningAnim.active && !sleepAnim.active && Math.random() < directStrikeState.chance) {
            directStrikeState.pending = true;
            directStrikeState.timer = 1.2;
            ozoneWarningEl.style.display = 'block';
        } else {
            triggerLightningStrike(false);
            nextLightningCooldown = 4 + Math.random() * 8;
        }
    }

    if (lightningFlashIntensity > 0) lightningFlashIntensity = Math.max(0, lightningFlashIntensity - dt * 3.8);
    if (typeof updateLightningVisualIntensity === 'function') updateLightningVisualIntensity(lightningFlashIntensity, dt);
}

const TOTAL_CYCLE = 1200;
let cycleElapsed = 120, lastDisplayedSecond = -1, currentPhaseName = "Day", lastPhaseName = "";

const dom = {
    phoneTopTime: document.getElementById('phone-top-time'), appClockTime: document.getElementById('app-clock-time'),
    appClockPhase: document.getElementById('app-clock-phase'), weatherIcon: document.getElementById('weather-icon'),
    weatherTemp: document.getElementById('weather-temp'), weatherDesc: document.getElementById('weather-desc'),
    weatherSky: document.getElementById('weather-sky'), weatherWind: document.getElementById('weather-wind'),
    forecastList: document.getElementById('forecast-list'), phoneModal: document.getElementById('phone-modal'),
    phoneHome: document.getElementById('phone-home'), healthFill: document.getElementById('health-fill'),
    healthText: document.getElementById('health-text'), staminaFill: document.getElementById('stamina-fill'),
    staminaText: document.getElementById('stamina-text'), hungerFill: document.getElementById('hunger-fill'),
    hungerText: document.getElementById('hunger-text'), thirstFill: document.getElementById('thirst-fill'),
    thirstText: document.getElementById('thirst-text'), bleedWarning: document.getElementById('bleed-warning'),
    bleedTimer: document.getElementById('bleed-timer'), qteOverlay: document.getElementById('qte-overlay'),
    qteProgressFill: document.getElementById('qte-progress-fill'), interactPrompt: document.getElementById('interact-prompt'),
    deathScreen: document.getElementById('death-screen'), redVignette: document.getElementById('red-vignette'),
    eyelidTop: document.getElementById('eyelid-top'), eyelidBottom: document.getElementById('eyelid-bottom'),
    badgesList: document.getElementById('badges-list'), badgesCountText: document.getElementById('badges-count-text'),
    badgeToast: document.getElementById('badge-toast'), badgeToastIcon: document.getElementById('badge-toast-icon'),
    badgeToastName: document.getElementById('badge-toast-name'), vendingModal: document.getElementById('vending-modal'),
    vendingItemsGrid: document.getElementById('vending-items-grid'), vendingBalance: document.getElementById('vending-balance')
};

const BADGES_STORAGE_KEY = 'sandbox3d_unlocked_badges_v1';
const BADGE_DEFS = [
    { id: 'crashed', name: 'crashed', icon: '🚗', desc: 'Die from a car crash' },
    { id: 'botched_operation', name: 'botched operation', icon: '🫀', desc: 'Die after throwing away your own kidney' },
    { id: 'depression', name: 'depression', icon: '🪦', desc: 'Accept your fate early at the grave' },
    { id: 'good_pedestrian', name: 'good pedestrian badge', icon: '♻️', desc: 'Throw away a used bandaid for the first time' },
    { id: 'lightning_lucky', name: "I'm lucky... or unlucky", icon: '⚡', desc: 'Get struck directly by lightning' },
    { id: 'certified_doctor', name: 'certified doctor', icon: '🩺', desc: 'Use a medkit or bandaid' },
    { id: 'clutch', name: 'clutch', icon: '⏱️', desc: 'Save yourself with less than 5 seconds left' },
    { id: 'frequent_flyer', name: 'frequent flyer', icon: '✈️', desc: 'Avoid a car crash' },
    { id: 'false_alarm', name: 'false alarm', icon: '🧪', desc: 'Take a negative pregnancy test' },
    { id: 'homeowner', name: 'renter life', icon: '🔑', desc: 'Rent a house for $5/week' },
    { id: 'sus_activity', name: 'ayo?!', icon: '🛏️', desc: 'Choose a + sus sleep or nap option' },
    { id: 'baby_on_board', name: 'congrats?!', icon: '🍼', desc: 'Get a positive pregnancy test result' }
];

let unlockedBadges = {};
try { const saved = localStorage.getItem(BADGES_STORAGE_KEY); if (saved) unlockedBadges = JSON.parse(saved) || {}; } catch (e) { unlockedBadges = {}; }

if (dom.badgeToast) {
    Object.assign(dom.badgeToast.style, {
        display: 'flex', transform: 'translateX(calc(100% + 28px))', opacity: '0',
        transition: 'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease'
    });
}

let badgeToastTimeout = null;
function showBadgeToast(badge) {
    if (!dom.badgeToast) return;
    dom.badgeToastIcon.textContent = badge.icon;
    dom.badgeToastName.textContent = badge.name;
    dom.badgeToast.style.display = 'flex';
    void dom.badgeToast.offsetWidth;
    dom.badgeToast.style.transform = 'translateX(0)';
    dom.badgeToast.style.opacity = '1';
    clearTimeout(badgeToastTimeout);
    badgeToastTimeout = setTimeout(() => { dom.badgeToast.style.transform = 'translateX(calc(100% + 28px))'; dom.badgeToast.style.opacity = '0'; }, 3600);
}

function renderBadgesUI() {
    if (!dom.badgesList || !dom.badgesCountText) return;
    const unlockedCount = BADGE_DEFS.filter(b => !!unlockedBadges[b.id]).length;
    dom.badgesCountText.textContent = `${unlockedCount} / ${BADGE_DEFS.length}`;
    dom.badgesList.innerHTML = BADGE_DEFS.map(b => {
        const isUnlocked = !!unlockedBadges[b.id];
        return `<div class="badge-item ${isUnlocked ? '' : 'locked'}"><div class="badge-icon">${isUnlocked ? b.icon : '🔒'}</div><div class="badge-info"><div class="badge-title">${b.name}</div><div class="badge-desc">${b.desc}</div></div></div>`;
    }).join('');
}

function unlockBadge(id) {
    if (unlockedBadges[id]) return;
    const badge = BADGE_DEFS.find(b => b.id === id);
    if (!badge) return;
    unlockedBadges[id] = true;
    try { localStorage.setItem(BADGES_STORAGE_KEY, JSON.stringify(unlockedBadges)); } catch (e) {}
    renderBadgesUI();
    showBadgeToast(badge);
}

const HOTBAR_SIZE = 10;
const slots = document.querySelectorAll('.hotbar-slot');
const ITEM_META = {
    flashlight: { icon: '🔦', label: 'Light', stackable: false },
    phone: { icon: '📱', label: 'Phone', stackable: false },
    card: { icon: '💳', label: 'Card', stackable: false },
    key: { icon: '🔑', label: 'Key', stackable: false },
    medkit: { icon: '🧰', label: 'Medkit', stackable: false },
    bandaid: { icon: '🩹', label: 'Bandaid', stackable: true },
    spite: { icon: '🍾', label: 'Spite', stackable: true },
    water: { icon: '💧', label: 'Water', stackable: true },
    bignac: { icon: '🍔', label: 'Big Nac', stackable: true },
    chips: { icon: '🍟', label: 'Chips', stackable: true },
    pregtest: { icon: '🧪', label: 'Test', stackable: true },
    trash: { icon: '🗑️', label: 'Trash', stackable: true }
};

let hotbarSlots = Array(HOTBAR_SIZE).fill(null);
let selectedSlot = 0, flashlightOn = false, phoneOpen = false, vendingOpen = false, bedModalOpen = false;
let dragSourceSlot = null, dragMoved = false, suppressSlotClick = false;

function initDefaultInventory() {
    hotbarSlots = Array(HOTBAR_SIZE).fill(null);
    hotbarSlots[0] = { type: 'flashlight', count: 1 };
    hotbarSlots[1] = { type: 'phone', count: 1 };
    hotbarSlots[2] = { type: 'card', count: 1 };
    renderHotbarUI();
}

function getHeldItem() { return hotbarSlots[selectedSlot] || null; }
const isHoldingNothing = () => getHeldItem() === null;

function addItemToInventory(type, amount = 1, extra = {}) {
    const meta = ITEM_META[type];
    if (!meta) return false;
    if (meta.stackable) {
        const existingIdx = hotbarSlots.findIndex(item => item && item.type === type);
        if (existingIdx !== -1) { hotbarSlots[existingIdx].count += amount; renderHotbarUI(); return existingIdx; }
    }
    const emptyIdx = hotbarSlots.findIndex(item => item === null);
    if (emptyIdx === -1) return false;
    hotbarSlots[emptyIdx] = { type, count: amount, ...extra };
    renderHotbarUI();
    return emptyIdx;
}

function consumeItemAtSlot(slotIdx, amount = 1) {
    const item = hotbarSlots[slotIdx];
    if (!item) return;
    item.count -= amount;
    if (item.count <= 0) hotbarSlots[slotIdx] = null;
    renderHotbarUI();
}

function getTotalItemCount(type) {
    return hotbarSlots.reduce((sum, item) => (item && item.type === type ? sum + item.count : sum), 0);
}

function removeItemsByType(type, amount) {
    let rem = amount;
    for (let i = 0; i < HOTBAR_SIZE && rem > 0; i++) {
        if (hotbarSlots[i] && hotbarSlots[i].type === type) {
            const take = Math.min(hotbarSlots[i].count, rem);
            hotbarSlots[i].count -= take;
            rem -= take;
            if (hotbarSlots[i].count <= 0) hotbarSlots[i] = null;
        }
    }
    renderHotbarUI();
}

function swapHotbarSlots(fromIdx, toIdx) {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    if (fromIdx < 0 || fromIdx >= HOTBAR_SIZE || toIdx < 0 || toIdx >= HOTBAR_SIZE) return;
    const temp = hotbarSlots[fromIdx];
    hotbarSlots[fromIdx] = hotbarSlots[toIdx];
    hotbarSlots[toIdx] = temp;
    if (selectedSlot === fromIdx) selectHotbarSlot(toIdx);
    else if (selectedSlot === toIdx) selectHotbarSlot(fromIdx);
    else renderHotbarUI();
}

function renderHotbarUI() {
    slots.forEach((el, idx) => {
        const keyNum = idx === 9 ? '0' : String(idx + 1);
        const item = hotbarSlots[idx];
        el.classList.toggle('active', idx === selectedSlot);
        el.style.opacity = (dragSourceSlot === idx && dragMoved) ? '0.45' : '1';
        if (!item) { el.innerHTML = `<span class="slot-key">${keyNum}</span>`; return; }
        const meta = ITEM_META[item.type];
        let dotHtml = '';
        if (item.type === 'flashlight') dotHtml = `<span class="status-dot ${flashlightOn ? 'on' : ''}"></span>`;
        else if (item.type === 'phone') dotHtml = `<span class="status-dot ${phoneOpen ? 'on' : ''}"></span>`;
        const labelText = item.type === 'key' ? `Key #${item.houseId + 1}` : (meta.stackable ? `${meta.label} (${item.count})` : meta.label);
        el.innerHTML = `<span class="slot-key">${keyNum}</span>${dotHtml}<span style="font-size:18px;pointer-events:none;">${meta.icon}</span><span class="slot-label" style="pointer-events:none;">${labelText}</span>`;
    });
}

const dragGhost = document.createElement('div');
Object.assign(dragGhost.style, {
    position: 'fixed', pointerEvents: 'none', zIndex: '60', display: 'none', width: '48px', height: '48px',
    borderRadius: '10px', background: 'rgba(14, 116, 144, 0.9)', border: '2px solid #38bdf8', color: '#fff',
    fontSize: '22px', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.5)', transform: 'translate(-50%, -50%)'
});
document.body.appendChild(dragGhost);

let dragStartX = 0, dragStartY = 0;
function beginHotbarDrag(idx, clientX, clientY) {
    if (!hotbarSlots[idx]) return;
    dragSourceSlot = idx; dragMoved = false; dragStartX = clientX; dragStartY = clientY;
}
function moveHotbarDrag(clientX, clientY) {
    if (dragSourceSlot === null) return;
    if (!dragMoved && Math.hypot(clientX - dragStartX, clientY - dragStartY) > 6) {
        dragMoved = true;
        const item = hotbarSlots[dragSourceSlot];
        if (item) { dragGhost.textContent = ITEM_META[item.type].icon; dragGhost.style.display = 'flex'; }
        renderHotbarUI();
    }
    if (dragMoved) { dragGhost.style.left = `${clientX}px`; dragGhost.style.top = `${clientY}px`; }
}
function endHotbarDrag(clientX, clientY) {
    if (dragSourceSlot === null) return;
    dragGhost.style.display = 'none';
    if (dragMoved) {
        suppressSlotClick = true;
        const targetEl = document.elementFromPoint(clientX, clientY)?.closest('.hotbar-slot');
        if (targetEl) {
            const targetIdx = Array.from(slots).indexOf(targetEl);
            if (targetIdx !== -1) swapHotbarSlots(dragSourceSlot, targetIdx);
        }
    }
    dragSourceSlot = null; dragMoved = false; renderHotbarUI();
}
window.addEventListener('mousemove', e => moveHotbarDrag(e.clientX, e.clientY));
window.addEventListener('mouseup', e => endHotbarDrag(e.clientX, e.clientY));
window.addEventListener('touchmove', e => { if (dragSourceSlot !== null && e.touches.length > 0) moveHotbarDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
window.addEventListener('touchend', e => { if (dragSourceSlot !== null && e.changedTouches.length > 0) endHotbarDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY); });

const VENDING_CATALOG = [
    { id: 'spite', name: 'Spite', icon: '🍾', price: 2.00, desc: 'Green bottle (+30 Thirst, +5 Stamina)' },
    { id: 'water', name: 'Water Bottle', icon: '💧', price: 1.50, desc: 'Crisp hydration (+45 Thirst)' },
    { id: 'bignac', name: 'Big Nac', icon: '🍔', price: 4.50, desc: 'Double burger (+45 Hunger, +10 HP)' },
    { id: 'chips', name: 'Chips', icon: '🍟', price: 1.75, desc: 'Salty crunch (+20 Hunger, -5 Thirst)' },
    { id: 'medkit', name: 'Medkit', icon: '🧰', price: 8.00, desc: '+20 HP & cures non-kidney bleed' },
    { id: 'bandaid', name: 'Bandaid', icon: '🩹', price: 1.50, desc: '+5 HP or +2s bleed time' },
    { id: 'pregtest', name: 'Pregnancy Test', icon: '🧪', price: 6.00, desc: 'Take test to check status' }
];

function openVendingModal() {
    if (!dom.vendingModal) return;
    if (phoneOpen) togglePhone(false);
    closeBedModal();
    vendingOpen = true;
    renderVendingUI();
    dom.vendingModal.style.display = 'flex';
}
window.closeVendingModal = function() { vendingOpen = false; if (dom.vendingModal) dom.vendingModal.style.display = 'none'; };

function renderVendingUI() {
    if (!dom.vendingItemsGrid || !dom.vendingBalance) return;
    dom.vendingBalance.textContent = `$${player.balance.toFixed(2)}`;
    dom.vendingItemsGrid.innerHTML = VENDING_CATALOG.map(item => {
        const canAfford = player.balance >= item.price;
        return `<div class="vending-item-row"><div class="vending-item-left"><span class="vending-item-icon">${item.icon}</span><div><div class="vending-item-name">${item.name}</div><div class="vending-item-desc">${item.desc}</div></div></div><button class="vending-buy-btn" type="button" ${canAfford ? '' : 'disabled'} onclick="buyVendingItem('${item.id}')">$${item.price.toFixed(2)}</button></div>`;
    }).join('');
}

window.buyVendingItem = function(itemId) {
    const item = VENDING_CATALOG.find(i => i.id === itemId);
    if (!item) return;
    if (player.balance < item.price) { showStatusToast('Insufficient card balance!', '#ef4444'); return; }
    if (item.id === 'medkit' && getTotalItemCount('medkit') > 0) { showStatusToast('You already have a Medkit!', '#f59e0b'); return; }
    const slotIdx = addItemToInventory(item.id, 1);
    if (slotIdx === false) { showStatusToast('Inventory full!', '#ef4444'); return; }
    addWalletTransaction(-item.price, `Vending: ${item.name}`);
    selectHotbarSlot(slotIdx);
    renderVendingUI();
    showStatusToast(`Bought ${item.name} (-$${item.price.toFixed(2)})`, '#22c55e');
};

const bedModal = document.createElement('div');
Object.assign(bedModal.style, {
    display: 'none', position: 'fixed', inset: '0', zIndex: '38', background: 'rgba(2, 6, 23, 0.72)',
    backdropFilter: 'blur(4px)', alignItems: 'center', justifyContent: 'center', padding: '16px'
});
bedModal.innerHTML = `
    <div class="vending-card" style="max-width:340px;">
        <div class="vending-header">
            <span>🛏️ Bed Options</span>
            <button id="bed-close-btn" type="button" style="background:rgba(51,65,85,0.85);color:#f8fafc;border:none;width:30px;height:30px;border-radius:8px;font-weight:800;cursor:pointer;">✕</button>
        </div>
        <div id="bed-options-list" style="display:flex;flex-direction:column;gap:8px;"></div>
    </div>
`;
document.body.appendChild(bedModal);
document.getElementById('bed-close-btn').onclick = () => closeBedModal();

function openBedModal() {
    if (phoneOpen) togglePhone(false);
    closeVendingModal();
    bedModalOpen = true;
    const isNightOrDusk = (currentPhaseName === 'Night' || currentPhaseName === 'Dusk');
    const primaryMode = isNightOrDusk ? 'sleep' : 'nap';
    const primaryLabel = isNightOrDusk ? '🌙 Sleep (Skip Night, +Hunger/Thirst Drain)' : '☀️ 3hr Nap (+Stamina & +10 HP)';
    const susMode = isNightOrDusk ? 'sleep_sus' : 'nap_sus';
    const susLabel = isNightOrDusk ? '🌙 Sleep + sus' : '☀️ 3hr Nap + sus';
    document.getElementById('bed-options-list').innerHTML = `
        <button class="vending-buy-btn" style="width:100%;padding:11px;font-size:13px;" onclick="startSleepCutscene('${primaryMode}')">${primaryLabel}</button>
        <button class="vending-buy-btn" style="width:100%;padding:11px;font-size:13px;background:linear-gradient(135deg,#db2777,#f43f5e);box-shadow:0 3px 0 #9f1239;" onclick="startSleepCutscene('${susMode}')">${susLabel}</button>
    `;
    bedModal.style.display = 'flex';
}
function closeBedModal() { bedModalOpen = false; bedModal.style.display = 'none'; }

const charModal = document.createElement('div');
Object.assign(charModal.style, {
    display: 'flex', position: 'fixed', inset: '0', zIndex: '70', background: 'rgba(2, 6, 23, 0.92)',
    backdropFilter: 'blur(8px)', alignItems: 'center', justifyContent: 'center', padding: '16px'
});
charModal.innerHTML = `
    <div class="vending-card" style="max-width:360px;border-color:#38bdf8;">
        <div class="vending-header" style="justify-content:center;font-size:17px;">👤 Create Your Character</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
            <label style="font-size:12px;font-weight:700;color:#94a3b8;">Character Name</label>
            <div style="display:flex;gap:6px;">
                <input id="char-name-input" type="text" value="Timmy" maxlength="24" style="flex:1;background:#1e293b;border:1px solid #475569;color:#f8fafc;border-radius:9px;padding:8px 10px;font-size:13px;font-weight:700;outline:none;">
                <button id="char-rand-btn" type="button" class="vending-buy-btn" style="padding:8px 11px;">🎲 Random</button>
            </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
            <label style="font-size:12px;font-weight:700;color:#94a3b8;">Gender (Changes Rig Appearance)</label>
            <div style="display:flex;gap:8px;">
                <button id="gender-male-btn" type="button" class="vending-buy-btn" style="flex:1;padding:9px;">♂ Male</button>
                <button id="gender-female-btn" type="button" class="vending-buy-btn" style="flex:1;padding:9px;background:#334155;box-shadow:none;">♀ Female</button>
            </div>
        </div>
        <button id="char-start-btn" type="button" class="vending-buy-btn" style="width:100%;padding:11px;font-size:14px;background:linear-gradient(135deg,#059669,#10b981);box-shadow:0 3px 0 #065f46;margin-top:4px;">Enter World</button>
    </div>
`;
document.body.appendChild(charModal);

let selectedGender = 'Male';
const maleBtn = document.getElementById('gender-male-btn');
const femaleBtn = document.getElementById('gender-female-btn');
function updateGenderButtons() {
    maleBtn.style.background = selectedGender === 'Male' ? 'linear-gradient(135deg,#0284c7,#0ea5e9)' : '#334155';
    femaleBtn.style.background = selectedGender === 'Female' ? 'linear-gradient(135deg,#db2777,#ec4899)' : '#334155';
}
maleBtn.onclick = () => { selectedGender = 'Male'; updateGenderButtons(); };
femaleBtn.onclick = () => { selectedGender = 'Female'; updateGenderButtons(); };
document.getElementById('char-rand-btn').onclick = () => {
    document.getElementById('char-name-input').value = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
};
document.getElementById('char-start-btn').onclick = () => {
    const raw = document.getElementById('char-name-input').value.trim();
    playerName = raw || 'Timmy';
    applyGenderAppearance(selectedGender);
    charModal.style.display = 'none';
    gameStarted = true;
    renderWalletUI();
    showStatusToast(`Welcome, ${playerName} (${playerGender})!`, '#38bdf8');
};

const walletTransactions = [{ reason: 'Starting Balance', amount: 20.00 }];
(function buildWalletApp() {
    if (!dom.phoneHome || !dom.phoneModal) return;
    const iconBtn = document.createElement('div');
    iconBtn.className = 'app-icon-btn';
    iconBtn.innerHTML = `<div class="app-icon-box" style="background:linear-gradient(135deg,#059669,#10b981);">💳</div><span style="font-size:11px;color:#e2e8f0;font-weight:600;">Wallet</span>`;
    iconBtn.onclick = () => window.openApp('wallet');
    dom.phoneHome.appendChild(iconBtn);

    const screen = dom.phoneHome.parentElement;
    const walletView = document.createElement('div');
    walletView.id = 'app-wallet';
    walletView.className = 'app-view';
    walletView.innerHTML = `
        <div class="app-header">
            <button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button>
            <span style="font-weight:700;font-size:13px;">Wallet</span>
            <span style="width:44px;"></span>
        </div>
        <div class="wallet-card">
            <div id="wallet-holder-name" style="font-size:10px;opacity:0.85;letter-spacing:0.6px;text-transform:uppercase;">Timmy • Credit Card</div>
            <div id="wallet-balance-text" style="font-size:24px;font-weight:800;margin:2px 0;">$20.00</div>
            <div style="font-size:11px;opacity:0.85;font-family:monospace;">•••• •••• •••• 4026</div>
        </div>
        <div style="font-size:11px;font-weight:700;color:#94a3b8;margin-top:2px;">Recent Activity</div>
        <div id="wallet-tx-list"></div>
    `;
    screen.appendChild(walletView);
    dom.walletHolderName = document.getElementById('wallet-holder-name');
    dom.walletBalanceText = document.getElementById('wallet-balance-text');
    dom.walletTxList = document.getElementById('wallet-tx-list');
})();

function renderWalletUI() {
    if (!dom.walletBalanceText || !dom.walletTxList) return;
    if (dom.walletHolderName) dom.walletHolderName.textContent = `${playerName} (${playerGender})`;
    dom.walletBalanceText.textContent = `$${player.balance.toFixed(2)}`;
    dom.walletTxList.innerHTML = walletTransactions.map(tx => {
        const isPos = tx.amount >= 0;
        return `<div class="wallet-tx-row"><span style="font-size:11px;color:#e2e8f0;line-height:1.25;">${tx.reason}</span><span style="font-size:11px;font-weight:700;color:${isPos ? '#34d399' : '#f87171'};white-space:nowrap;">${isPos ? '+' : '-'}$${Math.abs(tx.amount).toFixed(2)}</span></div>`;
    }).join('');
}

function addWalletTransaction(amount, reason) {
    player.balance = Math.max(0, Math.round((player.balance + amount) * 100) / 100);
    walletTransactions.unshift({ reason, amount });
    if (walletTransactions.length > 25) walletTransactions.pop();
    renderWalletUI();
}

const COL_DAY = new THREE.Color(0x7dd3fc), COL_DUSK = new THREE.Color(0xf97316), COL_NIGHT = new THREE.Color(0x060b19);
const COL_DAWN = new THREE.Color(0xfb7185), COL_STORM = new THREE.Color(0x1e293b), COL_WHITE = new THREE.Color(0xffffff);
const skyTarget = new THREE.Color(), lightCol = new THREE.Color();

function renderWeatherUI() {
    if (!dom.weatherTemp) return;
    let temp = (currentPhaseName === 'Day' ? 74 : (currentPhaseName === 'Night' ? 54 : 62)) - (currentWeather === 'Rain' ? 7 : (currentWeather === 'Thunder' ? 11 : 0));
    dom.weatherTemp.textContent = `${temp}°F`;
    dom.weatherIcon.textContent = currentWeather === 'Clear' ? (currentPhaseName === 'Night' ? '🌙' : '☀️') : (currentWeather === 'Rain' ? '🌧️' : '⛈️');
    dom.weatherDesc.textContent = currentWeather === 'Clear' ? 'Clear Sky' : (currentWeather === 'Rain' ? 'Steady Rain' : 'Thunderstorm');
    dom.weatherSky.textContent = currentWeather === 'Clear' ? 'Clear' : 'Overcast';
    dom.weatherWind.textContent = currentWeather === 'Thunder' ? '24 mph NNW' : '8 mph W';
    const icons = { Clear: '☀️', Rain: '🌧️', Thunder: '⛈️' };
    dom.forecastList.innerHTML = sevenDayForecast.map((e, i) => `<div class="forecast-row"><span style="color:#e2e8f0;width:74px;">${i === 0 ? 'Today' : `${WEEK_DAYS[(currentDayNumber + i) % 7]} (D${currentDayNumber + i})`}</span><span>${icons[e.weather]} ${e.weather}</span><span style="font-weight:600;color:#38bdf8">${e.high}° / <span style="color:#94a3b8">${e.low}°</span></span></div>`).join('');
}

function advanceDay() {
    currentDayNumber++;
    sevenDayForecast.shift();
    const w = genWeather();
    const high = w === 'Clear' ? 75 : 63;
    sevenDayForecast.push({ weather: w, high, low: high - 16 });
    currentWeather = sevenDayForecast[0].weather;
    if (typeof setRainVisible === 'function') setRainVisible(currentWeather !== 'Clear');

    if (currentDayNumber > 1 && (currentDayNumber - 1) % 7 === 0) {
        const houses = getHouses();
        houses.forEach(h => {
            if (h.rented) {
                if (player.balance >= 5.00) {
                    addWalletTransaction(-5.00, `Weekly Rent: ${h.name}`);
                    showStatusToast(`Paid $5.00 weekly rent for ${h.name}`, '#38bdf8');
                } else {
                    h.rented = false;
                    if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(h, false);
                    for (let i = 0; i < HOTBAR_SIZE; i++) {
                        if (hotbarSlots[i] && hotbarSlots[i].type === 'key' && hotbarSlots[i].houseId === h.id) hotbarSlots[i] = null;
                    }
                    renderHotbarUI();
                    showStatusToast(`Evicted from ${h.name} (Couldn't afford $5 rent)!`, '#ef4444');
                }
            }
        });
    }
    if (dom.appClockPhase) dom.appClockPhase.textContent = `Day ${currentDayNumber} • ${currentPhaseName}`;
    renderWeatherUI();
}

function updateDayNightCycle(dt) {
    cycleElapsed += dt;
    if (cycleElapsed >= TOTAL_CYCLE) {
        cycleElapsed %= TOTAL_CYCLE;
        advanceDay();
    }

    let ang = 0, sInt = 1.15, aInt = 0.5, hrs = 6, stars = 0;
    if (cycleElapsed < 660) {
        currentPhaseName = "Day"; const t = cycleElapsed / 660; ang = t * Math.PI; hrs = 6 + t * 12; skyTarget.copy(COL_DAY); lightCol.setHex(0xfffbeb);
    } else if (cycleElapsed < 720) {
        currentPhaseName = "Dusk"; const t = (cycleElapsed - 660) / 60; ang = Math.PI + t * 0.18; hrs = 18 + t * 1.5; skyTarget.lerpColors(COL_DUSK, COL_NIGHT, t); lightCol.setHex(0xfb923c); sInt = 0.4; aInt = 0.2; stars = t * 0.9;
    } else if (cycleElapsed < 1140) {
        currentPhaseName = "Night"; const t = (cycleElapsed - 720) / 420; ang = Math.PI + 0.18 + t * 2.78; hrs = (19.5 + t * 9) % 24; skyTarget.copy(COL_NIGHT); lightCol.setHex(0x3b82f6); sInt = 0.25; aInt = 0.14; stars = 0.95;
    } else {
        currentPhaseName = "Dawn"; const t = (cycleElapsed - 1140) / 60; ang = 6.1 + t * 0.18; hrs = 4.5 + t * 1.5; skyTarget.lerpColors(COL_NIGHT, COL_DAWN, t); lightCol.setHex(0xfb923c); sInt = 0.6; aInt = 0.3; stars = (1 - t) * 0.9;
    }

    let fogDensity = 0.011;
    if (currentWeather !== 'Clear') { skyTarget.lerp(COL_STORM, 0.78); sInt *= 0.45; stars *= 0.1; fogDensity = 0.015; }
    if (lightningFlashIntensity > 0) skyTarget.lerp(COL_WHITE, Math.min(1, lightningFlashIntensity * 0.6));

    if (typeof updateSkyAndSunVisuals === 'function') {
        updateSkyAndSunVisuals({ skyTarget, lightCol, sInt, aInt, stars, ang, isClear: currentWeather === 'Clear', fogDensity, playerX: player.position.x, playerZ: player.position.z });
    }

    const sec = Math.floor(hrs * 3600);
    if (sec !== lastDisplayedSecond) {
        lastDisplayedSecond = sec;
        const h24 = Math.floor(hrs), m = Math.floor((hrs - h24) * 60), h12 = h24 % 12 || 12;
        const tStr = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
        if (dom.phoneTopTime) dom.phoneTopTime.textContent = tStr;
        if (dom.appClockTime) dom.appClockTime.textContent = tStr;
    }
    if (currentPhaseName !== lastPhaseName) {
        lastPhaseName = currentPhaseName;
        if (dom.appClockPhase) dom.appClockPhase.textContent = `Day ${currentDayNumber} • ${currentPhaseName}`;
        renderWeatherUI();
    }
}

const flashLight = new THREE.SpotLight(0xfff9db, 0, 55, Math.PI / 5.5, 0.35, 1.1);
const flashTarget = new THREE.Object3D();
let cameraRigInitialized = false;

function initCameraRig() {
    if (cameraRigInitialized || typeof camera === 'undefined' || typeof scene === 'undefined') return;
    cameraRigInitialized = true;
    camera.add(flashLight);
    flashLight.position.set(0.25, -0.2, -0.2);
    flashTarget.position.set(0, 0, -10);
    camera.add(flashTarget);
    flashLight.target = flashTarget;
    scene.add(camera);
}

function selectHotbarSlot(i) {
    if (i < 0 || i >= HOTBAR_SIZE) return;
    selectedSlot = i;
    const held = getHeldItem();
    togglePhone(held?.type === 'phone');
    renderHotbarUI();
}
function toggleFlashlight() { flashlightOn = !flashlightOn; flashLight.intensity = flashlightOn ? 2.8 : 0; renderHotbarUI(); }
function togglePhone(f) {
    phoneOpen = typeof f === 'boolean' ? f : !phoneOpen;
    if (phoneOpen) { closeVendingModal(); closeBedModal(); }
    if (dom.phoneModal) dom.phoneModal.style.display = phoneOpen ? 'flex' : 'none';
    renderHotbarUI();
}

function activateHeldItem() {
    const held = getHeldItem();
    if (!held) return;
    if (held.type === 'flashlight') toggleFlashlight();
    else if (held.type === 'phone') togglePhone();
    else if (held.type === 'medkit') useMedkit();
    else if (held.type === 'bandaid') useBandaid();
    else if (held.type === 'spite') useSpite();
    else if (held.type === 'water') useWaterBottle();
    else if (held.type === 'bignac') useBigNac();
    else if (held.type === 'chips') useChips();
    else if (held.type === 'pregtest') usePregnancyTest();
    else if (held.type === 'card') { togglePhone(true); window.openApp('wallet'); }
}

slots.forEach((el, idx) => {
    el.addEventListener('mousedown', e => {
        if (e.button !== 0 || !gameStarted || carEvent.active || rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead) return;
        e.stopPropagation(); beginHotbarDrag(idx, e.clientX, e.clientY);
    });
    el.addEventListener('touchstart', e => {
        if (!gameStarted || carEvent.active || rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead) return;
        if (e.touches.length > 0) beginHotbarDrag(idx, e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    el.addEventListener('click', () => {
        if (suppressSlotClick) { suppressSlotClick = false; return; }
        if (!gameStarted || carEvent.active || rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead) return;
        if (selectedSlot === idx) activateHeldItem();
        else selectHotbarSlot(idx);
    });
});

window.openApp = (n) => {
    if (dom.phoneHome) dom.phoneHome.style.display = 'none';
    document.querySelectorAll('.app-view').forEach(v => v.style.display = 'none');
    const targetApp = document.getElementById(`app-${n}`);
    if (targetApp) targetApp.style.display = 'flex';
    if (n === 'wallet') renderWalletUI();
    if (n === 'badges') renderBadgesUI();
};
window.goHome = () => { document.querySelectorAll('.app-view').forEach(v => v.style.display = 'none'); if (dom.phoneHome) dom.phoneHome.style.display = 'grid'; };

const player = {
    position: new THREE.Vector3(-8, 1.66, 0), velocity: new THREE.Vector3(), yaw: 0, pitch: 0,
    radius: 0.38, standingHeight: 1.66, crouchHeight: 0.98, currentHeight: 1.66, groundY: 0,
    isGrounded: true, isCrouching: false, health: 100, maxHealth: 100, stamina: 100, maxStamina: 100,
    hunger: 100, maxHunger: 100, thirst: 100, maxThirst: 100, staminaRegenDelay: 0,
    bleeding: false, bleedRemaining: 0, bleedTotal: 45.0, bleedCause: null,
    kidneyRemoved: false, isDead: false, activeBandaidTimer: 0, damageFlash: 0, balance: 20.00, didSus: false
};

function triggerPlayerDeath(cause = null) {
    if (player.isDead) return;
    if (cause === 'depression') unlockBadge('depression');
    else if (player.kidneyRemoved) unlockBadge('botched_operation');
    else if (cause === 'car' || player.bleedCause === 'car') unlockBadge('crashed');

    player.health = 0; player.isDead = true; player.bleeding = false; player.bleedCause = null; player.activeBandaidTimer = 0;
    directStrikeState.pending = false; ozoneWarningEl.style.display = 'none';
    closeVendingModal(); closeBedModal();
    if (dom.interactPrompt) dom.interactPrompt.style.display = 'none';
    if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
    if (dom.redVignette) dom.redVignette.style.opacity = '0.85';
    if (dom.eyelidTop) dom.eyelidTop.style.height = '50vh';
    if (dom.eyelidBottom) dom.eyelidBottom.style.height = '50vh';
    if (dom.deathScreen) dom.deathScreen.style.display = 'flex';
}

const rebirthAnim = { active: false, timer: 0, duration: 2.3, burstSpawned: false, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };

window.rebirthPlayer = function() {
    const gravePos = getGravePos();
    Object.assign(player, {
        health: 100, stamina: 100, hunger: 100, thirst: 100, staminaRegenDelay: 0,
        bleeding: false, bleedRemaining: 0, bleedTotal: 45.0, bleedCause: null,
        kidneyRemoved: false, isDead: false, activeBandaidTimer: 0, damageFlash: 0, isCrouching: false, didSus: false
    });
    player.position.set(gravePos.x, 1.66, gravePos.z + 0.15);
    player.yaw = Math.PI; player.pitch = 0; player.velocity.set(0, 0, 0);

    const houses = getHouses();
    houses.forEach(h => { h.rented = false; if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(h, false); });
    initDefaultInventory();
    selectHotbarSlot(0);
    closeVendingModal(); closeBedModal();
    if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
    if (dom.deathScreen) dom.deathScreen.style.display = 'none';
    if (dom.redVignette) dom.redVignette.style.opacity = '0';
    endCarEvent(); lightningAnim.active = false;
    rebirthAnim.active = true; rebirthAnim.timer = 0; rebirthAnim.burstSpawned = false;
    setLayerRec(rig.pelvis, 0); setLayerRec(rig.headGroup, 0); rig.headGroup.visible = true;
};

function updateRebirthAnimation(dt) {
    if (!rebirthAnim.active) return;
    const gravePos = getGravePos();
    rebirthAnim.timer += dt;
    const t = rebirthAnim.timer, openF = Math.max(0, 1 - t / 0.65);
    if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = `${openF * 50}vh`;
    rebirthAnim.camPos.set(gravePos.x - 3.6, 2.35, gravePos.z + 3.8);
    rebirthAnim.camLook.set(gravePos.x, 0.95, gravePos.z - 0.1);
    camera.position.lerp(rebirthAnim.camPos, Math.min(1, 10 * dt));
    camera.lookAt(rebirthAnim.camLook);

    if (t >= 1.35) {
        if (!rebirthAnim.burstSpawned) { rebirthAnim.burstSpawned = true; if (typeof spawnDirtBurst === 'function') spawnDirtBurst(); }
        player.position.z = THREE.MathUtils.lerp(gravePos.z + 0.15, gravePos.z + 1.55, Math.min(1, (t - 1.35) / 0.95));
    }
    if (t >= rebirthAnim.duration) {
        rebirthAnim.active = false;
        if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
        rig.headGroup.visible = false; setLayerRec(rig.headGroup, 1); lastBodyLayer = -1; lastHeadVisible = false;
    }
}

const carEvent = { active: false, phase: 'none', progress: 22, carZ: -45, laneX: 0, dodgeSide: 1, dodgeStartX: 0, dodgeTargetX: 6, animTimer: 0, cooldown: 0, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };
const isOnCrosswalk = (z) => getCrosswalkZ().some(cz => Math.abs(z - cz) <= getCrosswalkHalfDepth());

function triggerCarEvent() {
    Object.assign(carEvent, {
        active: true, phase: 'qte', progress: 24, laneX: player.position.x, carZ: player.position.z - 46,
        dodgeSide: player.position.x >= 0 ? 1 : -1, dodgeStartX: player.position.x, animTimer: 0
    });
    carEvent.dodgeTargetX = carEvent.dodgeSide * 6.0;
    if (typeof spawnCarOnRoad === 'function') spawnCarOnRoad(carEvent.laneX, carEvent.carZ);
    if (phoneOpen) togglePhone(false);
    closeVendingModal(); closeBedModal();
    player.isCrouching = false;
    setLayerRec(rig.pelvis, 0); setLayerRec(rig.headGroup, 0); rig.headGroup.visible = true;
    if (dom.qteOverlay) dom.qteOverlay.style.display = 'flex';
    if (dom.qteProgressFill) dom.qteProgressFill.style.width = '24%';
}

function mashQTE() {
    if (!carEvent.active || carEvent.phase !== 'qte') return;
    carEvent.progress = Math.min(100, carEvent.progress + 15);
    if (dom.qteProgressFill) dom.qteProgressFill.style.width = `${carEvent.progress}%`;
    if (carEvent.progress >= 100) {
        unlockBadge('frequent_flyer'); carEvent.phase = 'dodge_anim'; carEvent.animTimer = 0;
        if (dom.qteOverlay) dom.qteOverlay.style.display = 'none';
    }
}
const qteBtn = document.getElementById('qte-mash-btn');
if (qteBtn) {
    qteBtn.addEventListener('mousedown', e => { e.stopPropagation(); mashQTE(); });
    qteBtn.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); mashQTE(); });
}

function endCarEvent() {
    carEvent.active = false; carEvent.phase = 'none';
    if (typeof hideCarOnRoad === 'function') hideCarOnRoad();
    carEvent.cooldown = 3.0;
    if (!rebirthAnim.active && !lightningAnim.active) { rig.headGroup.visible = false; setLayerRec(rig.headGroup, 1); lastBodyLayer = -1; lastHeadVisible = false; }
}

function updateCarEvent(dt) {
    if (carEvent.cooldown > 0) carEvent.cooldown -= dt;
    if (!carEvent.active) {
        if (gameStarted && !player.isDead && !rebirthAnim.active && !lightningAnim.active && !sleepAnim.active && carEvent.cooldown <= 0 && Math.abs(player.position.x) < 4.4 && !isOnCrosswalk(player.position.z)) {
            triggerCarEvent();
        }
        return;
    }
    const p = player.position;
    carEvent.camPos.set(p.x + carEvent.dodgeSide * 6.5, 3.2, p.z + 5.5);
    carEvent.camLook.set(p.x * 0.5, 1.1, p.z - 2.0);
    camera.position.lerp(carEvent.camPos, Math.min(1, 10 * dt));
    camera.lookAt(carEvent.camLook);

    if (carEvent.phase === 'qte') {
        carEvent.carZ += 30 * dt;
        if (typeof updateCarPosition === 'function') updateCarPosition(carEvent.laneX, carEvent.carZ);
        carEvent.progress = Math.max(0, carEvent.progress - 22 * dt);
        if (dom.qteProgressFill) dom.qteProgressFill.style.width = `${carEvent.progress}%`;
        if (carEvent.carZ >= p.z - 2.2) {
            carEvent.phase = 'hit_anim'; carEvent.animTimer = 0;
            if (dom.qteOverlay) dom.qteOverlay.style.display = 'none';
            player.health = Math.max(5, player.health - 30); player.bleeding = true; player.bleedCause = 'car';
            player.bleedTotal = 45.0; player.bleedRemaining = 45.0; player.damageFlash = 1.0;
        }
    } else if (carEvent.phase === 'dodge_anim') {
        const t = Math.min(1, (carEvent.animTimer += dt) / 0.85);
        p.x = THREE.MathUtils.lerp(carEvent.dodgeStartX, carEvent.dodgeTargetX, t);
        p.y = Math.sin(t * Math.PI) * 1.1 + player.standingHeight;
        carEvent.carZ += 46 * dt;
        if (typeof updateCarPosition === 'function') updateCarPosition(carEvent.laneX, carEvent.carZ);
        if (t >= 1) { p.y = 0.14 + player.standingHeight; endCarEvent(); }
    } else if (carEvent.phase === 'hit_anim') {
        const t = Math.min(1, (carEvent.animTimer += dt) / 1.1);
        p.x = THREE.MathUtils.lerp(carEvent.dodgeStartX, carEvent.dodgeSide * 6.8, t);
        p.z += 4.5 * dt; carEvent.carZ += 44 * dt;
        if (typeof updateCarPosition === 'function') updateCarPosition(carEvent.laneX, carEvent.carZ);
        if (t >= 1) { p.y = 0.14 + player.standingHeight; endCarEvent(); }
    }
}

function useMedkit() {
    const held = getHeldItem();
    if (!held || held.type !== 'medkit') return;
    unlockBadge('certified_doctor');
    if (player.bleeding && !player.kidneyRemoved && player.bleedRemaining < 5.0) unlockBadge('clutch');
    player.health = Math.min(player.maxHealth, player.health + 20);
    consumeItemAtSlot(selectedSlot, 1);
    player.damageFlash = 0;
    if (!player.kidneyRemoved) {
        player.bleeding = false; player.bleedCause = null; player.bleedRemaining = 0;
        if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
        if (dom.redVignette) dom.redVignette.style.opacity = '0';
        if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
    }
}

function useBandaid() {
    const held = getHeldItem();
    if (!held || held.type !== 'bandaid' || held.count <= 0) return;
    unlockBadge('certified_doctor');
    const wasUnder5 = player.bleeding && !player.kidneyRemoved && player.bleedRemaining < 5.0;
    consumeItemAtSlot(selectedSlot, 1);
    if (player.bleeding && !player.kidneyRemoved) {
        player.bleedRemaining += 2.0;
        if (wasUnder5 && player.bleedRemaining >= 5.0) unlockBadge('clutch');
    } else if (!player.bleeding) {
        player.health = Math.min(player.maxHealth, player.health + 5);
    }
    player.activeBandaidTimer = 60.0; bandaidApplyAnim.active = true; bandaidApplyAnim.timer = 0;
}

function useSpite() {
    const held = getHeldItem();
    if (!held || held.type !== 'spite' || held.count <= 0) return;
    consumeItemAtSlot(selectedSlot, 1);
    player.thirst = Math.min(player.maxThirst, player.thirst + 30);
    player.stamina = Math.min(player.maxStamina, player.stamina + 5);
    showStatusToast('Drank Spite (+30 Thirst, +5 Stamina)', '#22c55e');
}

function useWaterBottle() {
    const held = getHeldItem();
    if (!held || held.type !== 'water' || held.count <= 0) return;
    consumeItemAtSlot(selectedSlot, 1);
    player.thirst = Math.min(player.maxThirst, player.thirst + 45);
    showStatusToast('Drank Water Bottle (+45 Thirst)', '#38bdf8');
}

function useBigNac() {
    const held = getHeldItem();
    if (!held || held.type !== 'bignac' || held.count <= 0) return;
    consumeItemAtSlot(selectedSlot, 1);
    player.hunger = Math.min(player.maxHunger, player.hunger + 45);
    player.health = Math.min(player.maxHealth, player.health + 10);
    showStatusToast('Ate Big Nac (+45 Hunger, +10 HP)', '#f59e0b');
}

function useChips() {
    const held = getHeldItem();
    if (!held || held.type !== 'chips' || held.count <= 0) return;
    consumeItemAtSlot(selectedSlot, 1);
    player.hunger = Math.min(player.maxHunger, player.hunger + 20);
    player.thirst = Math.max(0, player.thirst - 5);
    showStatusToast('Ate Chips (+20 Hunger, -5 Thirst)', '#f59e0b');
}

function usePregnancyTest() {
    const held = getHeldItem();
    if (!held || held.type !== 'pregtest' || held.count <= 0) return;
    consumeItemAtSlot(selectedSlot, 1);
    if (playerGender === 'Female' && player.didSus) {
        unlockBadge('baby_on_board');
        showStatusToast('🧪 Pregnancy Test Result: POSITIVE (2 Lines)!!', '#ef4444');
    } else {
        unlockBadge('false_alarm');
        showStatusToast('🧪 Pregnancy Test Result: NEGATIVE (1 Line)', '#f472b6');
    }
}

function getNearbyHouseDoor() {
    const houses = getHouses();
    for (let i = 0; i < houses.length; i++) {
        if (Math.hypot(player.position.x - houses[i].doorPos.x, player.position.z - houses[i].doorPos.z) < 2.2) return houses[i];
    }
    return null;
}

function getNearbyVendingMachine() {
    const vms = getVendingMachines();
    for (let i = 0; i < vms.length; i++) {
        if (Math.hypot(player.position.x - vms[i].pos.x, player.position.z - vms[i].pos.z) < 2.2) return vms[i];
    }
    return null;
}

function getNearbyBed() {
    const beds = getBeds();
    for (let i = 0; i < beds.length; i++) {
        if (Math.hypot(player.position.x - beds[i].pos.x, player.position.z - beds[i].pos.z) < 2.2) return beds[i];
    }
    return null;
}

function updateVitalsAndProps(dt) {
    const gravePos = getGravePos();
    const trashCans = getTrashCans();

    if (gameStarted && !player.isDead && !rebirthAnim.active && !sleepAnim.active) {
        player.hunger = Math.max(0, player.hunger - 0.12 * dt);
        player.thirst = Math.max(0, player.thirst - 0.18 * dt);
        if (player.hunger <= 0 || player.thirst <= 0) {
            player.health = Math.max(0, player.health - 1.2 * dt);
            if (player.health <= 0) { triggerPlayerDeath('starvation'); return; }
        }
    }

    if (player.activeBandaidTimer > 0 && !player.isDead) {
        player.activeBandaidTimer -= dt;
        if (player.activeBandaidTimer <= 0) {
            player.activeBandaidTimer = 0;
            if (typeof spawnDroppedBandaid === 'function') spawnDroppedBandaid(player.position.x, player.position.z);
            if (!player.bleeding) player.health = Math.min(player.maxHealth, player.health + 5);
        }
    }

    let prompt = null;
    if (gameStarted && !carEvent.active && !rebirthAnim.active && !lightningAnim.active && !sleepAnim.active && !player.isDead && !vendingOpen && !bedModalOpen) {
        const doorHouse = getNearbyHouseDoor();
        const nearVM = getNearbyVendingMachine();
        const nearBed = getNearbyBed();
        if (doorHouse) {
            if (!doorHouse.rented) prompt = `Press [E] to Rent ${doorHouse.name} ($5.00/week)`;
            else prompt = `Press [E] to ${doorHouse.isOpen ? 'Close' : 'Open'} Door (${doorHouse.name})`;
        } else if (nearVM) {
            prompt = 'Press [E] to Use Kitchen Vending Machine';
        } else if (nearBed) {
            prompt = 'Press [E] to Use Bed';
        } else if ((player.bleeding || player.health <= 15) && Math.hypot(player.position.x - gravePos.x, player.position.z - gravePos.z) < 2.6) {
            prompt = 'Press [E] to End Yourself Early';
        } else if (typeof usedBandaids !== 'undefined') {
            for (let i = 0; i < usedBandaids.length; i++) {
                if (Math.hypot(player.position.x - usedBandaids[i].position.x, player.position.z - usedBandaids[i].position.z) < 1.9) {
                    prompt = 'Press [E] to Pick Up Used Bandaid'; break;
                }
            }
        }
        if (!prompt && trashCans.length > 0) {
            const trashCount = getTotalItemCount('trash');
            for (let i = 0; i < trashCans.length; i++) {
                if (Math.hypot(player.position.x - trashCans[i].x, player.position.z - trashCans[i].z) < 2.1) {
                    if (trashCount > 0) prompt = `Press [E] to Throw Away Used Bandaids (${trashCount}) (+$${(trashCount * 0.25).toFixed(2)})`;
                    else if (!player.kidneyRemoved && isHoldingNothing()) prompt = 'Press [E] to Throw Away Your Own Kidney (Uncurable)';
                    break;
                }
            }
        }
    }
    if (dom.interactPrompt) { dom.interactPrompt.textContent = prompt || ''; dom.interactPrompt.style.display = prompt ? 'block' : 'none'; }

    if (player.damageFlash > 0) player.damageFlash = Math.max(0, player.damageFlash - dt * 1.4);

    if (player.bleeding && !player.isDead) {
        player.bleedRemaining = Math.max(0, player.bleedRemaining - dt);
        player.health = Math.max(0, player.health - (player.health / Math.max(0.1, player.bleedRemaining)) * dt);
        if (dom.bleedWarning) dom.bleedWarning.style.display = 'block';
        if (dom.bleedTimer) dom.bleedTimer.textContent = `${player.bleedRemaining.toFixed(1)}s`;

        const urgency = 1 - Math.min(1, player.bleedRemaining / player.bleedTotal);
        const pulse = (Math.sin(clock.elapsedTime * (4 + urgency * 10)) * 0.5 + 0.5) * 0.25;
        if (dom.redVignette) dom.redVignette.style.opacity = Math.min(1, 0.28 + urgency * 0.55 + pulse + player.damageFlash * 0.4).toFixed(3);

        if (dom.eyelidTop && dom.eyelidBottom) {
            if (player.bleedRemaining <= 5.0) {
                const barVh = Math.min(50, (1 - player.bleedRemaining / 5.0) * 50);
                dom.eyelidTop.style.height = dom.eyelidBottom.style.height = `${barVh.toFixed(1)}vh`;
            } else {
                dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
            }
        }
        if (player.health <= 0 || player.bleedRemaining <= 0) triggerPlayerDeath(player.bleedCause);
    } else if (!rebirthAnim.active && !sleepAnim.active && !player.isDead) {
        if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
        if (dom.redVignette) dom.redVignette.style.opacity = player.damageFlash.toFixed(3);
        if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
    }

    if (dom.healthFill) dom.healthFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
    if (dom.healthText) dom.healthText.textContent = Math.ceil(player.health);
    if (dom.staminaFill) dom.staminaFill.style.width = `${(player.stamina / player.maxStamina) * 100}%`;
    if (dom.staminaText) dom.staminaText.textContent = Math.ceil(player.stamina);
    if (dom.hungerFill) dom.hungerFill.style.width = `${(player.hunger / player.maxHunger) * 100}%`;
    if (dom.hungerText) dom.hungerText.textContent = Math.ceil(player.hunger);
    if (dom.thirstFill) dom.thirstFill.style.width = `${(player.thirst / player.maxThirst) * 100}%`;
    if (dom.thirstText) dom.thirstText.textContent = Math.ceil(player.thirst);
}

const keys = {}, forwardVec = new THREE.Vector3(), rightVec = new THREE.Vector3(), moveDirVec = new THREE.Vector3();

function handleInteract() {
    if (!gameStarted || carEvent.active || rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead) return;
    if (vendingOpen) { closeVendingModal(); return; }
    if (bedModalOpen) { closeBedModal(); return; }

    const gravePos = getGravePos();
    const trashCans = getTrashCans();

    const doorHouse = getNearbyHouseDoor();
    if (doorHouse) {
        if (!doorHouse.rented) {
            if (player.balance < 5.00) { showStatusToast('Need $5.00 to rent this house!', '#ef4444'); return; }
            const slotIdx = addItemToInventory('key', 1, { houseId: doorHouse.id });
            if (slotIdx === false) { showStatusToast('Inventory full! Make room for the house key.', '#ef4444'); return; }
            doorHouse.rented = true;
            addWalletTransaction(-5.00, `Rented ${doorHouse.name}`);
            unlockBadge('homeowner');
            if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(doorHouse, true);
            selectHotbarSlot(slotIdx);
            showStatusToast(`Rented ${doorHouse.name} ($5/wk) & got Key!`, '#22c55e');
        } else {
            if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(doorHouse, !doorHouse.isOpen);
        }
        return;
    }

    if (getNearbyVendingMachine()) { openVendingModal(); return; }
    if (getNearbyBed()) { openBedModal(); return; }

    if ((player.bleeding || player.health <= 15) && Math.hypot(player.position.x - gravePos.x, player.position.z - gravePos.z) < 2.6) {
        triggerPlayerDeath('depression'); return;
    }

    if (typeof usedBandaids !== 'undefined') {
        for (let i = usedBandaids.length - 1; i >= 0; i--) {
            if (Math.hypot(player.position.x - usedBandaids[i].position.x, player.position.z - usedBandaids[i].position.z) < 1.9) {
                const slotIdx = addItemToInventory('trash', 1);
                if (slotIdx !== false) { scene.remove(usedBandaids[i]); usedBandaids.splice(i, 1); selectHotbarSlot(slotIdx); }
                return;
            }
        }
    }

    for (let i = 0; i < trashCans.length; i++) {
        if (Math.hypot(player.position.x - trashCans[i].x, player.position.z - trashCans[i].z) < 2.1) {
            const trashCount = getTotalItemCount('trash');
            if (trashCount > 0) {
                unlockBadge('good_pedestrian');
                for (let b = 0; b < trashCount; b++) addWalletTransaction(0.25, 'picking up and not littering');
                removeItemsByType('trash', trashCount);
                return;
            }
            if (!player.kidneyRemoved && isHoldingNothing()) {
                player.kidneyRemoved = true; player.health = Math.max(1, player.health - 30);
                player.bleeding = true; player.bleedCause = 'kidney'; player.bleedTotal = 8.0; player.bleedRemaining = 8.0; player.damageFlash = 1.0;
                return;
            }
        }
    }

    activateHeldItem();
}

window.addEventListener('keydown', e => {
    if (!gameStarted) return;
    if (e.code === 'Escape') { if (vendingOpen) closeVendingModal(); if (bedModalOpen) closeBedModal(); return; }
    if (carEvent.active) { if (e.code === 'Space' && !e.repeat) mashQTE(); return; }
    if (rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead) return;
    keys[e.code] = true;
    if (e.code.startsWith('Digit')) { const d = parseInt(e.code.replace('Digit', ''), 10); selectHotbarSlot(d === 0 ? 9 : d - 1); }
    if (e.code === 'KeyC' && !e.repeat && !vendingOpen && !bedModalOpen) player.isCrouching = !player.isCrouching;
    if (e.code === 'Space' && !vendingOpen && !bedModalOpen && player.isGrounded && player.stamina >= 12) {
        player.velocity.y = 7.8; player.isGrounded = false; player.isCrouching = false;
        player.stamina = Math.max(0, player.stamina - 12); player.staminaRegenDelay = 0.2;
    }
    if (e.code === 'KeyE' && !e.repeat) handleInteract();
});
window.addEventListener('keyup', e => keys[e.code] = false);

let isDragging = false, prevMouse = { x: 0, y: 0 };
const canvasEl = typeof canvas !== 'undefined' ? canvas : document.getElementById('game-canvas');
if (canvasEl) {
    canvasEl.addEventListener('mousedown', e => {
        if (gameStarted && !carEvent.active && !rebirthAnim.active && !lightningAnim.active && !sleepAnim.active && !player.isDead && !vendingOpen && !bedModalOpen) {
            isDragging = true; prevMouse = { x: e.clientX, y: e.clientY };
        }
    });
}
window.addEventListener('mouseup', () => isDragging = false);
window.addEventListener('mousemove', e => {
    if (!isDragging || !gameStarted || carEvent.active || rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead || vendingOpen || bedModalOpen) return;
    player.yaw -= (e.clientX - prevMouse.x) * 0.004;
    player.pitch = THREE.MathUtils.clamp(player.pitch - (e.clientY - prevMouse.y) * 0.004, -Math.PI / 2.1, Math.PI / 2.1);
    prevMouse = { x: e.clientX, y: e.clientY };
});

document.querySelectorAll('.t-btn').forEach(btn => {
    const code = btn.getAttribute('data-key');
    btn.addEventListener('touchstart', e => {
        e.preventDefault();
        if (!gameStarted) return;
        if (carEvent.active) { if (code === 'Space') mashQTE(); return; }
        if (rebirthAnim.active || lightningAnim.active || sleepAnim.active || player.isDead) return;
        keys[code] = true;
        if (code === 'KeyC' && !vendingOpen && !bedModalOpen) player.isCrouching = !player.isCrouching;
        if (code === 'Space' && !vendingOpen && !bedModalOpen && player.isGrounded && player.stamina >= 12) {
            player.velocity.y = 7.8; player.isGrounded = false; player.stamina = Math.max(0, player.stamina - 12); player.staminaRegenDelay = 0.2;
        }
        if (code === 'KeyE') handleInteract();
    });
    btn.addEventListener('touchend', e => { e.preventDefault(); keys[code] = false; });
});

window.addEventListener('resize', () => {
    if (typeof camera === 'undefined' || typeof renderer === 'undefined') return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function resolveWorldCollisions() {
    const r = player.radius;
    const feetY = player.position.y - player.currentHeight;
    const indoors = typeof isPositionIndoors === 'function' ? isPositionIndoors(player.position.x, player.position.z) : null;
    let highest = indoors ? 0.165 : ((Math.abs(player.position.x) >= 4.5 && Math.abs(player.position.x) <= 6.9) ? 0.14 : 0);

    if (typeof colliders !== 'undefined') {
        for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < colliders.length; i++) {
                const b = colliders[i];
                const cx = THREE.MathUtils.clamp(player.position.x, b.minX, b.maxX);
                const cz = THREE.MathUtils.clamp(player.position.z, b.minZ, b.maxZ);
                const dx = player.position.x - cx, dz = player.position.z - cz;
                const dSq = dx * dx + dz * dz;
                if (dSq < r * r) {
                    if (feetY >= b.maxY - 0.25 && player.velocity.y <= 0 && b.maxY < 2.5) {
                        highest = Math.max(highest, b.maxY);
                    } else if (feetY < b.maxY - 0.25 || b.maxY >= 2.5) {
                        const dist = Math.sqrt(dSq);
                        if (dist > 0.0001) {
                            player.position.x += (dx / dist) * (r - dist);
                            player.position.z += (dz / dist) * (r - dist);
                        } else {
                            const penLeft = Math.abs(player.position.x - b.minX);
                            const penRight = Math.abs(b.maxX - player.position.x);
                            const penTop = Math.abs(player.position.z - b.minZ);
                            const penBottom = Math.abs(b.maxZ - player.position.z);
                            const minPen = Math.min(penLeft, penRight, penTop, penBottom);
                            if (minPen === penLeft) player.position.x = b.minX - r;
                            else if (minPen === penRight) player.position.x = b.maxX + r;
                            else if (minPen === penTop) player.position.z = b.minZ - r;
                            else player.position.z = b.maxZ + r;
                        }
                    }
                }
            }
        }
    }
    player.groundY = highest;
}

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const maxBound = getHalfBorder() - 0.6;

    updateWeatherEffects(dt);
    updateDayNightCycle(dt);
    updateVitalsAndProps(dt);
    updateCarEvent(dt);
    updateRebirthAnimation(dt);
    updateLightningAnimation(dt);
    updateSleepAnimation(dt);
    if (typeof updateDirtClods === 'function') updateDirtClods(dt);

    let horizSpeed = 0, isRunning = false;
    if (gameStarted && !carEvent.active && !rebirthAnim.active && !lightningAnim.active && !sleepAnim.active && !player.isDead && !vendingOpen && !bedModalOpen) {
        if (keys['ArrowLeft']) player.yaw += 2 * dt;
        if (keys['ArrowRight']) player.yaw -= 2 * dt;
        if (keys['ArrowUp']) player.pitch += 2 * dt;
        if (keys['ArrowDown']) player.pitch -= 2 * dt;
        player.pitch = THREE.MathUtils.clamp(player.pitch, -Math.PI / 2.1, Math.PI / 2.1);
        camera.rotation.y = player.yaw; camera.rotation.x = player.pitch;

        const wantsRun = !!(keys['ShiftLeft'] || keys['ShiftRight']) && !player.isCrouching;
        const sinY = Math.sin(player.yaw), cosY = Math.cos(player.yaw);
        forwardVec.set(-sinY, 0, -cosY); rightVec.set(cosY, 0, -sinY); moveDirVec.set(0, 0, 0);
        if (keys['KeyW']) moveDirVec.add(forwardVec);
        if (keys['KeyS']) moveDirVec.sub(forwardVec);
        if (keys['KeyD']) moveDirVec.add(rightVec);
        if (keys['KeyA']) moveDirVec.sub(rightVec);

        const isMoving = moveDirVec.lengthSq() > 0;
        isRunning = wantsRun && isMoving && player.stamina > 1;
        const moveSpeed = player.isCrouching ? 4.0 : (isRunning ? 12.5 : 7.0);
        if (isMoving) {
            moveDirVec.normalize();
            player.position.x += moveDirVec.x * moveSpeed * dt;
            player.position.z += moveDirVec.z * moveSpeed * dt;
            horizSpeed = moveSpeed;
        }

        player.position.x = THREE.MathUtils.clamp(player.position.x, -maxBound, maxBound);
        player.position.z = THREE.MathUtils.clamp(player.position.z, -maxBound, maxBound);
        resolveWorldCollisions();

        player.currentHeight = THREE.MathUtils.lerp(player.currentHeight, player.isCrouching ? player.crouchHeight : player.standingHeight, 12 * dt);
        player.velocity.y -= 20 * dt;
        player.position.y += player.velocity.y * dt;

        const floor = player.groundY + player.currentHeight;
        if (player.position.y <= floor) { player.position.y = floor; player.velocity.y = 0; player.isGrounded = true; }
        else player.isGrounded = false;

        if (isRunning) { player.stamina = Math.max(0, player.stamina - 22 * dt); player.staminaRegenDelay = 0.2; }
        else if (!player.isGrounded) player.staminaRegenDelay = Math.max(player.staminaRegenDelay, 0.2);
        else if (!wantsRun) {
            if (player.staminaRegenDelay > 0) player.staminaRegenDelay = Math.max(0, player.staminaRegenDelay - dt);
            else player.stamina = Math.min(player.maxStamina, player.stamina + 16 * dt);
        }

        camera.position.set(player.position.x - sinY * 0.14, player.position.y, player.position.z - cosY * 0.14);
    }

    updatePlayerRigAnimation(dt, horizSpeed, isRunning, player.isCrouching, player.isGrounded);
    if (typeof updateClouds === 'function') updateClouds(dt, currentWeather === 'Thunder' ? 3.2 : (currentWeather === 'Rain' ? 2.0 : 1.0));
    renderer.render(scene, camera);
}

function startGame() {
    buildRig();
    initCameraRig();
    applyGenderAppearance(selectedGender);
    initDefaultInventory();
    renderWeatherUI();
    renderWalletUI();
    renderBadgesUI();
    if (typeof updateClouds === 'function') updateClouds(0, 1);
    animate();
}

if (document.readyState === 'complete') startGame();
else window.addEventListener('load', startGame);
