import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { getTerrainHeight, getBridgeElevation } from '../world/TerrainUtils';
import { useGameRuntime } from '../../game/GameRuntimeAdapter';
import CentralizedWorldStreamingManager from '../../core/streaming/CentralizedWorldStreamingManager';
import PredictiveTracker from '../../core/streaming/PredictiveTracker';
import RadarManager from '../../core/radar/RadarManager';

// Pre-placed structures (Valentine + Cozy Village) for collision mapping
export const STATIC_STRUCTURES = [
  // --- Valentine Shops (Isolated Heartlands Center: X = -500, Z = 350) ---
  { type: 'ws_hotel', position: [-538.0, 0.16, 359.0], rotation: [0, Math.PI, 0] },
  { type: 'ws_saloon', position: [-515.0, 0.16, 359.0], rotation: [0, Math.PI, 0] },
  { type: 'ws_store', position: [-490.0, 0.16, 359.0], rotation: [0, Math.PI, 0] },
  { type: 'ws_sheriff', position: [-470.0, 0.16, 359.0], rotation: [0, Math.PI, 0] },
  { type: 'ws_gunsmith', position: [-452.0, 0.16, 359.0], rotation: [0, Math.PI, 0] },
  
  { type: 'ws_bank', position: [-525.0, 0.16, 341.0], rotation: [0, 0, 0] },
  { type: 'ws_doctor', position: [-498.0, 0.16, 341.0], rotation: [0, 0, 0] },
  { type: 'ws_law', position: [-478.0, 0.16, 341.0], rotation: [0, 0, 0] },
  { type: 'ws_keanes_saloon', position: [-455.0, 0.16, 341.0], rotation: [0, 0, 0] },

  // --- Livestock district ---
  { type: 'ws_stable', position: [-475.0, 0.2, 300.0], rotation: [0, Math.PI / 2, 0] },
  { type: 'ws_auction', position: [-508.0, 0.18, 300.0], rotation: [0, 0, 0] },
  
  // --- Pens ---
  { type: 'ws_pen', position: [-490.0, 0.18, 312.0], rotation: [0, 0, 0] },
  { type: 'ws_pen', position: [-482.0, 0.18, 312.0], rotation: [0, 0, 0] },
  { type: 'ws_pen', position: [-490.0, 0.18, 295.0], rotation: [0, 0, 0] },
  { type: 'ws_pen', position: [-482.0, 0.18, 295.0], rotation: [0, 0, 0] },

  // --- Church & cabins ---
  { type: 'ws_church', position: [-405.0, 0.35, 350.0], rotation: [0, -Math.PI / 2, 0] },
  { type: 'ws_hotel', position: [-415.0, 0.32, 328.0], rotation: [0, -1.0, 0] },
  { type: 'ws_hotel', position: [-385.0, 0.38, 362.0], rotation: [0, 2.5, 0] },

  // --- Station ---
  { type: 'ws_station', position: [-420.0, 0.24, 282.0], rotation: [0, 0, 0] },

  // --- Chadwick Ranch & Heartlands Farms ---
  { type: 'ws_hotel', position: [-580.0, 0.22, 390.0], rotation: [0, Math.PI / 4, 0] },
  { type: 'ws_stable', position: [-600.0, 0.22, 400.0], rotation: [0, 0, 0] },

  // --- Cozy Village 1 ---
  { type: 'village_central', position: [0, 0.1, -7.5], rotation: [0, 0, 0] },
  { type: 'village_shop', position: [6.5, 0.1, -2], rotation: [0, -Math.PI / 2, 0] },
  { type: 'village_house', position: [-6.0, 0.1, -4.5], rotation: [0, Math.PI / 2, 0] },
  { type: 'village_house', position: [6.0, 0.1, 4.0], rotation: [0, -Math.PI / 3, 0] },
  { type: 'village_house', position: [-5.0, -0.2, 5.0], rotation: [0, Math.PI / 3, 0] },
  { type: 'village_house', position: [0.5, 0.1, 8.0], rotation: [0, Math.PI, 0] },
  { type: 'village_well', position: [-3.5, 0.1, 1.5], rotation: [0, 0, 0] },

  // --- Cozy Village 2 ---
  { type: 'village_rustic', position: [-39.0, 0.8, -33.0], rotation: [0, Math.PI / 3, 0] },
  { type: 'village_rustic', position: [-31.0, 0.75, -40.0], rotation: [0, -Math.PI / 6, 0] },
  { type: 'village_rustic', position: [-34.0, 0.85, -24.0], rotation: [0, Math.PI / 1.2, 0] },
  { type: 'village_rustic', position: [-25.0, 0.8, -29.0], rotation: [0, -Math.PI / 1.8, 0] },
  { type: 'village_rustic', position: [-33.0, 0.8, -33.0], rotation: [0, Math.PI, 0] },

  // --- Japanese Suburb (Tokyo/Nerima) ---
  { type: 'jp_house', position: [55.0, 0.22, 78.0], rotation: [0, 0, 0] },
  { type: 'jp_house', position: [68.0, 0.22, 78.0], rotation: [0, 0, 0] },
  { type: 'jp_house', position: [98.0, 0.55, 110.0], rotation: [0, Math.PI / 4, 0] },
  { type: 'jp_house', position: [112.0, 1.1, 118.0], rotation: [0, Math.PI / 4, 0] },
  { type: 'jp_house', position: [124.0, 1.5, 126.0], rotation: [0, Math.PI / 4, 0] },
  { type: 'jp_school', position: [120.0, 0.22, 105.0], rotation: [0, -Math.PI / 2, 0] },
  { type: 'jp_house', position: [82.0, 0.22, 85.0], rotation: [0, Math.PI / 2, 0] },
  { type: 'jp_house', position: [82.0, 0.22, 95.0], rotation: [0, Math.PI / 2, 0] },
  { type: 'jp_house', position: [88.0, 0.22, 90.0], rotation: [0, -Math.PI / 2, 0] },
  { type: 'jp_house', position: [88.0, 0.22, 100.0], rotation: [0, -Math.PI / 2, 0] },
  { type: 'jp_shop', position: [110.0, 0.22, 82.0], rotation: [0, 0, 0] },
  { type: 'jp_shop', position: [118.0, 0.22, 82.0], rotation: [0, 0, 0] },
  { type: 'jp_shop', position: [126.0, 0.22, 82.0], rotation: [0, 0, 0] },
  { type: 'jp_house', position: [100.0, 0.22, 64.0], rotation: [0, Math.PI, 0] },
  { type: 'jp_house', position: [115.0, 0.22, 64.0], rotation: [0, Math.PI, 0] },
  { type: 'jp_vacant_lot', position: [100.0, 0.22, 88.0], rotation: [0, 0, 0] },
  { type: 'jp_house', position: [138.0, 0.22, 95.0], rotation: [0, -Math.PI / 2, 0] },
  { type: 'jp_house', position: [138.0, 0.22, 115.0], rotation: [0, -Math.PI / 2, 0] }
];

