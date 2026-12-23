class CellRegistry {
  constructor() {
    this.cells = new Map();
  }

  register(cellData) {
    if (!cellData.cellId) throw new Error("Cell missing cellId.");
    if (this.cells.has(cellData.cellId)) throw new Error(`Duplicate cell ID: ${cellData.cellId}`);
    
    this.cells.set(cellData.cellId, cellData);
  }

  get(cellId) {
    return this.cells.get(cellId);
  }

  getAll() {
    return Array.from(this.cells.values());
  }
}

export default CellRegistry;
