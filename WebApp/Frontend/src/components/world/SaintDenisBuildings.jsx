import React from 'react';
import { getTerrainHeight } from './TerrainUtils';
import * as THREE from 'three';

// ---------------------------------------------------------
// 1. COMMERCIAL BUILDINGS (Central District)
// ---------------------------------------------------------

export function SDTownHall({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Base */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[20.0, 0.8, 14.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* First Floor */}
      <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[19.0, 6.0, 13.0]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>
      {/* Second Floor */}
      <mesh position={[0, 9.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[18.0, 6.0, 12.0]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 14.0, 0]} rotation={[0, 0, 0]} castShadow>
        <coneGeometry args={[12.0, 4.0, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      
      {/* Entrance Pillars */}
      {[-3.0, -1.0, 1.0, 3.0].map((xOff, i) => (
        <mesh key={i} position={[xOff, 3.8, 7.0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 6.0]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
      ))}
      <mesh position={[0, 7.5, 7.0]} castShadow>
        <boxGeometry args={[8.0, 1.5, 1.0]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      {/* Clock Tower */}
      <mesh position={[0, 17.0, 0]} castShadow>
        <boxGeometry args={[3.0, 10.0, 3.0]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[0, 22.0, 1.6]}>
        <circleGeometry args={[1.0, 16]} />
        <meshStandardMaterial color="#fcd34d" emissive="#fcd34d" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

export function SDCathedral({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main Hall */}
      <mesh position={[0, 6.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.0, 12.0, 22.0]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.8} />
      </mesh>
      {/* Front Facade */}
      <mesh position={[0, 8.0, 11.5]} castShadow receiveShadow>
        <boxGeometry args={[16.0, 16.0, 2.0]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.8} />
      </mesh>
      {/* Twin Towers */}
      {[-6.0, 6.0].map((xOff, i) => (
        <group key={i} position={[xOff, 21.0, 11.5]}>
          <mesh castShadow>
            <boxGeometry args={[3.5, 10.0, 3.5]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          {/* Spire */}
          <mesh position={[0, 10.0, 0]} castShadow>
            <coneGeometry args={[2.0, 10.0, 4]} rotation={[0, Math.PI / 4, 0]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      ))}
      {/* Rose Window */}
      <mesh position={[0, 12.0, 12.6]}>
        <circleGeometry args={[2.5, 16]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

export function SDCommercialBrick({ position, rotation = [0, 0, 0], width = 8, depth = 10, floors = 3, color = "#7f1d1d" }) {
  const heightPerFloor = 4.0;
  const totalHeight = floors * heightPerFloor;
  
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, totalHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, totalHeight, depth]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      
      {/* Cornice */}
      <mesh position={[0, totalHeight, 0]} castShadow>
        <boxGeometry args={[width + 0.4, 0.4, depth + 0.4]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      
      {/* Windows (Front) */}
      {Array.from({ length: floors - 1 }).map((_, fIdx) => (
        <group key={fIdx} position={[0, (fIdx + 1) * heightPerFloor + 1.5, depth / 2 + 0.05]}>
          <mesh position={[-width/4, 0, 0]}>
            <boxGeometry args={[1.2, 1.8, 0.1]} />
            <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.2} transparent opacity={0.7} />
          </mesh>
          <mesh position={[width/4, 0, 0]}>
            <boxGeometry args={[1.2, 1.8, 0.1]} />
            <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.2} transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
      
      {/* Awnings / Shop Front */}
      <mesh position={[0, 2.5, depth / 2 + 0.8]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[width, 0.2, 1.8]} />
        <meshStandardMaterial color="#0f766e" />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 2. MANSION DISTRICT
// ---------------------------------------------------------

export function SDMansionA({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Foundation */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.0, 0.8, 12.0]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      {/* Main Body */}
      <mesh position={[0, 4.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.0, 6.4, 10.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {/* Balcony Wrap */}
      <mesh position={[0, 3.8, 5.5]} castShadow>
        <boxGeometry args={[15.0, 0.2, 2.0]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      {/* Columns */}
      {[-6.0, -3.0, 0, 3.0, 6.0].map((xOff, i) => (
        <group key={i}>
          <mesh position={[xOff, 2.3, 6.0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 3.0]} />
            <meshStandardMaterial color="#f1f5f9" />
          </mesh>
          <mesh position={[xOff, 5.5, 6.0]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 3.0]} />
            <meshStandardMaterial color="#f1f5f9" />
          </mesh>
        </group>
      ))}
      {/* Roof */}
      <mesh position={[0, 8.7, 0]} castShadow>
        <boxGeometry args={[15.0, 3.0, 11.0]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 3. INDUSTRIAL DISTRICT
// ---------------------------------------------------------

export function SDFactoryA({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main Hall */}
      <mesh position={[0, 5.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[20.0, 10.0, 16.0]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.9} />
      </mesh>
      {/* Warehouse extension */}
      <mesh position={[-15.0, 4.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 8.0, 12.0]} />
        <meshStandardMaterial color="#9a3412" roughness={0.9} />
      </mesh>
      {/* Chimneys */}
      {[-5.0, 5.0].map((xOff, i) => (
        <mesh key={i} position={[xOff, 15.0, -2.0]} castShadow>
          <cylinderGeometry args={[1.0, 1.2, 10.0]} />
          <meshStandardMaterial color="#451a03" roughness={0.9} />
        </mesh>
      ))}
      {/* Sawtooth Roof */}
      {[-7.5, -2.5, 2.5, 7.5].map((xOff, i) => (
        <mesh key={i} position={[xOff, 11.5, 0]} castShadow>
          <coneGeometry args={[2.5, 3.0, 4]} rotation={[0, Math.PI/4, 0]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------
// 4. OLD QUARTER & SLUMS
// ---------------------------------------------------------

export function SDSlumRow({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[15.0, 5.0, 6.0]} />
        <meshStandardMaterial color="#57534e" roughness={1.0} />
      </mesh>
      {/* Patched Roof */}
      <mesh position={[0, 5.3, 0]} castShadow>
        <boxGeometry args={[16.0, 0.6, 7.0]} />
        <meshStandardMaterial color="#292524" roughness={1.0} />
      </mesh>
      
      {/* Wood Extensions/Shacks */}
      <mesh position={[-6.0, 1.5, 3.5]} castShadow>
        <boxGeometry args={[3.0, 3.0, 2.0]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      <mesh position={[4.0, 1.2, 3.5]} castShadow>
        <boxGeometry args={[2.0, 2.4, 2.5]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      
      {/* Clothesline */}
      <mesh position={[0, 3.0, 4.0]}>
        <cylinderGeometry args={[0.02, 0.02, 8.0]} rotation={[0, 0, Math.PI/2]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
    </group>
  );
}
