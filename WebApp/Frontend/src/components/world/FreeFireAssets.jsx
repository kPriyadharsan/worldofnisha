import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PalmTree, PineTree } from './Vegetation';
import { Rock } from './Rocks';

// 1. Tall Sniper Watchtower
export function FFWatchtower({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 4 Wooden Support Stilts */}
      <mesh position={[-0.6, 1.4, -0.6]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 2.8, 5]} />
        <meshStandardMaterial color="#4a3525" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.6, 1.4, -0.6]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 2.8, 5]} />
        <meshStandardMaterial color="#4a3525" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[-0.6, 1.4, 0.6]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 2.8, 5]} />
        <meshStandardMaterial color="#4a3525" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.6, 1.4, 0.6]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 2.8, 5]} />
        <meshStandardMaterial color="#4a3525" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Cross Bracing Supports */}
      <mesh position={[0, 1.4, -0.6]} rotation={[0, 0, 0.8]} castShadow>
        <boxGeometry args={[1.6, 0.06, 0.04]} />
        <meshStandardMaterial color="#3b2b1e" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.4, 0.6]} rotation={[0, 0, -0.8]} castShadow>
        <boxGeometry args={[1.6, 0.06, 0.04]} />
        <meshStandardMaterial color="#3b2b1e" roughness={0.95} />
      </mesh>

      {/* Main Elevated Platform Cabin */}
      {/* Floor Deck */}
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.1, 1.8]} />
        <meshStandardMaterial color="#334155" roughness={0.8} flatShading={true} />
      </mesh>

      {/* Cabin Support Pillars */}
      <mesh position={[-0.85, 3.4, -0.85]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} />
      </mesh>
      <mesh position={[0.85, 3.4, -0.85]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} />
      </mesh>
      <mesh position={[-0.85, 3.4, 0.85]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} />
      </mesh>
      <mesh position={[0.85, 3.4, 0.85]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 4]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} />
      </mesh>

      {/* Cabin Half-height Metal Walls / Guardrails */}
      <mesh position={[0, 3.15, -0.85]} castShadow>
        <boxGeometry args={[1.65, 0.6, 0.04]} />
        <meshStandardMaterial color="#475569" roughness={0.7} metalness={0.4} flatShading={true} />
      </mesh>
      <mesh position={[0, 3.15, 0.85]} castShadow>
        <boxGeometry args={[1.65, 0.6, 0.04]} />
        <meshStandardMaterial color="#475569" roughness={0.7} metalness={0.4} flatShading={true} />
      </mesh>
      <mesh position={[-0.85, 3.15, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[1.65, 0.6, 0.04]} />
        <meshStandardMaterial color="#475569" roughness={0.7} metalness={0.4} flatShading={true} />
      </mesh>
      {/* Front wall has gap for ladder entry */}
      <mesh position={[0.6, 3.15, 0.85]} castShadow>
        <boxGeometry args={[0.5, 0.6, 0.04]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>

      {/* Slanted Shingled Roof */}
      <mesh position={[0, 4.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.5, 0.6, 4]} />
        <meshStandardMaterial color="#991b1b" roughness={0.8} flatShading={true} />
      </mesh>

      {/* Access Ladder */}
      <group position={[0.6, 1.4, 0.95]} rotation={[0.15, 0, 0]}>
        {/* Rails */}
        <mesh position={[-0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 3.0, 0.04]} />
          <meshStandardMaterial color="#3b2b1e" />
        </mesh>
        <mesh position={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 3.0, 0.04]} />
          <meshStandardMaterial color="#3b2b1e" />
        </mesh>
        {/* Rungs */}
        {Array.from({ length: 8 }).map((_, idx) => (
          <mesh key={idx} position={[0, -1.3 + idx * 0.38, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.015, 0.3, 4]} rotation={[0, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// Sub-component for Airdrop rising smoke animation
function AirdropSmoke() {
  const smokeRef = useRef();
  
  useFrame((state) => {
    if (smokeRef.current) {
      const time = state.clock.getElapsedTime();
      smokeRef.current.rotation.y = time * 0.3;
      smokeRef.current.position.y = 1.0 + Math.sin(time * 2.0) * 0.03;
    }
  });

  return (
    <group ref={smokeRef}>
      {/* Flare Base Light Cylinder */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.15, 5]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={6.0} />
      </mesh>
      {/* Stack of semi-transparent rising smoke cylinders */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.22, 0.1, 4.0, 6, 1, true]} />
        <meshStandardMaterial color="#ef4444" transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 5.5, 0]}>
        <cylinderGeometry args={[0.45, 0.22, 4.2, 6, 1, true]} />
        <meshStandardMaterial color="#f87171" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 8.5, 0]}>
        <cylinderGeometry args={[0.65, 0.45, 4.2, 6, 1, true]} />
        <meshStandardMaterial color="#fca5a5" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// 2. Military Airdrop Loot Crate with glowing signal flare smoke
export function FFAirdrop({ position, rotation = [0, 0, 0], scale = [1, 1, 1], hasSmoke = true }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Red Crate Base */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.8, 0.9]} />
        <meshStandardMaterial color="#dc2626" roughness={0.65} metalness={0.1} flatShading={true} />
      </mesh>

      {/* Blue Canvas Tarp Cover */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.2, 0.95]} />
        <meshStandardMaterial color="#2563eb" roughness={0.8} flatShading={true} />
      </mesh>
      {/* Tarp Side Flaps (flapping down slightly) */}
      <mesh position={[0, 0.58, 0.485]} castShadow>
        <boxGeometry args={[0.85, 0.14, 0.02]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.58, -0.485]} castShadow>
        <boxGeometry args={[0.85, 0.14, 0.02]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
      </mesh>
      <mesh position={[0.485, 0.58, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[0.85, 0.14, 0.02]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
      </mesh>
      <mesh position={[-0.485, 0.58, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[0.85, 0.14, 0.02]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
      </mesh>

      {/* Yellow Strap Bands */}
      {/* Vertical strap X-axis */}
      <mesh position={[0.22, 0.4, 0]} castShadow>
        <boxGeometry args={[0.06, 0.84, 0.93]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[-0.22, 0.4, 0]} castShadow>
        <boxGeometry args={[0.06, 0.84, 0.93]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      {/* Vertical strap Z-axis */}
      <mesh position={[0, 0.4, 0.22]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[0.06, 0.84, 0.93]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.4, -0.22]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[0.06, 0.84, 0.93]} />
        <meshStandardMaterial color="#eab308" roughness={0.6} />
      </mesh>

      {/* Animated Smoke Flare */}
      {hasSmoke && <AirdropSmoke />}
    </group>
  );
}

// 3. Large Enhanced Military Hangar / Factory Building
export function FFFactory({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color = '#475569', hasSmokeStack = true }) {
  const smokePuffs = useRef([]);
  
  useFrame((state) => {
    if (hasSmokeStack) {
      const time = state.clock.getElapsedTime();
      smokePuffs.current.forEach((puff, idx) => {
        if (puff) {
          puff.position.y = 4.4 + ((time * 0.5 + idx * 0.4) % 1.2);
          const s = 0.2 + (puff.position.y - 4.4) * 0.15;
          puff.scale.set(s, s, s);
        }
      });
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Concrete Base Platform */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.5, 0.2, 10.0]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Steel Side Pillars */}
      {[-4.5, -1.5, 1.5, 4.5].map((zVal, idx) => (
        <group key={idx}>
          <mesh position={[-3.6, 1.8, zVal]} castShadow>
            <boxGeometry args={[0.15, 3.4, 0.15]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[3.6, 1.8, zVal]} castShadow>
            <boxGeometry args={[0.15, 3.4, 0.15]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Corrugated Outer Side Walls */}
      <mesh position={[-3.65, 1.8, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 3.2, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.7} flatShading={true} />
      </mesh>
      <mesh position={[3.65, 1.8, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 3.2, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.7} flatShading={true} />
      </mesh>

      {/* Slanted Industrial Roof */}
      <mesh position={[-1.9, 4.05, 0]} rotation={[0, 0, 0.38]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.06, 10.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} flatShading={true} />
      </mesh>
      <mesh position={[1.9, 4.05, 0]} rotation={[0, 0, -0.38]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.06, 10.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} flatShading={true} />
      </mesh>

      {/* Gable Triangle Ends */}
      <mesh position={[0, 3.8, -4.95]} castShadow>
        <coneGeometry args={[3.8, 0.9, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 3.8, 4.95]} castShadow>
        <coneGeometry args={[3.8, 0.9, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      {/* ENHANCEMENTS: Industrial chimneys & steam vents */}
      {hasSmokeStack && (
        <group position={[-2.8, 0, -3.5]}>
          {/* Concrete / Metal Chimney Stack */}
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.35, 4.2, 6]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 4.35, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.15, 6]} />
            <meshStandardMaterial color="#991b1b" metalness={0.7} />
          </mesh>
          {/* Smoke puffs */}
          {Array.from({ length: 3 }).map((_, idx) => (
            <mesh key={idx} ref={(el) => (smokePuffs.current[idx] = el)} position={[0, 4.4, 0]}>
              <sphereGeometry args={[0.4, 4, 4]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.35} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}

      {/* Side Catwalk / Raised stairs for vertical combat cover */}
      <group position={[3.8, 0.1, -1.0]}>
        {/* Metal catwalk floor */}
        <mesh position={[0.2, 1.8, 0]} castShadow>
          <boxGeometry args={[0.6, 0.05, 3.5]} />
          <meshStandardMaterial color="#1f2937" roughness={0.8} />
        </mesh>
        {/* Railing */}
        <mesh position={[0.5, 2.2, 0]}>
          <boxGeometry args={[0.02, 0.8, 3.5]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.8} />
        </mesh>
        {/* Access stairs */}
        <mesh position={[0.2, 0.9, -2.15]} rotation={[0.7, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.05, 2.6]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>
    </group>
  );
}

// 4. Shipping Container
export function FFContainer({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color = '#b91c1c' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Container Box */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.2, 3.2]} />
        <meshStandardMaterial color={color} roughness={0.65} flatShading={true} />
      </mesh>

      {/* Reinforcing corner edge columns */}
      <mesh position={[-0.76, 0.6, -1.61]} castShadow>
        <boxGeometry args={[0.08, 1.22, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>
      <mesh position={[0.76, 0.6, -1.61]} castShadow>
        <boxGeometry args={[0.08, 1.22, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>
      <mesh position={[-0.76, 0.6, 1.61]} castShadow>
        <boxGeometry args={[0.08, 1.22, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>
      <mesh position={[0.76, 0.6, 1.61]} castShadow>
        <boxGeometry args={[0.08, 1.22, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>

      {/* Corrugation Side Ribs */}
      {[-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2].map((zVal, idx) => (
        <group key={idx}>
          <mesh position={[-0.76, 0.6, zVal]}>
            <boxGeometry args={[0.03, 1.15, 0.12]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
          <mesh position={[0.76, 0.6, zVal]}>
            <boxGeometry args={[0.03, 1.15, 0.12]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Back end doors framing bar */}
      <mesh position={[0, 0.6, 1.605]} castShadow>
        <boxGeometry args={[1.3, 1.1, 0.02]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Locking bars */}
      <mesh position={[-0.2, 0.6, 1.615]}>
        <cylinderGeometry args={[0.015, 0.015, 0.9, 4]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
      </mesh>
      <mesh position={[0.2, 0.6, 1.615]}>
        <cylinderGeometry args={[0.015, 0.015, 0.9, 4]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
      </mesh>
    </group>
  );
}

// 5. Wedge-Shaped Military Tent
export function FFMilitaryTent({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[-0.7, 0.72, 0]} rotation={[0, 0, 0.75]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.04, 2.0]} />
        <meshStandardMaterial color="#1b4332" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.7, 0.72, 0]} rotation={[0, 0, -0.75]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.04, 2.0]} />
        <meshStandardMaterial color="#1b4332" roughness={0.95} flatShading={true} />
      </mesh>

      <mesh position={[0, 0.65, -0.9]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.3, 5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.65, 0.9]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 1.3, 5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>

      <mesh position={[0, 0.6, -0.98]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[1.1, 1.3, 3]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.95} />
      </mesh>
    </group>
  );
}

// 6. Sandbag Defense Wall / Barricade
export function FFSandbags({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[-0.45, 0.1, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.25, 0]} scale={[1.4, 0.7, 1.0]} />
        <meshStandardMaterial color="#d9c3b0" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.25, 0]} scale={[1.4, 0.7, 1.0]} />
        <meshStandardMaterial color="#cfb9a5" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.45, 0.1, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.25, 0]} scale={[1.4, 0.7, 1.0]} />
        <meshStandardMaterial color="#d9c3b0" roughness={0.9} flatShading={true} />
      </mesh>

      <mesh position={[-0.22, 0.22, -0.02]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.25, 0]} scale={[1.35, 0.7, 0.95]} />
        <meshStandardMaterial color="#cfb9a5" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.22, 0.22, -0.02]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.25, 0]} scale={[1.35, 0.7, 0.95]} />
        <meshStandardMaterial color="#d9c3b0" roughness={0.9} flatShading={true} />
      </mesh>

      <mesh position={[0, 0.32, -0.03]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} scale={[1.3, 0.65, 0.9]} />
        <meshStandardMaterial color="#cfb9a5" roughness={0.95} flatShading={true} />
      </mesh>
    </group>
  );
}

// 7. Stylized Low-Poly Military Jeep
export function FFMilitaryJeep({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.2, 2.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.6} />
      </mesh>

      <mesh position={[0, 0.55, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.35, 1.1]} />
        <meshStandardMaterial color="#31572c" roughness={0.85} flatShading={true} />
      </mesh>
      <mesh position={[0, 0.5, 0.6]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.3, 0.7]} />
        <meshStandardMaterial color="#31572c" roughness={0.85} flatShading={true} />
      </mesh>

      <mesh position={[-0.6, 0.24, 0.6]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.25, 8]} />
        <meshStandardMaterial color="#121212" roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0.24, 0.6]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.25, 8]} />
        <meshStandardMaterial color="#121212" roughness={0.9} />
      </mesh>
      <mesh position={[-0.6, 0.24, -0.6]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.25, 8]} />
        <meshStandardMaterial color="#121212" roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0.24, -0.6]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.25, 8]} />
        <meshStandardMaterial color="#121212" roughness={0.9} />
      </mesh>

      <mesh position={[0.5, 0.95, -0.45]} rotation={[0.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 4]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      <mesh position={[-0.5, 0.95, -0.45]} rotation={[0.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 4]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.34, -0.42]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 4]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>

      <mesh position={[0, 0.82, 0.26]} rotation={[-0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.9, 0.35, 0.03]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} roughness={0.15} />
      </mesh>

      <mesh position={[-0.32, 0.52, 0.96]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 6]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.5} />
      </mesh>
      <mesh position={[0.32, 0.52, 0.96]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.02, 6]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={2.5} />
      </mesh>

      <mesh position={[0, 0.6, -0.92]} rotation={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.16, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#1c1917" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 8. NEW: Large Shipyard Gantry Crane
export function FFShipyardCrane({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color = '#ea580c' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Left A-frame Leg */}
      <mesh position={[-0.9, 1.8, 0]} rotation={[0, 0, -0.15]} castShadow>
        <boxGeometry args={[0.18, 3.7, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[-0.9, 1.8, -0.6]} rotation={[0.15, 0, -0.15]} castShadow>
        <boxGeometry args={[0.08, 3.7, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-0.9, 1.8, 0.6]} rotation={[-0.15, 0, -0.15]} castShadow>
        <boxGeometry args={[0.08, 3.7, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Right A-frame Leg */}
      <mesh position={[0.9, 1.8, 0]} rotation={[0, 0, 0.15]} castShadow>
        <boxGeometry args={[0.18, 3.7, 0.22]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0.9, 1.8, -0.6]} rotation={[0.15, 0, 0.15]} castShadow>
        <boxGeometry args={[0.08, 3.7, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.9, 1.8, 0.6]} rotation={[-0.15, 0, 0.15]} castShadow>
        <boxGeometry args={[0.08, 3.7, 0.08]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Horizontal Top Boom Truss */}
      <mesh position={[0, 3.65, 0.4]} castShadow>
        <boxGeometry args={[0.4, 0.35, 4.4]} />
        <meshStandardMaterial color={color} roughness={0.55} flatShading={true} />
      </mesh>
      <mesh position={[0, 3.65, -0.8]} castShadow>
        <boxGeometry args={[0.4, 0.35, 1.6]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      {/* Operator Cabin */}
      <mesh position={[0, 3.25, 0.3]} castShadow>
        <boxGeometry args={[0.45, 0.45, 0.55]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.25, 0.565]}>
        <boxGeometry args={[0.35, 0.3, 0.02]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>

      {/* Pulleys & Cables (Cylinder hanging down representing crane hook) */}
      <mesh position={[0, 1.8, 1.6]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 3.4, 4]} />
        <meshStandardMaterial color="#475569" metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.25, 1.6]} castShadow>
        <boxGeometry args={[0.35, 0.25, 0.35]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} />
      </mesh>
    </group>
  );
}

