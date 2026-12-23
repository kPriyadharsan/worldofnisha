/**
 * EditorRuntime.js
 * Gateway and orchestrator for all editor-related operations.
 * Connects command queues, validates structures, serializes entities, and maintains draft caching.
 */

import { EditorState } from './EditorState.js';
import { EditorHistory } from './EditorHistory.js';
import { EditorValidation } from './EditorValidation.js';
import { getSpatialCellId } from '../game/entities/queries/SpatialQueries.js';
import { 
  PlaceEntityCommand, 
  TransformEntityCommand, 
  DeleteEntityCommand, 
  PlaceRoadCommand, 
  DeleteRoadCommand,
  TransformRoadCommand
} from './EditorCommands.js';

class EditorRuntimeClass {
  constructor() {
    this.history = new EditorHistory();
    this.runtime = null;
    this.placedObjects = [];
    this.placedRoads = [];
    this.reactSetPlacedObjects = null;
    this.reactSetPlacedRoads = null;
  }

  setRuntime(runtime, placedObjects, setPlacedObjects, placedRoads, setPlacedRoads) {
    this.runtime = runtime;
    this.placedObjects = placedObjects;
    this.reactSetPlacedObjects = setPlacedObjects;
    this.placedRoads = placedRoads;
    this.reactSetPlacedRoads = setPlacedRoads;
  }

  /**
   * Generates a stable, non-random, and non-timestamp based ID based on coordinate cell.
   */
  generateStableId(type, position, placedObjects) {
    const cellId = getSpatialCellId(position[0], position[2]);
    const parts = cellId.split('_');
    const cx = parts[1];
    const cz = parts[2];
    const prefix = `entity_${type}_${cx}_${cz}_`;

    let maxIndex = 0;
    for (const obj of placedObjects) {
      if (obj.id && obj.id.startsWith(prefix)) {
        const indexStr = obj.id.substring(prefix.length);
        const idx = parseInt(indexStr, 10);
        if (!isNaN(idx) && idx > maxIndex) {
          maxIndex = idx;
        }
      }
    }
    return `${prefix}${maxIndex + 1}`;
  }

  generateStableRoadId(placedRoads) {
    let maxIndex = 0;
    const prefix = 'road_';
    for (const r of placedRoads) {
      if (r.id && r.id.startsWith(prefix)) {
        const indexStr = r.id.substring(prefix.length);
        const idx = parseInt(indexStr, 10);
        if (!isNaN(idx) && idx > maxIndex) {
          maxIndex = idx;
        }
      }
    }
    return `${prefix}${maxIndex + 1}`;
  }

  getContext() {
    return {
      addObject: (entity) => {
        // Enforce validation before adding
        if (this.runtime?.assetRegistry) {
          if (!EditorValidation.validateAsset(entity.type, this.runtime.assetRegistry) && 
              entity.type !== 'group' && 
              !entity.type.startsWith('apartment_') && 
              !entity.type.startsWith('modern_cafe_') && 
              !entity.type.startsWith('office_')) {
            console.warn(`[EditorRuntime] Invalid asset ID: ${entity.type}`);
          }
        }

        const cellId = getSpatialCellId(entity.position[0], entity.position[2]);
        if (!EditorValidation.validateCell(cellId)) {
          console.warn(`[EditorRuntime] Invalid cell coordinates: ${cellId}`);
        }

        if (!EditorValidation.validateEntityId(entity.id) && 
            !entity.id.includes('_body') && 
            !entity.id.includes('_roof') && 
            !entity.id.includes('_door') && 
            !entity.id.includes('_win') && 
            !entity.id.includes('_glass') && 
            !entity.id.includes('_sign')) {
          console.warn(`[EditorRuntime] Invalid entity ID format (Must not be timestamp or random): ${entity.id}`);
        }

        if (!EditorValidation.validateTransform(entity.position, entity.rotation, entity.scale)) {
          throw new Error(`[EditorRuntime] Invalid transform: Pos=${entity.position} Rot=${entity.rotation} Scale=${entity.scale}`);
        }

        this.reactSetPlacedObjects((prev) => {
          const next = [...prev, entity];
          this.placedObjects = next;
          this.cacheDraft(next, this.placedRoads);
          return next;
        });
      },

      removeObject: (id) => {
        this.reactSetPlacedObjects((prev) => {
          const next = prev.filter(o => o.id !== id);
          this.placedObjects = next;
          this.cacheDraft(next, this.placedRoads);
          return next;
        });
      },

      updateTransform: (id, transform) => {
        if (!EditorValidation.validateTransform(transform.position, transform.rotation, transform.scale)) {
          throw new Error(`[EditorRuntime] Invalid transform on update: Pos=${transform.position}`);
        }

        this.reactSetPlacedObjects((prev) => {
          const next = prev.map(o => o.id === id ? { ...o, ...transform } : o);
          this.placedObjects = next;
          this.cacheDraft(next, this.placedRoads);
          return next;
        });
      },

      addRoad: (road) => {
        this.reactSetPlacedRoads((prev) => {
          const next = [...prev, road];
          this.placedRoads = next;
          this.cacheDraft(this.placedObjects, next);
          return next;
        });
      },

      removeRoad: (id) => {
        this.reactSetPlacedRoads((prev) => {
          const next = prev.filter(r => r.id !== id);
          this.placedRoads = next;
          this.cacheDraft(this.placedObjects, next);
          return next;
        });
      },

      updateRoadPoints: (id, points) => {
        this.reactSetPlacedRoads((prev) => {
          const next = prev.map(r => r.id === id ? { ...r, points } : r);
          this.placedRoads = next;
          this.cacheDraft(this.placedObjects, next);
          return next;
        });
      }
    };
  }

