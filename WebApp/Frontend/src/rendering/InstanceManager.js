export class InstanceManager {
  constructor() {
    // Maps assetId -> { instancedMeshRef, activeCount, entityMap }
    this.instanceBuffers = new Map();
  }

  /**
   * Registers a RenderEntity to be drawn by an InstancedMesh buffer.
   */
  addInstance(renderEntity, transformMatrix) {
    const assetId = renderEntity.assetDefinition.assetId;
    
    let buffer = this.instanceBuffers.get(assetId);
    if (!buffer) {
      // Create new buffer tracking
      buffer = {
        meshRef: null, // Would be a Three.InstancedMesh
        activeCount: 0,
        entityMap: new Map() // entityId -> matrix index
      };
      this.instanceBuffers.set(assetId, buffer);
    }

    const index = buffer.activeCount;
    buffer.entityMap.set(renderEntity.entityId, index);
    
    // In a real WebGL context, we would do:
    // buffer.meshRef.setMatrixAt(index, transformMatrix);
    // buffer.meshRef.instanceMatrix.needsUpdate = true;
    
    buffer.activeCount++;
    renderEntity.instanceId = index;
  }

  removeInstance(renderEntity) {
    const assetId = renderEntity.assetDefinition.assetId;
    const buffer = this.instanceBuffers.get(assetId);
    if (!buffer) return;

    const index = buffer.entityMap.get(renderEntity.entityId);
    if (index !== undefined) {
      // Swap-and-pop with the last instance to keep array packed
      const lastIndex = buffer.activeCount - 1;
      
      // buffer.meshRef.setMatrixAt(index, buffer.meshRef.getMatrixAt(lastIndex));
      // buffer.meshRef.instanceMatrix.needsUpdate = true;

      buffer.activeCount--;
      buffer.entityMap.delete(renderEntity.entityId);
      renderEntity.instanceId = null;
    }
  }
}

export default InstanceManager;
