const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
const fog = new THREE.FogExp2(0x7dd3fc, 0.011);
scene.fog = fog;

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.08, 350);
camera.rotation.order = 'YXZ';
camera.layers.enable(0);
camera.layers.disable(1);

const PLATFORM_SIZE = 80, HALF_BORDER = 40, CROSSWALK_Z = [-18, 18], CROSSWALK_HALF_DEPTH = 2.2;

function createCanvasTex(w, h, repX, repY, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    return t;
}

const grassTex = (rep) => createCanvasTex(256, 256, rep, rep, (ctx) => {
    ctx.fillStyle = '#3da34d'; ctx.fillRect(0, 0, 256, 256);
    const s = ['#2b8a3e', '#37b24d', '#40c057', '#2f9e44', '#51cf66', '#237032'];
    for (let i = 0; i < 2600; i++) { ctx.fillStyle = s[i % s.length]; ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
});

const roadTex = (rep) => createCanvasTex(256, 256, 1, rep, (ctx) => {
    ctx.fillStyle = '#26292e'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = i % 2 ? '#2f333a' : '#1e2024'; ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(10, 0, 6, 256); ctx.fillRect(240, 0, 6, 256);
    ctx.fillStyle = '#facc15'; ctx.fillRect(124, 24, 8, 92); ctx.fillRect(124, 152, 8, 92);
});

const walkTex = (rep) => createCanvasTex(128, 128, 1, rep, (ctx) => {
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 0, 128, 4); ctx.fillRect(0, 64, 128, 4); ctx.fillRect(0, 0, 5, 128); ctx.fillRect(123, 0, 5, 128);
});

const platform = new THREE.Mesh(new THREE.BoxGeometry(80, 2, 80), new THREE.MeshStandardMaterial({ map: grassTex(22), roughness: 0.88 }));
platform.position.y = -1; platform.receiveShadow = true;
const borderLines = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(80, 0.15, 80)), new THREE.LineBasicMaterial({ color: 0x266b31, transparent: true, opacity: 0.55 }));
borderLines.position.y = 0.08;
const outerLand = new THREE.Mesh(new THREE.PlaneGeometry(550, 550), new THREE.MeshStandardMaterial({ map: grassTex(140), color: 0x86efac, roughness: 0.95 }));
outerLand.rotation.x = -Math.PI / 2; outerLand.position.y = -0.35;
scene.add(platform, borderLines, outerLand);

(function buildRoad() {
    const r1 = new THREE.Mesh(new THREE.PlaneGeometry(9, 80), new THREE.MeshStandardMaterial({ map: roadTex(10), roughness: 0.85 }));
    r1.rotation.x = -Math.PI / 2; r1.position.y = 0.012; r1.receiveShadow = true;
    const r2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 550), new THREE.MeshStandardMaterial({ map: roadTex(68), roughness: 0.88 }));
    r2.rotation.x = -Math.PI / 2; r2.position.y = -0.335;
    scene.add(r1, r2);

    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
    CROSSWALK_Z.forEach(cz => {
        for (let sx = -3.6; sx <= 3.61; sx += 1.2) {
            const st = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 3.6), stripeMat);
            st.rotation.x = -Math.PI / 2; st.position.set(sx, 0.022, cz); st.receiveShadow = true;
            scene.add(st);
        }
    });

    const swM1 = new THREE.MeshStandardMaterial({ map: walkTex(34), roughness: 0.85 }), swM2 = new THREE.MeshStandardMaterial({ map: walkTex(220), roughness: 0.9 });
    [-5.7, 5.7].forEach(ox => {
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 80), swM1);
        s1.position.set(ox, 0.07, 0); s1.receiveShadow = true; s1.castShadow = true;
        const s2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 550), swM2);
        s2.position.set(ox, -0.28, 0);
        scene.add(s1, s2);
    });
})();

(function buildScenery() {
    const hMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 0.6, 7), new THREE.MeshStandardMaterial({ color: 0x266931, roughness: 0.9 }), 22);
    const tMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.6, 3, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }), 44);
    const lMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 5.5, 6), new THREE.MeshStandardMaterial({ color: 0x1e5626, roughness: 0.85 }), 44);
    const d = new THREE.Object3D();
    for (let i = 0; i < 22;) {
        const a = Math.random() * Math.PI * 2, dist = 62 + Math.random() * 130, r = 8 + Math.random() * 16, x = Math.cos(a) * dist, z = Math.sin(a) * dist;
        if (Math.abs(x) < r + 11) continue;
        d.position.set(x, r * 0.2 - 0.5, z); d.scale.set(r, r, r); d.rotation.set(0, Math.random() * 3, 0); d.updateMatrix();
        hMesh.setMatrixAt(i++, d.matrix);
    }
    for (let i = 0; i < 44;) {
        const a = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 135, x = Math.cos(a) * dist, z = Math.sin(a) * dist;
        if (Math.abs(x) < 10.5) continue;
        const s = 0.85 + Math.random() * 0.4; d.scale.set(s, s, s); d.rotation.set(0, Math.random() * 3, 0);
        d.position.set(x, -0.35 + 1.5 * s, z); d.updateMatrix(); tMesh.setMatrixAt(i, d.matrix);
        d.position.set(x, -0.35 + 4.5 * s, z); d.updateMatrix(); lMesh.setMatrixAt(i++, d.matrix);
    }
    scene.add(hMesh, tMesh, lMesh);
})();

const colliders = [];

// Medkit (NW Corner - 30s respawn) & Bandaid Pack
const MEDKIT_POS = new THREE.Vector3(-36.5, 0.35, -36.5);
const BANDAID_PACK_POS = new THREE.Vector3(-35.2, 0.25, -36.5);
const medkitGroup = new THREE.Group();
const bandaidPackGroup = new THREE.Group();
let medkitRespawnTimer = 0;

(function buildMedicalProps() {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.52), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    box.castShadow = true;
    const cH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.55), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const cV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.55), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    medkitGroup.add(box, cH, cV);
    medkitGroup.position.copy(MEDKIT_POS);
    scene.add(medkitGroup);

    const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.22), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }));
    pBox.castShadow = true;
    const pStripe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.24), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    bandaidPackGroup.add(pBox, pStripe);
    bandaidPackGroup.position.copy(BANDAID_PACK_POS);
    scene.add(bandaidPackGroup);
})();

// 3 Sidewalk Trash Cans & Dropped Used Bandaids
const TRASH_CANS = [new THREE.Vector3(-6.4, 0, -14), new THREE.Vector3(6.4, 0, 0), new THREE.Vector3(-6.4, 0, 14)];
const usedBandaids = [];
const bandaidStripGeo = new THREE.BoxGeometry(0.16, 0.015, 0.055);
const bandaidStripMat = new THREE.MeshStandardMaterial({ color: 0xd69e66, roughness: 0.8 });
const bandaidPadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

(function buildTrashCans() {
    const canMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65, metalness: 0.25 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    TRASH_CANS.forEach(pos => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.92, 14), canMat);
        body.position.y = 0.46; body.castShadow = true; body.receiveShadow = true;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 16), rimMat);
        rim.rotation.x = Math.PI / 2; rim.position.y = 0.92;
        g.add(body, rim);
        g.position.copy(pos);
        scene.add(g);
        colliders.push({ minX: pos.x - 0.36, maxX: pos.x + 0.36, minZ: pos.z - 0.36, maxZ: pos.z + 0.36, maxY: 0.95 });
    });
})();

function spawnDroppedBandaid(x, z) {
    const strip = new THREE.Group();
    const base = new THREE.Mesh(bandaidStripGeo, bandaidStripMat);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.056), bandaidPadMat);
    strip.add(base, pad);
    strip.position.set(x + (Math.random() - 0.5) * 0.4, 0.02, z + (Math.random() - 0.5) * 0.4);
    strip.rotation.y = Math.random() * Math.PI * 2;
    scene.add(strip);
    usedBandaids.push(strip);
}

// Corner Grave (SE Corner)
const GRAVE_POS = new THREE.Vector3(35.5, 0, 35.5);
const dirtClods = [];
(function buildGrave() {
    const sMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }), dMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }), dirtMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });
    const g = new THREE.Group(); g.position.copy(GRAVE_POS);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.55), dMat); slab.position.set(0, 0.11, -1.25);
    const stone = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.28), sMat); stone.position.set(0, 0.85, -1.25); stone.castShadow = true;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.525, 0.28, 16), sMat); top.rotation.x = Math.PI / 2; top.position.set(0, 1.52, -1.25);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 10), dirtMat); mound.scale.set(0.85, 0.22, 1.45); mound.position.set(0, 0.04, 0.15);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 2.35), dMat); trim.position.set(0, 0.07, 0.15);
    g.add(slab, stone, top, mound, trim); scene.add(g);
    colliders.push({ minX: GRAVE_POS.x - 0.8, maxX: GRAVE_POS.x + 0.8, minZ: GRAVE_POS.z - 1.6, maxZ: GRAVE_POS.z - 0.9, maxY: 1.8 });
    const cGeo = new THREE.DodecahedronGeometry(0.08, 0);
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(cGeo, dirtMat); m.visible = false; scene.add(m); dirtClods.push({ mesh: m, vel: new THREE.Vector3(), life: 0 }); }
})();

