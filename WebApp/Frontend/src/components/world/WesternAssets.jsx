import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PineTree } from './Vegetation';
import { Rock } from './Rocks';
import { CumberlandFallsLogBridge } from '../bridges';

// ============================================================================
// 1. KEY BUILDINGS (VALENTINE FRONTIER TOWN)
// ============================================================================

// 1.1 SAINTS HOTEL (Two-story wooden hotel, balcony, lanterns, covered entrance)
export function WSHotel({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Structure (Two Story) */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 4.4, 4.4]} />
        <meshStandardMaterial color="#d6c6b0" roughness={0.9} flatShading={true} /> {/* Faded cream */}
      </mesh>

      {/* Stovepipe Chimney */}
      <mesh position={[-1.8, 4.8, -0.8]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Rear Kitchen & Laundry Lean-To Extension */}
      <group position={[0, 0, -2.8]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 2.6, 1.6]} />
          <meshStandardMaterial color="#b45309" roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.7, 0]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[3.8, 0.08, 1.8]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        {/* Rear Service Door */}
        <mesh position={[0, 0.9, -0.81]}>
          <boxGeometry args={[0.7, 1.4, 0.04]} />
          <meshStandardMaterial color="#271b12" />
        </mesh>
      </group>
      
      {/* High Front Facade */}
      <mesh position={[0, 4.7, 2.21]} castShadow>
        <boxGeometry args={[5.2, 0.8, 0.08]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} /> {/* Faded brown */}
      </mesh>
      {/* Signboard */}
      <mesh position={[0, 4.7, 2.26]}>
        <boxGeometry args={[3.2, 0.45, 0.04]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Hotel Text Plate (Simple yellow box details for text silhouette) */}
      <mesh position={[0, 4.7, 2.29]}>
        <boxGeometry args={[2.5, 0.15, 0.02]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={0.2} />
      </mesh>

      {/* Raised Porch Deck */}
      <mesh position={[0, 0.25, 2.9]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 0.5, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>

      {/* Balcony Deck */}
      <mesh position={[0, 2.3, 2.9]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 0.1, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>

      {/* Balcony Posts */}
      {[-2.3, -0.8, 0.8, 2.3].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 1.25, 3.5]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 2.0, 4]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}

      {/* Balcony Railings */}
      <mesh position={[0, 2.8, 3.5]} castShadow>
        <boxGeometry args={[4.8, 0.8, 0.03]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>

      {/* Balcony Lanterns */}
      {[-2.0, 2.0].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 2.7, 2.25]}>
          <boxGeometry args={[0.15, 0.25, 0.15]} />
          <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={2.5} />
        </mesh>
      ))}

      {/* Doors and Windows */}
      <mesh position={[0, 0.9, 2.21]}>
        <boxGeometry args={[0.7, 1.4, 0.06]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      {/* Windows 1st Floor */}
      <mesh position={[-1.6, 1.2, 2.21]}>
        <boxGeometry args={[0.6, 1.0, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.5} />
      </mesh>
      <mesh position={[1.6, 1.2, 2.21]}>
        <boxGeometry args={[0.6, 1.0, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.5} />
      </mesh>
      {/* Windows 2nd Floor */}
      {[-1.6, 0, 1.6].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 3.2, 2.21]}>
          <boxGeometry args={[0.6, 1.0, 0.04]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

// 1.2 WORTHS GENERAL STORE (Porch, large signs, display windows, clutter barrels)
export function WSStore({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Building Body */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 3.6, 3.6]} />
        <meshStandardMaterial color="#3f6212" roughness={0.9} flatShading={true} /> {/* Muted green */}
      </mesh>

      {/* Front False Facade */}
      <mesh position={[0, 4.1, 1.81]} castShadow>
        <boxGeometry args={[4.6, 0.9, 0.06]} />
        <meshStandardMaterial color="#365314" roughness={0.9} />
      </mesh>

      {/* Hanging Shop Sign */}
      <mesh position={[0, 3.3, 2.6]} castShadow>
        <boxGeometry args={[2.2, 0.4, 0.06]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 3.3, 2.64]}>
        <boxGeometry args={[1.6, 0.15, 0.02]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>

      {/* Front Porch and Canopy */}
      <mesh position={[0, 0.25, 2.5]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.5, 1.4]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.8, 2.5]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[4.6, 0.06, 1.5]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {/* Porch posts */}
      {[-2.1, 2.1].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 1.4, 3.1]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.4, 4]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}

      {/* Display Windows */}
      <mesh position={[-1.1, 1.2, 1.81]}>
        <boxGeometry args={[1.0, 1.2, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>
      <mesh position={[1.1, 1.2, 1.81]}>
        <boxGeometry args={[1.0, 1.2, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>
      {/* Main Door */}
      <mesh position={[0, 1.0, 1.81]} castShadow>
        <boxGeometry args={[0.7, 1.6, 0.06]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>

      {/* Porch Clutter: Barrel and Crate */}
      <mesh position={[-1.7, 0.65, 2.5]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[1.7, 0.6, 2.4]} castShadow>
        <boxGeometry args={[0.35, 0.35, 0.35]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 1.3 SMITHFIELD'S SALOON (Large facade, porch, swing doors, outdoor barrels, hitching rails)
export function WSSaloon({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Building Frame */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 4.4, 4.4]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading={true} /> {/* Weathered brown */}
      </mesh>

      {/* Interior Floorboards (Walkable Playable Interior Floor) */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[5.0, 0.08, 4.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>

      {/* Saloon Bar Counter & Taps */}
      <group position={[-1.8, 0.2, -0.8]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.8, 1.0, 2.4]} />
          <meshStandardMaterial color="#451a03" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.9, 0.08, 2.5]} />
          <meshStandardMaterial color="#b45309" roughness={0.6} />
        </mesh>
      </group>

      {/* Interior Poker Tables & Chairs */}
      <group position={[1.2, 0.2, 0.5]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.7, 0.7, 0.9, 8]} />
          <meshStandardMaterial color="#365314" roughness={0.7} />
        </mesh>
      </group>

      {/* Interior Staircase to 2nd Floor Balcony */}
      <group position={[2.0, 0.2, -1.2]}>
        {[0, 1, 2, 3, 4, 5, 6].map((stepIdx) => (
          <mesh key={stepIdx} position={[0, stepIdx * 0.25, stepIdx * 0.28]} castShadow>
            <boxGeometry args={[0.8, 0.12, 0.32]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Decorative Front Facade */}
      <mesh position={[0, 4.6, 2.21]} castShadow>
        <boxGeometry args={[5.5, 1.1, 0.08]} />
        <meshStandardMaterial color="#3d281e" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Saloon Sign */}
      <mesh position={[0, 4.6, 2.27]}>
        <boxGeometry args={[3.6, 0.5, 0.04]} />
        <meshStandardMaterial color="#7f1d1d" />
      </mesh>
      <mesh position={[0, 4.6, 2.3]}>
        <boxGeometry args={[2.8, 0.18, 0.02]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>

      {/* Raised Porch Platform */}
      <mesh position={[0, 0.25, 2.9]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.5, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>

      {/* Balcony Deck */}
      <mesh position={[0, 2.3, 2.9]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.1, 1.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>

      {/* Porch posts */}
      {[-2.5, -0.8, 0.8, 2.5].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 1.25, 3.5]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.0, 4]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}

      {/* Balcony railings */}
      <mesh position={[0, 2.8, 3.5]} castShadow>
        <boxGeometry args={[5.2, 0.8, 0.03]} />
        <meshStandardMaterial color="#2d221e" roughness={0.9} />
      </mesh>

      {/* Swinging doors */}
      <group position={[0, 0.5, 2.22]}>
        <mesh position={[-0.45, 0.5, 0]} rotation={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.4, 0.9, 0.04]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
        <mesh position={[0.45, 0.5, 0]} rotation={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.4, 0.9, 0.04]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
      </group>

      {/* Saloon wide windows */}
      {[-1.5, 1.5].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 1.2, 2.21]} castShadow>
          <boxGeometry args={[0.9, 1.1, 0.04]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} />
        </mesh>
      ))}

      {/* Outside Barrels */}
      <mesh position={[-2.2, 0.65, 2.7]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[-2.3, 0.65, 2.3]} rotation={[Math.PI/2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.5, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>

      {/* Front Hitching Rail */}
      <WSHitchingPost position={[0, 0.16, 4.0]} />
    </group>
  );
}

// 1.4 VALENTINE SAVINGS BANK (Substantial, decorated, formal Western bank)
export function WSBank({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Solid brick-like structure */}
      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 4.8, 4.2]} />
        <meshStandardMaterial color="#7f5a43" roughness={0.9} flatShading={true} /> {/* Stone/Brick color */}
      </mesh>

      {/* Grand Columns */}
      {[-1.9, 1.9].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 2.4, 2.2]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 4.8, 6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
      ))}

      {/* Decorative Trim Top */}
      <mesh position={[0, 5.0, 2.11]} castShadow>
        <boxGeometry args={[4.8, 0.4, 0.3]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      {/* Sign */}
      <mesh position={[0, 4.3, 2.12]}>
        <boxGeometry args={[3.2, 0.45, 0.04]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 4.3, 2.15]}>
        <boxGeometry args={[2.5, 0.12, 0.02]} />
        <meshStandardMaterial color="#eab308" />
      </mesh>

      {/* Large Formal Entrance */}
      <mesh position={[0, 1.0, 2.11]} castShadow>
        <boxGeometry args={[0.9, 1.8, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} />
      </mesh>

      {/* Tall Bank Windows */}
      {[-1.0, 1.0].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 3.4, 2.11]}>
          <boxGeometry args={[0.65, 1.4, 0.04]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
        </mesh>
      ))}
      
      {/* Wooden Steps */}
      <mesh position={[0, 0.1, 2.4]} castShadow>
        <boxGeometry args={[2.5, 0.2, 0.6]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 1.5 SHERIFF'S OFFICE (Jail cell, wanted board, porch, hitching rail)
export function WSSheriff({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Office Base */}
      <mesh position={[-0.8, 1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 2.7, 3.0]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} flatShading={true} />
      </mesh>
      {/* Slanted Roof */}
      <mesh position={[-0.8, 2.75, 0]} rotation={[0.05, 0, 0]} castShadow>
        <boxGeometry args={[3.0, 0.15, 3.2]} />
        <meshStandardMaterial color="#2d0f07" roughness={0.8} />
      </mesh>

      {/* Sheriff Star Badge Sign */}
      <mesh position={[-0.8, 2.1, 1.52]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.26, 0.26, 0.04]} />
        <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* Jail Cell side extension */}
      <group position={[1.3, 0, 0]}>
        {/* Cell Back wall */}
        <mesh position={[0, 1.25, -1.4]} castShadow>
          <boxGeometry args={[1.4, 2.5, 0.2]} />
          <meshStandardMaterial color="#4b5563" roughness={0.95} flatShading={true} />
        </mesh>
        {/* Cell side wall */}
        <mesh position={[0.6, 1.25, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[2.8, 2.5, 0.2]} />
          <meshStandardMaterial color="#4b5563" roughness={0.95} flatShading={true} />
        </mesh>
        {/* Cell Roof */}
        <mesh position={[0, 2.45, 0]}>
          <boxGeometry args={[1.4, 0.1, 3.0]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
        {/* Iron Bars */}
        {[-0.6, -0.2, 0.2, 0.6].map((zVal, idx) => (
          <mesh key={idx} position={[-0.6, 1.2, zVal]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 2.4, 4]} />
            <meshStandardMaterial color="#1f2937" metalness={0.9} roughness={0.1} />
          </mesh>
        ))}
      </group>

      {/* Wanted Poster Board */}
      <group position={[-2.3, 0.16, 1.2]} rotation={[0, 0.2, 0]}>
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.8, 1.0, 0.06]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
        <mesh position={[-0.35, 0.8, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.6, 4]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        <mesh position={[0.35, 0.8, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.6, 4]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        {/* Small white poster sheets */}
        <mesh position={[-0.15, 0.9, 0.035]}>
          <boxGeometry args={[0.22, 0.3, 0.01]} />
          <meshStandardMaterial color="#fef08a" roughness={0.95} />
        </mesh>
        <mesh position={[0.18, 0.7, 0.035]}>
          <boxGeometry args={[0.2, 0.28, 0.01]} />
          <meshStandardMaterial color="#fef08a" roughness={0.95} />
        </mesh>
      </group>
    </group>
  );
}

