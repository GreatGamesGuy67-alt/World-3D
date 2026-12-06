// ============================================================================
// script.js — Core Player Rig, Physics, Weather, Day/Night, Phone Apps,
//             Badges, Car Dodge, NPC Proximity Chat & Rental Manager
// ============================================================================

let gameStarted = false;
let isGameOver = false;
let isPaused = false;
let isSleeping = false;
let sleepTimer = 0;

// Dynamic getters so script.js works regardless of script tag load order
function getHouses() { return typeof HOUSES !== 'undefined' ? HOUSES : []; }
function getVendingMachines() { return typeof VENDING_MACHINES !== 'undefined' ? VENDING_MACHINES : []; }
function getBeds() { return typeof BEDS !== 'undefined' ? BEDS : []; }
function getTrashCans() { return typeof TRASH_CANS !== 'undefined' ? TRASH_CANS : []; }
function getColliders() { return typeof colliders !== 'undefined' ? colliders : []; }
function getNpcs() { return typeof NPCS !== 'undefined' ? NPCS : []; }

// Player Profile & Stats
const player = {
    name: 'Timmy',
    gender: 'male',
    pos: new THREE.Vector3(0, 0.14, 6),
    vel: new THREE.Vector3(0, 0, 0),
    yaw: Math.PI,
    pitch: 0,
    radius: 0.34,
    height: 1.72,
    onGround: true,
    isCrouching: false,
    health: 100,
    maxHealth: 100,
    stamina: 100,
    maxStamina: 100,
    hunger: 100,
    maxHunger: 100,
    thirst: 100,
    maxThirst: 100,
    cash: 250,
    isBleeding: false,
    bleedTimer: 45.0,
    walkCycle: 0,
    isDead: false
};

// Place camera at eye level immediately so it never renders underneath y = 0
if (typeof camera !== 'undefined') {
    camera.position.set(player.pos.x, player.pos.y + 1.54, player.pos.z);
    camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
}

// Hotbar Inventory (10 slots: 1..9, 0)
const inventory = [
    { id: 'flashlight', name: 'Light', icon: '🔦', count: 1, equippable: true },
    { id: 'phone', name: 'Phone', icon: '📱', count: 1, equippable: true },
    { id: 'card', name: 'Card', icon: '💳', count: 1, equippable: true },
    null, null, null, null, null, null, null
];
let selectedSlot = 0;
let flashlightOn = false;

// Environment, Time & Weather State
let timeOfDay = 8.0; // 08:00 AM
let dayCount = 1;
let weatherState = 'clear'; // 'clear' | 'rain' | 'storm'
let weatherTimer = 95;
let lightningCooldown = 14;
let lightningFlashIntensity = 0;

// Traffic / Car Hazard & Spacebar Dodge State
let carActive = false;
let carX = -2.2;
let carZ = -110;
let carSpeed = 24;
let carSpawnTimer = 18;
let carDodgeMashes = 0;
let carWarningVisible = false;

// Badges Tracking (9 Badges)
const unlockedBadges = new Set();
const BADGE_DEFS = {
    first_steps: 'First Steps in Town',
    renter: 'Homeowner / Tenant',
    landlord: 'Neighborhood Landlord',
    neighbor_chat: 'Friendly Neighbor',
    helper: 'Helping Hand',
    survivor: 'Close Call Survivor',
    storm_watcher: 'Storm Chaser',
    well_fed: 'Vending Regular',
    reborn: 'Back From The Grave'
};

function unlockBadge(badgeKey) {
    if (unlockedBadges.has(badgeKey) || !BADGE_DEFS[badgeKey]) return;
    unlockedBadges.add(badgeKey);
    const title = BADGE_DEFS[badgeKey];

    const popup = document.getElementById('badge-popup') || document.getElementById('badge-toast');
    const nameEl = document.getElementById('badge-name') || document.getElementById('badge-popup-name');
    if (nameEl) nameEl.textContent = title;
    if (popup) {
        popup.style.display = 'flex';
        popup.classList.add('show');
        setTimeout(() => {
            popup.classList.remove('show');
            popup.style.display = 'none';
        }, 3200);
    } else {
        showToast(`🏆 Badge Unlocked: ${title}`);
    }
}

// Active UI Modal State
let activeModal = null; // 'phone' | 'chat' | 'vending' | 'bed' | null
let activeChatNpc = null;

// ============================================================================
// Player 3D Articulated Rig (Matches NPC.js Rig Structure)
// ============================================================================
const playerRig = {
    root: new THREE.Group(),
    torso: null,
    head: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
    flashlightMesh: null,
    spotLight: null,
    spotTarget: new THREE.Object3D(),
    phoneMesh: null,
    cardMesh: null,
    built: false
};

function buildRig() {
    if (playerRig.built || typeof scene === 'undefined') return;
    playerRig.built = true;

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.75 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.9 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.26), shirtMat);
    torso.position.y = 1.02;
    torso.castShadow = true;
    playerRig.torso = torso;
    playerRig.root.add(torso);

    const head = new THREE.Group();
    head.position.set(0, 1.52, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
    skull.castShadow = true;
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.38), hairMat);
    hairTop.position.y = 0.16;
    head.add(skull, hairTop);

    if (player.gender === 'female') {
        const pony = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.16), hairMat);
        pony.position.set(0, 0.02, -0.22);
        head.add(pony);
    }
    playerRig.head = head;
    playerRig.root.add(head);

    function createArm(side) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.33, 1.28, 0);
        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.18), shirtMat);
        sleeve.position.y = -0.11;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.14), skinMat);
        arm.position.y = -0.38;
        arm.castShadow = true;
        pivot.add(sleeve, arm);
        playerRig.root.add(pivot);
        return pivot;
    }
    playerRig.leftArm = createArm(-1);
    playerRig.rightArm = createArm(1);

    function createLeg(side) {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.13, 0.71, 0);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.2), pantsMat);
        leg.position.y = -0.31;
        leg.castShadow = true;
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.27), shoeMat);
        shoe.position.set(0, -0.65, 0.03);
        pivot.add(leg, shoe);
        playerRig.root.add(pivot);
        return pivot;
    }
    playerRig.leftLeg = createLeg(-1);
    playerRig.rightLeg = createLeg(1);

    // Held Flashlight
    const flGroup = new THREE.Group();
    const flBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 })
    );
    flBody.rotation.x = Math.PI / 2;
    const flLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.038, 0.04, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    flLens.rotation.x = Math.PI / 2;
    flLens.position.z = 0.12;
    flGroup.add(flBody, flLens);
    flGroup.position.set(0, -0.54, 0.1);
    playerRig.rightArm.add(flGroup);
    playerRig.flashlightMesh = flGroup;

    const spot = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5.5, 0.38, 1.1);
    spot.position.set(0, 0, 0.14);
    spot.castShadow = false;
    flGroup.add(spot);
    scene.add(playerRig.spotTarget);
    spot.target = playerRig.spotTarget;
    playerRig.spotLight = spot;

    const phoneMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.16, 0.015),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x1d4ed8, emissiveIntensity: 0.45 })
    );
    phoneMesh.position.set(0, -0.54, 0.09);
    phoneMesh.rotation.x = -0.35;
    phoneMesh.visible = false;
    playerRig.rightArm.add(phoneMesh);
    playerRig.phoneMesh = phoneMesh;

    const cardMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.07, 0.01),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.5, roughness: 0.3 })
    );
    cardMesh.position.set(0, -0.54, 0.09);
    cardMesh.visible = false;
    playerRig.rightArm.add(cardMesh);
    playerRig.cardMesh = cardMesh;

    scene.add(playerRig.root);
    updateHeldItemVisuals();
}

