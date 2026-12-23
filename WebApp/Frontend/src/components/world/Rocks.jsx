import React, { useMemo } from 'react';
import * as THREE from 'three';

// Reusable single low-poly rock component with moss caps
export function Rock({ position, scale = [1, 1, 1], rotation = [0, 0, 0], seed = 1, color = '#64748b', hasMoss = true }) {
  // Generate a procedurally displaced geometry based on the seed
  const rockGeometry = useMemo(() => {
    const geometry = new THREE.DodecahedronGeometry(1, 0); // detail 0 = sharp low-poly facets
    const positionAttr = geometry.attributes.position;
    const vertex = new THREE.Vector3();
    
    // Seeded random helper
    const seededRandom = (s) => {
      const x = Math.sin(s) * 10000;
      return x - Math.floor(x);
    };

    // Perturb vertices to create blocky facets
    for (let i = 0; i < positionAttr.count; i++) {
      vertex.fromBufferAttribute(positionAttr, i);
      
      const offsetX = (seededRandom(i * 1.37 + seed) - 0.5) * 0.32;
      const offsetY = (seededRandom(i * 2.71 + seed) - 0.5) * 0.32;
      const offsetZ = (seededRandom(i * 3.82 + seed) - 0.5) * 0.32;
      
      positionAttr.setXYZ(i, vertex.x + offsetX, vertex.y + offsetY, vertex.z + offsetZ);
    }
    
    geometry.computeVertexNormals();
    return geometry;
  }, [seed]);

  // Determine if it should display moss based on coordinates/seed
  const shouldRenderMoss = hasMoss && (seed % 2 === 0);

  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Base Rock facets */}
      <mesh castShadow receiveShadow>
        <primitive object={rockGeometry} attach="geometry" />
        <meshStandardMaterial 
          color={color}
          roughness={0.9}
          metalness={0.1}
          flatShading={true} // Sharp stylized facets
        />
      </mesh>

      {/* Moss cap overlay (slightly scaled flat-shaded cap resting on top) */}
      {shouldRenderMoss && (
        <mesh position={[0, 0.42, 0]} scale={[1.05, 0.45, 1.05]} castShadow>
          <dodecahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial 
            color="#2d6a4f" // Deep forest moss green
            roughness={0.95} 
            flatShading={true} 
          />
        </mesh>
      )}
    </group>
  );
}

// Upgraded rock cluster/formation component
export function RockFormation({ position, scale = [1, 1, 1], rotation = [0, 0, 0], seed = 10 }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Tall central pillar rock */}
      <Rock 
        position={[0, 0.6, 0]} 
        scale={[1.4, 2.0, 1.4]} 
        rotation={[0.1, 0.4, -0.1]} 
        seed={seed} 
        color="#596575"
        hasMoss={true}
      />
      {/* Supporting rock leaning left */}
      <Rock 
        position={[-0.8, 0.3, 0.3]} 
        scale={[1.0, 0.9, 1.2]} 
        rotation={[-0.3, 0.1, 0.5]} 
        seed={seed + 1} 
        color="#515d6c"
        hasMoss={false}
      />
      {/* Supporting rock leaning right */}
      <Rock 
        position={[0.7, 0.2, -0.6]} 
        scale={[0.9, 0.7, 1.0]} 
        rotation={[0.4, -0.5, -0.2]} 
        seed={seed + 2} 
        color="#627081"
        hasMoss={true}
      />

      {/* Tiny Pebble Debris at base */}
      <mesh position={[-0.9, 0.05, 0.9]} castShadow>
        <dodecahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} flatShading={true} />
      </mesh>
      <mesh position={[0.9, 0.05, 0.8]} castShadow>
        <dodecahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#515d6c" roughness={0.9} flatShading={true} />
      </mesh>
    </group>
  );
}

