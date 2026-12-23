import { validateCommand } from './GameCommands.js';

export class CommandBus {
  constructor() {
    this.handlers = new Map();
  }

  /**
   * Register a handler for a specific command.
   * 1:1 Routing only. A command cannot have multiple handlers.
   */
  register(commandName, handler) {
    if (!validateCommand(commandName)) return;

    if (this.handlers.has(commandName)) {
      throw new Error(`[CommandBus] A handler is already registered for command: ${commandName}. Only 1:1 routing is allowed.`);
    }

    this.handlers.set(commandName, handler);
  }

  unregister(commandName) {
    this.handlers.delete(commandName);
  }

  /**
   * Execute a command with an optional payload.
   */
  execute(commandName, payload = {}) {
    if (!validateCommand(commandName)) {
      throw new Error(`[CommandBus] Unknown command: ${commandName}`);
    }

    const handler = this.handlers.get(commandName);
    if (!handler) {
      console.warn(`[CommandBus] No handler registered for command: ${commandName}`);
      return false; // Or throw depending on strictness
    }

    try {
      handler(payload);
      return true;
    } catch (e) {
      console.error(`[CommandBus] Error executing command ${commandName}:`, e);
      throw e;
    }
  }

  clear() {
    this.handlers.clear();
  }
}
