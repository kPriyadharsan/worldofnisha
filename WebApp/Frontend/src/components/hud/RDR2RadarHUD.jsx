/**
 * RDR2RadarHUD.jsx
 * Refactored presentation layer for the RDR2 Circular Minimap Radar HUD.
 * Consumes the clean presentation structures in RadarState and RadarRenderModel.
 * Features 0 React state updates during the core draw loop (60 FPS).
 */

import React, { useRef, useEffect, useState } from 'react';
import RadarState, { RADAR_ZOOM_MODES, ROTATION_MODES, HUD_SIZE_PRESETS } from '../../radar/RadarState.js';
import RadarRenderModel from '../../radar/RadarRenderModel.js';
import RadarZoomSystem from '../../radar/RadarZoomSystem.js';

export default function RDR2RadarHUD() {
  const canvasRef = useRef(null);
  const regionTextRef = useRef(null);
  const biomeTextRef = useRef(null);
  const guidanceTextRef = useRef(null);
  const [showDebug, setShowDebug] = useState(false);
  const [hudMode, setHudMode] = useState('REGULAR'); // REGULAR | EXPANDED | COMPASS | OFF
  const [isAdjustMode, setIsAdjustMode] = useState(false);
  const [settings, setSettings] = useState({
    hudSizePx: RadarState.hudSizePx,
    zoomMode: RadarState.zoomMode,
    rotationMode: RadarState.rotationMode,
  });

  // Subscribe to RadarState changes (physical resizing / mode toggling)
  useEffect(() => {
    const unsubscribe = RadarState.subscribe(() => {
      setSettings({
        hudSizePx: RadarState.hudSizePx,
        zoomMode: RadarState.zoomMode,
        rotationMode: RadarState.rotationMode,
      });
    });
    return unsubscribe;
  }, []);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['input', 'textarea'].includes(e.target.tagName.toLowerCase())) return;

      if (e.key === 'F3') {
        e.preventDefault();
        setShowDebug((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 'm') {
        if (e.repeat) return;
        setHudMode((prev) => {
          if (prev === 'REGULAR') {
            RadarState.setZoomMode(RADAR_ZOOM_MODES.FAR);
            return 'EXPANDED';
          }
          if (prev === 'EXPANDED') {
            RadarState.setZoomMode(RADAR_ZOOM_MODES.CLOSE);
            return 'COMPASS';
          }
          if (prev === 'COMPASS') return 'OFF';
          RadarState.setZoomMode(RADAR_ZOOM_MODES.NORMAL);
          return 'REGULAR';
        });
      } else if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.altKey) {
        setIsAdjustMode((prev) => !prev);
      } else if (e.key === 'Escape' && isAdjustMode) {
        setIsAdjustMode(false);
      } else if (e.key.toLowerCase() === 'o' && !e.ctrlKey && !e.altKey) {
        const nextMode = RadarState.toggleRotationMode();
        console.log(`[RDR2RadarHUD 2.0] Orientation Mode: ${nextMode}`);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdjustMode]);

  // Main 60 FPS drawing loop
  useEffect(() => {
    if (hudMode === 'OFF') return;

    let animationFrameId;

    const render = () => {
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        RadarRenderModel.draw(ctx, hudMode, isAdjustMode);
      }
      if (regionTextRef.current) {
        regionTextRef.current.innerText = RadarState.activeRegionName || 'Wilderness';
      }
      if (biomeTextRef.current) {
        biomeTextRef.current.innerText = (RadarState.activeBiome || 'countryside').toUpperCase();
      }
      if (guidanceTextRef.current) {
        if (RadarState.routeStatus === 'ACTIVE' && RadarState.nextTurn) {
          const dist = Math.round(RadarState.distanceToNextTurn);
          let dir = 'CONTINUE STRAIGHT';
          if (RadarState.nextTurn === 'LEFT') dir = 'TURN LEFT';
          else if (RadarState.nextTurn === 'RIGHT') dir = 'TURN RIGHT';
          else if (RadarState.nextTurn === 'SLIGHT_LEFT') dir = 'SLIGHT LEFT';
          else if (RadarState.nextTurn === 'SLIGHT_RIGHT') dir = 'SLIGHT RIGHT';
          else if (RadarState.nextTurn === 'DESTINATION') dir = 'ARRIVING AT DESTINATION';
          
          guidanceTextRef.current.innerText = dir === 'ARRIVING AT DESTINATION' ? dir : `${dir} IN ${dist}m`;
          guidanceTextRef.current.style.display = 'flex';
        } else if (RadarState.routeStatus === 'OFF_ROUTE') {
          guidanceTextRef.current.innerText = 'OFF ROUTE - RE-ROUTING...';
          guidanceTextRef.current.style.display = 'flex';
        } else {
          guidanceTextRef.current.style.display = 'none';
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [hudMode, isAdjustMode]);

  const toggleZoom = () => {
    if (isAdjustMode) return;
    RadarZoomSystem.triggerManualOverride(8000);
    const modes = [RADAR_ZOOM_MODES.CLOSE, RADAR_ZOOM_MODES.NORMAL, RADAR_ZOOM_MODES.FAR];
    const currentIndex = modes.indexOf(settings.zoomMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    RadarState.setZoomMode(nextMode);
  };

  const handleDoubleClick = () => {
    if (isAdjustMode) return;
    const nextMode = RadarState.toggleRotationMode();
    console.log(`[RDR2RadarHUD 2.0] Double clicked: Orientation Mode = ${nextMode}`);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    if (isAdjustMode || e.altKey) {
      const deltaSize = e.deltaY > 0 ? -15 : 15;
      RadarState.setHudSizePx(RadarState.hudSizePx + deltaSize);
      return;
    }

    RadarZoomSystem.triggerManualOverride(8000);
    const delta = e.deltaY > 0 ? 30 : -30;
    const newTarget = Math.max(
      RadarState.minZoomLimit,
      Math.min(RadarState.maxZoomLimit, RadarState.smoothRangeMeters + delta)
    );

    if (newTarget <= 100) RadarState.setZoomMode(RADAR_ZOOM_MODES.CLOSE);
    else if (newTarget <= 220) RadarState.setZoomMode(RADAR_ZOOM_MODES.NORMAL);
    else RadarState.setZoomMode(RADAR_ZOOM_MODES.FAR);
  };

  if (hudMode === 'OFF') return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '24px',
        left: '24px',
        zIndex: 9000,
        pointerEvents: 'auto',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '8px',
      }}
    >
      {/* Physical Size adjustment banner */}
      {isAdjustMode && (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.92)',
            backdropFilter: 'blur(8px)',
            border: '1px solid #f59e0b',
            borderRadius: '6px',
            padding: '8px 12px',
            color: '#f8fafc',
            fontSize: '11px',
            fontFamily: 'sans-serif',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.7)',
          }}
        >
          <div style={{ color: '#f59e0b', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
            <span>RADAR SIZE ADJUSTMENT MODE</span>
            <span style={{ color: '#94a3b8', fontSize: '10px' }}>(M to Exit)</span>
          </div>
          <div style={{ color: '#cbd5e1', fontSize: '10px' }}>
            Size: <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>{settings.hudSizePx}px</span> | Wheel: Scale Size
          </div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
            <button
              onClick={() => RadarState.setHudSizePx(HUD_SIZE_PRESETS.SMALL)}
              style={{
                background: settings.hudSizePx === HUD_SIZE_PRESETS.SMALL ? '#f59e0b' : 'rgba(51, 65, 85, 0.8)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                padding: '3px 8px',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Small (160px)
            </button>
            <button
              onClick={() => RadarState.setHudSizePx(HUD_SIZE_PRESETS.DEFAULT)}
              style={{
                background: settings.hudSizePx === HUD_SIZE_PRESETS.DEFAULT ? '#f59e0b' : 'rgba(51, 65, 85, 0.8)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                padding: '3px 8px',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Default (210px)
            </button>
            <button
              onClick={() => RadarState.setHudSizePx(HUD_SIZE_PRESETS.LARGE)}
              style={{
                background: settings.hudSizePx === HUD_SIZE_PRESETS.LARGE ? '#f59e0b' : 'rgba(51, 65, 85, 0.8)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                padding: '3px 8px',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Large (280px)
            </button>
          </div>
        </div>
      )}

      {/* Debug Panel */}
      {showDebug && (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.90)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(217, 119, 6, 0.6)',
            borderRadius: '6px',
            padding: '8px 12px',
            color: '#f8fafc',
            fontSize: '11px',
            fontFamily: 'monospace',
            minWidth: '220px',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ color: '#d97706', fontWeight: 'bold', marginBottom: '4px' }}>
            STREAMING & RADAR TELEMETRY (F3)
          </div>
          <div>Current Region: <span style={{ color: '#38bdf8' }}>{RadarState.activeRegionName}</span></div>
          <div>Radar Range: <span style={{ color: '#fbbf24' }}>{Math.round(RadarState.smoothRangeMeters)}m</span></div>
          <div>HUD Diameter: <span style={{ color: '#f59e0b' }}>{settings.hudSizePx}px</span></div>
          <div>Orientation: <span style={{ color: '#38bdf8' }}>{settings.rotationMode}</span> (Key: 'O')</div>
        </div>
      )}

      {/* Turn-by-Turn Navigation Guidance Prompt Banner */}
      <div
        ref={guidanceTextRef}
        style={{
          width: `${settings.hudSizePx}px`,
          background: 'rgba(185, 28, 28, 0.88)', // Crimson Red Guidance Background
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(251, 191, 36, 0.7)', // Gold Border
          borderRadius: '6px',
          padding: '4px 8px',
          display: 'none', // Managed dynamically by drawing loop
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.6)',
          boxSizing: 'border-box',
          marginBottom: '8px',
          color: '#ffffff',
          fontFamily: 'monospace',
          fontSize: '10px',
          fontWeight: 'bold',
          letterSpacing: '0.5px'
        }}
      />

      {/* Canvas Wrap */}
      <div
        style={{
          width: `${settings.hudSizePx}px`,
          height: `${settings.hudSizePx}px`,
          position: 'relative',
          transition: 'width 0.15s ease-out, height 0.15s ease-out',
        }}
      >
        <canvas
          ref={canvasRef}
          width={settings.hudSizePx}
          height={settings.hudSizePx}
          onClick={toggleZoom}
          onDoubleClick={handleDoubleClick}
          onWheel={handleWheel}
          style={{
            width: '100%',
            height: '100%',
            cursor: 'pointer',
            filter: isAdjustMode ? 'drop-shadow(0 0 12px rgba(245, 158, 11, 0.8))' : 'drop-shadow(0 8px 20px rgba(0, 0, 0, 0.65))',
          }}
        />
      </div>

      {/* Authentic Region Banner */}
      <div
        style={{
          width: `${settings.hudSizePx}px`,
          background: 'rgba(15, 23, 42, 0.88)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(217, 119, 6, 0.6)',
          borderRadius: '6px',
          padding: '4px 8px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.6)',
          boxSizing: 'border-box',
        }}
      >
        <span
          ref={regionTextRef}
          style={{ color: '#fbbf24', fontSize: '11px', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}
        >
          {RadarState.activeRegionName}
        </span>
        <span
          ref={biomeTextRef}
          style={{ color: '#94a3b8', fontSize: '9px', fontWeight: '600', textTransform: 'uppercase' }}
        >
          {(RadarState.activeBiome || 'countryside').toUpperCase()}
        </span>
      </div>
    </div>
  );
}

/**
 * Renders high-quality vector map symbol badges for different landmark types.
 * Scales the drawings based on the current map zoom level.
 */
export function drawMapIconSymbol(ctx, x, z, iconType, zoom) {
  ctx.save();
  ctx.translate(x, z);

  const radius = 10 / zoom;
  const size = 12 / zoom; // size of the symbol inside

  // Draw background badge circle
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#fafaf9';
  ctx.shadowColor = 'rgba(69, 26, 3, 0.15)';
  ctx.shadowBlur = 4 / zoom;
  ctx.fill();

  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.5 / zoom;
  ctx.stroke();

  // Draw icon symbol
  ctx.beginPath();
  ctx.strokeStyle = '#451a03';
  ctx.fillStyle = '#451a03';
  ctx.lineWidth = 1.5 / zoom;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const half = size / 2;
  const qtr = size / 4;

  switch (iconType) {
    case 'BRIDGE': {
      // Parallel curved lines representing a bridge
      ctx.moveTo(-half, -qtr);
      ctx.quadraticCurveTo(0, -half, half, -qtr);
      ctx.moveTo(-half, qtr);
      ctx.quadraticCurveTo(0, 0, half, qtr);
      ctx.stroke();
      break;
    }
    case 'BANK': {
      // Temple-like bank icon with columns
      // Pediment (triangle)
      ctx.beginPath();
      ctx.moveTo(-half, -qtr);
      ctx.lineTo(0, -half);
      ctx.lineTo(half, -qtr);
      ctx.closePath();
      ctx.fill();
      // Base
      ctx.fillRect(-half, qtr, size, qtr);
      // 3 Columns
      ctx.fillRect(-half + 1 / zoom, -qtr, 2 / zoom, half);
      ctx.fillRect(-1 / zoom, -qtr, 2 / zoom, half);
      ctx.fillRect(half - 3 / zoom, -qtr, 2 / zoom, half);
      break;
    }
    case 'SALOON': {
      // Saloon doors or a beer mug (beer mug)
      ctx.strokeRect(-half + 1 / zoom, -half + 2 / zoom, size - 3 / zoom, size - 3 / zoom);
      // Handle
      ctx.moveTo(half - 2 / zoom, -qtr);
      ctx.lineTo(half + 1 / zoom, -qtr);
      ctx.lineTo(half + 1 / zoom, qtr);
      ctx.lineTo(half - 2 / zoom, qtr);
      ctx.stroke();
      // Froth/top
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(-qtr, -half + 2 / zoom, 2.5 / zoom, 0, Math.PI * 2);
      ctx.arc(0, -half + 2 / zoom, 2.5 / zoom, 0, Math.PI * 2);
      ctx.arc(qtr, -half + 2 / zoom, 2.5 / zoom, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'SHOP': {
      // Shopping bag silhouette
      ctx.strokeRect(-qtr, -qtr, half, half + 1 / zoom);
      // Handle
      ctx.beginPath();
      ctx.arc(0, -qtr, qtr, Math.PI, 0);
      ctx.stroke();
      break;
    }
    case 'GUNSMITH': {
      // Crossed guns (crossed lines)
      ctx.moveTo(-half, -half);
      ctx.lineTo(half, half);
      ctx.moveTo(-half, -half);
      ctx.lineTo(-half + 3 / zoom, -half);
      ctx.moveTo(half, -half);
      ctx.lineTo(-half, half);
      ctx.moveTo(half, -half);
      ctx.lineTo(half - 3 / zoom, -half);
      ctx.stroke();
      break;
    }
    case 'SHERIFF': {
      // 5-point star
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1 / zoom;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const xCoord = Math.cos(angle) * (half + 1 / zoom);
        const yCoord = Math.sin(angle) * (half + 1 / zoom);
        if (i === 0) ctx.moveTo(xCoord, yCoord);
        else ctx.lineTo(xCoord, yCoord);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'DOCTOR': {
      // Red cross
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-qtr / 2 - 1 / zoom, -half, qtr + 2 / zoom, size);
      ctx.fillRect(-half, -qtr / 2 - 1 / zoom, size, qtr + 2 / zoom);
      break;
    }
    case 'STATION': {
      // Locomotive front silhouette
      ctx.fillStyle = '#1e293b';
      // Boiler body
      ctx.fillRect(-qtr - 1 / zoom, -qtr, half + 2 / zoom, half + 2 / zoom);
      // Cabin roof
      ctx.fillRect(-half, -half, size, qtr);
      // Chimney stack
      ctx.fillRect(-1 / zoom, -half, 2 / zoom, qtr);
      break;
    }
    case 'CHURCH': {
      // Christian cross
      ctx.moveTo(0, -half - 1 / zoom);
      ctx.lineTo(0, half + 1 / zoom);
      ctx.moveTo(-qtr - 1 / zoom, -qtr);
      ctx.lineTo(qtr + 1 / zoom, -qtr);
      ctx.stroke();
      break;
    }
    case 'HOUSE': {
      // Simple cottage outline
      ctx.beginPath();
      ctx.moveTo(0, -half - 1 / zoom);
      ctx.lineTo(half, -qtr);
      ctx.lineTo(half, half);
      ctx.lineTo(-half, half);
      ctx.lineTo(-half, -qtr);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'MANSION': {
      // House outline with double steeples/chimneys
      ctx.beginPath();
      ctx.moveTo(0, -half);
      ctx.lineTo(half, -qtr);
      ctx.lineTo(half, half);
      ctx.lineTo(-half, half);
      ctx.lineTo(-half, -qtr);
      ctx.closePath();
      ctx.stroke();
      // Steeples
      ctx.fillRect(-half + 1 / zoom, -half, 2 / zoom, qtr);
      ctx.fillRect(half - 3 / zoom, -half, 2 / zoom, qtr);
      break;
    }
    case 'FACTORY': {
      // Factory sawtooth roof and chimney stack
      ctx.beginPath();
      ctx.moveTo(-half, half);
      ctx.lineTo(-half, -qtr);
      ctx.lineTo(-qtr, 0);
      ctx.lineTo(-qtr, -qtr);
      ctx.lineTo(0, 0);
      ctx.lineTo(0, -qtr);
      ctx.lineTo(qtr, 0);
      ctx.lineTo(qtr, half);
      ctx.closePath();
      ctx.fill();
      // Chimney stack
      ctx.fillRect(qtr, -half, 2.5 / zoom, half + qtr);
      break;
    }
    case 'DOCK': {
      // Anchor symbol
      ctx.moveTo(0, -half);
      ctx.lineTo(0, qtr);
      // Ring at top
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -half + 1 / zoom, 2.5 / zoom, 0, Math.PI * 2);
      ctx.stroke();
      // Curved hook
      ctx.beginPath();
      ctx.arc(0, 0, half, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case 'SHRINE': {
      // Torii Gate
      // Two posts
      ctx.fillRect(-qtr - 1 / zoom, -qtr, 2 / zoom, half + qtr);
      ctx.fillRect(qtr - 1 / zoom, -qtr, 2 / zoom, half + qtr);
      // Top curved horizontal bar
      ctx.beginPath();
      ctx.moveTo(-half, -half);
      ctx.quadraticCurveTo(0, -half + 1.5 / zoom, half, -half);
      ctx.stroke();
      // Second horizontal bar
      ctx.moveTo(-qtr - 2 / zoom, -qtr + 1 / zoom);
      ctx.lineTo(qtr + 2 / zoom, -qtr + 1 / zoom);
      ctx.stroke();
      break;
    }
    case 'HOT_SPRING': {
      // Three wavy steam lines
      ctx.moveTo(-qtr, half);
      ctx.quadraticCurveTo(-qtr - 1 / zoom, 0, -qtr, -half);
      ctx.moveTo(0, half);
      ctx.quadraticCurveTo(1 / zoom, 0, 0, -half);
      ctx.moveTo(qtr, half);
      ctx.quadraticCurveTo(qtr - 1 / zoom, 0, qtr, -half);
      ctx.stroke();
      break;
    }
    case 'VIEWPOINT': {
      // Binoculars shape
      ctx.beginPath();
      ctx.arc(-qtr, 0, qtr + 0.5 / zoom, 0, Math.PI * 2);
      ctx.arc(qtr, 0, qtr + 0.5 / zoom, 0, Math.PI * 2);
      ctx.stroke();
      // Center connector
      ctx.moveTo(-qtr, 0);
      ctx.lineTo(qtr, 0);
      ctx.stroke();
      break;
    }
    default: {
      // Fallback: A nice small circle dot with an inner dot
      ctx.beginPath();
      ctx.arc(0, 0, 3 / zoom, 0, Math.PI * 2);
      ctx.fillStyle = '#b45309';
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
