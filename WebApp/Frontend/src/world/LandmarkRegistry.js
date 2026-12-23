class LandmarkRegistry {
  constructor() {
    this.landmarks = new Map();
  }

  register(landmarkData) {
    if (!landmarkData.id) {
      // Auto-generate stable ID for legacy data if missing
      landmarkData.id = `lm_${landmarkData.type}_${Math.round(landmarkData.position[0])}_${Math.round(landmarkData.position[2])}`;
    }

    if (this.landmarks.has(landmarkData.id)) {
      throw new Error(`Duplicate landmark ID: ${landmarkData.id}`);
    }

    this.landmarks.set(landmarkData.id, landmarkData);
  }

  get(id) {
    return this.landmarks.get(id);
  }

  getAll() {
    return Array.from(this.landmarks.values());
  }
}

export default LandmarkRegistry;