function spawnDirtBurst() {
    dirtClods.forEach(c => {
        c.mesh.visible = true; c.life = 0.9;
        c.mesh.position.set(GRAVE_POS.x + (Math.random() - 0.5) * 0.8, 0.2, GRAVE_POS.z + 0.15 + (Math.random() - 0.5) * 1.1);
        c.vel.set((Math.random() - 0.5) * 4.5, 3 + Math.random() * 3, (Math.random() - 0.5) * 4.5);
    });
}

// Car Mesh
const carGroup = new THREE.Group(); carGroup.visible = false;
const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.5 });
const CAR_COLORS = [0xdc2626, 0x16a34a, 0x2563eb, 0x64748b];
(function buildCar() {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.75, 4.6), carBodyMat); ch.position.y = 0.65; ch.castShadow = true;
    const cb = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.65, 2.4), carBodyMat); cb.position.set(0, 1.32, -0.2);
    const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12); wGeo.rotateZ(Math.PI / 2);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x111827 });
    [[-1.15, 0.4, 1.4], [1.15, 0.4, 1.4], [-1.15, 0.4, -1.4], [1.15, 0.4, -1.4]].forEach(p => { const w = new THREE.Mesh(wGeo, wMat); w.position.set(...p); carGroup.add(w); });
    carGroup.add(ch, cb); scene.add(carGroup);
})();

// Player Rig + Arm Bandaid Wrap Mesh + Credit Card Prop
const rig = {
    root: new THREE.Group(), pelvis: new THREE.Group(), midTorso: new THREE.Group(), upperTorso: new THREE.Group(), neck: new THREE.Group(), headGroup: new THREE.Group(),
    leftArm: { shoulder: new THREE.Group(), elbow: new THREE.Group(), wrist: new THREE.Group() },
    rightArm: { shoulder: new THREE.Group(), elbow: new THREE.Group(), wrist: new THREE.Group() },
    leftLeg: { hip: new THREE.Group(), knee: new THREE.Group(), ankle: new THREE.Group() },
    rightLeg: { hip: new THREE.Group(), knee: new THREE.Group(), ankle: new THREE.Group() },
    phoneProp: null, flashlightProp: null, cardProp: null, medkitProp: null, bandaidProp: null, armBandaidWrap: null
};

function setLayerRec(o, l) { o.layers.set(l); o.children.forEach(c => setLayerRec(c, l)); }

(function buildRig() {
    const skin = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 }), shirt = new THREE.MeshStandardMaterial({ color: 0x0284c7 }), jacket = new THREE.MeshStandardMaterial({ color: 0x0369a1 }), pants = new THREE.MeshStandardMaterial({ color: 0x1e293b }), shoe = new THREE.MeshStandardMaterial({ color: 0x0f172a }), hair = new THREE.MeshStandardMaterial({ color: 0x2c1e16 });
    scene.add(rig.root);
    rig.pelvis.position.y = 0.92; rig.root.add(rig.pelvis);
    const pM = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.16, 0.18, 14), pants); pM.scale.set(1.12, 1, 0.72); rig.pelvis.add(pM);
    rig.midTorso.position.y = 0.09; rig.pelvis.add(rig.midTorso);
    const mM = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.22, 14), shirt); mM.scale.set(1.12, 1, 0.72); mM.position.y = 0.11; rig.midTorso.add(mM);
    rig.upperTorso.position.y = 0.22; rig.midTorso.add(rig.upperTorso);
    const uM = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.185, 0.24, 14), jacket); uM.scale.set(1.15, 1, 0.74); uM.position.y = 0.12; rig.upperTorso.add(uM);
    rig.neck.position.y = 0.24; rig.upperTorso.add(rig.neck);
    rig.headGroup.position.y = 0.09; rig.neck.add(rig.headGroup);

    const hM = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 16), skin); hM.scale.set(0.95, 1.06, 1); hM.position.y = 0.14;
    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.143, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hair); hCap.position.set(0, 0.145, 0.008); hCap.rotation.x = 0.18;
    const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff }), pup = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.048, 0.048].forEach(ex => {
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), eyeW); e.position.set(ex, 0.16, -0.132); e.rotation.y = Math.PI;
        const p = new THREE.Mesh(new THREE.CircleGeometry(0.01, 10), pup); p.position.set(ex, 0.16, -0.134); p.rotation.y = Math.PI;
        rig.headGroup.add(e, p);
    });
    rig.headGroup.add(hM, hCap);

    function buildArm(a, s) {
        a.shoulder.position.set(s * 0.265, 0.21, 0); rig.upperTorso.add(a.shoulder);
        const u = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.25, 12), jacket); u.position.y = -0.125; a.shoulder.add(u);
        a.elbow.position.y = -0.25; a.shoulder.add(a.elbow);
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.23, 12), skin); f.position.y = -0.115; a.elbow.add(f);
        a.wrist.position.y = -0.23; a.elbow.add(a.wrist);
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skin); h.position.y = -0.045; a.wrist.add(h);
    }
    buildArm(rig.leftArm, -1); buildArm(rig.rightArm, 1);

    // Persistent bandaid wrap on left forearm
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.043, 0.055, 14), bandaidStripMat);
    wrap.position.y = -0.11; wrap.visible = false;
    rig.leftArm.elbow.add(wrap); rig.armBandaidWrap = wrap;

    // Hand props
    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.165, 0.012), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    ph.position.set(-0.02, -0.055, -0.055); ph.visible = false; rig.rightArm.wrist.add(ph); rig.phoneProp = ph;

    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    fl.rotation.x = Math.PI / 2; fl.position.set(0, -0.05, -0.05); fl.visible = false; rig.rightArm.wrist.add(fl); rig.flashlightProp = fl;

    const cc = new THREE.Group();
    const ccBody = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.054, 0.006), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.4 }));
    const ccChip = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.008), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    ccChip.position.set(-0.024, 0.005, 0);
    cc.add(ccBody, ccChip);
    cc.position.set(-0.01, -0.055, -0.055); cc.visible = false; rig.rightArm.wrist.add(cc); rig.cardProp = cc;

    const mk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.14), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    mk.position.set(0, -0.07, -0.06); mk.visible = false; rig.rightArm.wrist.add(mk); rig.medkitProp = mk;

    const bd = new THREE.Mesh(bandaidStripGeo, bandaidStripMat);
    bd.position.set(0, -0.05, -0.05); bd.visible = false; rig.rightArm.wrist.add(bd); rig.bandaidProp = bd;

    function buildLeg(l, s) {
        l.hip.position.set(s * 0.11, -0.08, 0); rig.pelvis.add(l.hip);
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.06, 0.38, 12), pants); t.position.y = -0.19; l.hip.add(t);
        l.knee.position.y = -0.38; l.hip.add(l.knee);
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.38, 12), pants); sh.position.y = -0.19; l.knee.add(sh);
        l.ankle.position.y = -0.38; l.knee.add(l.ankle);
        const ft = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.24), shoe); ft.position.set(0, -0.04, -0.05); l.ankle.add(ft);
    }
    buildLeg(rig.leftLeg, -1); buildLeg(rig.rightLeg, 1);

    rig.root.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    setLayerRec(rig.headGroup, 1); rig.headGroup.visible = false;
})();

// First-person Bandaid Application Animation State
const bandaidApplyAnim = { active: false, timer: 0, duration: 0.75 };

// Lightning Strike Cutscene
const lightningAnim = { active: false, timer: 0, duration: 1.5, startX: 0, startZ: 0, knockX: 0, knockZ: 0, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };

function startLightningAnimation() {
    lightningAnim.active = true; lightningAnim.timer = 0;
    lightningAnim.startX = player.position.x; lightningAnim.startZ = player.position.z;
    const a = Math.random() * Math.PI * 2;
    lightningAnim.knockX = Math.cos(a) * 2.2; lightningAnim.knockZ = Math.sin(a) * 2.2;
    if (phoneOpen) togglePhone(false);
    player.isCrouching = false;
    setLayerRec(rig.pelvis, 0); setLayerRec(rig.headGroup, 0); rig.headGroup.visible = true;
}

