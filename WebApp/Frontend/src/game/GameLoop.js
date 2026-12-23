import FrameProfiler from '../performance/FrameProfiler.js';

class GameLoop {
  constructor(runtime) {
    this.runtime = runtime;
    this.isRunning = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.fixedDeltaTime = 1 / 60; // 60 updates per second for simulation
    this.animationFrameId = null;
    
    this.loop = this.loop.bind(this);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  loop(currentTime) {
    if (!this.isRunning) return;

    // Record frame start timing
    FrameProfiler.recordFrameStart(currentTime);

    // Calculate delta time in seconds
    let frameTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Prevent spiral of death on long frames (e.g., tab out)
    if (frameTime > 0.25) {
      frameTime = 0.25;
    }

    this.accumulator += frameTime;

    const simStart = performance.now();
    // Fixed simulation update (e.g., physics, kinematics)
    while (this.accumulator >= this.fixedDeltaTime) {
      this.runtime.systemRegistry.updateAll(this.fixedDeltaTime);
      this.accumulator -= this.fixedDeltaTime;
    }
    const simDuration = performance.now() - simStart;
    FrameProfiler.recordSimulationTime(simDuration);

    // React/R3F handles the variable rendering update via its own useFrame,
    // so we don't strictly need to do rendering here. 
    // This loop is primarily for decoupling game logic from framerate.

    this.animationFrameId = requestAnimationFrame(this.loop);
  }
}

export default GameLoop;
