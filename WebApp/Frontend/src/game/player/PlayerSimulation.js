import { PlayerState } from './PlayerState.js';
import { PlayerInput } from './PlayerInput.js';
import { PlayerController } from './PlayerController.js';
import { PlayerMovement } from './PlayerMovement.js';
import { PlayerMountState } from './PlayerMountState.js';
import { GameCommands } from '../events/GameCommands.js';
import { GameEvents } from '../events/GameEvents.js';
import { clampToPlayableBounds } from '../../core/map/WorldCoordinateConfig.js';

export class PlayerSimulation {
  constructor() {
    this.name = 'PlayerSimulation';
    this.priority = 100;
    
    this.state = new PlayerState();
    this.input = new PlayerInput();
    this.movement = new PlayerMovement();
    this.mountState = new PlayerMountState();
    this.controller = new PlayerController(this.input, this.movement, this.mountState);

    this.placedObjects = [];
  }

  async init(runtime) {
    this.runtime = runtime;

    // Load initial position from localStorage (temporarily until persistence layer is migrated)
    try {
      const lastSave = localStorage.getItem('rdr_last_player_transform');
      if (lastSave) {
        const parsed = JSON.parse(lastSave);
        const safeXZ = clampToPlayableBounds(parsed);
        const safeY = this.movement.resolveGroundY(safeXZ.x, safeXZ.z, this.mountState.isMounted());
        this.state.position = { x: safeXZ.x, y: safeY, z: safeXZ.z };
        this.state.rotationY = Number.isFinite(parsed?.rotation) ? parsed.rotation : 0;
      } else {
        this.state.position.y = this.movement.resolveGroundY(
          this.state.position.x,
          this.state.position.z,
          this.mountState.isMounted()
        );
      }
    } catch (e) {
      console.warn('Could not load saved position', e);
      this.state.position.y = this.movement.resolveGroundY(
        this.state.position.x,
        this.state.position.z,
        this.mountState.isMounted()
      );
    }

    // Register explicit Command Handlers (1:1 routing)
    this.runtime.commandBus.register(GameCommands.MOVE_PLAYER, (intents) => {
      this.input.updateIntents(intents);
    });

    this.runtime.commandBus.register(GameCommands.TOGGLE_MOUNT, () => {
      this.mountState.toggle();
      const eventName = this.mountState.isMounted() ? GameEvents.HORSE_MOUNTED : GameEvents.HORSE_DISMOUNTED;
      this.runtime.eventBus.emit(eventName, { position: this.state.position });
    });

    // Listen to generic events
    this.runtime.eventBus.on(GameEvents.EDITOR_PLACED_OBJECTS_SYNCED, (objects) => {
      this.placedObjects = objects;
    });

    // Write initial state to GameState for rendering
    this.runtime.gameState.set('player.position', this.state.position);
    this.runtime.gameState.set('player.rotationY', this.state.rotationY);
  }

  update(deltaTime, runtime) {
    const nextState = this.controller.process(deltaTime, this.state, this.placedObjects, runtime);
    
    // Apply the next state
    this.state.update(nextState);

    // High frequency state updates use GameState ONLY (Polled by observers/views)
    runtime.gameState.set('player.position', { ...this.state.position });
    runtime.gameState.set('player.rotationY', this.state.rotationY);
    runtime.gameState.set('player.isMounted', this.state.isMounted);
  }

  async destroy(runtime) {
    runtime.commandBus.unregister(GameCommands.MOVE_PLAYER);
    runtime.commandBus.unregister(GameCommands.TOGGLE_MOUNT);
  }
}

export default PlayerSimulation;
