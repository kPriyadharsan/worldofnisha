import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getTerrainHeight } from './TerrainUtils';
import { WORLD_COORDINATES, groupLocalToWorld } from '../../core/map/WorldCoordinateConfig.js';
import { TsuVillageHouse, TsuFarmShed, TsuSakaiMainHouse, TsuEstateWall, TsuEstateGate, TsuTrainingDojo, TsuToriiGate, TsuInariShrine, TsuCemeteryGrave } from './TsushimaAssets';
import { TsuBamboo, TsuPineTree, TsuFlowerField, TsuJapaneseMaple, TsuRicePaddy, TsuBambooFence, TsuFishingBoat, TsuLakePier, TsuWoodBridge, TsuMarketStall, TsuRiceSack, TsuWoodenBench } from './TsushimaProps';
import { TsuFarmer, TsuVillager, TsuSamuraiGuard, TsuDeer, TsuHorse, TsuGuidingFox, TsuTravelingMerchant } from './TsushimaLife';
import { TsuHotSpring, TsuBambooStrike, TsuHaikuViewpoint, TsuHiddenAltar, TsuBanditCamp, TsuAbandonedFarm } from './TsushimaExplorationSpots';
import { TsushimaLivingGrassfield, TsushimaAmbientButterflies, TsushimaAmbientBirds } from './TsushimaGrassland';
import { NerimaToTsushimaBridge } from '../bridges';
import { DirtTrailBlock } from './RoadAssets';