function initCameraRig() {
    if (typeof camera === 'undefined') return;
    camera.position.set(player.pos.x, player.pos.y + 1.54, player.pos.z);
    camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
}

function updateHeldItemVisuals() {
    if (!playerRig.built) return;
    const item = inventory[selectedSlot];
    const id = item ? item.id : null;
    playerRig.flashlightMesh.visible = id === 'flashlight';
    playerRig.phoneMesh.visible = id === 'phone';
    playerRig.cardMesh.visible = id === 'card';
    if (id !== 'flashlight') flashlightOn = false;
    playerRig.spotLight.intensity = (id === 'flashlight' && flashlightOn) ? 3.2 : 0;
}

// ============================================================================
// Input Handling (Keyboard + Pointer Lock + Car Dodge + Modals)
// ============================================================================
const keys = {};

window.addEventListener('keydown', (e) => {
    const code = e.code;

    if (document.activeElement && document.activeElement.id === 'npc-chat-input') {
        if (code === 'Escape') closeAllModals();
        return;
    }

    keys[code] = true;

    if (!gameStarted || isGameOver) return;

    if (code === 'Escape') {
        if (activeModal) {
            closeAllModals();
            return;
        }
    }

    if (activeModal) return;

    // Hotbar number keys 1..9, 0
    if (code.startsWith('Digit')) {
        const num = parseInt(code.replace('Digit', ''), 10);
        const idx = num === 0 ? 9 : num - 1;
        if (idx >= 0 && idx < 10) selectHotbarSlot(idx);
    }

    if (code === 'KeyF') toggleFlashlight();
    if (code === 'KeyE') handleInteract();
    if (code === 'KeyP') openPhoneApp();

    if (code === 'KeyC' || code === 'ControlLeft') {
        player.isCrouching = !player.isCrouching;
    }

    // Mash Spacebar to dodge incoming car!
    if (code === 'Space' && carWarningVisible) {
        carDodgeMashes++;
        if (carDodgeMashes >= 4) {
            carWarningVisible = false;
            hideCarWarningBanner();
            const sidePush = player.pos.x >= 0 ? 2.4 : -2.4;
            player.pos.x += sidePush;
            player.vel.y = 4.5;
            player.onGround = false;
            unlockBadge('survivor');
            showToast('Dodged the oncoming car!');
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

window.addEventListener('wheel', (e) => {
    if (!gameStarted || isGameOver || activeModal) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    selectHotbarSlot((selectedSlot + dir + 10) % 10);
});

window.addEventListener('mousedown', (e) => {
    if (!gameStarted || isGameOver || activeModal) return;
    const canvas = document.getElementById('game-canvas');
    if (canvas && document.pointerLockElement !== canvas) {
        canvas.requestPointerLock();
        return;
    }
    if (e.button === 0) {
        useEquippedItem();
    }
});

window.addEventListener('mousemove', (e) => {
    if (!gameStarted || isGameOver || activeModal) return;
    const canvas = document.getElementById('game-canvas');
    if (!canvas || document.pointerLockElement !== canvas) return;
    const sens = 0.0022;
    player.yaw -= e.movementX * sens;
    player.pitch = THREE.MathUtils.clamp(player.pitch - e.movementY * sens, -Math.PI * 0.44, Math.PI * 0.44);
});

window.addEventListener('resize', () => {
    if (typeof camera !== 'undefined' && typeof renderer !== 'undefined') {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

function selectHotbarSlot(idx) {
    selectedSlot = idx;
    updateHeldItemVisuals();
    renderHotbarUI();
}

function toggleFlashlight() {
    const item = inventory[selectedSlot];
    if (!item || item.id !== 'flashlight') return;
    flashlightOn = !flashlightOn;
    playerRig.spotLight.intensity = flashlightOn ? 3.2 : 0;
}

function useEquippedItem() {
    const item = inventory[selectedSlot];
    if (!item) return;

    if (item.id === 'flashlight') {
        toggleFlashlight();
    } else if (item.id === 'phone') {
        openPhoneApp();
    } else if (item.id === 'bandaid') {
        if (player.health < player.maxHealth || player.isBleeding) {
            player.health = Math.min(player.maxHealth, player.health + 30);
            player.isBleeding = false;
            consumeSelectedItem(1);
            if (typeof spawnDroppedBandaid === 'function') {
                spawnDroppedBandaid(player.pos.x, player.pos.z);
            }
            showToast('Applied Band-Aid (+30 HP, Stopped Bleeding)');
        }
    } else if (item.id === 'burger') {
        player.hunger = Math.min(player.maxHunger, player.hunger + 40);
        player.health = Math.min(player.maxHealth, player.health + 8);
        consumeSelectedItem(1);
        showToast('Ate Burger (+40 Hunger)');
    } else if (item.id === 'soda') {
        player.thirst = Math.min(player.maxThirst, player.thirst + 45);
        player.stamina = Math.min(player.maxStamina, player.stamina + 25);
        consumeSelectedItem(1);
        showToast('Drank Soda (+45 Thirst)');
    }
}

function addItemToInventory(newItem) {
    for (let i = 0; i < inventory.length; i++) {
        if (inventory[i] && inventory[i].id === newItem.id) {
            inventory[i].count += newItem.count || 1;
            renderHotbarUI();
            return true;
        }
    }
    for (let i = 0; i < inventory.length; i++) {
        if (!inventory[i]) {
            inventory[i] = { ...newItem, count: newItem.count || 1 };
            renderHotbarUI();
            return true;
        }
    }
    showToast('Inventory is full!');
    return false;
}

function consumeSelectedItem(amount = 1) {
    const item = inventory[selectedSlot];
    if (!item) return;
    item.count -= amount;
    if (item.count <= 0) {
        inventory[selectedSlot] = null;
        updateHeldItemVisuals();
    }
    renderHotbarUI();
}

function removeItemById(itemId, amount = 1) {
    for (let i = 0; i < inventory.length; i++) {
        if (inventory[i] && inventory[i].id === itemId) {
            inventory[i].count -= amount;
            if (inventory[i].count <= 0) {
                inventory[i] = null;
                if (i === selectedSlot) updateHeldItemVisuals();
            }
            renderHotbarUI();
            return true;
        }
    }
    return false;
}

// ============================================================================
// Phone Apps & Rental Manager UI (Clock, Weather, Badges + HomeRent)
// ============================================================================
const HOUSE_RENT_COST = 75;
const HOUSE_SUBLEASE_PAYOUT = 110;

function formatTime12Hr(hoursFloat) {
    const totalMins = Math.floor(hoursFloat * 60) % (24 * 60);
    let hh = Math.floor(totalMins / 60);
    const mm = String(totalMins % 60).padStart(2, '0');
    const ampm = hh >= 12 ? 'PM' : 'AM';
    hh = hh % 12;
    if (hh === 0) hh = 12;
    return `${String(hh).padStart(2, '0')}:${mm} ${ampm}`;
}

function ensureDynamicModalsExist() {
    if (!document.getElementById('phone-rental-modal')) {
        const phoneDiv = document.createElement('div');
        phoneDiv.id = 'phone-rental-modal';
        phoneDiv.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:60;align-items:center;justify-content:center;font-family:system-ui,sans-serif;';
        phoneDiv.innerHTML = `
            <div style="background:#0f172a;border:2px solid #334155;border-radius:24px;width:min(420px,92vw);max-height:85vh;overflow-y:auto;padding:20px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:12px;margin-bottom:12px;">
                    <div>
                        <div style="font-size:18px;font-weight:700;">📱 SmartPhone • HomeRent</div>
                        <div id="phone-balance-label" style="font-size:13px;color:#38bdf8;margin-top:2px;">Card Balance: $250 • 08:00 AM</div>
                    </div>
                    <button onclick="closeAllModals()" style="background:#1e293b;color:#cbd5e1;border:none;border-radius:10px;padding:6px 12px;cursor:pointer;font-weight:600;">Close</button>
                </div>
                <div id="phone-status-strip" style="display:flex;gap:8px;margin-bottom:12px;font-size:12px;">
                    <span id="phone-weather-pill" style="background:#1e293b;padding:5px 10px;border-radius:999px;color:#fde047;">☀ Clear Sky</span>
                    <span id="phone-badges-pill" style="background:#1e293b;padding:5px 10px;border-radius:999px;color:#a78bfa;">🏆 Badges: 0 / 9</span>
                </div>
                <div id="phone-house-list" style="display:flex;flex-direction:column;gap:10px;"></div>
            </div>
        `;
        document.body.appendChild(phoneDiv);
    }

    if (!document.getElementById('npc-chat-modal')) {
        const chatDiv = document.createElement('div');
        chatDiv.id = 'npc-chat-modal';
        chatDiv.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:60;align-items:center;justify-content:center;font-family:system-ui,sans-serif;';
        chatDiv.innerHTML = `
            <div style="background:#0f172a;border:2px solid #334155;border-radius:18px;width:min(460px,94vw);padding:18px;color:#f8fafc;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
                <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:10px;margin-bottom:10px;">
                    <div>
                        <div id="npc-chat-title" style="font-size:17px;font-weight:700;">NPC Name</div>
                        <div id="npc-chat-objective" style="font-size:12px;color:#fbbf24;margin-top:2px;">Objective: ...</div>
                    </div>
                    <button onclick="closeAllModals()" style="background:#1e293b;color:#cbd5e1;border:none;border-radius:10px;padding:6px 12px;cursor:pointer;font-weight:600;">Leave</button>
                </div>
                <div id="npc-chat-history" style="background:#020617;border:1px solid #1e293b;border-radius:12px;padding:10px;height:185px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;font-size:13px;margin-bottom:10px;"></div>
                <div id="npc-chat-choices" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;"></div>
                <form onsubmit="submitNpcCustomChat(event)" style="display:flex;gap:6px;">
                    <input id="npc-chat-input" type="text" placeholder="Say something to neighbor..." autocomplete="off" style="flex:1;background:#1e293b;border:1px solid #334155;border-radius:10px;padding:8px 12px;color:#f8fafc;font-size:13px;outline:none;" />
                    <button type="submit" style="background:#2563eb;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:600;cursor:pointer;">Send</button>
                </form>
            </div>
        `;
        document.body.appendChild(chatDiv);
    }
}

window.openPhoneApp = function () {
    ensureDynamicModalsExist();
    activeModal = 'phone';
    if (document.pointerLockElement) document.exitPointerLock();
    renderPhoneRentalList();
    document.getElementById('phone-rental-modal').style.display = 'flex';
};

function renderPhoneRentalList() {
    const balEl = document.getElementById('phone-balance-label');
    const listEl = document.getElementById('phone-house-list');
    const wPill = document.getElementById('phone-weather-pill');
    const bPill = document.getElementById('phone-badges-pill');
    if (!balEl || !listEl) return;

    balEl.textContent = `Card Balance: $${player.cash} • ${formatTime12Hr(timeOfDay)} (Day ${dayCount})`;
    if (wPill) {
        wPill.textContent = weatherState === 'storm' ? '⛈ Thunderstorm' : (weatherState === 'rain' ? '🌧 Rainy' : '☀ Clear Sky');
    }
    if (bPill) {
        bPill.textContent = `🏆 Badges: ${unlockedBadges.size} / 9`;
    }

    const houses = getHouses();
    listEl.innerHTML = houses.map(h => {
        const tenantLabel = h.tenantName ? `Tenant: ${h.tenantName}` : (h.rented ? 'Leased to You' : 'Vacant');
        const statusColor = h.rented ? '#4ade80' : '#94a3b8';
        return `
            <div style="background:#1e293b;border-radius:12px;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <div>
                    <div style="font-weight:700;font-size:14px;">${h.name}</div>
                    <div style="font-size:12px;color:${statusColor};margin-top:2px;">${tenantLabel} • Door: ${h.isOpen ? 'Unlocked/Open' : 'Locked/Closed'}</div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                    ${!h.rented
                        ? `<button onclick="phoneRentHouse(${h.id})" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;">Rent ($${HOUSE_RENT_COST})</button>`
                        : `<button onclick="phoneToggleDoor(${h.id})" style="background:#2563eb;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;">${h.isOpen ? 'Close Door' : 'Open Door'}</button>
                           <button onclick="phoneCancelRent(${h.id})" style="background:#dc2626;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;">End Lease</button>`
                    }
                </div>
            </div>
        `;
    }).join('');
}

window.phoneRentHouse = function (houseId) {
    const house = getHouses().find(h => h.id === houseId);
    if (!house || house.rented) return;
    if (player.cash < HOUSE_RENT_COST) {
        showToast(`Need $${HOUSE_RENT_COST} to rent ${house.name}!`);
        return;
    }
    player.cash -= HOUSE_RENT_COST;
    house.rented = true;
    house.tenantName = null;
    if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(house, true);
    unlockBadge('renter');
    showToast(`Rented ${house.name} via Phone!`);
    renderPhoneRentalList();
};

window.phoneToggleDoor = function (houseId) {
    const house = getHouses().find(h => h.id === houseId);
    if (!house || !house.rented) return;
    if (typeof setHouseDoorOpen === 'function') {
        setHouseDoorOpen(house, !house.isOpen);
    }
    renderPhoneRentalList();
};

window.phoneCancelRent = function (houseId) {
    const house = getHouses().find(h => h.id === houseId);
    if (!house || !house.rented) return;
    house.rented = false;
    house.tenantName = null;
    if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(house, false);
    showToast(`Ended lease on ${house.name}.`);
    renderPhoneRentalList();
};

// ============================================================================
// NPC Proximity Chat & Objective Fulfillment System
// ============================================================================
function getClosestNpc(maxDist = 3.2) {
    const npcs = getNpcs();
    let best = null;
    let bestD = maxDist;
    for (let i = 0; i < npcs.length; i++) {
        const d = player.pos.distanceTo(npcs[i].group.position);
        if (d < bestD) {
            bestD = d;
            best = npcs[i];
        }
    }
    return best;
}

function openNpcChat(npc) {
    ensureDynamicModalsExist();
    activeModal = 'chat';
    activeChatNpc = npc;
    npc.isTalking = true;
    unlockBadge('neighbor_chat');

    if (document.pointerLockElement) document.exitPointerLock();

    if (!npc.chatLog || npc.chatLog.length === 0) {
        npc.chatLog = [{ sender: npc.name, text: npc.greeting }];
    }

    renderNpcChatModal();
    document.getElementById('npc-chat-modal').style.display = 'flex';
}

function renderNpcChatModal() {
    const npc = activeChatNpc;
    if (!npc) return;

    const roleDisplay = npc.role === 'cop' ? 'Cop' : npc.role === 'medic' ? 'Medic' : (npc.isBaby ? 'Baby' : (npc.gender === 'female' ? 'Girl' : 'Boy'));
    document.getElementById('npc-chat-title').textContent = `${npc.name} (${roleDisplay})`;
    document.getElementById('npc-chat-objective').textContent = `Objective: ${npc.objectiveLabel}${npc.objectiveDone ? ' ✅' : ''}`;

    const historyEl = document.getElementById('npc-chat-history');
    historyEl.innerHTML = npc.chatLog.map(msg => {
        const isPlayer = msg.sender === player.name;
        return `
            <div style="align-self:${isPlayer ? 'flex-end' : 'flex-start'};background:${isPlayer ? '#1d4ed8' : '#1e293b'};padding:7px 11px;border-radius:10px;max-width:84%;">
                <div style="font-size:10px;opacity:0.75;margin-bottom:2px;">${msg.sender}</div>
                <div>${msg.text}</div>
            </div>
        `;
    }).join('');
    historyEl.scrollTop = historyEl.scrollHeight;

    const choicesEl = document.getElementById('npc-chat-choices');
    const buttons = [
        `<button onclick="handleNpcChoice('objective')" style="background:#334155;color:#f8fafc;border:none;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer;">Ask about objective</button>`,
        `<button onclick="handleNpcChoice('weather')" style="background:#334155;color:#f8fafc;border:none;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer;">How's the neighborhood?</button>`
    ];

    if (!npc.objectiveDone && npc.role === 'citizen' && !npc.isBaby) {
        if (npc.objectiveType === 'rent_house') {
            buttons.push(`<button onclick="handleNpcChoice('offer_rent')" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;">Lease a House (+$${HOUSE_SUBLEASE_PAYOUT})</button>`);
        } else if (npc.objectiveType === 'need_bandaid') {
            buttons.push(`<button onclick="handleNpcChoice('give_bandaid')" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;">Give Band-Aid (+$45)</button>`);
        } else if (npc.objectiveType === 'need_snack') {
            buttons.push(`<button onclick="handleNpcChoice('give_snack')" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;">Give Burger/Soda (+$40)</button>`);
        }
    }

    choicesEl.innerHTML = buttons.join('');
}

window.handleNpcChoice = function (choice) {
    const npc = activeChatNpc;
    if (!npc) return;

    if (choice === 'objective') {
        npc.chatLog.push({ sender: player.name, text: 'What are you up to right now?' });
        npc.chatLog.push({ sender: npc.name, text: npc.objectiveDetail });
    } else if (choice === 'weather') {
        npc.chatLog.push({ sender: player.name, text: 'Anything happening around the street?' });
        const tip = weatherState === 'storm'
            ? 'Careful out here! Lightning strikes near the open road and cell tower.'
            : 'Watch both ways at the crosswalks—speeding red cars come through fast!';
        npc.chatLog.push({ sender: npc.name, text: tip });
    } else if (choice === 'offer_rent') {
        npc.chatLog.push({ sender: player.name, text: 'I can set you up with a rental house!' });
        const vacant = getHouses().find(h => !h.rented);
        if (!vacant) {
            npc.chatLog.push({ sender: npc.name, text: 'Looks like all 6 houses are already rented out right now!' });
        } else {
            vacant.rented = true;
            vacant.tenantName = npc.name;
            if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(vacant, true);
            player.cash += HOUSE_SUBLEASE_PAYOUT;
            npc.objectiveDone = true;
            npc.objectiveLabel = `Moved into ${vacant.name}`;
            unlockBadge('landlord');
            if (typeof assignNpcHomeWaypoint === 'function') assignNpcHomeWaypoint(npc, vacant);
            npc.chatLog.push({ sender: npc.name, text: `Awesome! Moving into ${vacant.name} right now. Here's $${HOUSE_SUBLEASE_PAYOUT} for the lease!` });
            showToast(`${npc.name} rented ${vacant.name} (+$${HOUSE_SUBLEASE_PAYOUT})`);
        }
    } else if (choice === 'give_bandaid') {
        npc.chatLog.push({ sender: player.name, text: 'Here, take this Band-Aid.' });
        if (removeItemById('bandaid', 1)) {
            player.cash += 45;
            npc.objectiveDone = true;
            npc.objectiveLabel = 'Patched up & feeling great';
            unlockBadge('helper');
            npc.chatLog.push({ sender: npc.name, text: 'Thank you so much! That really helps. Here is $45 for your trouble.' });
            showToast('Completed NPC Objective (+$45)');
        } else {
            npc.chatLog.push({ sender: npc.name, text: 'You do not have a Band-Aid in your hotbar right now—check a kitchen vending machine!' });
        }
    } else if (choice === 'give_snack') {
        npc.chatLog.push({ sender: player.name, text: 'Got some food and drinks from the vending machine for you!' });
        if (removeItemById('burger', 1) || removeItemById('soda', 1)) {
            player.cash += 40;
            npc.objectiveDone = true;
            npc.objectiveLabel = 'Enjoyed a fresh snack';
            unlockBadge('helper');
            npc.chatLog.push({ sender: npc.name, text: 'You are a lifesaver! Here is $40 for grabbing that for me.' });
            showToast('Completed NPC Objective (+$40)');
        } else {
            npc.chatLog.push({ sender: npc.name, text: 'You do not have a Burger or Soda on you yet! Try a vending machine inside a rented house.' });
        }
    }

    renderNpcChatModal();
};

window.submitNpcCustomChat = function (e) {
    e.preventDefault();
    const npc = activeChatNpc;
    const input = document.getElementById('npc-chat-input');
    if (!npc || !input) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = '';

    npc.chatLog.push({ sender: player.name, text });
    const lower = text.toLowerCase();
    let reply = npc.objectiveDone
        ? `Thanks again for helping me out earlier, ${player.name}!`
        : npc.objectiveDetail;

    if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey')) {
        reply = `Hey ${player.name}! ${npc.objectiveDetail}`;
    } else if (lower.includes('rent') || lower.includes('house')) {
        reply = npc.objectiveType === 'rent_house' && !npc.objectiveDone
            ? 'Yes! Click "Lease a House" above if there is a vacant house available.'
            : 'You can manage all your rentals anytime from your Phone app!';
    }

    npc.chatLog.push({ sender: npc.name, text: reply });
    renderNpcChatModal();
};

window.closeAllModals = function () {
    activeModal = null;
    if (activeChatNpc) {
        activeChatNpc.isTalking = false;
        activeChatNpc = null;
    }
    ['phone-rental-modal', 'npc-chat-modal', 'vending-modal', 'bed-modal', 'phone-modal'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    const canvas = document.getElementById('game-canvas');
    if (canvas && gameStarted && !isGameOver) {
        canvas.requestPointerLock();
    }
};

// ============================================================================
// World Interaction ([E] Key)
// ============================================================================
function handleInteract() {
    const nearNpc = getClosestNpc(3.2);
    if (nearNpc) {
        openNpcChat(nearNpc);
        return;
    }

    const houses = getHouses();
    for (let i = 0; i < houses.length; i++) {
        const h = houses[i];
        if (player.pos.distanceTo(h.doorPos) < 2.4) {
            if (!h.rented) {
                if (player.cash >= HOUSE_RENT_COST) {
                    player.cash -= HOUSE_RENT_COST;
                    h.rented = true;
                    if (typeof setHouseDoorOpen === 'function') setHouseDoorOpen(h, true);
                    unlockBadge('renter');
                    showToast(`Rented ${h.name} for $${HOUSE_RENT_COST}!`);
                } else {
                    showToast(`${h.name} costs $${HOUSE_RENT_COST} to rent (or check your Phone [P]).`);
                }
            } else if (typeof setHouseDoorOpen === 'function') {
                setHouseDoorOpen(h, !h.isOpen);
            }
            return;
        }
    }

    const vms = getVendingMachines();
    for (let i = 0; i < vms.length; i++) {
        if (player.pos.distanceTo(vms[i].pos) < 2.2) {
            openVendingMenu();
            return;
        }
    }

    const beds = getBeds();
    for (let i = 0; i < beds.length; i++) {
        if (player.pos.distanceTo(beds[i].pos) < 2.4) {
            openBedMenu();
            return;
        }
    }
}

function openVendingMenu() {
    const modal = document.getElementById('vending-modal');
    if (modal) {
        activeModal = 'vending';
        if (document.pointerLockElement) document.exitPointerLock();
        modal.style.display = 'flex';
        return;
    }
    if (player.cash >= 20) {
        player.cash -= 20;
        addItemToInventory({ id: 'soda', name: 'Soda', icon: '🥤', count: 1 });
        unlockBadge('well_fed');
        showToast('Bought Soda ($20.00)');
    }
}

window.buyVendingItem = function (itemType) {
    const catalog = {
        burger: { id: 'burger', name: 'Burger', icon: '🍔', cost: 20 },
        soda: { id: 'soda', name: 'Soda', icon: '🥤', cost: 20 },
        bandaid: { id: 'bandaid', name: 'Band-Aid', icon: '🩹', cost: 20 }
    };
    const entry = catalog[itemType];
    if (!entry) return;
    if (player.cash < entry.cost) {
        showToast(`Need $${entry.cost} for ${entry.name}!`);
        return;
    }
    if (addItemToInventory({ id: entry.id, name: entry.name, icon: entry.icon, count: 1 })) {
        player.cash -= entry.cost;
        unlockBadge('well_fed');
        showToast(`Purchased ${entry.name} (-$${entry.cost})`);
    }
};

function openBedMenu() {
    const modal = document.getElementById('bed-modal');
    if (modal) {
        activeModal = 'bed';
        if (document.pointerLockElement) document.exitPointerLock();
        modal.style.display = 'flex';
    } else {
        window.startSleepCutscene();
    }
}

window.startSleepCutscene = function () {
    closeAllModals();
    isSleeping = true;
    sleepTimer = 2.4;
    player.stamina = player.maxStamina;
    player.health = Math.min(player.maxHealth, player.health + 35);
    timeOfDay = (timeOfDay + 7) % 24;
    showToast('Sleeping until morning...');
};

// ============================================================================
// Multi-Pass Player Collision Resolution
// ============================================================================
function resolveWorldCollisions() {
    const list = getColliders();
    const r = player.radius;

    for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < list.length; i++) {
            const b = list[i];
            if (player.pos.y >= b.maxY && b.maxY < 2.5) continue;
            if (player.pos.y + player.height <= b.minY) continue;

            const closestX = THREE.MathUtils.clamp(player.pos.x, b.minX, b.maxX);
            const closestZ = THREE.MathUtils.clamp(player.pos.z, b.minZ, b.maxZ);
            const dx = player.pos.x - closestX;
            const dz = player.pos.z - closestZ;
            const distSq = dx * dx + dz * dz;

            if (distSq < r * r) {
                const dist = Math.sqrt(distSq);
                if (dist > 0.0001) {
                    const overlap = r - dist;
                    player.pos.x += (dx / dist) * overlap;
                    player.pos.z += (dz / dist) * overlap;
                } else {
                    const penLeft = Math.abs(player.pos.x - b.minX);
                    const penRight = Math.abs(b.maxX - player.pos.x);
                    const penTop = Math.abs(player.pos.z - b.minZ);
                    const penBot = Math.abs(b.maxZ - player.pos.z);
                    const minPen = Math.min(penLeft, penRight, penTop, penBot);
                    if (minPen === penLeft) player.pos.x = b.minX - r;
                    else if (minPen === penRight) player.pos.x = b.maxX + r;
                    else if (minPen === penTop) player.pos.z = b.minZ - r;
                    else player.pos.z = b.maxZ + r;
                }
            }
        }
    }

    const limit = (typeof HALF_BORDER !== 'undefined' ? HALF_BORDER : 40) - r - 0.1;
    player.pos.x = THREE.MathUtils.clamp(player.pos.x, -limit, limit);
    player.pos.z = THREE.MathUtils.clamp(player.pos.z, -limit, limit);
}

// ============================================================================
// Weather, Lighting, Traffic & Bleed-Out Loops
// ============================================================================
function updateDayNightAndWeather(dt) {
    timeOfDay = (timeOfDay + dt * 0.12) % 24;
    if (timeOfDay < dt * 0.12) dayCount++;

    const clockEl = document.getElementById('hud-clock') || document.getElementById('phone-time');
    if (clockEl) clockEl.textContent = formatTime12Hr(timeOfDay);

    weatherTimer -= dt;
    if (weatherTimer <= 0) {
        if (weatherState === 'clear') {
            weatherState = Math.random() < 0.55 ? 'rain' : 'storm';
            weatherTimer = 55 + Math.random() * 40;
            if (weatherState === 'storm') unlockBadge('storm_watcher');
        } else {
            weatherState = 'clear';
            weatherTimer = 85 + Math.random() * 55;
        }
        if (typeof setRainVisible === 'function') {
            setRainVisible(weatherState !== 'clear');
        }
    }

    if (weatherState === 'storm') {
        lightningCooldown -= dt;
        if (lightningCooldown <= 0) {
            lightningCooldown = 8 + Math.random() * 14;
            const indoors = typeof isPositionIndoors === 'function' && isPositionIndoors(player.pos.x, player.pos.z);
            const direct = !indoors && Math.random() < 0.18;
            const bx = direct ? player.pos.x : player.pos.x + (Math.random() - 0.5) * 42;
            const bz = direct ? player.pos.z : player.pos.z + (Math.random() - 0.5) * 42;
            lightningFlashIntensity = 1.0;
            if (typeof spawnLightningBoltVisual === 'function') {
                spawnLightningBoltVisual(bx, bz, direct);
            }
            if (direct) {
                applyPlayerDamage(45, 'Struck by lightning!');
            }
        }
    }

    if (lightningFlashIntensity > 0) {
        lightningFlashIntensity = Math.max(0, lightningFlashIntensity - dt * 3.2);
    }
    if (typeof updateLightningVisualIntensity === 'function') {
        updateLightningVisualIntensity(lightningFlashIntensity, dt);
    }

    const ang = ((timeOfDay - 6) / 24) * Math.PI * 2;
    const sunHeight = Math.sin(ang);
    const isClear = weatherState === 'clear';

    const skyTarget = new THREE.Color();
    const lightCol = new THREE.Color();
    let sInt = 0.2, aInt = 0.25, stars = 0, fogDensity = 0.011;

    if (!isClear) {
        skyTarget.setHex(weatherState === 'storm' ? 0x1e293b : 0x475569);
        lightCol.setHex(0x94a3b8);
        sInt = 0.35;
        aInt = 0.38;
        fogDensity = weatherState === 'storm' ? 0.022 : 0.017;
    } else if (sunHeight > 0.15) {
        skyTarget.setHex(0x7dd3fc);
        lightCol.setHex(0xfffbeb);
        sInt = 1.15;
        aInt = 0.52;
        fogDensity = 0.0105;
    } else if (sunHeight > -0.15) {
        skyTarget.setHex(0xfb923c);
        lightCol.setHex(0xfed7aa);
        sInt = 0.65;
        aInt = 0.4;
        stars = 0.35;
        fogDensity = 0.012;
    } else {
        skyTarget.setHex(0x090d16);
        lightCol.setHex(0x64748b);
        sInt = 0.18;
        aInt = 0.24;
        stars = 0.92;
        fogDensity = 0.0135;
    }

    if (lightningFlashIntensity > 0.05) {
        skyTarget.lerp(new THREE.Color(0xe0f2fe), lightningFlashIntensity * 0.75);
        aInt += lightningFlashIntensity * 1.4;
    }

    if (typeof updateSkyAndSunVisuals === 'function') {
        updateSkyAndSunVisuals({
            skyTarget, lightCol, sInt, aInt, stars, ang, isClear, fogDensity,
            playerX: player.pos.x, playerZ: player.pos.z
        });
    }
}

function showCarWarningBanner() {
    const warn = document.getElementById('car-warning') || document.getElementById('incoming-car-banner');
    if (warn) warn.style.display = 'flex';
}

function hideCarWarningBanner() {
    const warn = document.getElementById('car-warning') || document.getElementById('incoming-car-banner');
    if (warn) warn.style.display = 'none';
}

function updateCarHazard(dt) {
    if (!carActive) {
        carSpawnTimer -= dt;
        if (carSpawnTimer <= 0) {
            carActive = true;
            carX = -2.2;
            carZ = -110;
            carDodgeMashes = 0;
            if (typeof spawnCarOnRoad === 'function') spawnCarOnRoad(carX, carZ);
        }
        return;
    }

    carZ += carSpeed * dt;
    if (typeof updateCarPosition === 'function') updateCarPosition(carX, carZ);

    // Show "INCOMING CAR! MASH SPACE!" if player is on the road ahead of the car
    const onRoadNearCar = Math.abs(player.pos.x) < 4.5 && (player.pos.z - carZ) > 0 && (player.pos.z - carZ) < 42;
    if (onRoadNearCar && !carWarningVisible) {
        carWarningVisible = true;
        carDodgeMashes = 0;
        showCarWarningBanner();
    } else if (!onRoadNearCar && carWarningVisible) {
        carWarningVisible = false;
        hideCarWarningBanner();
    }

    // Hitbox check against player
    if (Math.abs(player.pos.x - carX) < 1.35 && Math.abs(player.pos.z - carZ) < 2.4 && player.pos.y < 1.4) {
        carWarningVisible = false;
        hideCarWarningBanner();
        player.isBleeding = true;
        player.bleedTimer = 45.0;
        applyPlayerDamage(75, 'Hit by a speeding car! Bleeding out — use a Band-Aid!');
        carZ = 120;
    }

    if (carZ > 115) {
        carActive = false;
        carWarningVisible = false;
        hideCarWarningBanner();
        carSpawnTimer = 14 + Math.random() * 14;
        if (typeof hideCarOnRoad === 'function') hideCarOnRoad();
    }
}

function applyPlayerDamage(amount, reason = '') {
    if (player.isDead) return;
    player.health = Math.max(0, player.health - amount);
    if (reason) showToast(reason);
    if (player.health <= 0) {
        triggerPlayerDeath(reason || 'Your body was buried in the southeast corner.');
    }
}

function triggerPlayerDeath(reason) {
    player.isDead = true;
    isGameOver = true;
    player.isBleeding = false;
    closeAllModals();
    if (document.pointerLockElement) document.exitPointerLock();

    const goScreen = document.getElementById('death-screen') || document.getElementById('gameover-screen');
    const goReason = document.getElementById('death-reason') || document.getElementById('gameover-reason');
    if (goReason) goReason.textContent = reason;
    if (goScreen) goScreen.style.display = 'flex';
}

window.respawnPlayer = function () {
    player.isDead = false;
    isGameOver = false;
    player.isBleeding = false;
    player.health = 100;
    player.stamina = 100;
    player.hunger = 85;
    player.thirst = 85;
    const grave = typeof GRAVE_POS !== 'undefined' ? GRAVE_POS : new THREE.Vector3(35.5, 0, 35.5);
    player.pos.set(grave.x, 0.14, grave.z + 0.5);
    initCameraRig();
    if (typeof spawnDirtBurst === 'function') spawnDirtBurst();
    unlockBadge('reborn');

    const goScreen = document.getElementById('death-screen') || document.getElementById('gameover-screen');
    if (goScreen) goScreen.style.display = 'none';
};

// ============================================================================
// HUD, Prompts & Universal Hotbar Rendering
// ============================================================================
let toastTimeout = null;
function showToast(msg) {
    let el = document.getElementById('game-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'game-toast';
        el.style.cssText = 'position:fixed;top:76px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.88);color:#f8fafc;padding:8px 16px;border-radius:999px;font-family:system-ui,sans-serif;font-size:13px;font-weight:600;border:1px solid #334155;z-index:45;pointer-events:none;transition:opacity 0.2s;';
        document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { el.style.opacity = '0'; }, 2600);
}

function updateInteractionPrompt() {
    let promptEl = document.getElementById('interact-prompt');
    if (!promptEl) {
        promptEl = document.createElement('div');
        promptEl.id = 'interact-prompt';
        promptEl.style.cssText = 'position:fixed;bottom:108px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.86);color:#f8fafc;padding:6px 14px;border-radius:10px;font-family:system-ui,sans-serif;font-size:13px;font-weight:600;border:1px solid #475569;z-index:30;pointer-events:none;display:none;';
        document.body.appendChild(promptEl);
    }

    if (activeModal || isGameOver) {
        promptEl.style.display = 'none';
        return;
    }

    const nearNpc = getClosestNpc(3.2);
    if (nearNpc) {
        promptEl.textContent = `[E] Chat with ${nearNpc.name} (${nearNpc.objectiveLabel})`;
        promptEl.style.display = 'block';
        return;
    }

    const houses = getHouses();
    for (let i = 0; i < houses.length; i++) {
        const h = houses[i];
        if (player.pos.distanceTo(h.doorPos) < 2.4) {
            promptEl.textContent = h.rented
                ? `[E] ${h.isOpen ? 'Close' : 'Open'} ${h.name} Door`
                : `[E] Rent ${h.name} ($${HOUSE_RENT_COST}) or Open Phone [P]`;
            promptEl.style.display = 'block';
            return;
        }
    }

    const vms = getVendingMachines();
    for (let i = 0; i < vms.length; i++) {
        if (player.pos.distanceTo(vms[i].pos) < 2.2) {
            promptEl.textContent = '[E] Use Vending Machine';
            promptEl.style.display = 'block';
            return;
        }
    }

    const beds = getBeds();
    for (let i = 0; i < beds.length; i++) {
        if (player.pos.distanceTo(beds[i].pos) < 2.4) {
            promptEl.textContent = '[E] Sleep in Bed';
            promptEl.style.display = 'block';
            return;
        }
    }

    promptEl.style.display = 'none';
}

function updateHudBars() {
    const mapBars = [
        ['health', player.health],
        ['stamina', player.stamina],
        ['hunger', player.hunger],
        ['thirst', player.thirst]
    ];
    mapBars.forEach(([key, val]) => {
        const bar = document.getElementById(`${key}-bar`) || document.getElementById(`bar-${key}`);
        const txt = document.getElementById(`${key}-val`) || document.getElementById(`val-${key}`);
        if (bar) bar.style.width = `${Math.max(0, Math.min(100, val))}%`;
        if (txt) txt.textContent = Math.round(val);
    });

    const bleedBanner = document.getElementById('bleed-banner') || document.getElementById('bleeding-banner');
    const bleedTimerEl = document.getElementById('bleed-timer');
    if (bleedBanner) {
        bleedBanner.style.display = player.isBleeding ? 'flex' : 'none';
    }
    if (bleedTimerEl && player.isBleeding) {
        bleedTimerEl.textContent = `${player.bleedTimer.toFixed(1)}s`;
    }
}

function renderHotbarUI() {
    const container = document.getElementById('hotbar');
    if (!container) return;

    let slots = container.querySelectorAll('.hotbar-slot, .slot');
    if (slots.length !== 10) {
        // Fallback: build 10 clean slots if container has different child structure
        container.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const keyNum = i === 9 ? 0 : i + 1;
            const slot = document.createElement('div');
            slot.className = 'hotbar-slot slot';
            slot.innerHTML = `<span class="slot-num">${keyNum}</span><span class="slot-icon"></span><span class="slot-label"></span>`;
            container.appendChild(slot);
        }
        slots = container.querySelectorAll('.hotbar-slot');
    }

    slots.forEach((slotEl, idx) => {
        slotEl.classList.toggle('active', idx === selectedSlot);
        slotEl.classList.toggle('selected', idx === selectedSlot);
        const item = inventory[idx];
        const keyNum = idx === 9 ? 0 : idx + 1;
        const iconEl = slotEl.querySelector('.slot-icon, .icon');
        const labelEl = slotEl.querySelector('.slot-label, .name, .label');

        if (iconEl && labelEl) {
            iconEl.textContent = item ? item.icon : '';
            labelEl.textContent = item ? (item.count > 1 ? `${item.name} (${item.count})` : item.name) : '';
        } else {
            slotEl.innerHTML = `
                <span style="position:absolute;top:3px;left:5px;font-size:10px;opacity:0.7;">${keyNum}</span>
                <div style="font-size:20px;line-height:1.1;margin-top:4px;">${item ? item.icon : ''}</div>
                <div style="font-size:10px;font-weight:600;margin-top:2px;">${item ? (item.count > 1 ? `${item.name} x${item.count}` : item.name) : ''}</div>
            `;
        }
    });
}

// ============================================================================
// Main Frame Update & Auto-Hooked Game Start Entrypoint
// ============================================================================
let lastFrameTime = performance.now();

function updatePlayer(dt) {
    if (isSleeping) {
        sleepTimer -= dt;
        if (sleepTimer <= 0) isSleeping = false;
        return;
    }

    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    const moveDir = new THREE.Vector3();

    if (!activeModal) {
        if (keys['KeyW'] || keys['ArrowUp']) moveDir.add(forward);
        if (keys['KeyS'] || keys['ArrowDown']) moveDir.sub(forward);
        if (keys['KeyD'] || keys['ArrowRight']) moveDir.add(right);
        if (keys['KeyA'] || keys['ArrowLeft']) moveDir.sub(right);
    }

    const isMoving = moveDir.lengthSq() > 0.001;
    if (isMoving) {
        moveDir.normalize();
        unlockBadge('first_steps');
    }

    const wantsSprint = (keys['ShiftLeft'] || keys['ShiftRight']) && isMoving && player.stamina > 2 && !activeModal && !player.isCrouching;
    const speed = player.isCrouching ? 2.1 : (wantsSprint ? 6.6 : 3.9);

    if (wantsSprint) {
        player.stamina = Math.max(0, player.stamina - 18 * dt);
    } else {
        player.stamina = Math.min(player.maxStamina, player.stamina + 11 * dt);
    }

    if (!activeModal && keys['Space'] && !carWarningVisible && player.onGround) {
        player.vel.y = 6.2;
        player.onGround = false;
    }
    player.vel.y -= 18 * dt;

    player.pos.x += moveDir.x * speed * dt;
    player.pos.z += moveDir.z * speed * dt;
    player.pos.y += player.vel.y * dt;

    const groundY = (typeof isPositionIndoors === 'function' && isPositionIndoors(player.pos.x, player.pos.z)) ? 0.16 : 0.14;
    if (player.pos.y <= groundY) {
        player.pos.y = groundY;
        player.vel.y = 0;
        player.onGround = true;
    }

    resolveWorldCollisions();

    // Bleeding, Hunger & Thirst drain
    if (player.isBleeding) {
        player.bleedTimer -= dt;
        applyPlayerDamage(2.2 * dt, '');
        if (player.bleedTimer <= 0) {
            triggerPlayerDeath('Bled out! Your body was buried in the southeast corner.');
        }
    }

    player.hunger = Math.max(0, player.hunger - 0.35 * dt);
    player.thirst = Math.max(0, player.thirst - 0.5 * dt);
    if (player.hunger <= 0 || player.thirst <= 0) {
        applyPlayerDamage(1.8 * dt, '');
    }

    const eyeOffset = player.isCrouching ? 1.05 : 1.54;

    if (playerRig.built) {
        playerRig.root.position.copy(player.pos);
        playerRig.root.rotation.y = player.yaw + Math.PI;
        playerRig.root.scale.y = player.isCrouching ? 0.72 : 1.0;

        if (isMoving) {
            player.walkCycle += dt * (wantsSprint ? 13 : 8.5);
            const swing = Math.sin(player.walkCycle) * 0.55;
            playerRig.leftLeg.rotation.x = swing;
            playerRig.rightLeg.rotation.x = -swing;
            playerRig.leftArm.rotation.x = -swing * 0.75;
            playerRig.rightArm.rotation.x = (inventory[selectedSlot] && inventory[selectedSlot].id === 'flashlight') ? -1.15 : swing * 0.75;
        } else {
            playerRig.leftLeg.rotation.x *= 0.82;
            playerRig.rightLeg.rotation.x *= 0.82;
            playerRig.leftArm.rotation.x *= 0.82;
            playerRig.rightArm.rotation.x = (inventory[selectedSlot] && inventory[selectedSlot].id === 'flashlight') ? -1.15 : playerRig.rightArm.rotation.x * 0.82;
        }

        const aimDir = new THREE.Vector3(
            -Math.sin(player.yaw) * Math.cos(player.pitch),
            Math.sin(player.pitch),
            -Math.cos(player.yaw) * Math.cos(player.pitch)
        );
        playerRig.spotTarget.position.copy(camera.position).addScaledVector(aimDir, 12);
    }

    if (typeof camera !== 'undefined') {
        camera.position.set(player.pos.x, player.pos.y + eyeOffset, player.pos.z);
        camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
    }
}

function gameLoop(now) {
    requestAnimationFrame(gameLoop);
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (gameStarted && !isGameOver && !isPaused) {
        updatePlayer(dt);
        updateDayNightAndWeather(dt);
        updateCarHazard(dt);

        if (typeof updateClouds === 'function') updateClouds(dt, weatherState === 'storm' ? 2.4 : 1);
        if (typeof updateRainParticles === 'function') updateRainParticles(dt, player.pos.x, player.pos.z);
        if (typeof updateDirtClods === 'function') updateDirtClods(dt);
        if (typeof updateNpcs === 'function') updateNpcs(dt, player.pos);

        updateInteractionPrompt();
        updateHudBars();
    }

    if (typeof renderer !== 'undefined' && typeof scene !== 'undefined' && typeof camera !== 'undefined') {
        renderer.render(scene, camera);
    }
}

window.startGame = function (selectedName, selectedGender) {
    if (gameStarted) return;

    const nameInput = document.getElementById('player-name-input') || document.getElementById('name-input') || document.querySelector('#start-screen input[type="text"]');
    const genderInput = document.getElementById('player-gender-select') || document.getElementById('gender-select') || document.querySelector('#start-screen select');

    if (selectedName) player.name = selectedName;
    else if (nameInput && nameInput.value.trim()) player.name = nameInput.value.trim();

    if (selectedGender) player.gender = selectedGender;
    else if (genderInput) player.gender = genderInput.value;

    const startScreen = document.getElementById('start-screen') || document.getElementById('menu-screen');
    if (startScreen) startScreen.style.display = 'none';

    buildRig();
    initCameraRig();

    if (typeof initNpcs === 'function') {
        initNpcs();
    }

    renderHotbarUI();
    gameStarted = true;
    showToast(`Welcome, ${player.name} (${player.gender === 'female' ? 'Female' : 'Male'})!`);

    const canvas = document.getElementById('game-canvas');
    if (canvas && canvas.requestPointerLock) {
        canvas.requestPointerLock();
    }
};

// Auto-bind any Start button or Rebirth button in site.html even if it has a custom ID
document.addEventListener('DOMContentLoaded', () => {
    initCameraRig();
    renderHotbarUI();

    const startScreen = document.getElementById('start-screen') || document.getElementById('menu-screen');
    if (startScreen) {
        startScreen.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => window.startGame());
        });
    }

    const deathScreen = document.getElementById('death-screen') || document.getElementById('gameover-screen');
    if (deathScreen) {
        deathScreen.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => window.respawnPlayer());
        });
    }
});

requestAnimationFrame(gameLoop);
