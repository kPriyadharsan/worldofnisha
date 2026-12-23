import React, { useMemo } from 'react';
import * as THREE from 'three';
import { hashStringToInt } from './TerrainUtils';

// Helper to get variation seed
const getVariationSeed = (id, position) => {
  if (id) return hashStringToInt(id) % 3;
  if (position) {
    return Math.round(Math.abs(position[0] * 17.3 + position[2] * 11.9)) % 3;
  }
  return 0;
};

// 1. Deciduous Tree with 3 beautiful, detailed variations
export function Tree({ id, position, scale = [1, 1, 1], rotation = [0, 0, 0] }) {
  const variation = useMemo(() => getVariationSeed(id, position), [id, position]);

  return (
    <group position={position} scale={scale} rotation={rotation}>
      {variation === 0 && (
        // Variation A: Tall & Slender Classic
        <group>
          {/* Trunk */}
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.16, 1.4, 6]} />
            <meshStandardMaterial color="#4a3b32" roughness={0.9} flatShading={true} />
          </mesh>
          {/* Main Canopy - Layered spheres with color highlights */}
          <mesh position={[0, 1.5, 0]} castShadow>
            <dodecahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial color="#1b4332" roughness={0.8} flatShading={true} />
          </mesh>
          <mesh position={[0.2, 1.9, 0.1]} castShadow>
            <dodecahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.8} flatShading={true} />
          </mesh>
          <mesh position={[-0.2, 2.2, -0.1]} castShadow>
            <dodecahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#40916c" roughness={0.8} flatShading={true} />
          </mesh>
        </group>
      )}

      {variation === 1 && (
        // Variation B: Organic Forked Trunk
        <group>
          {/* Main base trunk */}
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.22, 0.6, 6]} />
            <meshStandardMaterial color="#4a3b32" roughness={0.9} flatShading={true} />
          </mesh>
          {/* Branch Left */}
          <mesh position={[-0.25, 0.8, 0]} rotation={[0, 0, 0.35]} castShadow>
            <cylinderGeometry args={[0.08, 0.13, 0.9, 5]} />
            <meshStandardMaterial color="#4a3b32" roughness={0.9} flatShading={true} />
          </mesh>
          {/* Branch Right */}
          <mesh position={[0.25, 0.8, 0]} rotation={[0, 0, -0.35]} castShadow>
            <cylinderGeometry args={[0.08, 0.13, 0.9, 5]} />
            <meshStandardMaterial color="#4a3b32" roughness={0.9} flatShading={true} />
          </mesh>
          {/* Foliage Clusters */}
          <mesh position={[-0.45, 1.4, 0]} castShadow>
            <dodecahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial color="#1b4332" roughness={0.85} flatShading={true} />
          </mesh>
          <mesh position={[0.45, 1.4, 0]} castShadow>
            <dodecahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.85} flatShading={true} />
          </mesh>
          <mesh position={[0, 1.9, 0.1]} castShadow>
            <dodecahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#52b788" roughness={0.8} flatShading={true} />
          </mesh>
        </group>
      )}

      {variation === 2 && (
        // Variation C: Leaning / Weeping canopy
        <group>
          {/* Curved trunk segments */}
          <mesh position={[0.05, 0.3, 0]} rotation={[0, 0, -0.15]} castShadow>
            <cylinderGeometry args={[0.12, 0.18, 0.6, 5]} />
            <meshStandardMaterial color="#4a3b32" roughness={0.9} />
          </mesh>
          <mesh position={[0.18, 0.85, 0]} rotation={[0, 0, -0.3]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.7, 5]} />
            <meshStandardMaterial color="#4a3b32" roughness={0.9} />
          </mesh>
          {/* Foliage hanging low */}
          <mesh position={[0.2, 1.4, 0]} castShadow>
            <dodecahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.8} flatShading={true} />
          </mesh>
          <mesh position={[0.0, 1.7, 0.15]} castShadow>
            <dodecahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial color="#40916c" roughness={0.8} flatShading={true} />
          </mesh>
          <mesh position={[-0.3, 1.3, -0.1]} castShadow>
            <dodecahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#1b4332" roughness={0.85} flatShading={true} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// 2. Coniferous Pine Spruce Tree with 3 variations
