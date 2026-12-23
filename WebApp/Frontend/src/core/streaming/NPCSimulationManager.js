/**
 * NPCSimulationManager.js
 * Requirements 9 & 11:
 * NPC Simulation Tier & Level Manager.
 * Tier 0 = Full AI & Physics (Active Cells)
 * Tier 1 = Simplified Pathing & Animation (Loaded Cells)
 * Tier 2 = Frozen / Background State (HLOD Cells)
 * Tier 3 = Despawned / Dormant (Unloaded Cells)
 */

import { CELL_STATES } from './WorldStreamingTypes.js';

export const NPC_SIMULATION_TIERS = Object.freeze({
  TIER_0_FULL:       'TIER_0_FULL',       // Full physics, AI behavior tree, combat, IK
  TIER_1_SIMPLIFIED: 'TIER_1_SIMPLIFIED', // Simplified pathing & low-rate LOD animation
  TIER_2_FROZEN:     'TIER_2_FROZEN',     // Frozen position / background state persistence
  DESPAWNED:         'DESPAWNED',         // Completely unrendered & despawned
});

class NPCSimulationManagerSystem {
  constructor() {
    this.activeSimulationsCount = 0;
    this.totalNPCsCount = 0;
    this.simulationTierMap = new Map(); // npcId -> tier
  }

  /**
   * Compute NPC simulation tier based on cell streaming state & distance to player (Requirement 9)
   */
  computeNPCSimulationTier(cellState, distToPlayer, memoryPressure = false) {
    if (cellState === CELL_STATES.UNLOADED || cellState === CELL_STATES.UNLOADING) {
      return NPC_SIMULATION_TIERS.DESPAWNED;
    }

    if (memoryPressure && distToPlayer > 60) {
      return NPC_SIMULATION_TIERS.TIER_2_FROZEN; // Degrade simulation under memory pressure
    }

    if (cellState === CELL_STATES.ACTIVE && distToPlayer <= 100) {
      return NPC_SIMULATION_TIERS.TIER_0_FULL;
    } else if (cellState === CELL_STATES.LOADED || cellState === CELL_STATES.ACTIVE) {
      return NPC_SIMULATION_TIERS.TIER_1_SIMPLIFIED;
    } else {
      return NPC_SIMULATION_TIERS.TIER_2_FROZEN;
    }
  }

  registerNPC(npcId, initialTier = NPC_SIMULATION_TIERS.TIER_1_SIMPLIFIED) {
    this.simulationTierMap.set(npcId, initialTier);
    this.updateCounts();
  }

  updateNPCTier(npcId, newTier) {
    if (this.simulationTierMap.has(npcId)) {
      this.simulationTierMap.set(npcId, newTier);
      this.updateCounts();
    }
  }

  unregisterNPC(npcId) {
    this.simulationTierMap.delete(npcId);
    this.updateCounts();
  }

  updateCounts() {
    this.totalNPCsCount = this.simulationTierMap.size;
    let fullCount = 0;
    for (const tier of this.simulationTierMap.values()) {
      if (tier === NPC_SIMULATION_TIERS.TIER_0_FULL || tier === NPC_SIMULATION_TIERS.TIER_1_SIMPLIFIED) {
        fullCount++;
      }
    }
    this.activeSimulationsCount = fullCount;
  }

  clear() {
    this.simulationTierMap.clear();
    this.activeSimulationsCount = 0;
    this.totalNPCsCount = 0;
  }
}

export const NPCSimulationManager = new NPCSimulationManagerSystem();
export default NPCSimulationManager;
