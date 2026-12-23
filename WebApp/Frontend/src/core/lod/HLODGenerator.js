/**
 * HLODGenerator.js
 * Requirements 3, 4, 12, 13:
 * Automated Hierarchical Level of Detail (HLOD) Generator Tool.
 * Bakes spatial partition cells into lightweight combined HLOD proxy representations.
 * Distant environmental structures remain visible even when detailed cells are unloaded.
 */

import * as THREE from 'three';
import WorldPartitionGrid from '../streaming/WorldPartitionGrid.js';
import LODMeshFactory from './LODMeshFactory.js';

class HLODGeneratorTool {
  constructor() {
    this.cellHLODCache = new Map(); // cellKey -> THREE.Group
    this.isBaking = false;
  }

  /**
   * Requirement 13: Bake HLOD proxy representation for a single cell
   */
  bakeCellHLOD(cell) {
    if (!cell) return null;

    const objects = cell.getAllObjects();
    if (!objects || objects.length === 0) {
      // Create lightweight generic landscape anchor for empty cell
      const dummyGroup = new THREE.Group();
      dummyGroup.userData = { isHLODCluster: true, isDummy: true };
      this.cellHLODCache.set(cell.key, dummyGroup);
      return dummyGroup;
    }

    // Combine cell objects into lightweight distant representation (Requirement 3 & 4)
    const hlodMesh = LODMeshFactory.createCombinedCellHLODMesh(objects);
    hlodMesh.name = `HLODCluster_${cell.key}`;
    this.cellHLODCache.set(cell.key, hlodMesh);
    return hlodMesh;
  }

  /**
   * Requirement 13: Bake / Regenerate all spatial cells across the world map
   */
  bakeAllCellHLODs() {
    const startTime = performance.now();
    this.isBaking = true;

    const allCells = WorldPartitionGrid.getAllCells();
    let count = 0;

    for (const cell of allCells) {
      this.bakeCellHLOD(cell);
      count++;
    }

    this.isBaking = false;
    const duration = performance.now() - startTime;
    console.log(`[HLODGenerator] Successfully baked HLOD representations for ${count} spatial cells in ${duration.toFixed(1)}ms.`);
    return count;
  }

  /**
   * Get pre-baked HLOD representation for a cell
   */
  getCellHLOD(cellKey) {
    if (!this.cellHLODCache.has(cellKey)) {
      const cell = WorldPartitionGrid.cells.get(cellKey);
      if (cell) {
        return this.bakeCellHLOD(cell);
      }
    }
    return this.cellHLODCache.get(cellKey) || null;
  }

  clear() {
    this.cellHLODCache.clear();
  }
}

export const HLODGenerator = new HLODGeneratorTool();
export default HLODGenerator;
