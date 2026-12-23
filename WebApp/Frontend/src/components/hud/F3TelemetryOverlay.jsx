/**
 * F3TelemetryOverlay.jsx
 * floating diagnostic hud rendering real-time performance profiles against budget configurations.
 */

import React, { useEffect, useState } from 'react';
import PerformanceMonitor from '../../performance/PerformanceMonitor.js';

export default function F3TelemetryOverlay({ isOpen }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    // Collect telemetry stats at 5Hz (200ms interval) to keep CPU overhead minimal
    const interval = setInterval(() => {
      const diag = PerformanceMonitor.getDiagnostics();
      setData(diag);
    }, 200);

    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen || !data) return null;

  const { frame, render, streaming, network, gameplay, navigation, budgets, health } = data;

  const getColor = (status) => {
    return status === 'healthy' ? '#22c55e' : '#ef4444'; // Green / Red
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: '24px',
        right: '24px',
        width: '320px',
        background: 'rgba(15, 23, 42, 0.90)',
        backdropFilter: 'blur(8px)',
        border: '2px solid #b45309', // Warm brass border
        borderRadius: '8px',
        padding: '16px',
        color: '#f8fafc',
        fontFamily: 'monospace',
        fontSize: '11px',
        zIndex: 9999,
        maxHeight: '85vh',
        overflowY: 'auto',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.7)',
        userSelect: 'none',
        pointerEvents: 'auto',
        boxSizing: 'border-box'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(180, 83, 9, 0.4)', paddingBottom: '6px', marginBottom: '10px' }}>
        <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>⚡ PERFORMANCE TELEMETRY</span>
        <span style={{ color: '#94a3b8' }}>[F3]</span>
      </div>

      {/* FRAME METRICS */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '4px' }}>[FRAME]</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>FPS:</span>
          <span style={{ color: getColor(health.fps), fontWeight: 'bold' }}>
            {Math.round(frame.fps)} (Target: {budgets.TARGET_FPS})
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Frame Time:</span>
          <span style={{ color: getColor(health.frameTime) }}>
            {frame.frameTimeMs.toFixed(2)} ms (Max: {budgets.MAX_FRAME_TIME_MS}ms)
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Simulation Time:</span>
          <span style={{ color: getColor(health.simulation) }}>
            {frame.simulationTimeMs.toFixed(2)} ms
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Rendering CPU:</span>
          <span style={{ color: getColor(health.rendering) }}>
            {frame.renderingTimeMs.toFixed(2)} ms
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>UI Overhead:</span>
          <span style={{ color: frame.uiTimeMs <= budgets.MAX_UI_TIME_MS ? '#22c55e' : '#fbbf24' }}>
            {frame.uiTimeMs.toFixed(2)} ms
          </span>
        </div>
      </div>

      {/* RENDER METRICS */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '4px' }}>[RENDER]</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Draw Calls:</span>
          <span style={{ color: getColor(health.drawCalls) }}>
            {render.drawCalls} (Budget: {budgets.MAX_DRAW_CALLS})
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Triangles:</span>
          <span style={{ color: getColor(health.triangles) }}>
            {render.triangles.toLocaleString()}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Geometries:</span>
          <span style={{ color: render.geometries <= budgets.MAX_GEOMETRIES ? '#22c55e' : '#fbbf24' }}>
            {render.geometries}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Textures:</span>
          <span style={{ color: render.textures <= budgets.MAX_TEXTURES ? '#22c55e' : '#fbbf24' }}>
            {render.textures}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Active Meshes:</span>
          <span style={{ color: render.activeMeshes <= budgets.MAX_ACTIVE_MESHES ? '#22c55e' : '#fbbf24' }}>
            {render.activeMeshes}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Instanced Meshes:</span>
          <span style={{ color: render.instancedMeshes <= budgets.MAX_INSTANCED_MESHES ? '#22c55e' : '#fbbf24' }}>
            {render.instancedMeshes}
          </span>
        </div>
      </div>

      {/* STREAMING METRICS */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '4px' }}>[STREAMING]</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Active Cells:</span>
          <span style={{ color: streaming.activeCells <= budgets.MAX_ACTIVE_CELLS ? '#22c55e' : '#fbbf24' }}>
            {streaming.activeCells} (Max: {budgets.MAX_ACTIVE_CELLS})
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Queued Loads:</span>
          <span style={{ color: streaming.queuedCells <= budgets.MAX_QUEUED_CELLS ? '#22c55e' : '#fbbf24' }}>
            {streaming.queuedCells}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Loading Cells:</span>
          <span>{streaming.loadingCells}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Loaded Cells:</span>
          <span>{streaming.loadedCells}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Unload Queue:</span>
          <span>{streaming.unloadQueue}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Cache Size:</span>
          <span>{streaming.cacheSizeMb.toFixed(1)} MB</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Load Duration:</span>
          <span style={{ color: getColor(health.streaming) }}>
            {streaming.loadDurationMs.toFixed(1)} ms
          </span>
        </div>
      </div>

      {/* NETWORK METRICS */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '4px' }}>[NETWORK]</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>RTT (Ping):</span>
          <span style={{ color: getColor(health.rtt) }}>
            {Math.round(network.rttMs)} ms
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Incoming:</span>
          <span>{network.incomingMsgPerSec.toFixed(1)} msg/s</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Outgoing:</span>
          <span>{network.outgoingMsgPerSec.toFixed(1)} msg/s</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Snapshot Rate:</span>
          <span>{network.snapshotRate.toFixed(1)} snap/s</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Corrections:</span>
          <span style={{ color: network.correctionRate > 0 ? '#ef4444' : '#22c55e' }}>
            {network.correctionRate.toFixed(1)} /s
          </span>
        </div>
      </div>

      {/* GAMEPLAY METRICS */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '4px' }}>[GAMEPLAY]</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>NPC Count:</span>
          <span style={{ color: gameplay.npcCount <= budgets.MAX_NPC_COUNT ? '#22c55e' : '#fbbf24' }}>
            {gameplay.npcCount} (Max: {budgets.MAX_NPC_COUNT})
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Quest Updates:</span>
          <span>{gameplay.questUpdates}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Interaction Queries:</span>
          <span>{gameplay.interactionQueries}</span>
        </div>
      </div>

      {/* NAVIGATION METRICS */}
      <div>
        <div style={{ color: '#38bdf8', fontWeight: 'bold', marginBottom: '4px' }}>[NAVIGATION]</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Status:</span>
          <span style={{ color: navigation.routeStatus === 'ACTIVE' ? '#22c55e' : navigation.routeStatus === 'OFF_ROUTE' ? '#ef4444' : '#94a3b8', fontWeight: 'bold' }}>
            {navigation.routeStatus}
          </span>
        </div>
        {navigation.destination && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Destination:</span>
              <span style={{ color: '#fbbf24' }}>{navigation.destination.name || 'Custom Waypoint'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Remaining Dist:</span>
              <span>{Math.round(navigation.remainingDistance)} m</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Next Turn:</span>
              <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>{navigation.nextTurn || 'NONE'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Dist to Turn:</span>
              <span>{Math.round(navigation.distanceToNextTurn)} m</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
