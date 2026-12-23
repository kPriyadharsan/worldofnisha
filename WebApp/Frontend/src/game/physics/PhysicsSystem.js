export default class PhysicsSystem {
  constructor() {
    this.name = 'PhysicsSystem';
    this.priority = 40;
  }

  async init(runtime) {
    this.runtime = runtime;
  }

  update(deltaTime) {
    // Dynamic physics steps can run here in the future
  }

  checkCollision(x, z, radius = 0.3) {
    // Basic O(N) naive collision check. 
    // In the future this should query a spatial grid or BVH.
    const allEntities = this.runtime.entityRegistry.getAll();

    for (const entity of allEntities) {
      if (!entity.assetId) continue;
      
      const assetDef = this.runtime.assetRegistry.getDefinition(entity.assetId);
      if (!assetDef || !assetDef.collision) continue;

      const eX = entity.transform?.position?.x || 0;
      const eZ = entity.transform?.position?.z || 0;
      const rotY = entity.transform?.rotation || 0;

      if (this.checkEntityCollision(x, z, radius, eX, eZ, rotY, assetDef.collision)) {
        return true;
      }
    }
    return false;
  }

  checkEntityCollision(px, pz, radius, ex, ez, rotY, collisionDef) {
    // Calculate local player position relative to entity center
    const cos = Math.cos(-rotY);
    const sin = Math.sin(-rotY);
    const dx = px - ex;
    const dz = pz - ez;
    
    // Rotate into entity local space
    const rx = dx * cos - dz * sin;
    const rz = dx * sin + dz * cos;

    if (collisionDef.type === 'box') {
      const halfW = collisionDef.width / 2;
      const halfD = collisionDef.depth / 2;
      
      return Math.abs(rx) < (halfW + radius) && Math.abs(rz) < (halfD + radius);
    }
    
    if (collisionDef.type === 'hollow_box') {
      const halfW = collisionDef.width / 2;
      const halfD = collisionDef.depth / 2;
      const doorGap = collisionDef.doorGap || 1.8;

      // Outer bounds check
      if (Math.abs(rx) > halfW + radius || Math.abs(rz) > halfD + radius) {
        return false;
      }
      
      // Inner bounds check (if inside the hollow part, no collision)
      if (Math.abs(rx) < halfW - radius && Math.abs(rz) < halfD - radius) {
        return false;
      }
      
      // Doorway cutout check (assuming door is on +Z face)
      if (rz > halfD - 0.5 && Math.abs(rx) < doorGap / 2) {
        return false;
      }
      
      return true; // We are in the wall
    }

    return false;
  }

  async destroy() {
    // Cleanup
  }
}
