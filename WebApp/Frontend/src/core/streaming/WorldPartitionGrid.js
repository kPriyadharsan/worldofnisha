/**
 * WorldPartitionGrid.js
 * Central Spatial Partitioning Grid Architecture.
 * Extended with requirement matrix tracking, reference counting, and 8-stage state machine.
 */

import { CELL_STATES, CONTENT_TYPES } from './WorldStreamingTypes.js';
import WorldStreamingSettings from './WorldStreamingSettings.js';

export class WorldPartitionCell {
  constructor(cellX, cellZ) {
    this.cellX = cellX;
    this.cellZ = cellZ;
    this.key = `${cellX}_${cellZ}`;

    const size = WorldStreamingSettings.cellSize;
    this.minX = cellX * size;
    this.maxX = (cellX + 1) * size;
    this.minZ = cellZ * size;
    this.maxZ = (cellZ + 1) * size;

    this.centerX = this.minX + size / 2;
    this.centerZ = this.minZ + size / 2;

    // 8-Stage Streaming State Machine
    this.state = CELL_STATES.UNLOADED;
    this.targetState = CELL_STATES.UNLOADED;

    // Requirement Matrix & Requirement Tracking
    this.requiredByPlayers = new Map();  // playerId -> targetState
    this.requiredByMissions = new Set(); // missionId
    this.requiredByGameplay = false;
    this.inPredictiveRegion = false;
    this.isVisibleInFrustum = true;
    this.isNeededAsHLOD = true;

    // Locks & Pinning
    this.activeLocks = new Map();
    this.unloadGracePeriodExpiry = 0;
    this.priorityScore = 0;
    this.forwardDot = -1;

    // Categorized World Object Collections
    this.objects = new Map();
    for (const type of Object.values(CONTENT_TYPES)) {
      this.objects.set(type, []);
    }
    this.totalObjectCount = 0;
  }

  get requiredBySources() {
    return this.requiredByPlayers;
  }

  addSourceRequirement(sourceId, targetState) {
    this.addPlayerRequirement(sourceId, targetState);
  }

  /**
   * Reference count: Total active requirements holding this cell loaded
   */
  getRefCount() {
    let count = this.requiredByPlayers.size + this.requiredByMissions.size + this.activeLocks.size;
    if (this.requiredByGameplay) count++;
    return count;
  }

  isRequestedByAnySource() {
    return this.getRefCount() > 0;
  }

  canSafelyUnload() {
    const now = Date.now();
    return this.getRefCount() === 0 && !this.isLocked() && now >= this.unloadGracePeriodExpiry;
  }

  addPlayerRequirement(playerId, targetState) {
    this.requiredByPlayers.set(playerId, targetState);
  }

  removePlayerRequirement(playerId) {
    this.requiredByPlayers.delete(playerId);
  }

  addMissionRequirement(missionId) {
    this.requiredByMissions.add(missionId);
  }

  removeMissionRequirement(missionId) {
    this.requiredByMissions.delete(missionId);
  }

  lock(lockId, reason = 'GAMEPLAY_PIN') {
    this.activeLocks.set(lockId, { reason, timestamp: Date.now() });
  }

  addLock(lockId, reason = 'GAMEPLAY_PIN') {
    this.lock(lockId, reason);
  }

  unlock(lockId) {
    this.activeLocks.delete(lockId);
  }

  removeLock(lockId) {
    this.unlock(lockId);
  }

  isLocked() {
    return this.activeLocks.size > 0;
  }

  getCombinedTargetState() {
    if (this.isLocked() || this.requiredByMissions.size > 0) {
      return CELL_STATES.ACTIVE;
    }

    let highestStateRank = 0;
    const rankMap = {
      [CELL_STATES.UNLOADED]: 0,
      [CELL_STATES.PRELOADING]: 1,
      [CELL_STATES.LOADING]: 2,
      [CELL_STATES.LOADED]: 3,
      [CELL_STATES.ACTIVE]: 4,
    };

    for (const targetState of this.requiredByPlayers.values()) {
      const rank = rankMap[targetState] || 0;
      if (rank > highestStateRank) highestStateRank = rank;
    }

    if (this.inPredictiveRegion && highestStateRank < rankMap[CELL_STATES.PRELOADING]) {
      highestStateRank = rankMap[CELL_STATES.PRELOADING];
    }

    if (highestStateRank === 4) return CELL_STATES.ACTIVE;
    if (highestStateRank === 3) return CELL_STATES.LOADED;
    if (highestStateRank === 2) return CELL_STATES.LOADING;
    if (highestStateRank === 1) return CELL_STATES.PRELOADING;
    return CELL_STATES.UNLOADED;
  }

  addObject(obj) {
    const contentType = (obj.contentType || CONTENT_TYPES.PROPS).toUpperCase();
    let list = this.objects.get(contentType);
    if (!list) {
      list = [];
      this.objects.set(contentType, list);
    }
    list.push(obj);
    this.totalObjectCount++;

    if (contentType === CONTENT_TYPES.GAMEPLAY_OBJECTS || contentType === CONTENT_TYPES.SHOPS) {
      this.requiredByGameplay = true;
    }
  }

  getAllObjects() {
    const all = [];
    for (const list of this.objects.values()) {
      all.push(...list);
    }
    return all;
  }

  distanceToPoint(x, z) {
    const dx = this.centerX - x;
    const dz = this.centerZ - z;
    return Math.hypot(dx, dz);
  }

  boxDistanceToPoint(x, z) {
    const clampedX = Math.max(this.minX, Math.min(x, this.maxX));
    const clampedZ = Math.max(this.minZ, Math.min(z, this.maxZ));
    return Math.hypot(x - clampedX, z - clampedZ);
  }
}

class WorldPartitionGridSystem {
  constructor() {
    this.cells = new Map(); // key `${cellX}_${cellZ}` -> WorldPartitionCell
  }

  getCellKey(cellX, cellZ) {
    return `${cellX}_${cellZ}`;
  }

  worldToCellCoords(x, z) {
    const size = WorldStreamingSettings.cellSize;
    return {
      cellX: Math.floor(x / size),
      cellZ: Math.floor(z / size),
    };
  }

  getOrCreateCell(cellX, cellZ) {
    const key = this.getCellKey(cellX, cellZ);
    if (!this.cells.has(key)) {
      this.cells.set(key, new WorldPartitionCell(cellX, cellZ));
    }
    return this.cells.get(key);
  }

  registerObject(obj) {
    const x = obj.position?.[0] ?? obj.x ?? 0;
    const z = obj.position?.[2] ?? obj.z ?? 0;
    const cell = this.getCellAtWorld(x, z);
    cell.addObject(obj);
    return cell;
  }

  getCellAtWorld(x, z) {
    const { cellX, cellZ } = this.worldToCellCoords(x, z);
    return this.getOrCreateCell(cellX, cellZ);
  }

  getAllCells() {
    return Array.from(this.cells.values());
  }

  clear() {
    this.cells.clear();
  }
}

export const WorldPartitionGrid = new WorldPartitionGridSystem();
export default WorldPartitionGrid;
