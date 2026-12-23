import React, { useState } from 'react';
import * as THREE from 'three';

// ---------------------------------------------------------
// 1. MODULAR ENTERABLE OMI VILLAGE HOUSES
// ---------------------------------------------------------

export function TsuVillageHouse({ position, rotation = [0, 0, 0], variant = 1 }) {
  const [isOpen, setIsOpen] = useState(false);

  const isLarge = variant > 8;
  const width = isLarge ? 10.0 : 7.2;
  const depth = isLarge ? 8.0 : 5.2;
  const height = isLarge ? 3.5 : 3.0;

  return (
    <group position={position} rotation={rotation}>
      {/* Raised Wooden Foundation Platform */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.6, 0.8, depth + 0.6]} />
        <meshStandardMaterial color="#57534e" roughness={0.9} />
      </mesh>

      {/* Interior Tatami Floor (Raised to prevent terrain clipping) */}
      <mesh position={[0, 0.82, 0]} receiveShadow>
        <boxGeometry args={[width - 0.4, 0.05, depth - 0.4]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.8} />
      </mesh>

      {/* Warm Interior Lighting */}
      <pointLight position={[0, height - 0.5, 0]} intensity={1.5} color="#fef08a" distance={8} />

      {/* Hollow Wall Perimeter */}
      {/* Back Wall */}
      <mesh position={[0, height / 2 + 0.8, -depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.2]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.8} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-width / 2, height / 2 + 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, height, depth]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.8} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[width / 2, height / 2 + 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, height, depth]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.8} />
      </mesh>

      {/* Front Wall Frame with Clean Central Doorway Opening */}
      <mesh position={[-width / 4 - 0.6, height / 2 + 0.8, depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width / 2 - 1.2, height, 0.2]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.8} />
      </mesh>
      <mesh position={[width / 4 + 0.6, height / 2 + 0.8, depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width / 2 - 1.2, height, 0.2]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.8} />
      </mesh>

      {/* Interactive Sliding Shoji Door (Mounted cleanly in front wall gap) */}
      <group 
        position={[isOpen ? 1.8 : 0, 0.85 + (height * 0.7) / 2, depth / 2 + 0.05]}
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
      >
        <mesh castShadow>
          <boxGeometry args={[2.2, height * 0.7, 0.08]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} emissive="#f8fafc" emissiveIntensity={0.05} />
        </mesh>
      </group>

      {/* Roof System */}
      <mesh position={[0, height + 2.2, 0]} castShadow>
        <coneGeometry args={[Math.max(width, depth) / 1.2, 3.2, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#3f3f46" roughness={1.0} flatShading />
      </mesh>
    </group>
  );
}

