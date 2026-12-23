import { WorldEventDefinition } from './WorldEventDefinition.js';
import { WorldEventInstance, EVENT_STATES } from './WorldEventInstance.js';
import { WorldEventTrigger } from './WorldEventTrigger.js';
import { GameEvents } from '../GameEvents.js';

/**
 * WorldEventSystem.js
 * ECS System managing data-driven blueprints, active occurrences, proximity triggers,
 * and state synchronization for World Events.
 */
export class WorldEventSystem {
  constructor(runtime) {
    this.name = 'WorldEventSystem';
    this.priority = 22; // Runs after RegionSystem (40) but before Rendering
    this.runtime = runtime;

    this.definitions = new Map(); // id -> WorldEventDefinition
    this.instances = new Map();   // id -> WorldEventInstance
  }

  async init() {
    console.log('[WorldEventSystem] Subsystem initialized.');
    
    // Ingest initial default data-driven definitions if available
    this._loadDefaultDefinitions();
  }

  registerDefinition(def) {
    if (!(def instanceof WorldEventDefinition)) {
      def = new WorldEventDefinition(def);
    }
    this.definitions.set(def.id, def);
    console.log(`[WorldEventSystem] Definition registered: ${def.id} (${def.name})`);
  }

  unregisterDefinition(id) {
    this.definitions.delete(id);
  }

  getDefinition(id) {
    return this.definitions.get(id);
  }

  getInstance(id) {
    return this.instances.get(id);
  }

  spawnEvent(definitionId, instanceId, overrides = {}) {
    const def = this.definitions.get(definitionId);
    if (!def) {
      console.warn(`[WorldEventSystem] Cannot spawn event. Definition not found: ${definitionId}`);
      return null;
    }

    const inst = WorldEventTrigger.createInstance(def, instanceId);
    
    // Apply optional overrides (e.g. from editor metadata)
    if (overrides.location) inst.location = { ...overrides.location };
    if (overrides.durationSeconds !== undefined) inst.durationSeconds = overrides.durationSeconds;
    if (overrides.rewards) inst.rewards = { ...overrides.rewards };
    if (overrides.enabled !== undefined) {
      if (!overrides.enabled) {
        inst.state = EVENT_STATES.INACTIVE;
      }
    }

    this.instances.set(instanceId, inst);

    if (inst.state === EVENT_STATES.ACTIVE) {
      this.runtime.eventBus.emit(GameEvents.WORLD_EVENT_STARTED, inst);
    }

    return inst;
  }

  update(deltaTime) {
    const position = this.runtime.gameState.get('player.position');
    const isMounted = this.runtime.gameState.get('player.isMounted') || false;
    const playerLevel = this.runtime.gameState.get('player.level') || 1;
    const activeQuests = this.runtime.gameState.get('quests.active') || [];

    if (!position) return;

    const playerPos = {
      x: position.x ?? position[0] ?? 0,
      z: position.z ?? position[2] ?? 0
    };

    const playerState = { isMounted, playerLevel, activeQuests };

    // 1. Proximity Trigger Checks for Inactive/Unspawned Events
    for (const def of this.definitions.values()) {
      if (!def.enabled) continue;

      // Check if an instance already exists for this definition
      let activeExists = false;
      for (const inst of this.instances.values()) {
        if (inst.definitionId === def.id && inst.state === EVENT_STATES.ACTIVE) {
          activeExists = true;
          break;
        }
      }

      if (!activeExists) {
        if (WorldEventTrigger.shouldTrigger(def, playerPos, playerState, this.runtime)) {
          const stableId = `instance_${def.id}_${Date.now()}`;
          this.spawnEvent(def.id, stableId);
        }
      }
    }

    // 2. Tick and process all active instances
    for (const inst of this.instances.values()) {
      if (inst.state === EVENT_STATES.ACTIVE) {
        const oldState = inst.state;
        inst.tick(deltaTime);
        
        this.runtime.eventBus.emit(GameEvents.WORLD_EVENT_UPDATED, inst);

        if (inst.state === EVENT_STATES.COMPLETED) {
          console.log(`[WorldEventSystem] Event completed: ${inst.id}`);
          this.runtime.eventBus.emit(GameEvents.WORLD_EVENT_COMPLETED, inst);
          
          // Apply rewards
          this._applyRewards(inst.rewards);
        }
      }
    }
  }

  serializeState() {
    const serialized = [];
    for (const inst of this.instances.values()) {
      serialized.push(inst.serialize());
    }
    return JSON.stringify(serialized);
  }

  deserializeState(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      this.instances.clear();
      for (const item of parsed) {
        const inst = WorldEventInstance.deserialize(item);
        this.instances.set(inst.id, inst);
      }
    } catch (e) {
      console.error('[WorldEventSystem] Failed to deserialize event state:', e);
    }
  }

  _applyRewards(rewards) {
    if (!rewards) return;
    
    // Triggers custom honors/stats updates in GameState
    if (rewards.honor) {
      const currentHonor = this.runtime.gameState.get('player.honor') || 0;
      this.runtime.gameState.set('player.honor', currentHonor + rewards.honor);
    }
    if (rewards.currency) {
      const currentCash = this.runtime.gameState.get('player.currency') || 0;
      this.runtime.gameState.set('player.currency', currentCash + rewards.currency);
    }
  }

  _loadDefaultDefinitions() {
    // 1. Valentine public gallows event plaza definition
    this.registerDefinition(new WorldEventDefinition({
      id: 'val_execution',
      name: 'Valentine Gallows Execution Plaza',
      type: 'public_gathering',
      regionId: 'valentine_region',
      location: { x: -485.0, y: 0.20, z: 340.0 },
      interactionRadius: 20.0,
      durationSeconds: 15,
      rewards: { honor: -10, currency: 5 }
    }));

    // 2. Outlaw ambushes/encounters definition
    this.registerDefinition(new WorldEventDefinition({
      id: 'cumberland_ambush',
      name: 'Cumberland Outlaw Ambush',
      type: 'random_encounter',
      regionId: 'cumberland_falls',
      location: { x: -110, y: 0.5, z: -150 },
      interactionRadius: 15.0,
      durationSeconds: 30,
      rewards: { honor: 20, currency: 15 }
    }));
  }

  async destroy() {
    this.definitions.clear();
    this.instances.clear();
  }
}

export default WorldEventSystem;
