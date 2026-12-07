const _vendingPos = typeof VENDING_POS !== 'undefined' ? VENDING_POS : new THREE.Vector3(-6.4, 0.14, -6.5);
const _gravePos = typeof GRAVE_POS !== 'undefined' ? GRAVE_POS : new THREE.Vector3(35.5, 0, 35.5);
const _cellTowerPos = typeof CELL_TOWER_POS !== 'undefined' ? CELL_TOWER_POS : new THREE.Vector3(34.0, 0, -28.0);
const _trashCans = typeof TRASH_CANS !== 'undefined' ? TRASH_CANS : [];
const _halfBorder = typeof HALF_BORDER !== 'undefined' ? HALF_BORDER : 40;
const _crosswalkZ = typeof CROSSWALK_Z !== 'undefined' ? CROSSWALK_Z : [-18, 18];
const _crosswalkHalfDepth = typeof CROSSWALK_HALF_DEPTH !== 'undefined' ? CROSSWALK_HALF_DEPTH : 2.2;
const TRANSFORMER_POS = new THREE.Vector3(7.61, 5.85, -22.0);
const TOWER_ROD_RADIUS = 14.0;

const rig = {
    root: new THREE.Group(), pelvis: new THREE.Group(), midTorso: new THREE.Group(),
    upperTorso: new THREE.Group(), neck: new THREE.Group(), headGroup: new THREE.Group(),
    leftArm: { shoulder: new THREE.Group(), elbow: new THREE.Group(), wrist: new THREE.Group() },
    rightArm: { shoulder: new THREE.Group(), elbow: new THREE.Group(), wrist: new THREE.Group() },
    leftLeg: { hip: new THREE.Group(), knee: new THREE.Group(), ankle: new THREE.Group() },
    rightLeg: { hip: new THREE.Group(), knee: new THREE.Group(), ankle: new THREE.Group() },
    phoneProp: null, flashlightProp: null, cardProp: null, medkitProp: null, bandaidProp: null,
    spiteProp: null, waterProp: null, bignacProp: null, chipsProp: null, pregtestProp: null, armBandaidWrap: null
};

function setLayerRec(o, l) {
    o.layers.set(l);
    o.children.forEach(c => setLayerRec(c, l));
}

(function buildRig() {
    const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });
    const shirt = new THREE.MeshStandardMaterial({ color: 0x0284c7 });
    const jacket = new THREE.MeshStandardMaterial({ color: 0x0369a1 });
    const pants = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const shoe = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const hair = new THREE.MeshStandardMaterial({ color: 0x2c1e16 });

    scene.add(rig.root);
    rig.pelvis.position.y = 0.92;
    rig.root.add(rig.pelvis);

    const pM = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.16, 0.18, 14), pants);
    pM.scale.set(1.12, 1, 0.72);
    rig.pelvis.add(pM);

    rig.midTorso.position.y = 0.09;
    rig.pelvis.add(rig.midTorso);

    const mM = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.22, 14), shirt);
    mM.scale.set(1.12, 1, 0.72);
    mM.position.y = 0.11;
    rig.midTorso.add(mM);

    rig.upperTorso.position.y = 0.22;
    rig.midTorso.add(rig.upperTorso);

    const uM = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.185, 0.24, 14), jacket);
    uM.scale.set(1.15, 1, 0.74);
    uM.position.y = 0.12;
    rig.upperTorso.add(uM);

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

    const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pup = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.048, 0.048].forEach(ex => {
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), eyeW);
        e.position.set(ex, 0.16, -0.132);
        e.rotation.y = Math.PI;
        const p = new THREE.Mesh(new THREE.CircleGeometry(0.01, 10), pup);
        p.position.set(ex, 0.16, -0.134);
        p.rotation.y = Math.PI;
        rig.headGroup.add(e, p);
    });
    rig.headGroup.add(hM, hCap);

    function buildArm(a, s) {
        a.shoulder.position.set(s * 0.265, 0.21, 0);
        rig.upperTorso.add(a.shoulder);
        const u = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.25, 12), jacket);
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

    const addProp = (mesh, pos, rotX = 0) => {
        mesh.position.set(...pos);
        if (rotX) mesh.rotation.x = rotX;
        mesh.visible = false;
        rig.rightArm.wrist.add(mesh);
        return mesh;
    };

    rig.phoneProp = addProp(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.165, 0.012), new THREE.MeshStandardMaterial({ color: 0x0f172a })), [-0.02, -0.055, -0.055]);
    rig.flashlightProp = addProp(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b })), [0, -0.05, -0.05], Math.PI / 2);

    const cc = new THREE.Group();
    const ccChip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.008), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    ccChip.position.set(-0.024, 0.005, 0);
    cc.add(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.054, 0.006), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.4 })), ccChip);
    rig.cardProp = addProp(cc, [-0.01, -0.055, -0.055]);

    rig.medkitProp = addProp(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.14), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), [0, -0.07, -0.06]);
    rig.bandaidProp = addProp(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.055), new THREE.MeshStandardMaterial({ color: 0xd69e66, roughness: 0.8 })), [0, -0.05, -0.05]);

    const makeBottle = (bodyMat, capMat) => {
        const g = new THREE.Group();
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), capMat);
        cap.position.y = 0.095;
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 12), bodyMat), cap);
        return addProp(g, [0, -0.05, -0.055]);
    };
    rig.spiteProp = makeBottle(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25 }), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    rig.waterProp = makeBottle(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));

    const burgerGroup = new THREE.Group();
    const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 12), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
    patty.position.y = 0.024;
    const bunTop = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
    bunTop.position.y = 0.036;
    burgerGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.025, 12), new THREE.MeshStandardMaterial({ color: 0xd97706 })), patty, bunTop);
    rig.bignacProp = addProp(burgerGroup, [0, -0.06, -0.06]);

    rig.chipsProp = addProp(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.15, 0.045), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })), [0, -0.055, -0.055]);

    const ptGroup = new THREE.Group();
    const ptCap = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.04, 0.014), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
    ptCap.position.y = -0.065;
    const ptWindow = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.032, 0.014), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    ptWindow.position.y = 0.015;
    const ptLine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.003, 0.015), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    ptLine.position.y = 0.022;
    ptGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })), ptCap, ptWindow, ptLine);
    rig.pregtestProp = addProp(ptGroup, [0, -0.05, -0.055]);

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

    rig.root.traverse(c => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
    setLayerRec(rig.headGroup, 1);
    rig.headGroup.visible = false;
})();

const maintSystem = {
    state: 'idle',
    dispatchTimer: 0,
    phaseTimer: 0,
    truckZ: -48,
    parkZ: -20.2,
    truckX: 2.35,
    waved: false,
    offeredMoney: false,
    tipCollected: false,
    honkCooldown: 0,
    beaconPhase: 0,
    truckGroup: new THREE.Group(),
    beaconMesh: null,
    workerGroup: new THREE.Group(),
    workerHead: null,
    workerLArm: new THREE.Group(),
    workerRArm: new THREE.Group(),
    workerLLeg: new THREE.Group(),
    workerRLeg: new THREE.Group(),
    ladderGroup: new THREE.Group(),
    smokePuffs: [],
    truckCollider: { minX: 999, maxX: 999, minZ: 999, maxZ: 999, maxY: 0 },
    workerCollider: { minX: 999, maxX: 999, minZ: 999, maxZ: 999, maxY: 0 }
};

(function buildMaintenanceAssets() {
    const tG = maintSystem.truckGroup;
    tG.visible = false;
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.3 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, transparent: true, opacity: 0.65 });

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.35, 2.1), bodyMat);
    cab.position.set(0, 1.05, 1.15);
    cab.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 0.08), glassMat);
    windshield.position.set(0, 1.32, 2.18);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.92, 2.7), bodyMat);
    bed.position.set(0, 0.84, -1.25);
    bed.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.22, 4.82), stripeMat);
    stripe.position.set(0, 0.85, -0.2);

    const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 12);
    wGeo.rotateZ(Math.PI / 2);
    [[-1.08, 0.42, 1.45], [1.08, 0.42, 1.45], [-1.08, 0.42, -1.55], [1.08, 0.42, -1.55]].forEach(p => {
        const w = new THREE.Mesh(wGeo, darkMat);
        w.position.set(...p);
        tG.add(w);
    });

    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.2, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    beacon.position.set(0, 1.82, 1.1);
    maintSystem.beaconMesh = beacon;

    const rackLadder = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 3.8), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 }));
    rackLadder.position.set(0.65, 1.82, -0.4);
    tG.add(cab, windshield, bed, stripe, beacon, rackLadder);
    scene.add(tG);

    const wG = maintSystem.workerGroup;
    wG.visible = false;
    const wSkin = new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.65 });
    const wVest = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.6 });
    const wJeans = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.8 });
    const wHat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.56, 12), wVest);
    torso.position.y = 1.18;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), wSkin);
    head.position.y = 1.62;
    const hatDome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), wHat);
    hatDome.position.y = 1.65;
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 14), wHat);
    hatBrim.position.set(0, 1.65, 0.03);
    maintSystem.workerHead = head;

    const armGeo = new THREE.CylinderGeometry(0.048, 0.04, 0.48, 10);
    const lMesh = new THREE.Mesh(armGeo, wSkin);
    lMesh.position.y = -0.22;
    maintSystem.workerLArm.position.set(-0.24, 1.42, 0);
    maintSystem.workerLArm.add(lMesh);

    const rMesh = new THREE.Mesh(armGeo, wSkin);
    rMesh.position.y = -0.22;
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.05), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }));
    wrench.position.set(0, -0.45, 0.08);
    maintSystem.workerRArm.position.set(0.24, 1.42, 0);
    maintSystem.workerRArm.add(rMesh, wrench);

    const legGeo = new THREE.CylinderGeometry(0.068, 0.055, 0.78, 10);
    const llMesh = new THREE.Mesh(legGeo, wJeans);
    llMesh.position.y = -0.39;
    maintSystem.workerLLeg.position.set(-0.1, 0.9, 0);
    maintSystem.workerLLeg.add(llMesh);

    const rlMesh = new THREE.Mesh(legGeo, wJeans);
    rlMesh.position.y = -0.39;
    maintSystem.workerRLeg.position.set(0.1, 0.9, 0);
    maintSystem.workerRLeg.add(rlMesh);

    wG.add(torso, head, hatDome, hatBrim, maintSystem.workerLArm, maintSystem.workerRArm, maintSystem.workerLLeg, maintSystem.workerRLeg);
    scene.add(wG);

    const lG = maintSystem.ladderGroup;
    lG.visible = false;
    const railMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.35 });
    [-0.24, 0.24].forEach(rx => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 5.7, 0.08), railMat);
        rail.position.set(rx, 2.85, 0);
        rail.castShadow = true;
        lG.add(rail);
    });
    for (let r = 0; r < 14; r++) {
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), railMat);
        rung.rotation.z = Math.PI / 2;
        rung.position.set(0, 0.38 + r * 0.38, 0);
        lG.add(rung);
    }
    lG.position.set(6.45, 0, -22.0);
    lG.rotation.z = -0.16;
    scene.add(lG);

    const sGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const sMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.65 });
    for (let i = 0; i < 10; i++) {
        const sp = new THREE.Mesh(sGeo, sMat.clone());
        sp.visible = false;
        scene.add(sp);
        maintSystem.smokePuffs.push({ mesh: sp, age: Math.random() * 1.5, vx: (Math.random() - 0.5) * 0.6, vz: (Math.random() - 0.5) * 0.6 });
    }

    if (typeof colliders !== 'undefined') {
        colliders.push(maintSystem.truckCollider, maintSystem.workerCollider);
    }
})();

function setPowerOutage(isOut) {
    if (typeof streetLampLights !== 'undefined') {
        streetLampLights.forEach(l => l.intensity = isOut ? 0.05 : 1.4);
    }
    scene.traverse(obj => {
        if (obj.isMesh && obj.material && obj.material.emissive && obj.material.emissive.getHex() === 0xfacc15) {
            obj.material.emissiveIntensity = isOut ? 0.05 : 0.9;
        }
    });
}