function updateLightningAnimation(dt) {
    if (!lightningAnim.active) return;
    lightningAnim.timer += dt;
    const t = lightningAnim.timer, p = player.position;
    lightningAnim.camPos.set(p.x + 4.4, 2.75, p.z + 4.6); lightningAnim.camLook.set(p.x, 1.0, p.z);
    camera.position.lerp(lightningAnim.camPos, Math.min(1, 10 * dt)); camera.lookAt(lightningAnim.camLook);
    if (t > 0.35 && t < 1.15) {
        const f = (t - 0.35) / 0.8;
        p.x = THREE.MathUtils.clamp(lightningAnim.startX + lightningAnim.knockX * f, -MAX_BOUND, MAX_BOUND);
        p.z = THREE.MathUtils.clamp(lightningAnim.startZ + lightningAnim.knockZ * f, -MAX_BOUND, MAX_BOUND);
        resolveWorldCollisions();
    }
    if (t >= lightningAnim.duration) {
        lightningAnim.active = false; p.y = player.groundY + player.currentHeight;
        if (!carEvent.active && !rebirthAnim.active) { rig.headGroup.visible = false; setLayerRec(rig.headGroup, 1); }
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
    let lShldrX = 0, lElbowX = 0, lWristX = 0, rShldrX = 0, rElbowX = 0, rWristX = 0;
    let lShldrZ = 0, rShldrZ = 0;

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

    // First-person quick bandaid wrap animation on left arm
    if (bandaidApplyAnim.active) {
        bandaidApplyAnim.timer += dt;
        const bt = Math.min(1, bandaidApplyAnim.timer / bandaidApplyAnim.duration);
        const pulse = Math.sin(bt * Math.PI);
        setLayerRec(rig.leftArm.shoulder, 0);
        lShldrX = 1.05 * pulse + player.pitch * 0.6;
        lElbowX = 1.25 * pulse;
        lShldrZ = -0.35 * pulse;
        rShldrX = 1.15 * pulse + player.pitch * 0.6;
        rElbowX = 1.35 * pulse;
        rShldrZ = 0.45 * pulse;
        if (bt >= 1) {
            bandaidApplyAnim.active = false;
            lastBodyLayer = -1;
        }
    } else if (!isCutscene) {
        if (heldType === 'phone' || heldType === 'card') { rShldrX = 0.85 + player.pitch * 0.45; rElbowX = 0.95; }
        else if (heldType === 'flashlight') { rShldrX = flashlightOn ? (0.95 + player.pitch * 0.5) : 0.45; rElbowX = 0.5; }
        else if (heldType === 'medkit' || heldType === 'bandaid') { rShldrX = 0.75; rElbowX = 0.7; }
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

// Stars, Clouds, Weather & Lightning
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
(function buildStars() {
    const pos = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
        const th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random()), r = 240;
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.cos(ph) + 10; pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, starMat));
})();

const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
const instancedClouds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cloudMat, 104);
scene.add(instancedClouds);
const cloudData = Array.from({ length: 26 }, () => ({
    x: (Math.random() - 0.5) * 320, y: 38 + Math.random() * 18, z: (Math.random() - 0.5) * 320, speed: 0.8 + Math.random() * 1.2,
    puffs: Array.from({ length: 4 }, (_, j) => ({ ox: (j - 2) * 3.5, oy: (Math.random() - 0.5) * 1.2, oz: (Math.random() - 0.5) * 3, sx: 6 + Math.random() * 6, sy: 2.5 + Math.random() * 1.5, sz: 5 + Math.random() * 5 }))
}));
const cDummy = new THREE.Object3D();
function updateClouds(dt, boost) {
    let idx = 0;
    cloudData.forEach(c => {
        c.x += c.speed * boost * dt; if (c.x > 160) c.x = -160;
        c.puffs.forEach(p => { cDummy.position.set(c.x + p.ox, c.y + p.oy, c.z + p.oz); cDummy.scale.set(p.sx, p.sy, p.sz); cDummy.updateMatrix(); instancedClouds.setMatrixAt(idx++, cDummy.matrix); });
    });
    instancedClouds.instanceMatrix.needsUpdate = true;
}

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let currentWeather = 'Clear', currentDayNumber = 1, weatherTimer = 0, nextWeatherDuration = 180;
const genWeather = () => ['Clear', 'Clear', 'Clear', 'Rain', 'Rain', 'Thunder'][Math.floor(Math.random() * 6)];
let sevenDayForecast = Array.from({ length: 7 }, (_, i) => {
    const w = i === 0 ? 'Clear' : genWeather(), high = w === 'Clear' ? 75 : (w === 'Rain' ? 65 : 61);
    return { weather: w, high, low: high - 16 };
});

const RAIN_COUNT = 2000, rainPos = new Float32Array(RAIN_COUNT * 6), rainVel = new Float32Array(RAIN_COUNT);
for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = (Math.random() - 0.5) * 90, ry = Math.random() * 45, rz = (Math.random() - 0.5) * 90;
    rainVel[i] = 28 + Math.random() * 10;
    rainPos.set([rx, ry, rz, rx - 0.12, ry - 0.85, rz], i * 6);
}
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.55 }));
rainLines.visible = false; rainLines.frustumCulled = false; scene.add(rainLines);

let lightningFlashIntensity = 0, nextLightningCooldown = 5;
const lightningLight = new THREE.PointLight(0xdbeafe, 0, 300); scene.add(lightningLight);
const boltGeo = new THREE.BufferGeometry(); boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3));
const lightningBolt = new THREE.Line(boltGeo, new THREE.LineBasicMaterial({ color: 0xffffff, fog: false }));
lightningBolt.visible = false; scene.add(lightningBolt);

const ozoneWarningEl = document.createElement('div');
ozoneWarningEl.textContent = '⚡ you smell ozone and feel tingly';
Object.assign(ozoneWarningEl.style, { position: 'fixed', top: '68px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(14,116,144,0.92)', border: '2px solid #67e8f9', color: '#ecfeff', padding: '7px 18px', borderRadius: '10px', fontWeight: '700', fontSize: '14px', display: 'none', zIndex: '36', boxShadow: '0 0 22px rgba(34,211,238,0.65)', pointerEvents: 'none' });
document.body.appendChild(ozoneWarningEl);

const directStrikeState = { pending: false, timer: 0, chance: 0.045 };
let audioCtx = null;
function playThunderSound(direct = false) {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const dur = direct ? 2.8 : 2.2, len = audioCtx.sampleRate * dur, buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * (direct ? 0.95 : 0.75)));
        const src = audioCtx.createBufferSource(); src.buffer = buf;
        const flt = audioCtx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.setValueAtTime(direct ? 480 : 190, audioCtx.currentTime); flt.frequency.exponentialRampToValueAtTime(45, audioCtx.currentTime + dur);
        const gn = audioCtx.createGain(); gn.gain.setValueAtTime(direct ? 0.75 : 0.45, audioCtx.currentTime); gn.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur);
        src.connect(flt); flt.connect(gn); gn.connect(audioCtx.destination); src.start();
    } catch (e) {}
}

function triggerLightningStrike(targetPlayer = false) {
    lightningFlashIntensity = targetPlayer ? 1.4 : 1.0;
    const a = Math.random() * Math.PI * 2, dist = 45 + Math.random() * 95;
    const bx = targetPlayer ? player.position.x : player.position.x + Math.cos(a) * dist;
    const bz = targetPlayer ? player.position.z : player.position.z + Math.sin(a) * dist;
    lightningLight.position.set(bx, 65, bz);
    const attr = boltGeo.attributes.position;
    let cx = bx, cz = bz;
    for (let i = 0; i < 12; i++) {
        if (i > 0 && i < 11) { cx += (Math.random() - 0.5) * (targetPlayer ? 2.8 : 6); cz += (Math.random() - 0.5) * (targetPlayer ? 2.8 : 6); }
        else if (i === 11 && targetPlayer) { cx = bx; cz = bz; }
        attr.setXYZ(i, cx, 75 * (1 - i / 11), cz);
    }
    attr.needsUpdate = true; lightningBolt.visible = true; playThunderSound(targetPlayer);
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
        weatherTimer = 0; nextWeatherDuration = 160 + Math.random() * 80;
        rainLines.visible = (currentWeather !== 'Clear');
        if (currentWeather !== 'Thunder') { directStrikeState.pending = false; ozoneWarningEl.style.display = 'none'; }
        renderWeatherUI();
    }
    if (rainLines.visible) {
        const p = rainGeo.attributes.position.array;
        for (let i = 0; i < RAIN_COUNT; i++) {
            const idx = i * 6, f = rainVel[i] * dt;
            p[idx + 1] -= f; p[idx + 4] -= f; p[idx] -= 1.8 * dt; p[idx + 3] -= 1.8 * dt;
            if (p[idx + 4] < 0) {
                const nx = player.position.x + (Math.random() - 0.5) * 85, nz = player.position.z + (Math.random() - 0.5) * 85, ny = 35 + Math.random() * 12;
                p.set([nx, ny, nz, nx - 0.12, ny - 0.85, nz], idx);
            }
        }
        rainGeo.attributes.position.needsUpdate = true;
    }
    if (directStrikeState.pending) {
        directStrikeState.timer -= dt;
        if (directStrikeState.timer <= 0) { directStrikeState.pending = false; ozoneWarningEl.style.display = 'none'; triggerLightningStrike(true); nextLightningCooldown = 6; }
    } else if (currentWeather === 'Thunder' && (nextLightningCooldown -= dt) <= 0) {
        if (!player.isDead && !rebirthAnim.active && !carEvent.active && !lightningAnim.active && Math.random() < directStrikeState.chance) {
            directStrikeState.pending = true; directStrikeState.timer = 1.2; ozoneWarningEl.style.display = 'block';
        } else { triggerLightningStrike(false); nextLightningCooldown = 4 + Math.random() * 8; }
    }
    if (lightningFlashIntensity > 0) {
        lightningFlashIntensity = Math.max(0, lightningFlashIntensity - dt * 3.8);
        lightningLight.intensity = lightningFlashIntensity * 4.5;
        if (lightningFlashIntensity < 0.55) lightningBolt.visible = false;
    } else lightningLight.intensity = 0;
}

