/**
 * WorldStreamingContainer.jsx
 * Requirements: Hierarchical Level of Detail (HLOD) & World Partition Streaming Container.
 * Optimized for 60+ FPS smooth gameplay:
 * - Decouples React state completely from the 3D frame loop (0 React re-renders while walking)
 * - Toggles Three.js group.visible directly on Three.js scene containers
 * - Throttles multi-source streaming sync
 */

import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import WorldStreamingManager from '../../core/streaming/WorldStreamingManager.js';
import WorldStreamingSettings from '../../core/streaming/WorldStreamingSettings.js';
import MultiplayerStreamingBridge from '../../core/streaming/MultiplayerStreamingBridge.js';
import { useMultiplayer } from '../multiplayer/MultiplayerContext';
import HLODGenerator from '../../core/lod/HLODGenerator.js';
import { WORLD_COORDINATES } from '../../core/map/WorldCoordinateConfig.js';

import VillageTerrain from '../world/VillageTerrain';
import VillageRocks from '../world/Rocks';
import VillageBuildings from '../world/Buildings';
import VillageVegetation from '../world/Vegetation';
import VillageProps from '../world/Props';
import { FreeFireLayout } from '../world/FreeFireAssets';
import { CumberlandFallsLayout } from '../world/WesternAssets';
import { JapaneseSuburbanLayout } from '../world/JapaneseAssets';
import { RhodesTownLayout } from '../world/RhodesAssets';
import ValentineHeroRegion from '../world/ValentineHeroRegion';
import SaintDenisCity from '../world/SaintDenisCity';
import TsushimaRegion from '../world/TsushimaRegion';

// Defined Region Boundaries & Centers for Large World Partitioning
const REGION_BOUNDS = [
  {
    id: 'valentine_region',
    name: 'Valentine Hero Region',
    centerX: WORLD_COORDINATES.VALENTINE.CENTER.x,
    centerZ: WORLD_COORDINATES.VALENTINE.CENTER.z,
    radius: WORLD_COORDINATES.VALENTINE.RADIUS,
    Component: ValentineHeroRegion,
    hlodColor: '#b45309',
  },
  {
    id: 'rhodes_region',
    name: 'Rhodes Town & Scarlett Meadows',
    centerX: WORLD_COORDINATES.RHODES.CENTER.x,
    centerZ: WORLD_COORDINATES.RHODES.CENTER.z,
    radius: WORLD_COORDINATES.RHODES.RADIUS,
    Component: RhodesTownLayout,
    hlodColor: '#7c2d12',
  },
  {
    id: 'saint_denis_region',
    name: 'Saint Denis City & Docks',
    centerX: WORLD_COORDINATES.SAINT_DENIS.CENTER.x,
    centerZ: WORLD_COORDINATES.SAINT_DENIS.CENTER.z,
    radius: WORLD_COORDINATES.SAINT_DENIS.RADIUS,
    Component: SaintDenisCity,
    hlodColor: '#44403c',
  },
  {
    id: 'tsushima_region',
    name: 'Ghost of Tsushima Sanctuary',
    centerX: WORLD_COORDINATES.TSUSHIMA.CENTER.x,
    centerZ: WORLD_COORDINATES.TSUSHIMA.CENTER.z,
    radius: WORLD_COORDINATES.TSUSHIMA.RADIUS,
    Component: TsushimaRegion,
    hlodColor: '#047857',
  },
  {
    id: 'japanese_suburbs',
    name: 'Japanese Suburban Town',
    centerX: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.x,
    centerZ: WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.z,
    radius: WORLD_COORDINATES.JAPANESE_SUBURBS.RADIUS,
    Component: JapaneseSuburbanLayout,
    hlodColor: '#0284c7',
  },
  {
    id: 'cumberland_falls',
    name: 'Cumberland Falls & Wilderness',
    centerX: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.x,
    centerZ: WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.z,
    radius: WORLD_COORDINATES.CUMBERLAND_FALLS.RADIUS,
    Component: CumberlandFallsLayout,
    hlodColor: '#0f766e',
  },
  {
    id: 'freefire_outpost',
    name: 'Free Fire Outpost',
    centerX: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.x,
    centerZ: WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.z,
    radius: WORLD_COORDINATES.FREEFIRE_OUTPOST.RADIUS,
    Component: FreeFireLayout,
    hlodColor: '#d97706',
  },
];

