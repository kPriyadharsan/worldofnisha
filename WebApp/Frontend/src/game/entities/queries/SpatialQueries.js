// Cell size matches the grid used in WorldPartitionGrid (usually 300 or 500)
const CELL_SIZE = 300;

export const getSpatialCellId = (x, z) => {
  const cellX = Math.floor(x / CELL_SIZE);
  const cellZ = Math.floor(z / CELL_SIZE);
  return `cell_${cellX}_${cellZ}`;
};

export const filterEntitiesInRadius = (entities, centerX, centerZ, radius) => {
  const radiusSq = radius * radius;
  return entities.filter(ent => {
    const dx = ent.transform.position.x - centerX;
    const dz = ent.transform.position.z - centerZ;
    return (dx * dx + dz * dz) <= radiusSq;
  });
};
