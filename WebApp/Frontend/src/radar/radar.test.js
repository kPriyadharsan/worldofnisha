import { describe, it, expect } from 'vitest';
import RadarProjection from './RadarProjection.js';
import RadarState, { ROTATION_MODES, RADAR_ZOOM_MODES } from './RadarState.js';
import RadarZoomSystem from './RadarZoomSystem.js';
import RadarBlipSystem from './RadarBlipSystem.js';

describe('Radar 2.0 Math & Projections', () => {
  describe('worldToRadarCoords', () => {
    it('should project coordinates correctly in NORTH_UP mode', () => {
      const playerX = 100;
      const playerZ = 200;
      const worldX = 150; // 50m East
      const worldZ = 250; // 50m South
      const centerPx = 100;
      const rangeMeters = 100; // Scale: 1px per meter

      const result = RadarProjection.worldToRadarCoords(
        worldX,
        worldZ,
        playerX,
        playerZ,
        0, // heading
        ROTATION_MODES.NORTH_UP,
        centerPx,
        rangeMeters
      );

      // In NORTH_UP mode, dx and dz map directly
      // dx = 50, scale = 100 / 100 = 1.0 => 100 + 50 = 150
      // dz = 50, scale = 1.0 => 100 + 50 = 150
      expect(result.x).toBe(150);
      expect(result.y).toBe(150);
      expect(result.distanceMeters).toBeCloseTo(Math.hypot(50, 50));
    });

    it('should project coordinates correctly in HEADING_UP mode', () => {
      const playerX = 0;
      const playerZ = 0;
      const worldX = 0;
      const worldZ = -50; // 50m North (forward)
      const centerPx = 100;
      const rangeMeters = 100; // Scale: 1px per meter
      const headingRad = Math.PI / 2; // Facing East (90 degrees right)

      const result = RadarProjection.worldToRadarCoords(
        worldX,
        worldZ,
        playerX,
        playerZ,
        headingRad,
        ROTATION_MODES.HEADING_UP,
        centerPx,
        rangeMeters
      );

      // Facing East (heading = PI/2)
      // North (0, -50) should be on the left of the player (negative X direction in rotated space)
      // Expected: x = 100 - 50 = 50, y = 100
      expect(result.x).toBeCloseTo(50);
      expect(result.y).toBeCloseTo(100);
    });
  });

  describe('Circular Viewport Bounds & Clipping', () => {
    it('should identify points inside and outside radius', () => {
      const centerPx = 100;
      const radiusPx = 96;

      // Center is inside
      expect(RadarProjection.isInsideRadius(100, 100, centerPx, radiusPx)).toBe(true);
      // Close to edge but inside
      expect(RadarProjection.isInsideRadius(100, 195, centerPx, radiusPx)).toBe(true);
      // Outside
      expect(RadarProjection.isInsideRadius(100, 197, centerPx, radiusPx)).toBe(false);
    });

    it('should clamp coordinates to the edge correctly', () => {
      const centerPx = 100;
      const radiusPx = 90;

      // Inside shouldn't clamp
      const resultInside = RadarProjection.clampToEdge(100, 150, centerPx, radiusPx);
      expect(resultInside.isClamped).toBe(false);
      expect(resultInside.x).toBe(100);
      expect(resultInside.y).toBe(150);

      // Outside should clamp to edge
      const resultOutside = RadarProjection.clampToEdge(100, 250, centerPx, radiusPx);
      expect(resultOutside.isClamped).toBe(true);
      expect(resultOutside.x).toBeCloseTo(100);
      expect(resultOutside.y).toBeCloseTo(190); // 100 + 90
      expect(resultOutside.angleRad).toBeCloseTo(Math.PI / 2);
    });
  });

  describe('RadarZoomSystem Contextual Range', () => {
    it('should return appropriate base ranges based on speed transport mode', () => {
      const rangeWalk = RadarZoomSystem.calculateTargetRange(
        { x: 0, z: 0 },
        1.5,
        'FOOT_WALK'
      );
      expect(rangeWalk).toBe(80);

      const rangeHorse = RadarZoomSystem.calculateTargetRange(
        { x: 0, z: 0 },
        5.0,
        'HORSE'
      );
      expect(rangeHorse).toBe(180);
    });

    it('should handle manual override cooldown logic', () => {
      expect(RadarZoomSystem.isOverrideActive()).toBe(false);
      
      RadarZoomSystem.triggerManualOverride(2000);
      expect(RadarZoomSystem.isOverrideActive()).toBe(true);
    });
  });
});
