/**
 * map.js
 * Initializes the Three.js renderer, scene, camera, lighting, terrain, road,
 * crosswalks, sidewalks, background scenery, 6 modular houses (each with a unique
 * roof color, lockable front door, Kitchen with Vending Machine, Bedroom with a
 * 128-face draped blanket bed, and Bathroom), sidewalk trash cans, dropped
 * used bandaids, the SE corner grave, car mesh, and sky/weather visual helpers.
 */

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

// World Constants
const PLATFORM_SIZE = 80;
const HALF_BORDER = 40;
const CROSSWALK_Z = [-18, 18];
const CROSSWALK_HALF_DEPTH = 2.2;
const GRAVE_POS = new THREE.Vector3(35.5, 0, 35.5);
const TRASH_CANS = [
    new THREE.Vector3(-6.4, 0, -14),
    new THREE.Vector3(6.4, 0, 0),
    new THREE.Vector3(-6.4, 0, 14)
];

const colliders = [];
const HOUSES = [];
const VENDING_MACHINES = [];
const BEDS = [];

// Procedural Canvas Textures
function createCanvasTex(w, h, repX, repY, drawFn) {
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

const woodFloorTex = createCanvasTex(128, 128, 4, 4, (ctx) => {
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#713f12';
    for (let y = 0; y < 128; y += 16) ctx.fillRect(0, y, 128, 2);
});

const tileFloorTex = createCanvasTex(128, 128, 4, 4, (ctx) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);
});

// Base Platform & Outer Land
const platform = new THREE.Mesh(
    new THREE.BoxGeometry(PLATFORM_SIZE, 2, PLATFORM_SIZE),
    new THREE.MeshStandardMaterial({ map: grassTex(22), roughness: 0.88 })
);
platform.position.y = -1;
platform.receiveShadow = true;

const borderLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(PLATFORM_SIZE, 0.15, PLATFORM_SIZE)),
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

// Road, Crosswalks & Sidewalks
(function buildRoad() {
    const r1 = new THREE.Mesh(new THREE.PlaneGeometry(9, 80), new THREE.MeshStandardMaterial({ map: roadTex(10), roughness: 0.85 }));
    r1.rotation.x = -Math.PI / 2;
    r1.position.y = 0.012;
    r1.receiveShadow = true;

    const r2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 550), new THREE.MeshStandardMaterial({ map: roadTex(68), roughness: 0.88 }));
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

// Background Hills & Trees
(function buildScenery() {
    const hMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 0.6, 7), new THREE.MeshStandardMaterial({ color: 0x266931, roughness: 0.9 }), 22);
    const tMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.6, 3, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }), 44);
    const lMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 5.5, 6), new THREE.MeshStandardMaterial({ color: 0x1e5626, roughness: 0.85 }), 44);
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

