import React from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from './TerrainUtils';

// ============================================================================
// 1. JAPANESE DETACHED HOUSES (15+ VARIANTS)
// ============================================================================

// Nobi Family Home Archetype (Modest 2-story family house)
export function NobiHouse({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.2, 5.4]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 1.8, 5.2]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.05, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.8, 0.5, 4]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.5, 4.4]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.4, 0.8, 4]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
      </mesh>
      {/* Door Frame & Door */}
      <mesh position={[-1.6, 0.7, 2.62]} castShadow>
        <boxGeometry args={[1.15, 1.35, 0.12]} />
        <meshStandardMaterial color="#451a03" roughness={0.85} />
      </mesh>
      <mesh position={[-1.6, 0.7, 2.68]} castShadow>
        <boxGeometry args={[0.95, 1.15, 0.05]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      {/* Window Frame & Glass */}
      <mesh position={[1.2, 1.1, 2.60]} castShadow>
        <boxGeometry args={[1.75, 1.15, 0.1]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>
      <mesh position={[1.2, 1.1, 2.65]} castShadow>
        <boxGeometry args={[1.55, 0.95, 0.05]} />
        <meshStandardMaterial color="#7dd3fc" transparent opacity={0.4} roughness={0.05} metalness={0.9} />
      </mesh>
      <mesh position={[0, 2.55, 2.25]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.6, 0.15]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.45, 3.4]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.9, 0.15]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>
    </group>
  );
}

// Corner House (2-Story angled house with brick accents)
export function CornerHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.5, 2.0, 5.5]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 1.8, 4.8]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
      </mesh>
      <mesh position={[0, 4.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.8, 0.9, 4]} />
        <meshStandardMaterial color="#451a03" roughness={0.6} />
      </mesh>
      <mesh position={[2.2, 2.7, 2.0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.8, 1.8]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
    </group>
  );
}

// Narrow Urban House (Tall, tight lot residence)
export function NarrowUrbanHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 2.4, 6.0]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.0, 1.8, 5.6]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[3.6, 0.8, 4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
    </group>
  );
}

// Traditional Wood House (Cedar wood paneling & dark tile roof)
export function TraditionalWoodHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 1.8, 5.2]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.5, 4.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.5, 0.85, 4]} />
        <meshStandardMaterial color="#1c1917" roughness={0.5} />
      </mesh>
    </group>
  );
}

// Carport House (Ground floor integrated vehicle shelter)
export function CarportHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[-1.5, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1.8, 5.0]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 1.6, 4.8]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.8, 0.8, 4]} />
        <meshStandardMaterial color="#0f766e" roughness={0.6} />
      </mesh>
    </group>
  );
}

// Slope House (Built on stone retaining wall for Hill Road)
export function SlopeHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.8, 5.4]} />
        <meshStandardMaterial color="#64748b" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 1.6, 5.0]} />
        <meshStandardMaterial color="#fae8ff" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.5, 4.4]} />
        <meshStandardMaterial color="#fae8ff" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.4, 0.8, 4]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.6} />
      </mesh>
    </group>
  );
}

// One Story House (Japanese bungalow)
export function OneStoryHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 1.6, 4.8]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.6, 0.8, 4]} />
        <meshStandardMaterial color="#0284c7" roughness={0.65} />
      </mesh>
    </group>
  );
}

// Modern House (Flat boxy modern architecture)
export function ModernHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 2.0, 5.2]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 1.6, 4.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 2. LOCAL SHOPS (10 FAÇADE VARIANTS)
// ============================================================================

export function RamenShop({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 1.8, 4.5]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 1.5, 4.2]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.4, 0.7, 4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      {/* Red Noren Curtain & Lanterns */}
      <mesh position={[0, 1.7, 2.3]} castShadow>
        <boxGeometry args={[4.2, 0.4, 0.05]} />
        <meshStandardMaterial color="#b91c1c" />
      </mesh>
      {[-1.6, 1.6].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 1.6, 2.45]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 0.5, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export function ConbiniStore({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.5, 2.4, 5.5]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      {/* Illuminated Header Banner */}
      <mesh position={[0, 2.3, 2.8]} castShadow>
        <boxGeometry args={[7.3, 0.5, 0.1]} />
        <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 1.0, 2.78]}>
        <boxGeometry args={[6.5, 1.6, 0.05]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

export function BakeryShop({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 1.8, 4.5]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 1.5, 4.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.8, 2.5]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[5.4, 0.08, 0.8]} />
        <meshStandardMaterial color="#d97706" roughness={0.6} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 3. STREET PROPS & UTILITIES
