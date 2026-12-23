export const createTransform = (x = 0, y = 0, z = 0, rotationY = 0, scale = 1) => {
  return {
    position: { x, y, z },
    rotation: rotationY, // simplified 1D rotation for this engine mostly
    scale: scale
  };
};

// Component factories can be added here
export const createInteractableComponent = (range = 2.0, actionName = "Interact") => {
  return {
    range,
    actionName
  };
};
