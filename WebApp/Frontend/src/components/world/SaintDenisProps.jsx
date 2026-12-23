import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ---------------------------------------------------------
// 1. STREET PROPS (Lamps, Benches, Crates)
// ---------------------------------------------------------

export function SDGasLamp({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      {/* Iron Pole */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 3.0, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Ornate Base */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 0.4, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Glass Lantern Housing */}
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[0.3, 0.4, 0.3]} />
        <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.8} transparent opacity={0.8} />
      </mesh>
      {/* Lantern Cap */}
      <mesh position={[0, 3.45, 0]} castShadow>
        <coneGeometry args={[0.2, 0.2, 4]} rotation={[0, Math.PI/4, 0]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>
      {/* Point Light for ambiance */}
      <pointLight position={[0, 3.2, 0]} intensity={1.5} distance={15} color="#fef3c7" castShadow />
    </group>
  );
}

export function SDParkBench({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Seat */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[2.0, 0.08, 0.6]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.8, -0.3]} rotation={[0.1, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.4, 0.08]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      {/* Iron Supports */}
      {[-0.8, 0.8].map((xOff, i) => (
        <group key={i} position={[xOff, 0, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.06, 0.4, 0.6]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0.6, -0.3]} rotation={[0.1, 0, 0]} castShadow>
            <boxGeometry args={[0.06, 0.8, 0.1]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SDMarketStall({ position, rotation = [0, 0, 0], awningColor = '#b91c1c' }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Wooden Table */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[2.5, 0.1, 1.5]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
      <mesh position={[-1.1, 0.4, 0.6]} castShadow><boxGeometry args={[0.1, 0.8, 0.1]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[1.1, 0.4, 0.6]} castShadow><boxGeometry args={[0.1, 0.8, 0.1]} /><meshStandardMaterial color="#451a03" /></mesh>
      
      {/* Awning Supports */}
      <mesh position={[-1.1, 1.5, -0.6]} castShadow><boxGeometry args={[0.1, 3.0, 0.1]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[1.1, 1.5, -0.6]} castShadow><boxGeometry args={[0.1, 3.0, 0.1]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[-1.1, 1.5, 0.6]} castShadow><boxGeometry args={[0.05, 1.5, 0.05]} /><meshStandardMaterial color="#451a03" /></mesh>
      <mesh position={[1.1, 1.5, 0.6]} castShadow><boxGeometry args={[0.05, 1.5, 0.05]} /><meshStandardMaterial color="#451a03" /></mesh>

      {/* Awning Fabric */}
      <mesh position={[0, 2.4, 0]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[2.6, 0.05, 1.6]} />
        <meshStandardMaterial color={awningColor} roughness={1.0} />
      </mesh>

      {/* Crates and Goods */}
      <mesh position={[-0.8, 0.95, 0.2]} castShadow>
        <boxGeometry args={[0.4, 0.3, 0.4]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      <mesh position={[0, 0.9, -0.2]} castShadow>
        <boxGeometry args={[0.6, 0.2, 0.4]} />
        <meshStandardMaterial color="#10b981" />
      </mesh>
      <mesh position={[0.8, 1.0, 0.2]} castShadow>
        <boxGeometry args={[0.3, 0.4, 0.3]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[1.5, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.6]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 2. INDUSTRIAL & DOCK PROPS
// ---------------------------------------------------------

export function SDCargoCrate({ position, rotation = [0, 0, 0] }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={[1.2, 1.2, 1.2]} />
      <meshStandardMaterial color="#a16207" roughness={0.9} />
    </mesh>
  );
}

export function SDIndustrialBarrel({ position, rotation = [0, 0, 0] }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[0.35, 0.35, 1.0, 12]} />
      <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.4} />
    </mesh>
  );
}

export function SDCottonBale({ position, rotation = [0, 0, 0] }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={[1.5, 0.8, 1.0]} />
      <meshStandardMaterial color="#f8fafc" roughness={1.0} />
    </mesh>
  );
}

export function SDDockCrane({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Base */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[1.0, 1.2, 1.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Main Pillar */}
      <mesh position={[0, 4.0, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.5, 7.0]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      {/* Boom Arm */}
      <mesh position={[0, 7.0, 4.0]} rotation={[Math.PI / 4, 0, 0]} castShadow>
        <boxGeometry args={[0.4, 10.0, 0.4]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>
      {/* Counterweight */}
      <mesh position={[0, 4.5, -2.0]} castShadow>
        <boxGeometry args={[1.5, 1.0, 2.0]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Cable */}
      <mesh position={[0, 3.5, 7.5]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 7.0]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      {/* Hanging Crate */}
      <mesh position={[0, 0.6, 7.5]} castShadow>
        <boxGeometry args={[1.2, 1.2, 1.2]} />
        <meshStandardMaterial color="#854d0e" />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 3. VEHICLES (Boats, Trams, Carriages)
// ---------------------------------------------------------

export function SDRiverboat({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Hull */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.0, 2.0, 30.0]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.0, 17.5]} castShadow receiveShadow>
        <cylinderGeometry args={[6.0, 6.0, 2.0, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      
      {/* Main Deck Cabin */}
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 3.0, 22.0]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>
      
      {/* Upper Deck Cabin */}
      <mesh position={[0, 6.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.0, 3.0, 16.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      
      {/* Paddle Wheel (Rear) */}
      <mesh position={[0, 1.5, -16.0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[3.0, 3.0, 8.0, 12]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      
      {/* Twin Smoke Stacks */}
      {[-2.5, 2.5].map((xOff, i) => (
        <group key={i} position={[xOff, 11.0, 4.0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.6, 0.6, 6.0]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <cylinderGeometry args={[0.8, 0.8, 1.0]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SDTramCar({ position, rotation = [0, 0, 0], color = "#b91c1c" }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Tram Chassis */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[3.0, 0.6, 8.0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      
      {/* Main Body */}
      <mesh position={[0, 2.3, 0]} castShadow>
        <boxGeometry args={[3.2, 3.0, 7.6]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      
      {/* Roof */}
      <mesh position={[0, 4.0, 0]} castShadow>
        <boxGeometry args={[3.4, 0.4, 8.2]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
      </mesh>
      
      {/* Roof Vent/Power Connector */}
      <mesh position={[0, 4.4, 0]} castShadow>
        <boxGeometry args={[1.0, 0.4, 4.0]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      
      {/* Windows (Left/Right) */}
      <mesh position={[-1.65, 2.5, 0]}>
        <boxGeometry args={[0.1, 1.2, 6.0]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>
      <mesh position={[1.65, 2.5, 0]}>
        <boxGeometry args={[0.1, 1.2, 6.0]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 4. ANIMATED NPCS (Static/Simple representations)
// ---------------------------------------------------------

export function SDPedestrian({ position, rotation = [0, 0, 0], clothesColor = "#1e293b" }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Body */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 1.4]} />
        <meshStandardMaterial color={clothesColor} roughness={0.9} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
      {/* Bowler Hat */}
      <mesh position={[0, 1.75, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.15]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh position={[0, 1.68, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.05]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
    </group>
  );
}

export function SDPedestrianWorker({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Body (Overalls) */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 1.4]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.9} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
      {/* Flat Cap */}
      <mesh position={[0, 1.7, 0.05]} rotation={[-0.1, 0, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.1]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// 5. MASSIVE BRIDGES
// ---------------------------------------------------------

export function SDBridge({ position, rotation = [0, 0, 0], length = 150 }) {
  const [isClaimed, setIsClaimed] = React.useState(false);
  const width = 12;
  const rampLength = 25;

  return (
    <group position={position} rotation={rotation}>
      {/* South Ground Access Entry Ramp (Slopes from Y=0.2 up to Y=4.0) */}
      <mesh 
        position={[0, 2.1, -length / 2 - rampLength / 2]} 
        rotation={[Math.atan2(3.8, rampLength), 0, 0]}
        receiveShadow 
        castShadow
      >
        <boxGeometry args={[width, 0.4, rampLength]} />
        <meshStandardMaterial color={isClaimed ? "#1e3a8a" : "#44403c"} roughness={0.8} />
      </mesh>

      {/* North Ground Access Exit Ramp (Slopes from Y=4.0 down to Y=0.2) */}
      <mesh 
        position={[0, 2.1, length / 2 + rampLength / 2]} 
        rotation={[-Math.atan2(3.8, rampLength), 0, 0]}
        receiveShadow 
        castShadow
      >
        <boxGeometry args={[width, 0.4, rampLength]} />
        <meshStandardMaterial color={isClaimed ? "#1e3a8a" : "#44403c"} roughness={0.8} />
      </mesh>

      {/* Main Bridge Elevated Road Deck (Y = 4.0) */}
      <mesh 
        position={[0, 4.0, 0]} 
        receiveShadow 
        castShadow
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'auto'; }}
        onClick={(e) => {
          e.stopPropagation();
          setIsClaimed(!isClaimed);
        }}
      >
        <boxGeometry args={[width, 0.5, length]} />
        <meshStandardMaterial 
          color={isClaimed ? "#1e3a8a" : "#44403c"} 
          roughness={0.8} 
        />
      </mesh>

      {/* Center Yellow Divider Line along entire bridge & ramps */}
      <mesh position={[0, 4.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.2, length + rampLength * 2]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
      
      {/* Stone Sidewalls */}
      <mesh position={[-width / 2 + 0.2, 4.8, 0]} castShadow>
        <boxGeometry args={[0.4, 1.6, length]} />
        <meshStandardMaterial color={isClaimed ? "#3b82f6" : "#57534e"} roughness={0.8} />
      </mesh>
      <mesh position={[width / 2 - 0.2, 4.8, 0]} castShadow>
        <boxGeometry args={[0.4, 1.6, length]} />
        <meshStandardMaterial color={isClaimed ? "#3b82f6" : "#57534e"} roughness={0.8} />
      </mesh>

      {/* Interactive Claim Toll Gate Banners (North & South Entrance) */}
      {[-length / 2 + 5, length / 2 - 5].map((zPos, idx) => (
        <group key={idx} position={[0, 4.2, zPos]}>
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
          <mesh position={[0, 5.5, 0]} castShadow>
            <boxGeometry args={[4.0, 1.8, 0.1]} />
            <meshStandardMaterial 
              color={isClaimed ? "#0284c7" : "#b45309"} 
              emissive={isClaimed ? "#0284c7" : "#000000"}
              emissiveIntensity={isClaimed ? 0.3 : 0}
            />
          </mesh>

          {/* Toll Barrier Gate Bar (Open when claimed, closed when unclaimed) */}
          <group 
            position={[-width / 2 + 0.5, 1.2, 0]} 
            rotation={[0, 0, isClaimed ? -Math.PI / 2.5 : 0]}
          >
            <mesh position={[width / 2 - 0.5, 0, 0]} castShadow>
              <boxGeometry args={[width - 1.0, 0.25, 0.25]} />
              <meshStandardMaterial color={isClaimed ? "#22c55e" : "#ef4444"} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Bridge Pillars (Every 20 units) */}
      {Array.from({ length: Math.floor(length / 20) + 1 }).map((_, i) => {
        const zOff = -length / 2 + (i * 20);
        return (
          <group key={i} position={[0, 0, zOff]}>
            <mesh position={[-width / 2 + 1, 2.0, 0]} castShadow>
              <cylinderGeometry args={[1.0, 1.5, 4.0]} />
              <meshStandardMaterial color="#292524" />
            </mesh>
            <mesh position={[width / 2 - 1, 2.0, 0]} castShadow>
              <cylinderGeometry args={[1.0, 1.5, 4.0]} />
              <meshStandardMaterial color="#292524" />
            </mesh>
            <mesh position={[0, 3.0, 0]} castShadow>
              <boxGeometry args={[width - 2, 1.0, 2.0]} />
              <meshStandardMaterial color="#292524" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
