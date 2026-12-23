import { RenderEntity, LOD_LEVELS } from './RenderEntity.js';
import LODSystem from './LODSystem.js';
import HLODSystem from './HLODSystem.js';
import InstanceManager from './InstanceManager.js';
import RenderBudget from './RenderBudget.js';

export class RenderWorld {
  constructor(runtime) {
    this.name = 'RenderWorld';
    this.priority = 20; // Lower priority (runs after gameplay logic)
    this.runtime = runtime;
    
    this.renderEntities = new Map(); // entityId -> RenderEntity
    
    this.lodSystem = new LODSystem();
    this.hlodSystem = new HLODSystem();
    this.instanceManager = new InstanceManager();
    this.budget = new RenderBudget();
  }

  async init() {
    console.log('[RenderWorld] Subsystem initialized.');
    
    // Subscribe to gameplay entity spawning events
    this.runtime.eventBus.on('entity:spawned', (entity) => {
      this.registerEntity(entity);
    });

    this.runtime.eventBus.on('entity:despawned', (entityId) => {
      this.unregisterEntity(entityId);
    });
  }

  update(deltaTime) {
    this.budget.resetFrame();
    
    // Pull local camera pos from gamestate (stubbed for now)
    const position = this.runtime.gameState.get('player.position');
    const cameraPos = position || { x: 0, y: 0, z: 0 };

    // Evaluate LODs
    for (const [entityId, renderEntity] of this.renderEntities.entries()) {
      // In a real loop we'd pull the transform from EntityRegistry efficiently
      const entityPos = { x: -500, y: 0, z: 350 }; // Stub for test
      
      const newLOD = this.lodSystem.evaluateLOD(cameraPos, entityPos, renderEntity.assetDefinition);
      
      if (renderEntity.currentLOD !== newLOD) {
        this.transitionLOD(renderEntity, newLOD);
      }
    }
  }

  registerEntity(entity) {
    if (!entity.assetId) return; // No visual representation

    const assetDef = this.runtime.assetRegistry.get(entity.assetId);
    if (!assetDef) return;

    const renderEntity = new RenderEntity(entity.id, assetDef);
    this.renderEntities.set(entity.id, renderEntity);
    this.budget.trackEntity();
  }

  unregisterEntity(entityId) {
    const renderEntity = this.renderEntities.get(entityId);
    if (renderEntity) {
      this.transitionLOD(renderEntity, LOD_LEVELS.METADATA_ONLY);
      this.renderEntities.delete(entityId);
      this.budget.untrackEntity();
    }
  }

  transitionLOD(renderEntity, newLOD) {
    // If it was instanced, we might need to remove it from the LOD0 instance buffer
    if (renderEntity.instanceId !== null && newLOD !== LOD_LEVELS.LOD0) {
      this.instanceManager.removeInstance(renderEntity);
    }

    renderEntity.setLOD(newLOD);

    if (newLOD === LOD_LEVELS.LOD0 && renderEntity.assetDefinition.type === 'PROP') {
      // Add to instanced buffer
      this.instanceManager.addInstance(renderEntity, /* mock matrix */ {});
    }

    // In a full implementation, this function would mount/unmount Three.js meshes
    // or trigger React state updates for the fallback procedural components.
  }
}

export default RenderWorld;
