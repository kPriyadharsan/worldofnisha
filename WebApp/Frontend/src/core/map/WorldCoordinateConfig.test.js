import { describe, it, expect } from 'vitest';
import {
  WORLD_COORDINATES,
  WORLD_COORDINATE_CONVENTION,
  getRegionConfig,
  groupLocalToWorld,
  worldToGroupLocal,
  regionLocalToWorld,
  worldToRegionLocal,
} from './WorldCoordinateConfig.js';
import { RegionRegistry } from '../../world/regions/RegionRegistry.js';
import { RegionMetadataRegistry } from '../radar/RegionMetadataRegistry.js';
import { RegionManager } from './RegionManager.js';
import { RegionAwarenessManager } from '../radar/RegionAwarenessManager.js';
import { STATIC_LANDMARKS, STATIC_ROADS } from './StaticWorldData.js';

const ACTIVE_REGION_MAP = [
  ['VALENTINE', 'valentine_region'],
  ['RHODES', 'rhodes_region'],
  ['SAINT_DENIS', 'saint_denis_region'],
  ['CUMBERLAND_FALLS', 'cumberland_falls'],
  ['TSUSHIMA', 'tsushima_region'],
  ['JAPANESE_SUBURBS', 'japanese_suburbs'],
  ['FREEFIRE_OUTPOST', 'freefire_outpost'],
];

