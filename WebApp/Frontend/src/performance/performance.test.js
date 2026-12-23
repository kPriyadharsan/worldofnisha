/**
 * performance.test.js
 * Unit tests validating performance budgets, frame tracking, network metrics, and diagnostics.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PerformanceBudget } from './PerformanceBudget.js';
import { FrameProfiler } from './FrameProfiler.js';
import { PerformanceMonitor } from './PerformanceMonitor.js';
import { NetworkProfiler } from './NetworkProfiler.js';

describe('Performance Telemetry Subsystem Tests', () => {
  beforeEach(() => {
    PerformanceBudget.reset();
    FrameProfiler.clear();
    NetworkProfiler.stopProfiling();
  });

  it('should manage and configure budgets correctly', () => {
    expect(PerformanceBudget.get('TARGET_FPS')).toBe(60);
    PerformanceBudget.set('TARGET_FPS', 120);
    expect(PerformanceBudget.get('TARGET_FPS')).toBe(120);
  });

  it('should track frame and system times, and calculate FPS and averages', () => {
    // Record mock frames with 16.67ms increments (60 FPS)
    FrameProfiler.recordFrameStart(1000);
    FrameProfiler.recordFrameStart(1016.67);
    FrameProfiler.recordFrameStart(1033.34);
    FrameProfiler.recordFrameStart(1050.01);

    FrameProfiler.recordSimulationTime(2.5);
    FrameProfiler.recordRenderingTime(8.0);
    FrameProfiler.recordSystemTime('PhysicsSystem', 1.2);

    const metrics = FrameProfiler.getMetrics();
    expect(metrics.fps).toBeCloseTo(60, 0);
    expect(metrics.frameTimeMs).toBeCloseTo(16.67, 1);
    expect(metrics.simulationTimeMs).toBe(2.5);
    expect(metrics.renderingTimeMs).toBe(8.0);
    expect(metrics.uiTimeMs).toBeCloseTo(16.67 - 2.5 - 8.0, 1);
    expect(metrics.systems['PhysicsSystem']).toBe(1.2);
  });

  it('should map diagnostics against budgets and determine health states', () => {
    // Healthy states
    FrameProfiler.recordFrameStart(1000);
    FrameProfiler.recordFrameStart(1016.67);
    FrameProfiler.recordSimulationTime(1.0);
    FrameProfiler.recordRenderingTime(3.0);

    const healthyDiag = PerformanceMonitor.getDiagnostics();
    expect(healthyDiag.health.fps).toBe('healthy');
    expect(healthyDiag.health.frameTime).toBe('healthy');
    expect(healthyDiag.health.simulation).toBe('healthy');
    expect(healthyDiag.health.rendering).toBe('healthy');

    // Critical states (e.g. simulation too slow)
    FrameProfiler.recordSimulationTime(10.0); // budget is 5.0ms
    const criticalDiag = PerformanceMonitor.getDiagnostics();
    expect(criticalDiag.health.simulation).toBe('critical');
  });

  it('should track network rate metrics correctly over time', () => {
    // Emulate message updates over 1 second
    NetworkProfiler.lastRateTime = performance.now() - 1000;
    NetworkProfiler.incomingCount = 5;
    NetworkProfiler.outgoingCount = 3;
    NetworkProfiler.snapshotsCount = 2;

    const metrics = NetworkProfiler.getMetrics();
    expect(metrics.incomingMsgPerSec).toBeGreaterThanOrEqual(4.9);
    expect(metrics.outgoingMsgPerSec).toBeGreaterThanOrEqual(2.9);
    expect(metrics.snapshotRate).toBeGreaterThanOrEqual(1.9);
  });
});