// ============================================================================

export function StreetMirror({ position }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.04, 0.05, 2.8, 8]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.7, 0]} rotation={[0.3, 0, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.05, 16]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

export function JapaneseMailbox({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 0.9, 0.4]} />
        <meshStandardMaterial color="#dc2626" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.8, 0.21]} castShadow>
        <boxGeometry args={[0.3, 0.08, 0.04]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

export function GarbageStation({ position }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.45, 0.8]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.7} roughness={0.8} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 4. PARK & PLAYGROUND EQUIPMENT
// ============================================================================

export function PlaygroundSlide({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      {/* Platform & Steps */}
      <mesh position={[-0.8, 0.8, 0]} castShadow>
        <boxGeometry args={[0.6, 1.6, 0.6]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>
      {/* Slide Ramp */}
      <mesh position={[0.4, 0.5, 0]} rotation={[0, 0, -0.5]} castShadow>
        <boxGeometry args={[2.0, 0.08, 0.5]} />
        <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function SwingSet({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <boxGeometry args={[3.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
      {[-1.5, 1.5].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 0.6, 0]} rotation={[0, 0, idx === 0 ? 0.2 : -0.2]} castShadow>
          <boxGeometry args={[0.08, 1.4, 0.8]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
      ))}
      {[-0.6, 0.6].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 0.25, 0]} castShadow>
          <boxGeometry args={[0.4, 0.05, 0.2]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      ))}
    </group>
  );
}

export function SakuraTree({ position }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.25, 2.4, 8]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.6, 0]} castShadow>
        <dodecahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#f472b6" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

// ============================================================================
// 5. SCHOOL GYMNASIUM & LANDMARK STRUCTURES
// ============================================================================