export const checkBuildingCollision = (x, z, ox, oz, width, depth, rotationY) => {
  const cos = Math.cos(-rotationY);
  const sin = Math.sin(-rotationY);
  const dx = x - ox;
  const dz = z - oz;
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;
  return Math.abs(rx) < width / 2 && Math.abs(rz) < depth / 2;
};

// Hollow building collision with open passable doorway and playable interior floor
export const checkHollowBuildingCollision = (x, z, ox, oz, width, depth, rotationY, doorGapWidth = 1.8) => {
  const cos = Math.cos(-rotationY);
  const sin = Math.sin(-rotationY);
  const dx = x - ox;
  const dz = z - oz;
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;

  const halfW = width / 2;
  const halfD = depth / 2;

  // If outside building boundary, return false
  if (Math.abs(rx) > halfW + 0.3 || Math.abs(rz) > halfD + 0.3) {
    return false;
  }

  const wallThick = 0.35;
  const nearLeftWall = Math.abs(rx - (-halfW)) < wallThick;
  const nearRightWall = Math.abs(rx - halfW) < wallThick;
  const nearBackWall = Math.abs(rz - (-halfD)) < wallThick;
  const nearFrontWall = Math.abs(rz - halfD) < wallThick;

  // Front & Rear Doorway Gaps (Passable)
  const inFrontDoor = nearFrontWall && Math.abs(rx) < doorGapWidth / 2;
  const inBackDoor = nearBackWall && Math.abs(rx) < doorGapWidth / 2;

  if (inFrontDoor || inBackDoor) {
    return false; // Passable open entrance!
  }

  // Solid perimeter walls
  if (nearLeftWall || nearRightWall || nearFrontWall || nearBackWall) {
    return true; // Wall collision
  }

  // Inside floor interior = WALKABLE PLAYABLE INTERIOR!
  return false;
};

