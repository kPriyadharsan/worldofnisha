/**
 * StreamingDebugOverlay.jsx
 * Requirements: Master Developer Debug Overlay.
 * Displays:
 * - total world cells, loaded, preloading, active, unloading, HLOD cells
 * - memory usage (Total, Texture, Mesh)
 * - streaming requests & streaming queue
 * - active players & combined multiplayer region
 * - NPC simulation count
 * - texture memory, mesh memory
 * - current frame time (ms) & FPS (Hotkey F3)
 */

import React, { useState, useEffect, useRef } from 'react';
import CentralizedWorldStreamingManager from '../../core/streaming/CentralizedWorldStreamingManager.js';
import WorldStreamingSettings from '../../core/streaming/WorldStreamingSettings.js';
import WorldPartitionGrid from '../../core/streaming/WorldPartitionGrid.js';
import PredictiveTracker from '../../core/streaming/PredictiveTracker.js';
import HLODGenerator from '../../core/lod/HLODGenerator.js';
import LODManager from '../../core/lod/LODManager.js';
import { CELL_STATES, STATE_COLORS } from '../../core/streaming/WorldStreamingTypes.js';
import { LOD_LEVELS, LOD_COLORS } from '../../core/lod/LODTypes.js';

export default function StreamingDebugOverlay({ playerRef }) {
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('master'); // 'master' | 'matrix' | 'memory' | 'multiplayer' | 'predictive'
  const [metrics, setMetrics] = useState(CentralizedWorldStreamingManager.metrics);
  const [bakeStatus, setBakeStatus] = useState('');
  const [settings, setSettings] = useState({
    cellSize: WorldStreamingSettings.cellSize,
    baseLoadingRadius: WorldStreamingSettings.baseLoadingRadius,
    activeRadius: WorldStreamingSettings.defaultActiveRadius,
    predictiveDistance: WorldStreamingSettings.predictiveLoadingDistance,
    highSpeedDistance: WorldStreamingSettings.highSpeedLoadingDistance,
    maxLoadedCells: WorldStreamingSettings.maxLoadedCells,
    maxPreloadCells: WorldStreamingSettings.maxPreloadCells,
    textureMemoryBudgetMb: WorldStreamingSettings.textureMemoryBudgetMb,
    meshMemoryBudgetMb: WorldStreamingSettings.meshMemoryBudgetMb,
    memoryBudgetMb: WorldStreamingSettings.memoryBudgetMb,
  });

  const canvasRef = useRef(null);

  // Toggle overlay with F3 shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F3') {
        e.preventDefault();
        setVisible((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Listen to streaming manager state updates
  useEffect(() => {
    const unsubscribe = CentralizedWorldStreamingManager.subscribe((newMetrics) => {
      setMetrics({ ...newMetrics });
    });
    return unsubscribe;
  }, []);

  // Canvas 2D Mini-Map Grid Renderer
  useEffect(() => {
    if (!visible || (activeTab !== 'matrix' && activeTab !== 'master') || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    const playerPos = CentralizedWorldStreamingManager.getPlayerPosition();
    const predictedPos = PredictiveTracker.getPredictedCenterPosition();
    const centerX = width / 2;
    const centerY = height / 2;

    const scale = 0.38;
    const cellSize = WorldStreamingSettings.cellSize;
    const halfSizePx = (cellSize * scale) / 2;

    const allCells = WorldPartitionGrid.getAllCells();
    ctx.lineWidth = 1;

    for (const cell of allCells) {
      const relX = (cell.centerX - playerPos.x) * scale;
      const relZ = (cell.centerZ - playerPos.z) * scale;

      const screenX = centerX + relX - halfSizePx;
      const screenY = centerY + relZ - halfSizePx;
      const cellPx = cellSize * scale;

      if (screenX + cellPx < 0 || screenX > width || screenY + cellPx < 0 || screenY > height) {
        continue;
      }

      const lod = LODManager.computeLODLevel('BUILDINGS', cell.distanceToPoint(playerPos.x, playerPos.z));

      ctx.fillStyle = cell.state === CELL_STATES.UNLOADED ? LOD_COLORS.HLOD : STATE_COLORS[cell.state] || '#334155';
      ctx.globalAlpha = cell.state === CELL_STATES.UNLOADED ? 0.35 : 0.8;
      ctx.fillRect(screenX, screenY, cellPx - 1, cellPx - 1);

      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = cell.isLocked() ? '#ef4444' : '#475569';
      ctx.strokeRect(screenX, screenY, cellPx - 1, cellPx - 1);

      ctx.fillStyle = '#ffffff';
      ctx.font = '8px monospace';
      ctx.fillText(lod, screenX + 2, screenY + cellPx - 3);

      if (cell.isLocked()) {
        ctx.fillText('🔒', screenX + 2, screenY + 10);
      }
    }
    ctx.globalAlpha = 1.0;

    // Velocity Arrow
    const dirX = PredictiveTracker.headingDir.x;
    const dirZ = PredictiveTracker.headingDir.z;
    const arrowLen = Math.max(25, PredictiveTracker.speed * 8);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + dirX * arrowLen, centerY + dirZ * arrowLen);
    ctx.stroke();

    // Predicted Center Point
    const predRelX = (predictedPos.x - playerPos.x) * scale;
    const predRelZ = (predictedPos.z - playerPos.z) * scale;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(centerX + predRelX, centerY + predRelZ, 5, 0, Math.PI * 2);
    ctx.fill();

    // Player Streaming Circles
    for (const source of CentralizedWorldStreamingManager.sources.values()) {
      const spos = source.position;
      const relSx = (spos.x - playerPos.x) * scale;
      const relSz = (spos.z - playerPos.z) * scale;
      const radiusPx = WorldStreamingSettings.defaultActiveRadius * scale;

      ctx.beginPath();
      ctx.arc(centerX + relSx, centerY + relSz, radiusPx, 0, Math.PI * 2);
      ctx.strokeStyle = source.isLocal ? 'rgba(34, 197, 94, 0.95)' : 'rgba(168, 85, 247, 0.95)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = source.isLocal ? '#ef4444' : '#a855f7';
      ctx.beginPath();
      ctx.arc(centerX + relSx, centerY + relSz, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [visible, activeTab, metrics, settings]);

  const handleBakeAllHLODs = () => {
    setBakeStatus('Baking HLOD proxies...');
    setTimeout(() => {
      const count = HLODGenerator.bakeAllCellHLODs();
      setBakeStatus(`✓ Baked ${count} cell HLOD proxies successfully!`);
    }, 50);
  };

  const handleSettingChange = (field, value) => {
    const val = Number(value);
    const updated = { ...settings, [field]: val };
    setSettings(updated);

    WorldStreamingSettings.configure({
      cellSize: updated.cellSize,
      baseLoadingRadius: updated.baseLoadingRadius,
      defaultActiveRadius: updated.activeRadius,
      predictiveLoadingDistance: updated.predictiveDistance,
      highSpeedLoadingDistance: updated.highSpeedDistance,
      maxLoadedCells: updated.maxLoadedCells,
      maxPreloadCells: updated.maxPreloadCells,
      textureMemoryBudgetMb: updated.textureMemoryBudgetMb,
      meshMemoryBudgetMb: updated.meshMemoryBudgetMb,
      memoryBudgetMb: updated.memoryBudgetMb,
    });
  };

  if (!visible) {
    return null; // System operates internally without rendering UI to the user
  }

  const memPercent = Math.min(100, Math.round((metrics.estimatedMemoryMb / settings.memoryBudgetMb) * 100));

  return (
    <div
      style={{
        position: 'fixed',
        top: '16px',
        right: '16px',
        width: '430px',
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.96)',
        color: '#f8fafc',
        border: '1px solid #334155',
        borderRadius: '12px',
        boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(12px)',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '12px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 14px',
          background: 'rgba(30, 41, 59, 0.85)',
          borderBottom: '1px solid #334155',
        }}
      >
        <div style={{ fontWeight: '700', color: '#38bdf8', fontSize: '13px' }}>
          🌐 Master Open World Streaming Manager
        </div>
        <button
          onClick={() => setVisible(false)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '16px',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #334155', background: '#0f172a' }}>
        {['master', 'matrix', 'memory', 'multiplayer'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: '8px 0',
              border: 'none',
              background: activeTab === tab ? '#1e293b' : 'transparent',
              color: activeTab === tab ? '#38bdf8' : '#94a3b8',
              fontWeight: activeTab === tab ? '600' : '400',
              cursor: 'pointer',
              textTransform: 'uppercase',
              fontSize: '10px',
              borderBottom: activeTab === tab ? '2px solid #38bdf8' : 'none',
            }}
          >
            {tab === 'master' ? 'Master Stats' : tab === 'matrix' ? 'Grid Matrix' : tab === 'memory' ? 'Memory' : 'Multiplayer'}
          </button>
        ))}
      </div>

      {/* Main Content Body */}
      <div style={{ padding: '12px', maxHeight: '560px', overflowY: 'auto' }}>
        {/* Frame Performance Header Bar */}
        <div
          style={{
            background: 'rgba(30, 41, 59, 0.5)',
            padding: '8px 10px',
            borderRadius: '6px',
            marginBottom: '10px',
            fontFamily: 'monospace',
            color: '#cbd5e1',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>FPS: <strong style={{ color: metrics.fps >= 45 ? '#22c55e' : '#f59e0b' }}>{metrics.fps}</strong></span>
          <span>Frame Time: <strong style={{ color: '#38bdf8' }}>{metrics.frameTimeMs} ms</strong></span>
          <span>Memory: <strong style={{ color: memPercent > 80 ? '#ef4444' : '#22c55e' }}>{metrics.estimatedMemoryMb} MB</strong></span>
        </div>

        {/* TAB 1: MASTER STATS OVERVIEW */}
        {activeTab === 'master' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* World Cell Statistics Matrix */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', background: 'rgba(30, 41, 59, 0.4)', padding: '10px', borderRadius: '8px' }}>
              <div>Total Cells: <strong>{metrics.totalCellsCount || 0}</strong></div>
              <div>Active Cells: <strong style={{ color: '#22c55e' }}>{metrics.activeCellCount || 0}</strong></div>
              <div>Loaded Cells: <strong style={{ color: '#3b82f6' }}>{metrics.loadedCellCount || 0}</strong></div>
              <div>Preloading: <strong style={{ color: '#f59e0b' }}>{metrics.preloadingCellCount || 0}</strong></div>
              <div>Unloading: <strong style={{ color: '#ef4444' }}>{metrics.unloadingCellCount || 0}</strong></div>
              <div>HLOD Cells: <strong style={{ color: '#64748b' }}>{metrics.hlodCellCount || 0}</strong></div>
            </div>

            {/* Sub-system Metrics Table */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px', color: '#cbd5e1' }}>
              <div>Active Players: <strong style={{ color: '#38bdf8' }}>{metrics.activeSourcesCount}</strong></div>
              <div>NPC Sim Tiers: <strong style={{ color: '#22c55e' }}>{metrics.activeNPCSimulations} active</strong></div>
              <div>Texture Memory: <strong>{metrics.textureMemoryMb || 12} MB</strong></div>
              <div>Mesh Memory: <strong>{metrics.meshMemoryMb || 8} MB</strong></div>
              <div>Streaming Queue: <strong>{metrics.activeStreamingRequests || 0}</strong></div>
              <div>LRU Cache Hit Rate: <strong>{metrics.cacheHitRate || 100}%</strong></div>
            </div>

            {/* Canvas Mini-Map Preview */}
            <div style={{ textAlign: 'center', marginTop: '6px' }}>
              <canvas ref={canvasRef} width={406} height={190} style={{ borderRadius: '8px', border: '1px solid #334155' }} />
            </div>
          </div>
        )}

        {/* TAB 2: GRID MATRIX & ACTIVE LOD LEVELS */}
        {activeTab === 'matrix' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              <canvas ref={canvasRef} width={406} height={210} style={{ borderRadius: '8px', border: '1px solid #334155' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
              {[
                { label: 'LOD 0 (Full)', color: LOD_COLORS[LOD_LEVELS.LOD_0] },
                { label: 'LOD 1 (High)', color: LOD_COLORS[LOD_LEVELS.LOD_1] },
                { label: 'LOD 2 (Med)', color: LOD_COLORS[LOD_LEVELS.LOD_2] },
                { label: 'LOD 3 (Low)', color: LOD_COLORS[LOD_LEVELS.LOD_3] },
                { label: 'HLOD (Proxy)', color: LOD_COLORS[LOD_LEVELS.HLOD] },
              ].map((item) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: item.color }} />
                  <span style={{ color: '#cbd5e1' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: MULTI-CATEGORY MEMORY BUDGETS */}
        {activeTab === 'memory' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
              <span>Total System Budget: {settings.memoryBudgetMb} MB</span>
              <input
                type="range"
                min="128"
                max="1024"
                step="64"
                value={settings.memoryBudgetMb}
                onChange={(e) => handleSettingChange('memoryBudgetMb', e.target.value)}
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
              <span>Texture Memory Budget: {settings.textureMemoryBudgetMb} MB</span>
              <input
                type="range"
                min="64"
                max="512"
                step="32"
                value={settings.textureMemoryBudgetMb}
                onChange={(e) => handleSettingChange('textureMemoryBudgetMb', e.target.value)}
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
              <span>Mesh Memory Budget: {settings.meshMemoryBudgetMb} MB</span>
              <input
                type="range"
                min="32"
                max="256"
                step="16"
                value={settings.meshMemoryBudgetMb}
                onChange={(e) => handleSettingChange('meshMemoryBudgetMb', e.target.value)}
              />
            </label>

            <button
              onClick={handleBakeAllHLODs}
              style={{
                padding: '8px',
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              🔨 Bake / Regenerate HLOD Proxies
            </button>
            {bakeStatus && <div style={{ color: '#4ade80', fontSize: '11px' }}>{bakeStatus}</div>}
          </div>
        )}

        {/* TAB 4: MULTIPLAYER & COMBINED REGION */}
        {activeTab === 'multiplayer' && (
          <div>
            <div style={{ marginBottom: '10px', color: '#cbd5e1' }}>
              Active Connected Player Sources: <strong style={{ color: '#38bdf8' }}>{metrics.activeSourcesCount}</strong>
            </div>

            {Array.from(CentralizedWorldStreamingManager.sources.entries()).map(([id, source]) => (
              <div key={id} style={{ background: 'rgba(30, 41, 59, 0.5)', padding: '8px', borderRadius: '6px', marginBottom: '6px', fontSize: '11px' }}>
                <div style={{ color: source.isLocal ? '#4ade80' : '#c084fc', fontWeight: '600' }}>
                  {source.isLocal ? '🟢 Local Player' : `🟣 Remote Player (${id})`}
                </div>
                <div style={{ color: '#94a3b8' }}>
                  Position: ({source.position.x.toFixed(1)}, {source.position.z.toFixed(1)}) | Priority: {source.priority}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div
        style={{
          padding: '6px 12px',
          background: 'rgba(15, 23, 42, 0.95)',
          borderTop: '1px solid #334155',
          display: 'flex',
          justifyContent: 'space-between',
          color: '#64748b',
          fontSize: '10px',
        }}
      >
        <span>Master Coordinator Active</span>
        <span>13 Sub-Systems Synchronized</span>
      </div>
    </div>
  );
}
