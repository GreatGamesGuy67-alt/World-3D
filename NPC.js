// ============================================================================
// NPC.js — Procedural Boy & Girl NPCs, Life-Cycle Objectives, Cop & Medic,
//          Overnight Family Growth, Car Hazard (1%) & A* Grid Pathfinding
// ============================================================================

const NPCS = [];

const NPC_APPEARANCE_POOLS = {
    boyNames: ['Liam', 'Noah', 'Lucas', 'Mason', 'Ethan', 'Leo', 'Caleb', 'Owen'],
    girlNames: ['Emma', 'Ava', 'Sophia', 'Mia', 'Chloe', 'Lily', 'Zoe', 'Nora'],
    skinColors: [0xfde2c4, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0x5c3818],
    hairColors: [0x1c1917, 0x3b2314, 0x713f12, 0xd97706, 0x991b1b, 0x475569],
    shirtColors: [0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x06b6d4, 0xf97316, 0x14b8a6],
    pantsColors: [0x1e293b, 0x334155, 0x1e3a8a, 0x3f6212, 0x44403c, 0x312e81]
};

// Autonomous life-cycle schedules & player quest objectives
const NPC_ACTION_OBJECTIVES = {
    walk: { label: 'Walking around town', speed: 2.1 },
    run: { label: 'Jogging / Running', speed: 4.3 },
    work: { label: 'Working shift', speed: 2.3 },
    sleep: { label: 'Sleeping at home', speed: 2.0 },
    invite: { label: 'Inviting neighbor over', speed: 2.2 },
    patrol: { label: 'Patrolling the streets', speed: 2.5 },
    respond: { label: 'Responding to emergency!', speed: 4.8 }
};

const NPC_PLAYER_QUESTS = [
    {
        type: 'rent_house',
        label: 'Looking to rent a house',
        detail: 'I am looking for a house to rent so I have somewhere to sleep and invite friends over! Lease me a house for $110.',
        greeting: 'Hey! Know if any houses are available to rent on this street?'
    },
    {
        type: 'need_bandaid',
        label: 'Needs a Band-Aid',
        detail: 'I got scraped while jogging earlier. If you bring me a Band-Aid, I will pay you $45!',
        greeting: 'Hey there! Careful running near the road—do you happen to have a Band-Aid?'
    },
    {
        type: 'need_snack',
        label: 'Craving a Burger or Soda',
        detail: 'I just finished a long work shift and need a Burger or Soda. I will pay $40 if you bring one!',
        greeting: 'Hi! Long work shift today—got any food or drinks from a vending machine?'
    },
    {
        type: 'social_life',
        label: 'Living life in town',
        detail: 'Between working shifts, jogging, and hanging out at home, this neighborhood keeps me busy!',
        greeting: 'Nice day! Watch out for speeding red cars when crossing the street.'
    }
];

