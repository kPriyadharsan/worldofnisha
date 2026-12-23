export class StreamingBudget {
  constructor(maxMsPerFrame = 4) {
    this.maxMsPerFrame = maxMsPerFrame;
    this.frameStartTime = 0;
  }

  beginFrame() {
    this.frameStartTime = performance.now();
  }

  hasTimeLeft() {
    return (performance.now() - this.frameStartTime) < this.maxMsPerFrame;
  }
}