// Deterministic local offsets for the 15 forest bamboo culms (preserves X[-20..20], Z[15..35] spread)
const FOREST_BAMBOO_OFFSETS = [
  [-17.2, 17.5], [-13.6, 28.4], [-10.1, 21.2], [-6.8, 32.1], [-3.4, 18.9],
  [-0.5, 26.7], [2.9, 16.4], [5.8, 30.8], [8.7, 23.1], [11.9, 19.3],
  [14.5, 33.4], [17.8, 25.0], [-14.8, 34.2], [4.2, 20.6], [-2.1, 29.5],
];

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
  const regionX = WORLD_COORDINATES.TSUSHIMA.CENTER.x;
  const regionZ = WORLD_COORDINATES.TSUSHIMA.CENTER.z;

  // Group world origins — kept explicit so every child grounds against its true world (x, z)
  const trailGroupPos = { x: 187.5, y: 0, z: 97.5 };
  const forestGroupPos = { x: regionX - 80, y: 0, z: regionZ };
  const villageGroupPos = { x: regionX, y: 0, z: regionZ };
  const hotSpringGroupPos = { x: regionX - 45, y: 0, z: regionZ - 50 };
  const farmlandGroupPos = { x: regionX, y: 0, z: regionZ + 40 };
  const sakaiGroupPos = { x: regionX + 10, y: 0, z: regionZ - 80 };
  const lakeGroupPos = { x: regionX + 40, y: 0, z: regionZ + 40 };
  const shrineGroupPos = { x: regionX + 80, y: 0, z: regionZ - 30 };

  const getGroupGroundedY = (groupPos, lx, lz) => {
    const world = groupLocalToWorld({ x: lx, z: lz }, groupPos);
    return getTerrainHeight(world.x, world.z);
  };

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
      <group position={[trailGroupPos.x, trailGroupPos.y, trailGroupPos.z]}>
        <DirtTrailBlock position={[0, 0, 0]} rotation={[0, Math.atan2(165, 5), 0]} length={165} width={6} />
        <TsuToriiGate position={[-50, getGroupGroundedY(trailGroupPos, -50, 0), 0]} rotation={[0, Math.atan2(165, 5), 0]} scale={0.9} />
        <TsuToriiGate position={[0, getGroupGroundedY(trailGroupPos, 0, 0), 0]} rotation={[0, Math.atan2(165, 5), 0]} scale={0.9} />
        <TsuToriiGate position={[50, getGroupGroundedY(trailGroupPos, 50, 0), 0]} rotation={[0, Math.atan2(165, 5), 0]} scale={0.9} />
        <TsuTravelingMerchant position={[10, getGroupGroundedY(trailGroupPos, 10, 2), 2]} rotation={[0, -1.2, 0]} />
      </group>

      {/* ---------------------------------------------------------
          1. TRANSITIONAL FOREST & FOX DEN EXPLORATION
          --------------------------------------------------------- */}
      <group position={[forestGroupPos.x, forestGroupPos.y, forestGroupPos.z]}>
        <DirtTrailBlock position={[-30, getGroupGroundedY(forestGroupPos, -30, 0), 0]} rotation={[0, Math.PI / 2, 0]} length={80} />
        <TsuToriiGate position={[0, getGroupGroundedY(forestGroupPos, 0, 0), 0]} rotation={[0, Math.PI / 2, 0]} scale={0.8} />
        
        {/* Guiding Fox leading off-trail */}
        <TsuGuidingFox position={[-15, getGroupGroundedY(forestGroupPos, -15, 12), 12]} />
        <TsuHiddenAltar position={[-35, getGroupGroundedY(forestGroupPos, -35, 30), 30]} rotation={[0, 0.4, 0]} />
        
        <TsuDeer position={[-20, getGroupGroundedY(forestGroupPos, -20, -15), -15]} rotation={[0, 0.4, 0]} />
        
        {FOREST_BAMBOO_OFFSETS.map(([bx, bz], i) => (
          <TsuBamboo key={`bam_${i}`} position={[bx, getGroupGroundedY(forestGroupPos, bx, bz), bz]} />
        ))}
      </group>

      {/* ---------------------------------------------------------
          2. OMI VILLAGE & MARKET CENTER
          --------------------------------------------------------- */}
      <group position={[villageGroupPos.x, villageGroupPos.y, villageGroupPos.z]}>
        <DirtTrailBlock position={[0, getGroupGroundedY(villageGroupPos, 0, 0), 0]} rotation={[0, Math.PI / 2, 0]} length={80} />
        <DirtTrailBlock position={[0, getGroupGroundedY(villageGroupPos, 0, -20), -20]} rotation={[0, 0, 0]} length={40} width={4} />
        <DirtTrailBlock position={[15, getGroupGroundedY(villageGroupPos, 15, -20), -20]} rotation={[0, 0, 0]} length={40} width={4} />
        
        <TsuVillageHouse position={[-20, getGroupGroundedY(villageGroupPos, -20, -15), -15]} rotation={[0, 0.2, 0]} variant={1} />
        <TsuVillageHouse position={[-5, getGroupGroundedY(villageGroupPos, -5, -25), -25]} rotation={[0, -0.1, 0]} variant={2} />
        <TsuVillageHouse position={[10, getGroupGroundedY(villageGroupPos, 10, -12), -12]} rotation={[0, 0.3, 0]} variant={3} />
        <TsuVillageHouse position={[25, getGroupGroundedY(villageGroupPos, 25, -20), -20]} rotation={[0, 0, 0]} variant={9} />
        <TsuVillageHouse position={[-15, getGroupGroundedY(villageGroupPos, -15, 15), 15]} rotation={[0, Math.PI + 0.1, 0]} variant={4} />
        <TsuVillageHouse position={[5, getGroupGroundedY(villageGroupPos, 5, 20), 20]} rotation={[0, Math.PI, 0]} variant={5} />
        
        <TsuMarketStall position={[-10, getGroupGroundedY(villageGroupPos, -10, -5), -5]} rotation={[0, 0.2, 0]} />
        <TsuMarketStall position={[-2, getGroupGroundedY(villageGroupPos, -2, -6), -6]} rotation={[0, -0.1, 0]} />
        <TsuRiceSack position={[-11, getGroupGroundedY(villageGroupPos, -11, -4), -4]} />
        <TsuWoodenBench position={[8, getGroupGroundedY(villageGroupPos, 8, -5), -5]} />
        
        <TsuVillager position={[-5, getGroupGroundedY(villageGroupPos, -5, -2), -2]} color="#0284c7" />
        <TsuVillager position={[2, getGroupGroundedY(villageGroupPos, 2, 2), 2]} color="#b91c1c" />
        <TsuHorse position={[12, getGroupGroundedY(villageGroupPos, 12, 10), 10]} rotation={[0, -0.5, 0]} color="#1c1917" />
      </group>

      {/* ---------------------------------------------------------
          3. HOT SPRING & BAMBOO STRIKE (Hidden Hills)
          --------------------------------------------------------- */}
      <group position={[hotSpringGroupPos.x, hotSpringGroupPos.y, hotSpringGroupPos.z]}>
        <TsuHotSpring position={[0, getGroupGroundedY(hotSpringGroupPos, 0, 0), 0]} rotation={[0, 0.3, 0]} />
        <TsuBambooStrike position={[20, getGroupGroundedY(hotSpringGroupPos, 20, 0), 0]} rotation={[0, -0.4, 0]} />
      </group>

      {/* ---------------------------------------------------------
          4. FARMLANDS & ABANDONED FARMSTEAD
          --------------------------------------------------------- */}
      <group position={[farmlandGroupPos.x, farmlandGroupPos.y, farmlandGroupPos.z]}>
        <TsuRicePaddy position={[-15, getGroupGroundedY(farmlandGroupPos, -15, 0), 0]} width={20} depth={20} />
        <TsuRicePaddy position={[10, getGroupGroundedY(farmlandGroupPos, 10, -5), -5]} width={15} depth={15} />
        <TsuFarmShed position={[-28, getGroupGroundedY(farmlandGroupPos, -28, -5), -5]} rotation={[0, Math.PI/2, 0]} />
        <TsuBambooFence position={[-15, getGroupGroundedY(farmlandGroupPos, -15, -12), -12]} length={20} />
        
        <TsuFarmer position={[-10, getGroupGroundedY(farmlandGroupPos, -10, 2), 2]} />
        <TsuFarmer position={[-18, getGroupGroundedY(farmlandGroupPos, -18, -4), -4]} rotation={[0, 1.2, 0]} />
        
        {/* Abandoned Overgrown Farmstead nearby */}
        <TsuAbandonedFarm position={[-50, getGroupGroundedY(farmlandGroupPos, -50, 10), 10]} rotation={[0, 0.6, 0]} />
      </group>

      {/* ---------------------------------------------------------
          5. SAKAI ESTATE & BANDIT CAMP OUTSKIRTS
          --------------------------------------------------------- */}
      <group position={[sakaiGroupPos.x, sakaiGroupPos.y, sakaiGroupPos.z]}>
        <TsuEstateWall position={[0, getGroupGroundedY(sakaiGroupPos, 0, 30), 30]} length={40} />
        <TsuEstateWall position={[-20, getGroupGroundedY(sakaiGroupPos, -20, 10), 10]} rotation={[0, Math.PI/2, 0]} length={40} />
        <TsuEstateWall position={[20, getGroupGroundedY(sakaiGroupPos, 20, 10), 10]} rotation={[0, Math.PI/2, 0]} length={40} />
        
        <TsuEstateGate position={[0, getGroupGroundedY(sakaiGroupPos, 0, 30), 30]} />
        <TsuSakaiMainHouse position={[0, getGroupGroundedY(sakaiGroupPos, 0, -10), -10]} />
        <TsuJapaneseMaple position={[-12, getGroupGroundedY(sakaiGroupPos, -12, 10), 10]} scale={1.2} />
        <TsuFlowerField position={[-12, getGroupGroundedY(sakaiGroupPos, -12, 10), 10]} radius={6} color="#dc2626" />
        <TsuTrainingDojo position={[12, getGroupGroundedY(sakaiGroupPos, 12, 12), 12]} rotation={[0, 0, 0]} />
        
        <TsuSamuraiGuard position={[-3, getGroupGroundedY(sakaiGroupPos, -3, 32), 32]} />
        <TsuSamuraiGuard position={[3, getGroupGroundedY(sakaiGroupPos, 3, 32), 32]} />
        
        {/* Bandit Outpost nearby in forest */}
        <TsuBanditCamp position={[45, getGroupGroundedY(sakaiGroupPos, 45, -20), -20]} rotation={[0, -0.8, 0]} />
      </group>

      {/* ---------------------------------------------------------
          6. LAKE OMI & HAIKU VIEWPOINT
          --------------------------------------------------------- */}
      <group position={[lakeGroupPos.x, lakeGroupPos.y, lakeGroupPos.z]}>
        <mesh position={[0, -2.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[45, 32]} />
          <meshStandardMaterial color="#0284c7" roughness={0.1} metalness={0.8} transparent opacity={0.85} />
        </mesh>
        
        <TsuLakePier position={[-10, -2.0, 0]} length={20} rotation={[0, Math.PI / 2, 0]} />
        <TsuFishingBoat position={[2, -2.5, -4]} rotation={[0, -0.3, 0]} />
        <TsuFishingBoat position={[-4, -2.5, 4]} rotation={[0, 0.5, 0]} />
        
        {/* Scenic Haiku Viewpoint overlooking Lake & Estate */}
        <TsuHaikuViewpoint position={[-30, getGroupGroundedY(lakeGroupPos, -30, 30), 30]} rotation={[0, 0.8, 0]} />
      </group>

      {/* ---------------------------------------------------------
          7. MULTI-STAGE SHRINE CLIMBING JOURNEY & CEMETERY
          --------------------------------------------------------- */}
      <group position={[shrineGroupPos.x, shrineGroupPos.y, shrineGroupPos.z]}>
        {/* Winding mountain climbing trail */}
        <DirtTrailBlock position={[0, getGroupGroundedY(shrineGroupPos, 0, 0), 0]} rotation={[0, -0.5, 0]} length={40} />
        <TsuToriiGate position={[0, getGroupGroundedY(shrineGroupPos, 0, 0), 0]} rotation={[0, -0.5, 0]} scale={0.7} />
        <TsuToriiGate position={[15, getGroupGroundedY(shrineGroupPos, 15, -15), -15]} rotation={[0, -0.5, 0]} scale={0.7} />
        <TsuToriiGate position={[30, getGroupGroundedY(shrineGroupPos, 30, -30), -30]} rotation={[0, -0.5, 0]} scale={0.7} />
        
        <TsuInariShrine position={[35, getGroupGroundedY(shrineGroupPos, 35, -35), -35]} rotation={[0, -0.5, 0]} />
        
        {/* Ancestral Cemetery */}
        <TsuBambooFence position={[-10, getGroupGroundedY(shrineGroupPos, -10, -20), -20]} length={12} rotation={[0, 0.4, 0]} />
        <TsuCemeteryGrave position={[-12, getGroupGroundedY(shrineGroupPos, -12, -22), -22]} />
        <TsuCemeteryGrave position={[-10, getGroupGroundedY(shrineGroupPos, -10, -24), -24]} />
        <TsuCemeteryGrave position={[-8, getGroupGroundedY(shrineGroupPos, -8, -21), -21]} />
        <TsuJapaneseMaple position={[-10, getGroupGroundedY(shrineGroupPos, -10, -28), -28]} scale={0.8} />
      </group>
    </group>
  );
}
