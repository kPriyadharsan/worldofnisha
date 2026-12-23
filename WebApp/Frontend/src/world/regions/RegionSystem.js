/**
 * RegionSystem.js
 * GameRuntime ECS system that checks player coordinates, maintains RegionState, and fires enter/exit events.
 */

import { RegionRegistry } from './RegionRegistry.js';
import { RegionState } from './RegionState.js';
import { GameEvents } from '../../game/events/GameEvents.js';

export class RegionSystem {
  constructor(runtime) {
    this.name = 'RegionSystem';
    this.priority = 40; // Run early, before Radar updates
    this.runtime = runtime;
    this.lastRegionId = null;
  }

  async init() {
    console.log('[RegionSystem] Standalone region detection system initialized.');
  }

  update(deltaTime) {
    const position = this.runtime.gameState.get('player.position');
    if (!position) return;

    const pX = position.x ?? position[0] ?? 0;
    const pZ = position.z ?? position[2] ?? 0;

    // 1. Detect Current Region
    const current = RegionRegistry.getRegionAt(pX, pZ);

    // 2. Calculate Nearest Region (based on distance to center)
    let nearest = null;
    let minDistance = Infinity;
    const allRegions = RegionRegistry.getAll();
    
    for (const r of allRegions) {
      if (r.id === 'new_hanover_countryside') continue; // Countryside is background, skip nearest check
      const dx = pX - r.center.x;
      const dz = pZ - r.center.z;
      const dist = Math.hypot(dx, dz);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = r;
      }
    }

    // 3. Resolve neighbors
    const neighbors = [];
    if (current && current.neighboringRegions) {
      for (const nid of current.neighboringRegions) {
        const nr = RegionRegistry.get(nid);
        if (nr) neighbors.push(nr);
      }
    }

    // 4. Update the state structure
    RegionState.update(current, nearest, neighbors);

    // 5. Emit enter/exit events
    if (current && current.id !== this.lastRegionId) {
      const prevId = this.lastRegionId;
      this.lastRegionId = current.id;

      if (prevId) {
        const prevRegion = RegionRegistry.get(prevId);
        this.runtime.eventBus.emit(GameEvents.REGION_EXITED, prevRegion);
      }
      
      this.runtime.eventBus.emit(GameEvents.REGION_ENTERED, current);
    }
  }

  async destroy() {
  }
}

export default RegionSystem;
