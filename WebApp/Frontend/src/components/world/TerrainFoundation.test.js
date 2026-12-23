import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import {
  WORLD_COORDINATES,
  TERRAIN_CONFIG,
  CENTRAL_VILLAGE_BOUNDS,
  PLAYABLE_BOUNDS,
  ACTIVE_STREAMED_REGION_KEYS,
  clampToPlayableBounds,
} from '../../core/map/WorldCoordinateConfig.js';
import {
  getNaturalTerrainHeight,
  getInterpolatedTerrainHeight,
  getTerrainHeight,
  getTerrainPhysicalNoise,
  getBuildingPadWeight,
} from './TerrainUtils.js';
import { PlayerMovement, FOOT_GROUND_OFFSET, MOUNTED_GROUND_OFFSET } from '../../game/player/PlayerMovement.js';
import { PlayerController } from '../../game/player/PlayerController.js';
import { PlayerInput } from '../../game/player/PlayerInput.js';
import { PlayerMountState } from '../../game/player/PlayerMountState.js';

describe('M01-B Terrain Foundation, Grounding & Playable Boundaries', () => {
  describe('A. Terrain coverage', () => {
    it('covers all 7 active streamed regions, Central Village, and PLAYABLE_BOUNDS', () => {
      const { HALF_SIZE } = TERRAIN_CONFIG;
      expect(PLAYABLE_BOUNDS.minX).toBeGreaterThanOrEqual(-HALF_SIZE);
      expect(PLAYABLE_BOUNDS.maxX).toBeLessThanOrEqual(HALF_SIZE);
      expect(PLAYABLE_BOUNDS.minZ).toBeGreaterThanOrEqual(-HALF_SIZE);
      expect(PLAYABLE_BOUNDS.maxZ).toBeLessThanOrEqual(HALF_SIZE);

      for (const key of ACTIVE_STREAMED_REGION_KEYS) {
        const { BOUNDS, CENTER } = WORLD_COORDINATES[key];
        expect(BOUNDS.minX).toBeGreaterThanOrEqual(PLAYABLE_BOUNDS.minX);
        expect(BOUNDS.maxX).toBeLessThanOrEqual(PLAYABLE_BOUNDS.maxX);
        expect(BOUNDS.minZ).toBeGreaterThanOrEqual(PLAYABLE_BOUNDS.minZ);
        expect(BOUNDS.maxZ).toBeLessThanOrEqual(PLAYABLE_BOUNDS.maxZ);
        expect(CENTER.x).toBeGreaterThanOrEqual(PLAYABLE_BOUNDS.minX);
        expect(CENTER.x).toBeLessThanOrEqual(PLAYABLE_BOUNDS.maxX);
      }

      expect(CENTRAL_VILLAGE_BOUNDS.minX).toBeGreaterThanOrEqual(PLAYABLE_BOUNDS.minX);
      expect(CENTRAL_VILLAGE_BOUNDS.maxX).toBeLessThanOrEqual(PLAYABLE_BOUNDS.maxX);
      expect(CENTRAL_VILLAGE_BOUNDS.minZ).toBeGreaterThanOrEqual(PLAYABLE_BOUNDS.minZ);
      expect(CENTRAL_VILLAGE_BOUNDS.maxZ).toBeLessThanOrEqual(PLAYABLE_BOUNDS.maxZ);
    });
  });

  describe('B. Height sampling & mesh agreement', () => {
    it('matches PlaneGeometry vertex heights and triangle interpolation exactly', () => {
      // Exact vertex height match at grid nodes
      const testGridPoints = [
        [0, 0], [-500, 352], [352, 100], [-116, 20], [104, 96], [52, 352], [-112, -60], [76, 36],
      ];
      for (const [x, z] of testGridPoints) {
        expect(getInterpolatedTerrainHeight(x, z)).toBeCloseTo(getNaturalTerrainHeight(x, z), 6);
      }

      // Verify exact triangle interpolation against Three.js PlaneGeometry(4,4,1,1) rotated -PI/2
      const cellX = 352;
      const cellZ = 100;
      const cell = TERRAIN_CONFIG.CELL_SIZE;
      const geom = new THREE.PlaneGeometry(cell, cell, 1, 1);
      geom.rotateX(-Math.PI / 2);
      geom.translate(cellX + cell / 2, 0, cellZ + cell / 2);
      const pos = geom.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, getNaturalTerrainHeight(pos.getX(i), pos.getZ(i)));
      }
      geom.computeBoundingBox();

      const idx = geom.index.array;
      const triA = new THREE.Triangle(
        new THREE.Vector3().fromBufferAttribute(pos, idx[0]),
        new THREE.Vector3().fromBufferAttribute(pos, idx[1]),
        new THREE.Vector3().fromBufferAttribute(pos, idx[2]),
      );
      const triB = new THREE.Triangle(
        new THREE.Vector3().fromBufferAttribute(pos, idx[3]),
        new THREE.Vector3().fromBufferAttribute(pos, idx[4]),
        new THREE.Vector3().fromBufferAttribute(pos, idx[5]),
      );
      const planeA = new THREE.Plane().setFromCoplanarPoints(triA.a, triA.b, triA.c);
      const planeB = new THREE.Plane().setFromCoplanarPoints(triB.a, triB.b, triB.c);

      for (const [u, v] of [[0.2, 0.2], [0.25, 0.5], [0.75, 0.6], [0.8, 0.85]]) {
        const px = cellX + u * cell;
        const pz = cellZ + v * cell;
        const ray = new THREE.Ray(new THREE.Vector3(px, 100, pz), new THREE.Vector3(0, -1, 0));
        const hit = new THREE.Vector3();
        const plane = u + v <= 1 ? planeA : planeB;
        expect(ray.intersectPlane(plane, hit)).not.toBeNull();
        expect(getInterpolatedTerrainHeight(px, pz)).toBeCloseTo(hit.y, 5);
      }
      geom.dispose();
    });

    it('is deterministic and free of sub-grid noise frequencies', () => {
      const a = getTerrainHeight(-487.3, 342.8);
      const b = getTerrainHeight(-487.3, 342.8);
      expect(a).toBe(b);
      expect(Number.isFinite(a)).toBe(true);

      // With sub-grid octaves o3/o4 removed, max amplitude of o1(0.28)+o2(0.12) is 0.40m
      // and adjacent 0.5m samples cannot jump sharply.
      let prev = getTerrainPhysicalNoise(100, 100);
      for (let x = 100.5; x <= 110; x += 0.5) {
        const cur = getTerrainPhysicalNoise(x, 100);
        expect(Math.abs(cur)).toBeLessThanOrEqual(0.401);
        expect(Math.abs(cur - prev)).toBeLessThan(0.05);
        prev = cur;
      }
    });

    it('recovers safely on non-finite coordinates', () => {
      const spawn = WORLD_COORDINATES.VALENTINE.SPAWN;
      expect(getTerrainHeight(NaN, 0)).toBeCloseTo(getInterpolatedTerrainHeight(spawn.x, spawn.z), 6);
      expect(getTerrainHeight(Infinity, -Infinity)).toBeCloseTo(getInterpolatedTerrainHeight(spawn.x, spawn.z), 6);
    });
  });

  describe('C. Playable boundaries & recovery', () => {
    it('allows reaching western Valentine, eastern Tsushima, and all 7 region centers', () => {
      const movement = new PlayerMovement();

      // Western Valentine past old -600m cap
      const valWest = movement.calculateNextPosition({ x: -750, y: 0, z: 350 }, -1, 0, 10, 1, [], false, null);
      expect(valWest.position.x).toBe(-760);

      // Eastern Tsushima past old +600m cap
      const tsuEast = movement.calculateNextPosition({ x: 640, y: 0, z: 100 }, 1, 0, 10, 1, [], false, null);
      expect(tsuEast.position.x).toBe(650);

      for (const key of ACTIVE_STREAMED_REGION_KEYS) {
        const { CENTER } = WORLD_COORDINATES[key];
        const clamped = clampToPlayableBounds(CENTER);
        expect(clamped).toEqual({ x: CENTER.x, z: CENTER.z });
      }
    });

    it('clamps invalid and out-of-bounds positions deterministically without trapping player', () => {
      const spawn = WORLD_COORDINATES.VALENTINE.SPAWN;
      expect(clampToPlayableBounds({ x: NaN, z: 10 })).toEqual({ x: spawn.x, z: 10 });
      expect(clampToPlayableBounds({ x: Infinity, z: -Infinity })).toEqual({ x: spawn.x, z: spawn.z });

      const movement = new PlayerMovement();
      // Outside western boundary -> clamped inward and free to walk east
      const recovered = movement.calculateNextPosition({ x: -1200, y: 0, z: 350 }, 1, 0, 6, 1, [], false, null);
      expect(recovered.position.x).toBe(PLAYABLE_BOUNDS.minX + 6);
      expect(recovered.position.x).toBeGreaterThan(PLAYABLE_BOUNDS.minX);
    });
  });

  describe('D. Stationary grounding', () => {
    it('updates elevation when stationary and respects mounted/unmounted offsets', () => {
      const input = new PlayerInput();
      const movement = new PlayerMovement();
      const mountState = new PlayerMountState();
      const controller = new PlayerController(input, movement, mountState);

      const expectedFootY = getTerrainHeight(360, 20) + FOOT_GROUND_OFFSET;
      const expectedMountY = getTerrainHeight(360, 20) + MOUNTED_GROUND_OFFSET;

      // Start stationary with stale Y = 99
      const state = { position: { x: 360, y: 99, z: 20 }, rotationY: 0, isMounted: false, speed: 0 };
      const groundedFoot = controller.process(1 / 60, state, [], null);
      expect(groundedFoot.speed).toBe(0);
      expect(groundedFoot.position.y).toBeCloseTo(expectedFootY, 6);

      // Toggle mount while stationary -> height updates immediately
      mountState.toggle();
      const groundedMount = controller.process(1 / 60, groundedFoot, [], null);
      expect(groundedMount.isMounted).toBe(true);
      expect(groundedMount.position.y).toBeCloseTo(expectedMountY, 6);
    });
  });

  describe('E. Regional terrain continuity & defect fixes', () => {
    it('smooths Saint Denis pad perimeter instead of dropping off a cliff', () => {
      expect(getBuildingPadWeight(150, 350).weight).toBe(1);
      const midFalloff = getBuildingPadWeight(160, 350).weight;
      expect(midFalloff).toBeGreaterThan(0);
      expect(midFalloff).toBeLessThan(1);
      expect(getBuildingPadWeight(171, 350).weight).toBe(0);
    });

    it('prevents highway road leveling from raising dikes across open ocean', () => {
      // Sample mid-point of Valentine -> Nerima highway over deep open ocean? Check points away from land islands
      // Walk along segment (-500, 350) -> (105, 95) and verify no sudden +5m spike where ocean meets road
      let maxStep = 0;
      let prev = getNaturalTerrainHeight(-500, 350);
      for (let t = 0.01; t <= 1.0; t += 0.01) {
        const x = -500 + (105 + 500) * t;
        const z = 350 + (95 - 350) * t;
        const cur = getNaturalTerrainHeight(x, z);
        const step = Math.abs(cur - prev);
        if (step > maxStep) maxStep = step;
        prev = cur;
      }
      expect(maxStep).toBeLessThan(1.5);
    });
  });
});
