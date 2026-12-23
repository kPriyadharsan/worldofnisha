import EventBus from './events/EventBus';
import { CommandBus } from './events/CommandBus';
import GameState from './GameState';
import ServiceContainer from './ServiceContainer';
import SystemRegistry from './SystemRegistry';
import GameLoop from './GameLoop';
import EntityRegistry from './entities/EntityRegistry';
import WorldRegistry from '../world/WorldRegistry';
import AssetRegistry from '../world/assets/AssetRegistry';
import AssetLoader from '../world/assets/AssetLoader';
import StreamingSystem from './streaming/StreamingSystem';
import RenderWorld from '../rendering/RenderWorld';
import RadarSystem from '../radar/RadarSystem';
import NetworkSystem from './network/NetworkSystem';
import PhysicsSystem from './physics/PhysicsSystem';
import RegionSystem from '../world/regions/RegionSystem';
import InteractionSystem from './interaction/InteractionSystem';
import { WorldEventSystem } from './events/world/WorldEventSystem';

export const RUNTIME_STATES = {
  BOOT: 'BOOT',
  INITIALIZING: 'INITIALIZING',
  READY: 'READY',
  RUNNING: 'RUNNING',
  PAUSED: 'PAUSED',
  SHUTTING_DOWN: 'SHUTTING_DOWN',
  DESTROYED: 'DESTROYED'
};

import { PerformanceMonitor } from '../performance/PerformanceMonitor';
import { NavigationSystem } from './navigation/NavigationSystem.js';

class GameRuntime {
  constructor() {
    this.state = RUNTIME_STATES.BOOT;
    
    this.eventBus = new EventBus();
    this.commandBus = new CommandBus();
    this.gameState = new GameState();
    this.services = new ServiceContainer();
    this.assetRegistry = new AssetRegistry();
    this.assetLoader = new AssetLoader();
    this.worldRegistry = new WorldRegistry(this);
    this.entityRegistry = new EntityRegistry(this);
    this.systemRegistry = new SystemRegistry(this);
    this.systemRegistry.register(new StreamingSystem(this));
    this.systemRegistry.register(new RenderWorld(this));
    this.systemRegistry.register(new RegionSystem(this));
    this.systemRegistry.register(new InteractionSystem(this));
    this.systemRegistry.register(new NavigationSystem(this));
    this.systemRegistry.register(new RadarSystem(this));
    this.systemRegistry.register(new NetworkSystem(this));
    this.systemRegistry.register(new PhysicsSystem(this));
    this.systemRegistry.register(new WorldEventSystem(this));
    this.gameLoop = new GameLoop(this);
  }

  async initialize() {
    if (this.state !== RUNTIME_STATES.BOOT) {
      console.warn('GameRuntime already initialized or in progress.');
      return;
    }

    this.state = RUNTIME_STATES.INITIALIZING;
    this.eventBus.emit('runtime:state_change', this.state);

    try {
      await this.assetRegistry.init();
      await this.worldRegistry.init();
      await this.systemRegistry.initializeAll();
      
      // Initialize telemetry performance monitor
      PerformanceMonitor.init(this);
      
      this.state = RUNTIME_STATES.READY;
      this.eventBus.emit('runtime:state_change', this.state);
    } catch (err) {
      console.error('Failed to initialize GameRuntime:', err);
      this.state = RUNTIME_STATES.DESTROYED;
    }
  }

  start() {
    if (this.state !== RUNTIME_STATES.READY && this.state !== RUNTIME_STATES.PAUSED) {
      console.warn(`Cannot start from state: ${this.state}`);
      return;
    }

    this.state = RUNTIME_STATES.RUNNING;
    this.eventBus.emit('runtime:state_change', this.state);
    this.gameLoop.start();
  }

  pause() {
    if (this.state !== RUNTIME_STATES.RUNNING) return;
    
    this.state = RUNTIME_STATES.PAUSED;
    this.eventBus.emit('runtime:state_change', this.state);
    this.gameLoop.stop();
  }

  stop() {
    this.pause();
  }

  async destroy() {
    if (this.state === RUNTIME_STATES.DESTROYED) return;

    this.state = RUNTIME_STATES.SHUTTING_DOWN;
    this.eventBus.emit('runtime:state_change', this.state);
    
    this.gameLoop.stop();
    await this.systemRegistry.destroyAll();
    
    this.services.clear();
    this.gameState.clear();
    this.eventBus.clear();
    
    this.state = RUNTIME_STATES.DESTROYED;
  }
}

export default GameRuntime;