// Day/Night & HUD DOM
const TOTAL_CYCLE = 1200;
let cycleElapsed = 120, lastDisplayedSecond = -1, currentPhaseName = "Day", lastPhaseName = "";

const dom = {
    phoneTopTime: document.getElementById('phone-top-time'), appClockTime: document.getElementById('app-clock-time'), appClockPhase: document.getElementById('app-clock-phase'),
    weatherIcon: document.getElementById('weather-icon'), weatherTemp: document.getElementById('weather-temp'), weatherDesc: document.getElementById('weather-desc'),
    weatherSky: document.getElementById('weather-sky'), weatherWind: document.getElementById('weather-wind'), forecastList: document.getElementById('forecast-list'),
    phoneModal: document.getElementById('phone-modal'), phoneHome: document.getElementById('phone-home'),
    healthFill: document.getElementById('health-fill'), healthText: document.getElementById('health-text'),
    staminaFill: document.getElementById('stamina-fill'), staminaText: document.getElementById('stamina-text'),
    bleedWarning: document.getElementById('bleed-warning'), bleedTimer: document.getElementById('bleed-timer'),
    qteOverlay: document.getElementById('qte-overlay'), qteProgressFill: document.getElementById('qte-progress-fill'),
    interactPrompt: document.getElementById('interact-prompt'), deathScreen: document.getElementById('death-screen'),
    redVignette: document.getElementById('red-vignette'), eyelidTop: document.getElementById('eyelid-top'), eyelidBottom: document.getElementById('eyelid-bottom'),
    badgesList: document.getElementById('badges-list'), badgesCountText: document.getElementById('badges-count-text'),
    badgeToast: document.getElementById('badge-toast'), badgeToastIcon: document.getElementById('badge-toast-icon'), badgeToastName: document.getElementById('badge-toast-name')
};

// Persistent Badges System (Saved to localStorage)
const BADGES_STORAGE_KEY = 'sandbox3d_unlocked_badges_v1';
const BADGE_DEFS = [
    { id: 'crashed', name: 'crashed', icon: '🚗', desc: 'Die from a car crash' },
    { id: 'botched_operation', name: 'botched operation', icon: '🫀', desc: 'Die after throwing away your own kidney' },
    { id: 'depression', name: 'depression', icon: '🪦', desc: 'Accept your fate early at the grave' },
    { id: 'good_pedestrian', name: 'good pedestrian badge', icon: '♻️', desc: 'Throw away a used bandaid for the first time' },
    { id: 'lightning_lucky', name: "I'm lucky... or unlucky", icon: '⚡', desc: 'Get struck directly by lightning' },
    { id: 'certified_doctor', name: 'certified doctor', icon: '🩺', desc: 'Use a medkit or bandaid' },
    { id: 'clutch', name: 'clutch', icon: '⏱️', desc: 'Save yourself with less than 5 seconds left' },
    { id: 'frequent_flyer', name: 'frequent flyer', icon: '✈️', desc: 'Avoid a car crash' }
];

let unlockedBadges = {};
try {
    const saved = localStorage.getItem(BADGES_STORAGE_KEY);
    if (saved) unlockedBadges = JSON.parse(saved) || {};
} catch (e) { unlockedBadges = {}; }

