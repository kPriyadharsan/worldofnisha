import React from 'react';
import * as THREE from 'three';

// 1. Stepping Stone for paths
export function SteppingStone({ position, scale = [1, 1, 1], rotation = [0, 0, 0] }) {
  return (
    <mesh position={position} scale={scale} rotation={rotation} receiveShadow>
      <cylinderGeometry args={[0.32, 0.35, 0.05, 6]} />
      <meshStandardMaterial color="#78716c" roughness={0.9} flatShading={true} />
    </mesh>
  );
}

// 2. Wooden Fence section
export function WoodenFence({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Post Left */}
      <mesh position={[-0.9, 0.45, 0]} castShadow>
        <boxGeometry args={[0.1, 0.9, 0.1]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading={true} />
      </mesh>
      {/* Post Right */}
      <mesh position={[0.9, 0.45, 0]} castShadow>
        <boxGeometry args={[0.1, 0.9, 0.1]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading={true} />
      </mesh>
      {/* Horizontal Rail Top */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[1.8, 0.08, 0.06]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading={true} />
      </mesh>
      {/* Horizontal Rail Bottom */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.8, 0.08, 0.06]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading={true} />
      </mesh>
    </group>
  );
}

// 3. Wooden Bench
export function Bench({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Seat Plank */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.5, 0.08, 0.5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Back Rest */}
      <mesh position={[0, 0.85, -0.22]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[1.5, 0.4, 0.06]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.6, 0.2, 0.18]} castShadow>
        <boxGeometry args={[0.08, 0.4, 0.08]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.6, 0.2, 0.18]} castShadow>
        <boxGeometry args={[0.08, 0.4, 0.08]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[-0.6, 0.2, -0.18]} castShadow>
        <boxGeometry args={[0.08, 0.4, 0.08]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.6, 0.2, -0.18]} castShadow>
        <boxGeometry args={[0.08, 0.4, 0.08]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading={true} />
      </mesh>
    </group>
  );
}

// 4. Directional Signpost
export function Signpost({ position, rotation = [0, 0, 0], textLeft = 'Beach', textRight = 'Plaza' }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Wooden Post */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 1.8, 5]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading={true} />
      </mesh>
      {/* Left Arrow Sign */}
      <mesh position={[0.2, 1.4, 0.05]} rotation={[0, -Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[0.6, 0.18, 0.04]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Right Arrow Sign */}
      <mesh position={[-0.2, 1.1, -0.05]} rotation={[0, Math.PI / 6, 0]} castShadow>
        <boxGeometry args={[0.7, 0.18, 0.04]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
    </group>
  );
}

