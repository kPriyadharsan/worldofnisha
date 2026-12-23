/**
 * InteractionPrompt.js
 * Tracks the current active interaction prompt state and triggers listeners on changes.
 */

class InteractionPromptClass {
  constructor() {
    this.activeInteractable = null;
    this.listeners = new Set();
  }

  set(interactable) {
    if (this.activeInteractable?.id === interactable?.id) return;
    this.activeInteractable = interactable;
    this.notify();
  }

  clear() {
    if (this.activeInteractable === null) return;
    this.activeInteractable = null;
    this.notify();
  }

  subscribe(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  notify() {
    for (const cb of this.listeners) {
      cb(this.activeInteractable);
    }
  }
}

export const InteractionPrompt = new InteractionPromptClass();
export default InteractionPrompt;
