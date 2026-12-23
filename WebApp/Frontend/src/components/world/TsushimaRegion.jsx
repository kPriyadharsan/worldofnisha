import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getTerrainHeight } from './TerrainUtils';
import { TsuVillageHouse, TsuFarmShed, TsuSakaiMainHouse, TsuEstateWall, TsuEstateGate, TsuTrainingDojo, TsuToriiGate, TsuInariShrine, TsuCemeteryGrave } from './TsushimaAssets';
import { TsuBamboo, TsuPineTree, TsuFlowerField, TsuJapaneseMaple, TsuRicePaddy, TsuBambooFence, TsuFishingBoat, TsuLakePier, TsuWoodBridge, TsuMarketStall, TsuRiceSack, TsuWoodenBench } from './TsushimaProps';
import { TsuFarmer, TsuVillager, TsuSamuraiGuard, TsuDeer, TsuHorse, TsuGuidingFox, TsuTravelingMerchant } from './TsushimaLife';
import { TsuHotSpring, TsuBambooStrike, TsuHaikuViewpoint, TsuHiddenAltar, TsuBanditCamp, TsuAbandonedFarm } from './TsushimaExplorationSpots';
import { TsushimaLivingGrassfield, TsushimaAmbientButterflies, TsushimaAmbientBirds } from './TsushimaGrassland';
import { NerimaToTsushimaBridge } from '../bridges';
import { DirtTrailBlock } from './RoadAssets';