// Helper: Build a Complete Vending Machine Group (Used inside every Kitchen!)
function createVendingMachineGroup() {
    const vm = new THREE.Group();
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.35 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.25, 0.12), cabinetMat);
    backWall.position.set(0, 1.125, -0.44);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 1.0), cabinetMat);
    leftWall.position.set(-0.59, 1.125, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 1.0), cabinetMat);
    rightWall.position.set(0.59, 1.125, 0);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 1.0), cabinetMat);
    topCap.position.set(0, 2.17, 0);
    const bottomBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 1.0), darkTrimMat);
    bottomBase.position.set(0, 0.275, 0);

    const dispenseSlot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.05), new THREE.MeshBasicMaterial({ color: 0x020617 }));
    dispenseSlot.position.set(-0.12, 0.32, 0.49);
    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.06), darkTrimMat);
    keypad.position.set(0.45, 1.25, 0.48);
    const cardReader = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.08), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.5 }));
    cardReader.position.set(0.45, 1.62, 0.48);

    [1.82, 1.48, 1.14, 0.80].forEach(sy => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.03, 0.72), shelfMat);
        shelf.position.set(-0.12, sy, -0.02);
        vm.add(shelf);
    });

    // Shelf 1: Spite & Water Bottles
    const spiteMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.25 });
    const spiteCapMat = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 3; i++) {
        const bx = -0.44 + i * 0.13;
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.2, 10), spiteMat);
        bottle.position.set(bx, 1.94, 0.14);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8), spiteCapMat);
        cap.position.set(bx, 2.05, 0.14);
        vm.add(bottle, cap);
    }

    const waterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.85 });
    const waterCapMat = new THREE.MeshStandardMaterial({ color: 0x0284c7 });
    for (let i = 0; i < 3; i++) {
        const wx = -0.02 + i * 0.13;
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.2, 10), waterMat);
        bottle.position.set(wx, 1.94, 0.14);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8), waterCapMat);
        cap.position.set(wx, 2.05, 0.14);
        vm.add(bottle, cap);
    }

    // Shelf 2: Big Nacs & Chips
    const bunMat = new THREE.MeshStandardMaterial({ color: 0xd97706 });
    const pattyMat = new THREE.MeshStandardMaterial({ color: 0x451a03 });
    for (let i = 0; i < 2; i++) {
        const gx = -0.40 + i * 0.18;
        const bBot = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.03, 10), bunMat);
        bBot.position.set(gx, 1.51, 0.14);
        const pat = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10), pattyMat);
        pat.position.set(gx, 1.54, 0.14);
        const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), bunMat);
        bTop.position.set(gx, 1.555, 0.14);
        vm.add(bBot, pat, bTop);
    }

    const chipsMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    for (let i = 0; i < 3; i++) {
        const cx = -0.02 + i * 0.13;
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.05), chipsMat);
        bag.position.set(cx, 1.59, 0.14);
        vm.add(bag);
    }

    // Shelf 3: Medkits & Bandaids
    const mkBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    mkBox.position.set(-0.34, 1.25, 0.12);
    const mkCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.21), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    mkCrossH.position.set(-0.34, 1.25, 0.12);
    const mkCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.21), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    mkCrossV.position.set(-0.34, 1.25, 0.12);

    const bdBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
    bdBox.position.set(0.06, 1.24, 0.12);
    const bdStripe = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.15), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    bdStripe.position.set(0.06, 1.24, 0.12);
    vm.add(mkBox, mkCrossH, mkCrossV, bdBox, bdStripe);

    // Shelf 4: Pregnancy Tests
    const ptBoxMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });
    for (let i = 0; i < 3; i++) {
        const px = -0.38 + i * 0.22;
        const ptBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.06), ptBoxMat);
        ptBox.position.set(px, 0.91, 0.14);
        vm.add(ptBox);
    }

    const glassPane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.86, 1.52),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22, roughness: 0.1 })
    );
    glassPane.position.set(-0.12, 1.32, 0.45);

    vm.add(backWall, leftWall, rightWall, topCap, bottomBase, dispenseSlot, keypad, cardReader, glassPane);
    return vm;
}

// Helper: Create a Draped Blanket Geometry with 128 Triangle Faces (8x8 grid * 2)
function createBlanket128FacesGeometry() {
    const geo = new THREE.PlaneGeometry(1.42, 1.55, 8, 8);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        // Drape edges down over mattress sides and add subtle fabric folds
        const edgeX = Math.max(0, Math.abs(vx) - 0.56) / 0.15;
        const edgeZ = Math.max(0, vz - 0.62) / 0.16;
        const dropY = -(edgeX * edgeX * 0.16 + edgeZ * edgeZ * 0.14);
        const rippleY = Math.sin(vx * 7.5) * 0.012 + Math.cos(vz * 6.0) * 0.01;
        pos.setY(i, dropY + rippleY);
    }
    geo.computeVertexNormals();
    return geo;
}

