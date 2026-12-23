/**
 * WorldEventInstance.js
 * Represents a live runtime occurrence of a world event.
 */
export const EVENT_STATES = Object.freeze({
  INACTIVE: 'INACTIVE',
  SCHEDULED: 'SCHEDULED',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED'
});

export class WorldEventInstance {
  constructor(config = {}) {
    if (!config.id) throw new Error('WorldEventInstance: Must provide a unique stable ID.');
    if (!config.definitionId) throw new Error('WorldEventInstance: Must provide a definitionId.');

    this.id = config.id;
    this.definitionId = config.definitionId;
    this.state = config.state || EVENT_STATES.INACTIVE;
    this.startTime = config.startTime || null;
    this.elapsedTime = config.elapsedTime || 0;
    this.participants = config.participants || [];
    this.customData = config.customData || {};

    this.location = {
      x: config.location?.x ?? 0,
      y: config.location?.y ?? 0,
      z: config.location?.z ?? 0
    };

    this.durationSeconds = config.durationSeconds ?? 60;
    this.rewards = config.rewards || {};
  }

  tick(deltaTime) {
    if (this.state !== EVENT_STATES.ACTIVE) return;

    this.elapsedTime += deltaTime;
    if (this.elapsedTime >= this.durationSeconds) {
      this.state = EVENT_STATES.COMPLETED;
    }
  }

  serialize() {
    return {
      id: this.id,
      definitionId: this.definitionId,
      state: this.state,
      startTime: this.startTime,
      elapsedTime: this.elapsedTime,
      participants: [...this.participants],
      customData: { ...this.customData },
      location: { ...this.location },
      durationSeconds: this.durationSeconds,
      rewards: { ...this.rewards }
    };
  }

  static deserialize(data) {
    return new WorldEventInstance(data);
  }
}

export default WorldEventInstance;