if (dom.badgeToast) {
    Object.assign(dom.badgeToast.style, {
        display: 'flex',
        transform: 'translateX(calc(100% + 28px))',
        opacity: '0',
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
        return `
            <div class="badge-item ${isUnlocked ? '' : 'locked'}">
                <div class="badge-icon">${isUnlocked ? b.icon : '🔒'}</div>
                <div class="badge-info">
                    <div class="badge-title">${b.name}</div>
                    <div class="badge-desc">${b.desc}</div>
                </div>
            </div>
        `;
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

// Dynamic 10-Slot Hotbar Inventory System (Drag-and-Drop + First-Available-Slot)
const HOTBAR_SIZE = 10;
const slots = document.querySelectorAll('.hotbar-slot');
const ITEM_META = {
    flashlight: { icon: '🔦', label: 'Light', stackable: false },
    phone: { icon: '📱', label: 'Phone', stackable: false },
    card: { icon: '💳', label: 'Card', stackable: false },
    medkit: { icon: '🧰', label: 'Medkit', stackable: false },
    bandaid: { icon: '🩹', label: 'Bandaid', stackable: true },
    trash: { icon: '🗑️', label: 'Trash', stackable: true }
};

let hotbarSlots = Array(HOTBAR_SIZE).fill(null);
let selectedSlot = 0, flashlightOn = false, phoneOpen = false;
let dragSourceSlot = null, dragMoved = false, suppressSlotClick = false;

function initDefaultInventory() {
    hotbarSlots = Array(HOTBAR_SIZE).fill(null);
    hotbarSlots[0] = { type: 'flashlight', count: 1 };
    hotbarSlots[1] = { type: 'phone', count: 1 };
    hotbarSlots[2] = { type: 'card', count: 1 };
    renderHotbarUI();
}

function getHeldItem() {
    return hotbarSlots[selectedSlot] || null;
}

const isHoldingNothing = () => getHeldItem() === null;

function addItemToInventory(type, amount = 1) {
    const meta = ITEM_META[type];
    if (!meta) return false;
    if (meta.stackable) {
        const existingIdx = hotbarSlots.findIndex(item => item && item.type === type);
        if (existingIdx !== -1) {
            hotbarSlots[existingIdx].count += amount;
            renderHotbarUI();
            return existingIdx;
        }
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
        if (!item) {
            el.innerHTML = `<span class="slot-key">${keyNum}</span>`;
            return;
        }
        const meta = ITEM_META[item.type];
        let dotHtml = '';
        if (item.type === 'flashlight') dotHtml = `<span class="status-dot ${flashlightOn ? 'on' : ''}"></span>`;
        else if (item.type === 'phone') dotHtml = `<span class="status-dot ${phoneOpen ? 'on' : ''}"></span>`;
        const labelText = meta.stackable ? `${meta.label} (${item.count})` : meta.label;
        el.innerHTML = `
            <span class="slot-key">${keyNum}</span>
            ${dotHtml}
            <span style="font-size:18px;pointer-events:none;">${meta.icon}</span>
            <span class="slot-label" style="pointer-events:none;">${labelText}</span>
        `;
    });
}

// Drag-and-Drop Pointer & Touch Handlers for Hotbar Slots
const dragGhost = document.createElement('div');
Object.assign(dragGhost.style, {
    position: 'fixed', pointerEvents: 'none', zIndex: '60', display: 'none',
    width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(14, 116, 144, 0.9)',
    border: '2px solid #38bdf8', color: '#fff', fontSize: '22px', alignItems: 'center',
    justifyContent: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.5)', transform: 'translate(-50%, -50%)'
});
document.body.appendChild(dragGhost);

let dragStartX = 0, dragStartY = 0;

function beginHotbarDrag(idx, clientX, clientY) {
    if (!hotbarSlots[idx]) return;
    dragSourceSlot = idx;
    dragMoved = false;
    dragStartX = clientX;
    dragStartY = clientY;
}

function moveHotbarDrag(clientX, clientY) {
    if (dragSourceSlot === null) return;
    if (!dragMoved && Math.hypot(clientX - dragStartX, clientY - dragStartY) > 6) {
        dragMoved = true;
        const item = hotbarSlots[dragSourceSlot];
        if (item) {
            dragGhost.textContent = ITEM_META[item.type].icon;
            dragGhost.style.display = 'flex';
        }
        renderHotbarUI();
    }
    if (dragMoved) {
        dragGhost.style.left = `${clientX}px`;
        dragGhost.style.top = `${clientY}px`;
    }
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
    dragSourceSlot = null;
    dragMoved = false;
    renderHotbarUI();
}

window.addEventListener('mousemove', e => moveHotbarDrag(e.clientX, e.clientY));
window.addEventListener('mouseup', e => endHotbarDrag(e.clientX, e.clientY));
window.addEventListener('touchmove', e => {
    if (dragSourceSlot !== null && e.touches.length > 0) {
        moveHotbarDrag(e.touches[0].clientX, e.touches[0].clientY);
    }
}, { passive: true });
window.addEventListener('touchend', e => {
    if (dragSourceSlot !== null && e.changedTouches.length > 0) {
        endHotbarDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
});

// Inject Wallet App Icon & Screen into Phone Modal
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
            <button class="app-back-btn" onclick="goHome()">‹ Home</button>
            <span style="font-weight:700;font-size:13px;">Wallet</span>
            <span style="width:44px;"></span>
        </div>
        <div class="wallet-card">
            <div style="font-size:10px;opacity:0.8;letter-spacing:0.6px;text-transform:uppercase;">Credit Card Balance</div>
            <div id="wallet-balance-text" style="font-size:24px;font-weight:800;margin:2px 0;">$20.00</div>
            <div style="font-size:11px;opacity:0.85;font-family:monospace;">•••• •••• •••• 4026</div>
        </div>
        <div style="font-size:11px;font-weight:700;color:#94a3b8;margin-top:2px;">Recent Activity</div>
        <div id="wallet-tx-list"></div>
    `;
    screen.appendChild(walletView);
    dom.walletBalanceText = document.getElementById('wallet-balance-text');
    dom.walletTxList = document.getElementById('wallet-tx-list');
})();

function renderWalletUI() {
    if (!dom.walletBalanceText || !dom.walletTxList) return;
    dom.walletBalanceText.textContent = `$${player.balance.toFixed(2)}`;
    dom.walletTxList.innerHTML = walletTransactions.map(tx => `
        <div class="wallet-tx-row">
            <span style="font-size:11px;color:#e2e8f0;line-height:1.25;">${tx.reason}</span>
            <span style="font-size:11px;font-weight:700;color:#34d399;white-space:nowrap;">+$${tx.amount.toFixed(2)}</span>
        </div>
    `).join('');
}

function addWalletPayout(amount, reason) {
    player.balance = Math.round((player.balance + amount) * 100) / 100;
    walletTransactions.unshift({ reason, amount });
    if (walletTransactions.length > 25) walletTransactions.pop();
    renderWalletUI();
}

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); scene.add(ambientLight);
const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
sunLight.castShadow = true; sunLight.shadow.mapSize.set(512, 512); sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 160;
Object.assign(sunLight.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45 });
scene.add(sunLight, sunLight.target);

const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false }));
const moonSphere = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }));
scene.add(sunSphere, moonSphere);

const COL_DAY = new THREE.Color(0x7dd3fc), COL_DUSK = new THREE.Color(0xf97316), COL_NIGHT = new THREE.Color(0x060b19), COL_DAWN = new THREE.Color(0xfb7185), COL_STORM = new THREE.Color(0x1e293b), COL_WHITE = new THREE.Color(0xffffff);
const skyTarget = new THREE.Color(), lightCol = new THREE.Color();

function renderWeatherUI() {
    let temp = (currentPhaseName === 'Day' ? 74 : (currentPhaseName === 'Night' ? 54 : 62)) - (currentWeather === 'Rain' ? 7 : (currentWeather === 'Thunder' ? 11 : 0));
    dom.weatherTemp.textContent = `${temp}°F`;
    dom.weatherIcon.textContent = currentWeather === 'Clear' ? (currentPhaseName === 'Night' ? '🌙' : '☀️') : (currentWeather === 'Rain' ? '🌧️' : '⛈️');
    dom.weatherDesc.textContent = currentWeather === 'Clear' ? 'Clear Sky' : (currentWeather === 'Rain' ? 'Steady Rain' : 'Thunderstorm');
    dom.weatherSky.textContent = currentWeather === 'Clear' ? 'Clear' : 'Overcast';
    dom.weatherWind.textContent = currentWeather === 'Thunder' ? '24 mph NNW' : '8 mph W';
    const icons = { Clear: '☀️', Rain: '🌧️', Thunder: '⛈️' };
    dom.forecastList.innerHTML = sevenDayForecast.map((e, i) => `<div class="forecast-row"><span style="color:#e2e8f0;width:74px;">${i === 0 ? 'Today' : `${WEEK_DAYS[(currentDayNumber + i) % 7]} (D${currentDayNumber + i})`}</span><span>${icons[e.weather]} ${e.weather}</span><span style="font-weight:600;color:#38bdf8">${e.high}° / <span style="color:#94a3b8">${e.low}°</span></span></div>`).join('');
}

function updateDayNightCycle(dt) {
    cycleElapsed += dt;
    if (cycleElapsed >= TOTAL_CYCLE) {
        cycleElapsed %= TOTAL_CYCLE; currentDayNumber++;
        sevenDayForecast.shift();
        const w = genWeather(), high = w === 'Clear' ? 75 : 63;
        sevenDayForecast.push({ weather: w, high, low: high - 16 });
        currentWeather = sevenDayForecast[0].weather;
        rainLines.visible = (currentWeather !== 'Clear');
        renderWeatherUI();
    }
    let ang = 0, sInt = 1.15, aInt = 0.5, hrs = 6, stars = 0;
    if (cycleElapsed < 660) {
        currentPhaseName = "Day"; const t = cycleElapsed / 660; ang = t * Math.PI; hrs = 6 + t * 12;
        skyTarget.copy(COL_DAY); lightCol.setHex(0xfffbeb);
    } else if (cycleElapsed < 720) {
        currentPhaseName = "Dusk"; const t = (cycleElapsed - 660) / 60; ang = Math.PI + t * 0.18; hrs = 18 + t * 1.5;
        skyTarget.lerpColors(COL_DUSK, COL_NIGHT, t); lightCol.setHex(0xfb923c); sInt = 0.4; aInt = 0.2; stars = t * 0.9;
    } else if (cycleElapsed < 1140) {
        currentPhaseName = "Night"; const t = (cycleElapsed - 720) / 420; ang = Math.PI + 0.18 + t * 2.78; hrs = (19.5 + t * 9) % 24;
        skyTarget.copy(COL_NIGHT); lightCol.setHex(0x3b82f6); sInt = 0.25; aInt = 0.14; stars = 0.95;
    } else {
        currentPhaseName = "Dawn"; const t = (cycleElapsed - 1140) / 60; ang = 6.1 + t * 0.18; hrs = 4.5 + t * 1.5;
        skyTarget.lerpColors(COL_NIGHT, COL_DAWN, t); lightCol.setHex(0xfb923c); sInt = 0.6; aInt = 0.3; stars = (1 - t) * 0.9;
    }
    if (currentWeather !== 'Clear') { skyTarget.lerp(COL_STORM, 0.78); sInt *= 0.45; stars *= 0.1; fog.density = 0.015; } else fog.density = 0.011;
    if (lightningFlashIntensity > 0) skyTarget.lerp(COL_WHITE, Math.min(1, lightningFlashIntensity * 0.6));

    scene.background.copy(skyTarget); fog.color.copy(skyTarget); starMat.opacity = stars;
    cloudMat.color.copy(skyTarget).lerp(COL_WHITE, currentWeather === 'Clear' ? 0.65 : 0.25);
    const sx = Math.cos(ang) * 150, sy = Math.sin(ang) * 150;
    sunSphere.position.set(sx, sy, -30); moonSphere.position.set(-sx, -sy, -30);
    sunSphere.visible = moonSphere.visible = (currentWeather === 'Clear');
    sunLight.position.set(player.position.x + (sy >= -5 ? sx : -sx) * 0.35, Math.max(Math.abs(sy) * 0.35, 12), player.position.z - 15);
    sunLight.target.position.set(player.position.x, 0, player.position.z); sunLight.target.updateMatrixWorld();
    sunLight.color.copy(lightCol); sunLight.intensity = sInt; ambientLight.intensity = aInt;

    const sec = Math.floor(hrs * 3600);
    if (sec !== lastDisplayedSecond) {
        lastDisplayedSecond = sec;
        const h24 = Math.floor(hrs), m = Math.floor((hrs - h24) * 60), h12 = h24 % 12 || 12;
        const tStr = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`;
        dom.phoneTopTime.textContent = dom.appClockTime.textContent = tStr;
    }
    if (currentPhaseName !== lastPhaseName) { lastPhaseName = currentPhaseName; dom.appClockPhase.textContent = `Day ${currentDayNumber} • ${currentPhaseName}`; renderWeatherUI(); }
}

// Flashlight & Phone
const flashLight = new THREE.SpotLight(0xfff9db, 0, 55, Math.PI / 5.5, 0.35, 1.1);
camera.add(flashLight); flashLight.position.set(0.25, -0.2, -0.2);
const flashTarget = new THREE.Object3D(); flashTarget.position.set(0, 0, -10); camera.add(flashTarget); flashLight.target = flashTarget;
scene.add(camera);