// Build 6 Modular Houses (3 West of Road, 3 East of Road) with 3 Rooms Each:
// Room 1: Kitchen (Front, includes Vending Machine + Counter)
// Room 2: Bedroom (Back-North, includes Bed with 128-Face Blanket)
// Room 3: Bathroom (Back-South, includes Toilet, Sink & Shower)
(function buildSixModularHouses() {
    const HOUSE_CONFIGS = [
        { id: 0, name: 'Crimson House #1', x: -16.5, z: -24, rotY: Math.PI / 2, roofColor: 0xdc2626, blanketColor: 0xef4444 },
        { id: 1, name: 'Sapphire House #2', x: -16.5, z: 0, rotY: Math.PI / 2, roofColor: 0x2563eb, blanketColor: 0x3b82f6 },
        { id: 2, name: 'Emerald House #3', x: -16.5, z: 24, rotY: Math.PI / 2, roofColor: 0x16a34a, blanketColor: 0x22c55e },
        { id: 3, name: 'Amber House #4', x: 16.5, z: -24, rotY: -Math.PI / 2, roofColor: 0xd97706, blanketColor: 0xf59e0b },
        { id: 4, name: 'Violet House #5', x: 16.5, z: 0, rotY: -Math.PI / 2, roofColor: 0x7c3aed, blanketColor: 0x8b5cf6 },
        { id: 5, name: 'Slate House #6', x: 16.5, z: 24, rotY: -Math.PI / 2, roofColor: 0x334155, blanketColor: 0x64748b }
    ];

    const extWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
    const intWallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
    const knobMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 });
    const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const counterMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 });
    const blanketGeo128 = createBlanket128FacesGeometry();

    // Helper: transforms local house coordinates (lx, lz) into world coordinates & pushes an AABB collider
    function addHouseBox(houseGroup, cfg, lx, ly, lz, w, h, d, mat, solid = true) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(lx, ly, lz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        houseGroup.add(mesh);

        if (solid) {
            // Since rotY is either +PI/2 or -PI/2, local X maps to world Z and local Z maps to world X
            const sin = Math.round(Math.sin(cfg.rotY)); // +1 for West houses, -1 for East houses
            const wx = cfg.x + lz * sin;
            const wz = cfg.z - lx * sin;
            const ww = d;
            const wd = w;
            colliders.push({
                minX: wx - ww / 2,
                maxX: wx + ww / 2,
                minZ: wz - wd / 2,
                maxZ: wz + wd / 2,
                maxY: ly + h / 2
            });
        }
        return mesh;
    }

    function localToWorld(cfg, lx, lz) {
        const sin = Math.round(Math.sin(cfg.rotY));
        return new THREE.Vector3(cfg.x + lz * sin, 0.16, cfg.z - lx * sin);
    }

    HOUSE_CONFIGS.forEach(cfg => {
        const house = new THREE.Group();
        house.position.set(cfg.x, 0, cfg.z);
        house.rotation.y = cfg.rotY;

        // Foundation & Room Floors (House footprint: local X [-5..5] = 10 wide, local Z [-5..5] = 10 deep)
        // Front (+Z local) = Kitchen (z: 0 to +5, x: -5 to +5)
        // Back-Left (-X, -Z local) = Bedroom (x: -5 to 0, z: -5 to 0)
        // Back-Right (+X, -Z local) = Bathroom (x: 0 to +5, z: -5 to 0)
        const foundation = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.16, 10.4), trimMat);
        foundation.position.set(0, 0.08, 0);
        foundation.receiveShadow = true;
        house.add(foundation);

        const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 4.9), new THREE.MeshStandardMaterial({ map: tileFloorTex, roughness: 0.6 }));
        kitchenFloor.rotation.x = -Math.PI / 2;
        kitchenFloor.position.set(0, 0.165, 2.45);
        kitchenFloor.receiveShadow = true;

        const bedroomFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 4.9), new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.75 }));
        bedroomFloor.rotation.x = -Math.PI / 2;
        bedroomFloor.position.set(-2.45, 0.165, -2.45);
        bedroomFloor.receiveShadow = true;

        const bathFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 4.9), new THREE.MeshStandardMaterial({ map: tileFloorTex, color: 0xcbd5e1, roughness: 0.5 }));
        bathFloor.rotation.x = -Math.PI / 2;
        bathFloor.position.set(2.45, 0.165, -2.45);
        bathFloor.receiveShadow = true;
        house.add(kitchenFloor, bedroomFloor, bathFloor);

        // Exterior Walls (Height 3.4, Thickness 0.25)
        // Back Wall (z = -4.875)
        addHouseBox(house, cfg, 0, 1.85, -4.875, 10.0, 3.4, 0.25, extWallMat);
        // Left & Right Side Walls (x = -4.875 and x = +4.875)
        addHouseBox(house, cfg, -4.875, 1.85, 0, 0.25, 3.4, 10.0, extWallMat);
        addHouseBox(house, cfg, 4.875, 1.85, 0, 0.25, 3.4, 10.0, extWallMat);
        // Front Wall with Centered Doorway (gap x: -0.75 to +0.75, height 2.4)
        addHouseBox(house, cfg, -2.875, 1.85, 4.875, 4.25, 3.4, 0.25, extWallMat);
        addHouseBox(house, cfg, 2.875, 1.85, 4.875, 4.25, 3.4, 0.25, extWallMat);
        addHouseBox(house, cfg, 0, 3.05, 4.875, 1.5, 1.0, 0.25, extWallMat);

        // Interior Partition Walls separating Kitchen (z > 0), Bedroom (x < 0, z < 0), Bathroom (x > 0, z < 0)
        // Divider wall between Bedroom & Bathroom (x = 0, z: -4.75 to 0)
        addHouseBox(house, cfg, 0, 1.85, -2.375, 0.2, 3.4, 4.75, intWallMat);
        // Wall between Kitchen & Bedroom with doorway gap at x: [-3.1 to -1.7]
        addHouseBox(house, cfg, -4.0, 1.85, 0, 1.75, 3.4, 0.2, intWallMat);
        addHouseBox(house, cfg, -0.85, 1.85, 0, 1.7, 3.4, 0.2, intWallMat);
        addHouseBox(house, cfg, -2.4, 3.05, 0, 1.4, 1.0, 0.2, intWallMat);
        // Wall between Kitchen & Bathroom with doorway gap at x: [+1.7 to +3.1]
        addHouseBox(house, cfg, 0.85, 1.85, 0, 1.7, 3.4, 0.2, intWallMat);
        addHouseBox(house, cfg, 4.0, 1.85, 0, 1.75, 3.4, 0.2, intWallMat);
        addHouseBox(house, cfg, 2.4, 3.05, 0, 1.4, 1.0, 0.2, intWallMat);

        // Ceiling & Pitched Roof (Unique color per house!)
        const ceiling = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.18, 10.1), intWallMat);
        ceiling.position.set(0, 3.6, 0);
        house.add(ceiling);

        const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roofColor, roughness: 0.65 });
        const roofGeo = new THREE.ConeGeometry(7.7, 2.4, 4);
        roofGeo.rotateY(Math.PI / 4);
        const roofMesh = new THREE.Mesh(roofGeo, roofMat);
        roofMesh.position.set(0, 4.88, 0);
        roofMesh.castShadow = true;
        house.add(roofMesh);

        // Front Entry Door (Hinged at local x = -0.72, z = 4.875)
        const doorPivot = new THREE.Group();
        doorPivot.position.set(-0.72, 0.16, 4.875);
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.35, 0.1), doorWoodMat);
        doorLeaf.position.set(0.71, 1.175, 0);
        doorLeaf.castShadow = true;
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), knobMat);
        knob.position.set(1.26, 1.1, 0.08);
        const knobBack = knob.clone();
        knobBack.position.z = -0.08;
        doorPivot.add(doorLeaf, knob, knobBack);
        house.add(doorPivot);

        // Door collider (enabled while door is closed!)
        const sin = Math.round(Math.sin(cfg.rotY));
        const doorWorldPos = localToWorld(cfg, 0, 4.875);
        const doorCollider = {
            minX: doorWorldPos.x - (sin !== 0 ? 0.18 : 0.75),
            maxX: doorWorldPos.x + (sin !== 0 ? 0.18 : 0.75),
            minZ: doorWorldPos.z - (sin !== 0 ? 0.75 : 0.18),
            maxZ: doorWorldPos.z + (sin !== 0 ? 0.75 : 0.18),
            maxY: 2.55
        };
        colliders.push(doorCollider);

        // Interior Warm PointLight
        const houseLight = new THREE.PointLight(0xfef3c7, 0.9, 13);
        houseLight.position.set(0, 3.1, 1.2);
        house.add(houseLight);

        // --- ROOM 1: KITCHEN (Front Room) ---
        // Kitchen Counter & Sink along right front wall (local x = 3.6, z = 2.4)
        addHouseBox(house, cfg, 4.2, 0.6, 2.4, 0.9, 0.88, 2.6, counterMat);
        const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.85), trimMat);
        stoveTop.position.set(4.2, 1.06, 1.7);
        house.add(stoveTop);

        // Vending Machine inside Kitchen (local x = -3.8, z = 2.4, facing +X into room)
        const vmGroup = createVendingMachineGroup();
        vmGroup.position.set(-3.95, 0.16, 2.4);
        vmGroup.rotation.y = Math.PI / 2;
        house.add(vmGroup);
        addHouseBox(house, cfg, -3.95, 1.25, 2.4, 1.0, 2.25, 1.3, trimMat, true);
        // Hide dummy collider box visually so the detailed vending machine renders cleanly
        house.children[house.children.length - 1].visible = false;

        const vmWorldPos = localToWorld(cfg, -3.95, 2.4);
        VENDING_MACHINES.push({ houseId: cfg.id, pos: vmWorldPos });

        // --- ROOM 2: BEDROOM (Back-Left: x [-5..0], z [-5..0]) ---
        // Bed Frame, Mattress, Pillow & 128-Face Blanket (local x = -3.4, z = -3.5)
        addHouseBox(house, cfg, -3.4, 0.34, -3.5, 1.5, 0.36, 2.2, doorWoodMat);
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.22, 2.08), porcelainMat);
        mattress.position.set(-3.4, 0.62, -3.5);
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.42), porcelainMat);
        pillow.position.set(-3.4, 0.78, -4.22);

        const blanketMat = new THREE.MeshStandardMaterial({ color: cfg.blanketColor, roughness: 0.82, side: THREE.DoubleSide });
        const blanketMesh = new THREE.Mesh(blanketGeo128, blanketMat);
        blanketMesh.position.set(-3.4, 0.745, -3.22);
        blanketMesh.castShadow = true;
        house.add(mattress, pillow, blanketMesh);

        const bedWorldPos = localToWorld(cfg, -3.4, -3.5);
        BEDS.push({ houseId: cfg.id, pos: bedWorldPos });

        // --- ROOM 3: BATHROOM (Back-Right: x [0..5], z [-5..0]) ---
        // Toilet (local x = 1.1, z = -4.2)
        addHouseBox(house, cfg, 1.1, 0.38, -4.2, 0.48, 0.44, 0.62, porcelainMat);
        const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.22), porcelainMat);
        toiletTank.position.set(1.1, 0.78, -4.42);
        // Bathroom Sink Vanity (local x = 2.5, z = -4.35)
        addHouseBox(house, cfg, 2.5, 0.56, -4.35, 0.85, 0.8, 0.55, porcelainMat);
        // Shower Stall Base & Glass Partition (local x = 4.0, z = -3.9)
        addHouseBox(house, cfg, 4.0, 0.22, -3.9, 1.3, 0.12, 1.3, porcelainMat);
        const showerGlass = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 2.1, 1.3),
            new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35, roughness: 0.1 })
        );
        showerGlass.position.set(3.35, 1.25, -3.9);
        house.add(toiletTank, showerGlass);

        scene.add(house);

        // Register House Metadata for Renting, Door Animation & Indoor Shelter Checks
        const minX = cfg.x - 5.0;
        const maxX = cfg.x + 5.0;
        const minZ = cfg.z - 5.0;
        const maxZ = cfg.z + 5.0;
        HOUSES.push({
            id: cfg.id,
            name: cfg.name,
            center: new THREE.Vector3(cfg.x, 0, cfg.z),
            doorPos: doorWorldPos,
            doorPivot,
            doorCollider,
            isOpen: false,
            rented: false,
            rentExpiresDay: 0,
            bounds: { minX, maxX, minZ, maxZ }
        });
    });
})();