// 1.6 DOCTOR'S OFFICE (Small medical shop, signs, porch)
export function WSDoctor({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Clinic body */}
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 2.5, 2.6]} />
        <meshStandardMaterial color="#0f766e" roughness={0.9} flatShading={true} /> {/* Faded teal/green */}
      </mesh>
      
      {/* Front Facade Trim */}
      <mesh position={[0, 2.7, 1.31]} castShadow>
        <boxGeometry args={[2.6, 0.5, 0.06]} />
        <meshStandardMaterial color="#115e59" roughness={0.8} />
      </mesh>
      {/* Sign */}
      <mesh position={[0, 2.7, 1.35]}>
        <boxGeometry args={[1.5, 0.28, 0.02]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Doctor Cross */}
      <mesh position={[-0.5, 2.7, 1.37]}>
        <boxGeometry args={[0.12, 0.12, 0.01]} />
        <meshStandardMaterial color="#b91c1c" />
      </mesh>

      {/* Entrance door */}
      <mesh position={[0.4, 0.8, 1.31]} castShadow>
        <boxGeometry args={[0.6, 1.4, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      
      {/* Display Window */}
      <mesh position={[-0.5, 1.1, 1.31]}>
        <boxGeometry args={[0.8, 1.0, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>
    </group>
  );
}

// 1.7 GUNSMITH (Narrow wood storefront, signs, porch, gun boxes)
export function WSGunsmith({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Narrow tall build body */}
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 3.2, 3.5]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading={true} />
      </mesh>
      
      {/* Front Facade */}
      <mesh position={[0, 3.65, 1.76]} castShadow>
        <boxGeometry args={[2.4, 0.9, 0.06]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
      {/* Sign */}
      <mesh position={[0, 3.65, 1.8]}>
        <boxGeometry args={[1.8, 0.4, 0.02]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {/* Porch canopy */}
      <mesh position={[0, 2.4, 2.3]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[2.4, 0.06, 1.2]} />
        <meshStandardMaterial color="#2d221e" />
      </mesh>
      {/* Porch posts */}
      {[-1.0, 1.0].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 1.2, 2.8]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.2, 4]} />
          <meshStandardMaterial color="#1e1b18" />
        </mesh>
      ))}

      {/* Display windows */}
      <mesh position={[-0.4, 1.1, 1.76]}>
        <boxGeometry args={[0.6, 1.0, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>
      {/* Door */}
      <mesh position={[0.5, 0.9, 1.76]} castShadow>
        <boxGeometry args={[0.6, 1.4, 0.04]} />
        <meshStandardMaterial color="#2d1c14" />
      </mesh>

      {/* Porch gun boxes */}
      <mesh position={[-0.8, 0.22, 2.3]} castShadow>
        <boxGeometry args={[0.3, 0.3, 0.8]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 1.8 LAW OFFICE (Tall formal wooden office, large upper windows, sign, balcony)
export function WSLawOffice({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Tall Nave body */}
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 5.2, 3.8]} />
        <meshStandardMaterial color="#334155" roughness={0.9} flatShading={true} /> {/* Faded slate blue */}
      </mesh>

      {/* High front pediment facade */}
      <mesh position={[0, 5.55, 1.91]} castShadow>
        <boxGeometry args={[3.7, 0.8, 0.06]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      
      {/* Front Platform sidewalk */}
      <mesh position={[0, 0.25, 2.5]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.5, 1.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>

      {/* Sign */}
      <mesh position={[0, 5.55, 1.95]}>
        <boxGeometry args={[2.4, 0.35, 0.02]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>

      {/* Doors and tall windows */}
      <mesh position={[0, 0.9, 1.91]} castShadow>
        <boxGeometry args={[0.7, 1.5, 0.04]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Windows 2nd floor */}
      {[-0.8, 0.8].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 3.6, 1.91]}>
          <boxGeometry args={[0.55, 1.3, 0.04]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

// 1.9 KEANE'S SALOON (Smaller secondary saloon)
export function WSKeanesSaloon({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Saloon body */}
      <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 2.9, 3.2]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.95} flatShading={true} /> {/* Dusty red */}
      </mesh>
      {/* Porch */}
      <mesh position={[0, 0.2, 2.1]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.4, 1.0]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Front swing doors */}
      <group position={[0, 0.4, 1.61]}>
        <mesh position={[-0.3, 0.4, 0]} rotation={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.3, 0.7, 0.03]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
        <mesh position={[0.3, 0.4, 0]} rotation={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[0.3, 0.7, 0.03]} />
          <meshStandardMaterial color="#b45309" roughness={0.8} />
        </mesh>
      </group>
      {/* Small signboard */}
      <mesh position={[0, 3.1, 1.61]} castShadow>
        <boxGeometry args={[2.0, 0.4, 0.04]} />
        <meshStandardMaterial color="#2d221e" />
      </mesh>
      <mesh position={[0, 3.1, 1.64]}>
        <boxGeometry args={[1.5, 0.15, 0.01]} />
        <meshStandardMaterial color="#eab308" />
      </mesh>
    </group>
  );
}

// 1.10 VALENTINE CHURCH (White chapel, steeple, bell, graveyard graves)
export function WSChurch({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Chapel Nave */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 3.6, 6.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} flatShading={true} /> {/* Clean white wood */}
      </mesh>

      {/* Roof */}
      <mesh position={[-1.2, 3.9, 0]} rotation={[0, 0, 0.6]} castShadow>
        <boxGeometry args={[2.8, 0.08, 7.0]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>
      <mesh position={[1.2, 3.9, 0]} rotation={[0, 0, -0.6]} castShadow>
        <boxGeometry args={[2.8, 0.08, 7.0]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>

      {/* Front Steeple Tower */}
      <mesh position={[0, 3.8, 2.6]} castShadow>
        <boxGeometry args={[1.6, 4.4, 1.6]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>
      {/* Steple Cone Roof */}
      <mesh position={[0, 6.8, 2.6]} castShadow>
        <coneGeometry args={[1.0, 2.2, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.2} roughness={0.6} />
      </mesh>
      {/* Steeple Cross */}
      <mesh position={[0, 8.2, 2.6]} castShadow>
        <boxGeometry args={[0.08, 0.9, 0.08]} />
        <meshStandardMaterial color="#eab308" metalness={0.9} />
      </mesh>
      <mesh position={[0, 8.35, 2.6]} castShadow>
        <boxGeometry args={[0.5, 0.08, 0.08]} />
        <meshStandardMaterial color="#eab308" metalness={0.9} />
      </mesh>

      {/* Church Bell inside tower cutout */}
      <mesh position={[0, 5.0, 2.6]} castShadow>
        <cylinderGeometry args={[0.18, 0.26, 0.4, 6]} />
        <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Arched windows (Side walls) */}
      {[-2.0, 0, 2.0].map((zVal, idx) => (
        <group key={idx}>
          <mesh position={[-2.12, 1.8, zVal]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.04, 6]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
          </mesh>
          <mesh position={[2.12, 1.8, zVal]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.04, 6]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}

      {/* Wooden Steps */}
      <mesh position={[0, 0.16, 3.6]} castShadow>
        <boxGeometry args={[1.5, 0.32, 0.4]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
    </group>
  );
}

// 1.11 LIVERY STABLE (Stable barn, horse grooming, feed stalls)
export function WSStable({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Barn Body */}
      <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.5, 4.6, 7.5]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.95} flatShading={true} /> {/* Red wood */}
      </mesh>

      {/* Gambrel Barn Roof */}
      <mesh position={[-2.15, 5.25, 0]} rotation={[0, 0, 0.5]} castShadow>
        <boxGeometry args={[3.2, 0.1, 7.7]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      <mesh position={[2.15, 5.25, 0]} rotation={[0, 0, -0.5]} castShadow>
        <boxGeometry args={[3.2, 0.1, 7.7]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      <mesh position={[0, 5.85, 0]} castShadow>
        <boxGeometry args={[2.5, 0.1, 7.7]} />
        <meshStandardMaterial color="#111827" roughness={0.7} />
      </mesh>

      {/* Sliding Barn Doors */}
      <group position={[0, 0.1, 3.76]}>
        <mesh position={[-1.25, 1.2, 0]} castShadow>
          <boxGeometry args={[1.4, 2.4, 0.08]} />
          <meshStandardMaterial color="#450a0a" roughness={0.9} />
        </mesh>
        <mesh position={[1.25, 1.2, 0]} castShadow>
          <boxGeometry args={[1.4, 2.4, 0.08]} />
          <meshStandardMaterial color="#450a0a" roughness={0.9} />
        </mesh>
      </group>

      {/* Loft Window and Hay */}
      <mesh position={[0, 3.8, 3.77]}>
        <boxGeometry args={[1.1, 0.9, 0.04]} />
        <meshStandardMaterial color="#3b2b1e" />
      </mesh>
      <mesh position={[0, 3.4, 3.9]} rotation={[0.4, 0, 0]}>
        <boxGeometry args={[0.9, 0.35, 0.45]} />
        <meshStandardMaterial color="#eab308" roughness={0.95} />
      </mesh>

      {/* Stables Stalls Divider side extension */}
      <group position={[-4.5, 0, -1.0]} rotation={[0, 0, 0]}>
        {/* Stall posts */}
        {[-2.0, 0, 2.0].map((zVal, idx) => (
          <group key={idx}>
            <mesh position={[0, 0.8, zVal]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 1.6, 4]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[0.6, 0.4, zVal]} rotation={[Math.PI/2, 0, 0]} castShadow>
              <boxGeometry args={[1.2, 0.8, 0.04]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

// 1.12 VALENTINE RAILWAY STATION (WSTrainStation)
export function WSTrainStation({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Station Building Body */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.0, 3.6, 6.0]} />
        <meshStandardMaterial color="#451a03" roughness={0.85} flatShading />
      </mesh>
      {/* Slanted Shingle Roof */}
      <mesh position={[0, 3.8, 0]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[15.2, 0.4, 7.2]} />
        <meshStandardMaterial color="#1e1b18" roughness={0.9} />
      </mesh>
      {/* Overhang Porch Roof along Platform */}
      <mesh position={[0, 2.8, -3.8]} rotation={[-0.1, 0, 0]} castShadow>
        <boxGeometry args={[15.0, 0.15, 2.5]} />
        <meshStandardMaterial color="#271b12" roughness={0.9} />
      </mesh>
      {/* Porch Support Pillars */}
      {[-6.8, -3.4, 0, 3.4, 6.8].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 1.4, -4.8]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 2.8, 6]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
      ))}

      {/* Ticket Window & Post Office Counter */}
      <mesh position={[-3.0, 1.4, -3.02]} castShadow>
        <boxGeometry args={[1.4, 1.2, 0.1]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      <mesh position={[-3.0, 1.6, -3.05]}>
        <boxGeometry args={[0.8, 0.6, 0.05]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.7} />
      </mesh>
      
      {/* Station Signplate */}
      <mesh position={[0, 3.1, -3.85]}>
        <boxGeometry args={[4.5, 0.55, 0.08]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      
      {/* Station Lanterns */}
      {[-4.5, 0, 4.5].map((xVal, idx) => (
        <group key={idx} position={[xVal, 2.5, -4.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.12, 0.35, 6]} />
            <meshStandardMaterial color="#fbbf24" emissive="#eab308" emissiveIntensity={1.5} />
          </mesh>
          <pointLight intensity={1.2} color="#fbbf24" distance={6} />
        </group>
      ))}

      {/* Passenger Bench */}
      <group position={[2.0, 0.6, -4.2]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[1.5, 0.06, 0.45]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        <mesh position={[0, 0.6, -0.2]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[1.5, 0.45, 0.06]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        {[-0.6, 0.6].map((xVal, idx) => (
          <mesh key={idx} position={[xVal, 0.15, 0]} castShadow>
            <boxGeometry args={[0.04, 0.3, 0.4]} />
            <meshStandardMaterial color="#1f2937" metalness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}


// ============================================================================
// 2. LIVESTOCK DISTRICT ASSETS
// ============================================================================

// 2.1 CATTLE PEN / HORSE PEN (Wooden fences and gate)
export function WSLivestockPen({ position, rotation = [0, 0, 0], scale = [1, 1, 1], width = 4.5, depth = 4.5 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 4 Corner Posts */}
      <mesh position={[-width/2, 0.6, -depth/2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 4]} />
        <meshStandardMaterial color="#3b2b1e" roughness={0.9} />
      </mesh>
      <mesh position={[width/2, 0.6, -depth/2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 4]} />
        <meshStandardMaterial color="#3b2b1e" roughness={0.9} />
      </mesh>
      <mesh position={[-width/2, 0.6, depth/2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 4]} />
        <meshStandardMaterial color="#3b2b1e" roughness={0.9} />
      </mesh>
      <mesh position={[width/2, 0.6, depth/2]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 4]} />
        <meshStandardMaterial color="#3b2b1e" roughness={0.9} />
      </mesh>

      {/* Horizontal Rails */}
      {/* Back Rail */}
      <mesh position={[0, 0.4, -depth/2]} castShadow>
        <boxGeometry args={[width, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 0.8, -depth/2]} castShadow>
        <boxGeometry args={[width, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      
      {/* Front Rail (with gate space) */}
      <mesh position={[-width/4, 0.4, depth/2]} castShadow>
        <boxGeometry args={[width/2, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[-width/4, 0.8, depth/2]} castShadow>
        <boxGeometry args={[width/2, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>

      {/* Left Rail */}
      <mesh position={[-width/2, 0.4, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[depth, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[-width/2, 0.8, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[depth, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>

      {/* Right Rail */}
      <mesh position={[width/2, 0.4, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[depth, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[width/2, 0.8, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[depth, 0.08, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
    </group>
  );
}

// 2.2 AUCTION YARD BARRICADE (Circular or hexagonal large pen)
export function WSAuctionYard({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Hexagonal Rail System */}
      {Array.from({ length: 6 }).map((_, idx) => {
        const angle = (idx * Math.PI) / 3;
        const xVal = Math.sin(angle) * 3.8;
        const zVal = Math.cos(angle) * 3.8;
        return (
          <group key={idx} position={[xVal, 0, zVal]} rotation={[0, angle + Math.PI/2, 0]}>
            {/* Post */}
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 1.2, 4]} />
              <meshStandardMaterial color="#3b2b1e" />
            </mesh>
            {/* Rails */}
            <mesh position={[2.0, 0.4, 0]} castShadow>
              <boxGeometry args={[4.0, 0.08, 0.04]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[2.0, 0.8, 0]} castShadow>
              <boxGeometry args={[4.0, 0.08, 0.04]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
          </group>
        );
      })}
      {/* Central Auction Stand */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[1.0, 1.1, 0.8, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 2.3 WATER TROUGH / FEED TROUGH
export function WSTrough({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden container */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.45, 1.5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Water layer inside */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.7, 0.02, 1.4]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.85} roughness={0.05} />
      </mesh>
    </group>
  );
}

// 2.4 HAYSTACK / HAY BALE
export function WSHayStack({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[-0.35, 0.22, 0]} rotation={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.8, 0.45, 0.6]} />
        <meshStandardMaterial color="#eab308" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[0.35, 0.22, -0.1]} rotation={[0, -0.25, 0]} castShadow>
        <boxGeometry args={[0.8, 0.45, 0.6]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.95} flatShading={true} />
      </mesh>
      {/* Stacked above */}
      <mesh position={[0, 0.6, -0.05]} rotation={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.8, 0.45, 0.6]} />
        <meshStandardMaterial color="#eab308" roughness={0.95} flatShading={true} />
      </mesh>
    </group>
  );
}


// ============================================================================
// 3. STREET PROPS
// ============================================================================

// 3.1 TIMBER TELEGRAPH POLE WITH GLASS INSULATORS (WSTelegraphPole)
export function WSTelegraphPole({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Timber Pole */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, 5.0, 8]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Crossarm 1 */}
      <mesh position={[0, 4.4, 0]} castShadow>
        <boxGeometry args={[1.6, 0.1, 0.1]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Crossarm 2 */}
      <mesh position={[0, 4.8, 0]} castShadow>
        <boxGeometry args={[1.6, 0.1, 0.1]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Glass Insulators */}
      {[-0.7, -0.2, 0.2, 0.7].map((xVal, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[xVal, 4.5, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.12, 6]} />
            <meshStandardMaterial color="#06b6d4" transparent opacity={0.8} />
          </mesh>
          <mesh position={[xVal, 4.9, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.12, 6]} />
            <meshStandardMaterial color="#06b6d4" transparent opacity={0.8} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

// 3.2 HITCHING POST
export function WSHitchingPost({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[-0.6, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 4]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 4]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.4, 4]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
    </group>
  );
}

// 3.3 WINDMILL
export function WSWindmill({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  const fanRef = useRef();

  useFrame((state) => {
    if (fanRef.current) {
      const time = state.clock.getElapsedTime();
      fanRef.current.rotation.z = time * 2.2;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Tower */}
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.25, 4.4, 4]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Gearbox platform */}
      <mesh position={[0, 4.45, 0]} castShadow>
        <boxGeometry args={[0.3, 0.15, 0.3]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {/* Rotating Fan */}
      <group ref={fanRef} position={[0, 4.58, 0.22]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.1, 6]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.8} />
        </mesh>
        {Array.from({ length: 8 }).map((_, idx) => {
          const angle = (idx * Math.PI) / 4;
          return (
            <mesh key={idx} position={[Math.sin(angle)*0.45, Math.cos(angle)*0.45, 0]} rotation={[0, 0, -angle]} castShadow>
              <boxGeometry args={[0.1, 0.8, 0.015]} />
              <meshStandardMaterial color="#7f8c8d" metalness={0.9} roughness={0.25} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

// 3.4 BARREL
export function WSBarrel({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.7, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} flatShading={true} />
      </mesh>
    </group>
  );
}

// 3.5 CRATE
export function WSCrate({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.4, 0.42]} />
        <meshStandardMaterial color="#b45309" roughness={0.95} flatShading={true} />
      </mesh>
    </group>
  );
}

// 3.6 WAGON (Supply wagon)
export function WSWagon({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Box base */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.35, 1.8]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.95} />
      </mesh>
      {/* Wheels */}
      {[-0.52, 0.52].map((xVal) => (
        <group key={xVal}>
          <mesh position={[xVal, 0.4, -0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.08, 6]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.8} />
          </mesh>
          <mesh position={[xVal, 0.4, 0.5]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.08, 6]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Hitch shaft */}
      <mesh position={[0, 0.35, 1.2]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.08, 0.08, 0.9]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// 3.7 WOODEN SIDEWALK
export function WSWoodenSidewalk({ position, rotation = [0, 0, 0], scale = [1, 1, 1], width = 5.0 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.15, 1.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {[-width / 2 + 0.2, width / 2 - 0.2].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, -0.15, 0.52]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.4, 4]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}
    </group>
  );
}

export { WSWoodenSidewalk as WSSidewalk };

// 3.8 LANTERN (Small glowing lantern)
export function WSLantern({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.12, 0.25, 0.12]} />
        <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={3.0} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.15, 0.05, 0.15]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// 3.9 ROAD BENCH
export function WSBench({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.4, 0.06, 0.4]} />
        <meshStandardMaterial color="#7c2d12" />
      </mesh>
      <mesh position={[0, 0.15, -0.16]} castShadow>
        <boxGeometry args={[1.3, 0.3, 0.05]} />
        <meshStandardMaterial color="#7c2d12" />
      </mesh>
    </group>
  );
}

// 3.10 SMALL CART
export function WSCart({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.6, 0.22, 1.0]} />
        <meshStandardMaterial color="#b45309" />
      </mesh>
      {[-0.34, 0.34].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 0.3, 0]} rotation={[0, 0, Math.PI/2]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.05, 5]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>
      ))}
    </group>
  );
}


// ============================================================================
// 4. ANIMALS (LOW-POLY FRONTIER LIVESTOCK)
// ============================================================================

// (Upgraded animated WSHorse and WSCow are located in Section 4 below)


// ============================================================================
// 5. UNIFIED FRONT-TOWN SCENE COORDINATOR (VALENTINE FRONTIER MAP LAYOUT)
// ============================================================================

export function ValentineLayout() {
  return (
    <group>
      {/* ==================================================
          A. VALENTINE MAIN COMMERCIAL STREET (Shifted to z = 65, dx = -40)
          ================================================== */}
      {/* North Side Shops (face south towards z = 65) */}
      <WSHotel position={[-78.0, 0.16, 74.0]} rotation={[0, Math.PI, 0]} />
      <WSSaloon position={[-55.0, 0.16, 74.0]} rotation={[0, Math.PI, 0]} /> {/* Smithfield's Saloon */}
      <WSStore position={[-30.0, 0.16, 74.0]} rotation={[0, Math.PI, 0]} /> {/* Worth's General Store */}
      <WSSheriff position={[-10.0, 0.16, 74.0]} rotation={[0, Math.PI, 0]} />
      <WSGunsmith position={[8.0, 0.16, 74.0]} rotation={[0, Math.PI, 0]} />
      
      {/* South Side Shops (face north towards z = 65) */}
      <WSBank position={[-65.0, 0.16, 56.0]} rotation={[0, 0, 0]} />
      <WSDoctor position={[-38.0, 0.16, 56.0]} rotation={[0, 0, 0]} />
      <WSLawOffice position={[-18.0, 0.16, 56.0]} rotation={[0, 0, 0]} />
      <WSKeanesSaloon position={[5.0, 0.16, 56.0]} rotation={[0, 0, 0]} />

      {/* Raised Wood Sidewalks */}
      {/* North Walkways */}
      <WSWoodenSidewalk position={[-78.0, 0.16, 71.8]} width={7.5} />
      <WSWoodenSidewalk position={[-55.0, 0.16, 71.8]} width={7.5} />
      <WSWoodenSidewalk position={[-30.0, 0.16, 71.8]} width={6.5} />
      <WSWoodenSidewalk position={[-10.0, 0.16, 71.8]} width={5.5} />
      <WSWoodenSidewalk position={[8.0, 0.16, 71.8]} width={4.0} />

      {/* South Walkways */}
      <WSWoodenSidewalk position={[-65.0, 0.16, 58.2]} width={6.5} />
      <WSWoodenSidewalk position={[-38.0, 0.16, 58.2]} width={4.0} />
      <WSWoodenSidewalk position={[-18.0, 0.16, 58.2]} width={5.2} />
      <WSWoodenSidewalk position={[5.0, 0.16, 58.2]} width={4.8} />

      {/* Telegraph Poles running along street */}
      {[-120, -80, -40, 0, 40].map((xVal, idx) => (
        <WSTelegraphPole key={idx} position={[xVal, 0.18, 61.8]} />
      ))}

      {/* Hitching posts */}
      <WSHitchingPost position={[-82.0, 0.16, 70.5]} />
      <WSHitchingPost position={[-60.0, 0.16, 70.5]} />
      <WSHitchingPost position={[-35.0, 0.16, 70.5]} />
      <WSHitchingPost position={[-6.0, 0.16, 70.5]} />
      <WSHitchingPost position={[-69.0, 0.16, 59.5]} />
      <WSHitchingPost position={[-58.0, 0.16, 59.5]} />
      <WSHitchingPost position={[-24.0, 0.16, 59.5]} />

      {/* Benches and Carts on street */}
      <WSBench position={[-24.0, 0.16, 71.0]} rotation={[0, Math.PI, 0]} />
      <WSBench position={[-4.0, 0.16, 71.0]} rotation={[0, Math.PI, 0]} />
      <WSCart position={[-90.0, 0.16, 69.0]} rotation={[0, 0.4, 0]} />
      <WSWagon position={[-68.0, 0.16, 60.8]} rotation={[0, -0.6, 0]} />

      {/* Standing Horses tied to Hitching Rails */}
      <WSHorse position={[-60.0, 0.16, 69.8]} rotation={[0, -Math.PI / 2, 0]} />
      <WSHorse position={[-35.0, 0.16, 69.8]} rotation={[0, Math.PI / 2, 0]} />
      <WSHorse position={[-69.0, 0.16, 60.2]} rotation={[0, Math.PI / 2, 0]} />

      {/* ==================================================
          B. SOUTHERN LIVESTOCK DISTRICT (Shifted clear of Rhodes-Saint Denis Highway Bridge)
          ================================================== */}
      {/* Giant Barn Stable */}
      <WSStable position={[-15.0, 0.2, 15.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* Livestock pens fence matrix */}
      <WSLivestockPen position={[-5.0, 0.18, 27.0]} width={6.0} depth={6.0} />
      <WSLivestockPen position={[3.0, 0.18, 27.0]} width={8.0} depth={6.0} />
      <WSLivestockPen position={[-5.0, 0.18, 10.0]} width={6.0} depth={6.0} />
      <WSLivestockPen position={[3.0, 0.18, 10.0]} width={8.0} depth={6.0} />

      {/* Auction Yard */}
      <WSAuctionYard position={[-25.0, 0.18, 15.0]} />

      {/* Windmill Water Pump */}
      <WSWindmill position={[-85.0, 0.2, -10.0]} />

      {/* Cattle and horses grazing inside pens */}
      <WSCow position={[-3.0, 0.18, 29.0]} rotation={[0, 1.2, 0]} />
      <WSCow position={[1.0, 0.18, 25.0]} rotation={[0, -0.6, 0]} />
      <WSCow position={[-1.0, 0.18, 13.0]} rotation={[0, 2.2, 0]} />
      <WSHorse position={[-23.0, 0.18, 17.0]} rotation={[0, 0.5, 0]} />

      {/* Troughs, hay and clutter */}
      <WSTrough position={[3.0, 0.18, 29.0]} rotation={[0, Math.PI / 2, 0]} />
      <WSHayStack position={[-20.0, 0.2, 33.0]} />
      <WSWagon position={[-28.0, 0.2, 19.0]} rotation={[0, 0.8, 0]} />

      {/* ==================================================
          C. EAST CHURCH & RESIDENTIAL EDGE
          ================================================== */}
      {/* Tall white Church steeple */}
      <WSChurch position={[55.0, 0.35, 65.0]} rotation={[0, -Math.PI / 2, 0]} />
      
      {/* Gravestones */}
      {[-8.0, -10.0, -12.0].map((xOff, idx) => (
        <group key={idx}>
          <mesh position={[48.0 + xOff, 0.35, 70.0 + idx * 1.5]} rotation={[0.1, 0.2, -0.05]} castShadow>
            <boxGeometry args={[0.1, 0.6, 0.35]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          <mesh position={[48.0 + xOff + 3.0, 0.35, 60.0 - idx * 1.5]} rotation={[-0.1, -0.3, 0.15]} castShadow>
            <boxGeometry args={[0.1, 0.5, 0.3]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Scattered outskirt residential cabins */}
      <SheriffCabin position={[45.0, 0.32, 43.0]} rotation={[0, -1.0, 0]} />
      <SheriffCabin position={[75.0, 0.38, 77.0]} rotation={[0, 2.5, 0]} />

      {/* ==================================================
          D. SOUTHEAST RAILWAY ZONE (Near Hangar/Airstrip)
          ================================================== */}
      {/* Train station platform */}
      <WSTrainStation position={[40.0, 0.24, -3.0]} />
      {/* Platform bench */}
      <WSBench position={[42.0, 0.54, -3.5]} rotation={[0, 0, 0]} />

      {/* Train tracks */}
      <WSTrainTracks position={[50.0, 0.22, -7.0]} rotation={[0, Math.PI / 2, 0]} length={150.0} />

      {/* Steam Train */}
      <WSTrainCar position={[55.0, 0.22, -7.0]} rotation={[0, -Math.PI / 2, 0]} />
      
      {/* Passenger Carriage */}
      <group position={[70.0, 0.22, -7.0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[1.3, 1.4, 3.2]} />
          <meshStandardMaterial color="#7f1d1d" metalness={0.7} />
        </mesh>
        {[-1.2, 1.2].map((zVal, idx) => (
          <mesh key={idx} position={[0, 0.35, zVal]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 1.4, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        ))}
      </group>

      {/* ==================================================
          G. HEARTLAND VEGETATION SCATTER
          ================================================== */}
      {/* Cumberland Tall Pine tree forests */}
      <PineTree id="u_pine_1" position={[-130.0, 1.8, 175.0]} scale={[1.4, 1.6, 1.4]} />
      <PineTree id="u_pine_2" position={[-160.0, 2.6, 195.0]} scale={[1.2, 1.4, 1.2]} />
      <PineTree id="u_pine_3" position={[-90.0, 1.1, 170.0]} scale={[1.3, 1.5, 1.3]} />
      <PineTree id="u_pine_4" position={[65.0, 2.2, 165.0]} scale={[1.35, 1.55, 1.35]} />
      <PineTree id="u_pine_5" position={[80.0, 3.4, 180.0]} scale={[1.1, 1.3, 1.1]} />
      
      {/* Prairie outskirts pines */}
      <PineTree id="u_pine_6" position={[-160.0, 0.4, 25.0]} scale={[1.2, 1.3, 1.2]} />
      <PineTree id="u_pine_7" position={[100.0, 0.5, 30.0]} scale={[1.25, 1.4, 1.25]} />
      <PineTree id="u_pine_8" position={[-70.0, 0.4, 125.0]} scale={[1.0, 1.1, 1.0]} />
      <PineTree id="u_pine_9" position={[-20.0, 0.4, -45.0]} scale={[1.15, 1.3, 1.15]} />

      {/* Natural Rocks */}
      <Rock position={[-150.0, 2.5, 185.0]} scale={[3.0, 3.2, 3.0]} seed={701} color="#525d6b" />
      <Rock position={[72.0, 2.8, 173.0]} scale={[3.5, 3.8, 3.5]} seed={702} color="#525d6b" />
      <Rock position={[-170.0, 0.8, 5.0]} scale={[2.5, 2.2, 2.5]} seed={703} color="#475569" />
      <Rock position={[100.0, 0.9, 50.0]} scale={[2.2, 2.6, 2.2]} seed={704} color="#475569" />
    </group>
  );
}

// Sub-component: Small Wooden Cabin
function SheriffCabin({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 2.2, 2.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading={true} />
      </mesh>
      <mesh position={[-0.7, 2.3, 0]} rotation={[0, 0, 0.5]} castShadow>
        <boxGeometry args={[1.5, 0.08, 2.6]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0.7, 2.3, 0]} rotation={[0, 0, -0.5]} castShadow>
        <boxGeometry args={[1.5, 0.08, 2.6]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 1.0, 1.45]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[2.2, 0.05, 0.8]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 0.7, 1.21]} castShadow>
        <boxGeometry args={[0.5, 1.3, 0.04]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
    </group>
  );
}

// 5.1 RAILWAY TRACKS
export function WSTrainTracks({ position, rotation = [0, 0, 0], scale = [1, 1, 1], length = 40 }) {
  const tiesCount = Math.floor(length / 0.8);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden ties */}
      {Array.from({ length: tiesCount }).map((_, idx) => {
        const offset = -length / 2 + idx * 0.8;
        return (
          <mesh key={idx} position={[0, 0.04, offset]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.08, 0.24]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
        );
      })}
      {/* Metal rails */}
      <mesh position={[-0.45, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 0.08, length]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.45, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 0.08, length]} />
        <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

// 5.2 LOCOMOTIVE STEAM TRAIN
export function WSTrainCar({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Boiler */}
      <mesh position={[0, 1.0, 0.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 1.8, 8]} />
        <meshStandardMaterial color="#111827" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 1.25, -1.0]} castShadow>
        <boxGeometry args={[1.1, 1.1, 0.9]} />
        <meshStandardMaterial color="#7f1d1d" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Cabin Roof */}
      <mesh position={[0, 1.85, -1.0]} castShadow>
        <boxGeometry args={[1.2, 0.1, 1.0]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      {/* Smokestack */}
      <mesh position={[0, 1.6, 0.9]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.6, 6]} />
        <meshStandardMaterial color="#111827" metalness={0.9} />
      </mesh>
      {/* Cowcatcher */}
      <mesh position={[0, 0.35, 1.35]} rotation={[0.4, 0, 0]} castShadow>
        <coneGeometry args={[0.55, 0.5, 4]} />
        <meshStandardMaterial color="#1f2937" metalness={0.8} />
      </mesh>
      {/* Wheels */}
      {[-0.52, 0.52].map((xVal) => (
        <group key={xVal}>
          <mesh position={[xVal, 0.35, -0.8]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.12, 8]} />
            <meshStandardMaterial color="#111827" metalness={0.9} />
          </mesh>
          <mesh position={[xVal, 0.35, -0.1]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.12, 8]} />
            <meshStandardMaterial color="#111827" metalness={0.9} />
          </mesh>
          <mesh position={[xVal, 0.35, 0.6]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.12, 8]} />
            <meshStandardMaterial color="#111827" metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ============================================================================
// 6. CUMBERLAND FALLS & DAKOTA RIVER VALLEY REGION
// ============================================================================

export function CumberlandFallsLayout() {
  return (
    <group>
      {/* 1. Water Surface Planes */}
      <RiverWater />

      {/* 2. Waterfall Drops */}
      <WaterfallFlow />
      <FoamParticles />
      <MistSpray />

      {/* 3. Rock Cave Behind Waterfall */}
      <CaveCeiling />

      {/* 4. Fallen Log Bridge Crossing the River Pool */}
      <CumberlandFallsLogBridge position={[-134.0, -0.15, 18.0]} rotation={[0.2, 0, Math.PI / 2]} />

      {/* 5. Viewpoints & Wooden Fences */}
      <Viewpoint position={[-110.0, 1.2, 26.0]} rotation={[0, 0.4, 0]} />
      <Viewpoint position={[-116.0, 1.2, 29.0]} rotation={[0, 0.2, 0]} />

      {/* Fences transitioning from Valentine town */}
      {[-85, -95, -105].map((xVal, idx) => (
        <group key={idx} position={[xVal, 0.65, 33.0]} rotation={[0, -0.1, 0]}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.12, 0.8, 0.12]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[2, 0.4, 0]} castShadow>
            <boxGeometry args={[0.12, 0.8, 0.12]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[1, 0.6, 0]} castShadow>
            <boxGeometry args={[2.2, 0.08, 0.08]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[1, 0.25, 0]} castShadow>
            <boxGeometry args={[2.2, 0.08, 0.08]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* 6. Canyon Rocks & Sedimentary Shelves */}
      {/* Upper River canyon rocks */}
      <Rock position={[-90, 1.1, 26]} scale={[4, 3, 4]} seed={801} color="#525d6b" />
      <Rock position={[-100, 1.3, 10]} scale={[3.5, 4, 3.5]} seed={802} color="#475569" />
      
      {/* Lower River pool canyon rocks (steep canyon walls) */}
      <Rock position={[-132, 0.8, 8]} scale={[5, 6, 4]} seed={803} color="#3f4854" />
      <Rock position={[-135, 0.6, 28]} scale={[4, 5, 5]} seed={804} color="#3f4854" />
      <Rock position={[-150, 0.4, 5]} scale={[6, 5, 4]} seed={805} color="#525d6b" />
      <Rock position={[-158, 0.2, 25]} scale={[5, 4, 6]} seed={806} color="#475569" />

      {/* Shallow bank gravel piles */}
      <Rock position={[-124, -0.3, 23]} scale={[1.2, 0.6, 1.5]} seed={807} color="#525d6b" />
      <Rock position={[-129, -0.35, 12]} scale={[1.5, 0.8, 1.2]} seed={808} color="#525d6b" />

      {/* 7. Canyon Vegetation (Pines & bushes) */}
      <PineTree id="c_pine_1" position={[-85, 1.1, 28]} scale={[1.3, 1.6, 1.3]} />
      <PineTree id="c_pine_2" position={[-105, 1.4, 8]} scale={[1.4, 1.7, 1.4]} />
      <PineTree id="c_pine_3" position={[-130, 0.8, 6]} scale={[1.25, 1.5, 1.25]} />
      <PineTree id="c_pine_4" position={[-140, 0.6, 30]} scale={[1.35, 1.65, 1.35]} />
      <PineTree id="c_pine_5" position={[-155, 0.4, 28]} scale={[1.2, 1.4, 1.2]} />
      <PineTree id="c_pine_6" position={[-165, 0.3, 8]} scale={[1.3, 1.55, 1.3]} />

      {/* Small bushes near viewpoints */}
      {[-108, -112, -118].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 0.9 + idx * 0.1, 31.0]} castShadow>
          <sphereGeometry args={[0.45, 4, 4]} />
          <meshStandardMaterial color="#556b2f" roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// Waterfall Water Plane components
function RiverWater() {
  return null; // Handled by RDR2WaterSystem
}

// Waterfall main drops
function WaterfallFlow() {
  return (
    <group>
      {/* Shelf cascade 1: drops from upper river to middle shelf */}
      <mesh position={[-116.5, 0.11, 18]} rotation={[0, 0, 0.08]}>
        <boxGeometry args={[3, 0.05, 8]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.1} metalness={0.1} transparent opacity={0.9} flatShading />
      </mesh>
      {/* Shelf cascade 2: middle flow */}
      <mesh position={[-120, -0.1, 18]} rotation={[0, 0, 0.05]}>
        <boxGeometry args={[4, 0.05, 8]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.1} metalness={0.1} transparent opacity={0.9} flatShading />
      </mesh>
      {/* Shelf cascade 3: steep drop to lower pool */}
      <mesh position={[-123.5, -0.32, 18]} rotation={[0, 0, 0.08]}>
        <boxGeometry args={[3, 0.05, 8]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.1} metalness={0.1} transparent opacity={0.9} flatShading />
      </mesh>
    </group>
  );
}

// Explorable rocky cave ceiling behind waterfall
function CaveCeiling() {
  return (
    <group>
      {/* Cave rock ceiling blocks arching above the walkable ledge (y = 0.2) */}
      {[-122, -120, -118].map((xVal) => (
        <group key={xVal}>
          <mesh position={[xVal, 1.3, 14]} rotation={[0.4, 0.2, 0.5]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 1.2, 2.5]} />
            <meshStandardMaterial color="#4b5563" roughness={0.95} flatShading />
          </mesh>
          <mesh position={[xVal, 1.4, 18]} rotation={[0.1, -0.3, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 1.1, 2.8]} />
            <meshStandardMaterial color="#374151" roughness={0.98} flatShading />
          </mesh>
          <mesh position={[xVal, 1.3, 22]} rotation={[-0.3, 0.1, -0.4]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 1.3, 2.6]} />
            <meshStandardMaterial color="#4b5563" roughness={0.95} flatShading />
          </mesh>
        </group>
      ))}
      
      {/* Wet back wall of the cave */}
      {Array.from({ length: 6 }).map((_, idx) => {
        const zVal = 13 + idx * 2.0;
        return (
          <mesh key={idx} position={[-117.0, 0.7, zVal]} rotation={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 2.2, 2.2]} />
            <meshStandardMaterial color="#1f2937" roughness={0.99} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

// Animated foam particles falling along cascades
function FoamParticles() {
  const groupRef = useRef();
  const count = 15;
  const particles = useRef(
    Array.from({ length: count }).map(() => ({
      x: -115 - Math.random() * 10,
      z: 14 + Math.random() * 8,
      speed: 0.15 + Math.random() * 0.15,
      size: 0.15 + Math.random() * 0.25,
    }))
  );

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const meshes = groupRef.current.children;
    particles.current.forEach((p, idx) => {
      p.x -= p.speed * 12.0 * delta;
      if (p.x < -125.5) {
        p.x = -115;
        p.z = 14 + Math.random() * 8;
      }
      
      // Compute vertical profile of cascade shelves
      let py = 0.22;
      if (p.x < -122) {
        py = -0.2 - ((p.x + 122) / 3.5) * -0.25;
      } else if (p.x < -118) {
        py = 0.0 - ((p.x + 118) / 4.0) * -0.2;
      } else {
        py = 0.22 - ((p.x + 115) / 3.0) * -0.22;
      }
      
      if (meshes[idx]) {
        meshes[idx].position.set(p.x, py + 0.05, p.z);
      }
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, idx) => (
        <mesh key={idx} castShadow>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// Rising mist particles at base of waterfall
function MistSpray() {
  const groupRef = useRef();
  const count = 8;
  const bubbles = useRef(
    Array.from({ length: count }).map(() => ({
      x: -125.5 + (Math.random() - 0.5) * 2,
      z: 14 + Math.random() * 8,
      y: -0.45,
      speedY: 0.3 + Math.random() * 0.4,
      speedX: (Math.random() - 0.5) * 0.1,
      maxHeight: 0.5 + Math.random() * 1.5,
      scale: 0.4 + Math.random() * 0.6,
    }))
  );

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const meshes = groupRef.current.children;
    bubbles.current.forEach((b, idx) => {
      b.y += b.speedY * delta;
      b.x += b.speedX * delta;
      if (b.y > b.maxHeight) {
        b.y = -0.45;
        b.x = -125.5 + (Math.random() - 0.5) * 2;
        b.z = 14 + Math.random() * 8;
      }
      
      const currentScale = b.scale * (1.0 - (b.y - (-0.45)) / (b.maxHeight - (-0.45)));
      if (meshes[idx]) {
        meshes[idx].position.set(b.x, b.y, b.z);
        meshes[idx].scale.setScalar(Math.max(0.01, currentScale));
      }
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[0.5, 4, 4]} />
          <meshStandardMaterial color="#f0f9ff" transparent opacity={0.3} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// Wood viewpoint railings
function Viewpoint({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[-2, 0.4, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, 0.15]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[2, 0.4, 0]} castShadow>
        <boxGeometry args={[0.15, 0.8, 0.15]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[4.2, 0.1, 0.15]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[4.2, 0.1, 0.1]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
    </group>
  );
}

// ============================================================================
// 7. PLACEABLE MODULAR ASSETS FOR CUMBERLAND FALLS & DAKOTA RIVER
// ============================================================================

export function WSWaterfallMesh({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3, 0.1, 4]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.1} metalness={0.1} transparent opacity={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.8, 0.05, 0.5]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

export function WSRiverWater({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation ? rotation : [-Math.PI / 2, 0, 0]} scale={scale} receiveShadow>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial color="#0e7490" roughness={0.15} metalness={0.85} transparent opacity={0.7} flatShading />
    </mesh>
  );
}

export function WSRapids({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[-1.5, 0, 1.5].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 0.05, Math.sin(xVal) * 0.5]} castShadow>
          <boxGeometry args={[0.8, 0.1, 0.8]} />
          <meshStandardMaterial color="#f0f9ff" roughness={0.8} flatShading />
        </mesh>
      ))}
    </group>
  );
}

export function WSWaterFoam({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.12, 1.2]} />
        <meshStandardMaterial color="#0284c7" roughness={0.5} flatShading />
      </mesh>
    </group>
  );
}

export function WSWetRocks({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <boxGeometry args={[2, 1.2, 2]} />
      <meshStandardMaterial color="#27272a" roughness={0.98} metalness={0.1} flatShading />
    </mesh>
  );
}

export function WSCliffPiece({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <boxGeometry args={[4, 5, 2.5]} />
      <meshStandardMaterial color="#3f4854" roughness={0.95} flatShading />
    </mesh>
  );
}

export function WSLargeRock({ position, rotation, scale = [1, 1, 1], seed = 901 }) {
  return <Rock position={position} rotation={rotation} scale={scale.map(s => s * 3.0)} seed={seed} color="#525d6b" />;
}

export function WSMediumRock({ position, rotation, scale = [1, 1, 1], seed = 902 }) {
  return <Rock position={position} rotation={rotation} scale={scale.map(s => s * 1.8)} seed={seed} color="#475569" />;
}

export function WSSmallRock({ position, rotation, scale = [1, 1, 1], seed = 903 }) {
  return <Rock position={position} rotation={rotation} scale={scale.map(s => s * 0.5)} seed={seed} color="#64748b" />;
}

export function WSRockShelf({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <boxGeometry args={[5, 0.6, 3]} />
      <meshStandardMaterial color="#57534e" roughness={0.95} flatShading />
    </mesh>
  );
}

export function WSDeadTree({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.25, 2.4, 6]} />
        <meshStandardMaterial color="#451a03" roughness={0.99} flatShading />
      </mesh>
      <mesh position={[0.2, 0.6, 0.2]} rotation={[0.4, 0, 0.8]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.8, 5]} />
        <meshStandardMaterial color="#451a03" roughness={0.99} flatShading />
      </mesh>
    </group>
  );
}

export function WSFallenTree({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation ? rotation : [0, 0, Math.PI / 2]} scale={scale} castShadow receiveShadow>
      <cylinderGeometry args={[0.28, 0.32, 8.0, 6]} />
      <meshStandardMaterial color="#78350f" roughness={0.95} flatShading />
    </mesh>
  );
}

export function WSRiverBush({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <dodecahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color="#1b4332" roughness={0.9} flatShading />
    </mesh>
  );
}

export function WSDirtPath({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation ? rotation : [-Math.PI / 2, 0, 0]} scale={scale} receiveShadow>
      <planeGeometry args={[4, 6]} />
      <meshStandardMaterial color="#d4b28c" roughness={0.9} flatShading />
    </mesh>
  );
}

export function WSRockyPath({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation ? rotation : [-Math.PI / 2, 0, 0]} scale={scale} receiveShadow>
      <planeGeometry args={[4, 6]} />
      <meshStandardMaterial color="#9c8065" roughness={0.95} flatShading />
    </mesh>
  );
}

export function WSTrailCrossing({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation ? rotation : [-Math.PI / 2, 0, 0]} scale={scale} receiveShadow>
      <planeGeometry args={[6, 6]} />
      <meshStandardMaterial color="#8b7355" roughness={0.9} flatShading />
    </mesh>
  );
}

export function WSCamp({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.4, -0.8]} rotation={[0, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.0, 1.2, 4]} />
        <meshStandardMaterial color="#d97706" roughness={0.85} flatShading />
      </mesh>
      <WSCampfire position={[0, 0.05, 0.8]} />
    </group>
  );
}

export function WSTent({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <coneGeometry args={[1.2, 1.4, 4]} />
      <meshStandardMaterial color="#d97706" roughness={0.85} flatShading />
    </mesh>
  );
}

export function WSCampfire({ position, rotation, scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {Array.from({ length: 6 }).map((_, idx) => {
        const angle = (idx * Math.PI) / 3;
        return (
          <mesh key={idx} position={[Math.sin(angle) * 0.35, 0.04, Math.cos(angle) * 0.35]} castShadow>
            <dodecahedronGeometry args={[0.08, 0]} />
            <meshStandardMaterial color="#4b5563" roughness={0.95} flatShading />
          </mesh>
        );
      })}
      <mesh position={[0, 0.08, 0]} rotation={[0.4, 0.4, 0]} castShadow>
        <boxGeometry args={[0.4, 0.06, 0.06]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 0.18, 0]} castShadow>
        <coneGeometry args={[0.15, 0.3, 4]} />
        <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={1.5} roughness={0.1} />
      </mesh>
      <pointLight position={[0, 0.3, 0]} intensity={1.5} color="#fb923c" distance={4} />
    </group>
  );
}

// ----------------------------------------------------------------------------
// FRONTIER BACK BUILDINGS & UTILITY STRUCTURES
// ----------------------------------------------------------------------------

// Wooden Privy Outhouse
export function WSOuthouse({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Outhouse Body */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 2.2, 1.0]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading />
      </mesh>
      {/* Sloped Roof */}
      <mesh position={[0, 2.25, 0]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.1, 0.08, 1.1]} />
        <meshStandardMaterial color="#271b12" roughness={0.9} />
      </mesh>
      {/* Door with Crescent Cut Silhouette */}
      <mesh position={[0, 1.0, 0.51]} castShadow>
        <boxGeometry args={[0.65, 1.8, 0.04]} />
        <meshStandardMaterial color="#362215" roughness={0.9} />
      </mesh>
      {/* Crescent Cut Inset */}
      <mesh position={[0, 1.6, 0.53]}>
        <boxGeometry args={[0.15, 0.15, 0.02]} />
        <meshStandardMaterial color="#1c1917" />
      </mesh>
    </group>
  );
}

// Sloped Storage Shed (Firewood & Supplies)
export function WSStorageShed({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Shed Frame */}
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 2.4, 1.8]} />
        <meshStandardMaterial color="#5c3d2e" roughness={0.95} flatShading />
      </mesh>
      {/* Sloped Corrugated Roof */}
      <mesh position={[0, 2.45, 0]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[2.6, 0.08, 2.0]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Open Service Doorway */}
      <mesh position={[0, 0.9, 0.91]}>
        <boxGeometry args={[0.9, 1.7, 0.04]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
    </group>
  );
}

// Residential Log Cabin (Outskirts Housing)
export function WSResidentialCabin({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Log Cabin Walls */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 3.0, 3.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} flatShading />
      </mesh>
      {/* Stone Chimney */}
      <mesh position={[-1.6, 2.2, -0.8]} castShadow>
        <boxGeometry args={[0.7, 3.4, 0.7]} />
        <meshStandardMaterial color="#52525b" roughness={0.95} flatShading />
      </mesh>
      {/* Pitched Roof */}
      <mesh position={[0, 3.3, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <coneGeometry args={[2.8, 1.0, 4]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Porch & Door */}
      <mesh position={[0, 0.2, 2.0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 0.4, 0.8]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0, 1.1, 1.61]}>
        <boxGeometry args={[0.7, 1.5, 0.04]} />
        <meshStandardMaterial color="#271b12" />
      </mesh>
    </group>
  );
}

// Small Commercial Tradesman Office Shop
export function WSSmallCommercial({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wood Shop Body */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 3.0, 2.8]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} flatShading />
      </mesh>
      {/* Front Facade Parapet */}
      <mesh position={[0, 3.3, 1.41]} castShadow>
        <boxGeometry args={[3.4, 0.7, 0.06]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      {/* Front Porch Canopy */}
      <mesh position={[0, 2.2, 1.9]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[3.4, 0.06, 1.0]} />
        <meshStandardMaterial color="#271b12" />
      </mesh>
      {/* Door & Window */}
      <mesh position={[-0.6, 1.0, 1.41]}>
        <boxGeometry args={[0.7, 1.5, 0.04]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0.7, 1.2, 1.41]}>
        <boxGeometry args={[0.6, 0.8, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

// ----------------------------------------------------------------------------
// 4. LIVESTOCK & AUCTION DISTRICT ANIMALS, WORKERS, & STRUCTURES
// ----------------------------------------------------------------------------

// 4.1 ANIMATED HEREFORD / LONGHORN CATTLE (WSCow)
export function WSCow({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color = "#b45309" }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() + (position[0] * 3.7 + position[2] * 2.1);
    groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.8) * 0.06;
    groupRef.current.position.y = position[1] + Math.sin(t * 1.4) * 0.015;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Torso / Body */}
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.8, 1.6]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading />
      </mesh>
      {/* White Belly Patch */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[0.88, 0.7, 1.58]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Legs */}
      {[[-0.38, -0.6], [0.38, -0.6], [-0.38, 0.6], [0.38, 0.6]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.3, lz]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 0.6, 6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
      ))}
      {/* Neck & Head */}
      <group position={[0, 0.95, 0.85]}>
        <mesh position={[0, 0.15, 0.2]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.45, 0.5, 0.65]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        {/* Snout */}
        <mesh position={[0, -0.05, 0.5]}>
          <boxGeometry args={[0.3, 0.25, 0.25]} />
          <meshStandardMaterial color="#fbcfe8" roughness={0.8} />
        </mesh>
        {/* Horns */}
        <mesh position={[-0.28, 0.35, 0.1]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.02, 0.05, 0.35, 6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
        <mesh position={[0.28, 0.35, 0.1]} rotation={[0, 0, 0.4]}>
          <cylinderGeometry args={[0.02, 0.05, 0.35, 6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
        </mesh>
      </group>
      {/* Tail */}
      <mesh position={[0, 0.7, -0.85]} rotation={[-0.3, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.03, 0.6, 4]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// 4.2 ANIMATED WESTERN HORSE (WSHorse)
export function WSHorse({ position, rotation = [0, 0, 0], scale = [1, 1, 1], color = "#78350f" }) {
  const groupRef = useRef();
  const neckRef = useRef();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() + (position[0] * 2.3 + position[2] * 4.1);
    if (neckRef.current) {
      neckRef.current.rotation.x = Math.sin(t * 1.2) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Torso */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.75, 1.5]} />
        <meshStandardMaterial color={color} roughness={0.85} flatShading />
      </mesh>
      {/* Legs */}
      {[[-0.3, -0.55], [0.3, -0.55], [-0.3, 0.55], [0.3, 0.55]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.4, lz]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.8, 6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
      ))}
      {/* Neck & Head */}
      <group ref={neckRef} position={[0, 1.1, 0.7]}>
        <mesh position={[0, 0.3, 0.2]} rotation={[-0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.35, 0.7, 0.4]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
        {/* Head & Snout */}
        <mesh position={[0, 0.55, 0.45]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.3, 0.5]} />
          <meshStandardMaterial color={color} roughness={0.85} />
        </mesh>
        {/* Mane */}
        <mesh position={[0, 0.45, 0.05]} castShadow>
          <boxGeometry args={[0.08, 0.65, 0.25]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
      </group>
      {/* Tail */}
      <mesh position={[0, 0.9, -0.8]} rotation={[-0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.06, 0.75, 4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {/* Leather Saddle */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[0.72, 0.12, 0.55]} />
        <meshStandardMaterial color="#451a03" roughness={0.7} />
      </mesh>
    </group>
  );
}

// 4.3 RANCHER & LIVESTOCK WORKER NPC (WSRanchWorker)
export function WSRanchWorker({ position, rotation = [0, 0, 0], scale = [1, 1, 1], shirtColor = "#b45309", hatColor = "#78350f" }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() + (position[0] * 1.9 + position[2] * 2.7);
    groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.5) * 0.08;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Cowboy Boots & Legs */}
      <mesh position={[-0.12, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.8, 6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      <mesh position={[0.12, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.06, 0.8, 6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {/* Torso & Vest */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.42, 0.7, 0.28]} />
        <meshStandardMaterial color={shirtColor} roughness={0.8} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial color="#fbcfe8" roughness={0.7} />
      </mesh>
      {/* Wide-Brim Cowboy Hat */}
      <group position={[0, 1.74, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.3, 0.28, 0.04, 12]} />
          <meshStandardMaterial color={hatColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.16, 10]} />
          <meshStandardMaterial color={hatColor} roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

// 4.4 SLOPED LIVESTOCK LOADING CHUTE RAMP (WSLoadingRamp)
export function WSLoadingRamp({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sloped Wooden Floor Chute */}
      <mesh position={[0, 0.6, 0]} rotation={[0.22, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.12, 6.0]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Side Guide Railing Posts */}
      {[-1.0, 1.0].map((xVal) => (
        <group key={xVal}>
          {[-2.5, -0.8, 0.8, 2.5].map((zVal, idx) => (
            <mesh key={idx} position={[xVal, 0.6 + (zVal + 2.5) * 0.1, zVal]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 1.2, 6]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
          ))}
          {/* Side Rails */}
          <mesh position={[xVal, 1.0, 0]} rotation={[0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.06, 0.08, 6.0]} />
            <meshStandardMaterial color="#3b2b1e" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 4.5 FEED TROUGH (WSFeedTrough)
export function WSFeedTrough({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden Trough Box */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.4, 2.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Golden Hay Feed Layer */}
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[0.6, 0.1, 2.0]} />
        <meshStandardMaterial color="#eab308" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

// 4.6 WATER TROUGH (WSWaterTrough)
export function WSWaterTrough({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden Trough Box */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.4, 2.2]} />
        <meshStandardMaterial color="#571e06" roughness={0.95} />
      </mesh>
      {/* Clear Water Layer */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.62, 0.04, 2.1]} />
        <meshStandardMaterial color="#0284c7" roughness={0.1} transparent opacity={0.82} />
      </mesh>
    </group>
  );
}

// 4.7 DEBRIS & MANURE PILE (WSDebrisPile)
export function WSDebrisPile({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial color="#3f2314" roughness={0.99} flatShading />
      </mesh>
    </group>
  );
}

// 4.8 SADDLE RACK (WSSaddleRack)
export function WSSaddleRack({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden Frame Stand */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.5, 0.9, 0.5]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Leather Saddle on Top */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <boxGeometry args={[0.6, 0.18, 0.65]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {/* Stirrup Straps */}
      {[-0.32, 0.32].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 0.5, 0]} castShadow>
          <boxGeometry args={[0.04, 0.6, 0.12]} />
          <meshStandardMaterial color="#271b12" />
        </mesh>
      ))}
    </group>
  );
}

// 4.9 GROOMING & HARNESS RACK (WSGroomingRack)
export function WSGroomingRack({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden Cross Posts */}
      <mesh position={[-0.8, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 1.5, 6]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[0.8, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 1.5, 6]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      {/* Horizontal Railing */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[1.7, 0.08, 0.08]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Hanging Harnesses & Ropes */}
      <mesh position={[-0.3, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
        <meshStandardMaterial color="#271b12" />
      </mesh>
      <mesh position={[0.3, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
        <meshStandardMaterial color="#eab308" roughness={0.9} />
      </mesh>
    </group>
  );
}

// 4.10 WOODEN WATER BUCKET (WSBucket)
export function WSBucket({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Wooden Bucket Body */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.16, 0.36, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Water inside */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.02, 8]} />
        <meshStandardMaterial color="#0284c7" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

// 4.12 WALKABLE TRAIN BOARDING PLATFORM (WSTrainPlatform)
export function WSTrainPlatform({ position, rotation = [0, 0, 0], scale = [1, 1, 1], length = 45.0, width = 4.5 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Elevated Wooden Deck */}
      <mesh position={[0, 0.125, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.25, width]} />
        <meshStandardMaterial color="#571e06" roughness={0.9} flatShading />
      </mesh>
      {/* Platform Wooden Planking Lines */}
      {Array.from({ length: Math.floor(length / 2.5) }).map((_, idx) => (
        <mesh key={idx} position={[-length / 2 + idx * 2.5 + 1.25, 0.255, 0]}>
          <boxGeometry args={[0.05, 0.01, width - 0.2]} />
          <meshStandardMaterial color="#271b12" />
        </mesh>
      ))}
      {/* Wooden Steps on Ends */}
      {[-length / 2 - 0.6, length / 2 + 0.6].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 0.06, 0]} castShadow>
          <boxGeometry args={[1.2, 0.12, width]} />
          <meshStandardMaterial color="#451a03" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

// 4.13 CONTINUOUS RAILWAY TRACKS (WSRailwayTracks)
export function WSRailwayTracks({ position, rotation = [0, 0, 0], scale = [1, 1, 1], length = 120.0 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Crushed Stone Gravel Ballast Bed */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[length, 0.08, 3.2]} />
        <meshStandardMaterial color="#475569" roughness={0.98} />
      </mesh>

      {/* Creosote Wooden Cross-Ties */}
      {Array.from({ length: Math.floor(length / 1.2) }).map((_, idx) => (
        <mesh key={idx} position={[-length / 2 + idx * 1.2 + 0.6, 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.1, 2.8]} />
          <meshStandardMaterial color="#271b12" roughness={0.95} />
        </mesh>
      ))}

      {/* Steel Parallel Iron Rails */}
      {[-0.75, 0.75].map((zVal, idx) => (
        <mesh key={idx} position={[0, 0.18, zVal]} castShadow>
          <boxGeometry args={[length, 0.1, 0.08]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

// 4.14 TIMBER RAILROAD CROSSING WITH CROSSBUCK SIGNS (WSRailroadCrossing)
export function WSRailroadCrossing({ position, rotation = [0, 0, 0], scale = [1, 1, 1], width = 8.0 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Timber Plank Fill Between Rails */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.06, 3.0]} />
        <meshStandardMaterial color="#571e06" roughness={0.9} />
      </mesh>

      {/* Railroad Crossing Warning Crossbuck Signs */}
      {[-width / 2 - 1.2, width / 2 + 1.2].map((xVal, idx) => (
        <group key={idx} position={[xVal, 0, idx === 0 ? 2.2 : -2.2]} rotation={[0, idx === 0 ? 0 : Math.PI, 0]}>
          {/* Wooden Post */}
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 2.4, 6]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          {/* White Crossbuck Blades */}
          <mesh position={[0, 2.1, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.2, 0.18, 0.04]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.1, 0.02]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[1.2, 0.18, 0.04]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 4.16 PASSENGER BAGGAGE & MAIL SACKS (WSBaggage)
export function WSBaggage({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Leather Trunk 1 */}
      <mesh position={[-0.25, 0.2, 0]} castShadow>
        <boxGeometry args={[0.6, 0.4, 0.45]} />
        <meshStandardMaterial color="#451a03" roughness={0.7} />
      </mesh>
      {/* Leather Trunk 2 */}
      <mesh position={[0.25, 0.15, 0.1]} rotation={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.5, 0.3, 0.35]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {/* Postal Mail Sack */}
      <mesh position={[0, 0.15, -0.25]} rotation={[0.2, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.45, 6]} />
        <meshStandardMaterial color="#d97706" roughness={0.95} />
      </mesh>
    </group>
  );
}

// 4.17 PASSENGER STAGECOACH (WSStagecoach)
export function WSStagecoach({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Carriage Cabin Body */}
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.3, 2.2]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      {/* Curved Roof */}
      <mesh position={[0, 1.95, 0]} castShadow>
        <boxGeometry args={[1.6, 0.15, 2.3]} />
        <meshStandardMaterial color="#1e1b18" roughness={0.85} />
      </mesh>
      {/* Driver Bench Box */}
      <mesh position={[0, 1.45, 1.3]} castShadow>
        <boxGeometry args={[1.3, 0.5, 0.6]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      {/* Large Wooden Wagon Wheels */}
      {[[-0.85, 0.5, -0.7], [0.85, 0.5, -0.7], [-0.85, 0.5, 0.7], [0.85, 0.5, 0.7]].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.08, 12]} />
          <meshStandardMaterial color="#271b12" roughness={0.9} />
        </mesh>
      ))}
      {/* Stagecoach Pole Tongue */}
      <mesh position={[0, 0.4, 2.2]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[0.1, 0.1, 2.0]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
    </group>
  );
}

// 4.18 TOWN GALLOWS SCAFFOLD (WSGallows)
export function WSGallows({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Elevated Wooden Platform Deck */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 1.8, 4.5]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} flatShading />
      </mesh>
      {/* Trapdoor Details */}
      <mesh position={[0, 1.81, 0]}>
        <boxGeometry args={[1.5, 0.04, 1.5]} />
        <meshStandardMaterial color="#271b12" roughness={0.8} />
      </mesh>
      {/* Wooden Steps */}
      <mesh position={[-2.6, 0.45, 0]} rotation={[0, 0, 0.5]} castShadow>
        <boxGeometry args={[1.6, 0.1, 1.2]} />
        <meshStandardMaterial color="#571e06" roughness={0.9} />
      </mesh>

      {/* Main Overhead Gallows Beam Posts */}
      {[-1.8, 1.8].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 3.2, -1.8]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 3.2, 8]} />
          <meshStandardMaterial color="#271b12" roughness={0.95} />
        </mesh>
      ))}
      {/* Crossbeam */}
      <mesh position={[0, 4.8, -1.8]} castShadow>
        <boxGeometry args={[4.2, 0.18, 0.18]} />
        <meshStandardMaterial color="#271b12" roughness={0.95} />
      </mesh>
      {/* Hanging Rope Noose */}
      <mesh position={[0, 4.0, -1.8]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.4, 6]} />
        <meshStandardMaterial color="#d97706" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.2, -1.8]}>
        <torusGeometry args={[0.1, 0.03, 6, 12]} />
        <meshStandardMaterial color="#b45309" roughness={0.95} />
      </mesh>
    </group>
  );
}

