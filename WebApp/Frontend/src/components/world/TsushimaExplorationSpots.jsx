import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

// ---------------------------------------------------------
// 1. HOT SPRING AREA
// ---------------------------------------------------------
export function TsuHotSpring({ position, rotation = [0, 0, 0] }) {
  const steamRef = useRef();

  useFrame(({ clock }) => {
    if (steamRef.current) {
      steamRef.current.position.y = 0.8 + Math.sin(clock.getElapsedTime() * 1.5) * 0.15;
      steamRef.current.material.opacity = 0.3 + Math.sin(clock.getElapsedTime() * 2) * 0.1;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Natural Rock Basin */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.5, 5.2, 0.8, 12]} />
        <meshStandardMaterial color="#44403c" roughness={0.9} />
      </mesh>

      {/* Steaming Pool Water */}
      <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.0, 16]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.7} transparent opacity={0.8} />
      </mesh>

      {/* Steam Effect Cloud */}
      <mesh ref={steamRef} position={[0, 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.5, 16]} />
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {/* Wooden Changing Pavilion */}
      <group position={[-4.5, 0, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[2.5, 0.1, 2.5]} /><meshStandardMaterial color="#78350f" /></mesh>
        <mesh position={[0, 2.2, 0]} castShadow><boxGeometry args={[2.8, 0.1, 2.8]} /><meshStandardMaterial color="#451a03" /></mesh>
        <mesh position={[0, 0.6, 1.2]} castShadow><boxGeometry args={[2.2, 1.2, 0.1]} /><meshStandardMaterial color="#fef3c7" /></mesh>
      </group>

      {/* Towel & Bucket props */}
      <mesh position={[-3.5, 0.65, 0.5]} castShadow><cylinderGeometry args={[0.2, 0.2, 0.25]} /><meshStandardMaterial color="#b45309" /></mesh>
      <mesh position={[-3.5, 0.8, 0.5]} castShadow><boxGeometry args={[0.3, 0.05, 0.3]} /><meshStandardMaterial color="#f8fafc" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 2. BAMBOO STRIKE TRAINING SPOT
// ---------------------------------------------------------
export function TsuBambooStrike({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Tatami Deck */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.0, 0.3, 4.0]} />
        <meshStandardMaterial color="#ca8a04" roughness={0.8} />
      </mesh>

      {/* Bamboo Stand Frame */}
      <mesh position={[0, 1.2, -1.2]} castShadow><boxGeometry args={[2.5, 0.1, 0.2]} /><meshStandardMaterial color="#451a03" /></mesh>

      {/* Cuttable Bamboo Stalks */}
      {[-0.8, -0.3, 0.3, 0.8].map((x, i) => (
        <group key={i} position={[x, 1.2, -1.2]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 1.2, 8]} />
            <meshStandardMaterial color="#84cc16" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Ornate Lanterns */}
      <mesh position={[-1.8, 0.6, 1.8]} castShadow><boxGeometry args={[0.4, 0.9, 0.4]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[1.8, 0.6, 1.8]} castShadow><boxGeometry args={[0.4, 0.9, 0.4]} /><meshStandardMaterial color="#1e293b" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 3. HAIKU VIEWPOINT
// ---------------------------------------------------------
export function TsuHaikuViewpoint({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Woven Mat */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[2.2, 0.05, 2.2]} />
        <meshStandardMaterial color="#a16207" roughness={0.9} />
      </mesh>

      {/* Sitting Cushion */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.8, 0.1, 0.8]} />
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>

      {/* Calligraphy Set & Scroll */}
      <mesh position={[0.6, 0.1, 0.4]} castShadow><boxGeometry args={[0.4, 0.02, 0.7]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      <mesh position={[0.6, 0.12, 0.7]} castShadow><cylinderGeometry args={[0.03, 0.03, 0.25]} rotation={[0, 0, Math.PI / 2]} /><meshStandardMaterial color="#1c1917" /></mesh>

      {/* Stone Lantern */}
      <mesh position={[-1.2, 0.6, -1.0]} castShadow><boxGeometry args={[0.5, 1.2, 0.5]} /><meshStandardMaterial color="#78716c" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 4. HIDDEN JIZO ALTAR
// ---------------------------------------------------------
export function TsuHiddenAltar({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Stone Statue */}
      <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.25, 0.35, 1.0]} /><meshStandardMaterial color="#57534e" /></mesh>
      <mesh position={[0, 1.1, 0]} castShadow><sphereGeometry args={[0.22]} /><meshStandardMaterial color="#57534e" /></mesh>

      {/* Red Bib */}
      <mesh position={[0, 0.9, 0.12]} castShadow><boxGeometry args={[0.3, 0.3, 0.05]} /><meshStandardMaterial color="#ef4444" /></mesh>

      {/* Offerings (Sake cups & flowers) */}
      <mesh position={[-0.3, 0.1, 0.4]} castShadow><cylinderGeometry args={[0.08, 0.06, 0.15]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      <mesh position={[0.3, 0.1, 0.4]} castShadow><cylinderGeometry args={[0.08, 0.06, 0.15]} /><meshStandardMaterial color="#f8fafc" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 5. BANDIT / OUTPOST CAMP
// ---------------------------------------------------------
export function TsuBanditCamp({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Campfire */}
      <mesh position={[0, 0.1, 0]} castShadow><cylinderGeometry args={[0.5, 0.6, 0.2]} /><meshStandardMaterial color="#292524" /></mesh>
      <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.25]} /><meshStandardMaterial color="#f97316" emissive="#ef4444" emissiveIntensity={0.8} /></mesh>

      {/* Canvas Tents */}
      <mesh position={[-2.5, 1.0, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <coneGeometry args={[1.8, 2.2, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>
      <mesh position={[2.5, 1.0, -1.0]} rotation={[0, 0, -Math.PI / 4]} castShadow>
        <coneGeometry args={[1.8, 2.2, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>

      {/* Weapon Rack */}
      <mesh position={[0, 0.8, -2.5]} castShadow><boxGeometry args={[2.0, 1.2, 0.3]} /><meshStandardMaterial color="#451a03" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 6. ABANDONED OVERGROWN FARMSTEAD
// ---------------------------------------------------------
export function TsuAbandonedFarm({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Broken Collapsed Hut */}
      <mesh position={[0, 1.0, 0]} rotation={[0.1, 0.2, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 2.0, 4.0]} />
        <meshStandardMaterial color="#44403c" roughness={1.0} />
      </mesh>
      {/* Broken Wagon */}
      <mesh position={[3.5, 0.5, 1.5]} rotation={[0, 0.4, 0.2]} castShadow>
        <boxGeometry args={[1.8, 0.4, 1.2]} />
        <meshStandardMaterial color="#292524" />
      </mesh>
      <mesh position={[4.0, 0.4, 2.2]} castShadow><cylinderGeometry args={[0.5, 0.5, 0.1]} rotation={[Math.PI / 2, 0, 0]} /><meshStandardMaterial color="#1c1917" /></mesh>
    </group>
  );
}
