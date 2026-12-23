import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import GroundSurfaceSystem, { SURFACE_TYPES } from '../../core/ground/GroundSurfaceSystem';
import { calculateWindOffset } from './TsushimaWindSystem';
import { getTerrainHeight } from './TerrainUtils';
import { WORLD_COORDINATES } from '../../core/map/WorldCoordinateConfig.js';

const TSUSHIMA_DEFAULT_CENTER = [WORLD_COORDINATES.TSUSHIMA.CENTER.x, WORLD_COORDINATES.TSUSHIMA.CENTER.z];

// ---------------------------------------------------------
// 1. WIND-DRIVEN DYNAMIC GRASSLAND (Multi-Height & Density)
// ---------------------------------------------------------
export function TsushimaLivingGrassfield({ center = TSUSHIMA_DEFAULT_CENTER, size = 200, count = 1200 }) {
  const meshRef = useRef();
  const [centerX, centerZ] = center;

  // Generate natural organic grass blades (Height 0.3m to 0.75m)
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const grassData = useMemo(() => {
    const data = [];
    const half = size / 2;

    for (let i = 0; i < count; i++) {
      // Noise-like clustering
      const rx = (Math.random() - 0.5) * size;
      const rz = (Math.random() - 0.5) * size;
      const wx = centerX + rx;
      const wz = centerZ + rz;

      // Skip areas on main road / buildings / lake core
      const distToRoad = Math.abs(wz - 100);
      const distToLake = Math.sqrt((wx - 390) ** 2 + (wz - 140) ** 2);
      if ((distToRoad < 6 && wx < 300) || distToLake < 35) continue;

      const wy = getTerrainHeight(wx, wz);
      const heightScale = 0.4 + Math.random() * 0.55; // 35cm to 75cm
      const rotY = Math.random() * Math.PI * 2;

      data.push({ x: wx, y: wy, z: wz, scaleY: heightScale, rotY, baseLean: 0.1 + Math.random() * 0.15 });
    }
    return data;
  }, [centerX, centerZ, size, count]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const time = clock.getElapsedTime();

    grassData.forEach((blade, i) => {
      const wind = calculateWindOffset(blade.x, blade.z, time);
      
      // Position base grounded on terrain surface (cone geometry height is 1.2, centered at 0)
      const baseGroundY = blade.y + (1.2 * blade.scaleY) * 0.5;
      dummy.position.set(blade.x, baseGroundY, blade.z);
      dummy.rotation.set(wind.offsetX + blade.baseLean, blade.rotY + wind.angle, wind.offsetZ);
      dummy.scale.set(0.15, blade.scaleY, 0.15);
      dummy.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, grassData.length]}
      receiveShadow
      castShadow
      userData={{
        isGroundSection: true,
        surfaceType: SURFACE_TYPES.GRASS,
        groundSectionId: 'tsushima_living_grassfield',
        getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
      }}
    >
      <coneGeometry args={[0.3, 1.2, 3]} />
      <meshStandardMaterial color="#4ade80" roughness={0.7} flatShading />
    </instancedMesh>
  );
}

// ---------------------------------------------------------
// 2. AMBIENT INSECTS & BIRDS
// ---------------------------------------------------------
export function TsushimaAmbientButterflies({ center = TSUSHIMA_DEFAULT_CENTER, count = 25 }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      child.position.y += Math.sin(t * 3 + i) * 0.01;
      child.position.x += Math.cos(t * 1.5 + i) * 0.015;
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }).map((_, i) => {
        const x = center[0] + (Math.random() - 0.5) * 80;
        const z = center[1] + (Math.random() - 0.5) * 80;
        const y = getTerrainHeight(x, z) + 0.8 + Math.random() * 0.8;
        return (
          <mesh key={i} position={[x, y, z]}>
            <planeGeometry args={[0.12, 0.12]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#fef08a" : "#38bdf8"} side={THREE.DoubleSide} transparent opacity={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

export function TsushimaAmbientBirds({ center = TSUSHIMA_DEFAULT_CENTER }) {
  const birdRef = useRef();

  useFrame(({ clock }) => {
    if (!birdRef.current) return;
    const t = clock.getElapsedTime() * 0.4;
    birdRef.current.position.x = center[0] + Math.sin(t) * 90;
    birdRef.current.position.z = center[1] + Math.cos(t) * 90;
    birdRef.current.position.y = 25 + Math.sin(t * 2) * 3;
    birdRef.current.rotation.y = -t + Math.PI / 2;
  });

  return (
    <group ref={birdRef}>
      {/* V-formation Birds */}
      {[-2, 0, 2].map((offset, i) => (
        <mesh key={i} position={[offset * 1.5, 0, -Math.abs(offset) * 1.5]} rotation={[0, 0, 0.2]}>
          <planeGeometry args={[1.2, 0.4]} />
          <meshStandardMaterial color="#1e293b" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
