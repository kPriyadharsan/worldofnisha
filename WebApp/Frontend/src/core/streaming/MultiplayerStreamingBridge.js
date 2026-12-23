/**
 * MultiplayerStreamingBridge.js
 * Requirements 1, 2, 8, 9, 12, 13, 14:
 * Multiplayer Streaming Source Bridge.
 * Automatically ingests local player and remote connected players as independent
 * streaming sources in the WorldStreamingManager.
 */

import WorldStreamingManager from './WorldStreamingManager.js';

class MultiplayerStreamingBridgeManager {
  constructor() {
    this.activeSourceIds = new Set();
  }

  /**
   * Sync connected players with WorldStreamingManager (Requirement 1 & 2)
   */
  syncMultiplayerSources(localPlayerPos, onlinePlayers = [], localMountId = null) {
    const currentFrameSourceIds = new Set();

    // 1. Update Local Player Source (Primary Source)
    const localId = 'local_player';
    currentFrameSourceIds.add(localId);

    const px = localPlayerPos?.x ?? localPlayerPos?.[0] ?? 0;
    const py = localPlayerPos?.y ?? localPlayerPos?.[1] ?? 0;
    const pz = localPlayerPos?.z ?? localPlayerPos?.[2] ?? 0;

    WorldStreamingManager.registerOrUpdateSource(localId, {
      position: { x: px, y: py, z: pz },
      isLocal: true,
      priority: 10, // Local player highest priority
      isMounted: !!localMountId,
      vehicleType: localMountId ? 'horse' : null,
    });

    // 2. Update Remote Players Sources (Requirement 1, 2, 8, 9)
    if (Array.isArray(onlinePlayers)) {
      for (const playerItem of onlinePlayers) {
        let remoteId = null;
        let remotePos = null;

        if (Array.isArray(playerItem)) {
          // Key-value tuple: [id, playerObj]
          remoteId = `remote_${playerItem[0]}`;
          remotePos = playerItem[1]?.position;
        } else if (playerItem && typeof playerItem === 'object') {
          remoteId = `remote_${playerItem.id || playerItem.socketId}`;
          remotePos = playerItem.position;
        }

        if (remoteId && remotePos) {
          currentFrameSourceIds.add(remoteId);
          const rx = remotePos.x ?? remotePos[0] ?? 0;
          const ry = remotePos.y ?? remotePos[1] ?? 0;
          const rz = remotePos.z ?? remotePos[2] ?? 0;

          WorldStreamingManager.registerOrUpdateSource(remoteId, {
            position: { x: rx, y: ry, z: rz },
            isLocal: false,
            priority: 8, // Remote players priority 8
            isMounted: !!playerItem.isMounted,
            vehicleType: playerItem.vehicleType || null,
          });
        }
      }
    }

    // 3. Prune Disconnected Sources
    for (const sourceId of this.activeSourceIds) {
      if (!currentFrameSourceIds.has(sourceId)) {
        WorldStreamingManager.removeSource(sourceId);
      }
    }

    this.activeSourceIds = currentFrameSourceIds;
  }
}

export const MultiplayerStreamingBridge = new MultiplayerStreamingBridgeManager();
export default MultiplayerStreamingBridge;
