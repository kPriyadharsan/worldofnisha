import React from 'react';
import * as THREE from 'three';
import { VillageOneToVillageTwoBridge } from '../bridges';

// 1. Upgraded House with shingled roof, veranda porch, and lantern lights
export function House({ position, rotation = [0, 0, 0], scale = [1, 1, 1], wallColor = '#f5f5f4', roofColor = '#b91c1c' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Stone Foundation */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.2, 1.7]} />
        <meshStandardMaterial color="#6b7280" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Plaster Walls */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.4, 1.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} flatShading={true} />
      </mesh>

      {/* Upgraded Shingled Roof (Layered cones to simulate slate tiles) */}
      <mesh position={[0, 1.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.5, 0.8, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.65} flatShading={true} />
      </mesh>
      <mesh position={[0, 2.2, 0]} rotation={[0, -Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.0, 0.6, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.65} flatShading={true} />
      </mesh>
      <mesh position={[0, 2.45, 0]} rotation={[0, Math.PI / 8, 0]} castShadow>
        <coneGeometry args={[0.5, 0.4, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.65} flatShading={true} />
      </mesh>

      {/* Veranda Porch base */}
      <mesh position={[0, 0.15, 0.95]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.1, 0.45]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Porch posts */}
      <mesh position={[-0.6, 0.7, 1.1]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 1.0, 4]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0.7, 1.1]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 1.0, 4]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Porch Railing */}
      <mesh position={[-0.35, 0.4, 1.1]} castShadow>
        <boxGeometry args={[0.4, 0.04, 0.04]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0.35, 0.4, 1.1]} castShadow>
        <boxGeometry args={[0.4, 0.04, 0.04]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>

      {/* Wooden Door */}
      <mesh position={[0, 0.6, 0.81]} castShadow>
        <boxGeometry args={[0.45, 0.8, 0.06]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Windows with glow */}
      <mesh position={[0.91, 1.0, 0.2]} castShadow>
        <boxGeometry args={[0.06, 0.4, 0.4]} />
        <meshStandardMaterial 
          color="#fef08a" 
          emissive="#f59e0b" 
          emissiveIntensity={1.8} 
          roughness={0.1}
        />
      </mesh>
      <mesh position={[-0.91, 1.0, 0.2]} castShadow>
        <boxGeometry args={[0.06, 0.4, 0.4]} />
        <meshStandardMaterial 
          color="#fef08a" 
          emissive="#f59e0b" 
          emissiveIntensity={1.8} 
          roughness={0.1}
        />
      </mesh>
    </group>
  );
}

