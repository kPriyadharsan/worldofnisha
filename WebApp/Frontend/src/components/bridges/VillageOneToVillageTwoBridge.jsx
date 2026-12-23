import React from 'react';

/**
 * VillageOneToVillageTwoBridge
 * Arched wooden bridge connecting Village 1 [-12.8, -12.8] to Village 2 [-33.0, -33.0].
 * Features ground access ramps, wooden railings, vertical post spindles, and timber pilings.
 */
export function VillageOneToVillageTwoBridge({ 
  position = [-22.9, 0, -22.9], 
  rotation = [0, Math.PI / 4, 0], 
  length = 28, 
  width = 4.0, 
  archHeight = 1.8 
}) {
  const rampLen = length * 0.4;
  return (
    <group position={position} rotation={rotation}>
      {/* South Ground Entrance Ramp (slopes flush from ground Y=0.1 up) */}
      <mesh 
        position={[0, archHeight * 0.4, -length * 0.35]} 
        rotation={[Math.atan2(archHeight * 0.8, rampLen), 0, 0]} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={[width, 0.35, rampLen]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>

      {/* Center Bridge Deck */}
      <mesh position={[0, archHeight + 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.35, length * 0.35]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>

      {/* North Ground Exit Ramp (slopes down flush to ground Y=0.1) */}
      <mesh 
        position={[0, archHeight * 0.4, length * 0.35]} 
        rotation={[-Math.atan2(archHeight * 0.8, rampLen), 0, 0]} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={[width, 0.35, rampLen]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>

      {/* Wooden Handrails (Left & Right) */}
      {[-width / 2 + 0.15, width / 2 - 0.15].map((xOff, idx) => (
        <group key={idx}>
          <mesh position={[xOff, archHeight + 0.8, 0]} castShadow>
            <boxGeometry args={[0.2, 0.2, length]} />
            <meshStandardMaterial color="#451a03" roughness={0.8} />
          </mesh>
          {[-length * 0.4, -length * 0.2, 0, length * 0.2, length * 0.4].map((zPos, pIdx) => (
            <mesh key={pIdx} position={[xOff, archHeight + 0.4, zPos]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 1.0]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Timber Support Pilings */}
      {[-width / 2 + 0.4, width / 2 - 0.4].map((xOff, idx) => (
        <group key={`post_${idx}`}>
          <mesh position={[xOff, archHeight / 2, -length * 0.2]} castShadow>
            <cylinderGeometry args={[0.25, 0.3, archHeight * 1.2]} />
            <meshStandardMaterial color="#292524" />
          </mesh>
          <mesh position={[xOff, archHeight / 2, length * 0.2]} castShadow>
            <cylinderGeometry args={[0.25, 0.3, archHeight * 1.2]} />
            <meshStandardMaterial color="#292524" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Backwards compatibility aliases
export const GlobalWoodBridge = VillageOneToVillageTwoBridge;
export default VillageOneToVillageTwoBridge;
