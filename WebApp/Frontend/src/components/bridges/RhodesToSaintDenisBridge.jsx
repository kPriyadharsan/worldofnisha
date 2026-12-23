import React, { useState } from 'react';

/**
 * RhodesToSaintDenisBridge
 * Highway bridge connecting Rhodes outskirts [-110, -85] to Saint Denis city [50, 200].
 * Features ground access ramps at both ends (touching ground level Y=0.35 at Rhodes and Y=0.2 at Saint Denis),
 * yellow center divider stripes, stone balustrades, steel pilings, and interactive toll claim gates.
 */
export function RhodesToSaintDenisBridge({ position, rotation = [0, 0, 0], length = 327 }) {
  const [isClaimed, setIsClaimed] = useState(false);
  const width = 12;
  const rampLength = 50; // 50-unit long access ramps touching ground level at both ends
  const mainSpanLength = length - rampLength * 2; // 227-unit elevated center deck

  return (
    <group position={position} rotation={rotation}>
      {/* South Ground Access Entry Ramp (Rhodes End: Slopes from Y=0.85 [world Y=0.35] up to Y=4.25 [world Y=3.75]) */}
      <mesh 
        position={[0, 2.55, -length / 2 + rampLength / 2]} 
        rotation={[Math.atan2(3.4, rampLength), 0, 0]}
        receiveShadow 
        castShadow
      >
        <boxGeometry args={[width, 0.5, rampLength]} />
        <meshStandardMaterial color={isClaimed ? "#1e3a8a" : "#44403c"} roughness={0.8} />
      </mesh>

      {/* North Ground Access Exit Ramp (Saint Denis End: Slopes from Y=4.25 [world Y=3.75] down to Y=0.7 [world Y=0.2]) */}
      <mesh 
        position={[0, 2.475, length / 2 - rampLength / 2]} 
        rotation={[-Math.atan2(3.55, rampLength), 0, 0]}
        receiveShadow 
        castShadow
      >
        <boxGeometry args={[width, 0.5, rampLength]} />
        <meshStandardMaterial color={isClaimed ? "#1e3a8a" : "#44403c"} roughness={0.8} />
      </mesh>

      {/* Main Bridge Elevated Road Deck (World Y = 3.75) */}
      <mesh 
        position={[0, 4.25, 0]} 
        receiveShadow 
        castShadow
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'auto'; }}
        onClick={(e) => {
          e.stopPropagation();
          setIsClaimed(!isClaimed);
        }}
      >
        <boxGeometry args={[width, 0.5, mainSpanLength]} />
        <meshStandardMaterial 
          color={isClaimed ? "#1e3a8a" : "#44403c"} 
          roughness={0.8} 
        />
      </mesh>

      {/* Center Yellow Divider Line along entire bridge & ramps */}
      <mesh position={[0, 4.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.2, length]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>

      {/* Stone Sidewalls along elevated main span */}
      <mesh position={[-width / 2 + 0.2, 5.05, 0]} castShadow>
        <boxGeometry args={[0.4, 1.6, mainSpanLength]} />
        <meshStandardMaterial color={isClaimed ? "#3b82f6" : "#57534e"} roughness={0.8} />
      </mesh>
      <mesh position={[width / 2 - 0.2, 5.05, 0]} castShadow>
        <boxGeometry args={[0.4, 1.6, mainSpanLength]} />
        <meshStandardMaterial color={isClaimed ? "#3b82f6" : "#57534e"} roughness={0.8} />
      </mesh>

      {/* Interactive Claim Toll Gate Banners (North & South Entrance at top of ramps) */}
      {[-length / 2 + rampLength, length / 2 - rampLength].map((zPos, idx) => (
        <group key={idx} position={[0, 4.25, zPos]}>
          {/* Support Arch Pillars */}
          <mesh position={[-width / 2 + 0.5, 3.5, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 7.0]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[width / 2 - 0.5, 3.5, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 7.0]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>

          {/* Crossbar Beam */}
          <mesh position={[0, 6.8, 0]} castShadow>
            <boxGeometry args={[width, 0.4, 0.4]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>

          {/* Claim Status Light */}
          <pointLight 
            position={[0, 6.0, 0]} 
            intensity={2.5} 
            color={isClaimed ? "#38bdf8" : "#f59e0b"} 
            distance={15} 
          />

          {/* Claim Banner Flag */}
          <mesh position={[0, 5.5, 0]}>
            <boxGeometry args={[4.0, 1.6, 0.1]} />
            <meshStandardMaterial 
              color={isClaimed ? "#0284c7" : "#b45309"} 
              roughness={0.4} 
            />
          </mesh>
        </group>
      ))}

      {/* Heavy Support Steel Pilings (Sub-structure in Water) */}
      {[-length / 4, 0, length / 4].map((zPos, idx) => (
        <group key={idx} position={[0, 0, zPos]}>
          <mesh position={[-width / 2 + 1.0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.8, 1.2, 4.4]} />
            <meshStandardMaterial color="#292524" roughness={0.9} />
          </mesh>
          <mesh position={[width / 2 - 1.0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.8, 1.2, 4.4]} />
            <meshStandardMaterial color="#292524" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.5, 0]} castShadow>
            <boxGeometry args={[width + 0.8, 0.6, 1.2]} />
            <meshStandardMaterial color="#1c1917" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export const SDBridge = RhodesToSaintDenisBridge;
export default RhodesToSaintDenisBridge;