// Toggle a House Door Open/Closed and Update Its Collision Box
function setHouseDoorOpen(house, open) {
    house.isOpen = open;
    house.doorPivot.rotation.y = open ? -Math.PI * 0.48 : 0;
    const idx = colliders.indexOf(house.doorCollider);
    if (open && idx !== -1) {
        colliders.splice(idx, 1);
    } else if (!open && idx === -1) {
        colliders.push(house.doorCollider);
    }
}

// Check if a World (x, z) Point Is Inside Any of the 6 Houses (Safe from Lightning!)
function isPositionIndoors(x, z) {
    for (let i = 0; i < HOUSES.length; i++) {
        const b = HOUSES[i].bounds;
        if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
            return HOUSES[i];
        }
    }
    return null;
}

// 3 Sidewalk Trash Cans & Dropped Used Bandaids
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
            maxY: 0.95
        });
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

// SE Corner Grave & Rebirth Dirt Clods
const dirtClods = [];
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

// Crosswalk Car Mesh & Helpers
const carGroup = new THREE.Group();
carGroup.visible = false;
const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.5 });
const CAR_COLORS = [0xdc2626, 0x16a34a, 0x2563eb, 0x64748b];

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
    carBodyMat.color.setHex(CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)]);
    carGroup.position.set(laneX, 0, carZ);
    carGroup.visible = true;
}