// 4.19 STRIPED VAUDEVILLE THEATER TENT (WSTheaterTent)
export function WSTheaterTent({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Conical Canvas Roof */}
      <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
        <coneGeometry args={[7.5, 3.8, 12]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.85} flatShading />
      </mesh>
      {/* Wall Canvas Tent Body */}
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[7.2, 7.5, 2.6, 12, 1, true]} />
        <meshStandardMaterial color="#fef08a" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Main Archway Entrance Cutout */}
      <mesh position={[0, 1.2, 7.3]} castShadow>
        <boxGeometry args={[2.5, 2.4, 0.2]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
      {/* Entrance Theater Sign */}
      <mesh position={[0, 2.6, 7.35]}>
        <boxGeometry args={[3.2, 0.6, 0.08]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Entrance Stage Lanterns */}
      {[-1.5, 1.5].map((xVal, idx) => (
        <group key={idx} position={[xVal, 2.0, 7.4]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.3, 6]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.8} />
          </mesh>
          <pointLight intensity={1.5} color="#fbbf24" distance={8} />
        </group>
      ))}
    </group>
  );
}

// 4.20 WOODEN TICKET BOOTH (WSTicketBooth)
export function WSTicketBooth({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Ticket Booth Body */}
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.5, 1.6]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      {/* Overhang Roof */}
      <mesh position={[0, 2.55, 0]} castShadow>
        <boxGeometry args={[1.8, 0.1, 1.8]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
      {/* Glass Ticket Window */}
      <mesh position={[0, 1.5, 0.81]}>
        <boxGeometry args={[0.8, 0.6, 0.04]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.7} />
      </mesh>
      {/* Ticket Signplate */}
      <mesh position={[0, 2.1, 0.82]}>
        <boxGeometry args={[1.2, 0.35, 0.04]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
    </group>
  );
}