describe('Unified World Coordinate System (M01-A)', () => {
  it('documents and freezes authoritative convention and region configs', () => {
    expect(WORLD_COORDINATE_CONVENTION.upAxis).toBe('Y');
    expect(WORLD_COORDINATE_CONVENTION.units).toBe('meters');
    expect(Object.isFrozen(WORLD_COORDINATES)).toBe(true);
    expect(Object.isFrozen(WORLD_COORDINATES.VALENTINE)).toBe(true);
    expect(Object.isFrozen(WORLD_COORDINATES.VALENTINE.CENTER)).toBe(true);
    expect(Object.isFrozen(WORLD_COORDINATES.VALENTINE.BOUNDS)).toBe(true);

    for (const [key] of ACTIVE_REGION_MAP) {
      const cfg = getRegionConfig(key);
      expect(cfg.RADIUS).toBeGreaterThan(0);
      expect(cfg.CENTER.x).toBeGreaterThanOrEqual(cfg.BOUNDS.minX);
      expect(cfg.CENTER.x).toBeLessThanOrEqual(cfg.BOUNDS.maxX);
      expect(cfg.CENTER.z).toBeGreaterThanOrEqual(cfg.BOUNDS.minZ);
      expect(cfg.CENTER.z).toBeLessThanOrEqual(cfg.BOUNDS.maxZ);
    }

    expect(() => getRegionConfig('NON_EXISTENT_REGION')).toThrow(/Unknown region key/);
  });

  it('converts group-local and world coordinates accurately including Three.js Y rotation', () => {
    const offset = { x: 350, y: 1, z: 100 };
    const local = { x: 10, y: 2, z: 20 };

    // No rotation
    const worldNoRot = groupLocalToWorld(local, offset, 0);
    expect(worldNoRot).toEqual({ x: 360, y: 3, z: 120 });
    expect(worldToGroupLocal(worldNoRot, offset, 0)).toEqual(local);

    // +PI/2 around +Y in Three.js right-handed space maps +Z -> +X
    const rotated = groupLocalToWorld({ x: 0, y: 0, z: 10 }, { x: 0, y: 0, z: 0 }, Math.PI / 2);
    expect(rotated.x).toBeCloseTo(10, 6);
    expect(rotated.z).toBeCloseTo(0, 6);

    // Round-trip with arbitrary angle
    const angle = 0.73;
    const worldRot = groupLocalToWorld(local, offset, angle);
    const back = worldToGroupLocal(worldRot, offset, angle);
    expect(back.x).toBeCloseTo(local.x, 6);
    expect(back.y).toBeCloseTo(local.y, 6);
    expect(back.z).toBeCloseTo(local.z, 6);
  });

  it('round-trips regionLocalToWorld and worldToRegionLocal across all 7 active regions', () => {
    for (const [key] of ACTIVE_REGION_MAP) {
      const local = { x: -12.5, y: 3.25, z: 18.75 };
      const group = { offset: { x: 10, y: 0, z: -20 }, rotationY: 0.4 };
      const world = regionLocalToWorld(key, local, group);
      const back = worldToRegionLocal(key, world, group);

      expect(back.x).toBeCloseTo(local.x, 6);
      expect(back.y).toBeCloseTo(local.y, 6);
      expect(back.z).toBeCloseTo(local.z, 6);
    }

    // Verify Tsushima Sakai Estate nested transform matches actual world position
    const sakaiWorld = regionLocalToWorld(
      'TSUSHIMA',
      { x: 0, z: -10 },
      { offset: { x: 10, z: -80 } },
    );
    expect(sakaiWorld).toEqual({ x: 360, z: 10 });

    // Verify Tsushima Mountain Shrine nested transform matches actual world position
    const shrineWorld = regionLocalToWorld(
      'TSUSHIMA',
      { x: 35, z: -35 },
      { offset: { x: 80, z: -30 } },
    );
    expect(shrineWorld).toEqual({ x: 465, z: 35 });

    // Verify Tsushima Haiku Viewpoint nested transform matches actual world position
    const haikuWorld = regionLocalToWorld(
      'TSUSHIMA',
      { x: -30, z: 30 },
      { offset: { x: 40, z: 40 } },
    );
    expect(haikuWorld).toEqual({ x: 360, z: 170 });
  });

  it('resolves every active region center to its own region across RegionRegistry and wrappers', () => {
    const regionManager = new RegionManager();

    for (const [configKey, regionId] of ACTIVE_REGION_MAP) {
      const { CENTER } = WORLD_COORDINATES[configKey];

      const regFromRegistry = RegionRegistry.get(regionId);
      const regFromMetadata = RegionMetadataRegistry.getRegion(regionId);
      expect(regFromRegistry.center).toBe(CENTER);
      expect(regFromMetadata).toBe(regFromRegistry);

      const detectedRegistry = RegionRegistry.getRegionAt(CENTER.x, CENTER.z);
      const detectedManager = regionManager.getRegionAt(CENTER.x, CENTER.z);
      expect(detectedRegistry?.id).toBe(regionId);
      expect(detectedManager?.id).toBe(regionId);
    }
  });

  it('keeps reconciled map landmarks and static road anchors aligned with active regions', () => {
    const byId = new Map(STATIC_LANDMARKS.map((lm) => [lm.id, lm]));

    // Cumberland Falls matches rendered layout & TerrainUtils (~(-115..-125, 18..20))
    expect(byId.get('cum_waterfall')).toMatchObject({ x: -120, z: 18 });
    expect(byId.get('cum_river')).toMatchObject({ x: -100, z: 19 });
    expect(byId.get('cum_rapids')).toMatchObject({ x: -123.5, z: 18 });

    // Tsushima Omi Village & Haiku Viewpoint
    expect(byId.get('tsu_omi_village')).toMatchObject({ x: 350, z: 100 });
    expect(byId.get('tsu_haiku')).toMatchObject({ x: 360, z: 170 });

    // Nerima key rendered landmarks
    expect(byId.get('jp_shop1')).toMatchObject({ x: 42, z: 78 });
    expect(byId.get('jp_nobi')).toMatchObject({ x: 55, z: 78 });
    expect(byId.get('jp_park')).toMatchObject({ x: 85, z: 76 });
    expect(byId.get('jp_slide')).toMatchObject({ x: 83.5, z: 76 });

    // Free Fire Outpost key rendered landmarks
    expect(byId.get('ff_watchtower')).toMatchObject({ x: 85, z: 52 });
    expect(byId.get('ff_hangar')).toMatchObject({ x: 50, z: -40 });
    expect(byId.get('ff_factory')).toMatchObject({ x: 70, z: 40 });

    // Rhodes red barn is contained inside RHODES.BOUNDS
    const barn = byId.get('rho_barn');
    const rhodesBounds = WORLD_COORDINATES.RHODES.BOUNDS;
    expect(barn.x).toBeGreaterThanOrEqual(rhodesBounds.minX);
    expect(barn.x).toBeLessThanOrEqual(rhodesBounds.maxX);
    expect(barn.z).toBeGreaterThanOrEqual(rhodesBounds.minZ);
    expect(barn.z).toBeLessThanOrEqual(rhodesBounds.maxZ);

    // Static road endpoints match canonical region anchors
    const roadById = new Map(STATIC_ROADS.map((r) => [r.id, r]));
    expect(roadById.get('road_cum_to_rho').points[0]).toEqual(WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER);
    expect(roadById.get('road_cum_to_rho').points[1]).toEqual(WORLD_COORDINATES.RHODES.CENTER);
    expect(roadById.get('road_outpost_to_nerima').points[0]).toEqual(WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER);
    expect(roadById.get('road_outpost_to_nerima').points[1]).toEqual(WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER);
    expect(roadById.get('road_nerima_to_tsu').points[1]).toEqual(WORLD_COORDINATES.TSUSHIMA.CENTER);
    expect(roadById.get('road_nerima_to_sd').points[1]).toEqual(WORLD_COORDINATES.SAINT_DENIS.CENTER);
  });

  it('resolves overlapping Nerima and Free Fire border consistently to nearest anchor', () => {
    RegionAwarenessManager.updatePlayerPosition(
      WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.x,
      WORLD_COORDINATES.JAPANESE_SUBURBS.CENTER.z,
    );
    expect(RegionAwarenessManager.getTelemetry().currentRegionId).toBe('japanese_suburbs');

    RegionAwarenessManager.updatePlayerPosition(
      WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.x,
      WORLD_COORDINATES.FREEFIRE_OUTPOST.CENTER.z,
    );
    expect(RegionAwarenessManager.getTelemetry().currentRegionId).toBe('freefire_outpost');

    RegionAwarenessManager.updatePlayerPosition(
      WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.x,
      WORLD_COORDINATES.CUMBERLAND_FALLS.CENTER.z,
    );
    expect(RegionAwarenessManager.getTelemetry().currentRegionId).toBe('cumberland_falls');
  });
});
