import React from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from './TerrainUtils';
import { WORLD_COORDINATES } from '../../core/map/WorldCoordinateConfig.js';
import GroundSurfaceSystem, { SURFACE_TYPES } from '../../core/ground/GroundSurfaceSystem';
import {
  SDTownHall, SDCathedral, SDCommercialBrick, SDMansionA,
  SDFactoryA, SDSlumRow
} from './SaintDenisBuildings';
import {
  SDGasLamp, SDParkBench, SDMarketStall, SDCargoCrate,
  SDIndustrialBarrel, SDCottonBale, SDDockCrane, SDRiverboat,
  SDTramCar, SDPedestrian, SDPedestrianWorker
} from './SaintDenisProps';
import { RhodesToSaintDenisBridge } from '../bridges';
import { MainRoadBlock, TJunctionBlock } from './RoadAssets';

export default function SaintDenisCity() {
  const cityCenterZ = WORLD_COORDINATES.SAINT_DENIS.CENTER.z;
  const cityCenterX = WORLD_COORDINATES.SAINT_DENIS.CENTER.x;

  // Render a massive grid of cobblestone/stone for the central city ground
  const renderGround = () => (
    <mesh
      position={[cityCenterX, 0.05, cityCenterZ]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
      userData={{
        isGroundSection: true,
        surfaceType: SURFACE_TYPES.STONE,
        groundSectionId: 'saint_denis_city_cobblestone',
        getSurfaceAt: (x, z, y, weather) => GroundSurfaceSystem.getSurfaceAt(x, z, y, weather),
      }}
    >
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial color="#44403c" roughness={0.9} />
    </mesh>
  );

  return (
    <group>
      {renderGround()}

      {/* ---------------------------------------------------------
          0. HIGHWAY BRIDGE (Rhodes to Saint Denis)
          --------------------------------------------------------- */}
      <RhodesToSaintDenisBridge 
        position={[-30, -0.5, 57.5]} 
        rotation={[0, Math.atan2(160, 285), 0]} 
        length={327} 
      />

      {/* ---------------------------------------------------------
          1. NORTHERN OUTSKIRTS (Transition from Rhodes)
          --------------------------------------------------------- */}
      <group position={[cityCenterX, 0, 200]}>
        <MainRoadBlock position={[0, 0, 0]} rotation={[0, 0, 0]} length={100} width={8} />
        <SDSlumRow position={[-20, 0, 20]} rotation={[0, Math.PI / 2, 0]} />
        <SDParkBench position={[5, 0, 10]} />
        <SDPedestrian position={[8, 0, 15]} />
      </group>

      {/* ---------------------------------------------------------
          2. MANSION DISTRICT (North-West)
          --------------------------------------------------------- */}
      <group position={[cityCenterX - 80, 0, cityCenterZ - 50]}>
        <SDMansionA position={[0, 0, 0]} />
        <SDMansionA position={[0, 0, 40]} />
        <SDMansionA position={[-40, 0, 20]} rotation={[0, Math.PI / 2, 0]} />
        <SDGasLamp position={[12, 0, 15]} />
        <SDGasLamp position={[12, 0, 35]} />
        <SDPedestrian position={[10, 0, 25]} clothesColor="#0f172a" />
      </group>

      {/* ---------------------------------------------------------
          3. CENTRAL CITY & HARRIS SQUARE
          --------------------------------------------------------- */}
      <group position={[cityCenterX, 0, cityCenterZ]}>
        {/* Harris Square Plaza */}
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#a8a29e" roughness={0.8} />
        </mesh>
        
        {/* Town Hall & Cathedral */}
        <SDTownHall position={[0, 0, -40]} />
        <SDCathedral position={[40, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />

        {/* Dense Commercial Blocks */}
        <SDCommercialBrick position={[-30, 0, -20]} width={12} depth={15} floors={4} color="#7f1d1d" />
        <SDCommercialBrick position={[-45, 0, -20]} width={12} depth={15} floors={3} color="#451a03" />
        <SDCommercialBrick position={[-30, 0, 20]} width={16} depth={12} floors={5} color="#0f172a" rotation={[0, Math.PI, 0]} />
        <SDCommercialBrick position={[-50, 0, 20]} width={16} depth={12} floors={3} color="#78350f" rotation={[0, Math.PI, 0]} />

        {/* Trams and Activity */}
        <SDTramCar position={[-15, 0, -5]} rotation={[0, Math.PI / 2, 0]} />
        <SDTramCar position={[15, 0, 15]} rotation={[0, 0, 0]} color="#0369a1" />
        <SDPedestrian position={[-10, 0, -10]} clothesColor="#1e1b4b" />
        <SDPedestrian position={[5, 0, -5]} clothesColor="#4c1d95" />
        <SDParkBench position={[-5, 0, 5]} />
        <SDGasLamp position={[-15, 0, -15]} />
        <SDGasLamp position={[15, 0, -15]} />
      </group>

      {/* ---------------------------------------------------------
          4. OLD QUARTER & MARKET
          --------------------------------------------------------- */}
      <group position={[cityCenterX + 60, 0, cityCenterZ]}>
        <SDCommercialBrick position={[0, 0, -20]} width={8} depth={10} floors={2} color="#713f12" />
        <SDCommercialBrick position={[10, 0, -20]} width={8} depth={10} floors={3} color="#9a3412" />
        
        {/* Busy Market Stalls */}
        <SDMarketStall position={[0, 0, 10]} rotation={[0, Math.PI / 4, 0]} />
        <SDMarketStall position={[5, 0, 12]} rotation={[0, -Math.PI / 4, 0]} awningColor="#047857" />
        <SDMarketStall position={[-5, 0, 8]} rotation={[0, Math.PI / 2, 0]} awningColor="#0369a1" />
        
        {/* Market Pedestrians */}
        <SDPedestrian position={[0, 0, 15]} clothesColor="#7c2d12" />
        <SDPedestrian position={[4, 0, 15]} clothesColor="#b45309" />
        <SDPedestrianWorker position={[-3, 0, 12]} />
      </group>

      {/* ---------------------------------------------------------
          5. SAINT FRANCIS SLUMS
          --------------------------------------------------------- */}
      <group position={[cityCenterX - 70, 0, cityCenterZ + 50]}>
        <SDSlumRow position={[0, 0, 0]} />
        <SDSlumRow position={[0, 0, 20]} />
        <SDSlumRow position={[20, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
        
        <SDPedestrianWorker position={[5, 0, 10]} />
        <SDPedestrianWorker position={[8, 0, 12]} />
      </group>

      {/* ---------------------------------------------------------
          6. INDUSTRIAL DISTRICT
          --------------------------------------------------------- */}
      <group position={[cityCenterX, 0, cityCenterZ + 80]}>
        <SDFactoryA position={[-30, 0, 0]} />
        <SDFactoryA position={[30, 0, 20]} rotation={[0, Math.PI, 0]} />
        
        {/* Industrial Props */}
        <SDIndustrialBarrel position={[-10, 0, 10]} />
        <SDIndustrialBarrel position={[-11, 0, 11]} />
        <SDCargoCrate position={[10, 0, 15]} />
        <SDCargoCrate position={[10, 1.2, 15]} />
        <SDPedestrianWorker position={[-15, 0, 5]} />
        <SDPedestrianWorker position={[20, 0, 10]} />
      </group>

      {/* ---------------------------------------------------------
          7. DOCKS & LANNAHECHEE RIVER
          --------------------------------------------------------- */}
      <group position={[cityCenterX, 0, cityCenterZ + 150]}>
        {/* Water Surface */}
        <mesh position={[0, 0.1, 40]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[400, 100]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.8} transparent opacity={0.9} />
        </mesh>
        
        {/* Wooden Piers */}
        {[-80, -20, 40, 100].map((xOff, i) => (
          <mesh key={i} position={[xOff, 0.8, 15]} receiveShadow castShadow>
            <boxGeometry args={[10, 0.4, 40]} />
            <meshStandardMaterial color="#451a03" roughness={1.0} />
          </mesh>
        ))}

        {/* Dock Cranes */}
        <SDDockCrane position={[-30, 0, 5]} />
        <SDDockCrane position={[50, 0, 5]} rotation={[0, Math.PI, 0]} />

        {/* Riverboats */}
        <SDRiverboat position={[-50, 0.2, 40]} rotation={[0, Math.PI / 2, 0]} />
        <SDRiverboat position={[80, 0.2, 50]} rotation={[0, -Math.PI / 2, 0]} />

        {/* Dock Props and Workers */}
        <SDCottonBale position={[-15, 0, -5]} />
        <SDCottonBale position={[-15, 0.8, -5]} />
        <SDCargoCrate position={[30, 0, 0]} />
        <SDIndustrialBarrel position={[35, 0, 0]} />
        
        <SDPedestrianWorker position={[-20, 0, 10]} />
        <SDPedestrianWorker position={[40, 0, 15]} />
      </group>
    </group>
  );
}
