const HALF_BORDER = 40;
const CROSSWALK_Z = [-18, 18];
const CROSSWALK_HALF_DEPTH = 2.2;
const GRAVE_POS = new THREE.Vector3(35.5, 0, 35.5);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
scene.fog = new THREE.FogExp2(0x7dd3fc, 0.011);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 350);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 160;
const dShadow = 52;
sunLight.shadow.camera.left = -dShadow;
sunLight.shadow.camera.right = dShadow;
sunLight.shadow.camera.top = dShadow;
sunLight.shadow.camera.bottom = -dShadow;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
scene.add(sunLight.target);

const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false }));
const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 16), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }));
scene.add(sunMesh, moonMesh);

const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(600 * 3);
for (let i = 0; i < 600; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.92 + 0.08);
    const r = 180;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.75, transparent: true, opacity: 0, fog: false });
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

const clouds = [];
(function buildClouds() {
    const cMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 18; i++) {
        const g = new THREE.Group();
        const puffs = 3 + Math.floor(Math.random() * 3);
        for (let p = 0; p < puffs; p++) {
            const m = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + Math.random() * 1.8, 1), cMat);
            m.position.set((p - puffs * 0.5) * 2.5, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 2.0);
            m.scale.set(1.3, 0.65, 1.1);
            g.add(m);
        }
        g.position.set((Math.random() - 0.5) * 180, 34 + Math.random() * 12, (Math.random() - 0.5) * 180);
        scene.add(g);
        clouds.push({ group: g, speed: 0.8 + Math.random() * 0.7 });
    }
})();

function updateClouds(dt, speedMult = 1) {
    for (let i = 0; i < clouds.length; i++) {
        clouds[i].group.position.x += clouds[i].speed * speedMult * dt;
        if (clouds[i].group.position.x > 100) clouds[i].group.position.x = -100;
    }
}

const rainCount = 1400;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 60;
    rainPos[i * 3 + 1] = Math.random() * 26;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.16, transparent: true, opacity: 0.65 });
const rainSystem = new THREE.Points(rainGeo, rainMat);
rainSystem.visible = false;
scene.add(rainSystem);

function setRainVisible(v) { rainSystem.visible = v; }
function updateRainParticles(dt, px, pz) {
    if (!rainSystem.visible) return;
    const arr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
        arr[i * 3 + 1] -= 26 * dt;
        if (arr[i * 3 + 1] < 0) {
            arr[i * 3] = px + (Math.random() - 0.5) * 56;
            arr[i * 3 + 1] = 24 + Math.random() * 4;
            arr[i * 3 + 2] = pz + (Math.random() - 0.5) * 56;
        }
    }
    rainGeo.attributes.position.needsUpdate = true;
}

let activeBolt = null, boltTimer = 0;
function clearActiveBolt() {
    if (!activeBolt) return;
    activeBolt.traverse(child => {
        if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
        }
    });
    scene.remove(activeBolt);
    activeBolt = null;
}

function spawnLightningBoltVisual(bx, bz, direct) {
    clearActiveBolt();
    const pts = [];
    let cx = bx, cz = bz;
    const steps = 11;
    for (let i = 0; i <= steps; i++) {
        const y = 44 * (1 - i / steps);
        pts.push(new THREE.Vector3(cx, y, cz));
        if (i < steps - 1) {
            cx += (Math.random() - 0.5) * (direct ? 1.5 : 2.8);
            cz += (Math.random() - 0.5) * (direct ? 1.5 : 2.8);
        } else {
            cx = bx;
            cz = bz;
        }
    }

    const boltGroup = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, fog: false });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, fog: false });
    const coreRadius = direct ? 0.14 : 0.18;
    const glowRadius = direct ? 0.34 : 0.42;

    for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const segVec = new THREE.Vector3().subVectors(p2, p1);
        const len = segVec.length();
        const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), segVec.clone().normalize());

        const coreSeg = new THREE.Mesh(new THREE.CylinderGeometry(coreRadius * 0.85, coreRadius, len, 6), coreMat);
        coreSeg.position.copy(mid);
        coreSeg.quaternion.copy(quat);

        const glowSeg = new THREE.Mesh(new THREE.CylinderGeometry(glowRadius * 0.85, glowRadius, len, 6), glowMat);
        glowSeg.position.copy(mid);
        glowSeg.quaternion.copy(quat);

        boltGroup.add(coreSeg, glowSeg);
    }

    const boltLight = new THREE.PointLight(0xe0f2fe, direct ? 8 : 5, 45);
    boltLight.position.set(bx, 3.0, bz);
    boltGroup.add(boltLight);

    boltGroup.userData = { coreMat, glowMat, boltLight, maxLight: direct ? 8 : 5 };
    activeBolt = boltGroup;
    scene.add(activeBolt);
    boltTimer = 0.28;
}

