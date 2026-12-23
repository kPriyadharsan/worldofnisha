import React from 'react';

/**
 * NerimaToTsushimaBridge
 * Traditional Japanese arched river bridge connecting Nerima Suburbs [350, 100] to Ghost of Tsushima region [380, 140].
 * Features curved wooden deck planks, vermilion lacquer railings, and stone river pilings.
 */
export function NerimaToTsushimaBridge({ 
  position = [365, 0, 120], 
  rotation = [0, Math.atan2(40, 30), 0], 
  length = 50, 
  width = 4.0, 
  archHeight = 2.0 
}) {
  const rampLen = length * 0.4;
  return (
    <group position={position} rotation={rotation}>
      {/* South Entrance Ramp (Nerima Side) */}
      <mesh 
        position={[0, archHeight * 0.4, -length * 0.35]} 
        rotation={[Math.atan2(archHeight * 0.8, rampLen), 0, 0]} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={[width, 0.35, rampLen]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>

      {/* Arched Main Deck (Tsushima Center) */}
      <mesh position={[0, archHeight + 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.35, length * 0.35]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>

      {/* North Exit Ramp (Tsushima Side) */}
      <mesh 
        position={[0, archHeight * 0.4, length * 0.35]} 
        rotation={[-Math.atan2(archHeight * 0.8, rampLen), 0, 0]} 
        castShadow 
        receiveShadow
      >
        <boxGeometry args={[width, 0.35, rampLen]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>

      {/* Vermilion Lacquer Side Railings */}
      {[-width / 2 + 0.15, width / 2 - 0.15].map((xOff, idx) => (
        <group key={idx}>
          <mesh position={[xOff, archHeight + 0.8, 0]} castShadow>
            <boxGeometry args={[0.18, 0.2, length]} />
            <meshStandardMaterial color="#dc2626" roughness={0.5} />
          </mesh>
          {[-length * 0.4, -length * 0.2, 0, length * 0.2, length * 0.4].map((zPos, pIdx) => (
            <mesh key={pIdx} position={[xOff, archHeight + 0.4, zPos]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 1.0]} />
              <meshStandardMaterial color="#b91c1c" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Stone Support Pilings in River */}
      {[-width / 2 + 0.4, width / 2 - 0.4].map((xOff, idx) => (
        <group key={`stone_${idx}`}>
          <mesh position={[xOff, archHeight / 2, -length * 0.2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.4, archHeight * 1.3, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          <mesh position={[xOff, archHeight / 2, length * 0.2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.4, archHeight * 1.3, 8]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default NerimaToTsushimaBridge;