function playCarHorn() {
    if (!phoneSettings.sound) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        [370, 466].forEach(freq => {
            const osc = audioCtx.createOscillator();
            const gn = audioCtx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            gn.gain.setValueAtTime(0.001, now);
            gn.gain.linearRampToValueAtTime(0.18, now + 0.03);
            gn.gain.setValueAtTime(0.18, now + 0.34);
            gn.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.connect(gn);
            gn.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.44);
        });
    } catch (e) {}
}

function triggerTransformerStrike() {
    lightningFlashIntensity = 1.25;
    if (typeof spawnLightningBoltVisual === 'function') spawnLightningBoltVisual(TRANSFORMER_POS.x, TRANSFORMER_POS.z, false);
    playThunderSound(false);
    if (maintSystem.state === 'idle') {
        maintSystem.state = 'damaged';
        // 25-30 in-game minutes (1200s = 24h -> 50s = 1h -> 25-30m = 20.8-25.0s)
        maintSystem.dispatchTimer = 20.8 + Math.random() * 4.2;
        setPowerOutage(true);
        showStatusToast('⚡ Lightning hit the pole transformer! Power out!', '#f59e0b');
    }
}

function updateMaintenanceSystem(dt) {
    const m = maintSystem;
    if (m.honkCooldown > 0) m.honkCooldown -= dt;

    if (m.state !== 'idle' && m.state !== 'dispatched' && m.state !== 'leaving') {
        m.smokePuffs.forEach(p => {
            if (m.state === 'damaged' || m.state === 'arriving' || m.state === 'setup' || (m.state === 'fixing' && m.phaseTimer < 4.5)) {
                p.mesh.visible = true;
                p.age += dt;
                if (p.age > 1.4) {
                    p.age = 0;
                    p.mesh.position.set(TRANSFORMER_POS.x + (Math.random() - 0.5) * 0.25, TRANSFORMER_POS.y + 0.35, TRANSFORMER_POS.z + (Math.random() - 0.5) * 0.25);
                }
                p.mesh.position.y += 1.35 * dt;
                p.mesh.position.x += p.vx * dt;
                p.mesh.position.z += p.vz * dt;
                const sc = 0.6 + p.age * 1.1;
                p.mesh.scale.setScalar(sc);
                p.mesh.material.opacity = Math.max(0, 0.65 * (1 - p.age / 1.4));
            } else {
                p.mesh.visible = false;
            }
        });
    } else {
        m.smokePuffs.forEach(p => p.mesh.visible = false);
    }

    if (m.state === 'idle') return;

    if (m.state === 'damaged') {
        m.dispatchTimer -= dt;
        if (m.dispatchTimer <= 0) {
            m.state = 'arriving';
            m.truckZ = -48;
            m.truckGroup.visible = true;
            m.waved = false;
            m.offeredMoney = false;
            m.tipCollected = false;
        }
        return;
    }

    if (m.truckGroup.visible) {
        m.beaconPhase += dt * 10;
        if (m.beaconMesh) m.beaconMesh.material.color.setHex(Math.sin(m.beaconPhase) > 0 ? 0xf97316 : 0x7c2d12);
        Object.assign(m.truckCollider, { minX: m.truckX - 1.2, maxX: m.truckX + 1.2, minZ: m.truckZ - 2.45, maxZ: m.truckZ + 2.45, maxY: 1.9 });
    } else {
        Object.assign(m.truckCollider, { minX: 999, maxX: 999, minZ: 999, maxZ: 999, maxY: 0 });
    }

    if (m.workerGroup.visible) {
        const wx = m.workerGroup.position.x, wz = m.workerGroup.position.z;
        Object.assign(m.workerCollider, { minX: wx - 0.32, maxX: wx + 0.32, minZ: wz - 0.32, maxZ: wz + 0.32, maxY: 1.8 });
    } else {
        Object.assign(m.workerCollider, { minX: 999, maxX: 999, minZ: 999, maxZ: 999, maxY: 0 });
    }

    const distToWorker = m.workerGroup.visible ? Math.hypot(player.position.x - m.workerGroup.position.x, player.position.z - m.workerGroup.position.z) : 999;

    if (m.workerGroup.visible && !m.waved && distToWorker < 3.4 && (m.state === 'setup' || m.state === 'packup' || m.state === 'fixing')) {
        m.waved = true;
        m.offeredMoney = true;
        showStatusToast('👷 "Hey there! Here\'s $1 for keeping clear!" [Press E]', '#facc15');
    }

    if (m.state === 'arriving') {
        m.truckZ += 11.5 * dt;
        m.truckGroup.position.set(m.truckX, 0, m.truckZ);
        if (m.truckZ >= m.parkZ) {
            m.truckZ = m.parkZ;
            m.truckGroup.position.z = m.parkZ;
            m.state = 'setup';
            m.phaseTimer = 0;
            m.workerGroup.visible = true;
            m.workerGroup.position.set(m.truckX + 1.4, 0.14, m.parkZ + 0.5);
        }
    } else if (m.state === 'setup') {
        m.phaseTimer += dt;
        const tx = 6.1, tz = -22.0;
        const dx = tx - m.workerGroup.position.x, dz = tz - m.workerGroup.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.15) {
            m.workerGroup.position.x += (dx / d) * 2.4 * dt;
            m.workerGroup.position.z += (dz / d) * 2.4 * dt;
            m.workerGroup.rotation.y = Math.atan2(dx, dz);
            const sw = Math.sin(clock.elapsedTime * 10) * 0.5;
            m.workerLLeg.rotation.x = sw;
            m.workerRLeg.rotation.x = -sw;
        } else {
            m.workerLLeg.rotation.x = m.workerRLeg.rotation.x = 0;
            m.ladderGroup.visible = true;
            m.state = 'fixing';
            m.phaseTimer = 0;
        }
    } else if (m.state === 'fixing') {
        m.phaseTimer += dt;
        const climbT = Math.min(1, m.phaseTimer / 1.4);
        const descendT = m.phaseTimer > 6.6 ? Math.min(1, (m.phaseTimer - 6.6) / 1.4) : 0;
        const hRatio = climbT - descendT;
        m.workerGroup.position.set(6.45 - hRatio * 0.65, 0.14 + hRatio * 4.35, -22.0);
        m.workerGroup.rotation.y = Math.PI / 2;

        if (m.waved && m.phaseTimer < 2.2) {
            const pDx = player.position.x - m.workerGroup.position.x, pDz = player.position.z - m.workerGroup.position.z;
            m.workerGroup.rotation.y = Math.atan2(pDx, pDz);
            m.workerLArm.rotation.x = 2.6;
            m.workerLArm.rotation.z = -0.35 + Math.sin(clock.elapsedTime * 14) * 0.35;
        } else {
            m.workerLArm.rotation.x = 0.4;
            m.workerLArm.rotation.z = 0;
        }

        if (hRatio > 0.85) {
            m.workerRArm.rotation.x = 1.65 + Math.sin(clock.elapsedTime * 15) * 0.45;
        } else {
            const cl = Math.sin(clock.elapsedTime * 11) * 0.4;
            m.workerRArm.rotation.x = 1.2 + cl;
            m.workerLLeg.rotation.x = cl;
            m.workerRLeg.rotation.x = -cl;
        }

        if (m.phaseTimer >= 8.0) {
            setPowerOutage(false);
            showStatusToast('✅ Utility worker restored power!', '#22c55e');
            m.ladderGroup.visible = false;
            m.workerGroup.position.set(6.1, 0.14, -22.0);
            m.workerRArm.rotation.x = m.workerLArm.rotation.x = m.workerLArm.rotation.z = 0;
            m.state = 'packup';
            m.phaseTimer = 0;
        }
    } else if (m.state === 'packup') {
        m.phaseTimer += dt;
        const tx = m.truckX + 1.4, tz = m.parkZ + 0.5;
        const dx = tx - m.workerGroup.position.x, dz = tz - m.workerGroup.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.15) {
            m.workerGroup.position.x += (dx / d) * 2.5 * dt;
            m.workerGroup.position.z += (dz / d) * 2.5 * dt;
            m.workerGroup.rotation.y = Math.atan2(dx, dz);
            const sw = Math.sin(clock.elapsedTime * 10) * 0.5;
            m.workerLLeg.rotation.x = sw;
            m.workerRLeg.rotation.x = -sw;
        } else {
            m.workerGroup.visible = false;
            m.state = 'leaving';
        }
    } else if (m.state === 'leaving') {
        const playerInFront = Math.abs(player.position.x - m.truckX) < 1.85 && player.position.z > m.truckZ + 1.8 && player.position.z < m.truckZ + 8.5;
        if (playerInFront) {
            if (m.honkCooldown <= 0) {
                playCarHorn();
                m.honkCooldown = 1.35;
                showStatusToast('📯 BEEP BEEP! Move out from in front of the truck!', '#facc15');
            }
        } else {
            m.truckZ += 13.5 * dt;
            m.truckGroup.position.set(m.truckX, 0, m.truckZ);
            if (m.truckZ > 54) {
                m.truckGroup.visible = false;
                m.state = 'idle';
            }
        }
    }
}

const bandaidApplyAnim = { active: false, timer: 0, duration: 0.75 };
const lightningAnim = { active: false, timer: 0, duration: 1.5, startX: 0, startZ: 0, knockX: 0, knockZ: 0, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };

function startLightningAnimation() {
    Object.assign(lightningAnim, { active: true, timer: 0, startX: player.position.x, startZ: player.position.z });
    const a = Math.random() * Math.PI * 2;
    lightningAnim.knockX = Math.cos(a) * 2.2;
    lightningAnim.knockZ = Math.sin(a) * 2.2;
    if (phoneOpen) togglePhone(false);
    closeVendingModal();
    player.isCrouching = false;
    setLayerRec(rig.pelvis, 0);
    setLayerRec(rig.headGroup, 0);
    rig.headGroup.visible = true;
}