function updateLightningVisualIntensity(intensity, dt = 0.016) {
    if (!activeBolt) return;
    boltTimer -= dt;
    const lifeAlpha = Math.max(0, boltTimer / 0.28);
    const alpha = Math.min(1, Math.max(intensity, lifeAlpha));
    if (boltTimer <= 0 && intensity <= 0.02) {
        clearActiveBolt();
        return;
    }
    const { coreMat, glowMat, boltLight, maxLight } = activeBolt.userData;
    coreMat.opacity = alpha;
    glowMat.opacity = alpha * 0.55;
    boltLight.intensity = maxLight * alpha;
}

let towerBeaconMat = null;
function updateSkyAndSunVisuals({ skyTarget, lightCol, sInt, aInt, stars, ang, isClear, fogDensity, playerX, playerZ }) {
    scene.background.copy(skyTarget);
    scene.fog.color.copy(skyTarget);
    scene.fog.density = fogDensity;
    sunLight.color.copy(lightCol);
    sunLight.intensity = sInt;
    ambientLight.intensity = aInt;
    starMat.opacity = stars;

    const r = 135;
    const sx = Math.cos(ang) * r;
    const sy = Math.sin(ang) * r;
    sunMesh.position.set(playerX + sx, sy, playerZ - 35);
    sunMesh.visible = isClear && sy > -10;
    moonMesh.position.set(playerX - sx, -sy, playerZ - 35);
    moonMesh.visible = isClear && -sy > -10;

    if (sy > 0) sunLight.position.set(playerX + sx * 0.4, Math.max(12, sy * 0.4), playerZ - 14);
    else sunLight.position.set(playerX - sx * 0.4, Math.max(12, -sy * 0.4), playerZ - 14);
    sunLight.target.position.set(playerX, 0, playerZ);
    sunLight.target.updateMatrixWorld();

    if (towerBeaconMat) {
        const blink = Math.sin(performance.now() * 0.0055) > 0;
        towerBeaconMat.color.setHex(blink ? 0xff2a2a : 0x5c0a0a);
    }
}

const colliders = [];
function addBoxCollider(minX, maxX, minY, maxY, minZ, maxZ, tag = 'solid') {
    const c = { minX, maxX, minY, maxY, minZ, maxZ, tag };
    colliders.push(c);
    return c;
}
function removeCollider(c) {
    const idx = colliders.indexOf(c);
    if (idx !== -1) colliders.splice(idx, 1);
}

