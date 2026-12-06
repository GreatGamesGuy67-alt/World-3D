# map.js

/**
 * map.js
 * Initializes the Three.js renderer, scene, camera, terrain, road, crosswalks,
 * background hills/trees, colliders, vending machine (with visible Spite, Water,
 * Big Nac, Chips, Medkit, Bandaid, and Pregnancy Test props), trash cans,
 * SE grave, car mesh, and sky/cloud/rain/lightning visuals.
 */
const canvas = document.getElementById('game-canvas');const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);const fog = new THREE.FogExp2(0x7dd3fc, 0.011);
scene.fog = fog;
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.08, 350);
camera.rotation.order = 'YXZ';
camera.layers.enable(0);
camera.layers.disable(1);
const PLATFORM_SIZE = 80;const HALF_BORDER = 40;const CROSSWALK_Z = [-18, 18];const CROSSWALK_HALF_DEPTH = 2.2;
const colliders = [];
// Procedural Canvas Texturesfunction createCanvasTex(w, h, repX, repY, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    return t;
}
const grassTex = (rep) => createCanvasTex(256, 256, rep, rep, (ctx) => {
    ctx.fillStyle = '#3da34d';
    ctx.fillRect(0, 0, 256, 256);
    const s = ['#2b8a3e', '#37b24d', '#40c057', '#2f9e44', '#51cf66', '#237032'];
    for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = s[i % s.length];
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
});
const roadTex = (rep) => createCanvasTex(256, 256, 1, rep, (ctx) => {
    ctx.fillStyle = '#26292e';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
        ctx.fillStyle = i % 2 ? '#2f333a' : '#1e2024';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(10, 0, 6, 256);
    ctx.fillRect(240, 0, 6, 256);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(124, 24, 8, 92);
    ctx.fillRect(124, 152, 8, 92);
});
const walkTex = (rep) => createCanvasTex(128, 128, 1, rep, (ctx) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillRect(0, 64, 128, 4);
    ctx.fillRect(0, 0, 5, 128);
    ctx.fillRect(123, 0, 5, 128);
});
// Main 80x80 Ground Platform & Surrounding Terrainconst platform = new THREE.Mesh(
    new THREE.BoxGeometry(80, 2, 80),
    new THREE.MeshStandardMaterial({ map: grassTex(22), roughness: 0.88 })
);
platform.position.y = -1;
platform.receiveShadow = true;
const borderLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(80, 0.15, 80)),
    new THREE.LineBasicMaterial({ color: 0x266b31, transparent: true, opacity: 0.55 })
);
borderLines.position.y = 0.08;
const outerLand = new THREE.Mesh(
    new THREE.PlaneGeometry(550, 550),
    new THREE.MeshStandardMaterial({ map: grassTex(140), color: 0x86efac, roughness: 0.95 })
);
outerLand.rotation.x = -Math.PI / 2;
outerLand.position.y = -0.35;

