import React from 'react';

/**
 * CumberlandFallsLogBridge
 * Natural fallen timber log bridge crossing the Cumberland river pool [-134.0, -0.15, 18.0].
 * Features mossy bark texture, riverbank anchor posts, and fallen tree trunk geometry.
 */
export function CumberlandFallsLogBridge({ 
  position = [-134.0, -0.15, 18.0], 
  rotation = [0.2, 0, Math.PI / 2], 
  scale = [1, 1, 1] 
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main Fallen Tree Trunk */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.35, 12.0, 8]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} flatShading />
      </mesh>

      {/* Riverbank Anchor Posts */}
      <mesh position={[-0.4, -0.2, -5.5]} rotation={[0, 0, -0.2]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1.2, 6]} />
        <meshStandardMaterial color="#292524" roughness={0.99} />
      </mesh>
      <mesh position={[0.4, -0.2, 5.5]} rotation={[0, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1.2, 6]} />
        <meshStandardMaterial color="#292524" roughness={0.99} />
      </mesh>
    </group>
  );
}

export default CumberlandFallsLogBridge;