// 5. Street Lantern post
export function Lantern({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Iron Pole */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 1.8, 5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.5} flatShading={true} />
      </mesh>
      {/* Horizontal hanger */}
      <mesh position={[0.15, 1.75, 0]} castShadow>
        <boxGeometry args={[0.35, 0.04, 0.04]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} metalness={0.5} />
      </mesh>
      {/* Lantern Lamp Cap */}
      <mesh position={[0.3, 1.62, 0]} castShadow>
        <coneGeometry args={[0.12, 0.08, 5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>
      {/* Lantern Glowing Core */}
      <mesh position={[0.3, 1.5, 0]} castShadow>
        <boxGeometry args={[0.1, 0.16, 0.1]} />
        <meshStandardMaterial 
          color="#fef08a" 
          emissive="#fbbf24" 
          emissiveIntensity={2.5} 
          roughness={0.1}
        />
      </mesh>
    </group>
  );
}

// 6. Cozy Wooden Bridge
export function Bridge({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.08, 2.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[-0.55, 0.03, 0]} castShadow>
        <boxGeometry args={[0.08, 0.12, 2.2]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} />
      </mesh>
      <mesh position={[0.55, 0.03, 0]} castShadow>
        <boxGeometry args={[0.08, 0.12, 2.2]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} />
      </mesh>
      <mesh position={[-0.55, 0.45, -0.9]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[-0.55, 0.45, 0.9]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[-0.55, 0.65, 0]} castShadow>
        <boxGeometry args={[0.06, 0.06, 1.88]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0.55, 0.45, -0.9]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0.55, 0.45, 0.9]} castShadow>
        <boxGeometry args={[0.06, 0.6, 0.06]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0.55, 0.65, 0]} castShadow>
        <boxGeometry args={[0.06, 0.06, 1.88]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 7. Reusable firewood pile component
export function Woodpile({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Bottom log 1 */}
      <mesh position={[-0.12, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Bottom log 2 */}
      <mesh position={[0.12, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Top log */}
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.6, 5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
    </group>
  );
}

// 8. Reusable barrel component
export function Barrel({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.5, 6]} />
        <meshStandardMaterial color="#a16207" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Metal bands */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.03, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.03, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

// 9. Reusable trimmed hedge component
export function TrimmedHedge({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color = '#059669' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.5, 0.45]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[1.65, 0.02, 0.5]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
    </group>
  );
}

// Master component coordinating layout coordinates
export default function VillageProps() {
  return (
    <group>
      {/* ==========================================
          VILLAGE 1 PROPS (Unchanged & Preserved)
          ========================================== */}
      {/* STEPPING STONES */}
      <SteppingStone position={[0, 0.12, -3.2]} scale={[1, 1, 1]} />
      <SteppingStone position={[0.18, 0.12, -4.1]} scale={[0.9, 1, 0.9]} rotation={[0, 0.5, 0]} />
      <SteppingStone position={[-0.15, 0.12, -5.0]} scale={[1.0, 1, 1.0]} rotation={[0, -0.3, 0]} />
      <SteppingStone position={[0.1, 0.12, -5.8]} scale={[0.95, 1, 0.95]} rotation={[0, 0.8, 0]} />
      <SteppingStone position={[2.6, 0.12, -1.0]} scale={[0.9, 1, 0.9]} />
      <SteppingStone position={[3.8, 0.12, -1.3]} scale={[1.0, 1, 1.0]} rotation={[0, 0.4, 0]} />
      <SteppingStone position={[5.0, 0.12, -1.6]} scale={[0.95, 1, 0.95]} rotation={[0, -0.6, 0]} />

      {/* WOODEN FENCES */}
      <WoodenFence position={[-8.5, 0.10, -5.0]} rotation={[0, Math.PI / 2.2, 0]} />
      <WoodenFence position={[-8.0, 0.10, -7.0]} rotation={[0, Math.PI / 2.5, 0]} />
      <WoodenFence position={[8.5, 0.10, 2.0]} rotation={[0, -Math.PI / 2.8, 0]} />
      <WoodenFence position={[7.8, 0.10, 0.2]} rotation={[0, -Math.PI / 2.4, 0]} />
      <WoodenFence position={[-2.2, 0.10, 9.8]} rotation={[0, 0.05, 0]} />
      <WoodenFence position={[2.6, 0.10, 9.8]} rotation={[0, -0.05, 0]} />

      {/* SEATING BENCHES */}
      <Bench position={[3.2, 0.10, 1.5]} rotation={[0, -Math.PI / 4, 0]} />
      <Bench position={[-3.2, 0.10, -1.5]} rotation={[0, Math.PI * 0.75, 0]} />

      {/* DIRECTIONAL SIGNPOST */}
      <Signpost position={[2.2, 0.10, 2.8]} rotation={[0, -Math.PI / 1.5, 0]} />

      {/* PATH LANTERNS */}
      <Lantern position={[1.8, 0.10, -2.5]} />
      <Lantern position={[-1.8, 0.10, 2.8]} />
      <Lantern position={[4.8, 0.10, -3.2]} />
      <Lantern position={[-6.0, 0.05, 4.8]} />

      {/* BEACH WOODEN BRIDGE */}
      <Bridge 
        position={[-6.8, -0.15, 6.8]} 
        rotation={[0.08, Math.PI / 4, 0.08]} 
        scale={[1.1, 1.0, 1.0]} 
      />

      {/* EXPLORATION EXIT ROAD (Path to next villages) */}
      <Bridge 
        position={[-12.8, 0.35, -12.8]} 
        rotation={[-0.08, Math.PI / 4, -0.08]} 
        scale={[1.15, 1.0, 1.25]} 
      />
      <Signpost 
        position={[-10.2, 0.10, -10.2]} 
        rotation={[0, Math.PI / 4, 0]} 
      />

      {/* ==========================================
          VILLAGE 2 PROPS: RUSTIC HILLSIDE DETAIL (around [-33, -33])
          ========================================== */}
      {/* Benches in natural gathering areas */}
      <Bench position={[-31.0, 0.8, -30.0]} rotation={[0, Math.PI / 3, 0]} />
      <Bench position={[-36.0, 0.85, -35.0]} rotation={[0, -Math.PI / 6, 0]} />

      {/* Rustic woodpiles for winter heating (near houses) */}
      <Woodpile position={[-29.5, 0.75, -42.0]} rotation={[0, Math.PI / 4, 0]} />
      <Woodpile position={[-35.5, 0.8, -35.0]} rotation={[0, -Math.PI / 8, 0]} />

      {/* Storage wood barrels */}
      <Barrel position={[-23.0, 0.8, -30.5]} />
      <Barrel position={[-32.0, 0.8, -31.5]} rotation={[0, 0.5, 0]} />

      {/* Path lanterns detailing Village 2 */}
      <Lantern position={[-28.0, 0.8, -32.0]} />
      <Lantern position={[-34.0, 0.8, -26.0]} />
      
      {/* Transition lantern guiding player off the Northwest bridge */}
      <Lantern position={[-14.5, 0.35, -14.5]} />

      {/* Directional signpost inside Village 2 center */}
      <Signpost 
        position={[-28.0, 0.8, -29.0]} 
        rotation={[0, -Math.PI / 3, 0]} 
      />
    </group>
  );
}
