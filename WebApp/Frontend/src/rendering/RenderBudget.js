export class RenderBudget {
  constructor() {
    this.metrics = {
      drawCalls: 0,
      triangles: 0,
      geometries: 0,
      textures: 0,
      activeEntities: 0,
      instancedObjects: 0
    };
  }

  resetFrame() {
    this.metrics.drawCalls = 0;
    this.metrics.triangles = 0;
    // We don't reset geometries/textures as they are persistent in memory
  }

  trackEntity(lods) {
    this.metrics.activeEntities++;
  }

  untrackEntity() {
    this.metrics.activeEntities--;
  }

  getTelemetry() {
    return { ...this.metrics };
  }
}

export default RenderBudget;
