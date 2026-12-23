class RoadRegistry {
  constructor() {
    this.roads = new Map();
  }

  register(roadData) {
    if (!roadData.id) {
      // Auto-generate stable ID based on start/end points for legacy data
      const p1 = roadData.points[0];
      const p2 = roadData.points[roadData.points.length - 1];
      roadData.id = `rd_${Math.round(p1[0])}_${Math.round(p1[2])}_to_${Math.round(p2[0])}_${Math.round(p2[2])}`;
    }

    if (this.roads.has(roadData.id)) {
      throw new Error(`Duplicate road ID: ${roadData.id}`);
    }

    this.roads.set(roadData.id, roadData);
  }

  get(id) {
    return this.roads.get(id);
  }

  getAll() {
    return Array.from(this.roads.values());
  }
}

export default RoadRegistry;