export default function WorldStreamingContainer({ playerRef, onMountToggle, mountedHorseId }) {
  const playerPosRef = useRef({ ...WORLD_COORDINATES.VALENTINE.SPAWN });

  // Map of regionId -> Three.js Group ref for direct zero-rerender visibility toggling
  const regionGroupRefs = useRef({});
  const hlodGroupRefs = useRef({});

  const mp = useMultiplayer();
  const onlinePlayers = mp?.onlinePlayers || [];

  // Bake HLODs once on mount
  useEffect(() => {
    HLODGenerator.bakeAllCellHLODs();
  }, []);

  // Frame tick loop: NO setTick() state calls -> 60+ FPS smooth rendering
  useFrame((state, delta) => {
    if (playerRef?.current) {
      const pos = playerRef.current.position;
      playerPosRef.current.x = pos.x;
      playerPosRef.current.y = pos.y;
      playerPosRef.current.z = pos.z;
    }

    const px = playerPosRef.current.x;
    const pz = playerPosRef.current.z;
    const isMounted = !!mountedHorseId;
    const vehicleType = isMounted ? 'horse' : null;

    // Sync multiplayer sources & update streaming manager
    MultiplayerStreamingBridge.syncMultiplayerSources(playerPosRef.current, onlinePlayers, mountedHorseId);
    WorldStreamingManager.update(playerPosRef.current, delta, isMounted, vehicleType);

    // Direct scene object visibility toggling (Zero React DOM re-renders)
    const loadedRadius = WorldStreamingSettings.defaultLoadedRadius;
    const buffer = WorldStreamingSettings.hysteresisBuffer;

    for (const region of REGION_BOUNDS) {
      const activeGroup = regionGroupRefs.current[region.id];
      const hlodGroup = hlodGroupRefs.current[region.id];

      if (!activeGroup && !hlodGroup) continue;

      let isNear = false;
      for (const source of WorldStreamingManager.sources.values()) {
        const spos = source.position;
        const dx = region.centerX - spos.x;
        const dz = region.centerZ - spos.z;
        const maxDist = loadedRadius + region.radius + buffer;
        if (dx * dx + dz * dz <= maxDist * maxDist) {
          isNear = true;
          break;
        }
      }

      if (activeGroup) activeGroup.visible = isNear;
      if (hlodGroup) hlodGroup.visible = !isNear;
    }
  });

  return (
    <group name="WorldStreamingContainer">
      {/* 1. Global Base Terrain & Environment */}
      <VillageTerrain />

      {/* 2. Proximity-based Village Props & Rocks */}
      <VillageRocks />
      <VillageBuildings />
      <VillageVegetation />
      <VillageProps />

      {/* 3. Streamed World Regions with Direct Ref Visibility Toggling */}
      {REGION_BOUNDS.map((reg) => {
        const RegionComponent = reg.Component;
        return (
          <group
            key={reg.id}
            ref={(el) => (regionGroupRefs.current[reg.id] = el)}
            name={`StreamedRegion_Active_${reg.id}`}
            visible={reg.id === 'valentine_region'} // Initial default
          >
            <RegionComponent
              playerRef={playerRef}
              onMountToggle={onMountToggle}
              mountedHorseId={mountedHorseId}
            />
          </group>
        );
      })}

      {/* 4. Distant Environmental HLOD Proxies with Direct Ref Visibility Toggling */}
      {REGION_BOUNDS.map((reg) => (
        <group
          key={`hlod_${reg.id}`}
          ref={(el) => (hlodGroupRefs.current[reg.id] = el)}
          position={[reg.centerX, 0, reg.centerZ]}
          name={`StreamedRegion_HLOD_${reg.id}`}
          visible={reg.id !== 'valentine_region'} // Initial default
        >
          <mesh position={[0, 15, 0]} castShadow={false} receiveShadow={false}>
            <coneGeometry args={[reg.radius * 0.4, 30, 6]} />
            <meshStandardMaterial color={reg.hlodColor} roughness={0.95} metalness={0.05} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}
