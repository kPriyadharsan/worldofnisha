import React from 'react';
import * as THREE from 'three';

/**
 * GlobalMasterAssets.jsx
 * Single Source of Truth Master Asset Library for all game regions.
 * Any update to geometry, materials, or collision here instantly propagates across all regions.
 */

// ---------------------------------------------------------
// 1. MASTER VEGETATION (Pine, Bamboo, Maple, Flowers)
// ---------------------------------------------------------

export function GlobalPineTree({ position, rotation = [0, 0, 0], scale = 1, needleColor = "#166534" }) {
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      {/* Master Trunk */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.5, 5.0, 6]} />
        <meshStandardMaterial color="#451a03" roughness={1.0} />
      </mesh>
      {/* Master Pine Needle Tiers */}
      <mesh position={[0, 4.5, 0]} castShadow>
        <coneGeometry args={[3.0, 2.5, 6]} rotation={[0, Math.PI / 3, 0]} />
        <meshStandardMaterial color={needleColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 6.0, 0]} castShadow>
        <coneGeometry args={[2.5, 2.0, 6]} rotation={[0, -Math.PI / 4, 0]} />
        <meshStandardMaterial color={needleColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 7.5, 0]} castShadow>
        <coneGeometry args={[1.5, 2.0, 6]} rotation={[0, Math.PI / 6, 0]} />
        <meshStandardMaterial color={needleColor} roughness={0.85} />
      </mesh>
    </group>
  );
}

export function GlobalBamboo({ position, rotation = [0, 0, 0], scale = 1, stalkColor = "#4ade80" }) {
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh position={[0, 4.0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 8.0, 6]} />
        <meshStandardMaterial color={stalkColor} roughness={0.8} />
      </mesh>
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={i} position={[0, 4.0 + i, 0]} rotation={[0, (Math.PI / 2) * i, 0.4]}>
          <planeGeometry args={[1.5, 0.5]} />
          <meshStandardMaterial color="#22c55e" side={THREE.DoubleSide} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export function GlobalJapaneseMaple({ position, rotation = [0, 0, 0], scale = 1, foliageColor = "#b91c1c" }) {
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 3.0]} />
        <meshStandardMaterial color="#292524" roughness={1.0} />
      </mesh>
      <mesh position={[0, 3.5, 0]} castShadow>
        <sphereGeometry args={[2.0, 6, 6]} />
        <meshStandardMaterial color={foliageColor} roughness={0.8} />
      </mesh>
    </group>
  );
}

export function GlobalFlowerField({ position, radius = 5, color = "#ef4444" }) {
  return (
    <group position={position}>
      {Array.from({ length: Math.floor(radius * 4) }).map((_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * radius;
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        return (
          <mesh key={i} position={[x, 0.2, z]} rotation={[0, Math.random() * Math.PI, 0]}>
            <planeGeometry args={[0.6, 0.6]} />
            <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={1.0} />
          </mesh>
        );
      })}
    </group>
  );
}

// ---------------------------------------------------------
// 2. MASTER PROPS (Bench, Stalls, Sacks, Fences)
// ---------------------------------------------------------

export function GlobalWoodenBench({ position, rotation = [0, 0, 0], woodColor = "#451a03" }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[2.5, 0.1, 0.6]} /><meshStandardMaterial color={woodColor} /></mesh>
      <mesh position={[-1.0, 0.2, 0]} castShadow><boxGeometry args={[0.1, 0.4, 0.4]} /><meshStandardMaterial color={woodColor} /></mesh>
      <mesh position={[1.0, 0.2, 0]} castShadow><boxGeometry args={[0.1, 0.4, 0.4]} /><meshStandardMaterial color={woodColor} /></mesh>
    </group>
  );
}

export function GlobalMarketStall({ position, rotation = [0, 0, 0], canopyColor = "#fbbf24" }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[3.0, 1.2, 1.5]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[0, 2.4, 0]} castShadow><boxGeometry args={[3.2, 0.1, 2.0]} rotation={[-0.2, 0, 0]} /><meshStandardMaterial color={canopyColor} /></mesh>
      <mesh position={[-1.4, 1.2, -0.6]} castShadow><cylinderGeometry args={[0.05, 0.05, 2.4]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[1.4, 1.2, -0.6]} castShadow><cylinderGeometry args={[0.05, 0.05, 2.4]} /><meshStandardMaterial color="#451a03" /></mesh>
    </group>
  );
}

export function GlobalRiceSack({ position, rotation = [0, 0, 0] }) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <boxGeometry args={[0.6, 0.8, 0.5]} />
      <meshStandardMaterial color="#d6d3d1" roughness={0.9} />
    </mesh>
  );
}

export function GlobalBambooFence({ position, rotation = [0, 0, 0], length = 6 }) {
  return (
    <group position={position} rotation={rotation}>
      {Array.from({ length: Math.floor(length / 0.5) }).map((_, i) => (
        <mesh key={i} position={[-length / 2 + (i * 0.5), 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.6]} />
          <meshStandardMaterial color="#fcd34d" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.2, 0.05]} castShadow><cylinderGeometry args={[0.03, 0.03, length]} rotation={[0, 0, Math.PI/2]} /><meshStandardMaterial color="#d97706" /></mesh>
      <mesh position={[0, 0.4, 0.05]} castShadow><cylinderGeometry args={[0.03, 0.03, length]} rotation={[0, 0, Math.PI/2]} /><meshStandardMaterial color="#d97706" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 3. MASTER WATER & BRIDGES (Boats, Piers, Bridges)
// ---------------------------------------------------------

export function GlobalFishingBoat({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow><boxGeometry args={[2.0, 0.8, 6.0]} /><meshStandardMaterial color="#7c2d12" roughness={0.9} /></mesh>
      <mesh position={[0, 1.6, -1.0]} castShadow><boxGeometry args={[1.8, 1.6, 2.0]} /><meshStandardMaterial color="#451a03" roughness={0.9} /></mesh>
      <mesh position={[0, 2.4, -1.0]} castShadow><boxGeometry args={[2.2, 0.1, 2.4]} /><meshStandardMaterial color="#d97706" roughness={1.0} /></mesh>
    </group>
  );
}

export function GlobalLakePier({ position, rotation = [0, 0, 0], length = 10 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.8, length / 2]} receiveShadow castShadow><boxGeometry args={[3.0, 0.2, length]} /><meshStandardMaterial color="#57534e" roughness={0.9} /></mesh>
      {Array.from({ length: Math.floor(length / 3) + 1 }).map((_, i) => (
        <group key={i} position={[0, 0, i * 3]}>
          <mesh position={[-1.2, 0.4, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 2.0]} /><meshStandardMaterial color="#292524" /></mesh>
          <mesh position={[1.2, 0.4, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 2.0]} /><meshStandardMaterial color="#292524" /></mesh>
        </group>
      ))}
    </group>
  );
}

import { VillageOneToVillageTwoBridge } from '../bridges';
export const GlobalWoodBridge = VillageOneToVillageTwoBridge;