(function buildWorldBase() {
    const OUTER_EXTENT = 420;

    // Expansive outer terrain that fades naturally into the fog
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(OUTER_EXTENT * 2, OUTER_EXTENT * 2), new THREE.MeshStandardMaterial({ color: 0x3f7d32, roughness: 0.9 }));
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    scene.add(grass);

    // Road & sidewalks stretching past the invisible border into the distance
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9.0, OUTER_EXTENT * 2), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.015;
    road.receiveShadow = true;
    scene.add(road);

    const swMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
    [-5.7, 5.7].forEach(sx => {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, OUTER_EXTENT * 2), swMat);
        sw.position.set(sx, 0.07, 0);
        sw.receiveShadow = true;
        scene.add(sw);
    });

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let z = -220; z <= 220; z += 4.5) {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.2), stripeMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.025, z);
        scene.add(line);
    }

    const cwMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    CROSSWALK_Z.forEach(cz => {
        for (let x = -3.6; x <= 3.6; x += 1.2) {
            const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.65, CROSSWALK_HALF_DEPTH * 1.8), cwMat);
            bar.rotation.x = -Math.PI / 2;
            bar.position.set(x, 0.028, cz);
            scene.add(bar);
        }
    });

    // Invisible border at HALF_BORDER (clamped in script.js + invisible physics colliders)
    const b = HALF_BORDER;
    const invisibleWalls = [
        [0, 2.5, -b, b * 2, 5.0, 0.5], [0, 2.5, b, b * 2, 5.0, 0.5],
        [-b, 2.5, 0, 0.5, 5.0, b * 2], [b, 2.5, 0, 0.5, 5.0, b * 2]
    ];
    invisibleWalls.forEach(([x, y, z, w, h, d]) => {
        addBoxCollider(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2, 'invisible_border');
    });

    // Surrounding pine/deciduous trees beyond the invisible border
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e19, roughness: 0.9 });
    const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    const leafLightMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });

    for (let i = 0; i < 260; i++) {
        const tx = (Math.random() - 0.5) * 340;
        const tz = (Math.random() - 0.5) * 340;
        // Keep playable area and the road/sidewalk corridor clear
        if (Math.abs(tx) < HALF_BORDER + 4 && Math.abs(tz) < HALF_BORDER + 4) continue;
        if (Math.abs(tx) < 10.5) continue;

        const scale = 0.85 + Math.random() * 0.85;
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.36 * scale, 2.8 * scale, 7), trunkMat);
        trunk.position.y = 1.4 * scale;
        tree.add(trunk);

        const foliageMat = Math.random() > 0.45 ? leafDarkMat : leafLightMat;
        for (let tier = 0; tier < 3; tier++) {
            const cone = new THREE.Mesh(
                new THREE.ConeGeometry((2.1 - tier * 0.45) * scale, 2.8 * scale, 7),
                foliageMat
            );
            cone.position.y = (3.3 + tier * 1.45) * scale;
            tree.add(cone);
        }

        tree.position.set(tx, 0, tz);
        tree.rotation.y = Math.random() * Math.PI * 2;
        scene.add(tree);
    }

    // Distant mountain range ringing the horizon before fog fade-out
    const mountainMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, flatShading: true });
    const mtnCount = 46;

    for (let i = 0; i < mtnCount; i++) {
        const ang = (i / mtnCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const dist = 165 + Math.random() * 75;
        const mx = Math.cos(ang) * dist;
        const mz = Math.sin(ang) * dist;
        const radius = 26 + Math.random() * 22;
        const height = 34 + Math.random() * 38;

        const mtnGroup = new THREE.Group();
        const peak = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 7), mountainMat);
        peak.position.y = height / 2 - 0.5;
        mtnGroup.add(peak);

        if (height > 46) {
            const capH = height * 0.3;
            const capR = radius * 0.3;
            const snowCap = new THREE.Mesh(new THREE.ConeGeometry(capR, capH, 7), snowMat);
            snowCap.position.y = height - capH / 2 - 0.45;
            mtnGroup.add(snowCap);
        }

        mtnGroup.position.set(mx, 0, mz);
        mtnGroup.rotation.y = Math.random() * Math.PI * 2;
        scene.add(mtnGroup);
    }
})();

const HOUSES = [];
const VENDING_MACHINES = [];
const BEDS = [];

function setHouseDoorOpen(house, open) {
    house.isOpen = open;
    if (house.doorPivot) house.doorPivot.rotation.y = open ? house.openAngle : 0;
    if (open && house.doorCollider) {
        removeCollider(house.doorCollider);
        house.doorCollider = null;
    } else if (!open && !house.doorCollider) {
        house.doorCollider = addBoxCollider(house.doorBox.minX, house.doorBox.maxX, 0, 2.4, house.doorBox.minZ, house.doorBox.maxZ, 'door');
    }
}

function isPositionIndoors(x, z) {
    for (let i = 0; i < HOUSES.length; i++) {
        const h = HOUSES[i];
        if (x >= h.bounds.minX && x <= h.bounds.maxX && z >= h.bounds.minZ && z <= h.bounds.maxZ) return h;
    }
    return null;
}

