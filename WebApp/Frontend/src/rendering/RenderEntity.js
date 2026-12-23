export const LOD_LEVELS = Object.freeze({
  LOD0: 0, // Full detail
  LOD1: 1, // Reduced geometry
  LOD2: 2, // Billboard / extreme reduction
  HLOD: 3, // Grouped cell mesh
  METADATA_ONLY: 4 // Invisible, math only
});

export class RenderEntity {
  constructor(entityId, assetDefinition) {
    this.entityId = entityId;
    this.assetDefinition = assetDefinition;
    this.currentLOD = LOD_LEVELS.METADATA_ONLY;
    this.isVisible = false;
    
    // WebGL / Three.js explicit references (to be managed by renderer)
    this.meshRef = null;
    this.instanceId = null; // If part of an InstancedMesh
  }

  setLOD(level) {
    this.currentLOD = level;
  }
}
