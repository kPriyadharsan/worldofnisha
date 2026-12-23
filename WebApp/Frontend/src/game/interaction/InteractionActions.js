/**
 * InteractionActions.js
 * Contains predefined actions for different interactable types.
 * Generates and executes commands via the GameRuntime commandBus.
 */

import { GameCommands } from '../events/GameCommands.js';

export const InteractionActions = {
  /**
   * Triggers mount horse interaction.
   * @param {string} horseId 
   * @param {object} runtime 
   */
  mountHorse(horseId, runtime) {
    if (!runtime || !runtime.commandBus) return;
    runtime.commandBus.execute(GameCommands.TOGGLE_MOUNT, { horseId });
  },

  /**
   * Triggers general dialog interaction with NPC.
   * @param {string} npcId 
   * @param {object} runtime 
   */
  talkToNPC(npcId, runtime) {
    if (!runtime || !runtime.commandBus) return;
    runtime.commandBus.execute(GameCommands.INTERACT, { type: 'npc', id: npcId });
  },

  /**
   * Open shop interface.
   * @param {string} shopId 
   * @param {object} runtime 
   */
  openShop(shopId, runtime) {
    if (!runtime || !runtime.commandBus) return;
    runtime.commandBus.execute(GameCommands.INTERACT, { type: 'shop', id: shopId });
  }
};

export default InteractionActions;
