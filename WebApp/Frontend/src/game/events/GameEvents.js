export const GameEvents = {
  // Occurrences (Notification that something happened)
  PLAYER_MOVED: 'PLAYER_MOVED',
  HORSE_MOUNTED: 'HORSE_MOUNTED',
  HORSE_DISMOUNTED: 'HORSE_DISMOUNTED',
  REGION_ENTERED: 'region:entered',
  REGION_EXITED: 'region:exited',
  OBJECT_PLACED: 'OBJECT_PLACED',
  OBJECT_REMOVED: 'OBJECT_REMOVED',
  QUEST_STARTED: 'QUEST_STARTED',
  QUEST_COMPLETED: 'QUEST_COMPLETED',
  WORLD_CELL_ACTIVATED: 'WORLD_CELL_ACTIVATED',
  EDITOR_PLACED_OBJECTS_SYNCED: 'EDITOR_PLACED_OBJECTS_SYNCED',
  
  // New Missing Events
  ENTITY_CREATED: 'entity:created',
  ENTITY_UPDATED: 'entity:updated',
  ENTITY_REMOVED: 'entity:removed',
  ENTITY_SPAWNED: 'entity:spawned',
  ENTITY_DESPAWNED: 'entity:despawned',
  EDITOR_PLACED_OBJECTS: 'editor:placedObjects',
  PLAYER_STATE_CHANGED: 'player:state_changed',
  RUNTIME_STATE_CHANGE: 'runtime:state_change',
  
  // World Event System Events
  WORLD_EVENT_STARTED: 'world_event:started',
  WORLD_EVENT_UPDATED: 'world_event:updated',
  WORLD_EVENT_COMPLETED: 'world_event:completed'
};

export const validateEvent = (eventName) => {
  if (!Object.values(GameEvents).includes(eventName)) {
    console.warn(`[EventBus] Unregistered Event Type: ${eventName}. Ensure it is defined in GameEvents.js.`);
    return false;
  }
  return true;
};
