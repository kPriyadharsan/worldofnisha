import React from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from './TerrainUtils';

// 1. GENERAL STORE
export function RhodesGeneralStore({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      {/* Base Floor */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.5, 0.2, 5.5]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>
      {/* Brick Red Siding Walls */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 3.2, 5.2]} />
        <meshStandardMaterial color="#881337" roughness={0.8} />
      </mesh>
      {/* Upper Signboard Front */}
      <mesh position={[0, 3.2, 2.65]} castShadow>
        <boxGeometry args={[6.4, 1.2, 0.2]} />
        <meshStandardMaterial color="#d97706" roughness={0.7} />
      </mesh>
      {/* Front Porch Canopy */}
      <mesh position={[0, 2.4, 3.6]} castShadow>
        <boxGeometry args={[6.4, 0.15, 2.0]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
      {/* Porch posts */}
      {[-3.0, 3.0].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 1.2, 4.4]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 2.4]} />
          <meshStandardMaterial color="#b45309" />
        </mesh>
      ))}
      {/* Barrels & Crates */}
      <mesh position={[-2.2, 0.4, 4.2]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.8, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[2.2, 0.3, 4.1]} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshStandardMaterial color="#7c2d12" />
      </mesh>
    </group>
  );
}

// 2. GUNSMITH (with subtle basement door)
export function RhodesGunsmith({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.2, 6.0]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Weathered Dark Wood Facade */}
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 3.0, 5.6]} />
        <meshStandardMaterial color="#3f2f25" roughness={0.95} />
      </mesh>
      {/* Front Display Sign */}
      <mesh position={[0, 2.9, 2.85]} castShadow>
        <boxGeometry args={[4.0, 0.8, 0.15]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Subtle Side Basement Wooden Grate/Door */}
      <mesh position={[2.55, 0.15, -1.0]} rotation={[0.4, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 0.1, 1.2]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
    </group>
  );
}

// 3. BANK
export function RhodesBank({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.5, 0.3, 6.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* Light Stone Brick Facade */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.0, 3.8, 6.0]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
      </mesh>
      {/* Columns */}
      {[-3.0, -1.0, 1.0, 3.0].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 2.0, 3.1]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 3.8, 8]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
        </mesh>
      ))}
      {/* Column Caps */}
      {[-3.0, -1.0, 1.0, 3.0].map((xOff, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[xOff, 0.25, 3.1]} castShadow>
            <boxGeometry args={[0.5, 0.15, 0.5]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>
          <mesh position={[xOff, 3.75, 3.1]} castShadow>
            <boxGeometry args={[0.5, 0.15, 0.5]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Chimney Pipe */}
      <mesh position={[2.8, 4.4, -2.0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 1.5]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 4.0, 3.1]} castShadow>
        <boxGeometry args={[7.2, 0.6, 0.6]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
    </group>
  );
}

// 4. SALOON
export function RhodesSaloon({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.5, 0.2, 8.5]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Double Story Slatwood Saloon */}
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 5.0, 8.0]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
      {/* Balcony Overhang */}
      <mesh position={[0, 2.7, 4.4]} castShadow receiveShadow>
        <boxGeometry args={[9.2, 0.15, 2.4]} />
        <meshStandardMaterial color="#451a03" />
      </mesh>
      {/* Balcony Posts */}
      {[-4.2, -1.5, 1.5, 4.2].map((xOff, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[xOff, 1.35, 5.4]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 2.7]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
          <mesh position={[xOff, 4.05, 5.4]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 2.7]} />
            <meshStandardMaterial color="#b45309" />
          </mesh>
        </React.Fragment>
      ))}
      {/* Saloon swinging doors */}
      <mesh position={[0, 0.8, 4.05]} castShadow>
        <boxGeometry args={[1.5, 1.2, 0.1]} />
        <meshStandardMaterial color="#451a03" roughness={0.6} />
      </mesh>
    </group>
  );
}

// 5. BUTCHER
export function RhodesButcher({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[4.0, 0.1, 3.5]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Canopy overhead */}
      <mesh position={[0, 2.2, 0]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[4.2, 0.1, 3.6]} />
        <meshStandardMaterial color="#dc2626" roughness={0.9} />
      </mesh>
      {/* Butcher table counter */}
      <mesh position={[0, 0.85, 1.0]} castShadow>
        <boxGeometry args={[3.2, 0.9, 0.8]} />
        <meshStandardMaterial color="#d97706" />
      </mesh>
    </group>
  );
}

