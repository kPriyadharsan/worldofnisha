/**
 * RadarRenderModel.js
 * Caches frame-ready projection data and draws directly onto the HUD canvas.
 * Eliminates React state re-render triggers at 60 FPS.
 */

import RadarState, { ROTATION_MODES } from './RadarState.js';

export class RadarRenderModelClass {
  constructor() {
    this.roads = [];          // [{ x, y }] projected road nodes
    this.regions = [];        // [{ name, minX, maxX, minZ, maxZ, bounds: { p1, p2 } }]
    this.processedBlips = []; // sorted, clustered, faded blips
    this.searchAreas = [];    // [{ x, y, radiusPx, color }]
    this.route = [];          // [{ x1, y1, x2, y2 }] projected route segments
    this.compassAngleN = 0;   // rotating compass indicators
  }

  /**
   * Caches a frame's worth of projected geometry and indicators
   */
  update(roads, regions, processedBlips, searchAreas, route = []) {
    this.roads = roads;
    this.regions = regions;
    this.processedBlips = processedBlips;
    this.searchAreas = searchAreas;
    this.route = route;
  }

  /**
   * Renders the cached layout directly to canvas 2D context
   */
  draw(ctx, hudMode = 'REGULAR', isAdjustMode = false) {
    if (hudMode === 'OFF') return;

    const size = RadarState.hudSizePx;
    const centerPx = size / 2;
    const radius = centerPx - 4;
    const currentRangeMeters = RadarState.smoothRangeMeters;
    const smoothHeadingRad = RadarState.smoothHeadingRad;

    ctx.clearRect(0, 0, size, size);

    // 1. Stage 1: Circular Viewport Clipping Mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerPx, centerPx, radius, 0, Math.PI * 2);
    ctx.clip();

    // Fill dark background
    ctx.fillStyle = RadarState.colors.hudBackground;
    ctx.fillRect(0, 0, size, size);

    if (hudMode !== 'COMPASS') {

      // 3. Stage 3: Search Area Circular Projections
      for (const sa of this.searchAreas) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sa.x, sa.y, sa.radiusPx, 0, Math.PI * 2);
        ctx.fillStyle = sa.color || 'rgba(234, 179, 8, 0.25)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#eab308';
        ctx.setLineDash([6, 3]);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Stage 4: Connected Roads (Authentic Navigation Path rendering)
      if (this.roads.length > 0) {
        ctx.save();
        const tier = RadarState.zoomMode;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const road of this.roads) {
          ctx.beginPath();
          ctx.moveTo(road.x1, road.y1);
          ctx.lineTo(road.x2, road.y2);

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; // Clean white lines
          ctx.lineWidth = tier === 'CLOSE' ? 5.5 : tier === 'NORMAL' ? 4.0 : 2.5;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4.5. Stage 4.5: Snapped Navigation GPS Route
      if (this.route && this.route.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 5.0;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'; // Glowing Gold Yellow
        ctx.shadowColor = 'rgba(251, 191, 36, 0.95)';
        ctx.shadowBlur = 8;

        for (const seg of this.route) {
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Stage 5: In-bounds Blips (not clamped to edge)
      for (const blip of this.processedBlips) {
        if (blip.isClampedToEdge || blip.alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = blip.alpha;

        if (blip.category === 'WAYPOINT') {
          // Straight line fallback only if no snapped route is active
          if (!this.route || this.route.length === 0) {
            ctx.beginPath();
            ctx.moveTo(centerPx, centerPx);
            ctx.lineTo(blip.radarX, blip.radarY);
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = '#fbbf24';
            ctx.shadowColor = 'rgba(251, 191, 36, 0.95)';
            ctx.shadowBlur = 8;
            ctx.stroke();
          }

          // Waypoint Diamond Marker
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(blip.radarX, blip.radarY, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (blip.category === 'MULTIPLAYER_PLAYER') {
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(blip.radarX, blip.radarY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          if (blip.label) {
            ctx.font = 'bold 9px sans-serif';
            ctx.fillStyle = '#c084fc';
            ctx.textAlign = 'center';
            ctx.fillText(blip.label, blip.radarX, blip.radarY - 7);
          }
        } else if (blip.category === 'CRITICAL_THREAT' || blip.category === 'ENEMY') {
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(blip.radarX, blip.radarY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (blip.category === 'SHOP') {
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(blip.radarX, blip.radarY, blip.size / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          // Generic Landmarks
          ctx.fillStyle = blip.color || '#94a3b8';
          ctx.beginPath();
          ctx.arc(blip.radarX, blip.radarY, blip.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Cluster Badge Count
        if (blip.clusterCount > 1) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`+${blip.clusterCount - 1}`, blip.radarX + 7, blip.radarY - 5);
        }

        ctx.restore();
      }
    }

    ctx.restore(); // Restore circular clip

    // 6. Stage 6: Rim Clamped Edge Indicators (Zero text clutter)
    if (hudMode !== 'COMPASS') {
      for (const blip of this.processedBlips) {
        if (!blip.isClampedToEdge || blip.alpha <= 0.01) continue;
        if (blip.category !== 'WAYPOINT' && blip.category !== 'MULTIPLAYER_PLAYER') continue;

        ctx.save();
        ctx.translate(blip.radarX, blip.radarY);

        if (blip.category === 'WAYPOINT') {
          // Yellow Diamond indicator on edge
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(6, 0);
          ctx.lineTo(0, 6);
          ctx.lineTo(-6, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (blip.category === 'MULTIPLAYER_PLAYER') {
          // Purple circle indicator on edge
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    // 7. Stage 7: Centered Player Indicator Arrow
    ctx.save();
    ctx.translate(centerPx, centerPx);
    ctx.rotate(smoothHeadingRad);

    ctx.fillStyle = RadarState.colors.playerCone;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 4);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // 8. Stage 8: Brass Ring Border
    ctx.save();
    ctx.strokeStyle = isAdjustMode ? '#fbbf24' : RadarState.colors.hudBorder;
    ctx.lineWidth = isAdjustMode ? RadarState.borderWidthPx + 2 : RadarState.borderWidthPx;
    ctx.beginPath();
    ctx.arc(centerPx, centerPx, radius + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(centerPx, centerPx, radius - 1, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating Compass Point Markings
    const compassRadius = radius - 10;
    const compassAngles = [
      { label: 'N', angle: -Math.PI / 2, color: '#ef4444' },
      { label: 'E', angle: 0, color: '#f8fafc' },
      { label: 'S', angle: Math.PI / 2, color: '#f8fafc' },
      { label: 'W', angle: Math.PI, color: '#f8fafc' },
    ];

    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const pt of compassAngles) {
      let effAngle = pt.angle;
      if (RadarState.rotationMode === ROTATION_MODES.HEADING_UP) {
        effAngle -= smoothHeadingRad;
      }

      const cx = centerPx + Math.cos(effAngle) * compassRadius;
      const cy = centerPx + Math.sin(effAngle) * compassRadius;

      ctx.fillStyle = pt.color;
      ctx.fillText(pt.label, cx, cy);
    }
    ctx.restore();
  }
}

if (typeof window !== 'undefined') {
  if (!window.__RadarRenderModel) {
    window.__RadarRenderModel = new RadarRenderModelClass();
  }
}
export const RadarRenderModel = typeof window !== 'undefined' ? window.__RadarRenderModel : new RadarRenderModelClass();
export default RadarRenderModel;