scene.add(platform, borderLines, outerLand);
// Road, Yellow Crosswalks & Sidewalks
(function buildRoad() {
    const r1 = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 80),
        new THREE.MeshStandardMaterial({ map: roadTex(10), roughness: 0.85 })
    );
    r1.rotation.x = -Math.PI / 2;
    r1.position.y = 0.012;
    r1.receiveShadow = true;

    const r2 = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 550),
        new THREE.MeshStandardMaterial({ map: roadTex(68), roughness: 0.88 })
    );
    r2.rotation.x = -Math.PI / 2;
    r2.position.y = -0.335;
    scene.add(r1, r2);

    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 });
    CROSSWALK_Z.forEach(cz => {
        for (let sx = -3.6; sx <= 3.61; sx += 1.2) {
            const st = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 3.6), stripeMat);
            st.rotation.x = -Math.PI / 2;
            st.position.set(sx, 0.022, cz);
            st.receiveShadow = true;
            scene.add(st);
        }
    });

    const swM1 = new THREE.MeshStandardMaterial({ map: walkTex(34), roughness: 0.85 });
    const swM2 = new THREE.MeshStandardMaterial({ map: walkTex(220), roughness: 0.9 });
    [-5.7, 5.7].forEach(ox => {
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 80), swM1);
        s1.position.set(ox, 0.07, 0);
        s1.receiveShadow = true;
        s1.castShadow = true;

        const s2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 550), swM2);
        s2.position.set(ox, -0.28, 0);
        scene.add(s1, s2);
    });
})();
// Distant Hills & Trees
(function buildScenery() {
    const hMesh = new THREE.InstancedMesh(
        new THREE.ConeGeometry(1, 0.6, 7),
        new THREE.MeshStandardMaterial({ color: 0x266931, roughness: 0.9 }),
        22
    );
    const tMesh = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.4, 0.6, 3, 6),
        new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }),
        44
    );
    const lMesh = new THREE.InstancedMesh(
        new THREE.ConeGeometry(2.4, 5.5, 6),
        new THREE.MeshStandardMaterial({ color: 0x1e5626, roughness: 0.85 }),
        44
    );
    const d = new THREE.Object3D();

    for (let i = 0; i < 22;) {
        const a = Math.random() * Math.PI * 2;
        const dist = 62 + Math.random() * 130;
        const r = 8 + Math.random() * 16;
        const x = Math.cos(a) * dist;
        const z = Math.sin(a) * dist;
        if (Math.abs(x) < r + 11) continue;
        d.position.set(x, r * 0.2 - 0.5, z);
        d.scale.set(r, r, r);
        d.rotation.set(0, Math.random() * 3, 0);
        d.updateMatrix();
        hMesh.setMatrixAt(i++, d.matrix);
    }

    for (let i = 0; i < 44;) {
        const a = Math.random() * Math.PI * 2;
        const dist = 50 + Math.random() * 135;
        const x = Math.cos(a) * dist;
        const z = Math.sin(a) * dist;
        if (Math.abs(x) < 10.5) continue;
        const s = 0.85 + Math.random() * 0.4;
        d.scale.set(s, s, s);
        d.rotation.set(0, Math.random() * 3, 0);
        d.position.set(x, -0.35 + 1.5 * s, z);
        d.updateMatrix();
        tMesh.setMatrixAt(i, d.matrix);
        d.position.set(x, -0.35 + 4.5 * s, z);
        d.updateMatrix();
        lMesh.setMatrixAt(i++, d.matrix);
    }
    scene.add(hMesh, tMesh, lMesh);
})();
// Vending Machine on West Sidewalk (Contains Spite, Water, Big Nac, Chips, Medkit, Bandaid, Pregnancy Test)const VENDING_POS = new THREE.Vector3(-6.4, 0.14, -6.5);

