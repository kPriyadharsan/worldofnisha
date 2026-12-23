import { CELL_STATES } from './StreamingCell.js';
import { StreamingPriority } from './StreamingPriority.js';

export class StreamingPolicy {
  constructor(worldRegistry) {
    this.worldRegistry = worldRegistry;
    this.CELL_SIZE = 100; // Legacy preservation
  }

  evaluate(source, cellsMap) {
    const queue = [];
    
    // Evaluate grid within loading radius
    const radiusCells = Math.ceil(source.radius / this.CELL_SIZE);
    const centerGridX = Math.floor(source.position.x / this.CELL_SIZE);
    const centerGridZ = Math.floor(source.position.z / this.CELL_SIZE);

    const activeCellIds = new Set();

    for (let x = -radiusCells; x <= radiusCells; x++) {
      for (let z = -radiusCells; z <= radiusCells; z++) {
        const gx = centerGridX + x;
        const gz = centerGridZ + z;
        const cellId = `cell_${gx}_${gz}`;
        activeCellIds.add(cellId);

        let cell = cellsMap.get(cellId);
        
        // Pseudo bounds for heuristic calculation
        const bounds = {
          minX: gx * this.CELL_SIZE,
          maxX: (gx + 1) * this.CELL_SIZE,
          minZ: gz * this.CELL_SIZE,
          maxZ: (gz + 1) * this.CELL_SIZE,
        };

        const priority = StreamingPriority.calculate(bounds, source);

        if (cell) {
          cell.priority = priority;
          if (cell.state === CELL_STATES.UNLOADED || cell.state === CELL_STATES.UNLOADING) {
            queue.push({ action: 'LOAD', cellId, priority });
          }
        } else {
          // It's a new cell interest
          queue.push({ action: 'LOAD', cellId, priority });
        }
      }
    }

    // Evaluate Unloads
    for (const [cellId, cell] of cellsMap.entries()) {
      if (!activeCellIds.has(cellId)) {
        if (cell.state !== CELL_STATES.UNLOADED && cell.state !== CELL_STATES.UNLOADING) {
          queue.push({ action: 'UNLOAD', cellId, priority: -1 }); // Unloads happen eagerly
        }
      }
    }

    return queue.sort((a, b) => b.priority - a.priority);
  }
}
