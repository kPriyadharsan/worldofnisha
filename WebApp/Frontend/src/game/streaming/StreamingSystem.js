import { StreamingSource } from './StreamingSource.js';
import { StreamingPolicy } from './StreamingPolicy.js';
import { StreamingBudget } from './StreamingBudget.js';
import { StreamingStateMachine } from './StreamingStateMachine.js';

export class StreamingSystem {
  constructor(runtime) {
    this.name = 'StreamingSystem';
    this.priority = 50; // Middle priority
    this.runtime = runtime;
    this.cells = new Map(); // id -> StreamingCell
    
    this.localSource = new StreamingSource('local_player');
    this.policy = new StreamingPolicy(runtime.worldRegistry);
    this.budget = new StreamingBudget(4); // 4ms default
    this.stateMachine = new StreamingStateMachine(this.cells, this.budget);
  }

  async init() {
    console.log('[StreamingSystem] Streaming 2.0 Initialized.');
  }

  update(deltaTime) {
    // 1. Pull latest player truth from GameState
    const position = this.runtime.gameState.get('player.position');
    if (position) {
      // Assuming a mock camera forward for now, would pull from camera system
      this.localSource.update(position, { x: 0, z: 1 }); 
    }

    // 2. Budget tracking
    this.budget.beginFrame();

    // 3. Evaluate priorities based on velocity and direction
    const queue = this.policy.evaluate(this.localSource, this.cells);

    // 4. Process queue sequentially within budget limit
    this.stateMachine.processQueue(queue);
  }

  getMetrics() {
    return {
      ...this.stateMachine.metrics,
      trackedCells: this.cells.size
    };
  }
}

export default StreamingSystem;