function updateLightningAnimation(dt) {
    if (!lightningAnim.active) return;
    lightningAnim.timer += dt;
    const t = lightningAnim.timer, p = player.position;
    lightningAnim.camPos.set(p.x + 4.4, 2.75, p.z + 4.6);
    lightningAnim.camLook.set(p.x, 1.0, p.z);
    camera.position.lerp(lightningAnim.camPos, Math.min(1, 10 * dt));
    camera.lookAt(lightningAnim.camLook);

    if (t > 0.35 && t < 1.15) {
        const f = (t - 0.35) / 0.8;
        p.x = THREE.MathUtils.clamp(lightningAnim.startX + lightningAnim.knockX * f, -MAX_BOUND, MAX_BOUND);
        p.z = THREE.MathUtils.clamp(lightningAnim.startZ + lightningAnim.knockZ * f, -MAX_BOUND, MAX_BOUND);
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

    const heldType = getHeldItem()?.type || null;
    rig.flashlightProp.visible = heldType === 'flashlight';
    rig.phoneProp.visible = heldType === 'phone';
    rig.medkitProp.visible = heldType === 'medkit';
    rig.bandaidProp.visible = heldType === 'bandaid';
    rig.cardProp.visible = heldType === 'card';
    rig.spiteProp.visible = heldType === 'spite';
    rig.waterProp.visible = heldType === 'water';
    rig.bignacProp.visible = heldType === 'bignac';
    rig.chipsProp.visible = heldType === 'chips';
    rig.pregtestProp.visible = heldType === 'pregtest';
    rig.armBandaidWrap.visible = player.activeBandaidTimer > 0;

    const isCutscene = carEvent.active || rebirthAnim.active || lightningAnim.active;
    const isSelfieActive = phoneOpen && cameraSelfieMode && $('app-camera')?.style.display === 'flex';
    const showHead = isCutscene || isSelfieActive;
    const targetBodyLayer = (isCrouching && !showHead) ? 1 : 0;

    if (showHead !== lastHeadVisible) {
        lastHeadVisible = showHead;
        rig.headGroup.visible = showHead;
        setLayerRec(rig.headGroup, showHead ? 0 : 1);
    }
    if (targetBodyLayer !== lastBodyLayer) {
        lastBodyLayer = targetBodyLayer;
        setLayerRec(rig.pelvis, targetBodyLayer);
        setLayerRec(rig.headGroup, showHead ? 0 : 1);
        setLayerRec(rig.rightArm.shoulder, 0);
        if (bandaidApplyAnim.active) setLayerRec(rig.leftArm.shoulder, 0);
    }

    const isMoving = horizSpeed > 0.25;
    animCycleTime = isMoving ? animCycleTime + dt * (isRunning ? 14.5 : (isCrouching ? 6.5 : 9.0)) : 0;

    const s = Math.sin(animCycleTime), c = Math.cos(animCycleTime);
    let pelvisY = 0.92, pelvisPitch = 0, midTorsoPitch = 0, upperTorsoPitch = 0;
    let lHipX = 0, lKneeX = 0, lAnkleX = 0, rHipX = 0, rKneeX = 0, rAnkleX = 0;
    let lShldrX = 0, lElbowX = 0, rShldrX = 0, rElbowX = 0, lShldrZ = 0, rShldrZ = 0;

    if (lightningAnim.active) {
        const t = lightningAnim.timer;
        if (t < 0.45) {
            const j = Math.sin(t * 75);
            pelvisY = 0.98 + Math.abs(j) * 0.14;
            pelvisPitch = -0.25 + j * 0.15;
            midTorsoPitch = -0.3 + j * 0.18;
            lShldrX = 2.3 + j * 0.4; rShldrX = 2.3 - j * 0.4;
            lElbowX = rElbowX = 0.65;
            lHipX = 0.45; lKneeX = -0.85; rHipX = -0.35; rKneeX = -0.65;
        } else {
            const getUpT = Math.max(0, (t - 1.1) / 0.4);
            pelvisY = THREE.MathUtils.lerp(0.28, 0.92, getUpT);
            pelvisPitch = THREE.MathUtils.lerp(1.3, 0, getUpT);
            lHipX = -0.35 * (1 - getUpT); lKneeX = -0.45 * (1 - getUpT);
            rHipX = 0.35 * (1 - getUpT); rKneeX = -0.75 * (1 - getUpT);
        }
    } else if (rebirthAnim.active) {
        const t = rebirthAnim.timer;
        if (t < 1.35) {
            const dFreq = Math.sin(t * 24);
            pelvisY = -0.65 + (t / 1.35) * 0.55;
            pelvisPitch = 0.25;
            lShldrX = 1.9 + dFreq * 0.65; rShldrX = 1.9 - dFreq * 0.65;
            lElbowX = rElbowX = 0.85;
            lHipX = rHipX = 0.5; lKneeX = rKneeX = -1.0;
        } else {
            const popT = Math.min(1, (t - 1.35) / 0.95);
            pelvisY = THREE.MathUtils.lerp(-0.1, 0.92, popT) + Math.sin(popT * Math.PI) * 1.15;
            lShldrX = rShldrX = 1.35 * (1 - popT * 0.5);
        }
    } else if (carEvent.active && carEvent.phase === 'dodge_anim') {
        const t = Math.min(1, carEvent.animTimer / 0.85);
        pelvisY = 0.92 + Math.sin(t * Math.PI) * 0.95;
        pelvisPitch = -0.35 * Math.sin(t * Math.PI);
        lHipX = 0.85; lKneeX = -1.35; rHipX = 0.65; rKneeX = -1.1; lShldrX = rShldrX = 1.2;
    } else if (carEvent.active && carEvent.phase === 'hit_anim') {
        const t = Math.min(1, carEvent.animTimer / 1.1);
        pelvisY = Math.max(0.28, 0.92 + Math.sin(t * Math.PI) * 1.3 - t * 0.65);
        pelvisPitch = t * 1.35;
        lHipX = -0.4; lKneeX = -0.5; rHipX = 0.3; rKneeX = -0.7; lShldrX = 1.4; rShldrX = 1.1;
    } else if (!isGrounded) {
        pelvisY = 0.96 + (player.position.y - player.currentHeight - player.groundY);
        lHipX = 0.65; lKneeX = -1.15; rHipX = 0.35; rKneeX = -0.75; lShldrX = 0.75; rShldrX = 0.55;
    } else if (isCrouching) {
        pelvisY = 0.56 + (isMoving ? Math.abs(c) * 0.025 : 0);
        pelvisPitch = -0.12;
        const st = isMoving ? 0.38 : 0;
        lHipX = 0.85 + s * st; rHipX = 0.85 - s * st;
        lKneeX = rKneeX = -1.45; lAnkleX = rAnkleX = 0.6;
        lShldrX = 0.18 - s * 0.25; rShldrX = 0.18 + s * 0.25;
        lElbowX = rElbowX = 0.55;
    } else if (isMoving && isRunning) {
        pelvisY = 0.90 + Math.abs(c) * 0.06;
        pelvisPitch = -0.10;
        lHipX = s * 0.85; lKneeX = -Math.max(0, -s) * 1.15 - 0.15;
        rHipX = -s * 0.85; rKneeX = -Math.max(0, s) * 1.15 - 0.15;
        lShldrX = -s * 0.85; rShldrX = s * 0.85; lElbowX = rElbowX = 0.85;
    } else if (isMoving) {
        pelvisY = 0.91 + Math.abs(c) * 0.025;
        lHipX = s * 0.48; lKneeX = -Math.max(0, -s) * 0.55;
        rHipX = -s * 0.48; rKneeX = -Math.max(0, s) * 0.55;
        lShldrX = -s * 0.42; rShldrX = s * 0.42; lElbowX = rElbowX = 0.25;
    } else {
        midTorsoPitch = Math.sin(clock.elapsedTime * 2.2) * 0.015;
        lElbowX = rElbowX = 0.12;
    }

    if (bandaidApplyAnim.active) {
        bandaidApplyAnim.timer += dt;
        const bt = Math.min(1, bandaidApplyAnim.timer / bandaidApplyAnim.duration);
        const pulse = Math.sin(bt * Math.PI);
        setLayerRec(rig.leftArm.shoulder, 0);
        lShldrX = 1.05 * pulse + player.pitch * 0.6; lElbowX = 1.25 * pulse; lShldrZ = -0.35 * pulse;
        rShldrX = 1.15 * pulse + player.pitch * 0.6; rElbowX = 1.35 * pulse; rShldrZ = 0.45 * pulse;
        if (bt >= 1) { bandaidApplyAnim.active = false; lastBodyLayer = -1; }
    } else if (!isCutscene && isSelfieActive) {
        rShldrX = 1.45; rElbowX = 0.35; rShldrZ = 0.18;
    } else if (!isCutscene && heldType) {
        if (heldType === 'phone' || heldType === 'card' || heldType === 'pregtest') {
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

const makeToastEl = (top, bg, border, color, zIndex, shadow) => {
    const el = document.createElement('div');
    Object.assign(el.style, {
        position: 'fixed', top, left: '50%', transform: 'translateX(-50%)',
        background: bg, border: `2px solid ${border}`, color,
        padding: '7px 18px', borderRadius: '10px', fontWeight: '700', fontSize: '14px',
        display: 'none', zIndex, boxShadow: shadow, pointerEvents: 'none'
    });
    document.body.appendChild(el);
    return el;
};

const ozoneWarningEl = makeToastEl('68px', 'rgba(14,116,144,0.92)', '#67e8f9', '#ecfeff', '36', '0 0 22px rgba(34,211,238,0.65)');
ozoneWarningEl.textContent = '⚡ you smell ozone and feel tingly';

const statusToastEl = makeToastEl('112px', 'rgba(15,23,42,0.94)', '#38bdf8', '#f8fafc', '37', '0 6px 20px rgba(0,0,0,0.5)');
let statusToastTimeout = null;
function showStatusToast(msg, borderColor = '#38bdf8') {
    statusToastEl.textContent = msg;
    statusToastEl.style.borderColor = borderColor;
    statusToastEl.style.display = 'block';
    clearTimeout(statusToastTimeout);
    statusToastTimeout = setTimeout(() => statusToastEl.style.display = 'none', 3000);
}

const SETTINGS_KEY = 'sandbox3d_phone_settings_v1';
const PHOTOS_KEY = 'sandbox3d_phone_photos_v1';
const PHONE_MAX_BYTES = 128 * 1024;
const CAMERA_RES_MODES = {
    HD: { w: 256, h: 144, badge: '256×144 • HD', q: 0.42 },
    '4K': { w: 854, h: 480, badge: '854×480 • 4K', q: 0.55 }
};
let phoneSettings = { brightness: 100, sound: true };
let savedPhotos = [], pendingPhotoCapture = false, cameraFlashOn = false, cameraSelfieMode = false, cameraResMode = 'HD', activePhotoIdx = -1;

try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (s) phoneSettings = { brightness: Math.min(100, Math.max(25, Number(s.brightness) || 100)), sound: s.sound !== false };
} catch (e) {}
try {
    const p = JSON.parse(localStorage.getItem(PHOTOS_KEY));
    if (Array.isArray(p)) savedPhotos = p;
} catch (e) {}

const saveSettings = () => { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(phoneSettings)); } catch (e) {} };
const savePhotos = () => {
    try { localStorage.setItem(PHOTOS_KEY, JSON.stringify(savedPhotos)); return true; }
    catch (e) { showStatusToast('Phone storage full!', '#ef4444'); return false; }
};

function playPhoneTone(freq = 880, dur = 0.08, type = 'sine', vol = 0.14) {
    if (!phoneSettings.sound) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator(), gn = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gn.gain.setValueAtTime(vol, audioCtx.currentTime);
        gn.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gn); gn.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + dur);
    } catch (e) {}
}

const directStrikeState = { pending: false, timer: 0, chance: 0.045, transformerChance: 0.015 };
let audioCtx = null;

function playThunderSound(direct = false) {
    if (!phoneSettings.sound) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const dur = direct ? 2.8 : 2.2, len = audioCtx.sampleRate * dur;
        const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * (direct ? 0.95 : 0.75)));
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const flt = audioCtx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(direct ? 480 : 190, audioCtx.currentTime);
        flt.frequency.exponentialRampToValueAtTime(45, audioCtx.currentTime + dur);
        const gn = audioCtx.createGain();
        gn.gain.setValueAtTime(direct ? 0.75 : 0.45, audioCtx.currentTime);
        gn.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur);
        src.connect(flt); flt.connect(gn); gn.connect(audioCtx.destination);
        src.start();
    } catch (e) {}
}

const isNearCellTower = () => Math.hypot(player.position.x - _cellTowerPos.x, player.position.z - _cellTowerPos.z) <= TOWER_ROD_RADIUS;