function selectHotbarSlot(i) {
    if (i < 0 || i >= HOTBAR_SIZE) return;
    selectedSlot = i;
    const held = getHeldItem();
    togglePhone(held?.type === 'phone');
    renderHotbarUI();
}
function toggleFlashlight() { flashlightOn = !flashlightOn; flashLight.intensity = flashlightOn ? 2.8 : 0; renderHotbarUI(); }
function togglePhone(f) { phoneOpen = typeof f === 'boolean' ? f : !phoneOpen; dom.phoneModal.style.display = phoneOpen ? 'flex' : 'none'; renderHotbarUI(); }

function activateHeldItem() {
    const held = getHeldItem();
    if (!held) return;
    if (held.type === 'flashlight') toggleFlashlight();
    else if (held.type === 'phone') togglePhone();
    else if (held.type === 'medkit') useMedkit();
    else if (held.type === 'bandaid') useBandaid();
    else if (held.type === 'card') { togglePhone(true); window.openApp('wallet'); }
}

slots.forEach((el, idx) => {
    el.addEventListener('mousedown', e => {
        if (e.button !== 0 || carEvent.active || rebirthAnim.active || lightningAnim.active || player.isDead) return;
        e.stopPropagation();
        beginHotbarDrag(idx, e.clientX, e.clientY);
    });
    el.addEventListener('touchstart', e => {
        if (carEvent.active || rebirthAnim.active || lightningAnim.active || player.isDead) return;
        if (e.touches.length > 0) beginHotbarDrag(idx, e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    el.addEventListener('click', () => {
        if (suppressSlotClick) { suppressSlotClick = false; return; }
        if (carEvent.active || rebirthAnim.active || lightningAnim.active || player.isDead) return;
        if (selectedSlot === idx) activateHeldItem();
        else selectHotbarSlot(idx);
    });
});

window.openApp = (n) => {
    dom.phoneHome.style.display = 'none';
    document.querySelectorAll('.app-view').forEach(v => v.style.display = 'none');
    document.getElementById(`app-${n}`).style.display = 'flex';
    if (n === 'wallet') renderWalletUI();
    if (n === 'badges') renderBadgesUI();
};
window.goHome = () => { document.querySelectorAll('.app-view').forEach(v => v.style.display = 'none'); dom.phoneHome.style.display = 'grid'; };

// Player State
const player = {
    position: new THREE.Vector3(-8, 1.66, 0), velocity: new THREE.Vector3(), yaw: 0, pitch: 0,
    radius: 0.38, standingHeight: 1.66, crouchHeight: 0.98, currentHeight: 1.66, groundY: 0,
    isGrounded: true, isCrouching: false, health: 100, maxHealth: 100, stamina: 100, maxStamina: 100,
    staminaRegenDelay: 0, bleeding: false, bleedRemaining: 0, bleedTotal: 45.0, bleedCause: null,
    kidneyRemoved: false, isDead: false, activeBandaidTimer: 0, damageFlash: 0, balance: 20.00
};

function triggerPlayerDeath(cause = null) {
    if (player.isDead) return;
    if (cause === 'depression') unlockBadge('depression');
    else if (player.kidneyRemoved) unlockBadge('botched_operation');
    else if (cause === 'car' || player.bleedCause === 'car') unlockBadge('crashed');

    player.health = 0; player.isDead = true; player.bleeding = false; player.bleedCause = null; player.activeBandaidTimer = 0;
    directStrikeState.pending = false; ozoneWarningEl.style.display = 'none';
    dom.interactPrompt.style.display = 'none'; dom.bleedWarning.style.display = 'none';
    dom.redVignette.style.opacity = '0.85'; dom.eyelidTop.style.height = '50vh'; dom.eyelidBottom.style.height = '50vh';
    dom.deathScreen.style.display = 'flex';
}

// Rebirth Cutscene
const rebirthAnim = { active: false, timer: 0, duration: 2.3, burstSpawned: false, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };

window.rebirthPlayer = function() {
    Object.assign(player, { health: 100, stamina: 100, staminaRegenDelay: 0, bleeding: false, bleedRemaining: 0, bleedTotal: 45.0, bleedCause: null, kidneyRemoved: false, isDead: false, activeBandaidTimer: 0, damageFlash: 0, isCrouching: false });
    player.position.set(GRAVE_POS.x, 1.66, GRAVE_POS.z + 0.15); player.yaw = Math.PI; player.pitch = 0; player.velocity.set(0, 0, 0);
    medkitGroup.visible = true; medkitRespawnTimer = 0;
    initDefaultInventory();
    selectHotbarSlot(0);
    dom.bleedWarning.style.display = 'none'; dom.deathScreen.style.display = 'none'; dom.redVignette.style.opacity = '0';
    endCarEvent(); lightningAnim.active = false;
    rebirthAnim.active = true; rebirthAnim.timer = 0; rebirthAnim.burstSpawned = false;
    setLayerRec(rig.pelvis, 0); setLayerRec(rig.headGroup, 0); rig.headGroup.visible = true;
};

function updateRebirthAnimation(dt) {
    if (!rebirthAnim.active) return;
    rebirthAnim.timer += dt;
    const t = rebirthAnim.timer, openF = Math.max(0, 1 - t / 0.65);
    dom.eyelidTop.style.height = dom.eyelidBottom.style.height = `${openF * 50}vh`;
    rebirthAnim.camPos.set(GRAVE_POS.x - 3.6, 2.35, GRAVE_POS.z + 3.8); rebirthAnim.camLook.set(GRAVE_POS.x, 0.95, GRAVE_POS.z - 0.1);
    camera.position.lerp(rebirthAnim.camPos, Math.min(1, 10 * dt)); camera.lookAt(rebirthAnim.camLook);
    if (t >= 1.35) {
        if (!rebirthAnim.burstSpawned) { rebirthAnim.burstSpawned = true; spawnDirtBurst(); }
        player.position.z = THREE.MathUtils.lerp(GRAVE_POS.z + 0.15, GRAVE_POS.z + 1.55, Math.min(1, (t - 1.35) / 0.95));
    }
    if (t >= rebirthAnim.duration) {
        rebirthAnim.active = false; dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
        rig.headGroup.visible = false; setLayerRec(rig.headGroup, 1); lastBodyLayer = -1; lastHeadVisible = false;
    }
}

// Crosswalk QTE & Car Event
const carEvent = { active: false, phase: 'none', progress: 22, carZ: -45, laneX: 0, dodgeSide: 1, dodgeStartX: 0, dodgeTargetX: 6, animTimer: 0, cooldown: 0, camPos: new THREE.Vector3(), camLook: new THREE.Vector3() };
const isOnCrosswalk = (z) => CROSSWALK_Z.some(cz => Math.abs(z - cz) <= CROSSWALK_HALF_DEPTH);

function triggerCarEvent() {
    Object.assign(carEvent, { active: true, phase: 'qte', progress: 24, laneX: player.position.x, carZ: player.position.z - 46, dodgeSide: player.position.x >= 0 ? 1 : -1, dodgeStartX: player.position.x, animTimer: 0 });
    carEvent.dodgeTargetX = carEvent.dodgeSide * 6.0;
    carBodyMat.color.setHex(CAR_COLORS[Math.floor(Math.random() * 4)]);
    carGroup.position.set(carEvent.laneX, 0, carEvent.carZ); carGroup.visible = true;
    if (phoneOpen) togglePhone(false);
    player.isCrouching = false;
    setLayerRec(rig.pelvis, 0); setLayerRec(rig.headGroup, 0); rig.headGroup.visible = true;
    dom.qteOverlay.style.display = 'flex'; dom.qteProgressFill.style.width = '24%';
}

function mashQTE() {
    if (!carEvent.active || carEvent.phase !== 'qte') return;
    carEvent.progress = Math.min(100, carEvent.progress + 15);
    dom.qteProgressFill.style.width = `${carEvent.progress}%`;
    if (carEvent.progress >= 100) {
        unlockBadge('frequent_flyer');
        carEvent.phase = 'dodge_anim';
        carEvent.animTimer = 0;
        dom.qteOverlay.style.display = 'none';
    }
}
document.getElementById('qte-mash-btn').addEventListener('mousedown', e => { e.stopPropagation(); mashQTE(); });
document.getElementById('qte-mash-btn').addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); mashQTE(); });

function endCarEvent() {
    carEvent.active = false; carEvent.phase = 'none'; carGroup.visible = false; carEvent.cooldown = 3.0;
    if (!rebirthAnim.active && !lightningAnim.active) { rig.headGroup.visible = false; setLayerRec(rig.headGroup, 1); lastBodyLayer = -1; lastHeadVisible = false; }
}

