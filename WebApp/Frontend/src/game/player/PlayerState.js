import { WORLD_COORDINATES } from '../../core/map/WorldCoordinateConfig.js';

export class PlayerState {
  constructor() {
    this.position = { ...WORLD_COORDINATES.VALENTINE.SPAWN };
    this.rotationY = 0;
    this.isMounted = false;
    this.speed = 0;
  }

  update(newState) {
    if (newState.position) this.position = { ...newState.position };
    if (newState.rotationY !== undefined) this.rotationY = newState.rotationY;
    if (newState.isMounted !== undefined) this.isMounted = newState.isMounted;
    if (newState.speed !== undefined) this.speed = newState.speed;
  }
}
