export class PlayerInput {
  constructor() {
    this.intents = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      toggleMount: false,
      cameraForward: { x: 0, z: 1 },
      cameraRight: { x: 1, z: 0 }
    };
  }

  updateIntents(newIntents) {
    Object.assign(this.intents, newIntents);
  }

  getIntents() {
    return this.intents;
  }
}
