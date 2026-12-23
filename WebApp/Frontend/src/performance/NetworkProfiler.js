/**
 * NetworkProfiler.js
 * Profiles network RTT (WebSocket ping/pong), snapshot rates, message frequencies, and state corrections.
 */

export class NetworkProfilerClass {
  constructor() {
    this.rtt = 0;
    this.incomingCount = 0;
    this.outgoingCount = 0;
    this.snapshotsCount = 0;
    this.correctionsCount = 0;
    
    this.incomingRate = 0;
    this.outgoingRate = 0;
    this.snapshotRate = 0;
    this.correctionRate = 0;

    this.lastRateTime = performance.now();
    this.pingIntervalId = null;
    this.socket = null;
  }

  startProfiling(socket) {
    if (!socket) return;
    this.socket = socket;

    // Listen to all incoming packets
    this.socket.onAny((event) => {
      this.incomingCount++;
      if (event === 'playersUpdate') {
        this.snapshotsCount++;
      }
    });

    // Wrap emit
    const originalEmit = this.socket.emit;
    this.socket.emit = (...args) => {
      this.outgoingCount++;
      return originalEmit.apply(this.socket, args);
    };

    // Measure RTT (WebSocket Ping/Pong) every 2 seconds
    this.pingIntervalId = setInterval(() => {
      if (this.socket && this.socket.connected) {
        const start = performance.now();
        // Socket.io sends an ack packet back for callbacks even if there's no custom handler
        this.socket.emit('performance:ping', () => {
          this.rtt = performance.now() - start;
        });
      }
    }, 2000);
  }

  stopProfiling() {
    if (this.pingIntervalId) {
      clearInterval(this.pingIntervalId);
      this.pingIntervalId = null;
    }
  }

  updateRateMetrics() {
    const now = performance.now();
    const elapsed = (now - this.lastRateTime) / 1000;
    if (elapsed >= 1.0) {
      this.incomingRate = this.incomingCount / elapsed;
      this.outgoingRate = this.outgoingCount / elapsed;
      this.snapshotRate = this.snapshotsCount / elapsed;
      this.correctionRate = this.correctionsCount / elapsed;

      this.incomingCount = 0;
      this.outgoingCount = 0;
      this.snapshotsCount = 0;
      this.correctionsCount = 0;
      this.lastRateTime = now;
    }
  }

  recordCorrection() {
    this.correctionsCount++;
  }

  getMetrics() {
    this.updateRateMetrics();
    return {
      rttMs: this.rtt,
      incomingMsgPerSec: this.incomingRate,
      outgoingMsgPerSec: this.outgoingRate,
      snapshotRate: this.snapshotRate,
      correctionRate: this.correctionRate
    };
  }
}

export const NetworkProfiler = new NetworkProfilerClass();
export default NetworkProfiler;