function triggerLightningStrike(targetPlayer = false) {
    const protectedByTower = isNearCellTower();
    if (targetPlayer && protectedByTower) {
        lightningFlashIntensity = 1.05;
        if (typeof spawnLightningBoltVisual === 'function') spawnLightningBoltVisual(_cellTowerPos.x, _cellTowerPos.z, false);
        playThunderSound(false);
        showStatusToast('🗼 Cell tower lightning rod absorbed the strike!', '#38bdf8');
        return;
    }
    lightningFlashIntensity = targetPlayer ? 1.4 : 1.0;
    const a = Math.random() * Math.PI * 2, dist = 45 + Math.random() * 95;
    const bx = targetPlayer ? player.position.x : (protectedByTower ? _cellTowerPos.x : player.position.x + Math.cos(a) * dist);
    const bz = targetPlayer ? player.position.z : (protectedByTower ? _cellTowerPos.z : player.position.z + Math.sin(a) * dist);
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
        if (currentWeather !== 'Thunder') {
            directStrikeState.pending = false;
            ozoneWarningEl.style.display = 'none';
        }
        renderWeatherUI();
    }
    if (typeof updateRainParticles === 'function') updateRainParticles(dt, player.position.x, player.position.z);

    if (directStrikeState.pending) {
        if (isNearCellTower()) {
            directStrikeState.pending = false;
            ozoneWarningEl.style.display = 'none';
            triggerLightningStrike(true);
            nextLightningCooldown = 6;
        } else if ((directStrikeState.timer -= dt) <= 0) {
            directStrikeState.pending = false;
            ozoneWarningEl.style.display = 'none';
            triggerLightningStrike(true);
            nextLightningCooldown = 6;
        }
    } else if (currentWeather === 'Thunder' && (nextLightningCooldown -= dt) <= 0) {
        const r = Math.random();
        if (maintSystem.state === 'idle' && r < directStrikeState.transformerChance) {
            triggerTransformerStrike();
            nextLightningCooldown = 5 + Math.random() * 7;
        } else if (!player.isDead && !rebirthAnim.active && !carEvent.active && !lightningAnim.active && !isNearCellTower() && r < directStrikeState.transformerChance + directStrikeState.chance) {
            directStrikeState.pending = true;
            directStrikeState.timer = 1.2;
            ozoneWarningEl.style.display = 'block';
        } else {
            triggerLightningStrike(false);
            nextLightningCooldown = 4 + Math.random() * 8;
        }
    }

    if (lightningFlashIntensity > 0) lightningFlashIntensity = Math.max(0, lightningFlashIntensity - dt * 3.8);
    if (typeof updateLightningVisualIntensity === 'function') updateLightningVisualIntensity(lightningFlashIntensity);
}

const TOTAL_CYCLE = 1200;
let cycleElapsed = 120, lastDisplayedSecond = -1, currentPhaseName = "Day", lastPhaseName = "";

const $ = id => document.getElementById(id);
const dom = {
    phoneTopTime: $('phone-top-time'), appClockTime: $('app-clock-time'), appClockPhase: $('app-clock-phase'),
    weatherIcon: $('weather-icon'), weatherTemp: $('weather-temp'), weatherDesc: $('weather-desc'),
    weatherSky: $('weather-sky'), weatherWind: $('weather-wind'), forecastList: $('forecast-list'),
    phoneModal: $('phone-modal'), phoneHome: $('phone-home'),
    healthFill: $('health-fill'), healthText: $('health-text'), staminaFill: $('stamina-fill'), staminaText: $('stamina-text'),
    hungerFill: $('hunger-fill'), hungerText: $('hunger-text'), thirstFill: $('thirst-fill'), thirstText: $('thirst-text'),
    bleedWarning: $('bleed-warning'), bleedTimer: $('bleed-timer'), qteOverlay: $('qte-overlay'),
    qteProgressFill: $('qte-progress-fill'), interactPrompt: $('interact-prompt'), deathScreen: $('death-screen'),
    redVignette: $('red-vignette'), eyelidTop: $('eyelid-top'), eyelidBottom: $('eyelid-bottom'),
    badgesList: $('badges-list'), badgesCountText: $('badges-count-text'), badgeToast: $('badge-toast'),
    badgeToastIcon: $('badge-toast-icon'), badgeToastName: $('badge-toast-name'),
    vendingModal: $('vending-modal'), vendingItemsGrid: $('vending-items-grid'), vendingBalance: $('vending-balance')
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
    { id: 'false_alarm', name: 'false alarm', icon: '🧪', desc: 'Take a pregnancy test (always negative)' }
];

let unlockedBadges = {};
try { unlockedBadges = JSON.parse(localStorage.getItem(BADGES_STORAGE_KEY)) || {}; } catch (e) {}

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
    badgeToastTimeout = setTimeout(() => {
        dom.badgeToast.style.transform = 'translateX(calc(100% + 28px))';
        dom.badgeToast.style.opacity = '0';
    }, 3600);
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
let selectedSlot = 0, flashlightOn = false, phoneOpen = false, vendingOpen = false;
let dragSourceSlot = null, dragMoved = false, suppressSlotClick = false, dragStartX = 0, dragStartY = 0;

function initDefaultInventory() {
    hotbarSlots = Array(HOTBAR_SIZE).fill(null);
    hotbarSlots[0] = { type: 'flashlight', count: 1 };
    hotbarSlots[1] = { type: 'phone', count: 1 };
    hotbarSlots[2] = { type: 'card', count: 1 };
    renderHotbarUI();
}

const getHeldItem = () => hotbarSlots[selectedSlot] || null;
const isHoldingNothing = () => getHeldItem() === null;

function addItemToInventory(type, amount = 1) {
    const meta = ITEM_META[type];
    if (!meta) return false;
    if (meta.stackable) {
        const idx = hotbarSlots.findIndex(item => item && item.type === type);
        if (idx !== -1) { hotbarSlots[idx].count += amount; renderHotbarUI(); return idx; }
    }
    const emptyIdx = hotbarSlots.findIndex(item => item === null);
    if (emptyIdx === -1) return false;
    hotbarSlots[emptyIdx] = { type, count: amount };
    renderHotbarUI();
    return emptyIdx;
}

function consumeItemAtSlot(slotIdx, amount = 1) {
    const item = hotbarSlots[slotIdx];
    if (!item) return;
    if ((item.count -= amount) <= 0) hotbarSlots[slotIdx] = null;
    renderHotbarUI();
}

const getTotalItemCount = type => hotbarSlots.reduce((sum, item) => (item?.type === type ? sum + item.count : sum), 0);

function removeItemsByType(type, amount) {
    let rem = amount;
    for (let i = 0; i < HOTBAR_SIZE && rem > 0; i++) {
        if (hotbarSlots[i]?.type === type) {
            const take = Math.min(hotbarSlots[i].count, rem);
            hotbarSlots[i].count -= take;
            rem -= take;
            if (hotbarSlots[i].count <= 0) hotbarSlots[i] = null;
        }
    }
    renderHotbarUI();
}

function swapHotbarSlots(fromIdx, toIdx) {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx || fromIdx < 0 || fromIdx >= HOTBAR_SIZE || toIdx < 0 || toIdx >= HOTBAR_SIZE) return;
    [hotbarSlots[fromIdx], hotbarSlots[toIdx]] = [hotbarSlots[toIdx], hotbarSlots[fromIdx]];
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
        const dotHtml = item.type === 'flashlight' ? `<span class="status-dot ${flashlightOn ? 'on' : ''}"></span>` : (item.type === 'phone' ? `<span class="status-dot ${phoneOpen ? 'on' : ''}"></span>` : '');
        const labelText = meta.stackable ? `${meta.label} (${item.count})` : meta.label;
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
        const targetIdx = targetEl ? Array.from(slots).indexOf(targetEl) : -1;
        if (targetIdx !== -1) swapHotbarSlots(dragSourceSlot, targetIdx);
    }
    dragSourceSlot = null; dragMoved = false; renderHotbarUI();
}

window.addEventListener('mousemove', e => moveHotbarDrag(e.clientX, e.clientY));
window.addEventListener('mouseup', e => endHotbarDrag(e.clientX, e.clientY));
window.addEventListener('touchmove', e => { if (dragSourceSlot !== null && e.touches.length) moveHotbarDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
window.addEventListener('touchend', e => { if (dragSourceSlot !== null && e.changedTouches.length) endHotbarDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY); });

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
    vendingOpen = true;
    renderVendingUI();
    dom.vendingModal.style.display = 'flex';
}

window.closeVendingModal = () => { vendingOpen = false; if (dom.vendingModal) dom.vendingModal.style.display = 'none'; };

function renderVendingUI() {
    if (!dom.vendingItemsGrid || !dom.vendingBalance) return;
    dom.vendingBalance.textContent = `$${player.balance.toFixed(2)}`;
    dom.vendingItemsGrid.innerHTML = VENDING_CATALOG.map(item => `
        <div class="vending-item-row">
            <div class="vending-item-left"><span class="vending-item-icon">${item.icon}</span><div><div class="vending-item-name">${item.name}</div><div class="vending-item-desc">${item.desc}</div></div></div>
            <button class="vending-buy-btn" type="button" ${player.balance >= item.price ? '' : 'disabled'} onclick="buyVendingItem('${item.id}')">$${item.price.toFixed(2)}</button>
        </div>
    `).join('');
}

window.buyVendingItem = function(itemId) {
    const item = VENDING_CATALOG.find(i => i.id === itemId);
    if (!item) return;
    if (player.balance < item.price) return showStatusToast('Insufficient card balance!', '#ef4444');
    if (item.id === 'medkit' && getTotalItemCount('medkit') > 0) return showStatusToast('You already have a Medkit!', '#f59e0b');
    const slotIdx = addItemToInventory(item.id, 1);
    if (slotIdx === false) return showStatusToast('Inventory full!', '#ef4444');
    addWalletTransaction(-item.price, `Vending: ${item.name}`);
    selectHotbarSlot(slotIdx);
    renderVendingUI();
    showStatusToast(`Bought ${item.name} (-$${item.price.toFixed(2)})`, '#22c55e');
};

