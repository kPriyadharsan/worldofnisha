/**
 * WorldEventDefinition.js
 * Represents the static blueprint/template for a world event.
 */
export class WorldEventDefinition {
  constructor(config = {}) {
    if (!config.id) throw new Error('WorldEventDefinition: Must provide a unique ID.');
    if (!config.name) throw new Error('WorldEventDefinition: Must provide a name.');

    this.id = config.id;
    this.name = config.name;
    this.type = config.type || 'generic';
    this.regionId = config.regionId || 'wilderness';
    
    this.location = {
      x: config.location?.x ?? 0,
      y: config.location?.y ?? 0,
      z: config.location?.z ?? 0
    };

    this.interactionRadius = config.interactionRadius ?? 10.0;
    this.durationSeconds = config.durationSeconds ?? 60;
    this.rewards = config.rewards || {};
    this.condition = config.condition || (() => true);
    this.enabled = config.enabled !== false; // default true
    this.questIntegration = config.questIntegration || null;
  }

  /**
   * Evaluates if this event can trigger based on player/game state.
   */
  evaluateCondition(playerState, runtime) {
    if (!this.enabled) return false;
    if (this.condition && typeof this.condition === 'function') {
      return this.condition(playerState, runtime);
    }
    return true;
  }
}

export default WorldEventDefinition;
