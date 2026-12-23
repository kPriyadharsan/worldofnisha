/**
 * InteractableRegistry.js
 * In-memory registry storing all active interactable objects in the world.
 */

class InteractableRegistryClass {
  constructor() {
    this.interactables = new Map();
  }

  /**
   * Registers an interactable target.
   * @param {object} interactable - { id, type, position: { x, y, z }, interactionRadius, priority, condition, action }
   */
  register(interactable) {
    if (!interactable.id) throw new Error('InteractableRegistry: Cannot register interactable without ID.');
    if (!interactable.position) throw new Error('InteractableRegistry: Interactable must have a position.');

    this.interactables.set(interactable.id, {
      id: interactable.id,
      type: interactable.type || 'generic',
      position: {
        x: interactable.position.x ?? interactable.position[0] ?? 0,
        y: interactable.position.y ?? interactable.position[1] ?? 0,
        z: interactable.position.z ?? interactable.position[2] ?? 0,
      },
      interactionRadius: interactable.interactionRadius || 3.0,
      priority: interactable.priority || 1,
      condition: interactable.condition || (() => true),
      action: interactable.action || (() => {}),
      name: interactable.name || 'Object',
    });
  }

  unregister(id) {
    this.interactables.delete(id);
  }

  getAll() {
    return Array.from(this.interactables.values());
  }

  clear() {
    this.interactables.clear();
  }
}

export const InteractableRegistry = new InteractableRegistryClass();
export default InteractableRegistry;