export const checkAllObstacles = (x, z, placedObjects) => {
  // 0. If player is standing directly on any solid bridge deck in the world, ground obstacles & water barriers do NOT block movement!
  const ALL_BRIDGES = [
    getBridgeElevation(x, z, -110, -85, 50, 200, 7.0, 3.75, 0.35, 0.2, 0.15),
    getBridgeElevation(x, z, -12.8, -12.8, -33, -33, 3.0, 1.8, 0.1, 0.2, 0.15),
    getBridgeElevation(x, z, 350, 100, 380, 140, 3.0, 2.0, 0.4, 0.4, 0.15),
    getBridgeElevation(x, z, -129, 19, -124, 19, 1.8, 0.25, 0.22, 0.22, 0.15),
    getBridgeElevation(x, z, 90, 67.5, 90, 72.5, 2.5, 0.25, 0.18, 0.18, 0.15),
    getBridgeElevation(x, z, 125, 67.5, 125, 72.5, 2.5, 0.25, 0.18, 0.18, 0.15),
  ];

  if (ALL_BRIDGES.some((b) => b !== null)) {
    return false; // Free open walking across bridge deck!
  }

  // 1. Check prebuilt static buildings
  for (let i = 0; i < STATIC_STRUCTURES.length; i++) {
    const s = STATIC_STRUCTURES[i];
    const [ox, , oz] = s.position;
    const rotY = s.rotation ? s.rotation[1] : 0;
    const type = s.type;
    const distSq = (x - ox)**2 + (z - oz)**2;
    
    if (distSq > 900) continue; // skip if > 30 units away
    
    if (type === 'ws_saloon') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 5.4, 4.8, rotY, 2.2)) return true;
    } else if (type === 'ws_hotel') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 5.2, 4.8, rotY, 2.0)) return true;
    } else if (type === 'ws_store') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 4.6, 4.0, rotY, 1.8)) return true;
    } else if (type === 'ws_bank') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 4.6, 4.2, rotY, 1.8)) return true;
    } else if (type === 'ws_sheriff' || type === 'ws_doctor' || type === 'ws_gunsmith') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 3.8, 3.8, rotY, 1.6)) return true;
    } else if (type === 'ws_law') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 3.6, 3.4, rotY, 1.6)) return true;
    } else if (type === 'ws_keanes_saloon') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 4.8, 4.4, rotY, 1.8)) return true;
    } else if (type === 'ws_church') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 5.2, 6.8, rotY, 2.0)) return true;
    } else if (type === 'ws_stable') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 7.5, 8.5, rotY, 3.2)) return true;
    } else if (type === 'ws_auction') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 8.5, 8.5, rotY, 3.5)) return true;
    } else if (type === 'ws_station') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 5.5, 6.5, rotY, 2.0)) return true;
    } else if (type === 'ws_pen') {
      if (checkHollowBuildingCollision(x, z, ox, oz, 8.0, 8.0, rotY, 2.5)) return true;
    } else if (type === 'village_central') {
      if (checkBuildingCollision(x, z, ox, oz, 8.0, 8.0, rotY)) return true;
    } else if (type === 'village_shop' || type === 'village_house') {
      if (checkBuildingCollision(x, z, ox, oz, 5.0, 6.0, rotY)) return true;
    } else if (type === 'village_rustic') {
      if (checkBuildingCollision(x, z, ox, oz, 6.0, 6.0, rotY)) return true;
    } else if (type === 'village_well') {
      if (distSq < 1.2**2) return true;
    } else if (type.includes('tsu_estate') || type.includes('tsu_house') || type.includes('tsu_village')) {
      // Hollow Building Perimeter Check (allow entrance through central door gap)
      const cos = Math.cos(-rotY);
      const sin = Math.sin(-rotY);
      const dx = x - ox;
      const dz = z - oz;
      const rx = dx * cos - dz * sin;
      const rz = dx * sin + dz * cos;
      const w = 7.2; const d = 5.2;
      
      const nearWall = Math.abs(rx) < w / 2 + 0.3 && Math.abs(rz) < d / 2 + 0.3;
      const inDoorGap = Math.abs(rx) < 1.0 && rz > (d / 2 - 0.5); // Open door gap
      if (nearWall && !inDoorGap) return true;
    } else if (type.includes('jp_house') || type.includes('jp_nobi') || type.includes('jp_corner') || type.includes('jp_narrow') || type.includes('jp_traditional') || type.includes('jp_carport') || type.includes('jp_slope') || type.includes('jp_one_story') || type.includes('jp_modern')) {
      if (checkBuildingCollision(x, z, ox, oz, 6.5, 5.5, rotY)) return true;
    } else if (type === 'jp_school') {
      if (checkBuildingCollision(x, z, ox, oz, 28.5, 12.5, rotY)) return true;
    } else if (type === 'jp_school_gym') {
      if (checkBuildingCollision(x, z, ox, oz, 18.5, 14.5, rotY)) return true;
    } else if (type.includes('jp_shop') || type.includes('jp_ramen') || type.includes('jp_conbini') || type.includes('jp_bakery')) {
      if (checkBuildingCollision(x, z, ox, oz, 6.0, 5.0, rotY)) return true;
    } else if (type === 'jp_vacant_lot') {
      if (distSq < 2.5**2) return true;
    } else if (type.includes('rhodes_saloon')) {
      if (checkBuildingCollision(x, z, ox, oz, 9.5, 8.5, rotY)) return true;
    } else if (type.includes('rhodes_store')) {
      if (checkBuildingCollision(x, z, ox, oz, 6.5, 5.5, rotY)) return true;
    } else if (type.includes('rhodes_gunsmith')) {
      if (checkBuildingCollision(x, z, ox, oz, 5.2, 6.0, rotY)) return true;
    } else if (type.includes('rhodes_bank')) {
      if (checkBuildingCollision(x, z, ox, oz, 7.5, 6.5, rotY)) return true;
    } else if (type.includes('rhodes_sheriff')) {
      if (checkBuildingCollision(x, z, ox, oz, 6.0, 5.0, rotY)) return true;
    } else if (type.includes('rhodes_church')) {
      if (checkBuildingCollision(x, z, ox, oz, 8.0, 12.0, rotY)) return true;
    } else if (type.includes('rhodes_station')) {
      if (checkBuildingCollision(x, z, ox, oz, 16.0, 5.0, rotY)) return true;
    } else if (type.includes('rhodes_house')) {
      if (checkBuildingCollision(x, z, ox, oz, 6.0, 5.0, rotY)) return true;
    } else if (type.includes('rhodes_barn')) {
      if (checkBuildingCollision(x, z, ox, oz, 10.0, 14.0, rotY)) return true;
    }
  }

  // 2. Check custom editor placed objects
  if (placedObjects) {
    for (let i = 0; i < placedObjects.length; i++) {
      const obj = placedObjects[i];
      if (obj.parentId) continue; // skip child subparts
      
      const [ox, , oz] = obj.position;
      const distSq = (x - ox)**2 + (z - oz)**2;
      if (distSq > 400) continue; // skip if > 20 units away
      
      const type = obj.type;
      const rotY = obj.rotation ? obj.rotation[1] : 0;
      
      if (type.includes('saloon')) {
        if (checkBuildingCollision(x, z, ox, oz, 14.5, 15.5, rotY)) return true;
      } else if (type.includes('hotel')) {
        if (checkBuildingCollision(x, z, ox, oz, 12.5, 16.5, rotY)) return true;
      } else if (type.includes('store')) {
        if (checkBuildingCollision(x, z, ox, oz, 11.5, 12.5, rotY)) return true;
      } else if (type.includes('bank')) {
        if (checkBuildingCollision(x, z, ox, oz, 10.0, 11.0, rotY)) return true;
      } else if (type.includes('sheriff') || type.includes('doctor') || type.includes('gunsmith')) {
        if (checkBuildingCollision(x, z, ox, oz, 9.0, 10.0, rotY)) return true;
      } else if (type.includes('law')) {
        if (checkBuildingCollision(x, z, ox, oz, 8.5, 9.5, rotY)) return true;
      } else if (type.includes('church')) {
        if (checkBuildingCollision(x, z, ox, oz, 12.5, 18.5, rotY)) return true;
      } else if (type.includes('stable')) {
        if (checkBuildingCollision(x, z, ox, oz, 16.5, 20.5, rotY)) return true;
      } else if (type.includes('station')) {
        if (checkBuildingCollision(x, z, ox, oz, 14.5, 6.5, rotY)) return true;
      } else if (type.includes('jp_nobi') || type.includes('jp_corner') || type.includes('jp_house') || type.includes('jp_narrow') || type.includes('jp_traditional') || type.includes('jp_modern')) {
        if (checkBuildingCollision(x, z, ox, oz, 6.2, 5.4, rotY)) return true;
      } else if (type.includes('jp_school')) {
        if (checkBuildingCollision(x, z, ox, oz, 26.0, 12.0, rotY)) return true;
      } else if (type.includes('jp_shop') || type.includes('jp_ramen') || type.includes('jp_conbini') || type.includes('jp_bakery')) {
        if (checkBuildingCollision(x, z, ox, oz, 5.5, 4.5, rotY)) return true;
      } else if (type.includes('sakura') || type.includes('tree')) {
        if (distSq < 0.8**2) return true;
      } else if (type === 'ws_cliff_piece') {
        if (checkBuildingCollision(x, z, ox, oz, 4.0, 2.5, rotY)) return true;
      } else if (type === 'ws_large_rock') {
        if (distSq < 3.5**2) return true;
      } else if (type === 'ws_medium_rock' || type === 'nature_rock' || type === 'ws_wet_rocks') {
        if (distSq < 2.0**2) return true;
      } else if (type === 'ws_small_rock') {
        if (distSq < 0.6**2) return true;
      } else if (type === 'nature_tree' || type === 'nature_dead_tree') {
        if (distSq < 0.6**2) return true;
      } else if (type === 'ws_camp') {
        if (distSq < 1.8**2) return true;
      } else if (type === 'ws_tent') {
        if (distSq < 1.2**2) return true;
      } else if (type === 'ws_campfire') {
        if (distSq < 0.6**2) return true;
      } else if (type === 'ws_wagon') {
        if (checkBuildingCollision(x, z, ox, oz, 3.0, 4.0, rotY)) return true;
      }
    }
  }

  // 3. Dakota River / Cumberland Falls water barrier checks (Z in [10, 26] and X < -120 is deep lower pool)
  const isLowerPool = x < -123 && x > -150 && z > 10 && z < 26;
  const isOnLogBridge = x >= -129 && x <= -124 && z >= 15 && z <= 23;
  const isOnLedge = x >= -122 && x <= -118.5 && z >= 13 && z <= 23;
  if (isLowerPool && !isOnLogBridge && !isOnLedge) {
    return true; // block entry to deep river pool to prevent drowning
  }

  // 4. Japanese Canal water barrier check (z in [68.5, 71.5] and x in [65, 155])
  const inJapaneseCanal = z > 68.5 && z < 71.5 && x > 65 && x < 155;
  const onBridge1 = Math.abs(x - 90.0) < 2.2 && Math.abs(z - 70.0) < 2.5;
  const onBridge2 = Math.abs(x - 125.0) < 2.2 && Math.abs(z - 70.0) < 2.5;
  if (inJapaneseCanal && !onBridge1 && !onBridge2) {
    return true; // block player from falling into canal except on bridges
  }

  return false;
};