const walletTransactions = [{ reason: 'Starting Balance', amount: 20.00 }];
(function buildExtraPhoneApps() {
    if (!dom.phoneHome || !dom.phoneModal) return;
    const screen = dom.phoneHome.parentElement;

    const brightnessOverlay = document.createElement('div');
    Object.assign(brightnessOverlay.style, {
        position: 'absolute', inset: '0', background: '#000', opacity: '0',
        pointerEvents: 'none', zIndex: '30', transition: 'opacity 0.1s linear'
    });
    screen.appendChild(brightnessOverlay);
    dom.phoneBrightnessOverlay = brightnessOverlay;

    const addHomeApp = (id, label, icon, bg) => {
        const btn = document.createElement('div');
        btn.className = 'app-icon-btn';
        btn.innerHTML = `<div class="app-icon-box" style="background:${bg};">${icon}</div><span style="font-size:11px;color:#e2e8f0;font-weight:600;">${label}</span>`;
        btn.onclick = () => window.openApp(id);
        dom.phoneHome.appendChild(btn);
    };

    addHomeApp('wallet', 'Wallet', '💳', 'linear-gradient(135deg,#059669,#10b981)');
    addHomeApp('camera', 'Camera', '📷', 'linear-gradient(135deg,#334155,#0f172a)');
    addHomeApp('photos', 'Photos', '🖼️', 'linear-gradient(135deg,#e11d48,#f59e0b)');
    addHomeApp('settings', 'Settings', '⚙️', 'linear-gradient(135deg,#475569,#1e293b)');

    const makeView = (id, html) => {
        const v = document.createElement('div');
        v.id = `app-${id}`;
        v.className = 'app-view';
        v.innerHTML = html;
        screen.appendChild(v);
        return v;
    };

    makeView('wallet', `<div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span style="font-weight:700;font-size:13px;">Wallet</span><span style="width:44px;"></span></div><div class="wallet-card"><div style="font-size:10px;opacity:0.8;letter-spacing:0.6px;text-transform:uppercase;">Credit Card Balance</div><div id="wallet-balance-text" style="font-size:24px;font-weight:800;margin:2px 0;">$20.00</div><div style="font-size:11px;opacity:0.85;font-family:monospace;">•••• •••• •••• 4026</div></div><div style="font-size:11px;font-weight:700;color:#94a3b8;margin-top:2px;">Recent Activity</div><div id="wallet-tx-list"></div>`);
    dom.walletBalanceText = $('wallet-balance-text');
    dom.walletTxList = $('wallet-tx-list');

    makeView('camera', `
        <div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span id="cam-app-title" style="font-weight:700;font-size:13px;">HD Cam</span><span id="cam-storage-mini" style="font-size:10px;color:#38bdf8;font-weight:700;"></span></div>
        <div style="flex:1;position:relative;border-radius:12px;overflow:hidden;border:1px solid rgba(148,163,184,0.28);background:#020617;display:flex;align-items:center;justify-content:center;">
            <img id="cam-live-preview" alt="Camera Viewfinder" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated;">
            <div id="cam-res-badge" style="position:absolute;top:6px;left:6px;background:rgba(2,6,23,0.75);color:#facc15;font-size:9px;font-weight:800;padding:2px 6px;border-radius:5px;">256×144 • HD</div>
            <button id="cam-res-btn" type="button" onclick="toggleCameraRes()" style="position:absolute;top:6px;right:6px;background:rgba(2,6,23,0.82);color:#38bdf8;border:1px solid rgba(56,189,248,0.45);border-radius:5px;padding:2px 7px;font-size:9px;font-weight:800;cursor:pointer;">HD</button>
            <div id="cam-last-thumb" onclick="openApp('photos')" title="Open Photos" style="display:none;position:absolute;bottom:6px;right:6px;width:44px;height:28px;border-radius:5px;border:1.5px solid #fff;overflow:hidden;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.6);"></div>
        </div>
        <div style="display:flex;gap:5px;align-items:center;">
            <button id="cam-flash-btn" type="button" onclick="toggleCameraFlash()" style="background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px 8px;font-size:11px;font-weight:700;cursor:pointer;">⚡</button>
            <button id="cam-flip-btn" type="button" onclick="toggleCameraFlip()" title="Flip Camera (Selfie)" style="background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px 8px;font-size:11px;font-weight:700;cursor:pointer;">🔄</button>
            <button id="cam-snap-btn" type="button" onclick="take144pPhoto()" style="flex:1;background:linear-gradient(135deg,#0284c7,#0ea5e9);color:#fff;border:none;border-radius:9px;padding:9px 6px;font-size:12px;font-weight:800;cursor:pointer;">📸 Snap HD</button>
            <button type="button" onclick="openApp('photos')" style="background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.3);border-radius:9px;padding:8px 8px;font-size:11px;font-weight:700;cursor:pointer;">🖼️</button>
        </div>
    `);

    makeView('photos', `
        <div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span style="font-weight:700;font-size:13px;">Photos</span><span id="photos-count-text" style="font-size:11px;color:#94a3b8;font-weight:700;">0</span></div>
        <div id="photos-grid" style="flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(2,1fr);gap:7px;align-content:start;padding-right:2px;"></div>
        <div id="photo-viewer" style="display:none;flex:1;flex-direction:column;gap:7px;background:rgba(15,23,42,0.92);border-radius:12px;padding:8px;">
            <img id="photo-viewer-img" alt="Saved Photo" style="width:100%;height:140px;object-fit:contain;background:#020617;border-radius:8px;image-rendering:pixelated;">
            <div id="photo-viewer-meta" style="font-size:10px;color:#cbd5e1;text-align:center;"></div>
            <div style="display:flex;gap:6px;">
                <button type="button" onclick="closePhotoViewer()" style="flex:1;background:#334155;color:#fff;border:none;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;">Back</button>
                <button type="button" onclick="deleteActivePhoto()" style="flex:1;background:#dc2626;color:#fff;border:none;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;">🗑️ Delete</button>
            </div>
        </div>
    `);

    makeView('settings', `
        <div class="app-header"><button class="app-back-btn" type="button" onclick="goHome()">‹ Home</button><span style="font-weight:700;font-size:13px;">Settings</span><span style="width:44px;"></span></div>
        <div style="display:flex;flex-direction:column;gap:10px;overflow-y:auto;padding-right:2px;">
            <div style="background:rgba(30,41,59,0.85);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;"><span>☀️ Brightness</span><span id="set-bright-val" style="color:#38bdf8;">100%</span></div>
                <input id="set-bright-slider" type="range" min="25" max="100" value="100" style="width:100%;accent-color:#38bdf8;cursor:pointer;">
            </div>
            <div style="background:rgba(30,41,59,0.85);border-radius:12px;padding:10px;display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:12px;font-weight:700;">🔊 Phone & Game Sound</span>
                <button id="set-sound-btn" type="button" onclick="togglePhoneSound()" style="background:#22c55e;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-size:11px;font-weight:800;cursor:pointer;">ON</button>
            </div>
            <div style="background:rgba(30,41,59,0.85);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;"><span>💾 Storage Left</span><span id="set-storage-left" style="color:#34d399;">128.0 KB</span></div>
                <div style="width:100%;height:8px;background:#0f172a;border-radius:99px;overflow:hidden;"><div id="set-storage-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#38bdf8,#f59e0b);transition:width 0.2s;"></div></div>
                <div id="set-storage-detail" style="font-size:10px;color:#94a3b8;">0.0 KB used of 128.0 KB (0 photos)</div>
                <button type="button" onclick="clearAllPhotos()" style="margin-top:2px;background:rgba(239,68,68,0.85);color:#fff;border:none;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer;">Clear Saved Photos</button>
            </div>
        </div>
    `);

    const slider = $('set-bright-slider');
    if (slider) slider.addEventListener('input', e => {
        phoneSettings.brightness = Number(e.target.value);
        saveSettings();
        applyPhoneSettingsUI();
    });
})();

const lowResCanvas = document.createElement('canvas');
lowResCanvas.width = 256;
lowResCanvas.height = 144;
const lowResCtx = lowResCanvas.getContext('2d');
lowResCtx.imageSmoothingEnabled = false;
let viewfinderFrameSkip = 0;

function syncCameraCanvasSize() {
    const cfg = CAMERA_RES_MODES[cameraResMode];
    if (lowResCanvas.width !== cfg.w || lowResCanvas.height !== cfg.h) {
        lowResCanvas.width = cfg.w;
        lowResCanvas.height = cfg.h;
        lowResCtx.imageSmoothingEnabled = false;
    }
    return cfg;
}

function drawViewfinderToLowRes(cfg) {
    lowResCtx.save();
    if (cameraSelfieMode) {
        lowResCtx.translate(cfg.w, 0);
        lowResCtx.scale(-1, 1);
    }
    lowResCtx.drawImage(canvas, 0, 0, cfg.w, cfg.h);
    lowResCtx.restore();
}

function getPhoneStorageStats() {
    const usedBytes = new Blob([localStorage.getItem(PHOTOS_KEY) || '[]', localStorage.getItem(SETTINGS_KEY) || '{}']).size;
    const leftBytes = Math.max(0, PHONE_MAX_BYTES - usedBytes);
    return { usedBytes, leftBytes, pct: Math.min(100, (usedBytes / PHONE_MAX_BYTES) * 100) };
}

function applyPhoneSettingsUI() {
    if (dom.phoneBrightnessOverlay) dom.phoneBrightnessOverlay.style.opacity = ((100 - phoneSettings.brightness) / 100 * 0.72).toFixed(2);
    const valEl = $('set-bright-val'), slider = $('set-bright-slider'), sndBtn = $('set-sound-btn');
    if (valEl) valEl.textContent = `${phoneSettings.brightness}%`;
    if (slider) slider.value = phoneSettings.brightness;
    if (sndBtn) {
        sndBtn.textContent = phoneSettings.sound ? 'ON' : 'OFF';
        sndBtn.style.background = phoneSettings.sound ? '#22c55e' : '#475569';
    }
    const { usedBytes, leftBytes, pct } = getPhoneStorageStats();
    const leftKb = (leftBytes / 1024).toFixed(1), usedKb = (usedBytes / 1024).toFixed(1), maxKb = (PHONE_MAX_BYTES / 1024).toFixed(0);
    if ($('set-storage-left')) $('set-storage-left').textContent = `${leftKb} KB free`;
    if ($('set-storage-bar')) $('set-storage-bar').style.width = `${pct.toFixed(1)}%`;
    if ($('set-storage-detail')) $('set-storage-detail').textContent = `${usedKb} KB used of ${maxKb} KB (${savedPhotos.length} photos)`;
    if ($('cam-storage-mini')) $('cam-storage-mini').textContent = `${leftKb} KB`;
}

window.togglePhoneSound = () => {
    phoneSettings.sound = !phoneSettings.sound;
    saveSettings();
    applyPhoneSettingsUI();
    if (phoneSettings.sound) playPhoneTone(740, 0.09);
};

window.toggleCameraFlash = () => {
    cameraFlashOn = !cameraFlashOn;
    const btn = $('cam-flash-btn');
    if (btn) {
        btn.style.borderColor = cameraFlashOn ? '#facc15' : 'rgba(148,163,184,0.3)';
        btn.style.color = cameraFlashOn ? '#fde047' : '#e2e8f0';
    }
};

window.toggleCameraFlip = () => {
    cameraSelfieMode = !cameraSelfieMode;
    const btn = $('cam-flip-btn');
    if (btn) {
        btn.style.borderColor = cameraSelfieMode ? '#38bdf8' : 'rgba(148,163,184,0.3)';
        btn.style.color = cameraSelfieMode ? '#38bdf8' : '#e2e8f0';
    }
    playPhoneTone(660, 0.06, 'sine', 0.1);
};

window.toggleCameraRes = () => {
    cameraResMode = cameraResMode === 'HD' ? '4K' : 'HD';
    const cfg = syncCameraCanvasSize();
    if ($('cam-app-title')) $('cam-app-title').textContent = `${cameraResMode} Cam`;
    if ($('cam-res-badge')) $('cam-res-badge').textContent = cfg.badge;
    if ($('cam-res-btn')) {
        $('cam-res-btn').textContent = cameraResMode;
        $('cam-res-btn').style.color = cameraResMode === '4K' ? '#facc15' : '#38bdf8';
        $('cam-res-btn').style.borderColor = cameraResMode === '4K' ? 'rgba(250,204,21,0.55)' : 'rgba(56,189,248,0.45)';
    }
    if ($('cam-snap-btn')) $('cam-snap-btn').textContent = `📸 Snap ${cameraResMode}`;
    playPhoneTone(880, 0.06, 'sine', 0.1);
};

window.take144pPhoto = () => {
    const minBytes = cameraResMode === '4K' ? 14000 : 2500;
    if (getPhoneStorageStats().leftBytes < minBytes) return showStatusToast('Not enough phone storage left!', '#ef4444');
    pendingPhotoCapture = true;
};

function capture144pFrame() {
    const cfg = syncCameraCanvasSize();
    drawViewfinderToLowRes(cfg);
    if (cameraFlashOn) {
        lowResCtx.fillStyle = 'rgba(255,255,255,0.28)';
        lowResCtx.fillRect(0, 0, cfg.w, cfg.h);
    }
    const dataUrl = lowResCanvas.toDataURL('image/jpeg', cfg.q);
    const entry = {
        dataUrl,
        day: currentDayNumber,
        time: dom.phoneTopTime?.textContent || '08:00 AM',
        weather: currentWeather,
        resLabel: cameraResMode,
        dims: `${cfg.w}×${cfg.h}`,
        selfie: cameraSelfieMode
    };
    savedPhotos.unshift(entry);
    if (!savePhotos()) { savedPhotos.shift(); return; }
    playPhoneTone(1046, 0.07, 'triangle', 0.16);
    applyPhoneSettingsUI();
    renderPhotosUI();
    const thumb = $('cam-last-thumb');
    if (thumb) { thumb.style.display = 'block'; thumb.innerHTML = `<img src="${dataUrl}" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated;">`; }
    showStatusToast(`📸 Saved ${cameraResMode}${cameraSelfieMode ? ' selfie' : ' photo'}!`, '#38bdf8');
}

