/**
 * map.js
 * Initializes the Three.js renderer, scene, camera, lighting, terrain, road,
 * crosswalks, sidewalks, background scenery, the Vending Machine (with visible
 * Spite, Water Bottle, Big Nac, Chips, Medkit, Bandaid, and Pregnancy Test props),
 * a Bus Stop shelter & sign near the west sidewalk, sidewalk trash cans, dropped
 * used bandaids, the SE corner grave & graveyard with a concrete-to-dirt
 * transitioning path, roadside electric poles on both sides of the road, 3
 * illuminated streetlights, a distant cell tower with a sidewalk and underground
 * cable conduit, car mesh, and sky/cloud/rain/lightning visual helpers consumed by
 * script.js.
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
const VENDING_POS = new THREE.Vector3(-8.4, 0.14, -36.8);
const BUS_STOP_POS = new THREE.Vector3(-7.9, 0, -5.5);
const GRAVE_POS = new THREE.Vector3(35.5, 0, 35.5);
const CELL_TOWER_POS = new THREE.Vector3(34.0, 0, -28.0);
const TRASH_CANS = [
    new THREE.Vector3(-6.4, 0, -14),
    new THREE.Vector3(6.4, 0, 0),
    new THREE.Vector3(-6.4, 0, 14)
];

const colliders = [];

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
    const grains = ['#2f333a', '#1e2024', '#383d46', '#181a1d', '#434954'];
    for (let i = 0; i < 4200; i++) {
        ctx.fillStyle = grains[i % grains.length];
        const sz = (i % 5 === 0) ? 2 : 1;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, sz, sz);
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(10, 0, 6, 256);
    ctx.fillRect(240, 0, 6, 256);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(124, 24, 8, 92);
    ctx.fillRect(124, 152, 8, 92);
});

const roadBumpTex = (rep) => createCanvasTex(256, 256, 2, rep, (ctx) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Fine asphalt grit
    for (let i = 0; i < 4500; i++) {
        const v = Math.floor(95 + Math.random() * 65);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
    }

    // Small raised aggregate pebbles & tiny divots
    for (let i = 0; i < 320; i++) {
        const isBump = Math.random() > 0.35;
        const v = isBump ? Math.floor(175 + Math.random() * 75) : Math.floor(30 + Math.random() * 45);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.beginPath();
        ctx.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 1.6, 0, Math.PI * 2);
        ctx.fill();
    }
});

const walkTex = (repX, repY = repX) => createCanvasTex(128, 128, repX, repY, (ctx) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillRect(0, 64, 128, 4);
    ctx.fillRect(0, 0, 5, 128);
    ctx.fillRect(123, 0, 5, 128);
});

const dirtPathTex = (repX, repY) => createCanvasTex(128, 128, repX, repY, (ctx) => {
    ctx.fillStyle = '#6b4c35';
    ctx.fillRect(0, 0, 128, 128);
    const specks = ['#573d2a', '#7c583e', '#4a3322', '#8c6649', '#3d291a'];
    for (let i = 0; i < 950; i++) {
        ctx.fillStyle = specks[i % specks.length];
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
    }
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
    const r1Bump = roadBumpTex(10);
    const r1 = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 80),
        new THREE.MeshStandardMaterial({
            map: roadTex(10),
            bumpMap: r1Bump,
            bumpScale: 0.045,
            roughnessMap: r1Bump,
            roughness: 0.9
        })
    );
    r1.rotation.x = -Math.PI / 2;
    r1.position.y = 0.012;
    r1.receiveShadow = true;

    const r2Bump = roadBumpTex(68);
    const r2 = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 550),
        new THREE.MeshStandardMaterial({
            map: roadTex(68),
            bumpMap: r2Bump,
            bumpScale: 0.045,
            roughnessMap: r2Bump,
            roughness: 0.92
        })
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

    const swM1 = new THREE.MeshStandardMaterial({ map: walkTex(1, 34), roughness: 0.85 });
    const swM2 = new THREE.MeshStandardMaterial({ map: walkTex(1, 220), roughness: 0.9 });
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

// Electric Poles (Both Sides of Road), 3 Streetlights, Underground Conduit & Distant Cell Tower
const streetLampLights = [];
(function buildUtilitiesAndCellTower() {
    const utilityGroup = new THREE.Group();
    const poleWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9 });
    const crossArmMat = new THREE.MeshStandardMaterial({ color: 0x472f1f, roughness: 0.85 });
    const insulatorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.2 });
    const transformerMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.6 });
    const whiteTxMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 });
    const txTrimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.5 });
    const bushingMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.3 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x0f172a });

    const poleSides = [
        { x: 7.25, zs: [-34, -22, -10, 2, 14, 26], hasMainTransformer: true },
        { x: -7.25, zs: [-32, -20, -8, 4, 16, 28], hasMainTransformer: false }
    ];
    const poleHeight = 7.4;

    poleSides.forEach(side => {
        const poleX = side.x;
        const poleZs = side.zs;

        poleZs.forEach((pz) => {
            const pole = new THREE.Group();
            pole.position.set(poleX, 0, pz);

            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, poleHeight, 10), poleWoodMat);
            shaft.position.y = poleHeight / 2;
            shaft.castShadow = true;
            shaft.receiveShadow = true;

            const arm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.14), crossArmMat);
            arm.position.set(0, poleHeight - 0.55, 0);
            arm.castShadow = true;

            // Diagonal wooden knee braces supporting the cross-arm
            [-0.45, 0.45].forEach(bx => {
                const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.06), crossArmMat);
                brace.position.set(bx * 0.75, poleHeight - 0.82, 0);
                brace.rotation.z = bx > 0 ? -0.65 : 0.65;
                pole.add(brace);
            });

            // 3 Ceramic insulators on cross-arm
            [-0.85, 0, 0.85].forEach(ix => {
                const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.18, 8), insulatorMat);
                ins.position.set(ix, poleHeight - 0.39, 0);
                pole.add(ins);
            });

            // Detailed White Step-Down Transformer on the east pole at z = -22 (feeds cell tower)
            if (side.hasMainTransformer && pz === -22) {
                const txGroup = new THREE.Group();
                txGroup.position.set(0.36, poleHeight - 1.55, 0);

                // Main white cylindrical tank
                const txCan = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.78, 16), whiteTxMat);
                txCan.castShadow = true;
                txCan.receiveShadow = true;

                // Top lid & bottom base rim
                const txLid = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.07, 16), whiteTxMat);
                txLid.position.y = 0.41;
                const txBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.05, 16), txTrimMat);
                txBottom.position.y = -0.39;

                // Vertical cooling fins around the white tank
                for (let f = 0; f < 6; f++) {
                    const ang = (f / 6) * Math.PI * 2;
                    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.07), whiteTxMat);
                    fin.position.set(Math.cos(ang) * 0.275, -0.02, Math.sin(ang) * 0.275);
                    fin.rotation.y = -ang;
                    txGroup.add(fin);
                }

                // Steel mounting brackets clamping transformer to the wooden pole
                [-0.24, 0.24].forEach(by => {
                    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.34), txTrimMat);
                    bracket.position.set(-0.22, by, 0);
                    txGroup.add(bracket);
                });

                // 2 High-voltage ribbed bushings on top + jumper wires up to cross-arm
                [-0.09, 0.09].forEach(bz => {
                    const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.22, 10), bushingMat);
                    bush.position.set(0.04, 0.54, bz);
                    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8), txTrimMat);
                    cap.position.set(0.04, 0.67, bz);
                    txGroup.add(bush, cap);
                });

                // Front warning badge & ground lug
                const warnLabel = new THREE.Mesh(
                    new THREE.PlaneGeometry(0.16, 0.12),
                    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
                );
                warnLabel.position.set(0.265, 0.05, 0);
                warnLabel.rotation.y = Math.PI / 2;

                txGroup.add(txCan, txLid, txBottom, warnLabel);
                pole.add(txGroup);

                // Vertical conduit pipe running down the pole into the ground
                const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, poleHeight - 1.55, 8), transformerMat);
                conduit.position.set(0.18, (poleHeight - 1.55) / 2, 0.08);

                const junctionBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.22), whiteTxMat);
                junctionBox.position.set(0.22, 0.85, 0.1);
                const junctionDoor = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.16), txTrimMat);
                junctionDoor.position.set(0.38, 0.85, 0.1);
                pole.add(conduit, junctionBox, junctionDoor);
            }

            pole.add(shaft, arm);
            utilityGroup.add(pole);

            colliders.push({
                minX: poleX - 0.22,
                maxX: poleX + 0.22,
                minZ: pz - 0.22,
                maxZ: pz + 0.22,
                maxY: poleHeight
            });
        });

        // Sagging overhead power lines connecting consecutive electric poles on this side
        const wireOffsetsX = [-0.85, 0, 0.85];
        for (let i = 0; i < poleZs.length - 1; i++) {
            const z1 = poleZs[i];
            const z2 = poleZs[i + 1];
            wireOffsetsX.forEach(ox => {
                const pts = [];
                const segments = 12;
                for (let s = 0; s <= segments; s++) {
                    const t = s / segments;
                    const sag = Math.sin(t * Math.PI) * 0.48;
                    pts.push(new THREE.Vector3(
                        poleX + ox,
                        (poleHeight - 0.32) - sag,
                        THREE.MathUtils.lerp(z1, z2, t)
                    ));
                }
                const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
                utilityGroup.add(new THREE.Line(lineGeo, wireMat));
            });
        }
    });

    // 3 Streetlights:
    // 1) Left of road near north end (-4.85, -35.5)
    // 2) Right of road near middle (4.85, 0.5)
    // 3) Left of road near south end (-4.85, 35.5)
    const lampMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.8 });
    const lampBulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 0.9,
        roughness: 0.2
    });

    const streetLightConfigs = [
        { x: -4.85, z: -35.5, armDir: 1 },  // Left of road near north end (arm reaches east over road)
        { x: 4.85, z: 0.5, armDir: -1 },    // Right of road near middle (arm reaches west over road)
        { x: -4.85, z: 35.5, armDir: 1 }    // Left of road near south end (arm reaches east over road)
    ];

    streetLightConfigs.forEach(cfg => {
        const sl = new THREE.Group();
        sl.position.set(cfg.x, 0.14, cfg.z);

        // Octagonal base plinth
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 8), lampMetalMat);
        base.position.y = 0.275;
        base.castShadow = true;

        // Tapered steel column
        const postH = 6.2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, postH, 10), lampMetalMat);
        post.position.y = postH / 2 + 0.45;
        post.castShadow = true;

        // Curved/angled mast arm extending over the road
        const armLen = 2.1;
        const mastArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, armLen, 8), lampMetalMat);
        mastArm.rotation.z = cfg.armDir * (-Math.PI / 2 + 0.22);
        mastArm.position.set(cfg.armDir * (armLen * 0.48), postH + 0.58, 0);
        mastArm.castShadow = true;

        // Cobra-head fixture housing + glowing LED lens
        const headX = cfg.armDir * (armLen * 0.92);
        const headY = postH + 0.76;
        const hood = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.34), lampMetalMat);
        hood.position.set(headX, headY, 0);
        hood.castShadow = true;

        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.26), lampBulbMat);
        lens.position.set(headX, headY - 0.07, 0);

        // Warm downward street illumination
        const ptLight = new THREE.PointLight(0xfef08a, 1.4, 22, 1.5);
        ptLight.position.set(headX, headY - 0.35, 0);
        streetLampLights.push(ptLight);

        sl.add(base, post, mastArm, hood, lens, ptLight);
        utilityGroup.add(sl);

        colliders.push({
            minX: cfg.x - 0.22,
            maxX: cfg.x + 0.22,
            minZ: cfg.z - 0.22,
            maxZ: cfg.z + 0.22,
            maxY: postH + 0.5
        });
    });

    // Concrete Sidewalk Spur leading ~8 blocks (27m) east from main sidewalk (x=6.9) to Cell Tower (x=34, z=-28)
    const spurZ = CELL_TOWER_POS.z; // -28
    const spurStartX = 6.9;
    const spurEndX = CELL_TOWER_POS.x - 1.8; // 32.2
    const spurLen = spurEndX - spurStartX; // 25.3m (~8 sidewalk blocks)
    const spurWalk = new THREE.Mesh(
        new THREE.BoxGeometry(spurLen, 0.14, 2.0),
        new THREE.MeshStandardMaterial({ map: walkTex(10, 1), roughness: 0.85 })
    );
    spurWalk.position.set(spurStartX + spurLen / 2, 0.07, spurZ);
    spurWalk.receiveShadow = true;
    spurWalk.castShadow = true;
    utilityGroup.add(spurWalk);

    // Underground Wire Path (semi-transparent cutaway trench + glowing cable + surface utility markers)
    // Runs from electric pole at (7.25, -22) -> underground -> (7.25, -26.6) -> east alongside sidewalk to Cell Tower base
    const cablePts = [
        new THREE.Vector3(7.43, 0.85, -21.9),     // Pole junction box
        new THREE.Vector3(7.43, -0.22, -21.9),    // Drops underground
        new THREE.Vector3(7.43, -0.22, -26.6),    // Runs south underground to sidewalk edge
        new THREE.Vector3(CELL_TOWER_POS.x - 1.1, -0.22, -26.6), // Runs east underground beside sidewalk
        new THREE.Vector3(CELL_TOWER_POS.x - 1.1, 0.45, -26.6)   // Rises up into cell tower utility cabinet
    ];

    const trenchMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.9,
        transparent: true,
        opacity: 0.42
    });
    // Trench 1: z = -21.9 to -26.6 at x = 7.43
    const trenchNS = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 4.9), trenchMat);
    trenchNS.position.set(7.43, 0.015, -24.25);
    // Trench 2: x = 7.43 to 32.9 at z = -26.6
    const trenchEWLen = (CELL_TOWER_POS.x - 1.1) - 7.43;
    const trenchEW = new THREE.Mesh(new THREE.BoxGeometry(trenchEWLen, 0.04, 0.42), trenchMat);
    trenchEW.position.set(7.43 + trenchEWLen / 2, 0.015, -26.6);
    utilityGroup.add(trenchNS, trenchEW);

    // Thick visible underground power cable (orange/copper jacket) inside the cutaway trench
    const cableCurve = new THREE.CatmullRomCurve3(cablePts, false, 'catmullrom', 0.08);
    const cableMesh = new THREE.Mesh(
        new THREE.TubeGeometry(cableCurve, 48, 0.045, 8, false),
        new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, emissiveIntensity: 0.35, roughness: 0.4 })
    );
    utilityGroup.add(cableMesh);

    // High-voltage warning marker posts along the underground cable route
    const markerPostMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
    const markerCapMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    [11, 18, 25, 31].forEach(mx => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 8), markerPostMat);
        post.position.set(mx, 0.275, -26.6);
        post.castShadow = true;
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.12, 8), markerCapMat);
        cap.position.set(mx, 0.52, -26.6);
        utilityGroup.add(post, cap);
    });

    // Cell Tower Compound at CELL_TOWER_POS (34, 0, -28)
    const towerGroup = new THREE.Group();
    towerGroup.position.copy(CELL_TOWER_POS);

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.75 });
    const redSteelMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.55 });
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.7 });

    // Concrete equipment pad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 4.4), concreteMat);
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    pad.castShadow = true;
    towerGroup.add(pad);

    // Base Telecom Utility Shelter / Power Box (receives the underground wire)
    const shelter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.85), transformerMat);
    shelter.position.set(-1.15, 0.83, 1.25);
    shelter.castShadow = true;
    shelter.receiveShadow = true;
    towerGroup.add(shelter);

    // Conduit rising from shelter up into the tower lattice
    const towerFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), transformerMat);
    towerFeed.position.set(-0.65, 1.5, 0.65);
    towerFeed.rotation.z = -0.35;
    towerFeed.rotation.x = -0.35;
    towerGroup.add(towerFeed);

    // 3-Legged Tapered Lattice Cell Tower (19m tall)
    const towerHeight = 19.0;
    const baseRadius = 1.15;
    const topRadius = 0.32;
    const legAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

    legAngles.forEach(ang => {
        const bx = Math.cos(ang) * baseRadius;
        const bz = Math.sin(ang) * baseRadius;
        const tx = Math.cos(ang) * topRadius;
        const tz = Math.sin(ang) * topRadius;

        const pStart = new THREE.Vector3(bx, 0.16, bz);
        const pEnd = new THREE.Vector3(tx, towerHeight, tz);
        const legLen = pStart.distanceTo(pEnd);
        const legMid = pStart.clone().add(pEnd).multiplyScalar(0.5);

        const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, legLen, 8), steelMat);
        legMesh.position.copy(legMid);
        legMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pEnd.clone().sub(pStart).normalize());
        legMesh.castShadow = true;
        towerGroup.add(legMesh);
    });

    // Horizontal & Diagonal Lattice Braces
    const tiers = 9;
    for (let t = 0; t < tiers; t++) {
        const f1 = t / tiers;
        const f2 = (t + 1) / tiers;
        const y1 = 0.16 + f1 * (towerHeight - 0.16);
        const y2 = 0.16 + f2 * (towerHeight - 0.16);
        const r1 = THREE.MathUtils.lerp(baseRadius, topRadius, f1);
        const r2 = THREE.MathUtils.lerp(baseRadius, topRadius, f2);
        const braceMat = (t % 2 === 1) ? redSteelMat : steelMat;

        for (let i = 0; i < 3; i++) {
            const a1 = legAngles[i];
            const a2 = legAngles[(i + 1) % 3];

            const v1 = new THREE.Vector3(Math.cos(a1) * r1, y1, Math.sin(a1) * r1);
            const v2 = new THREE.Vector3(Math.cos(a2) * r1, y1, Math.sin(a2) * r1);
            const v3 = new THREE.Vector3(Math.cos(a2) * r2, y2, Math.sin(a2) * r2);

            // Horizontal strut
            if (t > 0) {
                const hLen = v1.distanceTo(v2);
                const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, hLen, 6), braceMat);
                hBar.position.copy(v1).add(v2).multiplyScalar(0.5);
                hBar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
                towerGroup.add(hBar);
            }

            // Diagonal strut
            const dLen = v1.distanceTo(v3);
            const dBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, dLen, 6), braceMat);
            dBar.position.copy(v1).add(v3).multiplyScalar(0.5);
            dBar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3.clone().sub(v1).normalize());
            towerGroup.add(dBar);
        }
    }

    // Top Antenna Array Platform, 5G Sector Panels & Red Aviation Beacon
    const topDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 12), steelMat);
    topDeck.position.y = towerHeight;
    towerGroup.add(topDeck);

    const panelMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.14), panelMat);
        panel.position.set(Math.cos(ang) * 0.88, towerHeight + 0.55, Math.sin(ang) * 0.88);
        panel.rotation.y = -ang + Math.PI / 2;
        towerGroup.add(panel);
    }

    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 2.4, 8), redSteelMat);
    spire.position.y = towerHeight + 1.2;
    const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xff2a2a })
    );
    beacon.position.y = towerHeight + 2.45;
    const beaconLight = new THREE.PointLight(0xef4444, 1.2, 14);
    beaconLight.position.y = towerHeight + 2.55;
    towerGroup.add(spire, beacon, beaconLight);

    // Perimeter Security Fence around Cell Tower (with entrance gate facing west sidewalk)
    const fHalf = 2.25;
    const fHeight = 1.55;
    const postCoords = [
        [-fHalf, -fHalf], [0, -fHalf], [fHalf, -fHalf],
        [fHalf, 0], [fHalf, fHalf], [0, fHalf], [-fHalf, fHalf],
        [-fHalf, -0.75], [-fHalf, 0.75]
    ];
    postCoords.forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, fHeight, 8), fenceMat);
        post.position.set(px, fHeight / 2 + 0.1, pz);
        post.castShadow = true;
        towerGroup.add(post);
    });

    // Top & bottom fence rails (leaving 1.5m gate opening on west side z in [-0.75, 0.75])
    const railSpecs = [
        { x: 0, z: -fHalf, w: fHalf * 2, d: 0.05 },        // North
        { x: 0, z: fHalf, w: fHalf * 2, d: 0.05 },         // South
        { x: fHalf, z: 0, w: 0.05, d: fHalf * 2 },         // East
        { x: -fHalf, z: -1.5, w: 0.05, d: 1.5 },           // West-North
        { x: -fHalf, z: 1.5, w: 0.05, d: 1.5 }             // West-South
    ];
    railSpecs.forEach(r => {
        [0.45, fHeight].forEach(ry => {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.05, r.d), fenceMat);
            bar.position.set(r.x, ry, r.z);
            towerGroup.add(bar);
        });
    });

    utilityGroup.add(towerGroup);
    scene.add(utilityGroup);

    // Solid colliders for tower base & fenced perimeter walls
    colliders.push(
        { minX: CELL_TOWER_POS.x - 1.25, maxX: CELL_TOWER_POS.x + 1.25, minZ: CELL_TOWER_POS.z - 1.25, maxZ: CELL_TOWER_POS.z + 1.25, maxY: 6.0 },
        { minX: CELL_TOWER_POS.x - 1.75, maxX: CELL_TOWER_POS.x - 0.55, minZ: CELL_TOWER_POS.z + 0.75, maxZ: CELL_TOWER_POS.z + 1.75, maxY: 1.6 },
        { minX: CELL_TOWER_POS.x - fHalf, maxX: CELL_TOWER_POS.x + fHalf, minZ: CELL_TOWER_POS.z - fHalf - 0.15, maxZ: CELL_TOWER_POS.z - fHalf + 0.15, maxY: fHeight + 0.1 },
        { minX: CELL_TOWER_POS.x - fHalf, maxX: CELL_TOWER_POS.x + fHalf, minZ: CELL_TOWER_POS.z + fHalf - 0.15, maxZ: CELL_TOWER_POS.z + fHalf + 0.15, maxY: fHeight + 0.1 },
        { minX: CELL_TOWER_POS.x + fHalf - 0.15, maxX: CELL_TOWER_POS.x + fHalf + 0.15, minZ: CELL_TOWER_POS.z - fHalf, maxZ: CELL_TOWER_POS.z + fHalf, maxY: fHeight + 0.1 },
        { minX: CELL_TOWER_POS.x - fHalf - 0.15, maxX: CELL_TOWER_POS.x - fHalf + 0.15, minZ: CELL_TOWER_POS.z - fHalf, maxZ: CELL_TOWER_POS.z - 0.75, maxY: fHeight + 0.1 },
        { minX: CELL_TOWER_POS.x - fHalf - 0.15, maxX: CELL_TOWER_POS.x - fHalf + 0.15, minZ: CELL_TOWER_POS.z + 0.75, maxZ: CELL_TOWER_POS.z + fHalf, maxY: fHeight + 0.1 }
    );
})();
    // Insanely Detailed Rooftop Rubber Duck (sits on Quick Stop roof at y = 3.52)
    (function buildRooftopRubberDuck() {
        const duckGroup = new THREE.Group();
        const roofTopY = storeH + 0.32; // Top surface of the dark metal roof (3.52)
        duckGroup.position.set(storeX + 0.4, roofTopY, -1.6);
        duckGroup.rotation.y = Math.PI / 3; // Angled looking out over the road

        // Glossy Vinyl Rubber & Glossy Beak Materials
        const vinylYellowMat = new THREE.MeshPhysicalMaterial({
            color: 0xffd60a,
            roughness: 0.24,
            metalness: 0.02,
            clearcoat: 0.65,
            clearcoatRoughness: 0.18
        });
        const bellyHighlightMat = new THREE.MeshPhysicalMaterial({
            color: 0xffe55c,
            roughness: 0.28,
            clearcoat: 0.55,
            clearcoatRoughness: 0.22
        });
        const beakOrangeMat = new THREE.MeshPhysicalMaterial({
            color: 0xff6b00,
            roughness: 0.22,
            metalness: 0.02,
            clearcoat: 0.75,
            clearcoatRoughness: 0.14
        });
        const innerMouthMat = new THREE.MeshStandardMaterial({
            color: 0x9a3412,
            roughness: 0.55
        });
        const scleraWhiteMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.15
        });
        const irisBlueMat = new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            roughness: 0.12
        });
        const pupilBlackMat = new THREE.MeshPhysicalMaterial({
            color: 0x050811,
            roughness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });

        // 1. Lathe-Sculpted Plump Body (flat bottom, rounded belly, tapered chest & neck collar)
        const bodyPts = [
            new THREE.Vector2(0.00, 0.000),
            new THREE.Vector2(0.16, 0.002),
            new THREE.Vector2(0.22, 0.035),
            new THREE.Vector2(0.255, 0.105),
            new THREE.Vector2(0.260, 0.175),
            new THREE.Vector2(0.235, 0.245),
            new THREE.Vector2(0.185, 0.305),
            new THREE.Vector2(0.125, 0.345),
            new THREE.Vector2(0.095, 0.368),
            new THREE.Vector2(0.00, 0.372)
        ];
        const bodyGeo = new THREE.LatheGeometry(bodyPts, 32);
        // Stretch along Z for classic floating duck silhouette & sculpt subtle chest swell
        const bPos = bodyGeo.attributes.position;
        for (let i = 0; i < bPos.count; i++) {
            const x = bPos.getX(i);
            const y = bPos.getY(i);
            let z = bPos.getZ(i) * 1.32;
            // Push breast slightly forward on +Z
            if (z > 0 && y > 0.08 && y < 0.30) {
                z += Math.sin(((y - 0.08) / 0.22) * Math.PI) * 0.045;
            }
            bPos.setXYZ(i, x, y, z);
        }
        bodyGeo.computeVertexNormals();
        const bodyMesh = new THREE.Mesh(bodyGeo, vinylYellowMat);
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        duckGroup.add(bodyMesh);

        // Subtle molded rubber belly seam & chest contour
        const chestPad = new THREE.Mesh(new THREE.SphereGeometry(0.175, 24, 18), bellyHighlightMat);
        chestPad.scale.set(1.05, 0.95, 1.12);
        chestPad.position.set(0, 0.185, 0.155);
        duckGroup.add(chestPad);

        // 2. Sculpted Upturned Tail Feathers (3 layered overlapping tail plumes)
        const tailGroup = new THREE.Group();
        tailGroup.position.set(0, 0.235, -0.27);
        tailGroup.rotation.x = -0.68;

        const mainTail = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.25, 20), vinylYellowMat);
        mainTail.scale.set(1.15, 1.0, 0.65);
        mainTail.castShadow = true;

        const subTailL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 16), vinylYellowMat);
        subTailL.scale.set(1.0, 1.0, 0.55);
        subTailL.position.set(-0.065, -0.03, 0.025);
        subTailL.rotation.set(0.15, 0.25, 0.28);

        const subTailR = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 16), vinylYellowMat);
        subTailR.scale.set(1.0, 1.0, 0.55);
        subTailR.position.set(0.065, -0.03, 0.025);
        subTailR.rotation.set(0.15, -0.25, -0.28);

        tailGroup.add(mainTail, subTailL, subTailR);
        duckGroup.add(tailGroup);

        // 3. Multi-Layered Relief Wings (Primary, Secondary & Covert Feather Tiers)
        [-1, 1].forEach(side => {
            const wingGroup = new THREE.Group();
            wingGroup.position.set(side * 0.242, 0.195, -0.02);
            wingGroup.rotation.set(0.14, side * -0.16, side * -0.18);

            // Base wing shoulder pad
            const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), vinylYellowMat);
            shoulder.scale.set(0.32, 0.72, 1.45);
            shoulder.castShadow = true;
            wingGroup.add(shoulder);

            // 4 scalloped primary flight feathers along the trailing wing edge
            for (let f = 0; f < 4; f++) {
                const feather = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), bellyHighlightMat);
                feather.scale.set(0.28, 0.42, 1.35);
                feather.position.set(
                    side * 0.012,
                    0.032 - f * 0.024,
                    -0.085 - f * 0.032
                );
                feather.rotation.x = -0.12 - f * 0.06;
                wingGroup.add(feather);
            }

            // Upper wing ridge trim
            const wingRidge = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 10, 20, Math.PI * 0.85), vinylYellowMat);
            wingRidge.rotation.y = Math.PI / 2;
            wingRidge.rotation.x = 0.25;
            wingRidge.position.set(side * 0.015, 0.01, -0.01);
            wingGroup.add(wingRidge);

            duckGroup.add(wingGroup);
        });

        // 4. Neck Collar Ring & Squeaker Air-Valve Plug Underneath
        const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.014, 12, 24), vinylYellowMat);
        neckCollar.rotation.x = Math.PI / 2;
        neckCollar.position.set(0, 0.362, 0.145);
        duckGroup.add(neckCollar);

        // 5. Sculpted Head with Cheeks, Brow Ridge & 3-Curl Hair Tuft
        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.485, 0.165);

        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.168, 28, 24), vinylYellowMat);
        cranium.scale.set(1.02, 1.04, 1.08);
        cranium.castShadow = true;
        headGroup.add(cranium);

        // Chubby cheeks
        [-1, 1].forEach(side => {
            const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), bellyHighlightMat);
            cheek.scale.set(0.85, 0.78, 1.0);
            cheek.position.set(side * 0.105, -0.038, 0.095);
            headGroup.add(cheek);

            // Subtle brow ridge above each eye
            const brow = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 8, 14, Math.PI * 0.85), vinylYellowMat);
            brow.position.set(side * 0.088, 0.062, 0.132);
            brow.rotation.set(-0.25, side * 0.42, side * -0.15);
            headGroup.add(brow);
        });

        // 3 Swept-Back Rubber Hair Tuft Curls on Top of Head
        const tuftSpecs = [
            { x: 0.00, y: 0.175, z: -0.01, sx: 0.028, sy: 0.065, sz: 0.055, rx: -0.45, rz: 0.00 },
            { x: -0.026, y: 0.165, z: -0.035, sx: 0.022, sy: 0.052, sz: 0.045, rx: -0.62, rz: 0.28 },
            { x: 0.026, y: 0.165, z: -0.035, sx: 0.022, sy: 0.052, sz: 0.045, rx: -0.62, rz: -0.28 }
        ];
        tuftSpecs.forEach(t => {
            const curl = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), vinylYellowMat);
            curl.scale.set(t.sx, t.sy, t.sz);
            curl.position.set(t.x, t.y, t.z);
            curl.rotation.set(t.rx, 0, t.rz);
            curl.castShadow = true;
            headGroup.add(curl);
        });

        // 6. Multi-Layered Glossy Cartoon Eyes (Sclera, Blue Iris, Black Pupil & Dual Catchlights)
        [-1, 1].forEach(side => {
            const eyeSocket = new THREE.Group();
            eyeSocket.position.set(side * 0.092, 0.032, 0.132);
            eyeSocket.rotation.set(-0.14, side * 0.48, 0);

            // Outer white sclera
            const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 16), scleraWhiteMat);
            sclera.scale.set(0.92, 1.12, 0.52);

            // Blue iris ring
            const iris = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 14), irisBlueMat);
            iris.scale.set(0.92, 1.10, 0.48);
            iris.position.z = 0.006;

            // Glossy jet-black pupil
            const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 12), pupilBlackMat);
            pupil.scale.set(0.92, 1.08, 0.45);
            pupil.position.z = 0.010;

            // Primary & secondary white specular catchlight dots
            const catchMain = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), scleraWhiteMat);
            catchMain.position.set(side * -0.007, 0.009, 0.017);

            const catchSub = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 8), scleraWhiteMat);
            catchSub.position.set(side * 0.006, -0.006, 0.0165);

            eyeSocket.add(sclera, iris, pupil, catchMain, catchSub);
            headGroup.add(eyeSocket);
        });

        // 7. Anatomically Sculpted Upper & Lower Duck Bill with Nostrils & Smile Crease
        const beakGroup = new THREE.Group();
        beakGroup.position.set(0, -0.032, 0.165);

        // Upper bill (broad rounded spatula curve)
        const upperBill = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 16), beakOrangeMat);
        upperBill.scale.set(1.28, 0.44, 1.52);
        upperBill.position.set(0, 0.014, 0.055);
        upperBill.rotation.x = 0.08;
        upperBill.castShadow = true;

        // Upper bill central bridge ridge
        const billBridge = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), beakOrangeMat);
        billBridge.scale.set(0.85, 0.55, 1.45);
        billBridge.position.set(0, 0.028, 0.038);
        billBridge.rotation.x = 0.18;

        // Lower mandible
        const lowerBill = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 14), beakOrangeMat);
        lowerBill.scale.set(1.16, 0.36, 1.32);
        lowerBill.position.set(0, -0.012, 0.042);
        lowerBill.rotation.x = -0.05;

        // Subtle dark mouth seam between upper & lower bill
        const mouthSeam = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.005, 8, 20, Math.PI * 0.92), innerMouthMat);
        mouthSeam.rotation.x = Math.PI / 2;
        mouthSeam.rotation.z = -Math.PI * 0.46;
        mouthSeam.scale.set(1.22, 1.45, 1.0);
        mouthSeam.position.set(0, 0.002, 0.048);

        // 2 Recessed Nostrils on top of the upper bill
        [-0.028, 0.028].forEach(nx => {
            const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), innerMouthMat);
            nostril.scale.set(0.75, 0.55, 1.45);
            nostril.position.set(nx, 0.044, 0.058);
            nostril.rotation.y = nx > 0 ? -0.22 : 0.22;
            beakGroup.add(nostril);
        });

        beakGroup.add(upperBill, billBridge, lowerBill, mouthSeam);
        headGroup.add(beakGroup);

        duckGroup.add(headGroup);
        gs.add(duckGroup);
    })();
// Small Gas Station & Convenience Store (West Side, North End)
(function buildGasStation() {
    const gs = new THREE.Group();
    const gsX = -11.6;
    const gsZ = -35.0;
    gs.position.set(gsX, 0, gsZ);

    const concreteMat = new THREE.MeshStandardMaterial({ map: walkTex(4, 5), roughness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 });
    const trimRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const trimBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.42,
        roughness: 0.1
    });

    // 1. Concrete Apron connecting flush to West Sidewalk (x = -14.7 to -6.9, z = -39.5 to -30.5)
    const apron = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 9.0), concreteMat);
    apron.position.set(0.8, 0.07, 0);
    apron.receiveShadow = true;
    apron.castShadow = true;
    gs.add(apron);

    // 2. Convenience Store Building (Back-West side of apron: world x = -14.5 to -11.1)
    const storeW = 3.4, storeD = 7.4, storeH = 3.2, storeX = -1.2;
    const storeBody = new THREE.Mesh(new THREE.BoxGeometry(storeW, storeH, storeD), wallMat);
    storeBody.position.set(storeX, storeH / 2 + 0.14, 0);
    storeBody.castShadow = true;
    storeBody.receiveShadow = true;

    // Roof & Red Fascia Stripe
    const roof = new THREE.Mesh(new THREE.BoxGeometry(storeW + 0.3, 0.18, storeD + 0.3), darkMetalMat);
    roof.position.set(storeX, storeH + 0.23, 0);
    roof.castShadow = true;

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(storeW + 0.34, 0.28, storeD + 0.34), trimRedMat);
    stripe.position.set(storeX, storeH + 0.04, 0);

    // Storefront Door & Glass Window (facing East toward road)
    const frontX = storeX + storeW / 2 + 0.01;
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 1.1), darkMetalMat);
    doorFrame.position.set(frontX, 1.19, 1.2);
    const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.95), glassMat);
    doorGlass.rotation.y = Math.PI / 2;
    doorGlass.position.set(frontX + 0.035, 1.19, 1.2);

    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 2.2), darkMetalMat);
    winFrame.position.set(frontX, 1.55, -0.7);
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.2), glassMat);
    winGlass.rotation.y = Math.PI / 2;
    winGlass.position.set(frontX + 0.035, 1.55, -0.7);

    // "QUICK STOP" Sign on Storefront
    const signTex = createCanvasTex(256, 64, 1, 1, (ctx, w, h) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('QUICK STOP', w / 2, h / 2 + 2);
    });
    const storeSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.55, 2.6),
        new THREE.MeshBasicMaterial({ map: signTex })
    );
    storeSign.position.set(frontX + 0.04, 2.75, 0.2);

    gs.add(storeBody, roof, stripe, doorFrame, doorGlass, winFrame, winGlass, storeSign);

    // 3. Lit Fuel Canopy & Single Gas Pump Island (local x = 2.6 -> world x = -9.0, clear of pole at -7.25)
    const canopyX = 2.6, canopyH = 3.6;
    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 6.2), wallMat);
    canopyRoof.position.set(canopyX, canopyH, 0);
    canopyRoof.castShadow = true;

    const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.24, 6.28), trimBlueMat);
    canopyTrim.position.set(canopyX, canopyH + 0.14, 0);

    // 2 Support Pillars + Concrete Pump Island + Gas Pump
    [-2.2, 2.2].forEach(pz => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, canopyH, 10), wallMat);
        pillar.position.set(canopyX, canopyH / 2 + 0.14, pz);
        pillar.castShadow = true;
        gs.add(pillar);
    });

    const pumpIsland = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 2.4), concreteMat);
    pumpIsland.position.set(canopyX, 0.23, 0);

    const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.45, 0.65), trimRedMat);
    pumpBody.position.set(canopyX, 1.04, 0);
    pumpBody.castShadow = true;
    const pumpScreen = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.35, 0.45), darkMetalMat);
    pumpScreen.position.set(canopyX, 1.38, 0);

    const canopyLight = new THREE.PointLight(0xe0f2fe, 1.1, 11);
    canopyLight.position.set(canopyX, canopyH - 0.25, 0);

    gs.add(canopyRoof, canopyTrim, pumpIsland, pumpBody, pumpScreen, canopyLight);
        // 3b. Sloped-Top "ICE" Merchandiser Cooler beside the Vending Machine
    const iceGroup = new THREE.Group();
    const iceLocalX = 0.92; // Flush against storefront wall (frontX = 0.51, half-depth = 0.4)
    const iceLocalZ = -2.85;
    iceGroup.position.set(iceLocalX, 0.14, iceLocalZ);

    const iceBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 });
    const iceLidMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.3 });

    const iceCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.92, 1.35), iceBodyMat);
    iceCabinet.position.y = 0.46;
    iceCabinet.castShadow = true;
    iceCabinet.receiveShadow = true;

    // Angled top freezer door & chrome handle
    const iceLid = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 1.38), iceLidMat);
    iceLid.position.set(0.02, 0.94, 0);
    iceLid.rotation.z = -0.14;
    iceLid.castShadow = true;

    const iceHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.42), darkMetalMat);
    iceHandle.position.set(0.36, 0.95, 0);

    // "ICE" Decal on Front Facing East (+X)
    const iceTex = createCanvasTex(192, 96, 1, 1, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 8;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#0284c7';
        ctx.font = 'bold 54px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ICE', w / 2, h / 2 + 4);
    });
    const iceDecal = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.62),
        new THREE.MeshBasicMaterial({ map: iceTex })
    );
    iceDecal.rotation.y = Math.PI / 2;
    iceDecal.position.set(0.415, 0.48, 0);

    iceGroup.add(iceCabinet, iceLid, iceHandle, iceDecal);
    gs.add(iceGroup);

    scene.add(gs);

    // 4. Colliders (Walkable Apron, Store Building, Pump Island & Canopy Pillars)
    colliders.push(
        // Walkable concrete forecourt pad (matches sidewalk height y = 0.14)
        {
            minX: gsX + 0.8 - 3.9,
            maxX: gsX + 0.8 + 3.9,
            minZ: gsZ - 4.5,
            maxZ: gsZ + 4.5,
            maxY: 0.14
        },
        // Convenience store walls
        {
            minX: gsX + storeX - storeW / 2,
            maxX: gsX + storeX + storeW / 2,
            minZ: gsZ - storeD / 2,
            maxZ: gsZ + storeD / 2,
            maxY: storeH + 0.35
        },
        // Gas pump island
        {
            minX: gsX + canopyX - 0.48,
            maxX: gsX + canopyX + 0.48,
            minZ: gsZ - 1.25,
            maxZ: gsZ + 1.25,
            maxY: 1.85
        },
        // North canopy pillar
        {
            minX: gsX + canopyX - 0.18,
            maxX: gsX + canopyX + 0.18,
            minZ: gsZ - 2.38,
            maxZ: gsZ - 2.02,
            maxY: canopyH + 0.2
        },
                // Ice cooler box
        {
            minX: gsX + iceLocalX - 0.42,
            maxX: gsX + iceLocalX + 0.42,
            minZ: gsZ + iceLocalZ - 0.68,
            maxZ: gsZ + iceLocalZ + 0.68,
            maxY: 1.15
        },
        // South canopy pillar (fixed maxZ typo)
        {
            minX: gsX + canopyX - 0.18,
            maxX: gsX + canopyX + 0.18,
            minZ: gsZ + 2.02,
            maxZ: gsZ + 2.38,
            maxY: canopyH + 0.2
        }
    );
})();
// Roadside "WallMert" Billboard (East Side of Road)
// Roadside "WallMert" Billboard (East Side of Road)
(function buildWallMertBillboard() {
    const bb = new THREE.Group();
    const bbX = 11.5;
    const bbZ = -12.0;
    bb.position.set(bbX, 0, bbZ);
    bb.rotation.y = -Math.PI / 2 + 0.28; // Faces west toward the road, angled slightly north

    const steelPostMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.75 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.5 });
    const lightFixtureMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xfef08a, emissiveIntensity: 0.7 });

    // 2 Tall Steel Support Columns
    [-2.1, 2.1].forEach(px => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.4, 10), steelPostMat);
        post.position.set(px, 3.2, -0.15);
        post.castShadow = true;
        bb.add(post);
    });

    // Billboard Backing Frame & Catwalk Ledge
    const boardW = 6.4;
    const boardH = 3.1;
    const boardY = 5.4;

    const backing = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.24, boardH + 0.24, 0.22), frameMat);
    backing.position.set(0, boardY, 0);
    backing.castShadow = true;

    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.4, 0.08, 0.55), steelPostMat);
    catwalk.position.set(0, boardY - boardH / 2 - 0.14, 0.25);

    // Procedural "WallMert" Ad Canvas
    const adTex = createCanvasTex(512, 256, 1, 1, (ctx, w, h) => {
        // Blue gradient background
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#004c91');
        grad.addColorStop(1, '#0071ce');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Yellow accent wave banner at bottom
        ctx.fillStyle = '#ffc220';
        ctx.fillRect(0, h - 54, w, 54);

        // "WallMert" Title Text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 74px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('WallMert', 34, 96);

        // Orange Sparkburst Logo (5 rays) next to text
        const sx = 415, sy = 94;
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
            const ang = (i * Math.PI * 2) / 5 - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(ang) * 14, sy + Math.sin(ang) * 14);
            ctx.lineTo(sx + Math.cos(ang) * 36, sy + Math.sin(ang) * 36);
            ctx.stroke();
        }

        // Tagline & Bottom Banner
        ctx.fillStyle = '#e0f2fe';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('Save Money. Live Better-ish.', 38, 158);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('EXIT 404  •  OPEN 24 HOURS  •  GROCERIES & TIRES', w / 2, h - 26);
    });

    const adFace = new THREE.Mesh(
        new THREE.PlaneGeometry(boardW, boardH),
        new THREE.MeshStandardMaterial({ map: adTex, roughness: 0.45 })
    );
    adFace.position.set(0, boardY, 0.12);

    // 3 Overhead Floodlights illuminating the billboard at night
    [-2.0, 0, 2.0].forEach(lx => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.55), frameMat);
        arm.position.set(lx, boardY + boardH / 2 + 0.12, 0.25);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.18), lightFixtureMat);
        lamp.position.set(lx, boardY + boardH / 2 + 0.1, 0.5);
        bb.add(arm, lamp);
    });

    const bbLight = new THREE.PointLight(0xfef9c3, 1.1, 12);
    bbLight.position.set(0, boardY + 0.4, 1.4);

    bb.add(backing, catwalk, adFace, bbLight);
    scene.add(bb);

    // Individual colliders for each steel post (leaves space between them open to walk under)
    const rotY = bb.rotation.y;
    [-2.1, 2.1].forEach(lx => {
        const worldPostX = bbX + lx * Math.cos(rotY) - (-0.15) * Math.sin(rotY);
        const worldPostZ = bbZ - lx * Math.sin(rotY) + (-0.15) * Math.cos(rotY);
        colliders.push({
            minX: worldPostX - 0.28,
            maxX: worldPostX + 0.28,
            minZ: worldPostZ - 0.28,
            maxZ: worldPostZ + 0.28,
            maxY: 6.8
        });
    });
})();

(function buildVendingMachine() {
    const vm = new THREE.Group();
    vm.position.copy(VENDING_POS);
    vm.rotation.y = Math.PI / 2;

    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.35 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });

    // Back, Sides, Top & Base
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.25, 0.12), cabinetMat);
    backWall.position.set(0, 1.125, -0.44);
    backWall.castShadow = true;

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 1.0), cabinetMat);
    leftWall.position.set(-0.59, 1.125, 0);
    leftWall.castShadow = true;

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 1.0), cabinetMat);
    rightWall.position.set(0.59, 1.125, 0);
    rightWall.castShadow = true;

    const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 1.0), cabinetMat);
    topCap.position.set(0, 2.17, 0);
    topCap.castShadow = true;

    const bottomBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 1.0), darkTrimMat);
    bottomBase.position.set(0, 0.275, 0);
    bottomBase.castShadow = true;

    // Dispenser Flap & Keypad Panel
    const dispenseSlot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 0.05), new THREE.MeshBasicMaterial({ color: 0x020617 }));
    dispenseSlot.position.set(-0.12, 0.32, 0.49);

    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.06), darkTrimMat);
    keypad.position.set(0.45, 1.25, 0.48);

    const cardReader = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.08), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.5 }));
    cardReader.position.set(0.45, 1.62, 0.48);

    // 4 Display Shelves
    const shelfYs = [1.82, 1.48, 1.14, 0.80];
    shelfYs.forEach(sy => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.03, 0.72), shelfMat);
        shelf.position.set(-0.12, sy, -0.02);
        vm.add(shelf);
    });

    // Shelf 1: Green Bottles of "Spite" & Water Bottles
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

    // Shelf 2: Big Nac Burgers & Chips Bags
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

    // Shelf 3: Medkits & Bandaid Packs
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

    // Glass Front Window & Interior Glow
    const glassPane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.86, 1.52),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22, roughness: 0.1 })
    );
    glassPane.position.set(-0.12, 1.32, 0.45);

    const vmLight = new THREE.PointLight(0xe0f2fe, 0.85, 4.5);
    vmLight.position.set(-0.12, 1.65, 0.25);

    vm.add(backWall, leftWall, rightWall, topCap, bottomBase, dispenseSlot, keypad, cardReader, glassPane, vmLight);
    scene.add(vm);

    colliders.push({
        minX: VENDING_POS.x - 0.72,
        maxX: VENDING_POS.x + 0.72,
        minZ: VENDING_POS.z - 0.65,
        maxZ: VENDING_POS.z + 0.65,
        maxY: 2.35
    });
})();

// Bus Stop Shelter & Roadside Stop Sign near West Sidewalk
(function buildBusStop() {
    const busStopGroup = new THREE.Group();
    busStopGroup.position.copy(BUS_STOP_POS);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
    const glassMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
        metalness: 0.15,
        side: THREE.DoubleSide
    });
    const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
    const concreteMat = new THREE.MeshStandardMaterial({ map: walkTex(2, 2), roughness: 0.85 });
    const poleSteelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });

    // Concrete waiting pad connecting seamlessly to the west sidewalk (x = -6.9 to -9.0)
    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 4.2), concreteMat);
    pad.position.set(0, 0.07, 0);
    pad.receiveShadow = true;
    pad.castShadow = true;
    busStopGroup.add(pad);

    // 4 Corner Support Posts (facing east toward the road)
    const shelterW = 1.6;
    const shelterD = 3.6;
    const shelterH = 2.45;
    const postOffsets = [
        [-shelterW / 2 + 0.08, -shelterD / 2 + 0.08],
        [shelterW / 2 - 0.08, -shelterD / 2 + 0.08],
        [-shelterW / 2 + 0.08, shelterD / 2 - 0.08],
        [shelterW / 2 - 0.08, shelterD / 2 - 0.08]
    ];
    postOffsets.forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, shelterH, 0.09), frameMat);
        post.position.set(px, shelterH / 2 + 0.14, pz);
        post.castShadow = true;
        busStopGroup.add(post);
    });

    // Sloped Canopy Roof & Accent Trim
    const roof = new THREE.Mesh(new THREE.BoxGeometry(shelterW + 0.32, 0.12, shelterD + 0.32), frameMat);
    roof.position.set(0.06, shelterH + 0.18, 0);
    roof.rotation.z = -0.06;
    roof.castShadow = true;

    const roofBanner = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.22, shelterD + 0.26),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
    );
    roofBanner.position.set(shelterW / 2 + 0.18, shelterH + 0.14, 0);
    busStopGroup.add(roof, roofBanner);

    // Back & Side Tempered Glass Panels
    const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(shelterD - 0.16, shelterH - 0.25), glassMat);
    backGlass.rotation.y = Math.PI / 2;
    backGlass.position.set(-shelterW / 2 + 0.08, shelterH / 2 + 0.16, 0);

    const northGlass = new THREE.Mesh(new THREE.PlaneGeometry(shelterW - 0.16, shelterH - 0.25), glassMat);
    northGlass.position.set(0, shelterH / 2 + 0.16, -shelterD / 2 + 0.08);

    const southGlass = new THREE.Mesh(new THREE.PlaneGeometry(shelterW - 0.16, shelterH - 0.25), glassMat);
    southGlass.position.set(0, shelterH / 2 + 0.16, shelterD / 2 - 0.08);
    busStopGroup.add(backGlass, northGlass, southGlass);

    // Route Map & Timetable Display Board on Back Wall
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.72), frameMat);
    boardFrame.position.set(-shelterW / 2 + 0.13, 1.48, -0.85);
    const boardTex = createCanvasTex(128, 160, 1, 1, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(0, 0, w, 28);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('ROUTE 404', 18, 19);
        ctx.fillStyle = '#334155';
        ctx.font = '11px monospace';
        ctx.fillText('NEXT BUS: --:--', 12, 52);
        ctx.fillText('STATUS: DELAYED', 12, 72);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(22, 138);
        ctx.lineTo(106, 94);
        ctx.stroke();
    });
    const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.86), new THREE.MeshBasicMaterial({ map: boardTex }));
    boardFace.rotation.y = Math.PI / 2;
    boardFace.position.set(-shelterW / 2 + 0.165, 1.48, -0.85);
    busStopGroup.add(boardFrame, boardFace);

    // Waiting Bench inside Shelter
    const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 2.3), benchWoodMat);
    benchSeat.position.set(-0.28, 0.62, 0.25);
    benchSeat.castShadow = true;

    const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 2.3), benchWoodMat);
    benchBack.position.set(-0.52, 0.9, 0.25);
    benchBack.rotation.z = 0.12;
    benchBack.castShadow = true;

    [-0.7, 0.25, 1.2].forEach(bz => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.08), frameMat);
        leg.position.set(-0.28, 0.38, bz);
        leg.castShadow = true;
        busStopGroup.add(leg);
    });
    busStopGroup.add(benchSeat, benchBack);

    // Warm Overhead Shelter Light
    const ceilingFixture = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.05, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.8 })
    );
    ceilingFixture.position.set(0.05, shelterH + 0.1, 0);
    const shelterLight = new THREE.PointLight(0xfef08a, 0.75, 7);
    shelterLight.position.set(0.15, shelterH - 0.1, 0);
    busStopGroup.add(ceilingFixture, shelterLight);

    // Roadside BUS STOP Sign & Octagonal STOP Sign on Curb Edge (x = -4.95 in world space)
    const signGroup = new THREE.Group();
    signGroup.position.set(2.95, 0.14, 2.45);

    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.75, 10), poleSteelMat);
    signPost.position.y = 1.375;
    signPost.castShadow = true;
    signGroup.add(signPost);

    // Blue & White Rectangular "BUS STOP" Sign on Top
    const busSignTex = createCanvasTex(128, 192, 1, 1, (ctx, w, h) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(14, 14, w - 28, 92);
        // Simple bus icon
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(32, 28, 64, 52);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(38, 34, 24, 20);
        ctx.fillRect(66, 34, 24, 20);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(44, 82, 7, 0, Math.PI * 2);
        ctx.arc(84, 82, 7, 0, Math.PI * 2);
        ctx.fill();
        // Text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BUS', w / 2, 142);
        ctx.fillText('STOP', w / 2, 172);
    });
    const busPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.62, 0.03),
        new THREE.MeshStandardMaterial({ map: busSignTex, roughness: 0.35 })
    );
    busPlate.position.set(0, 2.45, 0);
    busPlate.castShadow = true;
    signGroup.add(busPlate);

    // Red Octagonal "STOP" Sign Mounted Below
    const stopSignTex = createCanvasTex(256, 256, 1, 1, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, r = 118;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 8);
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.beginPath();
        const rInner = 106;
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const px = Math.cos(a) * rInner;
            const py = Math.sin(a) * rInner;
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STOP', cx, cy + 4);
    });
    const stopOctagon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.03, 8),
        [
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.4 }),
            new THREE.MeshStandardMaterial({ map: stopSignTex, roughness: 0.35 }),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.4 })
        ]
    );
    stopOctagon.rotation.x = Math.PI / 2;
    stopOctagon.rotation.y = Math.PI / 8;
    stopOctagon.position.set(0, 1.72, 0);
    stopOctagon.castShadow = true;
    signGroup.add(stopOctagon);

    busStopGroup.add(signGroup);
    scene.add(busStopGroup);

    // Colliders for Shelter Walls, Bench & Sign Post
    colliders.push(
        // Shelter back wall
        {
            minX: BUS_STOP_POS.x - shelterW / 2 - 0.05,
            maxX: BUS_STOP_POS.x - shelterW / 2 + 0.22,
            minZ: BUS_STOP_POS.z - shelterD / 2,
            maxZ: BUS_STOP_POS.z + shelterD / 2,
            maxY: shelterH + 0.25
        },
        // Shelter north side wall
        {
            minX: BUS_STOP_POS.x - shelterW / 2,
            maxX: BUS_STOP_POS.x + shelterW / 2,
            minZ: BUS_STOP_POS.z - shelterD / 2 - 0.05,
            maxZ: BUS_STOP_POS.z - shelterD / 2 + 0.2,
            maxY: shelterH + 0.25
        },
        // Shelter south side wall
        {
            minX: BUS_STOP_POS.x - shelterW / 2,
            maxX: BUS_STOP_POS.x + shelterW / 2,
            minZ: BUS_STOP_POS.z + shelterD / 2 - 0.2,
            maxZ: BUS_STOP_POS.z + shelterD / 2 + 0.05,
            maxY: shelterH + 0.25
        },
        // Bench seat (player can step/sit on top)
        {
            minX: BUS_STOP_POS.x - 0.55,
            maxX: BUS_STOP_POS.x + 0.02,
            minZ: BUS_STOP_POS.z - 0.9,
            maxZ: BUS_STOP_POS.z + 1.4,
            maxY: 0.66
        },
        // Roadside bus stop / stop sign post
        {
            minX: BUS_STOP_POS.x + 2.95 - 0.16,
            maxX: BUS_STOP_POS.x + 2.95 + 0.16,
            minZ: BUS_STOP_POS.z + 2.45 - 0.16,
            maxZ: BUS_STOP_POS.z + 2.45 + 0.16,
            maxY: 2.85
        }
    );
})();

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

// SE Corner Graveyard, Concrete-to-Dirt Transition Path & Rebirth Dirt Clods
const dirtClods = [];
(function buildGraveyard() {
    const sMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const oldStoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const dMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const dirtMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.75 });
    const deadWoodMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.95 });

    // 1. Path transitioning from East Sidewalk (x = 6.9, z = 25.5) to Graveyard Gate (x = 24.5, z = 25.5)
    const pathZ = 25.5;
    const concreteMat = new THREE.MeshStandardMaterial({ map: walkTex(3, 1), roughness: 0.85 });
    const dirtTrackMat = new THREE.MeshStandardMaterial({ map: dirtPathTex(6, 1), roughness: 0.96 });

    // Solid concrete sidewalk extension (x = 6.9 to 13.5)
    const concreteSeg = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.14, 1.9), concreteMat);
    concreteSeg.position.set(10.2, 0.07, pathZ);
    concreteSeg.receiveShadow = true;
    concreteSeg.castShadow = true;
    scene.add(concreteSeg);

    // Transition zone: broken concrete slabs + stepping stones blending into packed dirt (x = 13.5 to 17.8)
    const transDirtBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.05, 1.85), dirtTrackMat);
    transDirtBase.position.set(15.6, 0.025, pathZ);
    transDirtBase.receiveShadow = true;
    scene.add(transDirtBase);

    const slabPieces = [
        { x: 14.0, z: pathZ - 0.32, w: 0.95, d: 0.78, h: 0.11, ry: 0.08 },
        { x: 14.1, z: pathZ + 0.36, w: 0.88, d: 0.72, h: 0.10, ry: -0.12 },
        { x: 15.1, z: pathZ - 0.25, w: 0.72, d: 0.62, h: 0.08, ry: 0.24 },
        { x: 15.3, z: pathZ + 0.32, w: 0.68, d: 0.58, h: 0.08, ry: -0.18 },
        { x: 16.3, z: pathZ - 0.18, w: 0.55, d: 0.48, h: 0.06, ry: 0.35 },
        { x: 16.6, z: pathZ + 0.24, w: 0.48, d: 0.45, h: 0.06, ry: -0.28 },
        { x: 17.4, z: pathZ - 0.05, w: 0.38, d: 0.36, h: 0.05, ry: 0.15 }
    ];
    slabPieces.forEach(sp => {
        const piece = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, sp.d), concreteMat);
        piece.position.set(sp.x, sp.h / 2, sp.z);
        piece.rotation.y = sp.ry;
        piece.receiveShadow = true;
        piece.castShadow = true;
        scene.add(piece);
    });

    // Dirt path continuing into the graveyard entrance and down toward the player's grave
    const mainDirtPath = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 1.8), dirtTrackMat);
    mainDirtPath.position.set(23.0, 0.02, pathZ);
    mainDirtPath.receiveShadow = true;

    const innerDirtWalk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, 10.5), dirtTrackMat);
    innerDirtWalk.position.set(28.0, 0.02, 30.2);
    innerDirtWalk.receiveShadow = true;

    const playerGraveSpur = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.04, 1.6), dirtTrackMat);
    playerGraveSpur.position.set(31.4, 0.02, 35.5);
    playerGraveSpur.receiveShadow = true;

    scene.add(mainDirtPath, innerDirtWalk, playerGraveSpur);

    // 2. Graveyard Perimeter Wrought-Iron Fence & Stone Pillars (x: 24.5..38.8, z: 22.5..38.8)
    const gyMinX = 24.5, gyMaxX = 38.8, gyMinZ = 22.5, gyMaxZ = 38.8;
    const gyGroup = new THREE.Group();

    function addStonePillar(px, pz, tall = 1.55) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), dMat);
        base.position.set(px, 0.12, pz);
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, tall, 0.42), sMat);
        col.position.set(px, tall / 2 + 0.12, pz);
        col.castShadow = true;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.54), dMat);
        cap.position.set(px, tall + 0.18, pz);
        gyGroup.add(base, col, cap);
    }

    function addIronFenceSpan(x1, z1, x2, z2) {
        const p1 = new THREE.Vector3(x1, 0, z1);
        const p2 = new THREE.Vector3(x2, 0, z2);
        const dist = p1.distanceTo(p2);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        const angle = Math.atan2(x2 - x1, z2 - z1);

        const span = new THREE.Group();
        span.position.set(mid.x, 0, mid.z);
        span.rotation.y = angle;

        // Top and bottom horizontal iron rails
        [0.25, 1.15].forEach(ry => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, dist), ironMat);
            rail.position.y = ry;
            span.add(rail);
        });

        // Vertical pickets
        const picketCount = Math.floor(dist / 0.24);
        for (let i = 1; i < picketCount; i++) {
            const pz = -dist / 2 + (i / picketCount) * dist;
            const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.28, 6), ironMat);
            picket.position.set(0, 0.64, pz);
            span.add(picket);
        }
        gyGroup.add(span);

        // Add collider for this fence segment
        colliders.push({
            minX: Math.min(x1, x2) - 0.22,
            maxX: Math.max(x1, x2) + 0.22,
            minZ: Math.min(z1, z2) - 0.22,
            maxZ: Math.max(z1, z2) + 0.22,
            maxY: 1.5
        });
    }

    // West wall with arched entrance gate opening at z = 24.3 .. 26.7
    addStonePillar(gyMinX, gyMinZ);
    addStonePillar(gyMinX, 24.3, 1.85);
    addStonePillar(gyMinX, 26.7, 1.85);
    addStonePillar(gyMinX, 32.8);
    addStonePillar(gyMinX, gyMaxZ);

    // Overhead wrought-iron cemetery gate arch
    const archBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.6), ironMat);
    archBar.position.set(gyMinX, 2.02, 25.5);
    gyGroup.add(archBar);

    addIronFenceSpan(gyMinX, gyMinZ, gyMinX, 24.3);
    addIronFenceSpan(gyMinX, 26.7, gyMinX, 32.8);
    addIronFenceSpan(gyMinX, 32.8, gyMinX, gyMaxZ);

    // North wall
    addStonePillar(31.6, gyMinZ);
    addStonePillar(gyMaxX, gyMinZ);
    addIronFenceSpan(gyMinX, gyMinZ, 31.6, gyMinZ);
    addIronFenceSpan(31.6, gyMinZ, gyMaxX, gyMinZ);

    // East wall
    addStonePillar(gyMaxX, 30.6);
    addStonePillar(gyMaxX, gyMaxZ);
    addIronFenceSpan(gyMaxX, gyMinZ, gyMaxX, 30.6);
    addIronFenceSpan(gyMaxX, 30.6, gyMaxX, gyMaxZ);

    // South wall
    addStonePillar(31.6, gyMaxZ);
    addIronFenceSpan(gyMinX, gyMaxZ, 31.6, gyMaxZ);
    addIronFenceSpan(31.6, gyMaxZ, gyMaxX, gyMaxZ);

    // 3. Surrounding Decorative Headstones, Crosses & Dead Trees inside the Graveyard
    const extraGraves = [
        { x: 27.2, z: 23.8, rot: 0, style: 'round' },
        { x: 30.4, z: 23.8, rot: 0.06, style: 'cross' },
        { x: 33.8, z: 23.9, rot: -0.05, style: 'square' },
        { x: 36.8, z: 24.0, rot: 0.04, style: 'round' },
        { x: 31.2, z: 28.6, rot: -0.04, style: 'cross' },
        { x: 34.4, z: 28.6, rot: 0.05, style: 'round' },
        { x: 37.0, z: 28.7, rot: -0.08, style: 'square' },
        { x: 26.4, z: 32.5, rot: Math.PI / 2, style: 'round' },
        { x: 26.4, z: 35.8, rot: Math.PI / 2 - 0.05, style: 'cross' },
        { x: 31.4, z: 32.4, rot: 0.03, style: 'square' }
    ];

    extraGraves.forEach(eg => {
        const plot = new THREE.Group();
        plot.position.set(eg.x, 0, eg.z);
        plot.rotation.y = eg.rot;

        const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.42), dMat);
        base.position.set(0, 0.08, -0.55);
        plot.add(base);

        if (eg.style === 'cross') {
            const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.25, 0.16), oldStoneMat);
            vBeam.position.set(0, 0.72, -0.55);
            vBeam.castShadow = true;
            const hBeam = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.16), oldStoneMat);
            hBeam.position.set(0, 1.02, -0.55);
            hBeam.castShadow = true;
            plot.add(vBeam, hBeam);
        } else if (eg.style === 'round') {
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 0.2), oldStoneMat);
            body.position.set(0, 0.58, -0.55);
            body.castShadow = true;
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 14), oldStoneMat);
            cap.rotation.x = Math.PI / 2;
            cap.position.set(0, 1.05, -0.55);
            plot.add(body, cap);
        } else {
            const obelisk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.15, 0.22), oldStoneMat);
            obelisk.position.set(0, 0.68, -0.55);
            obelisk.castShadow = true;
            plot.add(obelisk);
        }

        const dirtBed = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 1.25), dirtMat);
        dirtBed.position.set(0, 0.03, 0.22);
        plot.add(dirtBed);

        gyGroup.add(plot);
        colliders.push({
            minX: eg.x - 0.5,
            maxX: eg.x + 0.5,
            minZ: eg.z - 0.8,
            maxZ: eg.z - 0.25,
            maxY: 1.4
        });
    });

    // Gnarled leafless graveyard trees
    [
        { x: 26.2, z: 28.8, s: 1.0 },
        { x: 37.3, z: 32.0, s: 1.15 }
    ].forEach(dt => {
        const tree = new THREE.Group();
        tree.position.set(dt.x, 0, dt.z);
        tree.scale.setScalar(dt.s);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 2.8, 7), deadWoodMat);
        trunk.position.y = 1.4;
        trunk.castShadow = true;

        const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.5, 6), deadWoodMat);
        b1.position.set(0.45, 2.75, 0.15);
        b1.rotation.z = -0.55;
        b1.castShadow = true;

        const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 1.4, 6), deadWoodMat);
        b2.position.set(-0.42, 2.6, -0.2);
        b2.rotation.z = 0.6;
        b2.rotation.x = -0.25;
        b2.castShadow = true;

        tree.add(trunk, b1, b2);
        gyGroup.add(tree);
        colliders.push({
            minX: dt.x - 0.3,
            maxX: dt.x + 0.3,
            minZ: dt.z - 0.3,
            maxZ: dt.z + 0.3,
            maxY: 3.2 * dt.s
        });
    });

    scene.add(gyGroup);

    // 4. Player's Main Rebirth Grave at GRAVE_POS (35.5, 0, 35.5)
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
