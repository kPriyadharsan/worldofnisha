import { ENTITY_TYPES } from '../entities/EntityTypes';
import { generatePlayerEntityId, generateEditorObjectId } from '../entities/EntityId';
import { createTransform } from '../entities/components/TransformComponent';
import { getSpatialCellId } from '../entities/queries/SpatialQueries';
import { GameEvents } from '../events/GameEvents';

/**
 * EntityAdapterSystem handles bridging the legacy local state and editor placed objects
 * into the new unified EntityRegistry.
 */
class EntityAdapterSystem {
  constructor() {
    this.name = 'EntityAdapterSystem';
    this.priority = 10; // low priority, runs after core physics updates positions
  }

  async init(runtime) {
    this.runtime = runtime;
    this.entityRegistry = runtime.entityRegistry;

    // We don't have true account/player separation in the legacy architecture yet.
    // For Phase 1 adapter, we use a placeholder local account ID.
    this.localPlayerEntityId = generatePlayerEntityId('acc_local', 'local_player_1');

    // Register local player entity immediately
    this.entityRegistry.register({
      id: this.localPlayerEntityId,
      type: ENTITY_TYPES.PLAYER,
      components: {
        networked: false, // local player is authoritative
        interactable: true
      }
    });

    // Listen to changes in placedObjects from the editor and map them to entities
    this.runtime.eventBus.on(GameEvents.EDITOR_PLACED_OBJECTS_SYNCED, (objects) => {
      this.syncEditorObjects(objects);
    });
  }

  syncEditorObjects(objects) {
    // Collect incoming IDs
    const incomingIds = new Set();

    objects.forEach(obj => {
      if (!obj.position) return;
      const id = generateEditorObjectId(obj.type, obj.position[0], obj.position[2]);
      incomingIds.add(id);

      this.entityRegistry.register({
        id: id,
        type: ENTITY_TYPES.EDITOR_OBJECT,
        assetId: obj.type,
        transform: createTransform(
          obj.position[0], obj.position[1], obj.position[2],
          obj.rotation ? obj.rotation[1] : 0,
          obj.scale || 1
        ),
        cellId: getSpatialCellId(obj.position[0], obj.position[2]),
        metadata: {
          originalId: obj.id,
          parentId: obj.parentId
        }
      });
    });

    // Remove any editor objects from registry that are no longer in the placedObjects array
    const existingEditorEntities = this.entityRegistry.queryByType(ENTITY_TYPES.EDITOR_OBJECT);
    existingEditorEntities.forEach(ent => {
      if (!incomingIds.has(ent.id)) {
        this.entityRegistry.remove(ent.id);
      }
    });
  }

  update(deltaTime, runtime) {
    // Every frame, sync the legacy GameState player position to the unified EntityRegistry
    const pos = runtime.gameState.get('player.position');
    const rot = runtime.gameState.get('player.rotationY');

    if (pos) {
      this.entityRegistry.update(this.localPlayerEntityId, {
        transform: createTransform(pos.x, pos.y, pos.z, rot || 0, 1),
        cellId: getSpatialCellId(pos.x, pos.z)
      });
    }
  }

  async destroy() {
    // cleanup
  }
}

export default EntityAdapterSystem;