(function buildNeighborhood() {
    const houseConfigs = [
        { id: 0, name: 'House #1', x: -15.5, z: -26, side: -1, wallCol: 0xe2e8f0, roofCol: 0x991b1b },
        { id: 1, name: 'House #2', x: -15.5, z: 0, side: -1, wallCol: 0xfef3c7, roofCol: 0x1e3a8a },
        { id: 2, name: 'House #3', x: -15.5, z: 26, side: -1, wallCol: 0xdbeafe, roofCol: 0x065f46 },
        { id: 3, name: 'House #4', x: 15.5, z: -26, side: 1, wallCol: 0xfce7f3, roofCol: 0x6b21a8 },
        { id: 4, name: 'House #5', x: 15.5, z: 0, side: 1, wallCol: 0xdcfce7, roofCol: 0x9a3412 },
        { id: 5, name: 'House #6', x: 15.5, z: 26, side: 1, wallCol: 0xf1f5f9, roofCol: 0x334155 }
    ];

    const floorMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
    const innerWallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
    const bedFrameMat = new THREE.MeshStandardMaterial({ color: 0x451a03 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const vmBodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const vmGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const walkwayMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });

    houseConfigs.forEach(cfg => {
        const W = 9.0, D = 10.0, H = 3.2, T = 0.28;
        const cx = cfg.x, cz = cfg.z, s = cfg.side;
        const extMat = new THREE.MeshStandardMaterial({ color: cfg.wallCol, roughness: 0.8 });
        const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roofCol, roughness: 0.75 });

        const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.16, D), floorMat);
        floor.position.set(cx, 0.08, cz);
        floor.receiveShadow = true;
        scene.add(floor);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.2, 4), roofMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(cx, H + 1.1, cz);
        roof.castShadow = true;
        scene.add(roof);

        const ceiling = new THREE.Mesh(new THREE.BoxGeometry(W, 0.15, D), innerWallMat);
        ceiling.position.set(cx, H, cz);
        scene.add(ceiling);

        function makeWall(wx, wy, wz, ww, wh, wd, mat = extMat, addCol = true) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), mat);
            m.position.set(wx, wy, wz);
            m.castShadow = true;
            m.receiveShadow = true;
            scene.add(m);
            if (addCol) {
                addBoxCollider(wx - ww / 2, wx + ww / 2, wy - wh / 2, wy + wh / 2, wz - wd / 2, wz + wd / 2);
            }
        }

        // Back wall, North & South walls
        const backX = cx + s * (W / 2 - T / 2);
        makeWall(backX, H / 2, cz, T, H, D);
        makeWall(cx, H / 2, cz - D / 2 + T / 2, W, H, T);
        makeWall(cx, H / 2, cz + D / 2 - T / 2, W, H, T);

        // Front wall with doorway gap
        const frontX = cx - s * (W / 2 - T / 2);
        const doorW = 1.6, doorH = 2.3;
        const sideSeg = (D - doorW) / 2;
        makeWall(frontX, H / 2, cz - doorW / 2 - sideSeg / 2, T, H, sideSeg);
        makeWall(frontX, H / 2, cz + doorW / 2 + sideSeg / 2, T, H, sideSeg);
        makeWall(frontX, doorH + (H - doorH) / 2, cz, T, H - doorH, doorW, extMat, false);

        // Concrete walkway connecting the street sidewalk (outer edge at s * 6.9) to the front door
        const swEdgeX = s * 6.9;
        const houseEdgeX = cx - s * (W / 2);
        const walkLen = Math.abs(houseEdgeX - swEdgeX);
        const walkCenterX = (swEdgeX + houseEdgeX) / 2;
        const walkway = new THREE.Mesh(new THREE.BoxGeometry(walkLen, 0.12, 1.8), walkwayMat);
        walkway.position.set(walkCenterX, 0.06, cz);
        walkway.receiveShadow = true;
        scene.add(walkway);

        // Hinged Door
        const doorPivot = new THREE.Group();
        doorPivot.position.set(frontX, 0.16, cz - doorW / 2);
        const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, doorH - 0.16, doorW - 0.06), doorMat);
        doorMesh.position.set(0, (doorH - 0.16) / 2, doorW / 2);
        doorMesh.castShadow = true;
        doorPivot.add(doorMesh);
        scene.add(doorPivot);

        const doorBox = { minX: frontX - 0.25, maxX: frontX + 0.25, minZ: cz - doorW / 2, maxZ: cz + doorW / 2 };
        const doorCollider = addBoxCollider(doorBox.minX, doorBox.maxX, 0, doorH, doorBox.minZ, doorBox.maxZ, 'door');

        // Interior Partition Wall (Bedroom vs Kitchen)
        makeWall(cx + s * 0.4, H / 2, cz, W * 0.65, H, 0.2, innerWallMat);

        // Bedroom Bed
        const bedX = cx + s * 2.2, bedZ = cz - 2.8;
        const bedGrp = new THREE.Group();
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 1.4), bedFrameMat);
        frame.position.y = 0.33;
        const matt = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 1.3), mattressMat);
        matt.position.y = 0.56;
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.9), pillowMat);
        pil.position.set(s * 0.65, 0.72, 0);
        bedGrp.add(frame, matt, pil);
        bedGrp.position.set(bedX, 0, bedZ);
        scene.add(bedGrp);
        addBoxCollider(bedX - 1.05, bedX + 1.05, 0, 0.7, bedZ - 0.7, bedZ + 0.7);
        BEDS.push({ houseId: cfg.id, pos: new THREE.Vector3(bedX, 0.16, bedZ) });

        // Kitchen Vending Machine
        const vmX = cx + s * 2.8, vmZ = cz + 2.8;
        const vmGrp = new THREE.Group();
        const vmBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.05, 0.95), vmBodyMat);
        vmBody.position.y = 1.18;
        vmBody.castShadow = true;
        const vmGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.72), vmGlassMat);
        vmGlass.position.set(-s * 0.52, 1.32, 0);
        vmGrp.add(vmBody, vmGlass);
        vmGrp.position.set(vmX, 0, vmZ);
        scene.add(vmGrp);
        addBoxCollider(vmX - 0.58, vmX + 0.58, 0, 2.2, vmZ - 0.52, vmZ + 0.52);
        VENDING_MACHINES.push({ houseId: cfg.id, pos: new THREE.Vector3(vmX, 0.16, vmZ) });

        HOUSES.push({
            id: cfg.id, name: cfg.name, rented: false, isOpen: false,
            doorPos: new THREE.Vector3(frontX, 0.16, cz), doorPivot, openAngle: -s * (Math.PI * 0.48),
            doorBox, doorCollider,
            bounds: { minX: cx - W / 2, maxX: cx + W / 2, minZ: cz - D / 2, maxZ: cz + D / 2 }
        });
    });
})();