// 6. SHERIFF
export function RhodesSheriff({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.2, 5.0]} />
        <meshStandardMaterial color="#b45309" />
      </mesh>
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 3.0, 4.6]} />
        <meshStandardMaterial color="#451a03" roughness={0.8} />
      </mesh>
      {/* Wanted board */}
      <mesh position={[-2.2, 1.2, 2.32]} castShadow>
        <boxGeometry args={[0.9, 1.2, 0.08]} />
        <meshStandardMaterial color="#d97706" />
      </mesh>
    </group>
  );
}

// 7. CHURCH
export function RhodesChurch({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.0, 0.2, 12.0]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* White weatherboard siding */}
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.6, 4.8, 11.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      {/* Church Steeple */}
      <mesh position={[0, 6.2, 4.2]} castShadow>
        <boxGeometry args={[2.5, 3.2, 2.5]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      {/* Steeple Cone spire */}
      <mesh position={[0, 8.8, 4.2]} castShadow>
        <coneGeometry args={[1.5, 3.0, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
    </group>
  );
}

// 8. RAILROAD STATION
export function RhodesStation({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.0, 0.3, 5.0]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Station Building block */}
      <mesh position={[-3.0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.0, 3.2, 4.6]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.9} />
      </mesh>
      {/* Platform Roof */}
      <mesh position={[0, 3.3, 0]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[16.2, 0.15, 6.5]} />
        <meshStandardMaterial color="#1e1b18" />
      </mesh>
      {/* Supporting Posts */}
      {[-7.0, -4.0, 0, 4.0, 7.0].map((xOff, idx) => (
        <mesh key={idx} position={[xOff, 1.5, 2.6]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 3.0]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
      ))}
    </group>
  );
}

// 9. RESIDENTIAL HOUSE (Rhodes Style)
export function RhodesHouse1({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 2.6, 5.0]} />
        <meshStandardMaterial color="#b45309" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[4.8, 1.0, 4]} />
        <meshStandardMaterial color="#7c2d12" />
      </mesh>
    </group>
  );
}

// 10. FARM BARN (Rhodes Red Barn)
export function RhodesBarn({ position, rotation = [0, 0, 0] }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]} rotation={rotation}>
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.0, 5.0, 14.0]} />
        <meshStandardMaterial color="#991b1b" roughness={0.95} />
      </mesh>
      <mesh position={[0, 5.8, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[5.2, 5.2, 14.0, 6, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// ============================================================================
// 11. RHODES & SCARLETT MEADOWS SOUTHERN REGION COORDINATOR (Layout)
// ============================================================================
export function RhodesTownLayout() {
  const getGroundedY = (x, z) => getTerrainHeight(x, z);
  return (
    <group>
      {/* Main Street commercial alignment (Shifted north of [-110, -85] to keep bridge approach 100% clear) */}
      <RhodesSaloon position={[-110.0, getGroundedY(-110.0, -60.0), -60.0]} rotation={[0, 0, 0]} />
      <RhodesGeneralStore position={[-125.0, getGroundedY(-125.0, -60.0), -60.0]} rotation={[0, 0, 0]} />
      <RhodesGunsmith position={[-95.0, getGroundedY(-95.0, -60.0), -60.0]} rotation={[0, 0, 0]} />
      <RhodesBank position={[-110.0, getGroundedY(-110.0, -48.0), -48.0]} rotation={[0, Math.PI, 0]} />
      <RhodesSheriff position={[-125.0, getGroundedY(-125.0, -48.0), -48.0]} rotation={[0, Math.PI, 0]} />
      <RhodesButcher position={[-95.0, getGroundedY(-95.0, -48.0), -48.0]} rotation={[0, Math.PI, 0]} />

      {/* West Railway Station */}
      <RhodesStation position={[-145.0, getGroundedY(-145.0, -60.0), -60.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* East Residential Zone (Shifted away from highway bridge path) */}
      <RhodesHouse1 position={[-75.0, getGroundedY(-75.0, -50.0), -50.0]} rotation={[0, -Math.PI / 2, 0]} />
      <RhodesHouse1 position={[-75.0, getGroundedY(-75.0, -65.0), -65.0]} rotation={[0, -Math.PI / 2, 0]} />
      <RhodesChurch position={[-60.0, getGroundedY(-60.0, -58.0), -58.0]} rotation={[0, -Math.PI / 2, 0]} />

      {/* South Farms & Cotton/Tobacco Outskirts */}
      <RhodesBarn position={[-110.0, getGroundedY(-110.0, -135.0), -135.0]} rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
}
