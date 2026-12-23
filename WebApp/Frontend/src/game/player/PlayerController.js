export class PlayerController {
  constructor(input, movement, mountState) {
    this.input = input;
    this.movement = movement;
    this.mountState = mountState;
  }

  process(deltaTime, currentState, placedObjects, runtime) {
    const intents = this.input.getIntents();
    const isMounted = this.mountState.isMounted();

    // 1. Calculate desired speed
    const isSprinting = intents.sprint;
    const speed = isMounted ? (isSprinting ? 12.0 : 7.5) : (isSprinting ? 8.5 : 6.0);

    // 2. Compute movement vector based on camera heading
    let moveX = 0;
    let moveZ = 0;

    if (intents.forward) { moveX += intents.cameraForward.x; moveZ += intents.cameraForward.z; }
    if (intents.backward) { moveX -= intents.cameraForward.x; moveZ -= intents.cameraForward.z; }
    if (intents.left) { moveX -= intents.cameraRight.x; moveZ -= intents.cameraRight.z; }
    if (intents.right) { moveX += intents.cameraRight.x; moveZ += intents.cameraRight.z; }

    const nextState = {
      position: { ...currentState.position },
      rotationY: currentState.rotationY,
      isMounted: isMounted,
      speed: 0
    };

    const moveLength = Math.hypot(moveX, moveZ);
    if (moveLength > 0) {
      moveX /= moveLength;
      moveZ /= moveLength;

      // Update actual speed
      nextState.speed = speed;

      // 3. Delegate to movement kinematics
      const result = this.movement.calculateNextPosition(
        currentState.position,
        moveX,
        moveZ,
        speed,
        deltaTime,
        placedObjects,
        isMounted,
        runtime
      );

      nextState.position = result.position;

      // Smooth rotation
      const targetRotation = Math.atan2(moveX, moveZ);
      let diff = targetRotation - currentState.rotationY;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      nextState.rotationY = currentState.rotationY + (diff * 10 * deltaTime);
    } else {
      // Keep stationary player continuously grounded on current terrain/mount height
      nextState.position.y = this.movement.resolveGroundY(
        nextState.position.x,
        nextState.position.z,
        isMounted
      );
    }

    return nextState;
  }
}
