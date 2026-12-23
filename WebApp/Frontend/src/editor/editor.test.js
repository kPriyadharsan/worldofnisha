import { describe, it, expect, vi } from 'vitest';
import { EditorState } from './EditorState.js';
import { EditorValidation } from './EditorValidation.js';
import { EditorHistory } from './EditorHistory.js';
import { EditorRuntime } from './EditorRuntime.js';
import { PlaceEntityCommand, TransformEntityCommand, DeleteEntityCommand } from './EditorCommands.js';
import { AssetRegistry } from '../world/assets/AssetRegistry.js';

describe('Editor 2.0 Subsystem Tests', () => {
  describe('EditorValidation', () => {
    const mockRegistry = new AssetRegistry();
    mockRegistry.register({ assetId: 'ws_saloon', source: { type: 'procedural' } });

    it('should validate registered and unregistered assets', () => {
      expect(EditorValidation.validateAsset('ws_saloon', mockRegistry)).toBe(true);
      expect(EditorValidation.validateAsset('nonexistent_asset', mockRegistry)).toBe(true); // fallbacks generate true
    });

    it('should validate transform components correctly', () => {
      expect(EditorValidation.validateTransform([0, 1, 2], [0, 0, 0], [1, 1, 1])).toBe(true);
      expect(EditorValidation.validateTransform([NaN, 1, 2], [0, 0, 0], [1, 1, 1])).toBe(false);
      expect(EditorValidation.validateTransform([0, 1], [0, 0, 0], [1, 1, 1])).toBe(false);
    });

    it('should validate cell coordinates format', () => {
      expect(EditorValidation.validateCell('cell_0_0')).toBe(true);
      expect(EditorValidation.validateCell('cell_-2_15')).toBe(true);
      expect(EditorValidation.validateCell('invalid_cell')).toBe(false);
    });

    it('should reject random/timestamp sequence entity IDs', () => {
      // Must not allow UNIX timestamp-like (13-digit) strings or random hashes
      expect(EditorValidation.validateEntityId('entity_saloon_1786980524178')).toBe(false);
      expect(EditorValidation.validateEntityId('entity_ws_saloon_-2_1_1')).toBe(true);
      expect(EditorValidation.validateEntityId('road_5')).toBe(true);
      expect(EditorValidation.validateEntityId('random-id-without-prefix')).toBe(false);
    });
  });

  describe('EditorCommands & EditorHistory', () => {
    it('should execute, undo, and redo a PlaceEntityCommand', () => {
      const history = new EditorHistory();
      const objects = [];
      const context = {
        addObject: (o) => objects.push(o),
        removeObject: (id) => {
          const idx = objects.findIndex(o => o.id === id);
          if (idx !== -1) objects.splice(idx, 1);
        }
      };

      const entity = { id: 'entity_ws_saloon_0_0_1', type: 'ws_saloon', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] };
      const command = new PlaceEntityCommand(entity);

      // Execute
      history.pushAndExecute(command, context);
      expect(objects.length).toBe(1);
      expect(objects[0].id).toBe('entity_ws_saloon_0_0_1');

      // Undo
      history.undo(context);
      expect(objects.length).toBe(0);

      // Redo
      history.redo(context);
      expect(objects.length).toBe(1);
      expect(objects[0].id).toBe('entity_ws_saloon_0_0_1');
    });

    it('should execute and undo a TransformEntityCommand', () => {
      const history = new EditorHistory();
      const entity = { id: 'entity_ws_saloon_0_0_1', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] };
      const context = {
        updateTransform: (id, trans) => {
          entity.position = trans.position;
          entity.rotation = trans.rotation;
          entity.scale = trans.scale;
        }
      };

      const oldTrans = { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] };
      const newTrans = { position: [5, 1, -2], rotation: [0, 1.5, 0], scale: [2, 2, 2] };

      const command = new TransformEntityCommand('entity_ws_saloon_0_0_1', oldTrans, newTrans);

      history.pushAndExecute(command, context);
      expect(entity.position).toEqual([5, 1, -2]);

      history.undo(context);
      expect(entity.position).toEqual([0, 0, 0]);
    });
  });

  describe('EditorRuntime Stable IDs & Serialization', () => {
    it('should generate stable non-timestamp sequential IDs', () => {
      const objects = [
        { id: 'entity_ws_saloon_-2_1_1', type: 'ws_saloon', position: [-480, 0, 310] }
      ];
      // Position is in cell_-2_1 (since cell size is 300, -480/300 = -2, 310/300 = 1)
      const nextId = EditorRuntime.generateStableId('ws_saloon', [-480, 0, 310], objects);
      expect(nextId).toBe('entity_ws_saloon_-2_1_2');
    });

    it('should serialize and deserialize placed entities correctly', () => {
      const original = {
        id: 'entity_ws_saloon_-2_1_1',
        parentId: null,
        type: 'ws_saloon',
        name: 'Western Saloon',
        position: [-480, 0.2, 310],
        rotation: [0, 1.5, 0],
        scale: [1, 1, 1],
        color: '#451a03'
      };

      const serialized = EditorRuntime.serializeEntity(original);
      expect(serialized.id).toBe('entity_ws_saloon_-2_1_1');
      expect(serialized.cellId).toBe('cell_-2_1');
      expect(serialized.transform.position).toEqual([-480, 0.2, 310]);

      const deserialized = EditorRuntime.deserializeEntity(serialized);
      expect(deserialized.id).toBe('entity_ws_saloon_-2_1_1');
      expect(deserialized.type).toBe('ws_saloon');
      expect(deserialized.position).toEqual([-480, 0.2, 310]);
    });
  });
});