export function TsuFarmShed({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Wooden Frame */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.8, 3.2]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Interior Plank Floor */}
      <mesh position={[0, 0.82, 0]} receiveShadow>
        <boxGeometry args={[3.8, 0.05, 2.8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Back & Side Walls */}
      <mesh position={[0, 2.3, -1.5]} castShadow><boxGeometry args={[4.0, 3.0, 0.2]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[-1.9, 2.3, 0]} castShadow><boxGeometry args={[0.2, 3.0, 3.0]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[1.9, 2.3, 0]} castShadow><boxGeometry args={[0.2, 3.0, 3.0]} /><meshStandardMaterial color="#451a03" /></mesh>
      {/* Roof */}
      <mesh position={[0, 4.2, 0]} castShadow>
        <coneGeometry args={[3.5, 2.5, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#52525b" roughness={1.0} flatShading />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 2. HERO SAKAI ESTATE MAIN HOUSE
// ---------------------------------------------------------

export function TsuSakaiMainHouse({ position, rotation = [0, 0, 0] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <group position={position} rotation={rotation}>
      {/* Raised Stone & Timber Foundation */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[22.0, 1.2, 16.0]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>

      {/* Interior Tatami Floor */}
      <mesh position={[0, 1.22, 0]} receiveShadow>
        <boxGeometry args={[21.0, 0.05, 15.0]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.8} />
      </mesh>

      {/* Interior Warm Ambient Point Light */}
      <pointLight position={[0, 4.0, 0]} intensity={2.5} color="#fef08a" distance={15} />

      {/* Interior Furniture: Katana Rack & Dining Table */}
      <group position={[0, 1.25, -5.0]}>
        <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[1.8, 1.0, 0.3]} /><meshStandardMaterial color="#451a03" /></mesh>
        <mesh position={[0, 0.9, 0.1]} rotation={[0, 0, -0.2]} castShadow><boxGeometry args={[0.04, 1.2, 0.08]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} /></mesh>
      </group>

      {/* Hollow Perimeter Walls */}
      <mesh position={[0, 3.6, -7.9]} castShadow receiveShadow><boxGeometry args={[20.0, 4.8, 0.2]} /><meshStandardMaterial color="#7c2d12" /></mesh>
      <mesh position={[-9.9, 3.6, 0]} castShadow receiveShadow><boxGeometry args={[0.2, 4.8, 16.0]} /><meshStandardMaterial color="#7c2d12" /></mesh>
      <mesh position={[9.9, 3.6, 0]} castShadow receiveShadow><boxGeometry args={[0.2, 4.8, 16.0]} /><meshStandardMaterial color="#7c2d12" /></mesh>

      {/* Front Wall Frame with Clean Central Entrance Opening (6m wide entrance) */}
      <mesh position={[-6.75, 3.6, 7.9]} castShadow receiveShadow><boxGeometry args={[6.5, 4.8, 0.2]} /><meshStandardMaterial color="#7c2d12" /></mesh>
      <mesh position={[6.75, 3.6, 7.9]} castShadow receiveShadow><boxGeometry args={[6.5, 4.8, 0.2]} /><meshStandardMaterial color="#7c2d12" /></mesh>

      {/* Interactive Sliding Grand Door (Mounted in 6m entrance gap) */}
      <group 
        position={[isOpen ? 3.5 : 0, 3.0, 8.0]}
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
      >
        <mesh castShadow>
          <boxGeometry args={[5.8, 3.6, 0.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} emissive="#f8fafc" emissiveIntensity={0.08} />
        </mesh>
      </group>

      {/* Upper Roof Tiers */}
      <mesh position={[0, 6.8, 0]} castShadow><boxGeometry args={[24.0, 1.6, 18.0]} /><meshStandardMaterial color="#1e293b" roughness={0.6} /></mesh>
      <mesh position={[0, 7.8, 0]} castShadow><coneGeometry args={[14.0, 4.5, 4]} rotation={[0, Math.PI / 4, 0]} /><meshStandardMaterial color="#1e293b" roughness={0.6} /></mesh>
    </group>
  );
}

export function TsuEstateGate({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Massive Wooden Pillars */}
      <mesh position={[-4.0, 4.0, 0]} castShadow><boxGeometry args={[1.2, 8.0, 1.2]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[4.0, 4.0, 0]} castShadow><boxGeometry args={[1.2, 8.0, 1.2]} /><meshStandardMaterial color="#451a03" /></mesh>
      {/* Heavy Wooden Doors (Open) */}
      <mesh position={[-2.2, 3.5, 1.5]} rotation={[0, Math.PI / 3, 0]} castShadow><boxGeometry args={[3.8, 7.0, 0.4]} /><meshStandardMaterial color="#292524" /></mesh>
      <mesh position={[2.2, 3.5, 1.5]} rotation={[0, -Math.PI / 3, 0]} castShadow><boxGeometry args={[3.8, 7.0, 0.4]} /><meshStandardMaterial color="#292524" /></mesh>
      {/* Ornate Tiled Roof */}
      <mesh position={[0, 8.5, 0]} castShadow><boxGeometry args={[12.0, 1.0, 4.0]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[0, 9.5, 0]} castShadow><coneGeometry args={[7.0, 2.0, 4]} rotation={[0, Math.PI / 4, 0]} /><meshStandardMaterial color="#1e293b" /></mesh>
    </group>
  );
}

export function TsuEstateWall({ position, rotation = [0, 0, 0], length = 20 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow><boxGeometry args={[length, 2.0, 1.0]} /><meshStandardMaterial color="#78716c" /></mesh>
      <mesh position={[0, 3.0, 0]} castShadow receiveShadow><boxGeometry args={[length, 2.0, 0.8]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      <mesh position={[0, 4.2, 0]} castShadow receiveShadow><boxGeometry args={[length + 0.5, 0.4, 1.4]} /><meshStandardMaterial color="#1e293b" /></mesh>
    </group>
  );
}

export function TsuTrainingDojo({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Open wooden platform */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow><boxGeometry args={[14.0, 0.8, 14.0]} /><meshStandardMaterial color="#57534e" /></mesh>
      {/* Corner Pillars */}
      {[[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5], [6.5, 6.5]].map(([x, z], i) => (
        <mesh key={i} position={[x, 3.0, z]} castShadow><cylinderGeometry args={[0.2, 0.2, 5.2]} /><meshStandardMaterial color="#451a03" /></mesh>
      ))}
      {/* Canopy Roof */}
      <mesh position={[0, 5.8, 0]} castShadow><boxGeometry args={[15.0, 0.4, 15.0]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[0, 7.0, 0]} castShadow><coneGeometry args={[10.5, 2.5, 4]} rotation={[0, Math.PI / 4, 0]} /><meshStandardMaterial color="#1e293b" /></mesh>
      
      {/* Straw Targets */}
      {[[-4, -4], [0, -4], [4, -4]].map(([x, z], i) => (
        <group key={`target_${i}`} position={[x, 1.5, z]}>
          <mesh position={[0, 0, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 2.0]} /><meshStandardMaterial color="#292524" /></mesh>
          <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.3, 0.3, 1.2]} /><meshStandardMaterial color="#fef08a" roughness={1.0} /></mesh>
        </group>
      ))}
      {/* Weapon Rack */}
      <mesh position={[-5, 1.5, 4]} rotation={[0, Math.PI/2, 0]} castShadow><boxGeometry args={[3.0, 1.5, 0.4]} /><meshStandardMaterial color="#451a03" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 3. SHRINES & GATES
// ---------------------------------------------------------

export function TsuToriiGate({ position, rotation = [0, 0, 0], scale = 1 }) {
  return (
    <group position={position} rotation={rotation} scale={[scale, scale, scale]}>
      <mesh position={[-3.0, 4.0, 0]} castShadow><cylinderGeometry args={[0.4, 0.4, 8.0]} /><meshStandardMaterial color="#b91c1c" /></mesh>
      <mesh position={[3.0, 4.0, 0]} castShadow><cylinderGeometry args={[0.4, 0.4, 8.0]} /><meshStandardMaterial color="#b91c1c" /></mesh>
      <mesh position={[0, 5.5, 0]} castShadow><boxGeometry args={[7.0, 0.4, 0.4]} /><meshStandardMaterial color="#b91c1c" /></mesh>
      <mesh position={[0, 7.5, 0]} castShadow><boxGeometry args={[9.0, 0.6, 0.6]} /><meshStandardMaterial color="#111827" /></mesh>
      <mesh position={[0, 7.8, 0]} castShadow><boxGeometry args={[9.4, 0.2, 0.8]} /><meshStandardMaterial color="#111827" /></mesh>
    </group>
  );
}

export function TsuInariShrine({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[3.0, 0.8, 3.0]} /><meshStandardMaterial color="#78716c" /></mesh>
      <mesh position={[0, 1.8, 0]} castShadow><boxGeometry args={[2.0, 2.0, 2.0]} /><meshStandardMaterial color="#7c2d12" /></mesh>
      <mesh position={[0, 3.4, 0]} castShadow><coneGeometry args={[2.5, 1.8, 4]} rotation={[0, Math.PI / 4, 0]} /><meshStandardMaterial color="#111827" /></mesh>
      <mesh position={[-1.2, 1.2, 1.2]} castShadow><boxGeometry args={[0.5, 0.8, 0.5]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
      <mesh position={[-1.2, 1.7, 1.3]} castShadow><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
      <mesh position={[1.2, 1.2, 1.2]} castShadow><boxGeometry args={[0.5, 0.8, 0.5]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
      <mesh position={[1.2, 1.7, 1.3]} castShadow><boxGeometry args={[0.4, 0.4, 0.4]} /><meshStandardMaterial color="#d6d3d1" /></mesh>
    </group>
  );
}

export function TsuCemeteryGrave({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[1.2, 0.2, 1.2]} /><meshStandardMaterial color="#57534e" /></mesh>
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.8, 0.6, 0.8]} /><meshStandardMaterial color="#78716c" /></mesh>
      <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[0.5, 0.8, 0.5]} /><meshStandardMaterial color="#57534e" /></mesh>
      <mesh position={[0, 1.7, 0]} castShadow><coneGeometry args={[0.4, 0.3, 4]} rotation={[0, Math.PI/4, 0]} /><meshStandardMaterial color="#44403c" /></mesh>
    </group>
  );
}
