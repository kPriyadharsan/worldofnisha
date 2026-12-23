// Game config and constants

export const GAME_CONFIG = {
  SERVER_URL: import.meta.env.VITE_SERVER_URL || 'http://localhost:5000',
  DEFAULT_ROOM: 'lobby',
  WORLD_SIZE: 50,
  TICK_RATE: 20, // Network ticks per second (50ms)
};