// 2. Upgraded Village Shop with display items, counter, and striped awning
export function VillageShop({ position, rotation = [0, 0, 0], scale = [1, 1, 1], wallColor = '#f59e0b', roofColor = '#0f766e' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Stone Foundation */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.2, 1.9]} />
        <meshStandardMaterial color="#57534e" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Main walls */}
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 1.2, 1.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} flatShading={true} />
      </mesh>

      {/* Upgraded Multi-Tiered Roof */}
      <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[2.0, 0.8, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.65} flatShading={true} />
      </mesh>
      <mesh position={[0, 2.05, 0]} rotation={[0, -Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.3, 0.6, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.65} flatShading={true} />
      </mesh>

      {/* Shop Entrance Door */}
      <mesh position={[-0.6, 0.5, 0.91]} castShadow>
        <boxGeometry args={[0.5, 0.8, 0.08]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Shop Display Window Counter */}
      <mesh position={[0.5, 0.6, 0.92]} castShadow>
        <boxGeometry args={[0.9, 0.1, 0.25]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} flatShading={true} />
      </mesh>

      {/* Striped Awning */}
      <mesh position={[0.5, 1.15, 1.05]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[1.1, 0.05, 0.5]} />
        <meshStandardMaterial color="#ef4444" roughness={0.7} flatShading={true} />
      </mesh>
      {/* Awning stripes (yellow boxes overlays) */}
      <mesh position={[0.2, 1.16, 1.05]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.15, 0.06, 0.51]} />
        <meshStandardMaterial color="#fef08a" roughness={0.7} />
      </mesh>
      <mesh position={[0.8, 1.16, 1.05]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.15, 0.06, 0.51]} />
        <meshStandardMaterial color="#fef08a" roughness={0.7} />
      </mesh>

      {/* Counter details (Crates/Barrels) */}
      <mesh position={[0.25, 0.35, 1.1]} scale={[0.18, 0.18, 0.18]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#a16207" roughness={0.9} />
      </mesh>
      <mesh position={[0.75, 0.3, 1.1]} scale={[0.15, 0.25, 0.15]}>
        <cylinderGeometry args={[1, 1, 1, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 3. Central Town Hall / Guild Building with Clocktower, Brick Columns, and Chimney
export function CentralBuilding({ position, rotation = [0, 0, 0], scale = [1, 1, 1], wallColor = '#f5f5f4', roofColor = '#1d4ed8' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Double Foundation */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.3, 2.8]} />
        <meshStandardMaterial color="#44403c" roughness={0.95} flatShading={true} />
      </mesh>

      {/* Ground Floor Walls */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1.6, 2.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} flatShading={true} />
      </mesh>

      {/* Quoins (Stone bricks reinforcing wall corners) */}
      <mesh position={[-1.61, 1.1, -1.31]} castShadow>
        <boxGeometry args={[0.1, 1.62, 0.1]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      <mesh position={[1.61, 1.1, -1.31]} castShadow>
        <boxGeometry args={[0.1, 1.62, 0.1]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      <mesh position={[-1.61, 1.1, 1.31]} castShadow>
        <boxGeometry args={[0.1, 1.62, 0.1]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      <mesh position={[1.61, 1.1, 1.31]} castShadow>
        <boxGeometry args={[0.1, 1.62, 0.1]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>

      {/* Upper Floor Walls */}
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 1.2, 2.1]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} flatShading={true} />
      </mesh>

      {/* Massive Roof */}
      <mesh position={[0, 3.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[2.2, 1.3, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.6} flatShading={true} />
      </mesh>

      {/* Chimney */}
      <mesh position={[0.9, 3.2, -0.6]} castShadow>
        <boxGeometry args={[0.4, 1.6, 0.4]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.9, 4.05, -0.6]} castShadow>
        <boxGeometry args={[0.5, 0.15, 0.5]} />
        <meshStandardMaterial color="#44403c" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Large double doors */}
      <mesh position={[0, 0.65, 1.31]} castShadow>
        <boxGeometry args={[0.9, 1.1, 0.08]} />
        <meshStandardMaterial color="#292524" roughness={0.95} flatShading={true} />
      </mesh>

      {/* Clock emblem Tower */}
      <mesh position={[0, 4.4, 0.5]} castShadow>
        <boxGeometry args={[0.7, 0.9, 0.7]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.95, 0.5]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.55, 0.4, 4]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.6} />
      </mesh>
      {/* Clock Face dial */}
      <mesh position={[0, 4.4, 0.86]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.02, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} />
      </mesh>
      <mesh position={[0, 4.4, 0.88]}>
        <boxGeometry args={[0.02, 0.12, 0.02]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
    </group>
  );
}

// 4. Decorative Well
export function DecorativeWell({ position, scale = [1, 1, 1] }) {
  return (
    <group position={position} scale={scale}>
      {/* Stone Rim */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.65, 0.5, 8]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Water Surface */}
      <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 8]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Pillars */}
      <mesh position={[-0.45, 0.9, 0]} castShadow>
        <boxGeometry args={[0.08, 1.3, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.45, 0.9, 0]} castShadow>
        <boxGeometry args={[0.08, 1.3, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.85, 0.5, 4]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.7} flatShading={true} />
      </mesh>
    </group>
  );
}