// 8 Electric Poles + Overhead Sagging Wires along the street
(function buildElectricPolesAndWires() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const crossarmMat = new THREE.MeshStandardMaterial({ color: 0x4a2e19, roughness: 0.85 });
    const insulatorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x0f172a });

    const poleCoords = [
        { x: -7.4, z: -33 }, { x: -7.4, z: -11 }, { x: -7.4, z: 11 }, { x: -7.4, z: 33 },
        { x: 7.4, z: -33 }, { x: 7.4, z: -11 }, { x: 7.4, z: 11 }, { x: 7.4, z: 33 }
    ];

    const poleAnchors = [];
    const poleH = 8.4;

    poleCoords.forEach(p => {
        const g = new THREE.Group();
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, poleH, 10), poleMat);
        post.position.y = poleH / 2;
        post.castShadow = true;
        post.receiveShadow = true;
        g.add(post);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 0.14), crossarmMat);
        arm.position.y = poleH - 0.45;
        arm.castShadow = true;
        g.add(arm);

        const braceL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.06), crossarmMat);
        braceL.position.set(-0.35, poleH - 0.72, 0);
        braceL.rotation.z = -0.55;
        const braceR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.06), crossarmMat);
        braceR.position.set(0.35, poleH - 0.72, 0);
        braceR.rotation.z = 0.55;
        g.add(braceL, braceR);

        const tips = [];
        [-0.78, 0, 0.78].forEach(ox => {
            const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.16, 8), insulatorMat);
            ins.position.set(ox, poleH - 0.32, 0);
            g.add(ins);
            tips.push(new THREE.Vector3(p.x + ox, poleH - 0.25, p.z));
        });

        g.position.set(p.x, 0, p.z);
        scene.add(g);
        addBoxCollider(p.x - 0.22, p.x + 0.22, 0, poleH, p.z - 0.22, p.z + 0.22);
        poleAnchors.push(tips);
    });

    function connectPoles(idxA, idxB, sag = 0.65) {
        for (let w = 0; w < 3; w++) {
            const p1 = poleAnchors[idxA][w];
            const p2 = poleAnchors[idxB][w];
            const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
            mid.y -= sag;
            const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
            const wireGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(16));
            scene.add(new THREE.Line(wireGeo, wireMat));
        }
    }

    connectPoles(0, 1); connectPoles(1, 2); connectPoles(2, 3);
    connectPoles(4, 5); connectPoles(5, 6); connectPoles(6, 7);
    connectPoles(1, 5, 0.85);
})();