function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// ============================================================================
// Floating Name & Current Action Sprite Above NPC Head
// ============================================================================
function createNpcNameplate(name, roleTag, actionLabel, isBaby = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    if (ctx.roundRect) {
        ctx.roundRect(16, 16, 480, 96, 22);
    } else {
        ctx.rect(16, 16, 480, 96);
    }
    ctx.fill();

    let borderCol = '#38bdf8';
    if (roleTag === 'Cop') borderCol = '#2563eb';
    else if (roleTag === 'Medic') borderCol = '#ef4444';
    else if (roleTag === 'Girl') borderCol = '#f472b6';
    else if (isBaby) borderCol = '#a3e635';

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 32px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${name} (${roleTag})`, 256, 56);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '23px system-ui, sans-serif';
    ctx.fillText(actionLabel, 256, 94);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(isBaby ? 1.75 : 2.25, isBaby ? 0.44 : 0.56, 1);
    sprite.position.set(0, isBaby ? 1.55 : 2.18, 0);
    return sprite;
}

function updateNpcNameplate(npc) {
    if (!npc.nameplate) return;
    npc.group.remove(npc.nameplate);
    if (npc.nameplate.material.map) npc.nameplate.material.map.dispose();
    npc.nameplate.material.dispose();

    const roleTag = npc.role === 'cop' ? 'Cop' : npc.role === 'medic' ? 'Medic' : (npc.isBaby ? 'Baby' : (npc.gender === 'female' ? 'Girl' : 'Boy'));
    const actionText = npc.isDowned ? 'Injured! Waiting for Medic' : (NPC_ACTION_OBJECTIVES[npc.currentAction]?.label || npc.objectiveLabel);
    npc.nameplate = createNpcNameplate(npc.name, roleTag, actionText, npc.isBaby);
    npc.group.add(npc.nameplate);
}

// ============================================================================
// Procedural Articulated NPC Rig (Regular, Baby, Cop & Medic Uniforms)
// ============================================================================
function buildNpcRig({ gender, skinColor, hairColor, shirtColor, pantsColor, role = 'citizen', isBaby = false }) {
    const group = new THREE.Group();

    const finalShirt = role === 'cop' ? 0x1d4ed8 : (role === 'medic' ? 0xf8fafc : shirtColor);
    const finalPants = role === 'cop' ? 0x0f172a : (role === 'medic' ? 0xdc2626 : pantsColor);

    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: finalShirt, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: finalPants, roughness: 0.85 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.26), shirtMat);
    torso.position.y = 1.02;
    torso.castShadow = true;
    group.add(torso);

    // Special Role Chest Emblem (Gold Cop Badge or Red Medic Cross)
    if (role === 'cop') {
        const badge = new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.09, 0.03),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
        );
        badge.position.set(-0.12, 1.15, 0.14);
        group.add(badge);
    } else if (role === 'medic') {
        const crossMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.03), crossMat);
        crossV.position.set(0, 1.08, 0.14);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.03), crossMat);
        crossH.position.set(0, 1.08, 0.14);
        group.add(crossV, crossH);
    }

    // Head + Hair / Uniform Hat
    const head = new THREE.Group();
    head.position.set(0, 1.52, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
    skull.castShadow = true;
    head.add(skull);

    if (role === 'cop') {
        const capCrown = new THREE.Mesh(
            new THREE.CylinderGeometry(0.21, 0.19, 0.13, 12),
            new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 })
        );
        capCrown.position.y = 0.21;
        const capVisor = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.03, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.3 })
        );
        capVisor.position.set(0, 0.16, 0.18);
        const capBadge = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.06, 0.03),
            new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7 })
        );
        capBadge.position.set(0, 0.21, 0.19);
        head.add(capCrown, capVisor, capBadge);
    } else if (role === 'medic') {
        const cap = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.12, 0.38),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
        );
        cap.position.y = 0.18;
        const hatCross = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.07, 0.03),
            new THREE.MeshBasicMaterial({ color: 0xdc2626 })
        );
        hatCross.position.set(0, 0.19, 0.195);
        head.add(cap, hatCross);
    } else {
        const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.38), hairMat);
        hairTop.position.y = 0.16;
        head.add(hairTop);

        if (gender === 'female') {
            const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.1), hairMat);
            backHair.position.set(0, 0.02, -0.18);
            const pony = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.26, 0.15), hairMat);
            pony.position.set(0, -0.02, -0.25);
            head.add(backHair, pony);
        } else {
            const sideHair = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.12, 0.22), hairMat);
            sideHair.position.set(0, 0.11, -0.09);
            head.add(sideHair);
        }
    }
    group.add(head);

    // Arms
    function makeArm(side) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.33, 1.28, 0);
        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.18), shirtMat);
        sleeve.position.y = -0.11;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.14), skinMat);
        arm.position.y = -0.38;
        arm.castShadow = true;
        pivot.add(sleeve, arm);
        group.add(pivot);
        return pivot;
    }
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Legs
    function makeLeg(side) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.13, 0.71, 0);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.2), pantsMat);
        leg.position.y = -0.31;
        leg.castShadow = true;
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.27), shoeMat);
        shoe.position.set(0, -0.65, 0.03);
        pivot.add(leg, shoe);
        group.add(pivot);
        return pivot;
    }
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    if (isBaby) {
        group.scale.set(0.56, 0.56, 0.56);
    }

    return { group, torso, head, leftArm, rightArm, leftLeg, rightLeg };
}

// ============================================================================
// A* Grid Pathfinding Around World Colliders
// ============================================================================
const NAV_CELL_SIZE = 1.5;
const NAV_HALF_EXTENT = 38;
const NAV_GRID_DIM = Math.floor((NAV_HALF_EXTENT * 2) / NAV_CELL_SIZE);

function worldToGrid(x, z) {
    const gx = THREE.MathUtils.clamp(Math.floor((x + NAV_HALF_EXTENT) / NAV_CELL_SIZE), 0, NAV_GRID_DIM - 1);
    const gz = THREE.MathUtils.clamp(Math.floor((z + NAV_HALF_EXTENT) / NAV_CELL_SIZE), 0, NAV_GRID_DIM - 1);
    return { gx, gz };
}

function gridToWorld(gx, gz) {
    return new THREE.Vector3(
        -NAV_HALF_EXTENT + (gx + 0.5) * NAV_CELL_SIZE,
        0.14,
        -NAV_HALF_EXTENT + (gz + 0.5) * NAV_CELL_SIZE
    );
}

function isCellBlocked(gx, gz) {
    const wp = gridToWorld(gx, gz);
    const pad = 0.42;
    const list = typeof colliders !== 'undefined' ? colliders : [];

    // Keep regular walking off center traffic lanes except near crosswalks
    if (Math.abs(wp.x) < 4.2 && Math.abs(Math.abs(wp.z) - 18) > 2.4) {
        return true;
    }

    for (let i = 0; i < list.length; i++) {
        const b = list[i];
        if (b.tag === 'door') continue;
        if (b.maxY < 0.25) continue;
        if (
            wp.x + pad > b.minX && wp.x - pad < b.maxX &&
            wp.z + pad > b.minZ && wp.z - pad < b.maxZ
        ) {
            return true;
        }
    }
    return false;
}

function findNearestWalkableCell(gx, gz) {
    if (!isCellBlocked(gx, gz)) return { gx, gz };
    for (let radius = 1; radius <= 7; radius++) {
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dz = -radius; dz <= radius; dz++) {
                const nx = gx + dx;
                const nz = gz + dz;
                if (nx >= 0 && nx < NAV_GRID_DIM && nz >= 0 && nz < NAV_GRID_DIM && !isCellBlocked(nx, nz)) {
                    return { gx: nx, gz: nz };
                }
            }
        }
    }
    return { gx, gz };
}

function computeAStarPath(startPos, goalPos) {
    const rawStart = worldToGrid(startPos.x, startPos.z);
    const rawGoal = worldToGrid(goalPos.x, goalPos.z);
    const start = findNearestWalkableCell(rawStart.gx, rawStart.gz);
    const goal = findNearestWalkableCell(rawGoal.gx, rawGoal.gz);

    const key = (x, z) => `${x},${z}`;
    const openSet = [{ gx: start.gx, gz: start.gz, g: 0, f: Math.hypot(goal.gx - start.gx, goal.gz - start.gz) }];
    const cameFrom = new Map();
    const gScore = new Map([[key(start.gx, start.gz), 0]]);
    const closed = new Set();

    const dirs = [
        [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
        [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
    ];

    let iterations = 0;
    while (openSet.length > 0 && iterations < 900) {
        iterations++;
        openSet.sort((a, b) => a.f - b.f);
        const current = openSet.shift();
        const cKey = key(current.gx, current.gz);

        if (current.gx === goal.gx && current.gz === goal.gz) {
            const path = [];
            let trace = cKey;
            while (cameFrom.has(trace)) {
                const [px, pz] = trace.split(',').map(Number);
                path.unshift(gridToWorld(px, pz));
                trace = cameFrom.get(trace);
            }
            return path;
        }

        closed.add(cKey);

        for (let i = 0; i < dirs.length; i++) {
            const [dx, dz, cost] = dirs[i];
            const nx = current.gx + dx;
            const nz = current.gz + dz;
            if (nx < 0 || nx >= NAV_GRID_DIM || nz < 0 || nz >= NAV_GRID_DIM) continue;

            const nKey = key(nx, nz);
            if (closed.has(nKey) || isCellBlocked(nx, nz)) continue;

            if (dx !== 0 && dz !== 0 && (isCellBlocked(current.gx + dx, current.gz) || isCellBlocked(current.gx, current.gz + dz))) {
                continue;
            }

            const tentativeG = current.g + cost;
            if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
                cameFrom.set(nKey, cKey);
                gScore.set(nKey, tentativeG);
                const f = tentativeG + Math.hypot(goal.gx - nx, goal.gz - nz);
                if (!openSet.some(n => n.gx === nx && n.gz === nz)) {
                    openSet.push({ gx: nx, gz: nz, g: tentativeG, f });
                }
            }
        }
    }

    const safe = findNearestWalkableCell(rawGoal.gx, rawGoal.gz);
    return [gridToWorld(safe.gx, safe.gz)];
}

// ============================================================================
// Life-Cycle Schedules, Work Spots, Sleep & Overnight Baby Creation
// ============================================================================
const SIDEWALK_WAYPOINTS = [
    new THREE.Vector3(-5.7, 0.14, -28),
    new THREE.Vector3(-5.7, 0.14, -18),
    new THREE.Vector3(-5.7, 0.14, 0),
    new THREE.Vector3(-5.7, 0.14, 18),
    new THREE.Vector3(-5.7, 0.14, 28),
    new THREE.Vector3(5.7, 0.14, -28),
    new THREE.Vector3(5.7, 0.14, -18),
    new THREE.Vector3(5.7, 0.14, 0),
    new THREE.Vector3(5.7, 0.14, 18),
    new THREE.Vector3(5.7, 0.14, 28)
];

const WORK_LOCATIONS = [
    new THREE.Vector3(-25.0, 0.14, -13.0), // Cell tower technician post
    new THREE.Vector3(25.2, 0.14, 33.0),   // Graveyard groundskeeper gate
    new THREE.Vector3(-7.5, 0.14, -15.2),  // Street sanitation / maintenance
    new THREE.Vector3(7.5, 0.14, 15.2)     // East block patrol / utility check
];

let lastCheckedHour = -1;
let overnightBabySpawnedNight = -1;

function setNpcAction(npc, actionKey) {
    if (npc.currentAction === actionKey) return;
    npc.currentAction = actionKey;
    npc.speed = NPC_ACTION_OBJECTIVES[actionKey]?.speed || 2.2;
    updateNpcNameplate(npc);
}

function getHouseInteriorBedSpot(house) {
    const side = house.doorPos.x < 0 ? -1 : 1;
    const cx = house.doorPos.x + side * 4.5;
    return new THREE.Vector3(cx + side * 1.4, 0.16, house.doorPos.z - 2.0);
}

function getHouseLivingSpot(house) {
    const side = house.doorPos.x < 0 ? -1 : 1;
    const cx = house.doorPos.x + side * 4.5;
    return new THREE.Vector3(cx - side * 1.2, 0.16, house.doorPos.z + 1.2);
}

function assignNextLifeActivity(npc) {
    const hour = typeof timeOfDay !== 'undefined' ? timeOfDay : 10;
    const isNight = hour >= 21.5 || hour < 6.0;
    const isWorkHours = hour >= 8.5 && hour < 17.0;

    // Special Cop & Medic routines
    if (npc.role === 'cop') {
        const downedNpc = NPCS.find(n => n.isDowned);
        if (downedNpc) {
            setNpcAction(npc, 'respond');
            npc.path = computeAStarPath(npc.group.position, downedNpc.group.position);
            return;
        }
        setNpcAction(npc, 'patrol');
        npc.path = computeAStarPath(npc.group.position, pickRandom(SIDEWALK_WAYPOINTS));
        return;
    }

    if (npc.role === 'medic') {
        const downedNpc = NPCS.find(n => n.isDowned);
        if (downedNpc) {
            setNpcAction(npc, 'respond');
            npc.path = computeAStarPath(npc.group.position, downedNpc.group.position);
            return;
        }
        setNpcAction(npc, 'patrol');
        npc.path = computeAStarPath(npc.group.position, pickRandom(SIDEWALK_WAYPOINTS));
        return;
    }

    // Regular Citizens & Babies
    if (isNight && npc.assignedHouse) {
        setNpcAction(npc, 'sleep');
        if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(npc.assignedHouse, false); // Locks door at night
        const bedSpot = getHouseInteriorBedSpot(npc.assignedHouse);
        npc.path = [bedSpot];
        return;
    }

    if (isWorkHours && !npc.isBaby && Math.random() < 0.45) {
        setNpcAction(npc, 'work');
        npc.path = computeAStarPath(npc.group.position, pickRandom(WORK_LOCATIONS));
        return;
    }

    // Evening invite over mechanic: an adult NPC with a house invites another NPC inside & locks door
    if (!npc.isBaby && npc.assignedHouse && hour >= 18.0 && hour < 22.0 && !npc.invitedPartner && Math.random() < 0.4) {
        const candidate = NPCS.find(other =>
            other.id !== npc.id &&
            other.role === 'citizen' &&
            !other.isBaby &&
            !other.isDowned &&
            !other.visitingHouse
        );
        if (candidate) {
            npc.invitedPartner = candidate;
            candidate.visitingHouse = npc.assignedHouse;
            setNpcAction(npc, 'invite');
            setNpcAction(candidate, 'invite');

            if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(npc.assignedHouse, true);
            const homeSpot = getHouseLivingSpot(npc.assignedHouse);
            npc.path = computeAStarPath(npc.group.position, homeSpot);
            candidate.path = computeAStarPath(candidate.group.position, homeSpot);
            return;
        }
    }

    // Alternate between walking and jogging/running
    const nextMove = Math.random() < 0.35 ? 'run' : 'walk';
    setNpcAction(npc, nextMove);
    npc.path = computeAStarPath(npc.group.position, pickRandom(SIDEWALK_WAYPOINTS));
}

function spawnBabyNpcAtHouse(house, parentA, parentB) {
    const isGirl = Math.random() < 0.5;
    const babyName = isGirl ? pickRandom(NPC_APPEARANCE_POOLS.girlNames) : pickRandom(NPC_APPEARANCE_POOLS.boyNames);
    const skinColor = Math.random() < 0.5 ? parentA.skinColor : parentB.skinColor;
    const hairColor = Math.random() < 0.5 ? parentA.hairColor : parentB.hairColor;
    const shirtColor = pickRandom(NPC_APPEARANCE_POOLS.shirtColors);
    const pantsColor = pickRandom(NPC_APPEARANCE_POOLS.pantsColors);

    const rig = buildNpcRig({
        gender: isGirl ? 'female' : 'male',
        skinColor,
        hairColor,
        shirtColor,
        pantsColor,
        role: 'citizen',
        isBaby: true
    });

    const spawnPos = getHouseLivingSpot(house);
    rig.group.position.copy(spawnPos);

    const nameplate = createNpcNameplate(babyName, 'Baby', 'Playing at home', true);
    rig.group.add(nameplate);

    if (typeof scene !== 'undefined') scene.add(rig.group);

    const babyNpc = {
        id: NPCS.length,
        name: babyName,
        gender: isGirl ? 'female' : 'male',
        role: 'citizen',
        isBaby: true,
        skinColor,
        hairColor,
        shirtColor,
        pantsColor,
        currentAction: 'walk',
        objectiveType: 'social_life',
        objectiveLabel: 'Playing at home',
        objectiveDetail: `Hi! My parents ${parentA.name} and ${parentB.name} live right here in ${house.name}!`,
        greeting: 'Goo-goo! Hi neighbor!',
        objectiveDone: false,
        assignedHouse: house,
        invitedPartner: null,
        visitingHouse: null,
        isDowned: false,
        downedTimer: 0,
        isTalking: false,
        chatLog: [],
        group: rig.group,
        rig,
        nameplate,
        path: [],
        waitTimer: 1.5,
        walkCycle: 0,
        speed: 1.8
    };

    NPCS.push(babyNpc);
    if (typeof showToast === 'function') {
        showToast(`👶 Baby ${babyName} was born overnight in ${house.name}!`);
    }
}

function checkOvernightEvents() {
    const hour = typeof timeOfDay !== 'undefined' ? timeOfDay : 8.5;
    const day = typeof dayCount !== 'undefined' ? dayCount : 1;

    // Trigger around 2:00 AM - 4:00 AM once per night
    if (hour >= 2.0 && hour <= 4.5 && overnightBabySpawnedNight !== day) {
        overnightBabySpawnedNight = day;

        for (let i = 0; i < NPCS.length; i++) {
            const host = NPCS[i];
            if (!host.assignedHouse || host.isBaby) continue;

            const house = host.assignedHouse;
            const b = house.bounds;
            const occupants = NPCS.filter(n =>
                !n.isBaby &&
                n.group.position.x >= b.minX && n.group.position.x <= b.maxX &&
                n.group.position.z >= b.minZ && n.group.position.z <= b.maxZ
            );

            // Lock door overnight & create baby NPC when 2 NPCs stay inside a locked house
            if (occupants.length >= 2) {
                if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(house, false);
                spawnBabyNpcAtHouse(house, occupants[0], occupants[1]);
                break;
            }
        }
    }
}

window.assignNpcHomeWaypoint = function (npc, house) {
    npc.assignedHouse = house;
    const insideSpot = getHouseLivingSpot(house);
    npc.path = computeAStarPath(npc.group.position, insideSpot);
    npc.waitTimer = 1.0;
};

// ============================================================================
// Procedural Spawning: 5 Boy & Girl Citizens + 1 Cop + 1 Medic
// ============================================================================
function initNpcs() {
    while (NPCS.length > 0) {
        const old = NPCS.pop();
        if (typeof scene !== 'undefined') scene.remove(old.group);
    }

    const usedNames = new Set();
    const genders = Math.random() < 0.5
        ? ['male', 'female', 'male', 'female', 'male']
        : ['female', 'male', 'female', 'male', 'female'];

    const spawnCandidates = [
        new THREE.Vector3(-5.7, 0.14, -22),
        new THREE.Vector3(5.7, 0.14, -14),
        new THREE.Vector3(-5.7, 0.14, 12),
        new THREE.Vector3(5.7, 0.14, 22),
        new THREE.Vector3(10.2, 0.14, -26),
        new THREE.Vector3(-10.2, 0.14, 0),
        new THREE.Vector3(24.5, 0.14, 31.0)
    ];

    for (let i = spawnCandidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [spawnCandidates[i], spawnCandidates[j]] = [spawnCandidates[j], spawnCandidates[i]];
    }

    const houses = typeof HOUSES !== 'undefined' ? HOUSES : [];

    // 1. Spawn 5 Boy & Girl Citizens
    for (let i = 0; i < 5; i++) {
        const gender = genders[i];
        const namePool = gender === 'female' ? NPC_APPEARANCE_POOLS.girlNames : NPC_APPEARANCE_POOLS.boyNames;
        let name = pickRandom(namePool);
        while (usedNames.has(name)) name = pickRandom(namePool);
        usedNames.add(name);

        const skinColor = pickRandom(NPC_APPEARANCE_POOLS.skinColors);
        const hairColor = pickRandom(NPC_APPEARANCE_POOLS.hairColors);
        const shirtColor = pickRandom(NPC_APPEARANCE_POOLS.shirtColors);
        const pantsColor = pickRandom(NPC_APPEARANCE_POOLS.pantsColors);

        const quest = NPC_PLAYER_QUESTS[i % NPC_PLAYER_QUESTS.length];
        const rig = buildNpcRig({ gender, skinColor, hairColor, shirtColor, pantsColor, role: 'citizen' });
        const spawnPos = spawnCandidates[i].clone();
        rig.group.position.copy(spawnPos);

        // Give 2 starting NPCs a pre-rented home so invite/sleep/baby cycles happen naturally
        let homeHouse = null;
        if (i < 2 && houses[i]) {
            houses[i].rented = true;
            houses[i].tenantName = name;
            homeHouse = houses[i];
        }

        const initialAction = i % 2 === 0 ? 'walk' : 'run';
        const nameplate = createNpcNameplate(
            name,
            gender === 'female' ? 'Girl' : 'Boy',
            NPC_ACTION_OBJECTIVES[initialAction].label
        );
        rig.group.add(nameplate);

        if (typeof scene !== 'undefined') scene.add(rig.group);

        const npc = {
            id: i,
            name,
            gender,
            role: 'citizen',
            isBaby: false,
            skinColor,
            hairColor,
            shirtColor,
            pantsColor,
            currentAction: initialAction,
            objectiveType: quest.type,
            objectiveLabel: quest.label,
            objectiveDetail: quest.detail,
            greeting: quest.greeting,
            objectiveDone: false,
            assignedHouse: homeHouse,
            invitedPartner: null,
            visitingHouse: null,
            isDowned: false,
            downedTimer: 0,
            isTalking: false,
            chatLog: [],
            group: rig.group,
            rig,
            nameplate,
            path: [],
            waitTimer: Math.random() * 1.2,
            walkCycle: Math.random() * Math.PI * 2,
            speed: NPC_ACTION_OBJECTIVES[initialAction].speed
        };

        assignNextLifeActivity(npc);
        NPCS.push(npc);
    }

    // 2. Spawn Special Cop NPC (Officer Miller)
    const copRig = buildNpcRig({
        gender: 'male',
        skinColor: 0xe0ac69,
        hairColor: 0x1c1917,
        shirtColor: 0x1d4ed8,
        pantsColor: 0x0f172a,
        role: 'cop'
    });
    copRig.group.position.set(-5.7, 0.14, -4.0);
    const copPlate = createNpcNameplate('Officer Miller', 'Cop', NPC_ACTION_OBJECTIVES.patrol.label);
    copRig.group.add(copPlate);
    if (typeof scene !== 'undefined') scene.add(copRig.group);

    const copNpc = {
        id: 5,
        name: 'Officer Miller',
        gender: 'male',
        role: 'cop',
        isBaby: false,
        skinColor: 0xe0ac69,
        hairColor: 0x1c1917,
        shirtColor: 0x1d4ed8,
        pantsColor: 0x0f172a,
        currentAction: 'patrol',
        objectiveType: 'social_life',
        objectiveLabel: 'Patrolling & traffic safety',
        objectiveDetail: 'I patrol the neighborhood streets, check on speeding cars, and secure accident scenes until the Medic arrives.',
        greeting: 'Stay safe out there, citizen! Always use the crosswalks.',
        objectiveDone: false,
        assignedHouse: null,
        invitedPartner: null,
        visitingHouse: null,
        isDowned: false,
        downedTimer: 0,
        isTalking: false,
        chatLog: [],
        group: copRig.group,
        rig: copRig,
        nameplate: copPlate,
        path: computeAStarPath(copRig.group.position, new THREE.Vector3(-5.7, 0.14, 18)),
        waitTimer: 0.5,
        walkCycle: 0,
        speed: 2.5
    };
    NPCS.push(copNpc);

    // 3. Spawn Special Medic NPC (Paramedic Maya)
    const medicRig = buildNpcRig({
        gender: 'female',
        skinColor: 0xf1c27d,
        hairColor: 0x3b2314,
        shirtColor: 0xf8fafc,
        pantsColor: 0xdc2626,
        role: 'medic'
    });
    medicRig.group.position.set(5.7, 0.14, 6.0);
    const medicPlate = createNpcNameplate('Paramedic Maya', 'Medic', NPC_ACTION_OBJECTIVES.patrol.label);
    medicRig.group.add(medicPlate);
    if (typeof scene !== 'undefined') scene.add(medicRig.group);

    const medicNpc = {
        id: 6,
        name: 'Paramedic Maya',
        gender: 'female',
        role: 'medic',
        isBaby: false,
        skinColor: 0xf1c27d,
        hairColor: 0x3b2314,
        shirtColor: 0xf8fafc,
        pantsColor: 0xdc2626,
        currentAction: 'patrol',
        objectiveType: 'social_life',
        objectiveLabel: 'Emergency medical response',
        objectiveDetail: 'If anyone gets hit by a car or injured in town, I sprint straight to them and revive them on the spot!',
        greeting: 'Hi! I am on medical standby for the whole neighborhood.',
        objectiveDone: false,
        assignedHouse: null,
        invitedPartner: null,
        visitingHouse: null,
        isDowned: false,
        downedTimer: 0,
        isTalking: false,
        chatLog: [],
        group: medicRig.group,
        rig: medicRig,
        nameplate: medicPlate,
        path: computeAStarPath(medicRig.group.position, new THREE.Vector3(5.7, 0.14, -18)),
        waitTimer: 0.5,
        walkCycle: 0,
        speed: 2.5
    };
    NPCS.push(medicNpc);
}

// ============================================================================
// Per-Frame NPC Pathfinding, 1% Car Run-Over Event, Medic Revive & Animation
// ============================================================================
let lastCarPassId = null;

function updateNpcs(dt, playerPos) {
    checkOvernightEvents();

    // 1% chance per passing car for a nearby street-crossing NPC to get hit
    const isCarActive = typeof carActive !== 'undefined' && carActive;
    const currentCarZ = typeof carZ !== 'undefined' ? carZ : -999;
    const currentCarX = typeof carX !== 'undefined' ? carX : -2.2;

    if (!isCarActive) {
        lastCarPassId = null;
    } else if (lastCarPassId === null && currentCarZ > -35 && currentCarZ < 35) {
        lastCarPassId = Math.floor(performance.now());
        if (Math.random() < 0.01) {
            const victim = NPCS.find(n => n.role === 'citizen' && !n.isDowned && !n.isTalking);
            if (victim) {
                victim.group.position.set(currentCarX, 0.14, THREE.MathUtils.clamp(currentCarZ + 3.5, -28, 28));
                victim.isDowned = true;
                victim.downedTimer = 25;
                victim.path = [];
                updateNpcNameplate(victim);
                if (typeof showToast === 'function') {
                    showToast(`🚨 ${victim.name} was hit by a car! Cop & Medic responding!`);
                }
            }
        }
    }

    for (let i = 0; i < NPCS.length; i++) {
        const npc = NPCS[i];
        const pos = npc.group.position;

        // Handle Downed / Hit-by-Car State
        if (npc.isDowned) {
            npc.group.rotation.z = Math.PI / 2;
            pos.y = 0.28;
            npc.downedTimer -= dt;
            if (npc.downedTimer <= 0) {
                npc.isDowned = false;
                npc.group.rotation.z = 0;
                pos.y = 0.14;
                assignNextLifeActivity(npc);
            }
            continue;
        } else {
            npc.group.rotation.z = 0;
        }

        // If NPC is sleeping inside their house at night, keep them lying on the bed
        if (npc.currentAction === 'sleep' && npc.assignedHouse) {
            const b = npc.assignedHouse.bounds;
            const inside = pos.x >= b.minX && pos.x <= b.maxX && pos.z >= b.minZ && pos.z <= b.maxZ;
            const hour = typeof timeOfDay !== 'undefined' ? timeOfDay : 10;
            if (inside && (hour >= 21.5 || hour < 6.0)) {
                npc.group.rotation.x = -Math.PI / 2;
                pos.y = 0.72;
                continue;
            } else {
                npc.group.rotation.x = 0;
                pos.y = 0.16;
            }
        } else {
            npc.group.rotation.x = 0;
        }

        // Medic & Cop emergency response arrival check
        if ((npc.role === 'medic' || npc.role === 'cop') && npc.currentAction === 'respond') {
            const targetDowned = NPCS.find(n => n.isDowned);
            if (!targetDowned) {
                assignNextLifeActivity(npc);
            } else if (pos.distanceTo(targetDowned.group.position) < 1.8) {
                if (npc.role === 'medic') {
                    targetDowned.isDowned = false;
                    targetDowned.group.rotation.z = 0;
                    targetDowned.group.position.y = 0.14;
                    assignNextLifeActivity(targetDowned);
                    if (typeof showToast === 'function') {
                        showToast(`🚑 Paramedic Maya revived ${targetDowned.name}!`);
                    }
                }
                assignNextLifeActivity(npc);
                continue;
            }
        }

        // Lock door once host & invited guest are both inside the house
        if (npc.currentAction === 'invite' && npc.assignedHouse && npc.invitedPartner) {
            const b = npc.assignedHouse.bounds;
            const hostIn = pos.x >= b.minX && pos.x <= b.maxX && pos.z >= b.minZ && pos.z <= b.maxZ;
            const guestPos = npc.invitedPartner.group.position;
            const guestIn = guestPos.x >= b.minX && guestPos.x <= b.maxX && guestPos.z >= b.minZ && guestPos.z <= b.maxZ;
            if (hostIn && guestIn && typeof setHouseDoorOpen === 'function' && npc.assignedHouse.isOpen) {
                setHouseDoorOpen(npc.assignedHouse, false);
            }
        }

        // Pause movement and face player during chat
        const distToPlayer = playerPos ? pos.distanceTo(playerPos) : 99;
        if (npc.isTalking || distToPlayer < 1.35) {
            if (playerPos) {
                npc.group.rotation.y = Math.atan2(playerPos.x - pos.x, playerPos.z - pos.z);
            }
            npc.rig.leftLeg.rotation.x *= 0.8;
            npc.rig.rightLeg.rotation.x *= 0.8;
            npc.rig.leftArm.rotation.x *= 0.8;
            npc.rig.rightArm.rotation.x *= 0.8;
            continue;
        }

        // Waypoint completion & next schedule selection
        if (!npc.path || npc.path.length === 0) {
            npc.waitTimer -= dt;
            npc.rig.leftLeg.rotation.x *= 0.82;
            npc.rig.rightLeg.rotation.x *= 0.82;
            npc.rig.leftArm.rotation.x *= 0.82;
            npc.rig.rightArm.rotation.x *= 0.82;

            if (npc.waitTimer <= 0) {
                assignNextLifeActivity(npc);
                npc.waitTimer = npc.currentAction === 'work' ? 5.5 : (2.0 + Math.random() * 2.5);
            }
            continue;
        }

        const waypoint = npc.path[0];
        const dx = waypoint.x - pos.x;
        const dz = waypoint.z - pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.35) {
            npc.path.shift();
            continue;
        }

        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - npc.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        npc.group.rotation.y += diff * Math.min(1, dt * 8.5);

        // Soft separation from other NPCs
        let sepX = 0, sepZ = 0;
        for (let j = 0; j < NPCS.length; j++) {
            if (i === j) continue;
            const other = NPCS[j].group.position;
            const odx = pos.x - other.x;
            const odz = pos.z - other.z;
            const odist = Math.hypot(odx, odz);
            if (odist > 0.001 && odist < 0.9) {
                sepX += (odx / odist) * (0.9 - odist) * 1.8;
                sepZ += (odz / odist) * (0.9 - odist) * 1.8;
            }
        }

        pos.x += ((dx / dist) * npc.speed + sepX) * dt;
        pos.z += ((dz / dist) * npc.speed + sepZ) * dt;

        // Walk vs. Run limb animation speed & stride
        const isRunning = npc.currentAction === 'run' || npc.currentAction === 'respond';
        npc.walkCycle += dt * (isRunning ? 13.5 : 7.5);
        const swingAmp = isRunning ? 0.78 : 0.5;
        const swing = Math.sin(npc.walkCycle) * swingAmp;
        npc.rig.leftLeg.rotation.x = swing;
        npc.rig.rightLeg.rotation.x = -swing;
        npc.rig.leftArm.rotation.x = -swing * 0.75;
        npc.rig.rightArm.rotation.x = swing * 0.75;
    }
}
