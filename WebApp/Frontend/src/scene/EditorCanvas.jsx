import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// 3D Placed Object Renderer component
function PlacedObject({ type, position, rotation = [0, 0, 0], scale = [1, 1, 1] }) {
  // Return lightweight shapes representing each asset type
  switch (type) {
    case 'house':
      return (
        <group position={position} rotation={rotation} scale={scale}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.8, 0.8, 0.8]} />
            <meshStandardMaterial color="#ef4444" roughness={0.7} flatShading={true} />
          </mesh>
          <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.65, 0.5, 4]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.6} flatShading={true} />
          </mesh>
        </group>
      );
    case 'shop':
      return (
        <group position={position} rotation={rotation} scale={scale}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.2, 0.7, 0.9]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.7} flatShading={true} />
          </mesh>
          <mesh position={[0, 0.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.9, 0.4, 4]} />
            <meshStandardMaterial color="#78350f" roughness={0.6} flatShading={true} />
          </mesh>
        </group>
      );
    case 'pine':
      return (
        <group position={position} rotation={rotation} scale={scale}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.5, 5]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.45, 0.8, 4]} />
            <meshStandardMaterial color="#065f46" roughness={0.8} flatShading={true} />
          </mesh>
        </group>
      );
    case 'tree':
      return (
        <group position={position} rotation={rotation} scale={scale}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.6, 5]} />
            <meshStandardMaterial color="#5c3d2e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <dodecahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial color="#166534" roughness={0.8} flatShading={true} />
          </mesh>
        </group>
      );
    case 'rock':
      return (
        <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color="#475569" roughness={0.9} flatShading={true} />
        </mesh>
      );
    case 'lantern':
      return (
        <group position={position} rotation={rotation} scale={scale}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.04, 1.0, 5]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} />
          </mesh>
          <mesh position={[0, 1.0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.16, 0.12]} />
            <meshStandardMaterial color="#fef08a" emissive="#d97706" emissiveIntensity={1.5} />
          </mesh>
        </group>
      );
    default:
      return (
        <mesh position={position} rotation={rotation} scale={scale}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#a855f7" />
        </mesh>
      );
  }
}

export default function EditorCanvas({ placedObjects, selectedAsset, onPlaceObject, controlsRef }) {
  // Raycast ground plane pointer event handlers
  const handlePointerMove = (e) => {
    e.stopPropagation();
    const point = e.point;
    
    // Performant direct DOM update to bypass React render cycle
    const coordEl = document.getElementById('statusbar-coords');
    if (coordEl) {
      coordEl.innerText = `X: ${point.x.toFixed(2)} | Y: ${point.y.toFixed(2)} | Z: ${point.z.toFixed(2)}`;
    }
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    if (!selectedAsset) return;
    
    // Only place on click if dragging didn't occur (primary click)
    if (e.button === 0) {
      const point = e.point;
      
      // Snap position to a nice editor grid (e.g. 0.5 step)
      const snap = 0.5;
      const snapX = Math.round(point.x / snap) * snap;
      const snapZ = Math.round(point.z / snap) * snap;
      const snapY = 0; // Ground height is level Y = 0
      
      onPlaceObject({
        type: selectedAsset.id,
        position: [snapX, snapY, snapZ],
        rotation: [0, Math.floor(Math.random() * 4) * (Math.PI / 2), 0], // Random 90deg steps
        scale: [1 + (Math.random() - 0.5) * 0.1, 1 + (Math.random() - 0.5) * 0.1, 1 + (Math.random() - 0.5) * 0.1], // Slight scale variation
      });
    }
  };

  return (
    <div className="w-full h-full bg-slate-950">
      <Canvas
        shadows
        camera={{ position: [5, 6, 8], fov: 50 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#090d16']} />
        
        {/* Lights */}
        <ambientLight intensity={0.4} />
        <directionalLight 
          position={[10, 15, 8]} 
          intensity={1.2} 
          castShadow 
          shadow-mapSize-width={1028}
          shadow-mapSize-height={1028}
        />
        
        {/* Render Placed Objects */}
        {placedObjects.map((obj, index) => (
          <PlacedObject
            key={index}
            type={obj.type}
            position={obj.position}
            rotation={obj.rotation}
            scale={obj.scale}
          />
        ))}

        {/* Raycasting Target Ground Plane */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
        >
          <planeGeometry args={[100, 100]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        {/* Editor Grid */}
        <Grid
          position={[0, -0.005, 0]}
          args={[40, 40]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#1e293b"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#6366f1"
          fadeDistance={20}
        />

        {/* Camera interaction */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.05} // Prevent camera going below grid
          minDistance={2}
          maxDistance={35}
        />
      </Canvas>
    </div>
  );
}
