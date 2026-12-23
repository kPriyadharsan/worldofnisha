import { describe, it, expect, vi } from 'vitest';
import { RegionRegistry } from './RegionRegistry.js';
import { RegionBounds, RegionPolygon } from './RegionGeometry.js';
import { RegionState } from './RegionState.js';
import { RegionSystem } from './RegionSystem.js';
import EventBus from '../../game/events/EventBus.js';
import GameState from '../../game/GameState.js';
import { GameEvents } from '../../game/events/GameEvents.js';

describe('Region System Tests', () => {
  describe('RegionGeometry', () => {
    it('should validate and containment test bounds geometry correctly', () => {
      const boundsObj = new RegionBounds({ minX: -10, maxX: 10, minZ: -10, maxZ: 10 });
      
      expect(boundsObj.contains(0, 0)).toBe(true);
      expect(boundsObj.contains(5, -5)).toBe(true);
      expect(boundsObj.contains(11, 0)).toBe(false);
      expect(boundsObj.contains(0, -12)).toBe(false);

      // Validation check
      expect(() => new RegionBounds({ minX: 10, maxX: -10, minZ: 0, maxZ: 10 })).toThrow();
    });

    it('should validate and containment test polygon geometry correctly', () => {
      // 4x4 Square Polygon
      const points = [
        { x: -2, z: -2 },
        { x: 2, z: -2 },
        { x: 2, z: 2 },
        { x: -2, z: 2 }
      ];
      const poly = new RegionPolygon(points);

      expect(poly.contains(0, 0)).toBe(true);
      expect(poly.contains(1, 1)).toBe(true);
      expect(poly.contains(3, 0)).toBe(false);
      expect(poly.contains(-3, -3)).toBe(false);

      // Validation check
      expect(() => new RegionPolygon([{ x: 0, z: 0 }])).toThrow();
    });
  });

  describe('RegionRegistry & RegionState', () => {
    it('should retrieve registered regions and evaluate state changes', () => {
      const valentine = RegionRegistry.get('valentine_region');
      expect(valentine).toBeDefined();
      expect(valentine.name).toBe('Valentine Hero Region');

      RegionState.update(valentine, valentine, [valentine]);
      expect(RegionState.currentRegion.id).toBe('valentine_region');
      expect(RegionState.neighboringRegions.length).toBe(1);
    });
  });

  describe('RegionSystem and Event Triggers', () => {
    it('should emit events on region transition', () => {
      const mockRuntime = {
        gameState: new GameState(),
        eventBus: new EventBus()
      };

      // Set initial position in Valentine bounds
      mockRuntime.gameState.set('player.position', { x: -480, y: 0.5, z: 340 });

      const system = new RegionSystem(mockRuntime);
      
      const enteredSpy = vi.fn();
      const exitedSpy = vi.fn();
      mockRuntime.eventBus.on(GameEvents.REGION_ENTERED, enteredSpy);
      mockRuntime.eventBus.on(GameEvents.REGION_EXITED, exitedSpy);

      // First update initializes system state
      system.update(0.016);
      expect(enteredSpy).toHaveBeenCalledTimes(1);
      expect(enteredSpy.mock.calls[0][0].id).toBe('valentine_region');

      // Teleport player to Rhodes Town bounds
      mockRuntime.gameState.set('player.position', { x: -110, y: 0.5, z: -60 });
      system.update(0.016);

      expect(exitedSpy).toHaveBeenCalledTimes(1);
      expect(exitedSpy.mock.calls[0][0].id).toBe('valentine_region');
      expect(enteredSpy).toHaveBeenCalledTimes(2);
      expect(enteredSpy.mock.calls[1][0].id).toBe('rhodes_region');
    });
  });
});