// 5. Upgraded Village 2 rustic wooden house with logs, balcony, support posts
export function RusticHouse({ position, rotation = [0, 0, 0], scale = [1, 1, 1], wallColor = '#854d0e', roofColor = '#78350f' }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Stone foundation */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.5, 1.5]} />
        <meshStandardMaterial color="#44403c" roughness={0.95} flatShading={true} />
      </mesh>

      {/* Stacked wooden log panels */}
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.4, 1.4]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.4, 1.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.4, 1.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} flatShading={true} />
      </mesh>

      {/* Highly sloped shingled roof */}
      <mesh position={[0, 2.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.25, 1.0, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.7} flatShading={true} />
      </mesh>
      <mesh position={[0, 2.55, 0]} rotation={[0, -Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.75, 0.6, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.7} flatShading={true} />
      </mesh>

      {/* Balcony wooden porch */}
      <mesh position={[0, 0.45, 0.9]} castShadow>
        <boxGeometry args={[1.1, 0.08, 0.6]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Support posts */}
      <mesh position={[-0.45, 0.2, 1.1]} castShadow>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0.45, 0.2, 1.1]} castShadow>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>

      {/* Balcony railing */}
      <mesh position={[0, 0.7, 1.18]} castShadow>
        <boxGeometry args={[1.0, 0.4, 0.02]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading={true} />
      </mesh>

      {/* Wooden door */}
      <mesh position={[0, 0.95, 0.71]} castShadow>
        <boxGeometry args={[0.45, 0.75, 0.06]} />
        <meshStandardMaterial color="#292524" roughness={0.95} flatShading={true} />
      </mesh>
    </group>
  );
}

// Layout Coordinator Component
export default function VillageBuildings() {
  return (
    <group>
      {/* VILLAGE 1 BUILDINGS */}
      <CentralBuilding 
        position={[0, 0.1, -7.5]} 
        rotation={[0, 0, 0]} 
        wallColor="#e7e5e4" 
        roofColor="#1d4ed8"
      />
      <VillageShop 
        position={[6.5, 0.1, -2]} 
        rotation={[0, -Math.PI / 2, 0]} 
        wallColor="#d97706"
        roofColor="#0f766e"
      />
      <House 
        position={[-6.0, 0.1, -4.5]} 
        rotation={[0, Math.PI / 2, 0]} 
        wallColor="#e7e5e4" 
        roofColor="#b91c1c"
      />
      <House 
        position={[6.0, 0.1, 4.0]} 
        rotation={[0, -Math.PI / 3, 0]} 
        wallColor="#f5f5f4" 
        roofColor="#1e3a8a"
      />
      <House 
        position={[-5.0, -0.2, 5.0]} 
        rotation={[0, Math.PI / 3, 0]} 
        wallColor="#fae8ff" 
        roofColor="#c084fc"
      />
      <House 
        position={[0.5, 0.1, 8.0]} 
        rotation={[0, Math.PI, 0]} 
        wallColor="#fef3c7" 
        roofColor="#15803d"
      />
      <DecorativeWell position={[-3.5, 0.1, 1.5]} />

      {/* VILLAGE 1 TO VILLAGE 2 BRIDGE */}
      <VillageOneToVillageTwoBridge position={[-22.9, 0, -22.9]} rotation={[0, Math.PI / 4, 0]} length={28} />

      {/* VILLAGE 2 BUILDINGS */}
      <RusticHouse position={[-39.0, 0.8, -33.0]} rotation={[0, Math.PI / 3, 0]} wallColor="#7c2d12" roofColor="#451a03" scale={[0.95, 0.95, 0.95]} />
      <RusticHouse position={[-31.0, 0.75, -40.0]} rotation={[0, -Math.PI / 6, 0]} wallColor="#854d0e" roofColor="#451a03" scale={[1.0, 1.05, 1.0]} />
      <RusticHouse position={[-34.0, 0.85, -24.0]} rotation={[0, Math.PI / 1.2, 0]} wallColor="#a16207" roofColor="#7c2d12" scale={[0.9, 0.9, 0.9]} />
      <RusticHouse position={[-25.0, 0.8, -29.0]} rotation={[0, -Math.PI / 1.8, 0]} wallColor="#78350f" roofColor="#451a03" scale={[1.05, 1.0, 1.05]} />
    </group>
  );
}
