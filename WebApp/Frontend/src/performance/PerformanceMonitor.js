/**
 * PerformanceMonitor.js
 * Central telemetry orchestrator compiling Frame, Render, Streaming, Network, and Gameplay metrics.
 */

import FrameProfiler from './FrameProfiler.js';
import RenderProfiler from './RenderProfiler.js';
import StreamingProfiler from './StreamingProfiler.js';
import NetworkProfiler from './NetworkProfiler.js';
import PerformanceBudget from './PerformanceBudget.js';

export class PerformanceMonitorClass {
  constructor() {
    this.runtime = null;
    this.questUpdatesCount = 0;
    this.interactionQueriesCount = 0;
  }

  init(runtime) {
    this.runtime = runtime;
    
    // Subscribe to NetworkSystem once initialized
    const netSystem = this.runtime.systemRegistry.get('NetworkSystem');
    if (netSystem) {
      const checkSocket = setInterval(() => {
        if (netSystem.socket) {
          NetworkProfiler.startProfiling(netSystem.socket);
          clearInterval(checkSocket);
        }
      }, 500);
    }
  }

  recordQuestUpdate() {
    this.questUpdatesCount++;
  }

  recordInteractionQuery() {
    this.interactionQueriesCount++;
  }

  getGameplayMetrics() {
    if (!this.runtime) {
      return {
        npcCount: 0,
        simTiers: { tier1: 0, tier2: 0, tier3: 0 },
        questUpdates: 0,
        interactionQueries: 0
      };
    }

    // Retrieve active entities
    const entities = this.runtime.entityRegistry.entities || new Map();
    let npcCount = 0;
    entities.forEach(ent => {
      if (ent.type === 'npc' || ent.type === 'animal') {
        npcCount++;
      }
    });

    // Check how many interactables exist
    const interactionSystem = this.runtime.systemRegistry.get('InteractionSystem');
    const interactionQueries = this.interactionQueriesCount;

    return {
      npcCount,
      simTiers: {
        tier1: npcCount,
        tier2: 0,
        tier3: 0
      },
      questUpdates: this.questUpdatesCount,
      interactionQueries: interactionQueries
    };
  }

  getDiagnostics() {
    const frame = FrameProfiler.getMetrics();
    const render = RenderProfiler.getMetrics();
    const streaming = StreamingProfiler.getMetrics();
    const network = NetworkProfiler.getMetrics();
    const gameplay = this.getGameplayMetrics();

    const navSystem = this.runtime ? this.runtime.systemRegistry.get('NavigationSystem') : null;
    const navigation = navSystem ? navSystem.getNavigationState() : {
      destination: null,
      activeRoute: null,
      routeStatus: 'NONE',
      remainingDistance: 0,
      distanceToNextTurn: 0,
      nextTurn: null
    };

    // Reset counters for queries/updates per sampling interval
    this.interactionQueriesCount = 0;
    this.questUpdatesCount = 0;

    const budgets = PerformanceBudget.getAll();

    // Compute Health Status matching budgets
    const health = {
      fps: Math.round(frame.fps) >= budgets.TARGET_FPS ? 'healthy' : 'critical',
      frameTime: frame.frameTimeMs <= budgets.MAX_FRAME_TIME_MS ? 'healthy' : 'critical',
      simulation: frame.simulationTimeMs <= budgets.MAX_SIMULATION_TIME_MS ? 'healthy' : 'critical',
      rendering: frame.renderingTimeMs <= budgets.MAX_RENDERING_TIME_MS ? 'healthy' : 'critical',
      streaming: streaming.loadDurationMs <= budgets.MAX_LOAD_DURATION_MS ? 'healthy' : 'critical',
      rtt: network.rttMs <= budgets.MAX_RTT_MS ? 'healthy' : 'critical',
      drawCalls: render.drawCalls <= budgets.MAX_DRAW_CALLS ? 'healthy' : 'critical',
      triangles: render.triangles <= budgets.MAX_TRIANGLES ? 'healthy' : 'critical'
    };

    return {
      frame,
      render,
      streaming,
      network,
      gameplay,
      navigation,
      budgets,
      health
    };
  }
}

export const PerformanceMonitor = new PerformanceMonitorClass();
export default PerformanceMonitor;
