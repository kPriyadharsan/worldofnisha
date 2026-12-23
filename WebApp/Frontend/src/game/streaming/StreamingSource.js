export class StreamingSource {
  constructor(id, initialPosition = { x: 0, z: 0 }, radius = 150) {
    this.id = id;
    this.position = initialPosition;
    this.velocity = { x: 0, z: 0 };
    this.cameraForward = { x: 0, z: 1 };
    this.radius = radius;
    
    this.lastPosition = { ...initialPosition };
    this.lastUpdateTime = performance.now();
  }

  update(position, cameraForward) {
    const now = performance.now();
    const dt = (now - this.lastUpdateTime) / 1000.0;
    
    if (dt > 0) {
      this.velocity.x = (position.x - this.lastPosition.x) / dt;
      this.velocity.z = (position.z - this.lastPosition.z) / dt;
    }

    this.position = { ...position };
    this.lastPosition = { ...position };
    this.cameraForward = { ...cameraForward };
    this.lastUpdateTime = now;
  }

  getPredictedPosition(lookaheadSeconds = 2.0) {
    return {
      x: this.position.x + (this.velocity.x * lookaheadSeconds),
      z: this.position.z + (this.velocity.z * lookaheadSeconds)
    };
  }
}