// 4.21 VALENTINE BUTCHER MARKET STALL (WSButcherStall)
export function WSButcherStall({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Covered Timber Canopy Roof */}
      <mesh position={[0, 2.6, 0]} rotation={[0.05, 0, 0]} castShadow>
        <boxGeometry args={[4.8, 0.12, 3.6]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Support Posts */}
      {[[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.3, pz]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.6, 6]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      ))}

      {/* Main Butcher Counter */}
      <mesh position={[0, 0.5, 0.8]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 1.0, 0.9]} />
        <meshStandardMaterial color="#571e06" roughness={0.85} />
      </mesh>

      {/* Meat Hanging Rack & Cuts */}
      <mesh position={[0, 2.1, -1.2]} castShadow>
        <boxGeometry args={[3.8, 0.1, 0.1]} />
        <meshStandardMaterial color="#271b12" />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((mx, idx) => (
        <mesh key={idx} position={[mx, 1.6, -1.2]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 0.6, 6]} />
          <meshStandardMaterial color="#991b1b" roughness={0.7} />
        </mesh>
      ))}

      {/* Heavy Butcher Cutting Block */}
      <mesh position={[-1.2, 0.5, -0.2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.9, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.95} />
      </mesh>
    </group>
  );
}

// 4.22 IRON TRIPOD COOKING POT (WSCookingPot)
export function WSCookingPot({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Iron Tripod Legs */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, idx) => (
        <mesh key={idx} position={[Math.cos(ang) * 0.3, 0.6, Math.sin(ang) * 0.3]} rotation={[0, -ang, 0.25]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 1.3, 6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.9} />
        </mesh>
      ))}
      {/* Hanging Iron Pot */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <sphereGeometry args={[0.25, 10, 10]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
}

// 4.23 BUTCHER NPC (WSButcherNPC)
export function WSButcherNPC({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = rotation[1] + Math.sin(clock.getElapsedTime() * 1.5) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      {/* Body / Shirt */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.75, 8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* White/Strained Apron */}
      <mesh position={[0, 0.75, 0.12]} castShadow>
        <boxGeometry args={[0.38, 0.8, 0.06]} />
        <meshStandardMaterial color="#991b1b" roughness={0.9} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial color="#fbcfe8" roughness={0.7} />
      </mesh>
      {/* Cowboy Flat Cap */}
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.08, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// 4.24 FESTIVAL BANNER & LANTERN POSTS (WSEventBanner)
export function WSEventBanner({ position, rotation = [0, 0, 0], scale = [1, 1, 1], width = 8.0 }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Posts */}
      {[-width / 2, width / 2].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 4.4, 6]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}
      {/* Hanging Wire */}
      <mesh position={[0, 4.1, 0]}>
        <boxGeometry args={[width, 0.03, 0.03]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Hanging Banner */}
      <mesh position={[0, 3.6, 0]}>
        <boxGeometry args={[width - 1.5, 0.8, 0.02]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.8} />
      </mesh>
    </group>
  );
}