export function PineTree({ id, position, scale = [1, 1, 1], rotation = [0, 0, 0] }) {
  const variation = useMemo(() => getVariationSeed(id, position), [id, position]);

  return (
    <group position={position} scale={scale} rotation={rotation}>
      {variation === 0 && (
        // Variation A: Classic Spruce
        <group>
          {/* Trunk */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.16, 1.0, 5]} />
            <meshStandardMaterial color="#41352e" roughness={0.95} flatShading={true} />
          </mesh>
          {/* Tiered pine layers */}
          <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.85, 1.0, 4]} />
            <meshStandardMaterial color="#143626" roughness={0.85} flatShading={true} />
          </mesh>
          <mesh position={[0, 1.6, 0]} rotation={[0, -Math.PI / 8, 0]} castShadow>
            <coneGeometry args={[0.65, 0.8, 4]} />
            <meshStandardMaterial color="#1b4332" roughness={0.85} flatShading={true} />
          </mesh>
          <mesh position={[0, 2.2, 0]} rotation={[0, Math.PI / 12, 0]} castShadow>
            <coneGeometry args={[0.45, 0.6, 4]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.85} flatShading={true} />
          </mesh>
        </group>
      )}

      {variation === 1 && (
        // Variation B: High Alpine Pine (Bare lower trunk, high tuft)
        <group>
          {/* Tall Trunk */}
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.14, 1.8, 5]} />
            <meshStandardMaterial color="#41352e" roughness={0.95} flatShading={true} />
          </mesh>
          {/* High foliage */}
          <mesh position={[0, 1.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.7, 0.9, 4]} />
            <meshStandardMaterial color="#1b4332" roughness={0.85} flatShading={true} />
          </mesh>
          <mesh position={[0, 2.5, 0]} rotation={[0, -Math.PI / 6, 0]} castShadow>
            <coneGeometry args={[0.45, 0.7, 4]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.85} flatShading={true} />
          </mesh>
        </group>
      )}

      {variation === 2 && (
        // Variation C: Short Bushy Pine
        <group>
          {/* Short Trunk */}
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.15, 0.7, 5]} />
            <meshStandardMaterial color="#41352e" roughness={0.95} flatShading={true} />
          </mesh>
          {/* Fat layers */}
          <mesh position={[0, 0.65, 0]} rotation={[0, Math.PI / 3, 0]} castShadow>
            <coneGeometry args={[1.05, 0.9, 4]} />
            <meshStandardMaterial color="#143626" roughness={0.9} flatShading={true} />
          </mesh>
          <mesh position={[0, 1.25, 0]} rotation={[0, -Math.PI / 12, 0]} castShadow>
            <coneGeometry args={[0.75, 0.7, 4]} />
            <meshStandardMaterial color="#1b4332" roughness={0.9} flatShading={true} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// 3. Palm Tree with bark segments and curved multi-plane fronds
export function PalmTree({ position, scale = [1, 1, 1], rotation = [0, 0, 0] }) {
  const frondsCount = 7;
  const fronds = Array.from({ length: frondsCount }).map((_, idx) => {
    const angle = (idx * Math.PI * 2) / frondsCount;
    return (
      <mesh 
        key={idx}
        position={[0.52, 1.85, 0]} 
        rotation={[0.3, angle, 0.42, 'ZXY']} 
        castShadow
      >
        <boxGeometry args={[1.5, 0.02, 0.25]} />
        <meshStandardMaterial color="#2b9348" roughness={0.65} flatShading={true} />
      </mesh>
    );
  });

  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Bark Ring Segments for texture */}
      <mesh position={[0, 0.25, 0]} rotation={[0, 0, 0.05]} castShadow>
        <cylinderGeometry args={[0.13, 0.17, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.04, 0.7, 0]} rotation={[0, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.16, 1.15, 0]} rotation={[0, 0, 0.22]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.33, 1.6, 0]} rotation={[0, 0, 0.31]} castShadow>
        <cylinderGeometry args={[0.08, 0.09, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading={true} />
      </mesh>

      {/* Fronds */}
      {fronds}
    </group>
  );
}

// 4. Stylized Bush with berry highlights
export function Bush({ position, scale = [1, 1, 1] }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#1b4332" roughness={0.8} flatShading={true} />
      </mesh>
      <mesh position={[0.22, 0.18, 0.1]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.8} flatShading={true} />
      </mesh>
      
      {/* Tiny Red Berries */}
      <mesh position={[0.25, 0.32, 0.22]} castShadow>
        <sphereGeometry args={[0.045, 4, 4]} />
        <meshStandardMaterial color="#ef4444" roughness={0.3} />
      </mesh>
      <mesh position={[-0.2, 0.38, 0.15]} castShadow>
        <sphereGeometry args={[0.045, 4, 4]} />
        <meshStandardMaterial color="#ef4444" roughness={0.3} />
      </mesh>
      <mesh position={[0.1, 0.18, -0.3]} castShadow>
        <sphereGeometry args={[0.04, 4, 4]} />
        <meshStandardMaterial color="#ef4444" roughness={0.3} />
      </mesh>
    </group>
  );
}

