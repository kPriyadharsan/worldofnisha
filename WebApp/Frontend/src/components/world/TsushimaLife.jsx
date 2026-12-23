import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

// ---------------------------------------------------------
// 1. ANIMALS
// ---------------------------------------------------------

export function TsuDeer({ position, rotation = [0, 0, 0] }) {
  const group = useRef();
  
  // Simple ambient grazing animation
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() + position[0];
    
    // Slight head bobbing (grazing)
    const head = group.current.children[1];
    if (head) {
      head.rotation.x = Math.sin(t * 1.5) > 0 ? 0.4 : 0; // Head dips down to graze
    }
  });

  return (
    <group position={position} rotation={rotation} ref={group}>
      {/* Body */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[0.5, 0.6, 1.2]} />
        <meshStandardMaterial color="#9a3412" roughness={0.9} />
      </mesh>
      {/* Head & Neck */}
      <mesh position={[0, 1.3, 0.7]} castShadow>
        <boxGeometry args={[0.3, 0.8, 0.4]} />
        <meshStandardMaterial color="#9a3412" />
      </mesh>
      {/* Legs */}
      {[[-0.2, 0.4, -0.4], [0.2, 0.4, -0.4], [-0.2, 0.4, 0.4], [0.2, 0.4, 0.4]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.8]} />
          <meshStandardMaterial color="#7c2d12" />
        </mesh>
      ))}
    </group>
  );
}

export function TsuHorse({ position, rotation = [0, 0, 0], color = "#451a03" }) {
  const group = useRef();
  
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() + position[2];
    const tail = group.current.children[2];
    if (tail) tail.rotation.z = Math.sin(t * 2) * 0.2; // Tail swish
  });

  return (
    <group position={position} rotation={rotation} ref={group}>
      <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[0.8, 0.9, 1.8]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 1.9, 0.8]} castShadow><boxGeometry args={[0.4, 0.8, 0.6]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 1.1, -1.0]} castShadow><boxGeometry args={[0.1, 0.6, 0.1]} /><meshStandardMaterial color="#1c1917" /></mesh>
      {[[-0.3, 0.6, -0.6], [0.3, 0.6, -0.6], [-0.3, 0.6, 0.6], [0.3, 0.6, 0.6]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow><cylinderGeometry args={[0.08, 0.08, 1.2]} /><meshStandardMaterial color={color} /></mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------
// 2. NPCS
// ---------------------------------------------------------

export function TsuFarmer({ position, rotation = [0, 0, 0] }) {
  const group = useRef();
  
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() + position[0];
    // Farming animation (bending over to plant rice)
    group.current.rotation.x = Math.sin(t * 2) > 0 ? 0.3 : 0;
  });

  return (
    <group position={position} rotation={rotation} ref={group}>
      <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.2, 0.2, 1.0]} /><meshStandardMaterial color="#57534e" /></mesh>
      <mesh position={[0, 1.1, 0]} castShadow><sphereGeometry args={[0.2]} /><meshStandardMaterial color="#fcd34d" /></mesh>
      <mesh position={[0, 1.3, 0]} castShadow><coneGeometry args={[0.4, 0.2, 8]} /><meshStandardMaterial color="#fef08a" /></mesh> {/* Straw hat */}
    </group>
  );
}

export function TsuVillager({ position, rotation = [0, 0, 0], color = "#0284c7" }) {
  const group = useRef();
  
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() + position[0];
    group.current.position.y = position[1] + Math.sin(t * 4) * 0.02; // Walking bobble
  });

  return (
    <group position={position} rotation={rotation} ref={group}>
      <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.25, 0.25, 1.2]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 1.4, 0]} castShadow><sphereGeometry args={[0.2]} /><meshStandardMaterial color="#fcd34d" /></mesh>
    </group>
  );
}

export function TsuSamuraiGuard({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Armor body */}
      <mesh position={[0, 0.7, 0]} castShadow><boxGeometry args={[0.6, 1.4, 0.4]} /><meshStandardMaterial color="#991b1b" roughness={0.7} /></mesh>
      {/* Head and Helmet (Kabuto) */}
      <mesh position={[0, 1.5, 0]} castShadow><sphereGeometry args={[0.2]} /><meshStandardMaterial color="#fcd34d" /></mesh>
      <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.25, 0.25, 0.3]} /><meshStandardMaterial color="#1e293b" metalness={0.6} /></mesh>
      <mesh position={[0, 1.75, 0.1]} rotation={[Math.PI/4, 0, 0]} castShadow><coneGeometry args={[0.2, 0.4, 4]} /><meshStandardMaterial color="#fbbf24" /></mesh>
      {/* Katana on hip */}
      <mesh position={[-0.4, 0.7, 0.2]} rotation={[-0.2, 0, -0.4]} castShadow><boxGeometry args={[0.05, 0.8, 0.1]} /><meshStandardMaterial color="#1e293b" /></mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 3. GUIDING FOX & DYNAMIC EVENTS
// ---------------------------------------------------------
export function TsuGuidingFox({ position, targetPos }) {
  const foxRef = useRef();

  useFrame(({ clock }) => {
    if (!foxRef.current) return;
    const t = clock.getElapsedTime();
    foxRef.current.position.x = position[0] + Math.sin(t * 0.8) * 1.5;
    foxRef.current.position.z = position[2] + Math.cos(t * 0.8) * 1.5;
  });

  return (
    <group ref={foxRef} position={position}>
      {/* Fox Body */}
      <mesh position={[0, 0.35, 0]} castShadow><boxGeometry args={[0.3, 0.35, 0.7]} /><meshStandardMaterial color="#ea580c" roughness={0.7} /></mesh>
      {/* White Tail Tip */}
      <mesh position={[0, 0.5, -0.45]} castShadow><sphereGeometry args={[0.12]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      {/* Head */}
      <mesh position={[0, 0.55, 0.4]} castShadow><coneGeometry args={[0.15, 0.3, 4]} rotation={[Math.PI / 4, 0, 0]} /><meshStandardMaterial color="#ea580c" /></mesh>
    </group>
  );
}

export function TsuTravelingMerchant({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Merchant Pack Straw Basket */}
      <mesh position={[0, 0.8, -0.2]} castShadow><boxGeometry args={[0.7, 1.1, 0.5]} /><meshStandardMaterial color="#b45309" /></mesh>
      {/* Body & Conical Straw Hat */}
      <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.22, 0.22, 1.2]} /><meshStandardMaterial color="#0369a1" /></mesh>
      <mesh position={[0, 1.45, 0]} castShadow><coneGeometry args={[0.45, 0.25, 8]} /><meshStandardMaterial color="#fef08a" /></mesh>
    </group>
  );
}