function updateCarPosition(laneX, carZ) {
    carGroup.position.set(laneX, 0, carZ);
}

function hideCarOnRoad() {
    carGroup.visible = false;
}

// Sky, Sun, Moon, Stars, Clouds, Rain & Lightning Visuals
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

const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
const instancedClouds = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cloudMat, 104);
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
}));
const cDummy = new THREE.Object3D();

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

const RAIN_COUNT = 2000;
const rainPos = new Float32Array(RAIN_COUNT * 6);
const rainVel = new Float32Array(RAIN_COUNT);
for (let i = 0; i < RAIN_COUNT; i++) {
    const rx = (Math.random() - 0.5) * 90;
    const ry = Math.random() * 45;
    const rz = (Math.random() - 0.5) * 90;
    rainVel[i] = 28 + Math.random() * 10;
    rainPos.set([rx, ry, rz, rx - 0.12, ry - 0.85, rz], i * 6);
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.55 }));
rainLines.visible = false;
rainLines.frustumCulled = false;
scene.add(rainLines);

function setRainVisible(visible) {
    rainLines.visible = visible;
}

function updateRainParticles(dt, playerX, playerZ) {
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
            const nx = playerX + (Math.random() - 0.5) * 85;
            const nz = playerZ + (Math.random() - 0.5) * 85;
            const ny = 35 + Math.random() * 12;
            p.set([nx, ny, nz, nx - 0.12, ny - 0.85, nz], idx);
        }
    }
    rainGeo.attributes.position.needsUpdate = true;
}