export default function PlayerAvatar({ id, position = [0, 0.5, 0], color = '#a78bfa', isLocal = false, isEditMode = false, playerRef, placedObjects, isMounted = false, onDismount }) {
  const groupRef = useRef();
  const meshRef = useRef();
  const runtime = useGameRuntime();


  // Keyboard controls tracking (only initialized for local player)
  const keys = useRef({
    w: false, a: false, s: false, d: false, Shift: false, shift: false,
    ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false
  });

  const lastSaveTime = useRef(0);

  // Assign playerRef so GameCanvas can track player positions seamlessly
  useEffect(() => {
    if (isLocal && playerRef && groupRef.current) {
      playerRef.current = groupRef.current;
    }
  }, [isLocal, playerRef]);

  // Persistent location beforeunload listener
  useEffect(() => {
    if (!isLocal) return;

    const handleUnload = () => {
      if (groupRef.current && meshRef.current) {
        const p = groupRef.current.position;
        try {
          localStorage.setItem('rdr_last_player_transform', JSON.stringify({
            x: p.x,
            y: p.y,
            z: p.z,
            rotation: meshRef.current.rotation.y,
            timestamp: Date.now()
          }));
        } catch (err) {}
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [isLocal]);

  useEffect(() => {
    if (!isLocal || isEditMode) return;

    const handleKeyDown = (e) => {
      if (e.key in keys.current) {
        keys.current[e.key] = true;
      }
      if (isMounted && e.key.toLowerCase() === 'e') {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        e.preventDefault();
        if (onDismount) onDismount();
      }
    };

    const handleKeyUp = (e) => {
      if (e.key in keys.current) {
        keys.current[e.key] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isLocal, isEditMode, isMounted, onDismount]);

  // Main frame loop
  useFrame((state) => {
    // 1. Local player movement and follow camera
    if (isLocal && !isEditMode && groupRef.current && meshRef.current) {
      const k = keys.current;
      
      // Calculate camera forward direction projected on the flat XZ ground plane
      const camForward = new THREE.Vector3();
      state.camera.getWorldDirection(camForward);
      camForward.y = 0;
      camForward.normalize();

      // Calculate camera right direction
      const camRight = new THREE.Vector3();
      camRight.crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

      // Push intents to Runtime
      runtime.eventBus.emit('input:intent', {
        forward: !!(k.w || k.ArrowUp),
        backward: !!(k.s || k.ArrowDown),
        left: !!(k.a || k.ArrowLeft),
        right: !!(k.d || k.ArrowRight),
        sprint: !!(k.Shift || k.shift),
        cameraForward: { x: camForward.x, z: camForward.z },
        cameraRight: { x: camRight.x, z: camRight.z }
      });

      // Update placedObjects to runtime periodically
      runtime.eventBus.emit('editor:placedObjects', placedObjects);

      // Read resolved position from GameState
      const pos = runtime.gameState.get('player.position');
      const rot = runtime.gameState.get('player.rotationY');
      
      if (pos) {
        groupRef.current.position.set(pos.x, pos.y, pos.z);
      }
      if (rot !== undefined) {
        meshRef.current.rotation.y = rot;
      }
    } else if (!isLocal && groupRef.current) {
      // 2. Smooth position interpolation for remote network players
      groupRef.current.position.lerp(new THREE.Vector3(...position), 0.25);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* 3D Stylized Cowboy Avatar */}
      <group ref={meshRef}>
        
        {/* MOUNTED HORSE BODY (ATTACHED WHEN RIDING) */}
        {isMounted && (
          <group position={[0, -0.7, 0]}>
            {/* Horse Torso */}
            <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.7, 0.75, 1.5]} />
              <meshStandardMaterial color="#78350f" roughness={0.85} flatShading />
            </mesh>
            {/* Horse Legs */}
            {[[-0.3, -0.55], [0.3, -0.55], [-0.3, 0.55], [0.3, 0.55]].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.4, lz]} castShadow>
                <cylinderGeometry args={[0.06, 0.05, 0.8, 6]} />
                <meshStandardMaterial color="#1e293b" roughness={0.9} />
              </mesh>
            ))}
            {/* Horse Neck & Head */}
            <group position={[0, 1.1, 0.7]}>
              <mesh position={[0, 0.3, 0.2]} rotation={[-0.4, 0, 0]} castShadow>
                <boxGeometry args={[0.35, 0.7, 0.4]} />
                <meshStandardMaterial color="#78350f" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.55, 0.45]} rotation={[0.4, 0, 0]} castShadow>
                <boxGeometry args={[0.3, 0.3, 0.5]} />
                <meshStandardMaterial color="#78350f" roughness={0.85} />
              </mesh>
            </group>
            {/* Tail */}
            <mesh position={[0, 0.9, -0.8]} rotation={[-0.4, 0, 0]} castShadow>
              <cylinderGeometry args={[0.03, 0.06, 0.75, 4]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
            {/* Saddle */}
            <mesh position={[0, 1.25, 0]} castShadow>
              <boxGeometry args={[0.72, 0.12, 0.55]} />
              <meshStandardMaterial color="#451a03" roughness={0.7} />
            </mesh>
          </group>
        )}

        {/* Legs (Jeans) */}
        <mesh position={[-0.15, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.44, 6]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.44, 6]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.9} />
        </mesh>
        
        {/* Leather boots */}
        <mesh position={[-0.15, 0.04, 0.04]} rotation={[0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.26]} />
          <meshStandardMaterial color="#451a03" roughness={0.8} />
        </mesh>
        <mesh position={[0.15, 0.04, 0.04]} rotation={[0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.1, 0.26]} />
          <meshStandardMaterial color="#451a03" roughness={0.8} />
        </mesh>

        {/* Torso (Western Leather Vest & Shirt) */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.18, 0.5, 6]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} flatShading={true} />
        </mesh>
        <mesh position={[0, 0.65, 0.02]} castShadow>
          <boxGeometry args={[0.12, 0.45, 0.22]} />
          <meshStandardMaterial color="#fef08a" roughness={0.9} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshStandardMaterial color="#fbcfe8" roughness={0.6} />
        </mesh>

        {/* Cowboy Hat (Wide Brim + Crown) */}
        <group position={[0, 1.15, 0]} rotation={[0.08, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.02, 10]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.15, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 0.3, 8]} />
            <meshStandardMaterial color="#451a03" roughness={0.95} flatShading={true} />
          </mesh>
        </group>
      </group>

      {/* Floating Username / Mounted Prompt Label */}
      <Html position={[0, isMounted ? 2.3 : 1.6, 0]} center distanceFactor={8}>
        <div className="flex flex-col items-center gap-1 select-none">
          <div className="px-2 py-0.5 bg-slate-950/80 border border-amber-800 text-[9px] font-black uppercase tracking-wider text-amber-200 rounded whitespace-nowrap shadow">
            {isMounted ? '🐎 Mounted Cowboy' : (isLocal ? 'Cowboy (You)' : `Player ${id.substring(0, 4)}`)}
          </div>
          {isLocal && isMounted && (
            <div className="px-2 py-0.5 bg-red-950/90 border border-red-500 text-[9px] font-bold uppercase tracking-wider text-red-200 rounded whitespace-nowrap shadow animate-pulse">
              [E] DISMOUNT HORSE
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