function updateCarEvent(dt) {
    if (carEvent.cooldown > 0) carEvent.cooldown -= dt;
    if (!carEvent.active) {
        if (!player.isDead && !rebirthAnim.active && !lightningAnim.active && carEvent.cooldown <= 0 && Math.abs(player.position.x) < 4.4 && !isOnCrosswalk(player.position.z)) triggerCarEvent();
        return;
    }
    const p = player.position;
    carEvent.camPos.set(p.x + carEvent.dodgeSide * 6.5, 3.2, p.z + 5.5); carEvent.camLook.set(p.x * 0.5, 1.1, p.z - 2.0);
    camera.position.lerp(carEvent.camPos, Math.min(1, 10 * dt)); camera.lookAt(carEvent.camLook);

    if (carEvent.phase === 'qte') {
        carEvent.carZ += 30 * dt; carGroup.position.set(carEvent.laneX, 0, carEvent.carZ);
        carEvent.progress = Math.max(0, carEvent.progress - 22 * dt); dom.qteProgressFill.style.width = `${carEvent.progress}%`;
        if (carEvent.carZ >= p.z - 2.2) {
            carEvent.phase = 'hit_anim'; carEvent.animTimer = 0; dom.qteOverlay.style.display = 'none';
            player.health = Math.max(5, player.health - 30); player.bleeding = true; player.bleedCause = 'car'; player.bleedTotal = 45.0; player.bleedRemaining = 45.0; player.damageFlash = 1.0;
        }
    } else if (carEvent.phase === 'dodge_anim') {
        const t = Math.min(1, (carEvent.animTimer += dt) / 0.85);
        p.x = THREE.MathUtils.lerp(carEvent.dodgeStartX, carEvent.dodgeTargetX, t); p.y = Math.sin(t * Math.PI) * 1.1 + player.standingHeight;
        carEvent.carZ += 46 * dt; carGroup.position.set(carEvent.laneX, 0, carEvent.carZ);
        if (t >= 1) { p.y = 0.14 + player.standingHeight; endCarEvent(); }
    } else if (carEvent.phase === 'hit_anim') {
        const t = Math.min(1, (carEvent.animTimer += dt) / 1.1);
        p.x = THREE.MathUtils.lerp(carEvent.dodgeStartX, carEvent.dodgeSide * 6.8, t); p.z += 4.5 * dt;
        carEvent.carZ += 44 * dt; carGroup.position.set(carEvent.laneX, 0, carEvent.carZ);
        if (t >= 1) { p.y = 0.14 + player.standingHeight; endCarEvent(); }
    }
}

// Medkit (20 HP + heals non-kidney bleed, 30s respawn) & Bandaid (+5 HP or +2s bleed, 60s wrap)
function useMedkit() {
    const held = getHeldItem();
    if (!held || held.type !== 'medkit') return;
    unlockBadge('certified_doctor');
    if (player.bleeding && !player.kidneyRemoved && player.bleedRemaining < 5.0) {
        unlockBadge('clutch');
    }
    player.health = Math.min(player.maxHealth, player.health + 20);
    consumeItemAtSlot(selectedSlot, 1);
    player.damageFlash = 0;
    medkitRespawnTimer = 30.0;
    if (!player.kidneyRemoved) {
        player.bleeding = false;
        player.bleedCause = null;
        player.bleedRemaining = 0;
        dom.bleedWarning.style.display = 'none';
        dom.redVignette.style.opacity = '0';
        dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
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
        if (wasUnder5 && player.bleedRemaining >= 5.0) {
            unlockBadge('clutch');
        }
    } else if (!player.bleeding) {
        player.health = Math.min(player.maxHealth, player.health + 5);
    }
    player.activeBandaidTimer = 60.0;
    bandaidApplyAnim.active = true;
    bandaidApplyAnim.timer = 0;
}

function updateVitalsAndProps(dt) {
    const hasMedkitInInv = getTotalItemCount('medkit') > 0;
    if (!medkitGroup.visible && !hasMedkitInInv) {
        medkitRespawnTimer -= dt;
        if (medkitRespawnTimer <= 0) medkitGroup.visible = true;
    }
    if (medkitGroup.visible) {
        medkitGroup.rotation.y += 1.6 * dt;
        medkitGroup.position.y = 0.35 + Math.sin(clock.elapsedTime * 3) * 0.08;
    }
    bandaidPackGroup.rotation.y -= 1.2 * dt;
    bandaidPackGroup.position.y = 0.25 + Math.cos(clock.elapsedTime * 2.8) * 0.05;

    if (player.activeBandaidTimer > 0 && !player.isDead) {
        player.activeBandaidTimer -= dt;
        if (player.activeBandaidTimer <= 0) {
            player.activeBandaidTimer = 0;
            spawnDroppedBandaid(player.position.x, player.position.z);
            if (!player.bleeding) {
                player.health = Math.min(player.maxHealth, player.health + 5);
            }
        }
    }

    let prompt = null;
    if (!carEvent.active && !rebirthAnim.active && !lightningAnim.active && !player.isDead) {
        if (medkitGroup.visible && !hasMedkitInInv && Math.hypot(player.position.x - MEDKIT_POS.x, player.position.z - MEDKIT_POS.z) < 2.2) {
            prompt = 'Press [E] to Pick Up Medkit (+20 HP & Cures Bleed)';
        } else if (Math.hypot(player.position.x - BANDAID_PACK_POS.x, player.position.z - BANDAID_PACK_POS.z) < 2.0) {
            prompt = 'Press [E] to Grab Bandaid (+5 HP or +2s Bleed)';
        } else if ((player.bleeding || player.health <= 15) && Math.hypot(player.position.x - GRAVE_POS.x, player.position.z - GRAVE_POS.z) < 2.6) {
            prompt = 'Press [E] to End Yourself Early';
        } else {
            for (let i = 0; i < usedBandaids.length; i++) {
                if (Math.hypot(player.position.x - usedBandaids[i].position.x, player.position.z - usedBandaids[i].position.z) < 1.9) {
                    prompt = 'Press [E] to Pick Up Used Bandaid';
                    break;
                }
            }
            if (!prompt) {
                const trashCount = getTotalItemCount('trash');
                for (let i = 0; i < TRASH_CANS.length; i++) {
                    if (Math.hypot(player.position.x - TRASH_CANS[i].x, player.position.z - TRASH_CANS[i].z) < 2.1) {
                        if (trashCount > 0) {
                            prompt = `Press [E] to Throw Away Used Bandaids (${trashCount}) (+$${(trashCount * 0.25).toFixed(2)})`;
                        } else if (!player.kidneyRemoved && isHoldingNothing()) {
                            prompt = 'Press [E] to Throw Away Your Own Kidney (Uncurable)';
                        }
                        break;
                    }
                }
            }
        }
    }
    dom.interactPrompt.textContent = prompt || '';
    dom.interactPrompt.style.display = prompt ? 'block' : 'none';

    if (player.damageFlash > 0) player.damageFlash = Math.max(0, player.damageFlash - dt * 1.4);

    if (player.bleeding && !player.isDead) {
        player.bleedRemaining = Math.max(0, player.bleedRemaining - dt);
        player.health = Math.max(0, player.health - (player.health / Math.max(0.1, player.bleedRemaining)) * dt);
        dom.bleedWarning.style.display = 'block';
        dom.bleedTimer.textContent = `${player.bleedRemaining.toFixed(1)}s`;

        const urgency = 1 - Math.min(1, player.bleedRemaining / player.bleedTotal);
        const pulse = (Math.sin(clock.elapsedTime * (4 + urgency * 10)) * 0.5 + 0.5) * 0.25;
        dom.redVignette.style.opacity = Math.min(1, 0.28 + urgency * 0.55 + pulse + player.damageFlash * 0.4).toFixed(3);

        if (player.bleedRemaining <= 5.0) {
            const barVh = Math.min(50, (1 - player.bleedRemaining / 5.0) * 50);
            dom.eyelidTop.style.height = dom.eyelidBottom.style.height = `${barVh.toFixed(1)}vh`;
        } else {
            dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
        }
        if (player.health <= 0 || player.bleedRemaining <= 0) triggerPlayerDeath(player.bleedCause);
    } else if (!rebirthAnim.active && !player.isDead) {
        dom.bleedWarning.style.display = 'none';
        dom.redVignette.style.opacity = player.damageFlash.toFixed(3);
        dom.eyelidTop.style.height = dom.eyelidBottom.style.height = '0vh';
    }

    dom.healthFill.style.width = `${(player.health / player.maxHealth) * 100}%`;
    dom.healthText.textContent = Math.ceil(player.health);
    dom.staminaFill.style.width = `${(player.stamina / player.maxStamina) * 100}%`;
    dom.staminaText.textContent = Math.ceil(player.stamina);
}

// Controls & Movement
const keys = {}, forwardVec = new THREE.Vector3(), rightVec = new THREE.Vector3(), moveDirVec = new THREE.Vector3();