function renderPhotosUI() {
    const grid = $('photos-grid'), countEl = $('photos-count-text');
    if (countEl) countEl.textContent = `${savedPhotos.length}`;
    if (!grid) return;
    if (!savedPhotos.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;font-size:11px;padding:28px 8px;">No photos saved.<br>Open <b>Camera</b> to take one!</div>`;
        return;
    }
    grid.innerHTML = savedPhotos.map((p, i) => `
        <div onclick="openPhotoViewer(${i})" style="background:rgba(30,41,59,0.85);border:1px solid rgba(148,163,184,0.22);border-radius:9px;overflow:hidden;cursor:pointer;">
            <img src="${p.dataUrl}" alt="Photo ${i + 1}" style="width:100%;height:64px;object-fit:cover;display:block;image-rendering:pixelated;">
            <div style="padding:3px 6px;font-size:9px;color:#cbd5e1;display:flex;justify-content:space-between;"><span>D${p.day} • ${p.resLabel || 'HD'}</span><span>${p.time}</span></div>
        </div>
    `).join('');
}

window.openPhotoViewer = idx => {
    const p = savedPhotos[idx];
    if (!p) return;
    activePhotoIdx = idx;
    if ($('photos-grid')) $('photos-grid').style.display = 'none';
    if ($('photo-viewer')) $('photo-viewer').style.display = 'flex';
    if ($('photo-viewer-img')) $('photo-viewer-img').src = p.dataUrl;
    if ($('photo-viewer-meta')) $('photo-viewer-meta').textContent = `Day ${p.day} • ${p.time} • ${p.weather} (${p.dims || '256×144'} ${p.resLabel || 'HD'}${p.selfie ? ' Selfie' : ''})`;
};

window.closePhotoViewer = () => {
    activePhotoIdx = -1;
    if ($('photo-viewer')) $('photo-viewer').style.display = 'none';
    if ($('photos-grid')) $('photos-grid').style.display = 'grid';
};

window.deleteActivePhoto = () => {
    if (activePhotoIdx < 0) return;
    savedPhotos.splice(activePhotoIdx, 1);
    savePhotos();
    closePhotoViewer();
    renderPhotosUI();
    applyPhoneSettingsUI();
};

window.clearAllPhotos = () => {
    savedPhotos = [];
    savePhotos();
    closePhotoViewer();
    renderPhotosUI();
    applyPhoneSettingsUI();
    showStatusToast('Cleared all saved photos', '#f59e0b');
};

function renderWalletUI() {
    if (!dom.walletBalanceText || !dom.walletTxList) return;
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
    const temp = (currentPhaseName === 'Day' ? 74 : (currentPhaseName === 'Night' ? 54 : 62)) - (currentWeather === 'Rain' ? 7 : (currentWeather === 'Thunder' ? 11 : 0));
    dom.weatherTemp.textContent = `${temp}°F`;
    dom.weatherIcon.textContent = currentWeather === 'Clear' ? (currentPhaseName === 'Night' ? '🌙' : '☀️') : (currentWeather === 'Rain' ? '🌧️' : '⛈️');
    dom.weatherDesc.textContent = currentWeather === 'Clear' ? 'Clear Sky' : (currentWeather === 'Rain' ? 'Steady Rain' : 'Thunderstorm');
    dom.weatherSky.textContent = currentWeather === 'Clear' ? 'Clear' : 'Overcast';
    dom.weatherWind.textContent = currentWeather === 'Thunder' ? '24 mph NNW' : '8 mph W';
    const icons = { Clear: '☀️', Rain: '🌧️', Thunder: '⛈️' };
    dom.forecastList.innerHTML = sevenDayForecast.map((e, i) => `
        <div class="forecast-row">
            <span style="color:#e2e8f0;width:74px;">${i === 0 ? 'Today' : `${WEEK_DAYS[(currentDayNumber + i) % 7]} (D${currentDayNumber + i})`}</span>
            <span>${icons[e.weather]} ${e.weather}</span>
            <span style="font-weight:600;color:#38bdf8">${e.high}° / <span style="color:#94a3b8">${e.low}°</span></span>
        </div>
    `).join('');
}

function updateDayNightCycle(dt) {
    cycleElapsed += dt;
    if (cycleElapsed >= TOTAL_CYCLE) {
        cycleElapsed %= TOTAL_CYCLE;
        currentDayNumber++;
        sevenDayForecast.shift();
        const w = genWeather(), high = w === 'Clear' ? 75 : 63;
        sevenDayForecast.push({ weather: w, high, low: high - 16 });
        currentWeather = sevenDayForecast[0].weather;
        if (typeof setRainVisible === 'function') setRainVisible(currentWeather !== 'Clear');
        renderWeatherUI();
    }

    let ang = 0, sInt = 1.15, aInt = 0.5, hrs = 6, stars = 0;
    if (cycleElapsed < 660) {
        currentPhaseName = "Day";
        const t = cycleElapsed / 660;
        ang = t * Math.PI; hrs = 6 + t * 12; skyTarget.copy(COL_DAY); lightCol.setHex(0xfffbeb);
    } else if (cycleElapsed < 720) {
        currentPhaseName = "Dusk";
        const t = (cycleElapsed - 660) / 60;
        ang = Math.PI + t * 0.18; hrs = 18 + t * 1.5; skyTarget.lerpColors(COL_DUSK, COL_NIGHT, t);
        lightCol.setHex(0xfb923c); sInt = 0.4; aInt = 0.2; stars = t * 0.9;
    } else if (cycleElapsed < 1140) {
        currentPhaseName = "Night";
        const t = (cycleElapsed - 720) / 420;
        ang = Math.PI + 0.18 + t * 2.78; hrs = (19.5 + t * 9) % 24; skyTarget.copy(COL_NIGHT);
        lightCol.setHex(0x3b82f6); sInt = 0.25; aInt = 0.14; stars = 0.95;
    } else {
        currentPhaseName = "Dawn";
        const t = (cycleElapsed - 1140) / 60;
        ang = 6.1 + t * 0.18; hrs = 4.5 + t * 1.5; skyTarget.lerpColors(COL_NIGHT, COL_DAWN, t);
        lightCol.setHex(0xfb923c); sInt = 0.6; aInt = 0.3; stars = (1 - t) * 0.9;
    }

    let fogDensity = 0.011;
    if (currentWeather !== 'Clear') {
        skyTarget.lerp(COL_STORM, 0.78); sInt *= 0.45; stars *= 0.1; fogDensity = 0.015;
    }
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
camera.add(flashLight);
flashLight.position.set(0.25, -0.2, -0.2);
const flashTarget = new THREE.Object3D();
flashTarget.position.set(0, 0, -10);
camera.add(flashTarget);
flashLight.target = flashTarget;
scene.add(camera);

function selectHotbarSlot(i) {
    if (i < 0 || i >= HOTBAR_SIZE) return;
    selectedSlot = i;
    togglePhone(getHeldItem()?.type === 'phone');
    renderHotbarUI();
}

function toggleFlashlight() {
    flashlightOn = !flashlightOn;
    flashLight.intensity = flashlightOn ? 2.8 : 0;
    renderHotbarUI();
}

function togglePhone(f) {
    phoneOpen = typeof f === 'boolean' ? f : !phoneOpen;
    if (phoneOpen && vendingOpen) closeVendingModal();
    if (dom.phoneModal) dom.phoneModal.style.display = phoneOpen ? 'flex' : 'none';
    if (phoneOpen) applyPhoneSettingsUI();
    renderHotbarUI();
}

function activateHeldItem() {
    const held = getHeldItem();
    if (!held) return;
    const actions = {
        flashlight: toggleFlashlight, phone: togglePhone, medkit: useMedkit, bandaid: useBandaid,
        spite: useSpite, water: useWaterBottle, bignac: useBigNac, chips: useChips, pregtest: usePregnancyTest,
        card: () => { togglePhone(true); window.openApp('wallet'); }
    };
    actions[held.type]?.();
}

slots.forEach((el, idx) => {
    el.addEventListener('mousedown', e => {
        if (e.button === 0 && !carEvent.active && !rebirthAnim.active && !lightningAnim.active && !player.isDead) {
            e.stopPropagation();
            beginHotbarDrag(idx, e.clientX, e.clientY);
        }
    });
    el.addEventListener('touchstart', e => {
        if (!carEvent.active && !rebirthAnim.active && !lightningAnim.active && !player.isDead && e.touches.length) {
            beginHotbarDrag(idx, e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: true });
    el.addEventListener('click', () => {
        if (suppressSlotClick) { suppressSlotClick = false; return; }
        if (carEvent.active || rebirthAnim.active || lightningAnim.active || player.isDead) return;
        selectedSlot === idx ? activateHeldItem() : selectHotbarSlot(idx);
    });
});

window.openApp = n => {
    if (dom.phoneHome) dom.phoneHome.style.display = 'none';
    document.querySelectorAll('.app-view').forEach(v => v.style.display = 'none');
    const targetApp = $(`app-${n}`);
    if (targetApp) targetApp.style.display = 'flex';
    if (n === 'wallet') renderWalletUI();
    if (n === 'badges') renderBadgesUI();
    if (n === 'photos') { closePhotoViewer(); renderPhotosUI(); }
    if (n === 'settings' || n === 'camera') applyPhoneSettingsUI();
};

window.goHome = () => {
    document.querySelectorAll('.app-view').forEach(v => v.style.display = 'none');
    if (dom.phoneHome) dom.phoneHome.style.display = 'grid';
};

const player = {
    position: new THREE.Vector3(-8, 1.66, 0), velocity: new THREE.Vector3(), yaw: 0, pitch: 0, radius: 0.38,
    standingHeight: 1.66, crouchHeight: 0.98, currentHeight: 1.66, groundY: 0, isGrounded: true, isCrouching: false,
    health: 100, maxHealth: 100, stamina: 100, maxStamina: 100, hunger: 100, maxHunger: 100, thirst: 100, maxThirst: 100,
    staminaRegenDelay: 0, bleeding: false, bleedRemaining: 0, bleedTotal: 45.0, bleedCause: null,
    kidneyRemoved: false, isDead: false, activeBandaidTimer: 0, damageFlash: 0, balance: 20.00
};

function triggerPlayerDeath(cause = null) {
    if (player.isDead) return;
    if (cause === 'depression') unlockBadge('depression');
    else if (player.kidneyRemoved) unlockBadge('botched_operation');
    else if (cause === 'car' || player.bleedCause === 'car') unlockBadge('crashed');

    Object.assign(player, { health: 0, isDead: true, bleeding: false, bleedCause: null, activeBandaidTimer: 0 });
    directStrikeState.pending = false;
    ozoneWarningEl.style.display = 'none';
    closeVendingModal();
    if (dom.interactPrompt) dom.interactPrompt.style.display = 'none';
    if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
    if (dom.redVignette) dom.redVignette.style.opacity = '0.85';
    if (dom.eyelidTop) dom.eyelidTop.style.height = '50vh';
    if (dom.eyelidBottom) dom.eyelidBottom.style.height = '50vh';
    if (dom.deathScreen) dom.deathScreen.style.display = 'flex';
}

const rebirthAnim = { active: false, timer: 0, duration: 2.3, burstSpawned: false, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };

window.rebirthPlayer = function() {
    Object.assign(player, {
        health: 100, stamina: 100, hunger: 100, thirst: 100, staminaRegenDelay: 0,
        bleeding: false, bleedRemaining: 0, bleedTotal: 45.0, bleedCause: null,
        kidneyRemoved: false, isDead: false, activeBandaidTimer: 0, damageFlash: 0, isCrouching: false,
        yaw: Math.PI, pitch: 0
    });
    player.position.set(_gravePos.x, 1.66, _gravePos.z + 0.15);
    player.velocity.set(0, 0, 0);

    initDefaultInventory();
    selectHotbarSlot(0);
    closeVendingModal();
    if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
    if (dom.deathScreen) dom.deathScreen.style.display = 'none';
    if (dom.redVignette) dom.redVignette.style.opacity = '0';
    endCarEvent();
    lightningAnim.active = false;
    Object.assign(rebirthAnim, { active: true, timer: 0, burstSpawned: false });
    setLayerRec(rig.pelvis, 0);
    setLayerRec(rig.headGroup, 0);
    rig.headGroup.visible = true;
};

function updateRebirthAnimation(dt) {
    if (!rebirthAnim.active) return;
    rebirthAnim.timer += dt;
    const t = rebirthAnim.timer, openF = Math.max(0, 1 - t / 0.65);
    if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = `${openF * 50}vh`;
    rebirthAnim.camPos.set(_gravePos.x - 3.6, 2.35, _gravePos.z + 3.8);
    rebirthAnim.camLook.set(_gravePos.x, 0.95, _gravePos.z - 0.1);
    camera.position.lerp(rebirthAnim.camPos, Math.min(1, 10 * dt));
    camera.lookAt(rebirthAnim.camLook);

    if (t >= 1.35) {
        if (!rebirthAnim.burstSpawned) {
            rebirthAnim.burstSpawned = true;
            if (typeof spawnDirtBurst === 'function') spawnDirtBurst();
        }
        player.position.z = THREE.MathUtils.lerp(_gravePos.z + 0.15, _gravePos.z + 1.55, Math.min(1, (t - 1.35) / 0.95));
    }
    if (t >= rebirthAnim.duration) {
        rebirthAnim.active = false;
        if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
        rig.headGroup.visible = false;
        setLayerRec(rig.headGroup, 1);
        lastBodyLayer = -1; lastHeadVisible = false;
    }
}

const carEvent = {
    active: false, phase: 'none', progress: 22, carZ: -45, laneX: 0,
    dodgeSide: 1, dodgeStartX: 0, dodgeTargetX: 6, animTimer: 0, cooldown: 0,
    camPos: new THREE.Vector3(), camLook: new THREE.Vector3()
};
const isOnCrosswalk = z => _crosswalkZ.some(cz => Math.abs(z - cz) <= _crosswalkHalfDepth);

function triggerCarEvent() {
    const side = player.position.x >= 0 ? 1 : -1;
    Object.assign(carEvent, {
        active: true, phase: 'qte', progress: 24, laneX: player.position.x, carZ: player.position.z - 46,
        dodgeSide: side, dodgeStartX: player.position.x, dodgeTargetX: side * 6.0, animTimer: 0
    });
    if (typeof spawnCarOnRoad === 'function') spawnCarOnRoad(carEvent.laneX, carEvent.carZ);
    if (phoneOpen) togglePhone(false);
    closeVendingModal();
    player.isCrouching = false;
    setLayerRec(rig.pelvis, 0);
    setLayerRec(rig.headGroup, 0);
    rig.headGroup.visible = true;
    if (dom.qteOverlay) dom.qteOverlay.style.display = 'flex';
    if (dom.qteProgressFill) dom.qteProgressFill.style.width = '24%';
}

function mashQTE() {
    if (!carEvent.active || carEvent.phase !== 'qte') return;
    carEvent.progress = Math.min(100, carEvent.progress + 15);
    if (dom.qteProgressFill) dom.qteProgressFill.style.width = `${carEvent.progress}%`;
    if (carEvent.progress >= 100) {
        unlockBadge('frequent_flyer');
        carEvent.phase = 'dodge_anim';
        carEvent.animTimer = 0;
        if (dom.qteOverlay) dom.qteOverlay.style.display = 'none';
    }
}
const qteBtn = $('qte-mash-btn');
if (qteBtn) {
    qteBtn.addEventListener('mousedown', e => { e.stopPropagation(); mashQTE(); });
    qteBtn.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); mashQTE(); });
}