// Master component putting rocks in natural layouts
export default function VillageRocks() {
  return (
    <group>
      {/* ==========================================
          VILLAGE 1 ROCKS (Unchanged & Preserved)
          ========================================== */}
      {/* NORTHEAST MOUNTAIN CLIFFS */}
      <RockFormation 
        position={[9.5, 0.1, -10.5]} 
        scale={[1.5, 1.8, 1.5]} 
        rotation={[0, 0.2, -0.1]} 
        seed={12}
      />
      <Rock 
        position={[12, -0.3, -8]} 
        scale={[1.8, 2.2, 1.6]} 
        rotation={[0.3, 0.7, -0.4]} 
        seed={20} 
        color="#596575"
      />

      {/* NORTHWEST CLIFF FORMATION */}
      <RockFormation 
        position={[-11.5, -0.5, -11.5]} 
        scale={[1.6, 2.2, 1.6]} 
        rotation={[0.1, -0.5, 0.2]} 
        seed={40}
      />
      <Rock 
        position={[-8, 0.1, -12.5]} 
        scale={[2.2, 2.5, 1.8]} 
        rotation={[0.2, 1.1, -0.3]} 
        seed={45} 
        color="#54606f"
      />

      {/* SOUTHEAST RIDGE BOULDERS */}
      <Rock 
        position={[9, 0.1, 8]} 
        scale={[1.5, 1.7, 1.4]} 
        rotation={[0.2, 0.8, -0.2]} 
        seed={70} 
        color="#596575"
      />
      <Rock 
        position={[7.5, 0.1, 9.5]} 
        scale={[1.1, 0.9, 1.2]} 
        rotation={[-0.3, 0.4, 0.3]} 
        seed={72} 
        color="#627081"
      />

      {/* SOUTHWEST BEACH AND WATER ROCKS */}
      <Rock 
        position={[-9, -0.1, 7]} 
        scale={[1.3, 0.7, 1.4]} 
        rotation={[0.1, 0.2, 0.3]} 
        seed={88} 
        color="#b8a189" 
        hasMoss={false}
      />
      <Rock 
        position={[-11, -0.3, 10.5]} 
        scale={[1.8, 0.5, 1.3]} 
        rotation={[0.3, -0.4, 0.1]} 
        seed={90} 
        color="#ab967f" 
        hasMoss={false}
      />
      <Rock 
        position={[-14, -0.45, 12.5]} 
        scale={[1.6, 0.8, 1.5]} 
        rotation={[-0.1, 1.2, -0.3]} 
        seed={95} 
        color="#4b5d6e" 
        hasMoss={false}
      />

      {/* OUTER BOUNDARY BORDER ROCKS */}
      <Rock 
        position={[0, -1.0, 36.5]} 
        scale={[1.6, 1.3, 1.5]} 
        rotation={[0.1, 0.5, -0.4]} 
        seed={105} 
        color="#5e6b7b"
      />
      <Rock 
        position={[36.5, -1.0, 0]} 
        scale={[1.3, 1.7, 1.3]} 
        rotation={[0.4, -0.3, 0.1]} 
        seed={110} 
        color="#596575"
      />
      <Rock 
        position={[-36.5, -1.0, 0]} 
        scale={[1.2, 1.4, 1.4]} 
        rotation={[-0.2, 0.6, 0.2]} 
        seed={115} 
        color="#596575"
      />
      <Rock 
        position={[0, -1.0, -36.5]} 
        scale={[1.9, 1.6, 1.4]} 
        rotation={[0.1, -0.6, 0.4]} 
        seed={120} 
        color="#515d6c"
      />

      {/* ==========================================
          VILLAGE 2: HILLSIDE CLIFFS (mossy designs around [-33, -33])
          ========================================== */}
      <RockFormation
        position={[-30.0, 0.75, -34.5]}
        scale={[1.8, 2.3, 1.8]}
        rotation={[0.05, 0.4, -0.1]}
        seed={150}
      />
      <Rock 
        position={[-28.0, 0.55, -36.0]} 
        scale={[2.0, 2.4, 1.8]} 
        rotation={[0.2, 0.8, -0.35]} 
        seed={155} 
        color="#596575"
        hasMoss={true}
      />

      {/* Boundary framing cliff walls */}
      <RockFormation
        position={[-44.0, 0.6, -39.0]}
        scale={[1.9, 2.6, 1.9]}
        rotation={[0.1, -0.3, 0.15]}
        seed={170}
      />
      <RockFormation
        position={[-36.0, 0.55, -46.0]}
        scale={[1.8, 2.8, 1.8]}
        rotation={[-0.15, 0.9, -0.1]}
        seed={175}
      />
      <Rock 
        position={[-20.0, 0.5, -33.5]} 
        scale={[2.4, 2.6, 2.2]} 
        rotation={[0.3, 0.2, -0.2]} 
        seed={180} 
        color="#515d6c"
        hasMoss={true}
      />
    </group>
  );
}
