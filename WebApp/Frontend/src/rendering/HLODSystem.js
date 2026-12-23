export class HLODSystem {
  constructor() {
    this.activeHLODs = new Map(); // cellId -> mesh reference
  }

  /**
   * Called when all RenderEntities inside a StreamingCell transition to HLOD or METADATA_ONLY.
   * Prompts the rendering of a single baked cell mesh.
   */
  activateHLOD(cellId, meshReference) {
    if (this.activeHLODs.has(cellId)) return;
    this.activeHLODs.set(cellId, meshReference);
    // Physically mount combined mesh to scene...
  }

  deactivateHLOD(cellId) {
    if (!this.activeHLODs.has(cellId)) return;
    const meshRef = this.activeHLODs.get(cellId);
    // Physically unmount mesh...
    this.activeHLODs.delete(cellId);
  }
}

export default HLODSystem;
