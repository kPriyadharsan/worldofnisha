import { describe, it, expect, vi } from 'vitest';
import InteractableRegistry from './InteractableRegistry.js';
import InteractionQuery from './InteractionQuery.js';
import InteractionPrompt from './InteractionPrompt.js';
import { GameCommands } from '../events/GameCommands.js';

describe('Interaction System Tests', () => {
  it('should register and retrieve interactables', () => {
    InteractableRegistry.clear();
    
    InteractableRegistry.register({
      id: 'target_horse',
      type: 'horse',
      position: { x: 5, y: 0, z: 5 },
      interactionRadius: 4.0,
      priority: 10
    });

    const list = InteractableRegistry.getAll();
    expect(list.length).toBe(1);
    expect(list[0].id).toBe('target_horse');
    expect(list[0].interactionRadius).toBe(4.0);
  });

  describe('InteractionQuery logic', () => {
    it('should select candidates inside interaction radius and skip those outside', () => {
      InteractableRegistry.clear();

      // Near candidate
      InteractableRegistry.register({
        id: 'near_npc',
        type: 'npc',
        position: { x: 2, y: 0, z: 0 },
        interactionRadius: 3.0,
        priority: 1
      });

      // Far candidate (outside 3.0 range limit)
      InteractableRegistry.register({
        id: 'far_npc',
        type: 'npc',
        position: { x: 10, y: 0, z: 0 },
        interactionRadius: 3.0,
        priority: 5
      });

      const playerPos = { x: 0, z: 0 };
      const rotationY = 0; // facing direction doesn't matter since far is out of range
      
      const best = InteractionQuery.findBestCandidate(
        InteractableRegistry.getAll(),
        playerPos,
        rotationY
      );

      expect(best).toBeDefined();
      expect(best.id).toBe('near_npc');
    });

    it('should factor facing alignment (facing angle dot product) into candidate scoring', () => {
      InteractableRegistry.clear();

      // Candidate 1: directly in front of player (heading = 0, which points to -Z)
      InteractableRegistry.register({
        id: 'front_npc',
        type: 'npc',
        position: { x: 0, y: 0, z: -2 }, // Z is negative (forward)
        interactionRadius: 4.0,
        priority: 2
      });

      // Candidate 2: directly behind player at same distance
      InteractableRegistry.register({
        id: 'rear_npc',
        type: 'npc',
        position: { x: 0, y: 0, z: 2 }, // Z is positive (behind)
        interactionRadius: 4.0,
        priority: 2
      });

      const playerPos = { x: 0, z: 0 };
      const rotationY = 0; // Facing along -Z

      const best = InteractionQuery.findBestCandidate(
        InteractableRegistry.getAll(),
        playerPos,
        rotationY
      );

      expect(best).toBeDefined();
      expect(best.id).toBe('front_npc');
    });

    it('should evaluate candidate condition filters', () => {
      InteractableRegistry.clear();

      InteractableRegistry.register({
        id: 'conditional_chest',
        type: 'chest',
        position: { x: 1, y: 0, z: 0 },
        interactionRadius: 3.0,
        priority: 10,
        condition: (playerState) => playerState.hasKey === true
      });

      const playerPos = { x: 0, z: 0 };

      // Try with playerState where hasKey is false
      let best = InteractionQuery.findBestCandidate(
        InteractableRegistry.getAll(),
        playerPos,
        0,
        { hasKey: false }
      );
      expect(best).toBeNull();

      // Try with playerState where hasKey is true
      best = InteractionQuery.findBestCandidate(
        InteractableRegistry.getAll(),
        playerPos,
        0,
        { hasKey: true }
      );
      expect(best).toBeDefined();
      expect(best.id).toBe('conditional_chest');
    });

    it('should favor high priority targets at comparable distances', () => {
      InteractableRegistry.clear();

      // Lower priority
      InteractableRegistry.register({
        id: 'low_pri_bench',
        type: 'bench',
        position: { x: 0, y: 0, z: -2 },
        interactionRadius: 3.0,
        priority: 1
      });

      // Higher priority at same distance/facing direction
      InteractableRegistry.register({
        id: 'high_pri_quest',
        type: 'quest',
        position: { x: 0, y: 0, z: -2 },
        interactionRadius: 3.0,
        priority: 10
      });

      const playerPos = { x: 0, z: 0 };

      const best = InteractionQuery.findBestCandidate(
        InteractableRegistry.getAll(),
        playerPos,
        0
      );

      expect(best).toBeDefined();
      expect(best.id).toBe('high_pri_quest');
    });
  });
});