// 5. High-fidelity Grass blades & Detailed Wildflowers
export function DetailPatch({ position, hasFlowers = false, flowerColor = '#ef4444' }) {
  return (
    <group position={position}>
      {/* 3 Crossed Curved Grass Blades */}
      <mesh position={[0, 0.15, 0]} rotation={[0.1, 0.2, 0.08]} castShadow>
        <boxGeometry args={[0.035, 0.35, 0.08]} />
        <meshStandardMaterial color="#40916c" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.05, 0.14, -0.05]} rotation={[-0.15, 1.2, 0.15]} castShadow>
        <boxGeometry args={[0.03, 0.3, 0.07]} />
        <meshStandardMaterial color="#52b788" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[-0.05, 0.15, 0.05]} rotation={[0.05, -1.0, -0.15]} castShadow>
        <boxGeometry args={[0.035, 0.32, 0.08]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.9} flatShading={true} />
      </mesh>

      {/* Detailed tulip cup wildflowers */}
      {hasFlowers && (
        <group>
          {/* Flower 1 */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <coneGeometry args={[0.07, 0.12, 4]} />
            <meshStandardMaterial color={flowerColor} roughness={0.5} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.2, 4]} />
            <meshStandardMaterial color="#52b788" />
          </mesh>

          {/* Flower 2 */}
          <mesh position={[0.1, 0.28, -0.08]} castShadow>
            <coneGeometry args={[0.06, 0.1, 4]} />
            <meshStandardMaterial color={flowerColor} roughness={0.5} flatShading={true} />
          </mesh>
          <mesh position={[0.1, 0.18, -0.08]}>
            <cylinderGeometry args={[0.012, 0.012, 0.2, 4]} />
            <meshStandardMaterial color="#52b788" />
          </mesh>
        </group>
      )}
    </group>
  );
}

// 6. Fallen Leaves ground details
export function FallenLeaves({ position }) {
  return (
    <group position={position}>
      <mesh position={[-0.2, 0.111, 0.1]} rotation={[Math.PI / 2, 0.2, 0.4]}>
        <circleGeometry args={[0.08, 5]} />
        <meshStandardMaterial color="#d97706" roughness={0.9} flatShading={true} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.15, 0.111, -0.12]} rotation={[Math.PI / 2, -0.1, 1.1]}>
        <circleGeometry args={[0.07, 5]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} flatShading={true} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.05, 0.111, -0.22]} rotation={[Math.PI / 2, 0.05, -0.6]}>
        <circleGeometry args={[0.06, 5]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} flatShading={true} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// 7. Small ground pebbles / rocks
export function Pebbles({ position }) {
  return (
    <group position={position}>
      <mesh position={[-0.15, 0.12, 0.05]} castShadow>
        <dodecahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.12, 0.115, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.04, 0]} />
        <meshStandardMaterial color="#57534e" roughness={0.9} flatShading={true} />
      </mesh>
    </group>
  );
}

// 8. Broadleaf Ferns
export function BroadleafFern({ position }) {
  return (
    <group position={position}>
      {/* 4 spreading flat green leaf blades */}
      <mesh position={[0, 0.12, 0]} rotation={[0.4, 0, 0.2]} castShadow>
        <boxGeometry args={[0.15, 0.02, 0.55]} />
        <meshStandardMaterial color="#1b4332" roughness={0.7} flatShading={true} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0.4, Math.PI / 2, -0.2]} castShadow>
        <boxGeometry args={[0.15, 0.02, 0.55]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.7} flatShading={true} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0.4, Math.PI, 0.2]} castShadow>
        <boxGeometry args={[0.15, 0.02, 0.55]} />
        <meshStandardMaterial color="#1b4332" roughness={0.7} flatShading={true} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0.4, -Math.PI / 2, -0.2]} castShadow>
        <boxGeometry args={[0.15, 0.02, 0.55]} />
        <meshStandardMaterial color="#2d6a4f" roughness={0.7} flatShading={true} />
      </mesh>
    </group>
  );
}

