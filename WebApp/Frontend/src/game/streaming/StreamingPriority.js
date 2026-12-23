export class StreamingPriority {
  static calculate(cellBounds, source) {
    const cellCenterX = (cellBounds.minX + cellBounds.maxX) / 2;
    const cellCenterZ = (cellBounds.minZ + cellBounds.maxZ) / 2;

    const dx = cellCenterX - source.position.x;
    const dz = cellCenterZ - source.position.z;
    const distSq = dx * dx + dz * dz;

    // 1. Proximity is the strongest factor
    let priority = 1000000 / (distSq + 1);

    // 2. Velocity Prediction Factor
    const predicted = source.getPredictedPosition(3.0); // 3 seconds lookahead
    const pdx = cellCenterX - predicted.x;
    const pdz = cellCenterZ - predicted.z;
    const pDistSq = pdx * pdx + pdz * pdz;
    
    if (pDistSq < distSq) {
      // Cell is in the direction of travel
      priority *= 1.5;
    }

    // 3. Camera Forward Factor (Dot product)
    const len = Math.sqrt(distSq);
    if (len > 0) {
      const dirX = dx / len;
      const dirZ = dz / len;
      const dot = (dirX * source.cameraForward.x) + (dirZ * source.cameraForward.z);
      if (dot > 0.5) { // Roughly 60 degree cone
        priority *= 1.2;
      } else if (dot < -0.5) { // Behind camera
        priority *= 0.5;
      }
    }

    return priority;
  }
}