// 1 Cell Tower positioned behind the houses
(function buildCellTowerBehindHouses() {
    const tx = -28.5, tz = -13.0;
    const towerGroup = new THREE.Group();

    const pad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 5.6), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }));
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    towerGroup.add(pad);

    const shelter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.9, 1.6), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.7 }));
    shelter.position.set(-1.3, 1.07, 1.4);
    shelter.castShadow = true;
    towerGroup.add(shelter);

    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.35 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.35 });
    const antMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });

    const totalH = 26.0;
    const segs = 6;
    const segH = totalH / segs;

    for (let s = 0; s < segs; s++) {
        const t0 = s / segs, t1 = (s + 1) / segs;
        const y0 = 0.24 + s * segH, y1 = y0 + segH;
        const r0 = THREE.MathUtils.lerp(1.55, 0.42, t0);
        const r1 = THREE.MathUtils.lerp(1.55, 0.42, t1);
        const mat = s % 2 === 0 ? redMat : whiteMat;

        const corners0 = [[-r0, -r0], [r0, -r0], [r0, r0], [-r0, r0]];
        const corners1 = [[-r1, -r1], [r1, -r1], [r1, r1], [-r1, r1]];

        for (let c = 0; c < 4; c++) {
            const pStart = new THREE.Vector3(corners0[c][0], y0, corners0[c][1]);
            const pEnd = new THREE.Vector3(corners1[c][0], y1, corners1[c][1]);
            const len = pStart.distanceTo(pEnd);
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, len, 8), mat);
            leg.position.copy(pStart).add(pEnd).multiplyScalar(0.5);
            leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pEnd.clone().sub(pStart).normalize());
            leg.castShadow = true;
            towerGroup.add(leg);

            const next = (c + 1) % 4;
            const hStart = new THREE.Vector3(corners1[c][0], y1, corners1[c][1]);
            const hEnd = new THREE.Vector3(corners1[next][0], y1, corners1[next][1]);
            const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, hStart.distanceTo(hEnd), 6), mat);
            hBar.position.copy(hStart).add(hEnd).multiplyScalar(0.5);
            hBar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hEnd.clone().sub(hStart).normalize());
            towerGroup.add(hBar);

            const dEnd = new THREE.Vector3(corners1[next][0], y1, corners1[next][1]);
            const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, pStart.distanceTo(dEnd), 6), mat);
            diag.position.copy(pStart).add(dEnd).multiplyScalar(0.5);
            diag.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dEnd.clone().sub(pStart).normalize());
            towerGroup.add(diag);
        }
    }

    [totalH - 2.6, totalH - 0.4].forEach((py, idx) => {
        const ringRad = idx === 0 ? 0.95 : 0.72;
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(ringRad, ringRad, 0.14, 12, 1, true), whiteMat);
        ring.position.y = py;
        towerGroup.add(ring);

        for (let a = 0; a < 3; a++) {
            const ang = (a / 3) * Math.PI * 2;
            const panel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.14), antMat);
            panel.position.set(Math.cos(ang) * (ringRad + 0.12), py + 0.35, Math.sin(ang) * (ringRad + 0.12));
            panel.rotation.y = -ang + Math.PI / 2;
            panel.castShadow = true;
            towerGroup.add(panel);
        }
    });

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.4, 8), whiteMat);
    spire.position.y = totalH + 1.2;
    towerGroup.add(spire);

    towerBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, fog: false });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), towerBeaconMat);
    beacon.position.y = totalH + 2.45;
    towerGroup.add(beacon);

    towerGroup.position.set(tx, 0, tz);
    scene.add(towerGroup);
    addBoxCollider(tx - 2.8, tx + 2.8, 0, totalH, tz - 2.8, tz + 2.8);
})();