function handleInteract() {
    if (carEvent.active || rebirthAnim.active || lightningAnim.active || player.isDead) return;
    const hasMedkitInInv = getTotalItemCount('medkit') > 0;

    if (medkitGroup.visible && !hasMedkitInInv && Math.hypot(player.position.x - MEDKIT_POS.x, player.position.z - MEDKIT_POS.z) < 2.2) {
        const slotIdx = addItemToInventory('medkit', 1);
        if (slotIdx !== false) { medkitGroup.visible = false; selectHotbarSlot(slotIdx); }
        return;
    }
    if (Math.hypot(player.position.x - BANDAID_PACK_POS.x, player.position.z - BANDAID_PACK_POS.z) < 2.0) {
        const slotIdx = addItemToInventory('bandaid', 1);
        if (slotIdx !== false) selectHotbarSlot(slotIdx);
        return;
    }
    if ((player.bleeding || player.health <= 15) && Math.hypot(player.position.x - GRAVE_POS.x, player.position.z - GRAVE_POS.z) < 2.6) {
        triggerPlayerDeath('depression'); return;
    }
    for (let i = usedBandaids.length - 1; i >= 0; i--) {
        if (Math.hypot(player.position.x - usedBandaids[i].position.x, player.position.z - usedBandaids[i].position.z) < 1.9) {
            const slotIdx = addItemToInventory('trash', 1);
            if (slotIdx !== false) {
                scene.remove(usedBandaids[i]); usedBandaids.splice(i, 1);
                selectHotbarSlot(slotIdx);
            }
            return;
        }
    }
    for (let i = 0; i < TRASH_CANS.length; i++) {
        if (Math.hypot(player.position.x - TRASH_CANS[i].x, player.position.z - TRASH_CANS[i].z) < 2.1) {
            const trashCount = getTotalItemCount('trash');
            if (trashCount > 0) {
                unlockBadge('good_pedestrian');
                for (let b = 0; b < trashCount; b++) addWalletPayout(0.25, 'picking up and not littering');
                removeItemsByType('trash', trashCount);
                return;
            }
            if (!player.kidneyRemoved && isHoldingNothing()) {
                player.kidneyRemoved = true;
                player.health = Math.max(1, player.health - 30);
                player.bleeding = true;
                player.bleedCause = 'kidney';
                player.bleedTotal = 8.0;
                player.bleedRemaining = 8.0;
                player.damageFlash = 1.0;
                return;
            }
        }
    }

    activateHeldItem();
}

window.addEventListener('keydown', e => {
    if (carEvent.active) { if (e.code === 'Space' && !e.repeat) mashQTE(); return; }
    if (rebirthAnim.active || lightningAnim.active || player.isDead) return;
    keys[e.code] = true;
    if (e.code.startsWith('Digit')) { const d = parseInt(e.code.replace('Digit', ''), 10); selectHotbarSlot(d === 0 ? 9 : d - 1); }
    if (e.code === 'KeyC' && !e.repeat) player.isCrouching = !player.isCrouching;
    if (e.code === 'Space' && player.isGrounded && player.stamina >= 12) {
        player.velocity.y = 7.8; player.isGrounded = false; player.isCrouching = false;
        player.stamina = Math.max(0, player.stamina - 12); player.staminaRegenDelay = 0.2;
    }
    if (e.code === 'KeyE' && !e.repeat) handleInteract();
});
window.addEventListener('keyup', e => keys[e.code] = false);

let isDragging = false, prevMouse = { x: 0, y: 0 };
canvas.addEventListener('mousedown', e => { if (!carEvent.active && !rebirthAnim.active && !lightningAnim.active && !player.isDead) { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; } });
window.addEventListener('mouseup', () => isDragging = false);
window.addEventListener('mousemove', e => {
    if (!isDragging || carEvent.active || rebirthAnim.active || lightningAnim.active || player.isDead) return;
    player.yaw -= (e.clientX - prevMouse.x) * 0.004;
    player.pitch = THREE.MathUtils.clamp(player.pitch - (e.clientY - prevMouse.y) * 0.004, -Math.PI / 2.1, Math.PI / 2.1);
    prevMouse = { x: e.clientX, y: e.clientY };
});

document.querySelectorAll('.t-btn').forEach(btn => {
    const code = btn.getAttribute('data-key');
    btn.addEventListener('touchstart', e => {
        e.preventDefault();
        if (carEvent.active) { if (code === 'Space') mashQTE(); return; }
        if (rebirthAnim.active || lightningAnim.active || player.isDead) return;
        keys[code] = true;
        if (code === 'KeyC') player.isCrouching = !player.isCrouching;
        if (code === 'Space' && player.isGrounded && player.stamina >= 12) { player.velocity.y = 7.8; player.isGrounded = false; player.stamina = Math.max(0, player.stamina - 12); player.staminaRegenDelay = 0.2; }
        if (code === 'KeyE') handleInteract();
    });
    btn.addEventListener('touchend', e => { e.preventDefault(); keys[code] = false; });
});

window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

function resolveWorldCollisions() {
    const r = player.radius, feetY = player.position.y - player.currentHeight;
    let highest = (Math.abs(player.position.x) >= 4.5 && Math.abs(player.position.x) <= 6.9) ? 0.14 : 0;
    for (let i = 0; i < colliders.length; i++) {
        const b = colliders[i], cx = THREE.MathUtils.clamp(player.position.x, b.minX, b.maxX), cz = THREE.MathUtils.clamp(player.position.z, b.minZ, b.maxZ);
        const dx = player.position.x - cx, dz = player.position.z - cz, dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
            if (feetY >= b.maxY - 0.25 && player.velocity.y <= 0) highest = Math.max(highest, b.maxY);
            else if (feetY < b.maxY - 0.25) {
                const dist = Math.sqrt(dSq);
                if (dist > 0.0001) { player.position.x += (dx / dist) * (r - dist); player.position.z += (dz / dist) * (r - dist); }
                else player.position.z += r;
            }
        }
    }
    player.groundY = highest;
}

const clock = new THREE.Clock(), MAX_BOUND = HALF_BORDER - 0.6;

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);

    updateWeatherEffects(dt);
    updateDayNightCycle(dt);
    updateVitalsAndProps(dt);
    updateCarEvent(dt);
    updateRebirthAnimation(dt);
    updateLightningAnimation(dt);
    dirtClods.forEach(c => {
        if (c.life > 0) {
            c.life -= dt; c.vel.y -= 12 * dt; c.mesh.position.addScaledVector(c.vel, dt);
            c.mesh.rotation.x += 6 * dt; c.mesh.rotation.z += 5 * dt;
            if (c.mesh.position.y < 0.05) c.mesh.position.y = 0.05;
            if (c.life <= 0) c.mesh.visible = false;
        }
    });

    let horizSpeed = 0, isRunning = false;
    if (!carEvent.active && !rebirthAnim.active && !lightningAnim.active && !player.isDead) {
        if (keys['ArrowLeft']) player.yaw += 2 * dt; if (keys['ArrowRight']) player.yaw -= 2 * dt;
        if (keys['ArrowUp']) player.pitch += 2 * dt; if (keys['ArrowDown']) player.pitch -= 2 * dt;
        player.pitch = THREE.MathUtils.clamp(player.pitch, -Math.PI / 2.1, Math.PI / 2.1);
        camera.rotation.y = player.yaw; camera.rotation.x = player.pitch;

        const wantsRun = !!(keys['ShiftLeft'] || keys['ShiftRight']) && !player.isCrouching;
        const sinY = Math.sin(player.yaw), cosY = Math.cos(player.yaw);
        forwardVec.set(-sinY, 0, -cosY); rightVec.set(cosY, 0, -sinY); moveDirVec.set(0, 0, 0);
        if (keys['KeyW']) moveDirVec.add(forwardVec); if (keys['KeyS']) moveDirVec.sub(forwardVec);
        if (keys['KeyD']) moveDirVec.add(rightVec); if (keys['KeyA']) moveDirVec.sub(rightVec);

        const isMoving = moveDirVec.lengthSq() > 0;
        isRunning = wantsRun && isMoving && player.stamina > 1;
        const moveSpeed = player.isCrouching ? 4.0 : (isRunning ? 12.5 : 7.0);
        if (isMoving) { moveDirVec.normalize(); player.position.x += moveDirVec.x * moveSpeed * dt; player.position.z += moveDirVec.z * moveSpeed * dt; horizSpeed = moveSpeed; }

        player.position.x = THREE.MathUtils.clamp(player.position.x, -MAX_BOUND, MAX_BOUND);
        player.position.z = THREE.MathUtils.clamp(player.position.z, -MAX_BOUND, MAX_BOUND);
        resolveWorldCollisions();

        player.currentHeight = THREE.MathUtils.lerp(player.currentHeight, player.isCrouching ? player.crouchHeight : player.standingHeight, 12 * dt);
        player.velocity.y -= 20 * dt; player.position.y += player.velocity.y * dt;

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
    updateClouds(dt, currentWeather === 'Thunder' ? 3.2 : (currentWeather === 'Rain' ? 2.0 : 1.0));
    renderer.render(scene, camera);
}

window.onload = () => { initDefaultInventory(); renderWeatherUI(); renderWalletUI(); renderBadgesUI(); updateClouds(0, 1); animate(); };