  // Serialization format matching Requirement 12
  serializeEntity(entity) {
    const cellId = getSpatialCellId(entity.position[0], entity.position[2]);
    return {
      id: entity.id,
      assetId: entity.type,
      cellId: cellId,
      transform: {
        position: [...entity.position],
        rotation: [...entity.rotation],
        scale: [...entity.scale]
      },
      metadata: {
        name: entity.name || entity.type,
        color: entity.color || '#ffffff',
        parentId: entity.parentId || null
      }
    };
  }

  deserializeEntity(serial) {
    return {
      id: serial.id,
      parentId: serial.metadata?.parentId || null,
      type: serial.assetId,
      name: serial.metadata?.name || serial.assetId,
      position: [...serial.transform.position],
      rotation: [...serial.transform.rotation],
      scale: [...serial.transform.scale],
      color: serial.metadata?.color || '#ffffff'
    };
  }

  cacheDraft(objects, roads) {
    try {
      const data = {
        objects: objects.map(o => this.serializeEntity(o)),
        roads
      };
      localStorage.setItem('tiny_world_map_extended_draft', JSON.stringify(data));
    } catch (e) {
      console.warn('[EditorRuntime] Failed to cache draft in localStorage', e);
    }
  }

  loadDraft() {
    try {
      const saved = localStorage.getItem('tiny_world_map_extended_draft');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed.objects && Array.isArray(parsed.objects)) {
        return {
          objects: parsed.objects.map(o => this.deserializeEntity(o)),
          roads: parsed.roads || []
        };
      }
    } catch (e) {
      console.warn('[EditorRuntime] Failed to load draft from localStorage', e);
    }
    return null;
  }

  // Command dispatch trigger methods
  placeEntity(assetType, position, color = '#a855f7') {
    const complex = this.createComplexPrefab(assetType, position, color, this.placedObjects);
    if (complex) {
      this.history.pushAndExecute(new PlaceEntityCommand(complex.parent), this.getContext());
      for (const child of complex.children) {
        this.history.pushAndExecute(new PlaceEntityCommand(child), this.getContext());
      }
      EditorState.update({ 
        selectedObjectId: complex.parent.id,
        canUndo: this.history.undoStack.length > 0,
        canRedo: this.history.redoStack.length > 0
      });
    } else {
      const stableId = this.generateStableId(assetType, position, this.placedObjects);
      const name = assetType.replace('_', ' ').toUpperCase();
      const entity = {
        id: stableId,
        parentId: null,
        type: assetType,
        name,
        position,
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        color
      };
      this.history.pushAndExecute(new PlaceEntityCommand(entity), this.getContext());
      EditorState.update({ 
        selectedObjectId: stableId,
        canUndo: this.history.undoStack.length > 0,
        canRedo: this.history.redoStack.length > 0
      });
    }
  }

  updateEntityTransform(entityId, position, rotation, scale) {
    const obj = this.placedObjects.find(o => o.id === entityId);
    if (!obj) return;

    const oldTransform = { position: obj.position, rotation: obj.rotation, scale: obj.scale };
    const newTransform = { position, rotation, scale };

    this.history.pushAndExecute(
      new TransformEntityCommand(entityId, oldTransform, newTransform),
      this.getContext()
    );

    EditorState.update({
      canUndo: this.history.undoStack.length > 0,
      canRedo: this.history.redoStack.length > 0
    });
  }

  deleteEntity(entityId) {
    const toDelete = [];
    const findChildren = (id) => {
      const childList = this.placedObjects.filter(o => o.parentId === id);
      for (const c of childList) {
        toDelete.push(c);
        findChildren(c.id);
      }
    };

    const target = this.placedObjects.find(o => o.id === entityId);
    if (target) {
      toDelete.push(target);
      findChildren(entityId);
    }

    if (toDelete.length > 0) {
      this.history.pushAndExecute(
        new DeleteEntityCommand(entityId, toDelete),
        this.getContext()
      );
      EditorState.update({ 
        selectedObjectId: null,
        canUndo: this.history.undoStack.length > 0,
        canRedo: this.history.redoStack.length > 0
      });
    }
  }

  placeRoad(road) {
    this.history.pushAndExecute(new PlaceRoadCommand(road), this.getContext());
    EditorState.update({
      canUndo: this.history.undoStack.length > 0,
      canRedo: this.history.redoStack.length > 0
    });
  }

  deleteRoad(roadId) {
    const road = this.placedRoads.find((r) => r.id === roadId);
    if (road) {
      this.history.pushAndExecute(new DeleteRoadCommand(roadId, road), this.getContext());
      EditorState.update({ 
        selectedRoadId: null, 
        selectedPointIndex: null,
        canUndo: this.history.undoStack.length > 0,
        canRedo: this.history.redoStack.length > 0
      });
    }
  }

  updateRoadTransform(roadId, points) {
    const road = this.placedRoads.find(r => r.id === roadId);
    if (!road) return;

    this.history.pushAndExecute(
      new TransformRoadCommand(roadId, road.points, points),
      this.getContext()
    );

    EditorState.update({
      canUndo: this.history.undoStack.length > 0,
      canRedo: this.history.redoStack.length > 0
    });
  }

  createComplexPrefab(type, position, baseColor, placedObjects) {
    const parentId = this.generateStableId(type, position, placedObjects);
    const children = [];

    if (type === 'apartment') {
      children.push(
        { id: `${parentId}_body`, parentId, type: 'apartment_body', name: 'Apartment Body', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: baseColor || '#f8fafc' },
        { id: `${parentId}_roof`, parentId, type: 'apartment_roof', name: 'Flat Roof', position: [0, 2.4, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#334155' },
        { id: `${parentId}_door`, parentId, type: 'apartment_door', name: 'Door', position: [0, 0.45, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#0f172a' },
        { id: `${parentId}_win1`, parentId, type: 'apartment_window_01', name: 'Left Window', position: [-0.5, 1.4, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#38bdf8' },
        { id: `${parentId}_win2`, parentId, type: 'apartment_window_02', name: 'Right Window', position: [0.5, 1.4, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#38bdf8' }
      );
    } else if (type === 'modern_cafe') {
      children.push(
        { id: `${parentId}_body`, parentId, type: 'modern_cafe_body', name: 'Body', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: baseColor || '#cbd5e1' },
        { id: `${parentId}_roof`, parentId, type: 'modern_cafe_roof', name: 'Roof', position: [0, 1.3, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#1e293b' },
        { id: `${parentId}_door`, parentId, type: 'modern_cafe_door', name: 'Door', position: [-0.5, 0.45, 0.86], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#475569' },
        { id: `${parentId}_win`, parentId, type: 'modern_cafe_window', name: 'Window', position: [0.5, 0.65, 0.86], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#0ea5e9' },
        { id: `${parentId}_sign`, parentId, type: 'modern_cafe_sign', name: 'Neon Sign', position: [0, 1.15, 0.91], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#fbbf24' }
      );
    } else if (type === 'small_office') {
      children.push(
        { id: `${parentId}_body`, parentId, type: 'office_body', name: 'Body', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], color: baseColor || '#e2e8f0' },
        { id: `${parentId}_glass`, parentId, type: 'office_glass', name: 'Glass Facade', position: [0, 1.8, 1.01], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#38bdf8' },
        { id: `${parentId}_door`, parentId, type: 'office_door', name: 'Doors', position: [0, 0.45, 1.02], rotation: [0, 0, 0], scale: [1, 1, 1], color: '#1e293b' }
      );
    } else {
      return null;
    }

    const parent = {
      id: parentId,
      parentId: null,
      type: 'group',
      name: type.replace('_', ' ').toUpperCase(),
      position,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#64748b'
    };

    return { parent, children };
  }

  undo() {
    this.history.undo(this.getContext());
    EditorState.update({
      canUndo: this.history.undoStack.length > 0,
      canRedo: this.history.redoStack.length > 0
    });
  }

  redo() {
    this.history.redo(this.getContext());
    EditorState.update({
      canUndo: this.history.undoStack.length > 0,
      canRedo: this.history.redoStack.length > 0
    });
  }
}

export const EditorRuntime = new EditorRuntimeClass();
export default EditorRuntime;
