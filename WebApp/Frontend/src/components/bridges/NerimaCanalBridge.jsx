import React from 'react';

/**
 * NerimaCanalBridge
 * Japanese suburban canal bridge used in Nerima neighborhoods at [90, 70] and [125, 70].
 * Features stone deck plates and bright red vermilion railings.
 */
export function NerimaCanalBridge({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Stone Deck Plate */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.15, 3.8]} />
        <meshStandardMaterial color="#64748b" roughness={0.8} />
      </mesh>

      {/* Red Vermilion Railings */}
      <mesh position={[-1.75, 0.65, 0]} castShadow>
        <boxGeometry args={[0.1, 0.7, 3.8]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.7} />
      </mesh>
      <mesh position={[1.75, 0.65, 0]} castShadow>
        <boxGeometry args={[0.1, 0.7, 3.8]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.7} />
      </mesh>
    </group>
  );
}

// Backwards compatibility alias
export const JapaneseBridge = NerimaCanalBridge;
export default NerimaCanalBridge;
