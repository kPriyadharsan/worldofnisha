import { describe, it, expect, vi } from 'vitest';
import { WorldEventDefinition } from './WorldEventDefinition.js';
import { WorldEventInstance, EVENT_STATES } from './WorldEventInstance.js';
import { WorldEventTrigger } from './WorldEventTrigger.js';
import { WorldEventSystem } from './WorldEventSystem.js';
import EventBus from '../EventBus.js';
import GameState from '../../GameState.js';
import { GameEvents } from '../GameEvents.js';

describe('World Event System Tests', () => {
  describe('WorldEventDefinition', () => {
    it('should validate configurations and construct definitions', () => {
      const def = new WorldEventDefinition({
        id: 'test_def',
        name: 'Test Execution',
        location: { x: 5, y: 0, z: 10 },
        durationSeconds: 15,
        rewards: { honor: -5 }
      });

      expect(def.id).toBe('test_def');
      expect(def.location.x).toBe(5);
      expect(def.location.z).toBe(10);
      expect(def.durationSeconds).toBe(15);
      expect(def.rewards.honor).toBe(-5);
      expect(def.enabled).toBe(true);
    });

    it('should throw error when missing id or name', () => {
      expect(() => new WorldEventDefinition({ name: 'No ID' })).toThrow();
      expect(() => new WorldEventDefinition({ id: 'no_name' })).toThrow();
    });
  });

  describe('WorldEventInstance & Triggers', () => {
    it('should spawn, tick, and transition to COMPLETED correctly', () => {
      const def = new WorldEventDefinition({
        id: 'test_def',
        name: 'Test Event',
        durationSeconds: 10,
        location: { x: 0, y: 0, z: 0 }
      });

      const inst = WorldEventTrigger.createInstance(def, 'inst_1');
      expect(inst.id).toBe('inst_1');
      expect(inst.definitionId).toBe('test_def');
      expect(inst.state).toBe(EVENT_STATES.ACTIVE);

      // Tick 5 seconds
      inst.tick(5);
      expect(inst.elapsedTime).toBe(5);
      expect(inst.state).toBe(EVENT_STATES.ACTIVE);

      // Tick remaining 6 seconds -> Completed
      inst.tick(6);
      expect(inst.elapsedTime).toBe(11);
      expect(inst.state).toBe(EVENT_STATES.COMPLETED);
    });

    it('should serialize and deserialize states accurately', () => {
      const inst = new WorldEventInstance({
        id: 'inst_stable',
        definitionId: 'def_link',
        state: EVENT_STATES.ACTIVE,
        elapsedTime: 4,
        durationSeconds: 12,
        rewards: { currency: 100 }
      });

      const data = inst.serialize();
      expect(data.id).toBe('inst_stable');
      expect(data.state).toBe(EVENT_STATES.ACTIVE);
      expect(data.rewards.currency).toBe(100);

      const copy = WorldEventInstance.deserialize(data);
      expect(copy.id).toBe('inst_stable');
      expect(copy.state).toBe(EVENT_STATES.ACTIVE);
      expect(copy.elapsedTime).toBe(4);
      expect(copy.rewards.currency).toBe(100);
    });
  });

  describe('WorldEventSystem loop & EventBus routing', () => {
    it('should trigger events on proximity and tick instances', () => {
      const mockRuntime = {
        gameState: new GameState(),
        eventBus: new EventBus()
      };

      // Spawns player at (0, 0)
      mockRuntime.gameState.set('player.position', { x: 0, y: 0, z: 0 });

      const system = new WorldEventSystem(mockRuntime);

      const definition = new WorldEventDefinition({
        id: 'val_plaza',
        name: 'Plaza Duel',
        location: { x: 2, y: 0, z: 2 }, // distance to player is Math.hypot(2, 2) = ~2.82
        interactionRadius: 5.0, // within range
        durationSeconds: 20
      });

      system.registerDefinition(definition);

      const startSpy = vi.fn();
      const endSpy = vi.fn();
      mockRuntime.eventBus.on(GameEvents.WORLD_EVENT_STARTED, startSpy);
      mockRuntime.eventBus.on(GameEvents.WORLD_EVENT_COMPLETED, endSpy);

      // First frame check triggers event because player is within range
      system.update(0.1);

      expect(system.instances.size).toBe(1);
      expect(startSpy).toHaveBeenCalledTimes(1);

      const activeInst = Array.from(system.instances.values())[0];
      expect(activeInst.state).toBe(EVENT_STATES.ACTIVE);

      // Tick loop until completion (20 seconds)
      system.update(21);
      expect(activeInst.state).toBe(EVENT_STATES.COMPLETED);
      expect(endSpy).toHaveBeenCalledTimes(1);
    });
  });
});
