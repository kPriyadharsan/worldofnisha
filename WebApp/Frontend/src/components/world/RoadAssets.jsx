import React from 'react';
import * as THREE from 'three';
import GroundSurfaceSystem, { SURFACE_TYPES } from '../../core/ground/GroundSurfaceSystem';

// 1. MAIN ROAD BLOCK (Wide Asphalt Road)
export function MainRoadBlock({ position, rotation = [0, 0, 0], length = 12, width = 6.0 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      {/* 3D Asphalt Base Surface */}
      <mesh
        position={[0, 0.02, 0]}
        receiveShadow
        castShadow
        userData={{
          isGroundSection: true,
          surfaceType: SURFACE_TYPES.STONE,
          groundSectionId: 'road_asphalt_main',
          getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
        }}
      >
        <boxGeometry args={[width, 0.04, length]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Yellow Center Divider Line (Dashed / Continuous) */}
      <mesh position={[0, 0.042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.12, length * 0.95]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>

      {/* White Outer Edge Lines */}
      {[-width / 2 + 0.25, width / 2 - 0.25].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 0.041, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, length]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ))}

      {/* Concrete Beveled Curbs */}
      {[-width / 2 - 0.12, width / 2 + 0.12].map((xOff, idx) => (
        <mesh key={`curb_${idx}`} position={[xOff, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.12, length]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// 2. T-JUNCTION BLOCK (T-junction intersection)
export function TJunctionBlock({ position, rotation = [0, 0, 0], width = 6.0 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      {/* T-junction Asphalt Plate */}
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.04, width]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>
      {/* Branching segment */}
      <mesh position={[0, 0.02, -width / 2 - 1.0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.04, 2.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>
      {/* Intersection Corner Curbs */}
      <mesh position={[-width / 2 - 0.12, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.12, width]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.8} />
      </mesh>
    </group>
  );
}

// 3. FOUR-WAY INTERSECTION (4-way intersection)
export function FourWayIntersection({ position, rotation = [0, 0, 0], width = 6.0 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.04, width]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>
      {/* Extension arms */}
      {[-width / 2 - 1.0, width / 2 + 1.0].map((zOff, idx) => (
        <mesh key={idx} position={[0, 0.02, zOff]} receiveShadow castShadow>
          <boxGeometry args={[width, 0.04, 2.0]} />
          <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

// 4. Y-JUNCTION BLOCK (Y-junction)
export function YJunctionBlock({ position, rotation = [0, 0, 0], width = 4.0 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.04, 4.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh position={[-0.8, 0.02, 1.8]} rotation={[0, 0.4, 0]} receiveShadow castShadow>
        <boxGeometry args={[width * 0.8, 0.04, 2.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh position={[0.8, 0.02, 1.8]} rotation={[0, -0.4, 0]} receiveShadow castShadow>
        <boxGeometry args={[width * 0.8, 0.04, 2.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
      </mesh>
    </group>
  );
}

// 5. DIRT TRAIL BLOCK (Uneven/natural path block)
export function DirtTrailBlock({ position, rotation = [0, 0, 0], length = 10, width = 3.0 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh
        position={[0, 0.015, 0]}
        receiveShadow
        castShadow
        userData={{
          isGroundSection: true,
          surfaceType: SURFACE_TYPES.COMPACTED_DIRT,
          groundSectionId: 'road_dirt_trail',
          getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
        }}
      >
        <boxGeometry args={[width, 0.03, length]} />
        <meshStandardMaterial color="#9c8065" roughness={0.95} flatShading />
      </mesh>
      {/* Grass/dirt blend edges */}
      {[-width / 2 - 0.2, width / 2 + 0.2].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.5, length]} />
          <meshStandardMaterial color="#556b2f" roughness={0.9} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// 6. VALENTINE MUD ROAD (Mud road segment with wagon-wheel ruts)
export function ValentineMudRoad({ position, rotation = [0, 0, 0], length = 12, width = 7.0 }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      {/* 3D Mud Bed */}
      <mesh
        position={[0, 0.02, 0]}
        receiveShadow
        castShadow
        userData={{
          isGroundSection: true,
          surfaceType: SURFACE_TYPES.MUD,
          groundSectionId: 'valentine_mud_road',
          getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
        }}
      >
        <boxGeometry args={[width, 0.04, length]} />
        <meshStandardMaterial color="#3b2416" roughness={0.55} metalness={0.08} />
      </mesh>
      {/* Left Wagon Rut (Glossy Saturated Wet Mud) */}
      <mesh position={[-2.0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.035, length]} />
        <meshStandardMaterial color="#211208" roughness={0.25} metalness={0.15} />
      </mesh>
      {/* Right Wagon Rut (Glossy Saturated Wet Mud) */}
      <mesh position={[2.0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.035, length]} />
        <meshStandardMaterial color="#211208" roughness={0.25} metalness={0.15} />
      </mesh>
      {/* Side Dirt Shoulders (Transition to Exposed Soil) */}
      {[-width / 2 - 0.2, width / 2 + 0.2].map((xOff, idx) => (
        <mesh key={`shoulder_${idx}`} position={[xOff, 0.015, 0]} receiveShadow>
          <boxGeometry args={[0.4, 0.03, length]} />
          <meshStandardMaterial color="#6e5037" roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}