// Guiding Wind Particles Effect
function GuidingWindEffect({ position }) {
  const windGroup = useRef();

  useFrame(({ clock }) => {
    if (!windGroup.current) return;
    const t = clock.getElapsedTime();
    windGroup.current.children.forEach((child, i) => {
      child.position.x = (child.position.x + 0.15) % 15 - 7.5;
      child.position.y = 0.5 + Math.sin(t * 2 + i) * 0.2;
    });
  });

  return (
    <group ref={windGroup} position={position}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[(i - 4) * 2, 0.5, (i % 3) - 1]} rotation={[0, 0.2, 0]}>
          <planeGeometry args={[1.2, 0.05]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function TsushimaRegion() {
  const regionX = 350;
  const regionZ = 100;
  
  const getGroundedY = (x, z) => getTerrainHeight(regionX + x, regionZ + z);

  return (
    <group>
      {/* Living Dynamic Wind-Driven Grassland (Multi-height & organic distribution) */}
      <TsushimaLivingGrassfield center={[regionX, regionZ]} size={220} count={1400} />
      <TsushimaAmbientButterflies center={[regionX, regionZ]} count={30} />
      <TsushimaAmbientBirds center={[regionX, regionZ]} />

      {/* Guiding Wind stream along main exploration path */}
      <GuidingWindEffect position={[regionX - 20, 1.0, regionZ]} />

      {/* ---------------------------------------------------------
          0. GRAND CONNECTION TRAIL, BRIDGE & TRAVELING MERCHANT
          --------------------------------------------------------- */}
      <NerimaToTsushimaBridge position={[365, 0, 120]} rotation={[0, Math.atan2(40, 30), 0]} />
      <group position={[187.5, 0, 97.5]}>
        <DirtTrailBlock position={[0, 0, 0]} rotation={[0, Math.atan2(165, 5), 0]} length={165} width={6} />
        <TsuToriiGate position={[-50, getTerrainHeight(137.5, 97.5), 0]} rotation={[0, Math.atan2(165, 5), 0]} scale={0.9} />
        <TsuToriiGate position={[0, getTerrainHeight(187.5, 97.5), 0]} rotation={[0, Math.atan2(165, 5), 0]} scale={0.9} />
        <TsuToriiGate position={[50, getTerrainHeight(237.5, 97.5), 0]} rotation={[0, Math.atan2(165, 5), 0]} scale={0.9} />
        <TsuTravelingMerchant position={[10, getTerrainHeight(197.5, 97.5), 2]} rotation={[0, -1.2, 0]} />
      </group>

      {/* ---------------------------------------------------------
          1. TRANSITIONAL FOREST & FOX DEN EXPLORATION
          --------------------------------------------------------- */}
      <group position={[regionX - 80, 0, regionZ]}>
        <DirtTrailBlock position={[-30, getGroundedY(-110, 0), 0]} rotation={[0, Math.PI / 2, 0]} length={80} />
        <TsuToriiGate position={[0, getGroundedY(-80, 0), 0]} rotation={[0, Math.PI / 2, 0]} scale={0.8} />
        
        {/* Guiding Fox leading off-trail */}
        <TsuGuidingFox position={[-15, getGroundedY(-95, 12), 12]} />
        <TsuHiddenAltar position={[-35, getGroundedY(-115, 30), 30]} rotation={[0, 0.4, 0]} />
        
        <TsuDeer position={[-20, getGroundedY(-100, -15), -15]} rotation={[0, 0.4, 0]} />
        
        {Array.from({ length: 15 }).map((_, i) => (
          <TsuBamboo key={`bam_${i}`} position={[(Math.random() - 0.5) * 40, getGroundedY(-80 + (Math.random() - 0.5) * 40, 15 + Math.random() * 20), 15 + Math.random() * 20]} />
        ))}
      </group>

      {/* ---------------------------------------------------------
          2. OMI VILLAGE & MARKET CENTER
          --------------------------------------------------------- */}
      <group position={[regionX, 0, regionZ]}>
        <DirtTrailBlock position={[0, getGroundedY(0, 0), 0]} rotation={[0, Math.PI / 2, 0]} length={80} />
        <DirtTrailBlock position={[0, getGroundedY(0, 0), -20]} rotation={[0, 0, 0]} length={40} width={4} />
        <DirtTrailBlock position={[15, getGroundedY(15, -20), -20]} rotation={[0, 0, 0]} length={40} width={4} />
        
        <TsuVillageHouse position={[-20, getGroundedY(-20, -15), -15]} rotation={[0, 0.2, 0]} variant={1} />
        <TsuVillageHouse position={[-5, getGroundedY(-5, -25), -25]} rotation={[0, -0.1, 0]} variant={2} />
        <TsuVillageHouse position={[10, getGroundedY(10, -12), -12]} rotation={[0, 0.3, 0]} variant={3} />
        <TsuVillageHouse position={[25, getGroundedY(25, -20), -20]} rotation={[0, 0, 0]} variant={9} />
        <TsuVillageHouse position={[-15, getGroundedY(-15, 15), 15]} rotation={[0, Math.PI + 0.1, 0]} variant={4} />
        <TsuVillageHouse position={[5, getGroundedY(5, 20), 20]} rotation={[0, Math.PI, 0]} variant={5} />
        
        <TsuMarketStall position={[-10, getGroundedY(-10, -5), -5]} rotation={[0, 0.2, 0]} />
        <TsuMarketStall position={[-2, getGroundedY(-2, -6), -6]} rotation={[0, -0.1, 0]} />
        <TsuRiceSack position={[-11, getGroundedY(-11, -4), -4]} />
        <TsuWoodenBench position={[8, getGroundedY(8, -5), -5]} />
        
        <TsuVillager position={[-5, getGroundedY(-5, -2), -2]} color="#0284c7" />
        <TsuVillager position={[2, getGroundedY(2, 2), 2]} color="#b91c1c" />
        <TsuHorse position={[12, getGroundedY(12, 10), 10]} rotation={[0, -0.5, 0]} color="#1c1917" />
      </group>

      {/* ---------------------------------------------------------
          3. HOT SPRING & BAMBOO STRIKE (Hidden Hills)
          --------------------------------------------------------- */}
      <group position={[regionX - 45, 0, regionZ - 50]}>
        <TsuHotSpring position={[0, getGroundedY(-45, -50), 0]} rotation={[0, 0.3, 0]} />
        <TsuBambooStrike position={[20, getGroundedY(-25, -50), 0]} rotation={[0, -0.4, 0]} />
      </group>

      {/* ---------------------------------------------------------
          4. FARMLANDS & ABANDONED FARMSTEAD
          --------------------------------------------------------- */}
      <group position={[regionX, 0, regionZ + 40]}>
        <TsuRicePaddy position={[-15, getGroundedY(-15, 0), 0]} width={20} depth={20} />
        <TsuRicePaddy position={[10, getGroundedY(10, -5), -5]} width={15} depth={15} />
        <TsuFarmShed position={[-28, getGroundedY(-28, -5), -5]} rotation={[0, Math.PI/2, 0]} />
        <TsuBambooFence position={[-15, getGroundedY(-15, -12), -12]} length={20} />
        
        <TsuFarmer position={[-10, getGroundedY(-10, 2), 2]} />
        <TsuFarmer position={[-18, getGroundedY(-18, -4), -4]} rotation={[0, 1.2, 0]} />
        
        {/* Abandoned Overgrown Farmstead nearby */}
        <TsuAbandonedFarm position={[-50, getGroundedY(-50, 10), 10]} rotation={[0, 0.6, 0]} />
      </group>

      {/* ---------------------------------------------------------
          5. SAKAI ESTATE & BANDIT CAMP OUTSKIRTS
          --------------------------------------------------------- */}
      <group position={[regionX + 10, 0, regionZ - 80]}>
        <TsuEstateWall position={[0, getGroundedY(0, 30), 30]} length={40} />
        <TsuEstateWall position={[-20, getGroundedY(-20, 10), 10]} rotation={[0, Math.PI/2, 0]} length={40} />
        <TsuEstateWall position={[20, getGroundedY(20, 10), 10]} rotation={[0, Math.PI/2, 0]} length={40} />
        
        <TsuEstateGate position={[0, getGroundedY(0, 30), 30]} />
        <TsuSakaiMainHouse position={[0, getGroundedY(0, -10), -10]} />
        <TsuJapaneseMaple position={[-12, getGroundedY(-12, 10), 10]} scale={1.2} />
        <TsuFlowerField position={[-12, 0, 10]} radius={6} color="#dc2626" />
        <TsuTrainingDojo position={[12, getGroundedY(12, 12), 12]} rotation={[0, 0, 0]} />
        
        <TsuSamuraiGuard position={[-3, getGroundedY(-3, 32), 32]} />
        <TsuSamuraiGuard position={[3, getGroundedY(3, 32), 32]} />
        
        {/* Bandit Outpost nearby in forest */}
        <TsuBanditCamp position={[45, getGroundedY(55, -20), -20]} rotation={[0, -0.8, 0]} />
      </group>

      {/* ---------------------------------------------------------
          6. LAKE OMI & HAIKU VIEWPOINT
          --------------------------------------------------------- */}
      <group position={[regionX + 40, 0, regionZ + 40]}>
        <mesh position={[0, -2.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[45, 32]} />
          <meshStandardMaterial color="#0284c7" roughness={0.1} metalness={0.8} transparent opacity={0.85} />
        </mesh>
        
        <TsuLakePier position={[-10, -2.0, 0]} length={20} rotation={[0, Math.PI / 2, 0]} />
        <TsuFishingBoat position={[2, -2.5, -4]} rotation={[0, -0.3, 0]} />
        <TsuFishingBoat position={[-4, -2.5, 4]} rotation={[0, 0.5, 0]} />
        
        {/* Scenic Haiku Viewpoint overlooking Lake & Estate */}
        <TsuHaikuViewpoint position={[-30, getGroundedY(10, 30), 30]} rotation={[0, 0.8, 0]} />
      </group>

      {/* ---------------------------------------------------------
          7. MULTI-STAGE SHRINE CLIMBING JOURNEY & CEMETERY
          --------------------------------------------------------- */}
      <group position={[regionX + 80, 0, regionZ - 30]}>
        {/* Winding mountain climbing trail */}
        <DirtTrailBlock position={[0, getGroundedY(0, 0), 0]} rotation={[0, -0.5, 0]} length={40} />
        <TsuToriiGate position={[0, getGroundedY(0, 0), 0]} rotation={[0, -0.5, 0]} scale={0.7} />
        <TsuToriiGate position={[15, getGroundedY(15, -15), -15]} rotation={[0, -0.5, 0]} scale={0.7} />
        <TsuToriiGate position={[30, getGroundedY(30, -30), -30]} rotation={[0, -0.5, 0]} scale={0.7} />
        
        <TsuInariShrine position={[35, getGroundedY(35, -35), -35]} rotation={[0, -0.5, 0]} />
        
        {/* Ancestral Cemetery */}
        <TsuBambooFence position={[-10, getGroundedY(-10, -20), -20]} length={12} rotation={[0, 0.4, 0]} />
        <TsuCemeteryGrave position={[-12, getGroundedY(-12, -22), -22]} />
        <TsuCemeteryGrave position={[-10, getGroundedY(-10, -24), -24]} />
        <TsuCemeteryGrave position={[-8, getGroundedY(-8, -21), -21]} />
        <TsuJapaneseMaple position={[-10, getGroundedY(-10, -28), -28]} scale={0.8} />
      </group>
    </group>
  );
}