(function buildVendingMachine() {
    const vmGroup = new THREE.Group();
    vmGroup.position.copy(VENDING_POS);
    // Face east (+X) toward the sidewalk and road
    vmGroup.rotation.y = Math.PI / 2;

    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.4 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.3 });
    const interiorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.3 });

    // Main outer cabinet shell (back + left/right walls + top/bottom)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.25, 0.35), cabinetMat);
    backWall.position.set(0, 1.125, -0.25);
    backWall.castShadow = true;
    backWall.receiveShadow = true;

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.85), cabinetMat);
    leftWall.position.set(-0.58, 1.125, 0);
    leftWall.castShadow = true;

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.85), cabinetMat);
    rightWall.position.set(0.58, 1.125, 0);
    rightWall.castShadow = true;

    const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.85), trimMat);
    topCap.position.set(0, 2.14, 0);
    topCap.castShadow = true;

    const bottomBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.56, 0.85), cabinetMat);
    bottomBase.position.set(0, 0.28, 0);
    bottomBase.castShadow = true;

    // Delivery chute flap
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.06), interiorMat);
    chute.position.set(-0.12, 0.32, 0.41);

    // Keypad & Card Reader Panel on right side
    const keypadPanel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.05), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    keypadPanel.position.set(0.42, 1.25, 0.41);
    const screenMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.02), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    screenMesh.position.set(0.42, 1.48, 0.43);

    // Illuminated Header Sign ("24/7 MART")
    const headerTex = createCanvasTex(256, 64, 1, 1, (ctx, w, h) => {
        ctx.fillStyle = '#0369a1';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VENDING 24/7', w / 2, h / 2);
    });
    const headerSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.16, 0.04),
        new THREE.MeshBasicMaterial({ map: headerTex })
    );
    headerSign.position.set(0, 2.14, 0.42);

    // Interior shelves & glowing interior light
    const innerLight = new THREE.PointLight(0xe0f2fe, 0.7, 3.5);
    innerLight.position.set(-0.1, 1.5, 0.15);
    vmGroup.add(innerLight);

    const shelfYs = [1.72, 1.38, 1.04, 0.70];
    shelfYs.forEach(sy => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.45), shelfMat);
        shelf.position.set(-0.12, sy, 0.05);
        vmGroup.add(shelf);
    });

    // Display Stock Inside the Glass Window:
    // Shelf 1 (y = 1.72): Green Bottles of "Spite" & Water Bottles
    for (let i = 0; i < 3; i++) {
        const spite = new THREE.Mesh(
            new THREE.CylinderGeometry(0.042, 0.042, 0.18, 10),
            new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25 })
        );
        spite.position.set(-0.42 + i * 0.13, 1.825, 0.12);
        vmGroup.add(spite);
    }
    for (let i = 0; i < 3; i++) {
        const water = new THREE.Mesh(
            new THREE.CylinderGeometry(0.042, 0.042, 0.18, 10),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2 })
        );
        water.position.set(-0.02 + i * 0.13, 1.825, 0.12);
        vmGroup.add(water);
    }

    // Shelf 2 (y = 1.38): Big Nac Burgers & Chips Bags
    for (let i = 0; i < 2; i++) {
        const burger = new THREE.Mesh(
            new THREE.CylinderGeometry(0.075, 0.075, 0.09, 12),
            new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 })
        );
        burger.position.set(-0.38 + i * 0.18, 1.44, 0.12);
        vmGroup.add(burger);
    }
    for (let i = 0; i < 3; i++) {
        const chips = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.17, 0.06),
            new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
        );
        chips.position.set(-0.02 + i * 0.14, 1.48, 0.12);
        vmGroup.add(chips);
    }

    // Shelf 3 (y = 1.04): Medkits & Bandaids (moved here from NW corner!)
    const medBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.15, 0.15),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    const medCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.16), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const medCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11, 0.16), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const medGroup = new THREE.Group();
    medGroup.add(medBox, medCrossH, medCrossV);
    medGroup.position.set(-0.34, 1.13, 0.12);
    vmGroup.add(medGroup);

    for (let i = 0; i < 3; i++) {
        const bandaidBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.14, 0.07),
            new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 })
        );
        bandaidBox.position.set(-0.06 + i * 0.15, 1.125, 0.12);
        vmGroup.add(bandaidBox);
    }

    // Shelf 4 (y = 0.70): Pregnancy Test Boxes
    for (let i = 0; i < 3; i++) {
        const ptBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.06, 0.18),
            new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 })
        );
        ptBox.position.set(-0.36 + i * 0.22, 0.745, 0.12);
        vmGroup.add(ptBox);
    }

    // Glass front pane
    const glassPane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.84, 1.44),
        new THREE.MeshStandardMaterial({
            color: 0xbae6fd,
            transparent: true,
            opacity: 0.24,
            roughness: 0.1,
            metalness: 0.1
        })
    );
    glassPane.position.set(-0.12, 1.32, 0.39);

    vmGroup.add(backWall, leftWall, rightWall, topCap, bottomBase, chute, keypadPanel, screenMesh, headerSign, glassPane);
    scene.add(vmGroup);

    // Register AABB collider (rotated 90 deg around Y: X span ~0.85, Z span ~1.3)
    colliders.push({
        minX: VENDING_POS.x - 0.46,
        maxX: VENDING_POS.x + 0.46,
        minZ: VENDING_POS.z - 0.68,
        maxZ: VENDING_POS.z + 0.68,
        maxY: VENDING_POS.y + 2.25
    });
})();
// 3 Sidewalk Trash Cans & Dropped Used Bandaidsconst TRASH_CANS = [
    new THREE.Vector3(-6.4, 0.14, -14),
    new THREE.Vector3(6.4, 0.14, 0),
    new THREE.Vector3(-6.4, 0.14, 14)
];const usedBandaids = [];const bandaidStripGeo = new THREE.BoxGeometry(0.16, 0.015, 0.055);const bandaidStripMat = new THREE.MeshStandardMaterial({ color: 0xd69e66, roughness: 0.8 });const bandaidPadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