export function SchoolGym({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[18.0, 5.4, 14.0]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      {/* Curved Roof */}
      <mesh position={[0, 5.8, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[7.2, 7.2, 18.2, 12, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function JapaneseSchool({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[28.0, 7.0, 12.0]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, 7.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[28.4, 0.4, 12.4]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.2, 6.1]} castShadow>
        <boxGeometry args={[4.5, 8.4, 0.4]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>
      <mesh position={[0, 7.2, 6.35]} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.1, 12]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={0.3} />
      </mesh>
      {[-10, -6, 6, 10].map((xOff, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[xOff, 2.2, 6.02]} castShadow>
            <boxGeometry args={[2.8, 1.8, 0.05]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} roughness={0.1} />
          </mesh>
          <mesh position={[xOff, 5.2, 6.02]} castShadow>
            <boxGeometry args={[2.8, 1.8, 0.05]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} roughness={0.1} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[0, 0.01, -16.0]} receiveShadow>
        <planeGeometry args={[32.0, 18.0]} />
        <meshStandardMaterial color="#d97706" roughness={0.95} />
      </mesh>
      <mesh position={[-12, 1.5, -16]} castShadow>
        <boxGeometry args={[0.1, 3.0, 0.1]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-12, 2.7, -15.6]} castShadow>
        <boxGeometry args={[0.8, 0.6, 0.05]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.75, 12.0]} castShadow receiveShadow>
        <boxGeometry args={[34.0, 1.5, 0.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.9, 12.0]} castShadow>
        <boxGeometry args={[4.5, 1.8, 0.3]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function VacantLot({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[16.0, 14.0]} />
        <meshStandardMaterial color="#d97706" roughness={0.99} />
      </mesh>
      <mesh position={[0, 0.45, -7.0]} castShadow>
        <boxGeometry args={[16.0, 0.9, 0.08]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>
      <mesh position={[-8.0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.08, 0.9, 14.0]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>
      <mesh position={[8.0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.08, 0.9, 14.0]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>
      <group position={[1.0, 0.0, 0.0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[-0.45, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 3.2, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.45, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 3.2, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.42, 3.2, 12]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.9} flatShading />
        </mesh>
      </group>
      {[-6.0, 6.0].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 0.05, -5.0]} castShadow>
          <dodecahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#22c55e" roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function Denpoubashira({ position }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.16, 7.0, 8]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 6.2, 0]} castShadow>
        <boxGeometry args={[1.4, 0.08, 0.08]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 5.4, 0]} castShadow>
        <boxGeometry args={[1.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0.22, 5.2, 0]} castShadow>
        <boxGeometry args={[0.3, 0.5, 0.3]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
      </mesh>
      {[-0.6, 0, 0.6].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 6.25, 0]}>
          <boxGeometry args={[0.04, 0.02, 12.0]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export function Jidouhanbaiki({ position, rotation = [0, 0, 0], color = '#b91c1c' }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 1.5, 0.6]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.95, 0.31]} castShadow>
        <boxGeometry args={[0.68, 0.8, 0.02]} />
        <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.95, 0.33]}>
        <boxGeometry args={[0.6, 0.6, 0.02]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
      <mesh position={[0, 0.25, 0.31]} castShadow>
        <boxGeometry args={[0.5, 0.3, 0.04]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export function JapaneseBicycle({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[-0.4, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0.4, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[0, 0, 0.3]} castShadow>
        <boxGeometry args={[0.8, 0.04, 0.04]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
      <mesh position={[-0.1, 0.55, 0]} castShadow>
        <boxGeometry args={[0.18, 0.06, 0.12]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export function JapaneseCanalPath({ startX, endX, zPos }) {
  const width = endX - startX;
  const midX = (startX + endX) / 2;
  return (
    <group position={[midX, 0, zPos]}>
      <mesh position={[0, -0.15, -1.6]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.7, 0.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.15, 1.6]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.7, 0.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 3.0]} />
        <meshStandardMaterial color="#0891b2" roughness={0.15} metalness={0.8} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

import { NerimaCanalBridge } from '../bridges';
export const JapaneseBridge = NerimaCanalBridge;

export function JapaneseHouse(props) {
  return <NobiHouse {...props} />;
}

export function JapaneseShop(props) {
  return <RamenShop {...props} />;
}

// ============================================================================
// 6. COMPLETE JAPANESE SUBURBAN NEIGHBORHOOD LAYOUT (15+ Houses across 8 Streets)
// ============================================================================

export function JapaneseSuburbanLayout() {
  const getGroundedY = (x, z) => getTerrainHeight(x, z);
  return (
    <group>
      {/* STREET 1 — MAIN ROAD */}
      <NobiHouse position={[55.0, getGroundedY(55.0, 78.0), 78.0]} rotation={[0, 0, 0]} />
      <CornerHouse position={[68.0, getGroundedY(68.0, 78.0), 78.0]} rotation={[0, 0, 0]} />
      <ConbiniStore position={[42.0, getGroundedY(42.0, 78.0), 78.0]} rotation={[0, 0, 0]} />
      <StreetMirror position={[50.0, getGroundedY(50.0, 74.0), 74.0]} />
      <JapaneseMailbox position={[60.0, getGroundedY(60.0, 74.0), 74.0]} />
      <GarbageStation position={[74.0, getGroundedY(74.0, 74.0), 74.0]} />

      {/* STREET 2 — HILL ROAD */}
      <SlopeHouse position={[98.0, getGroundedY(98.0, 110.0), 110.0]} rotation={[0, Math.PI / 4, 0]} />
      <CarportHouse position={[112.0, getGroundedY(112.0, 118.0), 118.0]} rotation={[0, Math.PI / 4, 0]} />
      <BalconyHouse position={[124.0, getGroundedY(124.0, 126.0), 126.0]} rotation={[0, Math.PI / 4, 0]} />
      <SakuraTree position={[92.0, getGroundedY(92.0, 108.0), 108.0]} />
      <SakuraTree position={[106.0, getGroundedY(106.0, 115.0), 115.0]} />

      {/* STREET 3 — SCHOOL STREET */}
      <JapaneseSchool position={[120.0, getGroundedY(120.0, 105.0), 105.0]} rotation={[0, -Math.PI / 2, 0]} />
      <SchoolGym position={[120.0, getGroundedY(120.0, 86.0), 86.0]} rotation={[0, -Math.PI / 2, 0]} />
      <StreetMirror position={[105.0, getGroundedY(105.0, 105.0), 105.0]} />

      {/* STREET 4 — NARROW HOUSE LANE */}
      <NarrowUrbanHouse position={[82.0, getGroundedY(82.0, 85.0), 85.0]} rotation={[0, Math.PI / 2, 0]} />
      <TraditionalWoodHouse position={[82.0, getGroundedY(82.0, 95.0), 95.0]} rotation={[0, Math.PI / 2, 0]} />
      <OneStoryHouse position={[88.0, getGroundedY(88.0, 90.0), 90.0]} rotation={[0, -Math.PI / 2, 0]} />
      <ModernHouse position={[88.0, getGroundedY(88.0, 100.0), 100.0]} rotation={[0, -Math.PI / 2, 0]} />

      {/* STREET 5 — LOCAL SHOPPING STREET */}
      <RamenShop position={[110.0, getGroundedY(110.0, 82.0), 82.0]} rotation={[0, 0, 0]} />
      <BakeryShop position={[118.0, getGroundedY(118.0, 82.0), 82.0]} rotation={[0, 0, 0]} />

      {/* STREET 6 — RIVER CANAL STREET */}
      <JapaneseCanalPath startX={65} endX={150} zPos={70} />
      <JapaneseBridge position={[90.0, getGroundedY(90.0, 70.0), 70.0]} rotation={[0, 0, 0]} />
      <JapaneseBridge position={[125.0, getGroundedY(125.0, 70.0), 70.0]} rotation={[0, 0, 0]} />

      {/* STREET 7 — PARK & VACANT LOT STREET */}
      <VacantLot position={[100.0, getGroundedY(100.0, 88.0), 88.0]} rotation={[0, 0, 0]} />
      {/* Playground Local Park */}
      <group position={[85.0, getGroundedY(85.0, 76.0), 76.0]}>
        <PlaygroundSlide position={[-1.5, 0, 0]} />
        <SwingSet position={[1.5, 0, 0]} />
        <SakuraTree position={[0, 0, 2.0]} />
      </group>

      {/* STREET 8 — OUTER RESIDENTIAL ROAD */}
      <NobiHouse position={[138.0, getGroundedY(138.0, 95.0), 95.0]} rotation={[0, -Math.PI / 2, 0]} />
      <TraditionalWoodHouse position={[138.0, getGroundedY(138.0, 115.0), 115.0]} rotation={[0, -Math.PI / 2, 0]} />

      {/* ==================================================
          BOXY BLOCK STREET GRID LOOP (Surrounding all 8 streets)
          ================================================== */}
      {/* South Boxy Street (z = 65, x in [65, 145]) */}
      <JapaneseStreetBlock position={[105.0, getGroundedY(105.0, 65.0), 65.0]} rotation={[0, Math.PI / 2, 0]} length={80} width={3.6} />
      
      {/* East Boxy Street (x = 145, z in [65, 135]) */}
      <JapaneseStreetBlock position={[145.0, getGroundedY(145.0, 100.0), 100.0]} rotation={[0, 0, 0]} length={70} width={3.6} />
      
      {/* North Boxy Street (z = 135, x in [65, 145]) */}
      <JapaneseStreetBlock position={[105.0, getGroundedY(105.0, 135.0), 135.0]} rotation={[0, Math.PI / 2, 0]} length={80} width={3.6} />
      
      {/* West Boxy Street (x = 65, z in [65, 135]) */}
      <JapaneseStreetBlock position={[65.0, getGroundedY(65.0, 100.0), 100.0]} rotation={[0, 0, 0]} length={70} width={3.6} />

      {/* Boxy Intersection Crosswalks */}
      <JapaneseCrosswalk position={[65.0, getGroundedY(65.0, 65.0), 65.0]} />
      <JapaneseCrosswalk position={[145.0, getGroundedY(145.0, 65.0), 65.0]} />
      <JapaneseCrosswalk position={[145.0, getGroundedY(145.0, 135.0), 135.0]} />
      <JapaneseCrosswalk position={[65.0, getGroundedY(65.0, 135.0), 135.0]} />
    </group>
  );
}

export function JapaneseStreetBlock({ position, rotation = [0, 0, 0], length = 10, width = 3.2 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[-width / 2 + 0.1, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, length]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[width / 2 - 0.1, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.08, length]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[-width / 2 - 0.15, 0.01, 0]}>
        <boxGeometry args={[0.3, 0.05, length]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
      <mesh position={[width / 2 + 0.15, 0.01, 0]}>
        <boxGeometry args={[0.3, 0.05, length]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function JapaneseCrosswalk({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.0, 4.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.4, 3.2]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

export function JapaneseCorner({ position, rotation = [0, 0, 0], width = 3.6 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, width]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      <mesh position={[-width / 2 - 0.15, 0.01, -0.15]}>
        <boxGeometry args={[0.3, 0.05, width + 0.3]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
      <mesh position={[-0.15, 0.01, -width / 2 - 0.15]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.3, 0.05, width + 0.3]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function JapaneseSidewalkTile({ position, rotation = [0, 0, 0], size = [1.5, 0.06, 1.5] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
    </group>
  );
}

// Helper BalconyHouse definition used in Hill Road
export function BalconyHouse({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.8, 1.8, 5.0]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 1.5, 4.4]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[5.0, 0.8, 4]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.6} />
      </mesh>
    </group>
  );
}
