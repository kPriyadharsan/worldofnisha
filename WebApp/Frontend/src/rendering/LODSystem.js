import { LOD_LEVELS } from './RenderEntity.js';

export class LODSystem {
  constructor() {
    this.distances = {
      LOD0: 25,   // 0-25m
      LOD1: 60,   // 25-60m
      LOD2: 120,  // 60-120m
      HLOD: 200   // 120-200m
    };
  }

  /**
   * Evaluate which LOD level a RenderEntity should currently use based on distance.
   */
  evaluateLOD(cameraPos, entityPos, assetDefinition) {
    // Math logic for fast squared distance
    const dx = cameraPos.x - entityPos.x;
    const dz = cameraPos.z - entityPos.z;
    const distSq = (dx * dx) + (dz * dz);

    // Asset definitions can override default distances
    const lods = assetDefinition.lods || this.distances;

    if (distSq < (lods.LOD0 * lods.LOD0)) return LOD_LEVELS.LOD0;
    if (distSq < (lods.LOD1 * lods.LOD1)) return LOD_LEVELS.LOD1;
    if (distSq < (lods.LOD2 * lods.LOD2)) return LOD_LEVELS.LOD2;
    if (distSq < (lods.HLOD * lods.HLOD)) return LOD_LEVELS.HLOD;
    
    return LOD_LEVELS.METADATA_ONLY;
  }
}

export default LODSystem;
