/**
 * InteractionSystem.js
 * ECS System registered inside the GameRuntime loop to find nearby candidates
 * and handle prompt triggers via keyboard events.
 */

import { InteractableRegistry } from './InteractableRegistry.js';
import { InteractionQuery } from './InteractionQuery.js';
import { InteractionPrompt } from './InteractionPrompt.js';

export class InteractionSystem {
  constructor(runtime) {
    this.name = 'InteractionSystem';
    this.priority = 25; // Runs after region check but before render updates
    this.runtime = runtime;
    this.activeCandidate = null;
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  async init() {
    console.log('[InteractionSystem] Standalone interaction subsystem initialized.');
    window.addEventListener('keydown', this._onKeyDown);
  }

  _onKeyDown(e) {
    if (['input', 'textarea'].includes(e.target.tagName.toLowerCase())) return;

    if (e.key.toLowerCase() === 'e') {
      if (this.activeCandidate) {
        e.preventDefault();
        console.log(`[InteractionSystem] Triggering interaction: ${this.activeCandidate.id} (${this.activeCandidate.type})`);
        
        // Execute the action (typically produces a command)
        if (this.activeCandidate.action) {
          this.activeCandidate.action(this.runtime);
        }
      }
    }
  }

  update(deltaTime) {
    const position = this.runtime.gameState.get('player.position');
    const rotationY = this.runtime.gameState.get('player.rotationY') || 0;
    const isMounted = this.runtime.gameState.get('player.isMounted') || false;

    if (!position) {
      this.activeCandidate = null;
      InteractionPrompt.clear();
      return;
    }

    const playerPos = {
      x: position.x ?? position[0] ?? 0,
      z: position.z ?? position[2] ?? 0,
    };

    const candidates = InteractableRegistry.getAll();
    const playerState = { isMounted };

    // Record interaction query telemetry
    import('../../performance/PerformanceMonitor.js').then((module) => {
      module.PerformanceMonitor.recordInteractionQuery();
    }).catch(() => {});

    // Select the best interactable candidate using the query algorithm
    const best = InteractionQuery.findBestCandidate(
      candidates, 
      playerPos, 
      rotationY, 
      playerState, 
      this.runtime
    );

    this.activeCandidate = best;

    if (best) {
      InteractionPrompt.set(best);
    } else {
      InteractionPrompt.clear();
    }
  }

  async destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    InteractionPrompt.clear();
  }
}

export default InteractionSystem;
