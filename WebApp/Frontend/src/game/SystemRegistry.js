import FrameProfiler from '../performance/FrameProfiler.js';

class SystemRegistry {
  constructor(runtime) {
    this.runtime = runtime;
    this.systems = new Map();
    this.executionOrder = [];
  }

  register(system) {
    if (this.systems.has(system.name)) {
      throw new Error(`SystemRegistry: System ${system.name} is already registered. Avoid double initialization.`);
    }
    this.systems.set(system.name, system);
    // Sort by priority (higher priority = executed first)
    this.executionOrder = Array.from(this.systems.values()).sort((a, b) => b.priority - a.priority);
    return this;
  }

  get(name) {
    return this.systems.get(name);
  }

  async initializeAll() {
    for (const system of this.executionOrder) {
      if (system.init) {
        await system.init(this.runtime);
      }
    }
  }

  updateAll(deltaTime) {
    for (const system of this.executionOrder) {
      if (system.update) {
        const sysStart = performance.now();
        system.update(deltaTime, this.runtime);
        const sysDuration = performance.now() - sysStart;
        FrameProfiler.recordSystemTime(system.name, sysDuration);
      }
    }
  }

  async destroyAll() {
    // Destroy in reverse order
    const reverseOrder = [...this.executionOrder].reverse();
    for (const system of reverseOrder) {
      if (system.destroy) {
        await system.destroy(this.runtime);
      }
    }
    this.systems.clear();
    this.executionOrder = [];
  }
}

export default SystemRegistry;
