/**
 * InteractionQuery.js
 * Performs spatial queries, filters by range and condition, and ranks interactable candidates.
 */

export class InteractionQuery {
  /**
   * Ranks interactable candidates based on proximity, priority, and player heading alignment.
   * Heuristic: score = priority / (distance * (2.0 - dotProduct))
   * @param {Array} candidates 
   * @param {object} playerPos - { x, z }
   * @param {number} playerRotationY - Player view heading yaw (radians)
   * @param {object} playerState 
   * @param {object} runtime 
   */
  static findBestCandidate(candidates, playerPos, playerRotationY, playerState = {}, runtime = null) {
    let bestCandidate = null;
    let highestScore = -Infinity;

    // Player forward vector (looks along -Z at rotation 0)
    const forwardX = Math.sin(playerRotationY);
    const forwardZ = -Math.cos(playerRotationY);

    for (const c of candidates) {
      const dx = c.position.x - playerPos.x;
      const dz = c.position.z - playerPos.z;
      const distance = Math.hypot(dx, dz);

      // Out of interaction radius
      if (distance > c.interactionRadius) continue;

      // Pre-requisite condition evaluation
      if (c.condition && !c.condition(playerState, runtime)) continue;

      // Calculate dot product alignment
      let dot = 1.0;
      if (distance > 0.01) {
        const dirX = dx / distance;
        const dirZ = dz / distance;
        dot = forwardX * dirX + forwardZ * dirZ;
      }

      // Weight score calculation
      const score = c.priority / (distance * (2.0 - dot));

      if (score > highestScore) {
        highestScore = score;
        bestCandidate = c;
      }
    }

    return bestCandidate;
  }
}

export default InteractionQuery;