// 9. NEW: Observatory telescope dome with rotating radar antenna
export function FFObservatoryDome({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  const radarRef = useRef();

  useFrame((state) => {
    if (radarRef.current) {
      const time = state.clock.getElapsedTime();
      radarRef.current.rotation.y = time * 0.8;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Cylindrical Base Station */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.5, 1.6, 1.0, 12]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} flatShading={true} />
      </mesh>
      {/* Base door */}
      <mesh position={[0, 0.45, 1.58]} castShadow>
        <boxGeometry args={[0.5, 0.8, 0.05]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Main Telescope Dome (Hemisphere / Sphere overlay) */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[1.2, 10, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} flatShading={true} />
      </mesh>
      
      {/* Hatch slit lines details */}
      <mesh position={[0, 1.6, 0.6]} rotation={[0.45, 0, 0]} castShadow>
        <boxGeometry args={[0.32, 1.4, 1.22]} />
        <meshStandardMaterial color="#475569" roughness={0.7} />
      </mesh>

      {/* ENHANCEMENT: Animated Rotating Radar Dish */}
      <group ref={radarRef} position={[0, 2.1, 0]}>
        {/* Dish shaft */}
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.4, 5]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} />
        </mesh>
        {/* Radar Bowl Dish */}
        <mesh position={[0, 0.45, 0.15]} rotation={[0.6, 0, 0]} castShadow>
          <coneGeometry args={[0.55, 0.25, 8, 1, true]} />
          <meshStandardMaterial color="#ef4444" roughness={0.5} flatShading={true} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

// 10. NEW: Interactive-looking static Zipline Line & Towers
export function FFZipline({ startPos, endPos }) {
  const lineMesh = useMemo(() => {
    // Math to compute position, length and rotation of a cylinder connecting two 3D vector points
    const pStart = new THREE.Vector3(...startPos);
    const pEnd = new THREE.Vector3(...endPos);
    const distance = pStart.distanceTo(pEnd);
    const position = pStart.clone().lerp(pEnd, 0.5);

    // Compute rotation matrix to align cylinder along the vector direction
    const direction = new THREE.Vector3().subVectors(pEnd, pStart).normalize();
    const alignMatrix = new THREE.Matrix4().lookAt(pStart, pEnd, new THREE.Vector3(0, 1, 0));
    const rotation = new THREE.Euler().setFromRotationMatrix(alignMatrix);
    // Cylinder is default vertical Y. We rotate X to align along direction vector
    rotation.x += Math.PI / 2;

    return { position, distance, rotation };
  }, [startPos, endPos]);

  return (
    <group>
      {/* Zipline Tower at Start */}
      <group position={[startPos[0], startPos[1] - 1.4, startPos[2]]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 2.8, 5]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>
        {/* cross hanger bar */}
        <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.8, 4]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      </group>

      {/* Zipline Tower at End */}
      <group position={[endPos[0], endPos[1] - 1.4, endPos[2]]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 2.8, 5]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>
        <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.8, 4]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
      </group>

      {/* Zipline Cable Cylinder */}
      <mesh 
        position={lineMesh.position} 
        rotation={lineMesh.rotation}
      >
        <cylinderGeometry args={[0.015, 0.015, lineMesh.distance, 4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Zipline Handle pulley hanging on cable */}
      <mesh position={lineMesh.position.clone().add(new THREE.Vector3(0, -0.3, 0))} rotation={lineMesh.rotation}>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshStandardMaterial color="#ef4444" metalness={0.8} />
      </mesh>
    </group>
  );
}

// 11. Expanded Static layout coordinator that auto-places Free Fire assets on load
export function FreeFireLayout() {
  return (
    <group>
      {/* ==================================================
          FACTORY & MILITARY BASE OUTPOST (Around [70, 40])
          ================================================== */}
      {/* Enhanced Factory with smokestacks and side catwalks */}
      <FFFactory position={[70.0, 0.4, 40.0]} rotation={[0, 0.3, 0]} color="#475569" hasSmokeStack={true} />
      
      {/* Sniper Watchtowers on high ridges */}
      <FFWatchtower position={[85.0, 1.45, 52.0]} rotation={[0, -0.6, 0]} scale={[1.1, 1.1, 1.1]} />
      <FFWatchtower position={[60.0, 1.1, 55.0]} rotation={[0, 0.5, 0]} scale={[1.0, 1.0, 1.0]} />
      <FFWatchtower position={[92.0, 1.6, 32.0]} rotation={[0, -1.2, 0]} scale={[1.0, 1.05, 1.0]} />

      {/* Stacks of custom Shipping Containers */}
      <FFContainer position={[64.0, 0.4, 44.0]} rotation={[0, 0.3, 0]} color="#b91c1c" />
      <FFContainer position={[64.0, 1.6, 44.0]} rotation={[0, 0.3, 0]} color="#0ea5e9" /> {/* Stacked 2-high! */}
      
      <FFContainer position={[76.0, 0.4, 36.0]} rotation={[0, 0.3, 0]} color="#16a34a" />
      <FFContainer position={[73.5, 0.4, 32.0]} rotation={[0, 1.88, 0]} color="#ea580c" />
      
      <FFContainer position={[82.0, 0.4, 42.0]} rotation={[0, -0.4, 0]} color="#2563eb" />
      <FFContainer position={[82.0, 1.6, 42.0]} rotation={[0, -0.4, 0]} color="#eab308" /> {/* Stacked 2-high! */}

      {/* Military Tents and Outposts guarding entrance */}
      <FFMilitaryTent position={[42.0, 0.25, 22.0]} rotation={[0, 0.8, 0]} scale={[1.2, 1.2, 1.2]} />
      <FFSandbags position={[40.5, 0.25, 23.5]} rotation={[0, 0.8, 0]} />
      <FFSandbags position={[43.5, 0.25, 20.5]} rotation={[0, 0.8, 0]} />

      <FFMilitaryTent position={[55.0, 0.3, 30.0]} rotation={[0, -0.4, 0]} />
      
      {/* Defensive sandbags inside factory yard */}
      <FFSandbags position={[67.0, 0.4, 48.0]} rotation={[0, 0.3, 0]} />
      <FFSandbags position={[73.0, 0.4, 46.0]} rotation={[0, 0.3, 0]} />

      {/* Military Jeep parked outside */}
      <FFMilitaryJeep position={[66.0, 0.4, 33.0]} rotation={[0, 2.2, 0]} scale={[1.1, 1.1, 1.1]} />

      {/* Red glowing Airdrop Crate in the factory field */}
      <FFAirdrop position={[80.0, 0.4, 25.0]} rotation={[0, 0.5, 0]} hasSmoke={true} />


      {/* ==================================================
          HANGAR & AIRSTRIP FIELD (Around [50, -40])
          ================================================== */}
      {/* The main Hangar building */}
      <FFFactory position={[50.0, 0.25, -40.0]} rotation={[0, Math.PI / 2, 0]} color="#334155" hasSmokeStack={false} />

      {/* Watchtower overlooking Hangar runway */}
      <FFWatchtower position={[35.0, 0.25, -30.0]} rotation={[0, 2.3, 0]} />
      <FFWatchtower position={[68.0, 0.3, -48.0]} rotation={[0, -0.8, 0]} />

      {/* Containers around runway */}
      <FFContainer position={[40.0, 0.25, -48.0]} rotation={[0, 0, 0]} color="#b91c1c" />
      <FFContainer position={[42.0, 0.25, -48.0]} rotation={[0, 0.1, 0]} color="#eab308" />
      <FFContainer position={[58.0, 0.25, -30.0]} rotation={[0, 1.57, 0]} color="#0ea5e9" />

      {/* Tents for troops */}
      <FFMilitaryTent position={[32.0, 0.25, -45.0]} rotation={[0, 1.2, 0]} />
      <FFMilitaryTent position={[29.0, 0.25, -41.0]} rotation={[0, 1.2, 0]} />

      {/* Sandbag defense line at Hangar gate */}
      <FFSandbags position={[46.0, 0.25, -34.0]} rotation={[0, 1.57, 0]} />
      <FFSandbags position={[54.0, 0.25, -34.0]} rotation={[0, 1.57, 0]} />

      {/* Jeep parked in Hangar courtyard */}
      <FFMilitaryJeep position={[43.0, 0.25, -43.0]} rotation={[0, -0.6, 0]} />

      {/* Airdrop crate placed on runway */}
      <FFAirdrop position={[50.0, 0.25, -25.0]} rotation={[0, -0.2, 0]} hasSmoke={true} />


      {/* ==================================================
          NEW ZONE: SHIPYARD & CRANE DOCKS (Around [50, 110])
          ================================================== */}
      {/* Massive Orange Gantry Cargo Crane */}
      <FFShipyardCrane position={[45.0, 0.2, 115.0]} rotation={[0, -0.5, 0]} scale={[1.4, 1.4, 1.4]} />
      
      {/* Rows of Shipping Containers stacked like a maze */}
      <FFContainer position={[54.0, 0.2, 105.0]} rotation={[0, 0, 0]} color="#b91c1c" />
      <FFContainer position={[54.0, 1.4, 105.0]} rotation={[0, 0, 0]} color="#ea580c" /> {/* Stacked! */}

      <FFContainer position={[56.0, 0.2, 105.0]} rotation={[0, 0.05, 0]} color="#2563eb" />
      <FFContainer position={[52.0, 0.2, 112.0]} rotation={[0, 1.57, 0]} color="#16a34a" />
      <FFContainer position={[62.0, 0.2, 115.0]} rotation={[0, 1.57, 0]} color="#ea580c" />
      <FFContainer position={[62.0, 1.4, 115.0]} rotation={[0, 1.57, 0]} color="#eab308" /> {/* Stacked! */}

      <FFContainer position={[40.0, 0.2, 100.0]} rotation={[0, -0.4, 0]} color="#0ea5e9" />
      
      {/* Defensive watchtower overlooking Shipyard */}
      <FFWatchtower position={[68.0, 0.2, 118.0]} rotation={[0, -2.4, 0]} />

      {/* Military Jeep parked at the docks */}
      <FFMilitaryJeep position={[38.0, 0.2, 112.0]} rotation={[0, 1.8, 0]} scale={[1.1, 1.1, 1.1]} />

      {/* Airdrop at the shipyard edge */}
      <FFAirdrop position={[50.0, 0.2, 120.0]} rotation={[0, 0.5, 0]} hasSmoke={true} />


      {/* ==================================================
          NEW ZONE: OBSERVATORY RADAR PLATEAU (Around [110, -30])
          ================================================== */}
      {/* Giant concrete Observatory Dome with rotating radar dish */}
      <FFObservatoryDome position={[110.0, 1.5, -30.0]} rotation={[0, 0, 0]} scale={[1.5, 1.5, 1.5]} />

      {/* Secondary Radar structures */}
      <FFObservatoryDome position={[122.0, 1.5, -20.0]} rotation={[0, -1.0, 0]} scale={[0.8, 0.8, 0.8]} />

      {/* Outpost tents and sandbags guarding the ramp path */}
      <FFMilitaryTent position={[96.0, 1.2, -26.0]} rotation={[0, 1.57, 0]} scale={[1.1, 1.1, 1.1]} />
      <FFSandbags position={[92.0, 1.0, -28.0]} rotation={[0, 1.57, 0]} />
      <FFSandbags position={[92.0, 1.0, -24.0]} rotation={[0, 1.57, 0]} />

      {/* Watchtower guarding the rear cliff edge */}
      <FFWatchtower position={[120.0, 1.5, -42.0]} rotation={[0, 0.2, 0]} />

      {/* Cargo container at the outpost base */}
      <FFContainer position={[102.0, 1.3, -36.0]} rotation={[0, 0.4, 0]} color="#16a34a" />

      {/* Airdrop at the Observatory helicopter pad */}
      <FFAirdrop position={[115.0, 1.5, -35.0]} rotation={[0, -0.6, 0]} hasSmoke={true} />


      {/* ==================================================
          INTERACTIVE ZIPLINES (Peak watchtower -> Hangar)
          ================================================== */}
      {/* Zipline 1: Peak Sniper ridge to Hangar airfield */}
      <FFZipline startPos={[85.0, 4.3, 52.0]} endPos={[35.0, 3.1, -30.0]} />
      
      {/* Zipline 2: Military Base to Observatory entrance */}
      <FFZipline startPos={[92.0, 4.5, 32.0]} endPos={[96.0, 2.5, -26.0]} />


      {/* ==================================================
          ADDITIONAL DECORATIVE VEGETATION & ROCKS
          ================================================== */}
      {/* Scattered rocks around Shipyard & Observatory */}
      <Rock position={[62.0, 0.4, 18.0]} scale={[2.0, 1.8, 2.0]} seed={101} color="#525d6b" />
      <Rock position={[88.0, 1.2, 18.0]} scale={[2.5, 3.0, 2.5]} seed={102} color="#525d6b" />
      <Rock position={[42.0, 0.25, -22.0]} scale={[1.8, 1.5, 1.8]} seed={103} color="#475569" />
      <Rock position={[62.0, 0.3, -53.0]} scale={[2.2, 2.4, 2.2]} seed={104} color="#475569" />
      
      <Rock position={[80.0, 0.5, 95.0]} scale={[2.8, 2.2, 2.6]} seed={105} color="#525d6b" />
      <Rock position={[105.0, 1.4, -48.0]} scale={[2.2, 2.5, 2.2]} seed={106} color="#475569" />

      {/* Palm Trees for tropical island feel */}
      <PalmTree position={[30.0, 0.1, -25.0]} scale={[1.1, 1.15, 1.1]} rotation={[0.1, 0.3, -0.1]} />
      <PalmTree position={[32.0, 0.1, -27.0]} scale={[0.9, 0.9, 0.9]} rotation={[-0.1, 1.1, 0.05]} />
      
      <PalmTree position={[58.0, 0.2, 10.0]} scale={[1.2, 1.25, 1.2]} rotation={[0.2, -0.4, 0.1]} />
      <PalmTree position={[60.0, 0.2, 8.0]} scale={[1.0, 1.0, 1.0]} rotation={[-0.05, 0.6, -0.1]} />

      <PalmTree position={[38.0, 0.2, 122.0]} scale={[1.1, 1.1, 1.1]} rotation={[0.15, -0.2, 0.05]} />
      <PalmTree position={[66.0, 0.2, 98.0]} scale={[1.0, 1.0, 1.0]} rotation={[-0.1, 0.8, -0.15]} />

      {/* Pine Trees on hills */}
      <PineTree id="ff_pine_1" position={[88.0, 1.5, 58.0]} scale={[1.3, 1.45, 1.3]} />
      <PineTree id="ff_pine_2" position={[92.0, 1.6, 54.0]} scale={[1.1, 1.2, 1.1]} />
      <PineTree id="ff_pine_3" position={[56.0, 0.9, 58.0]} scale={[1.2, 1.3, 1.2]} />
      
      <PineTree id="ff_pine_4" position={[126.0, 1.5, -28.0]} scale={[1.1, 1.1, 1.1]} />
      <PineTree id="ff_pine_5" position={[102.0, 1.3, -48.0]} scale={[1.2, 1.35, 1.2]} />
    </group>
  );
}