const TRASH_CANS = [
    { x: -7.3, z: -15.2 }, { x: 7.3, z: -15.2 },
    { x: -7.3, z: 15.2 }, { x: 7.3, z: 15.2 }
];
(function buildTrashCans() {
    const canMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    TRASH_CANS.forEach(tc => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.95, 14), canMat);
        body.position.y = 0.48;
        body.castShadow = true;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 14), rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.95;
        g.add(body, rim);
        g.position.set(tc.x, 0.14, tc.z);
        scene.add(g);
        addBoxCollider(tc.x - 0.38, tc.x + 0.38, 0, 1.1, tc.z - 0.38, tc.z + 0.38);
    });
})();

const usedBandaids = [];
const droppedBandaidGeo = new THREE.BoxGeometry(0.18, 0.015, 0.06);
const droppedBandaidMat = new THREE.MeshStandardMaterial({ color: 0xd69e66, roughness: 0.85 });

function spawnDroppedBandaid(x, z) {
    const m = new THREE.Mesh(droppedBandaidGeo, droppedBandaidMat);
    m.position.set(x + (Math.random() - 0.5) * 0.4, 0.16, z + (Math.random() - 0.5) * 0.4);
    m.rotation.y = Math.random() * Math.PI;
    scene.add(m);
    usedBandaids.push(m);
}

const dirtClods = [];
const dirtGeo = new THREE.DodecahedronGeometry(0.16, 0);
const dirtMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 });

// 6-Grave Graveyard anchored around GRAVE_POS (35.5, 0, 35.5)
(function buildGraveyard() {
    const graveyardGroup = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 });
    const pathMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.95 });

    // Gravel path connecting road/sidewalk area toward the graveyard entrance
    const approachPath = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 8.2), pathMat);
    approachPath.position.set(27.5, 0.02, 33.0);
    approachPath.receiveShadow = true;
    graveyardGroup.add(approachPath);

    // 2 rows x 3 columns = 6 graves (front-right slot is the player's GRAVE_POS at 35.5, 35.5)
    const graveSlots = [
        { x: 29.5, z: 29.5, style: 'round', openDirt: false },
        { x: 32.5, z: 29.5, style: 'cross', openDirt: false },
        { x: 35.5, z: 29.5, style: 'slab', openDirt: false },
        { x: 29.5, z: 35.5, style: 'slab', openDirt: false },
        { x: 32.5, z: 35.5, style: 'round', openDirt: false },
        { x: GRAVE_POS.x, z: GRAVE_POS.z, style: 'slab', openDirt: true }
    ];

    graveSlots.forEach(slot => {
        if (slot.openDirt) {
            const dirtMound = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 2.2), dirtMat);
            dirtMound.position.set(slot.x, 0.09, slot.z + 0.5);
            dirtMound.receiveShadow = true;
            graveyardGroup.add(dirtMound);
        } else {
            const grassMound = new THREE.Mesh(
                new THREE.BoxGeometry(1.25, 0.1, 2.1),
                new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.92 })
            );
            grassMound.position.set(slot.x, 0.05, slot.z + 0.5);
            grassMound.receiveShadow = true;
            graveyardGroup.add(grassMound);
        }

        const mat = slot.openDirt ? stoneMat : darkStoneMat;
        if (slot.style === 'cross') {
            const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.45, 0.22), mat);
            vBeam.position.set(slot.x, 0.725, slot.z - 0.65);
            vBeam.castShadow = true;
            const hBeam = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.22), mat);
            hBeam.position.set(slot.x, 1.02, slot.z - 0.65);
            hBeam.castShadow = true;
            graveyardGroup.add(vBeam, hBeam);
        } else if (slot.style === 'round') {
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.0, 0.24), mat);
            base.position.set(slot.x, 0.5, slot.z - 0.65);
            base.castShadow = true;
            const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.525, 0.24, 14), mat);
            arch.rotation.x = Math.PI / 2;
            arch.position.set(slot.x, 1.0, slot.z - 0.65);
            arch.castShadow = true;
            graveyardGroup.add(base, arch);
        } else {
            const headstone = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.25), mat);
            headstone.position.set(slot.x, 0.68, slot.z - 0.65);
            headstone.castShadow = true;
            graveyardGroup.add(headstone);
        }

        addBoxCollider(slot.x - 0.6, slot.x + 0.6, 0, 1.4, slot.z - 0.8, slot.z - 0.5);
    });

    // Wrought-iron perimeter fence around the 6 graves with an open entrance on the west side
    const minX = 27.6, maxX = 37.8, minZ = 27.5, maxZ = 38.4;
    const fenceSegments = [
        // North & South full rails
        { x: (minX + maxX) / 2, z: minZ, w: maxX - minX, d: 0.14 },
        { x: (minX + maxX) / 2, z: maxZ, w: maxX - minX, d: 0.14 },
        // East full rail
        { x: maxX, z: (minZ + maxZ) / 2, w: 0.14, d: maxZ - minZ },
        // West rail split for a 2.6m entrance gate around z = 33.0
        { x: minX, z: 29.6, w: 0.14, d: 4.2 },
        { x: minX, z: 36.35, w: 0.14, d: 4.1 }
    ];

    fenceSegments.forEach(seg => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(seg.w, 1.05, seg.d), ironMat);
        rail.position.set(seg.x, 0.525, seg.z);
        rail.castShadow = true;
        graveyardGroup.add(rail);
        addBoxCollider(seg.x - seg.w / 2 - 0.08, seg.x + seg.w / 2 + 0.08, 0, 1.1, seg.z - seg.d / 2 - 0.08, seg.z + seg.d / 2 + 0.08);
    });

    // Corner & gate stone pillars
    const pillarCoords = [
        [minX, minZ], [maxX, minZ], [maxX, maxZ], [minX, maxZ],
        [minX, 31.7], [minX, 34.3]
    ];
    pillarCoords.forEach(([px, pz]) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 0.42), darkStoneMat);
        pillar.position.set(px, 0.675, pz);
        pillar.castShadow = true;
        graveyardGroup.add(pillar);
        addBoxCollider(px - 0.24, px + 0.24, 0, 1.35, pz - 0.24, pz + 0.24);
    });

    scene.add(graveyardGroup);
})();

