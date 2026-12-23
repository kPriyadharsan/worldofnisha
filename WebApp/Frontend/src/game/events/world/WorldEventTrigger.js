import { WorldEventInstance, EVENT_STATES } from './WorldEventInstance.js';

/**
 * WorldEventTrigger.js
 * Handles proximity checks and triggers state transitions for world events.
 */
export class WorldEventTrigger {
  /**
   * Checks if player is within range and triggers condition evaluation.
   */
  static shouldTrigger(definition, playerPos, playerState = {}, runtime = null) {
    if (!definition.enabled) return false;

    const dx = definition.location.x - playerPos.x;
    const dz = definition.location.z - playerPos.z;
    const dist = Math.hypot(dx, dz);

    if (dist > definition.interactionRadius) {
      return false;
    }

    return definition.evaluateCondition(playerState, runtime);
  }

  /**
   * Spawns an event instance from definition.
   */
  static createInstance(definition, instanceId) {
    return new WorldEventInstance({
      id: instanceId,
      definitionId: definition.id,
      state: EVENT_STATES.ACTIVE,
      startTime: Date.now(),
      elapsedTime: 0,
      participants: [],
      customData: {},
      location: { ...definition.location },
      durationSeconds: definition.durationSeconds,
      rewards: { ...definition.rewards }
    });
  }
}

export default WorldEventTrigger;