function endCarEvent() {
    Object.assign(carEvent, { active: false, phase: 'none', cooldown: 3.0 });
    if (typeof hideCarOnRoad === 'function') hideCarOnRoad();
    if (!rebirthAnim.active && !lightningAnim.active) {
        rig.headGroup.visible = false;
        setLayerRec(rig.headGroup, 1);
        lastBodyLayer = -1; lastHeadVisible = false;
    }
}

function updateCarEvent(dt) {
    if (carEvent.cooldown > 0) carEvent.cooldown -= dt;
    if (!carEvent.active) {
        if (!player.isDead && !rebirthAnim.active && !lightningAnim.active && carEvent.cooldown <= 0 && Math.abs(player.position.x) < 4.4 && !isOnCrosswalk(player.position.z)) {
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
            Object.assign(player, { health: Math.max(5, player.health - 30), bleeding: true, bleedCause: 'car', bleedTotal: 45.0, bleedRemaining: 45.0, damageFlash: 1.0 });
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
    if (getHeldItem()?.type !== 'medkit') return;
    unlockBadge('certified_doctor');
    if (player.bleeding && !player.kidneyRemoved && player.bleedRemaining < 5.0) unlockBadge('clutch');
    player.health = Math.min(player.maxHealth, player.health + 20);
    consumeItemAtSlot(selectedSlot, 1);
    player.damageFlash = 0;
    if (!player.kidneyRemoved) {
        Object.assign(player, { bleeding: false, bleedCause: null, bleedRemaining: 0 });
        if (dom.bleedWarning) dom.bleedWarning.style.display = 'none';
        if (dom.redVignette) dom.redVignette.style.opacity = '0';
        if (dom.eyelidTop && dom.eyelidBottom) dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
    }
}

function useBandaid() {
    const held = getHeldItem();
    if (held?.type !== 'bandaid' || held.count <= 0) return;
    unlockBadge('certified_doctor');
    const wasUnder5 = player.bleeding && !player.kidneyRemoved && player.bleedRemaining < 5.0;
    consumeItemAtSlot(selectedSlot, 1);
    if (player.bleeding && !player.kidneyRemoved) {
        player.bleedRemaining += 2.0;
        if (wasUnder5 && player.bleedRemaining >= 5.0) unlockBadge('clutch');
    } else if (!player.bleeding) {
        player.health = Math.min(player.maxHealth, player.health + 5);
    }
    player.activeBandaidTimer = 60.0;
    Object.assign(bandaidApplyAnim, { active: true, timer: 0 });
}

function useSpite(){const h=getHeldItem();if(h?.type!=='spite'||h.count<=0)return;consumeItemAtSlot(selectedSlot,1);player.thirst=Math.min(player.maxThirst,player.thirst+30);player.stamina=Math.min(player.maxStamina,player.stamina+5);showStatusToast('Drank Spite (+30 Thirst, +5 Stamina)','#22c55e')}
function useWaterBottle(){const h=getHeldItem();if(h?.type!=='water'||h.count<=0)return;consumeItemAtSlot(selectedSlot,1);player.thirst=Math.min(player.maxThirst,player.thirst+45);showStatusToast('Drank Water Bottle (+45 Thirst)','#38bdf8')}
function useBigNac(){const h=getHeldItem();if(h?.type!=='bignac'||h.count<=0)return;consumeItemAtSlot(selectedSlot,1);player.hunger=Math.min(player.maxHunger,player.hunger+45);player.health=Math.min(player.maxHealth,player.health+10);showStatusToast('Ate Big Nac (+45 Hunger, +10 HP)','#f59e0b')}
function useChips(){const h=getHeldItem();if(h?.type!=='chips'||h.count<=0)return;consumeItemAtSlot(selectedSlot,1);player.hunger=Math.min(player.maxHunger,player.hunger+20);player.thirst=Math.max(0,player.thirst-5);showStatusToast('Ate Chips (+20 Hunger, -5 Thirst)','#f59e0b')}
function usePregnancyTest(){const h=getHeldItem();if(h?.type!=='pregtest'||h.count<=0)return;consumeItemAtSlot(selectedSlot,1);unlockBadge('false_alarm');showStatusToast('🧪 Pregnancy Test Result: NEGATIVE (1 Line)','#f472b6')}
function updateVitalsAndProps(dt){if(!player.isDead&&!rebirthAnim.active){player.hunger=Math.max(0,player.hunger-0.12*dt);player.thirst=Math.max(0,player.thirst-0.18*dt);if(player.hunger<=0||player.thirst<=0){player.health=Math.max(0,player.health-1.2*dt);if(player.health<=0)return triggerPlayerDeath('starvation')}}if(player.activeBandaidTimer>0&&!player.isDead&&(player.activeBandaidTimer-=dt)<=0){player.activeBandaidTimer=0;if(typeof spawnDroppedBandaid==='function')spawnDroppedBandaid(player.position.x,player.position.z);if(!player.bleeding)player.health=Math.min(player.maxHealth,player.health+5)}let prompt=null;if(!carEvent.active&&!rebirthAnim.active&&!lightningAnim.active&&!player.isDead&&!vendingOpen){if(maintState.active&&maintState.phase!=='drive_in'&&maintState.phase!=='drive_out'&&!maintState.tipClaimed&&Math.hypot(player.position.x-maintWorker.position.x,player.position.z-maintWorker.position.z)<3.0)prompt='Press [E] to Accept $1.00 Tip from Utility Worker';else if(Math.hypot(player.position.x-_vendingPos.x,player.position.z-_vendingPos.z)<2.4)prompt='Press [E] to Use Vending Machine';else if((player.bleeding||player.health<=15)&&Math.hypot(player.position.x-_gravePos.x,player.position.z-_gravePos.z)<2.6)prompt='Press [E] to End Yourself Early';else if(typeof usedBandaids!=='undefined'&&usedBandaids.some(b=>Math.hypot(player.position.x-b.position.x,player.position.z-b.position.z)<1.9))prompt='Press [E] to Pick Up Used Bandaid';else if(_trashCans.some(c=>Math.hypot(player.position.x-c.x,player.position.z-c.z)<2.1)){const tc=getTotalItemCount('trash');if(tc>0)prompt=`Press [E] to Throw Away Used Bandaids (${tc}) (+$${(tc*0.25).toFixed(2)})`;else if(!player.kidneyRemoved&&isHoldingNothing())prompt='Press [E] to Throw Away Your Own Kidney (Uncurable)'}}if(dom.interactPrompt){dom.interactPrompt.textContent=prompt||'';dom.interactPrompt.style.display=prompt?'block':'none'}if(player.damageFlash>0)player.damageFlash=Math.max(0,player.damageFlash-dt*1.4);if(player.bleeding&&!player.isDead){player.bleedRemaining=Math.max(0,player.bleedRemaining-dt);player.health=Math.max(0,player.health-(player.health/Math.max(0.1,player.bleedRemaining))*dt);if(dom.bleedWarning)dom.bleedWarning.style.display='block';if(dom.bleedTimer)dom.bleedTimer.textContent=`${player.bleedRemaining.toFixed(1)}s`;const urgency=1-Math.min(1,player.bleedRemaining/player.bleedTotal),pulse=(Math.sin(clock.elapsedTime*(4+urgency*10))*0.5+0.5)*0.25;if(dom.redVignette)dom.redVignette.style.opacity=Math.min(1,0.28+urgency*0.55+pulse+player.damageFlash*0.4).toFixed(3);if(dom.eyelidTop&&dom.eyelidBottom){const barVh=player.bleedRemaining<=5.0?Math.min(50,(1-player.bleedRemaining/5.0)*50):0;dom.eyelidTop.style.height=dom.eyelidBottom.style.height=`${barVh.toFixed(1)}vh`}if(player.health<=0||player.bleedRemaining<=0)triggerPlayerDeath(player.bleedCause)}else if(!rebirthAnim.active&&!player.isDead){if(dom.bleedWarning)dom.bleedWarning.style.display='none';if(dom.redVignette)dom.redVignette.style.opacity=player.damageFlash.toFixed(3);if(dom.eyelidTop&&dom.eyelidBottom)dom.eyelidTop.style.height=dom.eyelidBottom.style.height='0vh'}if(dom.healthFill)dom.healthFill.style.width=`${(player.health/player.maxHealth)*100}%`;if(dom.healthText)dom.healthText.textContent=Math.ceil(player.health);if(dom.staminaFill)dom.staminaFill.style.width=`${(player.stamina/player.maxStamina)*100}%`;if(dom.staminaText)dom.staminaText.textContent=Math.ceil(player.stamina);if(dom.hungerFill)dom.hungerFill.style.width=`${(player.hunger/player.maxHunger)*100}%`;if(dom.hungerText)dom.hungerText.textContent=Math.ceil(player.hunger);if(dom.thirstFill)dom.thirstFill.style.width=`${(player.thirst/player.maxThirst)*100}%`;if(dom.thirstText)dom.thirstText.textContent=Math.ceil(player.thirst)}
const keys={},forwardVec=new THREE.Vector3(),rightVec=new THREE.Vector3(),moveDirVec=new THREE.Vector3();
function handleInteract(){if(carEvent.active||rebirthAnim.active||lightningAnim.active||player.isDead)return;if(vendingOpen)return closeVendingModal();if(maintState.active&&maintState.phase!=='drive_in'&&maintState.phase!=='drive_out'&&!maintState.tipClaimed&&Math.hypot(player.position.x-maintWorker.position.x,player.position.z-maintWorker.position.z)<3.0){maintState.tipClaimed=true;addWalletTransaction(1.00,'Utility worker tip');showStatusToast('👷 Utility worker handed you $1.00!','#facc15');playPhoneTone(987,0.1,'triangle',0.16);return}if(Math.hypot(player.position.x-_vendingPos.x,player.position.z-_vendingPos.z)<2.4)return openVendingModal();if((player.bleeding||player.health<=15)&&Math.hypot(player.position.x-_gravePos.x,player.position.z-_gravePos.z)<2.6)return triggerPlayerDeath('depression');if(typeof usedBandaids!=='undefined'){for(let i=usedBandaids.length-1;i>=0;i--){if(Math.hypot(player.position.x-usedBandaids[i].position.x,player.position.z-usedBandaids[i].position.z)<1.9){const slotIdx=addItemToInventory('trash',1);if(slotIdx!==false){scene.remove(usedBandaids[i]);usedBandaids.splice(i,1);selectHotbarSlot(slotIdx)}return}}}if(_trashCans.some(c=>Math.hypot(player.position.x-c.x,player.position.z-c.z)<2.1)){const tc=getTotalItemCount('trash');if(tc>0){unlockBadge('good_pedestrian');for(let b=0;b<tc;b++)addWalletTransaction(0.25,'picking up and not littering');removeItemsByType('trash',tc);return}if(!player.kidneyRemoved&&isHoldingNothing()){Object.assign(player,{kidneyRemoved:true,health:Math.max(1,player.health-30),bleeding:true,bleedCause:'kidney',bleedTotal:8.0,bleedRemaining:8.0,damageFlash:1.0});return}}activateHeldItem()}
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&vendingOpen)return closeVendingModal();if(carEvent.active){if(e.code==='Space'&&!e.repeat)mashQTE();return}if(rebirthAnim.active||lightningAnim.active||player.isDead)return;keys[e.code]=true;if(e.code.startsWith('Digit')){const d=parseInt(e.code.replace('Digit',''),10);selectHotbarSlot(d===0?9:d-1)}if(e.code==='KeyC'&&!e.repeat&&!vendingOpen)player.isCrouching=!player.isCrouching;if(e.code==='Space'&&!vendingOpen&&player.isGrounded&&player.stamina>=12){player.velocity.y=7.8;player.isGrounded=false;player.isCrouching=false;player.stamina=Math.max(0,player.stamina-12);player.staminaRegenDelay=0.2}if(e.code==='KeyE'&&!e.repeat)handleInteract()});
window.addEventListener('keyup',e=>keys[e.code]=false);
let isDragging=false,prevMouse={x:0,y:0};
canvas.addEventListener('mousedown',e=>{if(!carEvent.active&&!rebirthAnim.active&&!lightningAnim.active&&!player.isDead&&!vendingOpen){isDragging=true;prevMouse={x:e.clientX,y:e.clientY}}});
window.addEventListener('mouseup',()=>isDragging=false);
window.addEventListener('mousemove',e=>{if(!isDragging||carEvent.active||rebirthAnim.active||lightningAnim.active||player.isDead||vendingOpen)return;player.yaw-=(e.clientX-prevMouse.x)*0.004;player.pitch=THREE.MathUtils.clamp(player.pitch-(e.clientY-prevMouse.y)*0.004,-Math.PI/2.1,Math.PI/2.1);prevMouse={x:e.clientX,y:e.clientY}});
document.querySelectorAll('.t-btn').forEach(btn=>{const code=btn.getAttribute('data-key');btn.addEventListener('touchstart',e=>{e.preventDefault();if(carEvent.active){if(code==='Space')mashQTE();return}if(rebirthAnim.active||lightningAnim.active||player.isDead)return;keys[code]=true;if(code==='KeyC'&&!vendingOpen)player.isCrouching=!player.isCrouching;if(code==='Space'&&!vendingOpen&&player.isGrounded&&player.stamina>=12){player.velocity.y=7.8;player.isGrounded=false;player.stamina=Math.max(0,player.stamina-12);player.staminaRegenDelay=0.2}if(code==='KeyE')handleInteract()});btn.addEventListener('touchend',e=>{e.preventDefault();keys[code]=false})});
window.addEventListener('resize',()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight)});
function resolveWorldCollisions(){const r=player.radius,feetY=player.position.y-player.currentHeight;let highest=(Math.abs(player.position.x)>=4.5&&Math.abs(player.position.x)<=6.9)?0.14:0;if(typeof colliders!=='undefined'){for(let i=0;i<colliders.length;i++){const b=colliders[i],cx=THREE.MathUtils.clamp(player.position.x,b.minX,b.maxX),cz=THREE.MathUtils.clamp(player.position.z,b.minZ,b.maxZ),dx=player.position.x-cx,dz=player.position.z-cz,dSq=dx*dx+dz*dz;if(dSq<r*r){if(feetY>=b.maxY-0.25&&player.velocity.y<=0)highest=Math.max(highest,b.maxY);else if(feetY<b.maxY-0.25){const dist=Math.sqrt(dSq);if(dist>0.0001){player.position.x+=(dx/dist)*(r-dist);player.position.z+=(dz/dist)*(r-dist)}else player.position.z+=r}}}}if(maintState.active&&maintTruck.visible){const cx=THREE.MathUtils.clamp(player.position.x,maintTruck.position.x-1.2,maintTruck.position.x+1.2),cz=THREE.MathUtils.clamp(player.position.z,maintTruck.position.z-2.4,maintTruck.position.z+2.4),dx=player.position.x-cx,dz=player.position.z-cz,dSq=dx*dx+dz*dz;if(dSq<r*r&&feetY<1.8){const dist=Math.sqrt(dSq);if(dist>0.0001){player.position.x+=(dx/dist)*(r-dist);player.position.z+=(dz/dist)*(r-dist)}else player.position.z+=r}}player.groundY=highest}
const clock=new THREE.Clock(),MAX_BOUND=_halfBorder-0.6;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),0.1);updateWeatherEffects(dt);updateMaintenanceEvent(dt);updateDayNightCycle(dt);updateVitalsAndProps(dt);updateCarEvent(dt);updateRebirthAnimation(dt);updateLightningAnimation(dt);if(typeof updateDirtClods==='function')updateDirtClods(dt);let horizSpeed=0,isRunning=false;if(!carEvent.active&&!rebirthAnim.active&&!lightningAnim.active&&!player.isDead&&!vendingOpen){if(keys['ArrowLeft'])player.yaw+=2*dt;if(keys['ArrowRight'])player.yaw-=2*dt;if(keys['ArrowUp'])player.pitch+=2*dt;if(keys['ArrowDown'])player.pitch-=2*dt;player.pitch=THREE.MathUtils.clamp(player.pitch,-Math.PI/2.1,Math.PI/2.1);camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;const wantsRun=!!(keys['ShiftLeft']||keys['ShiftRight'])&&!player.isCrouching,sinY=Math.sin(player.yaw),cosY=Math.cos(player.yaw);forwardVec.set(-sinY,0,-cosY);rightVec.set(cosY,0,-sinY);moveDirVec.set(0,0,0);if(keys['KeyW'])moveDirVec.add(forwardVec);if(keys['KeyS'])moveDirVec.sub(forwardVec);if(keys['KeyD'])moveDirVec.add(rightVec);if(keys['KeyA'])moveDirVec.sub(rightVec);const isMoving=moveDirVec.lengthSq()>0;isRunning=wantsRun&&isMoving&&player.stamina>1;const moveSpeed=player.isCrouching?4.0:(isRunning?12.5:7.0);if(isMoving){moveDirVec.normalize();player.position.x+=moveDirVec.x*moveSpeed*dt;player.position.z+=moveDirVec.z*moveSpeed*dt;horizSpeed=moveSpeed}player.position.x=THREE.MathUtils.clamp(player.position.x,-MAX_BOUND,MAX_BOUND);player.position.z=THREE.MathUtils.clamp(player.position.z,-MAX_BOUND,MAX_BOUND);resolveWorldCollisions();player.currentHeight=THREE.MathUtils.lerp(player.currentHeight,player.isCrouching?player.crouchHeight:player.standingHeight,12*dt);player.velocity.y-=20*dt;player.position.y+=player.velocity.y*dt;const floor=player.groundY+player.currentHeight;if(player.position.y<=floor){player.position.y=floor;player.velocity.y=0;player.isGrounded=true}else player.isGrounded=false;if(isRunning){player.stamina=Math.max(0,player.stamina-22*dt);player.staminaRegenDelay=0.2}else if(!player.isGrounded)player.staminaRegenDelay=Math.max(player.staminaRegenDelay,0.2);else if(!wantsRun){if(player.staminaRegenDelay>0)player.staminaRegenDelay=Math.max(0,player.staminaRegenDelay-dt);else player.stamina=Math.min(player.maxStamina,player.stamina+16*dt)}camera.position.set(player.position.x-sinY*0.14,player.position.y,player.position.z-cosY*0.14)}updatePlayerRigAnimation(dt,horizSpeed,isRunning,player.isCrouching,player.isGrounded);if(typeof updateClouds==='function')updateClouds(dt,currentWeather==='Thunder'?3.2:(currentWeather==='Rain'?2.0:1.0));renderer.render(scene,camera);const isCameraViewOpen=phoneOpen&&$('app-camera')?.style.display==='flex',shouldUpdateViewfinder=isCameraViewOpen&&(++viewfinderFrameSkip%4===0);if(pendingPhotoCapture||shouldUpdateViewfinder){const cfg=syncCameraCanvasSize();if(cameraSelfieMode){const origPos=camera.position.clone(),origRot=camera.rotation.clone(),sinY=Math.sin(player.yaw),cosY=Math.cos(player.yaw),rightX=cosY,rightZ=-sinY;camera.position.set(player.position.x-sinY*0.85+rightX*0.28,player.position.y-0.05,player.position.z-cosY*0.85+rightZ*0.28);camera.lookAt(player.position.x,player.position.y-0.12,player.position.z);renderer.render(scene,camera);if(pendingPhotoCapture){pendingPhotoCapture=false;capture144pFrame()}if(shouldUpdateViewfinder){drawViewfinderToLowRes(cfg);const pv=$('cam-live-preview');if(pv)pv.src=lowResCanvas.toDataURL('image/jpeg',0.35)}camera.position.copy(origPos);camera.rotation.copy(origRot);renderer.render(scene,camera)}else{if(pendingPhotoCapture){pendingPhotoCapture=false;capture144pFrame()}if(shouldUpdateViewfinder){drawViewfinderToLowRes(cfg);const pv=$('cam-live-preview');if(pv)pv.src=lowResCanvas.toDataURL('image/jpeg',0.35)}}}}
function startGame(){initDefaultInventory();renderWeatherUI();renderWalletUI();renderBadgesUI();renderPhotosUI();applyPhoneSettingsUI();if(typeof updateClouds==='function')updateClouds(0,1);animate()}
document.readyState==='complete'?startGame():window.addEventListener('load',startGame);