function spawnDirtBurst() {
    for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(dirtGeo, dirtMat);
        m.position.set(GRAVE_POS.x + (Math.random() - 0.5) * 0.9, 0.2, GRAVE_POS.z + 0.4 + (Math.random() - 0.5) * 1.2);
        scene.add(m);
        dirtClods.push({ mesh: m, vx: (Math.random() - 0.5) * 4.5, vy: 3.5 + Math.random() * 4.0, vz: (Math.random() - 0.5) * 4.5, life: 1.4 });
    }
}

function updateDirtClods(dt) {
    for (let i = dirtClods.length - 1; i >= 0; i--) {
        const c = dirtClods[i];
        c.life -= dt;
        c.vy -= 14 * dt;
        c.mesh.position.x += c.vx * dt;
        c.mesh.position.y = Math.max(0.08, c.mesh.position.y + c.vy * dt);
        c.mesh.position.z += c.vz * dt;
        if (c.life <= 0) { scene.remove(c.mesh); dirtClods.splice(i, 1); }
    }
}

const oncomingCar = new THREE.Group();
(function buildCar() {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 4.3), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.4 }));
    body.position.y = 0.62;
    body.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 2.2), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 }));
    cabin.position.set(0, 1.25, -0.2);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [-0.72, 0.72].forEach(hx => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.08), hlMat);
        hl.position.set(hx, 0.65, 2.16);
        oncomingCar.add(hl);
    });
    const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x090d16 });
    [[-1.05, 1.35], [1.05, 1.35], [-1.05, -1.35], [1.05, -1.35]].forEach(([wx, wz]) => {
        const w = new THREE.Mesh(wGeo, wMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.36, wz);
        oncomingCar.add(w);
    });
    oncomingCar.add(body, cabin);
    oncomingCar.visible = false;
    scene.add(oncomingCar);
})();

function spawnCarOnRoad(x, z) { oncomingCar.position.set(x, 0.02, z); oncomingCar.visible = true; }
function updateCarPosition(x, z) { oncomingCar.position.set(x, 0.02, z); }
function hideCarOnRoad() { oncomingCar.visible = false; }
