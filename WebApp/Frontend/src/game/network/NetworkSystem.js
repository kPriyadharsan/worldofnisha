import { io } from 'socket.io-client';
import { GAME_CONFIG } from '../../utils/constants';
import { GameEvents } from '../events/GameEvents';

export default class NetworkSystem {
  constructor() {
    this.name = 'NetworkSystem';
    this.priority = 10; // Runs early
    this.socket = null;
    this.roomId = GAME_CONFIG.DEFAULT_ROOM;
    
    // Throttling for sending updates
    this.lastSyncTime = 0;
    this.syncInterval = 100; // 10 ticks per second max

    // Internal cache of known remote players to track delta sync
    this.remotePlayers = new Set();
  }

  async init(runtime) {
    this.runtime = runtime;

    // Connect to Backend
    console.log(`[NetworkSystem] Connecting to server: ${GAME_CONFIG.SERVER_URL}`);
    this.socket = io(GAME_CONFIG.SERVER_URL, {
      autoConnect: true,
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('[NetworkSystem] Connected to server with ID:', this.socket.id);
      this.runtime.gameState.set('network.connected', true);
      this.runtime.gameState.set('network.socketId', this.socket.id);
      
      this.socket.emit('joinRoom', this.roomId);
    });

    this.socket.on('disconnect', () => {
      console.log('[NetworkSystem] Disconnected from server');
      this.runtime.gameState.set('network.connected', false);
      
      // Cleanup all tracked remote players
      for (const playerId of this.remotePlayers) {
        this.runtime.entityRegistry.remove(playerId);
      }
      this.remotePlayers.clear();
    });

    this.socket.on('roomState', (roomState) => {
      const players = roomState.players || {};
      for (const [id, data] of Object.entries(players)) {
        if (id === this.socket.id) continue;
        this.handlePlayerJoined(data);
      }
    });

    this.socket.on('playerJoined', (playerData) => {
      if (playerData.id === this.socket.id) return;
      this.handlePlayerJoined(playerData);
    });

    this.socket.on('playerLeft', (playerId) => {
      this.handlePlayerLeft(playerId);
    });

    this.socket.on('playersUpdate', (playersData) => {
      for (const [id, data] of Object.entries(playersData)) {
        if (id === this.socket.id) continue;
        if (!this.remotePlayers.has(id)) {
          this.handlePlayerJoined(data);
        } else {
          // Update entity transform
          const entity = this.runtime.entityRegistry.get(id);
          if (entity && data.position) {
            entity.position = { x: data.position[0], y: data.position[1], z: data.position[2] };
          }
        }
      }
    });
  }

  handlePlayerJoined(playerData) {
    if (this.remotePlayers.has(playerData.id)) return;
    this.remotePlayers.add(playerData.id);

    const pos = playerData.position || [0, 0, 0];
    const color = playerData.color || '#ffffff';

    // Register into the EntityRegistry so RenderWorld handles it natively!
    this.runtime.entityRegistry.create({
      id: playerData.id,
      type: 'remote_player',
      name: `Player_${playerData.id.slice(0, 4)}`,
      position: { x: pos[0], y: pos[1], z: pos[2] },
      components: {
        isRemotePlayer: true,
        renderColor: color
      }
    });
  }

  handlePlayerLeft(playerId) {
    if (this.remotePlayers.has(playerId)) {
      this.remotePlayers.delete(playerId);
      this.runtime.entityRegistry.remove(playerId);
    }
  }

  update(deltaTime) {
    if (!this.socket || !this.socket.connected) return;

    const now = performance.now();
    if (now - this.lastSyncTime > this.syncInterval) {
      this.lastSyncTime = now;
      
      const localPos = this.runtime.gameState.get('player.position');
      if (localPos) {
        // Broadcast local position array to socket
        this.socket.emit('move', [localPos.x, localPos.y, localPos.z]);
      }
    }
  }

  async destroy() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}
