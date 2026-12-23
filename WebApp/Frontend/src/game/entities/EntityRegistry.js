class EntityRegistry {
  constructor(runtime) {
    this.runtime = runtime;
    this.entities = new Map(); // id -> Entity object
  }

  create(entityDef) {
    if (!entityDef.id) {
      throw new Error('EntityRegistry: Cannot create entity without an ID.');
    }
    if (this.entities.has(entityDef.id)) {
      throw new Error(`EntityRegistry: Duplicate entity ID detected: ${entityDef.id}`);
    }
    
    // Normalize entity
    const entity = {
      id: entityDef.id,
      type: entityDef.type || 'unknown',
      assetId: entityDef.assetId || null,
      transform: entityDef.transform || { position: { x: 0, y: 0, z: 0 }, rotation: 0, scale: 1 },
      cellId: entityDef.cellId || null,
      regionId: entityDef.regionId || null,
      components: entityDef.components || {},
      metadata: entityDef.metadata || {}
    };

    this.entities.set(entity.id, entity);
    this.runtime.eventBus.emit('entity:created', entity);
    return entity;
  }

  register(entityDef) {
    // If it exists, update it instead of throwing
    if (this.entities.has(entityDef.id)) {
      return this.update(entityDef.id, entityDef);
    }
    return this.create(entityDef);
  }

  get(id) {
    return this.entities.get(id);
  }

  update(id, partialDef) {
    if (!this.entities.has(id)) {
      console.warn(`EntityRegistry: Cannot update non-existent entity: ${id}`);
      return null;
    }

    const existing = this.entities.get(id);
    const updated = {
      ...existing,
      ...partialDef,
      transform: { ...existing.transform, ...(partialDef.transform || {}) },
      components: { ...existing.components, ...(partialDef.components || {}) },
      metadata: { ...existing.metadata, ...(partialDef.metadata || {}) }
    };

    this.entities.set(id, updated);
    this.runtime.eventBus.emit('entity:updated', updated);
    return updated;
  }

  remove(id) {
    if (this.entities.has(id)) {
      const entity = this.entities.get(id);
      this.entities.delete(id);
      this.runtime.eventBus.emit('entity:removed', entity);
      return true;
    }
    return false;
  }

  has(id) {
    return this.entities.has(id);
  }

  queryByType(type) {
    const results = [];
    for (const entity of this.entities.values()) {
      if (entity.type === type) {
        results.push(entity);
      }
    }
    return results;
  }

  queryByCell(cellId) {
    const results = [];
    for (const entity of this.entities.values()) {
      if (entity.cellId === cellId) {
        results.push(entity);
      }
    }
    return results;
  }

  queryByRegion(regionId) {
    const results = [];
    for (const entity of this.entities.values()) {
      if (entity.regionId === regionId) {
        results.push(entity);
      }
    }
    return results;
  }

  getAll() {
    return Array.from(this.entities.values());
  }

  clear() {
    this.entities.clear();
  }
}

export default EntityRegistry;
