/**
 * RadarState.js
 * Encapsulates settings, orientation mode, zoom settings, and player parameters.
 */

import RegionState from '../world/regions/RegionState.js';

export const RADAR_ZOOM_MODES = Object.freeze({
  CLOSE: 'CLOSE',
  NORMAL: 'NORMAL',
  FAR: 'FAR',
});

export const ROTATION_MODES = Object.freeze({
  HEADING_UP: 'HEADING_UP',
  NORTH_UP: 'NORTH_UP',
});

export const HUD_SIZE_PRESETS = Object.freeze({
  SMALL: 160,
  DEFAULT: 210,
  LARGE: 280,
});

class RadarStateClass {
  constructor() {
    this.minHudSizePx = 140;
    this.maxHudSizePx = 340;

    // Load saved settings from localStorage if available
    const savedSize = typeof window !== 'undefined' ? localStorage.getItem('rdr2_radar_hud_size_px') : null;
    this.hudSizePx = savedSize ? Math.max(this.minHudSizePx, Math.min(this.maxHudSizePx, parseInt(savedSize, 10))) : HUD_SIZE_PRESETS.DEFAULT;

    const savedRotation = typeof window !== 'undefined' ? localStorage.getItem('rdr2_radar_rotation_mode') : null;
    this.rotationMode = savedRotation === ROTATION_MODES.HEADING_UP ? ROTATION_MODES.HEADING_UP : ROTATION_MODES.NORTH_UP;

    this.zoomMode = RADAR_ZOOM_MODES.NORMAL;

    // Geographic viewport ranges
    this.MinimumWorldRange = 60;
    this.DefaultWorldRange = 160;
    this.MaximumWorldRange = 380;
    this.minZoomLimit = 40;
    this.maxZoomLimit = 500;

    // State parameters updated by systems
    this.playerPosition = { x: 0, y: 0, z: 0 };
    this.playerHeading = 0;
    this.smoothHeadingRad = 0;
    this.smoothRangeMeters = this.DefaultWorldRange;
    this.activeRegionName = 'Wilderness';
    this.activeBiome = 'countryside';
    this.waypoint = null;
    this.nextTurn = null;
    this.distanceToNextTurn = 0;
    this.remainingDistance = 0;
    this.routeStatus = 'NONE';

    // Subscribe to RegionState updates for active region name synchronization
    RegionState.subscribe(() => {
      this.activeRegionName = RegionState.currentRegion ? RegionState.currentRegion.name : 'Wilderness';
      this.activeBiome = RegionState.currentRegion ? RegionState.currentRegion.biome : 'countryside';
      this.notify();
    });

    // Visual styles
    this.colors = {
      hudBackground: '#1e293b', // Slate 800
      hudBorder: '#b45309', // Warm Amber/Brass
      playerCone: '#ef4444', // Red
      roadMain: 'rgba(255, 255, 255, 0.45)',
    };
    this.borderWidthPx = 6;

    this.listeners = new Set();
  }

  setHudSizePx(val) {
    this.hudSizePx = Math.max(this.minHudSizePx, Math.min(this.maxHudSizePx, val));
    if (typeof window !== 'undefined') {
      localStorage.setItem('rdr2_radar_hud_size_px', this.hudSizePx.toString());
    }
    this.notify();
  }

  setZoomMode(mode) {
    if (RADAR_ZOOM_MODES[mode]) {
      this.zoomMode = mode;
      this.notify();
    }
  }

  toggleRotationMode() {
    this.rotationMode = this.rotationMode === ROTATION_MODES.NORTH_UP ? ROTATION_MODES.HEADING_UP : ROTATION_MODES.NORTH_UP;
    if (typeof window !== 'undefined') {
      localStorage.setItem('rdr2_radar_rotation_mode', this.rotationMode);
    }
    this.notify();
    return this.rotationMode;
  }

  getTargetRangeMeters() {
    switch (this.zoomMode) {
      case RADAR_ZOOM_MODES.CLOSE: return this.MinimumWorldRange;
      case RADAR_ZOOM_MODES.FAR: return this.MaximumWorldRange;
      case RADAR_ZOOM_MODES.NORMAL:
      default: return this.DefaultWorldRange;
    }
  }

  subscribe(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  notify() {
    for (const cb of this.listeners) {
      cb();
    }
  }
}

if (typeof window !== 'undefined') {
  if (!window.__RadarState) {
    window.__RadarState = new RadarStateClass();
  }
}
export const RadarState = typeof window !== 'undefined' ? window.__RadarState : new RadarStateClass();
export default RadarState;