(function buildTrashCans() {
    const canMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65, metalness: 0.25 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    TRASH_CANS.forEach(pos => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.92, 14), canMat);
        body.position.y = 0.46;
        body.castShadow = true;
        body.receiveShadow = true;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 16), rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.92;
        g.add(body, rim);
        g.position.copy(pos);
        scene.add(g);
        colliders.push({
            minX: pos.x - 0.36,
            maxX: pos.x + 0.36,
            minZ: pos.z - 0.36,
            maxZ: pos.z + 0.36,
            maxY: pos.y + 0.95
        });
    });
})();
function spawnDroppedBandaid(x, z) {
    const strip = new THREE.Group();
    const base = new THREE.Mesh(bandaidStripGeo, bandaidStripMat);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.056), bandaidPadMat);
    strip.add(base, pad);
    const groundOffset = (Math.abs(x) >= 4.5 && Math.abs(x) <= 6.9) ? 0.16 : 0.02;
    strip.position.set(x + (Math.random() - 0.5) * 0.4, groundOffset, z + (Math.random() - 0.5) * 0.4);
    strip.rotation.y = Math.random() * Math.PI * 2;
    scene.add(strip);
    usedBandaids.push(strip);
}
// Corner Grave (SE Corner)const GRAVE_POS = new THREE.Vector3(35.5, 0, 35.5);const dirtClods = [];
(function buildGrave() {
    const sMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const dMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const dirtMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });

    const g = new THREE.Group();
    g.position.copy(GRAVE_POS);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.55), dMat);
    slab.position.set(0, 0.11, -1.25);
    const stone = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.28), sMat);
    stone.position.set(0, 0.85, -1.25);
    stone.castShadow = true;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.525, 0.28, 16), sMat);
    top.rotation.x = Math.PI / 2;
    top.position.set(0, 1.52, -1.25);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 10), dirtMat);
    mound.scale.set(0.85, 0.22, 1.45);
    mound.position.set(0, 0.04, 0.15);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 2.35), dMat);
    trim.position.set(0, 0.07, 0.15);
    g.add(slab, stone, top, mound, trim);
    scene.add(g);

    colliders.push({
        minX: GRAVE_POS.x - 0.8,
        maxX: GRAVE_POS.x + 0.8,
        minZ: GRAVE_POS.z - 1.6,
        maxZ: GRAVE_POS.z - 0.9,
        maxY: 1.8
    });

    const cGeo = new THREE.DodecahedronGeometry(0.08, 0);
    for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(cGeo, dirtMat);
        m.visible = false;
        scene.add(m);
        dirtClods.push({ mesh: m, vel: new THREE.Vector3(), life: 0 });
    }
})();
function spawnDirtBurst() {
    dirtClods.forEach(c => {
        c.mesh.visible = true;
        c.life = 0.9;
        c.mesh.position.set(
            GRAVE_POS.x + (Math.random() - 0.5) * 0.8,
            0.2,
            GRAVE_POS.z + 0.15 + (Math.random() - 0.5) * 1.1
        );
        c.vel.set((Math.random() - 0.5) * 4.5, 3 + Math.random() * 3, (Math.random() - 0.5) * 4.5);
    });
}
function updateDirtClods(dt) {
    dirtClods.forEach(c => {
        if (c.life > 0) {
            c.life -= dt;
            c.vel.y -= 12 * dt;
            c.mesh.position.addScaledVector(c.vel, dt);
            c.mesh.rotation.x += 6 * dt;
            c.mesh.rotation.z += 5 * dt;
            if (c.mesh.position.y < 0.05) c.mesh.position.y = 0.05;
            if (c.life <= 0) c.mesh.visible = false;
        }
    });
}
// Road Car Mesh & Helpersconst carGroup = new THREE.Group();
carGroup.visible = false;const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.5 });const CAR_COLORS = [0xdc2626, 0x16a34a, 0x2563eb, 0x64748b];

