export const GameCommands = {
  // Intents (Request to perform an action)
  MOVE_PLAYER: 'MOVE_PLAYER',
  MOUNT_HORSE: 'MOUNT_HORSE',
  DISMOUNT_HORSE: 'DISMOUNT_HORSE',
  TOGGLE_MOUNT: 'TOGGLE_MOUNT',
  INTERACT: 'INTERACT',
  PLACE_OBJECT: 'PLACE_OBJECT',
  REMOVE_OBJECT: 'REMOVE_OBJECT',
  START_QUEST: 'START_QUEST',
  COMPLETE_OBJECTIVE: 'COMPLETE_OBJECTIVE',
  SET_WAYPOINT: 'SET_WAYPOINT'
};

export const validateCommand = (commandName) => {
  if (!Object.values(GameCommands).includes(commandName)) {
    console.warn(`[CommandBus] Unregistered Command Type: ${commandName}. Ensure it is defined in GameCommands.js.`);
    return false;
  }
  return true;
};
