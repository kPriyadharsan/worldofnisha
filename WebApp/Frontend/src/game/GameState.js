class GameState {
  constructor() {
    // We use a flat structure for high performance access
    this.data = new Map();
    this.data.set('radarData', {
      blips: [],
      rotation: 0,
      activeRegion: 'Wilderness',
      playerCoords: { x: 0, y: 0, z: 0 }
    });
    this.subscribers = new Set();
  }

  set(key, value) {
    this.data.set(key, value);
  }

  get(key, defaultValue = null) {
    return this.data.has(key) ? this.data.get(key) : defaultValue;
  }

  delete(key) {
    this.data.delete(key);
  }

  clear() {
    this.data.clear();
  }

  // Very basic reactiveness for external adapters (e.g. React)
  // Not used in the tight simulation loop.
  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  notify() {
    for (const sub of this.subscribers) {
      sub();
    }
  }
}

export default GameState;
