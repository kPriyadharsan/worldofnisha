/**
 * RadarSettings.js
 * Centralized Settings System for RDR2 Open World Circular Radar HUD.
 * Supports:
 * - Intelligent Automatic Radar Zoom & Hysteresis Dampening (60m - 380m)
 * - M-key physical HUD size adjustment (140px - 340px) with storage persistence
 * - Mode 1 (HEADING_UP) vs Mode 2 (NORTH_UP) orientation modes
 */

export const RADAR_ZOOM_MODES = Object.freeze({
  CLOSE: 'CLOSE',   // MinimumWorldRange (60m)
  NORMAL: 'NORMAL', // DefaultWorldRange (160m)
  FAR: 'FAR',       // MaximumWorldRange (380m)
});

export const DETAIL_TIERS = Object.freeze({
  CLOSE: 'CLOSE',   // Small paths, dirt trails, minor props, individual building footprints
  MEDIUM: 'MEDIUM', // Main streets, rivers, settlements, major buildings
  FAR: 'FAR',       // Major highways, regional boundaries, towns, large terrain features
});

export const ROTATION_MODES = Object.freeze({
  HEADING_UP: 'HEADING_UP', // Radar rotates with player heading (Mode 1)
  NORTH_UP: 'NORTH_UP',     // North is always top (Mode 2)
});

export const HUD_SIZE_PRESETS = Object.freeze({
  SMALL: 160,
  DEFAULT: 210,
  LARGE: 280,
});

class RadarSettingsSystem {
  constructor() {
    // Physical HUD Size & Clamped Limits
    this.minHudSizePx = 140;
    this.maxHudSizePx = 340;

    // Load saved size preference from localStorage
    const savedSize = typeof window !== 'undefined' ? localStorage.getItem('rdr2_radar_hud_size_px') : null;
    this.hudSizePx = savedSize ? Math.max(this.minHudSizePx, Math.min(this.maxHudSizePx, parseInt(savedSize, 10))) : HUD_SIZE_PRESETS.DEFAULT;

    this.position = { top: 24, left: 24 }; // Top-Left Screen Offset (pixels)
    this.borderWidthPx = 6;

    // Rotation & Orientation Mode (NORTH_UP: Fixed Geographically Aligned Map, Rotating Player Arrow)
    this.rotationMode = ROTATION_MODES.NORTH_UP;
    this.rotationLerpSpeed = 8.0;

    // Intelligent Automatic Radar Zoom (Requirements 1-8)
    this.enableAutoZoom = true;
    this.autoZoomOverrideDelayMs = 8000;

    // Configurable World Viewing Ranges (Meters) - DECOUPLED FROM PHYSICAL HUD SIZE
    this.MinimumWorldRange = 60;   // CLOSE mode
    this.DefaultWorldRange = 160;  // NORMAL mode
    this.MaximumWorldRange = 380;  // FAR mode

    // Clamped Limits & Interpolation Speed
    this.minZoomLimit = 40;
    this.maxZoomLimit = 500;
    this.zoomLerpSpeed = 6.0;

    this.zoomRanges = {
      [RADAR_ZOOM_MODES.CLOSE]: this.MinimumWorldRange,
      [RADAR_ZOOM_MODES.NORMAL]: this.DefaultWorldRange,
      [RADAR_ZOOM_MODES.FAR]: this.MaximumWorldRange,
    };
    this.currentZoomMode = RADAR_ZOOM_MODES.NORMAL;

    // Feature Visibility Toggles
    this.showTerrainContours = true;
    this.showWaterways = true;
    this.showRoads = true;
    this.showBuildings = true;
    this.showLandmarks = true;
    this.showRemotePlayers = true;
    this.showNPCs = true;
    this.showVehicles = true;
    this.showWaypoints = true;

    // Theme Colors (RDR2 Frontier Palette)
    this.colors = {
      hudBorder: '#b45309',        // Brass/Gold Outer Ring
      hudBackground: '#0f172a',    // Dark Navy Slate Viewport
      hudInnerRing: '#334155',
      compassText: '#f8fafc',      // White N / S / E / W
      terrainContour: '#1e293b',
      water: '#0284c7',            // River Blue
      roadMain: '#d97706',         // Mud Trail Ochre
      roadSecondary: '#78350f',
      building: '#475569',
      playerCone: '#ef4444',       // Crimson Red Player Arrow
      remotePlayer: '#a855f7',     // Purple Remote Player
      horse: '#b45309',
      npc: '#22c55e',              // Green Friendly / Civilian
      enemy: '#dc2626',            // Dark Red Enemy
      shop: '#f59e0b',             // Amber Shop Marker
      waypoint: '#38bdf8',         // Sky Blue Waypoint
    };

    this.listeners = new Set();
  }

  setHudSizePx(sizePx) {
    const clampedSize = Math.max(this.minHudSizePx, Math.min(this.maxHudSizePx, Math.round(sizePx)));
    if (this.hudSizePx !== clampedSize) {
      this.hudSizePx = clampedSize;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('rdr2_radar_hud_size_px', clampedSize.toString());
        } catch (err) {
          console.warn('Could not save radar size preference:', err);
        }
      }
      this.notifyListeners();
    }
  }

  getTargetRangeMeters() {
    return this.zoomRanges[this.currentZoomMode] || this.DefaultWorldRange;
  }

  setZoomMode(mode) {
    if (this.zoomRanges[mode]) {
      this.currentZoomMode = mode;
      this.notifyListeners();
    }
  }

  setRotationMode(mode) {
    if (ROTATION_MODES[mode]) {
      this.rotationMode = mode;
      this.notifyListeners();
    }
  }

  toggleRotationMode() {
    this.rotationMode =
      this.rotationMode === ROTATION_MODES.HEADING_UP
        ? ROTATION_MODES.NORTH_UP
        : ROTATION_MODES.HEADING_UP;
    this.notifyListeners();
    return this.rotationMode;
  }

  configure(newSettings = {}) {
    if (newSettings.hudSizePx) this.setHudSizePx(newSettings.hudSizePx);
    if (newSettings.currentZoomMode) this.currentZoomMode = newSettings.currentZoomMode;
    if (newSettings.rotationMode) this.rotationMode = newSettings.rotationMode;
    if (newSettings.enableAutoZoom !== undefined) this.enableAutoZoom = newSettings.enableAutoZoom;
    if (newSettings.rotationLerpSpeed) this.rotationLerpSpeed = newSettings.rotationLerpSpeed;
    if (newSettings.MinimumWorldRange) this.MinimumWorldRange = newSettings.MinimumWorldRange;
    if (newSettings.DefaultWorldRange) this.DefaultWorldRange = newSettings.DefaultWorldRange;
    if (newSettings.MaximumWorldRange) this.MaximumWorldRange = newSettings.MaximumWorldRange;
    if (newSettings.colors) this.colors = { ...this.colors, ...newSettings.colors };
    this.notifyListeners();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener(this);
      } catch (err) {
        console.error('Error in RadarSettings listener:', err);
      }
    }
  }
}

export const RadarSettings = new RadarSettingsSystem();
export default RadarSettings;