// 4.26 STACKED FIREWOOD CORD (WSFirewood)
export function WSFirewood({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* End Frame Posts */}
      {[-0.9, 0.9].map((xVal, idx) => (
        <mesh key={idx} position={[xVal, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.0, 6]} />
          <meshStandardMaterial color="#271b12" />
        </mesh>
      ))}
      {/* Firewood Log Cylinder Stack */}
      {[-0.7, -0.35, 0, 0.35, 0.7].map((lx, idx) => (
        <group key={idx}>
          <mesh position={[lx, 0.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.35, 6]} />
            <meshStandardMaterial color="#78350f" roughness={0.95} />
          </mesh>
          <mesh position={[lx, 0.32, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.35, 6]} />
            <meshStandardMaterial color="#451a03" roughness={0.95} />
          </mesh>
          <mesh position={[lx * 0.8, 0.52, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.35, 6]} />
            <meshStandardMaterial color="#78350f" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 4.27 STAFF REAR DOOR PORCH (WSBackDoorPorch)
export function WSBackDoorPorch({ position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Deck Platform */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.15, 1.4]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      {/* Steps */}
      <mesh position={[0, 0.1, 0.85]} castShadow>
        <boxGeometry args={[1.4, 0.1, 0.4]} />
        <meshStandardMaterial color="#571e06" roughness={0.9} />
      </mesh>
      {/* Canopy Overhang Roof */}
      <mesh position={[0, 2.2, 0]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.08, 1.6]} />
        <meshStandardMaterial color="#271b12" roughness={0.95} />
      </mesh>
      {/* Support Posts */}
      {[-0.8, 0.8].map((px, idx) => (
        <mesh key={idx} position={[px, 1.1, 0.6]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.1, 6]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}
    </group>
  );
}







