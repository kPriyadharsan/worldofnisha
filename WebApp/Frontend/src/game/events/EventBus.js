import { validateEvent } from './GameEvents.js';

class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, callback) {
    validateEvent(eventName);

    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, []);
    }
    this.listeners.get(eventName).push(callback);
    
    // Return unsubscribe function
    return () => this.off(eventName, callback);
  }

  off(eventName, callback) {
    if (!this.listeners.has(eventName)) return;
    const callbacks = this.listeners.get(eventName).filter(cb => cb !== callback);
    if (callbacks.length === 0) {
      this.listeners.delete(eventName);
    } else {
      this.listeners.set(eventName, callbacks);
    }
  }

  emit(eventName, data) {
    validateEvent(eventName);

    // Development tracing
    // console.debug(`[EventBus] ${eventName}`, data);

    if (!this.listeners.has(eventName)) return;
    this.listeners.get(eventName).forEach(callback => {
      try {
        callback(data);
      } catch (err) {
        console.error(`[EventBus] Error in listener for ${eventName}:`, err);
      }
    });
  }

  clear() {
    this.listeners.clear();
  }
}

export default EventBus;