// 9. Forest Mushrooms (Red caps with white spots)
export function Mushrooms({ position }) {
  return (
    <group position={position}>
      {/* Tall mushroom */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.18, 4]} />
        <meshStandardMaterial color="#f5f5f4" />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow>
        <sphereGeometry args={[0.07, 6, 6]} />
        <meshStandardMaterial color="#ef4444" roughness={0.4} flatShading={true} />
      </mesh>
      
      {/* Small mushroom */}
      <mesh position={[0.12, 0.1, 0.08]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.12, 4]} />
        <meshStandardMaterial color="#f5f5f4" />
      </mesh>
      <mesh position={[0.12, 0.16, 0.08]} castShadow>
        <sphereGeometry args={[0.05, 6, 6]} />
        <meshStandardMaterial color="#ef4444" roughness={0.4} flatShading={true} />
      </mesh>
    </group>
  );
}

// Layout coordinator component for static placements
export default function VillageVegetation() {
  return (
    <group>
      {/* ==========================================
          VILLAGE 1 VEGETATION (With procedural variations)
          ========================================== */}
      <PalmTree position={[-8.5, -0.2, 10.5]} scale={[1.1, 1.1, 1.1]} rotation={[0, 0.5, 0]} />
      <PalmTree position={[-11.5, -0.4, 7.5]} scale={[0.9, 0.9, 0.9]} rotation={[0, -0.8, 0]} />
      <PalmTree position={[-7.0, -0.1, 7.5]} scale={[1.0, 1.0, 1.0]} rotation={[0.2, 0.2, -0.1]} />
      <PalmTree position={[-10.0, -0.3, 13.0]} scale={[1.15, 1.15, 1.15]} rotation={[-0.1, 1.4, 0]} />

      <PineTree id="v1_pine_1" position={[11.5, 0.1, -11.0]} scale={[1.3, 1.3, 1.3]} />
      <PineTree id="v1_pine_2" position={[8.0, 0.1, -12.0]} scale={[1.0, 1.1, 1.0]} />
      <PineTree id="v1_pine_3" position={[13.0, 0.1, -6.5]} scale={[1.1, 1.1, 1.1]} />
      <PineTree id="v1_pine_4" position={[10.5, 0.1, -7.0]} scale={[0.9, 0.85, 0.9]} />
      <PineTree id="v1_pine_5" position={[-12.0, -0.2, -8.0]} scale={[1.2, 1.3, 1.2]} />
      <PineTree id="v1_pine_6" position={[-9.0, 0.1, -13.0]} scale={[1.1, 1.1, 1.1]} />
      <PineTree id="v1_pine_7" position={[-13.5, -0.6, -13.0]} scale={[1.4, 1.5, 1.4]} />

      <Tree id="v1_dec_1" position={[-3.5, 0.1, -10.0]} scale={[1.2, 1.2, 1.2]} />
      <Tree id="v1_dec_2" position={[3.5, 0.1, -10.0]} scale={[1.15, 1.25, 1.15]} />
      <Tree id="v1_dec_3" position={[13.0, 0.1, 3.0]} scale={[1.1, 1.15, 1.1]} />
      <Tree id="v1_dec_4" position={[10.5, 0.1, -5.0]} scale={[1.0, 1.0, 1.0]} />
      <Tree id="v1_dec_5" position={[9.0, 0.1, 11.5]} scale={[1.2, 1.1, 1.2]} />
      <Tree id="v1_dec_6" position={[-13.0, 0.1, -2.5]} scale={[1.1, 1.1, 1.1]} />
      <Tree id="v1_dec_7" position={[-11.5, 0.1, 3.5]} scale={[1.0, 1.05, 1.0]} />
      <Tree id="v1_dec_8" position={[4.0, 0.1, 11.0]} scale={[1.2, 1.2, 1.2]} />
      <Tree id="v1_dec_9" position={[-3.5, 0.1, 10.5]} scale={[1.0, 0.95, 1.0]} />

      {/* BUSHES */}
      <Bush position={[-7.4, 0.1, -3.2]} scale={[1.1, 1.1, 1.1]} />
      <Bush position={[-4.6, 0.1, -5.8]} scale={[0.9, 0.9, 0.9]} />
      <Bush position={[7.8, 0.1, -3.8]} scale={[1.15, 1.15, 1.15]} />
      <Bush position={[5.2, 0.1, -4.3]} scale={[0.85, 0.85, 0.85]} />
      <Bush position={[7.5, 0.1, 5.0]} scale={[1.0, 1.0, 1.0]} />
      <Bush position={[5.0, 0.1, 6.0]} scale={[0.8, 0.8, 0.8]} />
      <Bush position={[-6.2, -0.2, 6.2]} scale={[1.0, 0.9, 1.0]} />
      <Bush position={[-4.5, 0.1, 2.5]} scale={[0.9, 0.9, 0.9]} />
      <Bush position={[2.5, 0.1, -5.5]} scale={[1.0, 1.0, 1.0]} />
      <Bush position={[10.5, 0.1, -9.0]} scale={[1.0, 1.1, 1.0]} />
      <Bush position={[-9.5, 0.1, -9.5]} scale={[0.9, 0.9, 0.9]} />

      {/* GRASS & FLOWER PATCHES */}
      <DetailPatch position={[-2.5, 0.1, 2.0]} hasFlowers={true} flowerColor="#f43f5e" />
      <DetailPatch position={[-3.0, 0.1, 2.8]} hasFlowers={true} flowerColor="#f43f5e" />
      <DetailPatch position={[4.0, 0.1, 2.5]} hasFlowers={true} flowerColor="#fbbf24" />
      <DetailPatch position={[5.0, 0.1, 1.5]} hasFlowers={true} flowerColor="#fbbf24" />
      <DetailPatch position={[-2.0, 0.1, -5.0]} hasFlowers={true} flowerColor="#c084fc" />
      <DetailPatch position={[2.0, 0.1, -5.0]} hasFlowers={true} flowerColor="#c084fc" />
      <DetailPatch position={[-6.0, -0.1, 7.0]} />
      <DetailPatch position={[-5.2, 0.0, 9.0]} />
      <DetailPatch position={[2.0, 0.1, 5.0]} />
      <DetailPatch position={[-2.2, 0.1, 6.2]} />

      {/* ==========================================
          VILLAGE 2 VEGETATION (Hillside forest)
          ========================================== */}
      <Tree id="v2_dec_1" position={[-55.0, 0.8, -50.0]} scale={[1.1, 1.25, 1.15]} rotation={[0, 0.45, 0]} />
      <PineTree id="v2_pine_1" position={[-56.5, 0.8, -52.0]} scale={[1.25, 1.4, 1.25]} />
      <PineTree id="v2_pine_2" position={[-58.5, 0.8, -48.0]} scale={[1.1, 1.15, 1.1]} />
      <Tree id="v2_dec_2" position={[-52.0, 0.8, -54.5]} scale={[0.95, 1.05, 0.95]} rotation={[0, -0.2, 0]} />

      <PineTree id="v2_pine_3" position={[-33.0, 0.8, -44.5]} scale={[1.3, 1.45, 1.3]} />
      <PineTree id="v2_pine_4" position={[-36.5, 0.8, -42.0]} scale={[1.05, 1.15, 1.05]} />
      <Tree id="v2_dec_3" position={[-30.0, 0.8, -45.0]} scale={[1.2, 1.2, 1.2]} rotation={[0, 0.8, 0]} />

      <Tree id="v2_dec_4" position={[-30.0, 0.85, -20.5]} scale={[1.1, 1.15, 1.1]} rotation={[0, -0.6, 0]} />
      <PineTree id="v2_pine_5" position={[-35.0, 0.85, -21.0]} scale={[1.35, 1.3, 1.35]} />
      <PineTree id="v2_pine_6" position={[-32.0, 0.85, -18.0]} scale={[1.1, 1.2, 1.1]} />

      <Tree id="v2_dec_5" position={[-16.0, 0.25, -19.0]} scale={[1.1, 1.05, 1.1]} rotation={[0, 0.3, 0]} />
      <PineTree id="v2_pine_7" position={[-20.0, 0.45, -16.0]} scale={[1.2, 1.3, 1.2]} />
      <PineTree id="v2_pine_8" position={[-23.0, 0.6, -21.0]} scale={[0.95, 1.1, 0.95]} />
      <Tree id="v2_dec_6" position={[-25.5, 0.65, -25.0]} scale={[1.25, 1.35, 1.25]} rotation={[0, -0.85, 0]} />

      {/* Understory details */}
      <Bush position={[-37.5, 0.8, -33.5]} scale={[1.1, 1.1, 1.1]} />
      <Bush position={[-32.5, 0.75, -39.0]} scale={[0.9, 0.9, 0.9]} />
      <Bush position={[-26.5, 0.8, -29.5]} scale={[1.15, 1.15, 1.15]} />

      {/* Wild Mushrooms */}
      <Mushrooms position={[-32.0, 0.8, -33.0]} />
      <Mushrooms position={[-51.0, 0.8, -52.5]} />
      <Mushrooms position={[-21.0, 0.5, -19.0]} />
      
      {/* Fallen Leaves details */}
      <FallenLeaves position={[-53.0, 0.8, -53.5]} />
      <FallenLeaves position={[-33.0, 0.8, -43.0]} />
      <FallenLeaves position={[-25.5, 0.65, -23.5]} />
    </group>
  );
}
