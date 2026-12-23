/**
 * FrameProfiler.js
 * Tracks frame delta, simulation ticks, rendering ticks, system updates, and UI overhead.
 */

export class FrameProfilerClass {
  constructor() {
    this.maxSamples = 60;
    this.frameTimes = [];
    this.simTimes = [];
    this.renderTimes = [];
    this.systemTimes = new Map(); // systemName -> samples[]
    this.lastFrameTime = 0;
  }

  recordFrameStart(timestamp = performance.now()) {
    if (this.lastFrameTime > 0) {
      const delta = timestamp - this.lastFrameTime;
      // Filter out huge spikes (e.g. tab switching, pause) to avoid skewing rolling average
      if (delta < 2000) {
        this.frameTimes.push(delta);
        if (this.frameTimes.length > this.maxSamples) {
          this.frameTimes.shift();
        }
      }
    }
    this.lastFrameTime = timestamp;
  }

  recordSimulationTime(ms) {
    this.simTimes.push(ms);
    if (this.simTimes.length > this.maxSamples) {
      this.simTimes.shift();
    }
  }

  recordRenderingTime(ms) {
    this.renderTimes.push(ms);
    if (this.renderTimes.length > this.maxSamples) {
      this.renderTimes.shift();
    }
  }

  recordSystemTime(name, ms) {
    let samples = this.systemTimes.get(name);
    if (!samples) {
      samples = [];
      this.systemTimes.set(name, samples);
    }
    samples.push(ms);
    if (samples.length > this.maxSamples) {
      samples.shift();
    }
  }

  getAverage(samples) {
    if (samples.length === 0) return 0;
    const sum = samples.reduce((a, b) => a + b, 0);
    return sum / samples.length;
  }

  getMetrics() {
    const avgFrameTime = this.getAverage(this.frameTimes);
    const avgSim = this.getAverage(this.simTimes);
    const avgRender = this.getAverage(this.renderTimes);
    
    // UI/Overhead time = Frame time - Simulation time - Render time
    const rawUi = avgFrameTime - avgSim - avgRender;
    const uiTime = Math.max(0, rawUi);
    const fps = avgFrameTime > 0 ? 1000 / avgFrameTime : 0;

    const systems = {};
    for (const [name, samples] of this.systemTimes.entries()) {
      systems[name] = this.getAverage(samples);
    }

    return {
      fps,
      frameTimeMs: avgFrameTime,
      simulationTimeMs: avgSim,
      renderingTimeMs: avgRender,
      uiTimeMs: uiTime,
      systems
    };
  }

  clear() {
    this.frameTimes = [];
    this.simTimes = [];
    this.renderTimes = [];
    this.systemTimes.clear();
    this.lastFrameTime = 0;
  }
}

export const FrameProfiler = new FrameProfilerClass();
export default FrameProfiler;