const lightningLight = new THREE.PointLight(0xdbeafe, 0, 300);
scene.add(lightningLight);
const boltGeo = new THREE.BufferGeometry();
boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3));
const lightningBolt = new THREE.Line(boltGeo, new THREE.LineBasicMaterial({ color: 0xffffff, fog: false }));
lightningBolt.visible = false;
scene.add(lightningBolt);

function spawnLightningBoltVisual(bx, bz, targetPlayer) {
    lightningLight.position.set(bx, 65, bz);
    const attr = boltGeo.attributes.position;
    let cx = bx;
    let cz = bz;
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

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(512, 512);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 160;
Object.assign(sunLight.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45 });
scene.add(sunLight, sunLight.target);

const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(5, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfde047, fog: false }));
const moonSphere = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false }));
scene.add(sunSphere, moonSphere);

const _colWhite = new THREE.Color(0xffffff);

function updateSkyAndSunVisuals({ skyTarget, lightCol, sInt, aInt, stars, ang, isClear, fogDensity, playerX, playerZ }) {
    scene.background.copy(skyTarget);
    fog.color.copy(skyTarget);
    fog.density = fogDensity;
    starMat.opacity = stars;
    cloudMat.color.copy(skyTarget).lerp(_colWhite, isClear ? 0.65 : 0.25);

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