(function buildCar() {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.75, 4.6), carBodyMat);
    ch.position.y = 0.65;
    ch.castShadow = true;
    const cb = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.65, 2.4), carBodyMat);
    cb.position.set(0, 1.32, -0.2);
    const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12);
    wGeo.rotateZ(Math.PI / 2);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x111827 });
    [[-1.15, 0.4, 1.4], [1.15, 0.4, 1.4], [-1.15, 0.4, -1.4], [1.15, 0.4, -1.4]].forEach(p => {
        const w = new THREE.Mesh(wGeo, wMat);
        w.position.set(...p);
        carGroup.add(w);
    });
    carGroup.add(ch, cb);
    scene.add(carGroup);
})();
function spawnCarOnRoad(laneX, carZ) {
    carBodyMat.color.setHex(CAR_COLORS[Math.floor(Math.random() * 4)]);
    carGroup.position.set(laneX, 0, carZ);
    carGroup.visible = true;
}
function updateCarPosition(laneX, carZ) {
    carGroup.position.set(laneX, 0, carZ);
}
function hideCarOnRoad() {
    carGroup.visible = false;
}
// Sky, Sun, Moon, Stars, Clouds, Rain & Lightning Visualsconst ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(512, 512);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 160;
Object.assign(sunLight.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45 });
scene.add(sunLight, sunLight.target);
const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false }));const moonSphere = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }));
scene.add(sunSphere, moonSphere);
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, fog: false });
(function buildStars() {
    const pos = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(Math.random());
        const r = 240;
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.cos(ph) + 10;
        pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, starMat));
})();
const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });const instancedClouds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cloudMat, 104);
scene.add(instancedClouds);
const cloudData = Array.from({ length: 26 }, () => ({
    x: (Math.random() - 0.5) * 320,
    y: 38 + Math.random() * 18,
    z: (Math.random() - 0.5) * 320,
    speed: 0.8 + Math.random() * 1.2,
    puffs: Array.from({ length: 4 }, (_, j) => ({
        ox: (j - 2) * 3.5,
        oy: (Math.random() - 0.5) * 1.2,
        oz: (Math.random() - 0.5) * 3,
        sx: 6 + Math.random() * 6,
        sy: 2.5 + Math.random() * 1.5,
        sz: 5 + Math.random() * 5
    }))
}));const cDummy = new THREE.Object3D();
function updateClouds(dt, boost) {
    let idx = 0;
    cloudData.forEach(c => {
        c.x += c.speed * boost * dt;
        if (c.x > 160) c.x = -160;
        c.puffs.forEach(p => {
            cDummy.position.set(c.x + p.ox, c.y + p.oy, c.z + p.oz);
            cDummy.scale.set(p.sx, p.sy, p.sz);
            cDummy.updateMatrix();
            instancedClouds.setMatrixAt(idx++, cDummy.matrix);
        });
    });
    instancedClouds.instanceMatrix.needsUpdate = true;
}
const RAIN_COUNT = 2000;const rainPos = new Float32Array(RAIN_COUNT * 6);const rainVel = new Float32Array(RAIN_COUNT);for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = (Math.random() - 0.5) * 90;
    const ry = Math.random() * 45;
    const rz = (Math.random() - 0.5) * 90;
    rainVel[i] = 28 + Math.random() * 10;
    rainPos.set([rx, ry, rz, rx - 0.12, ry - 0.85, rz], i * 6);
}const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));const rainLines = new THREE.LineSegments(
    rainGeo,
    new THREE.LineBasicMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.55 })
);
rainLines.visible = false;
rainLines.frustumCulled = false;
scene.add(rainLines);
function setRainVisible(visible) {
    rainLines.visible = visible;
}
function updateRainParticles(dt, centerX, centerZ) {
    if (!rainLines.visible) return;
    const p = rainGeo.attributes.position.array;
    for (let i = 0; i < RAIN_COUNT; i++) {
        const idx = i * 6;
        const f = rainVel[i] * dt;
        p[idx + 1] -= f;
        p[idx + 4] -= f;
        p[idx] -= 1.8 * dt;
        p[idx + 3] -= 1.8 * dt;
        if (p[idx + 4] < 0) {
            const nx = centerX + (Math.random() - 0.5) * 85;
            const nz = centerZ + (Math.random() - 0.5) * 85;
            const ny = 35 + Math.random() * 12;
            p.set([nx, ny, nz, nx - 0.12, ny - 0.85, nz], idx);
        }
    }
    rainGeo.attributes.position.needsUpdate = true;
}
const lightningLight = new THREE.PointLight(0xdbeafe, 0, 300);
scene.add(lightningLight);const boltGeo = new THREE.BufferGeometry();
boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3));const lightningBolt = new THREE.Line(boltGeo, new THREE.LineBasicMaterial({ color: 0xffffff, fog: false }));
lightningBolt.visible = false;
scene.add(lightningBolt);
function spawnLightningBoltVisual(bx, bz, targetPlayer) {
    lightningLight.position.set(bx, 65, bz);
    const attr = boltGeo.attributes.position;
    let cx = bx, cz = bz;
    for (let i = 0; i < 12; i++) {
        if (i > 0 && i < 11) {
            cx += (Math.random() - 0.5) * (targetPlayer ? 2.8 : 6);
            cz += (Math.random() - 0.5) * (targetPlayer ? 2.8 : 6);
        } else if (i === 11 && targetPlayer) {
            cx = bx;
            cz = bz;
        }
        attr.setXYZ(i, cx, 75 * (1 - i / 11), cz);
    }
    attr.needsUpdate = true;
    lightningBolt.visible = true;
}
function updateLightningVisualIntensity(intensity) {
    if (intensity > 0) {
        lightningLight.intensity = intensity * 4.5;
        if (intensity < 0.55) lightningBolt.visible = false;
    } else {
        lightningLight.intensity = 0;
        lightningBolt.visible = false;
    }
}
const MAP_COL_WHITE = new THREE.Color(0xffffff);function updateSkyAndSunVisuals({ skyTarget, lightCol, sInt, aInt, stars, ang, isClear, fogDensity, playerX, playerZ }) {
    fog.density = fogDensity;
    scene.background.copy(skyTarget);
    fog.color.copy(skyTarget);
    starMat.opacity = stars;
    cloudMat.color.copy(skyTarget).lerp(MAP_COL_WHITE, isClear ? 0.65 : 0.25);

    const sx = Math.cos(ang) * 150;
    const sy = Math.sin(ang) * 150;
    sunSphere.position.set(sx, sy, -30);
    moonSphere.position.set(-sx, -sy, -30);
    sunSphere.visible = moonSphere.visible = isClear;

    sunLight.position.set(
        playerX + (sy >= -5 ? sx : -sx) * 0.35,
        Math.max(Math.abs(sy) * 0.35, 12),
        playerZ - 15
    );
    sunLight.target.position.set(playerX, 0, playerZ);
    sunLight.target.updateMatrixWorld();
    sunLight.color.copy(lightCol);
    sunLight.intensity = sInt;
    ambientLight.intensity = aInt;
}


