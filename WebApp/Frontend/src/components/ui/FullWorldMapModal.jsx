import React, { useRef, useEffect, useState } from 'react';
import { WorldMapManager } from '../../core/map/WorldMapManager';
import { drawMapIconSymbol } from '../hud/RDR2RadarHUD';

const LEGEND_ITEMS = [
  { type: 'BRIDGE', label: 'Bridges & Viaducts' },
  { type: 'BANK', label: 'Banks & Savings' },
  { type: 'SALOON', label: 'Saloons & Taverns' },
  { type: 'SHOP', label: 'General Stores & Shops' },
  { type: 'GUNSMITH', label: 'Gunsmiths & Armories' },
  { type: 'SHERIFF', label: 'Sheriff Offices & Law' },
  { type: 'DOCTOR', label: 'Doctors & Clinics' },
  { type: 'STATION', label: 'Train Stations & Depots' },
  { type: 'CHURCH', label: 'Churches & Cathedrals' },
  { type: 'HOUSE', label: 'Residences & Cabins' },
  { type: 'MANSION', label: 'Estates & Mansions' },
  { type: 'FACTORY', label: 'Factories & Industrial' },
  { type: 'DOCK', label: 'Docks & Piers' },
  { type: 'SHRINE', label: 'Shrines & Torii Gates' },
  { type: 'HOT_SPRING', label: 'Hot Springs (Onsen)' },
  { type: 'VIEWPOINT', label: 'Viewpoints & Towers' }
];

export default function FullWorldMapModal({ isOpen, onClose }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, z: 0 });
  const [showLegend, setShowLegend] = useState(false);
  const [hoveredLm, setHoveredLm] = useState(null);
  const [activeWaypoint, setActiveWaypoint] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 900, height: 600 });

  // Dynamic responsive resizing
  useEffect(() => {
    if (!isOpen) return;

    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth || 900,
          height: containerRef.current.clientHeight || 600
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [isOpen]);

  // Main canvas render loop
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const { width, height } = dimensions;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    let animId;

    const render = () => {
      const fullData = WorldMapManager.getFullMapData() || WorldMapManager.getRadarData(10000);
      if (!fullData || !fullData.player) {
        animId = requestAnimationFrame(render);
        return;
      }

      const { player, roads, landmarks, waypoint, route } = fullData;
      const { x: px, z: pz } = player;

      if (landmarks && landmarks.length !== totalCount) {
        setTotalCount(landmarks.length);
      }

      if (waypoint !== activeWaypoint) {
        setActiveWaypoint(waypoint);
      }

      ctx.clearRect(0, 0, width, height);

      // ======================================================================
      // 1. AUTHENTIC PARCHMENT YELLOW TACTICAL MAP THEME BACKGROUND
      // ======================================================================
      ctx.fillStyle = '#f3e3be'; // Authentic Warm Parchment Yellow
      ctx.fillRect(0, 0, width, height);

      // Save Canvas State & Apply Center Transform + Pan + Zoom
      ctx.save();
      const cx = width / 2 + pan.x;
      const cy = height / 2 + pan.z;

      ctx.translate(cx, cy);
      ctx.scale(zoom, zoom);
      ctx.translate(-px, -pz);

      // Draw Topographic Grid Overlay Lines (Latitude / Longitude)
      ctx.save();
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.08)';
      ctx.lineWidth = 1 / zoom;
      const gridSize = 100;
      const startX = Math.floor((px - 1000) / gridSize) * gridSize;
      const endX = Math.floor((px + 1000) / gridSize) * gridSize;
      const startZ = Math.floor((pz - 1000) / gridSize) * gridSize;
      const endZ = Math.floor((pz + 1000) / gridSize) * gridSize;

      for (let gx = startX; gx <= endX; gx += gridSize) {
        ctx.beginPath();
        ctx.moveTo(gx, startZ);
        ctx.lineTo(gx, endZ);
        ctx.stroke();
      }
      for (let gz = startZ; gz <= endZ; gz += gridSize) {
        ctx.beginPath();
        ctx.moveTo(startX, gz);
        ctx.lineTo(endX, gz);
        ctx.stroke();
      }
      ctx.restore();

      // ======================================================================
      // 2. REGION BOUNDS & VINTAGE BANNER PLATES
      // ======================================================================
      const regions = fullData.regions || [];
      regions.forEach(reg => {
        if (reg.bounds) {
          const { minX, maxX, minZ, maxZ } = reg.bounds;
          const w = maxX - minX;
          const h = maxZ - minZ;

          ctx.save();
          ctx.lineWidth = 2.5 / zoom;
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)'; // Deep Vintage Brown Outline
          ctx.setLineDash([8 / zoom, 6 / zoom]);
          ctx.strokeRect(minX, minZ, w, h);

          ctx.fillStyle = 'rgba(217, 119, 6, 0.05)';
          ctx.fillRect(minX, minZ, w, h);
          ctx.restore();

          // Region Title Banner Box & Text
          const bannerText = reg.name.toUpperCase();
          const typeText = reg.type ? reg.type.toUpperCase() : 'TERRITORY';

          ctx.save();
          ctx.font = `bold ${15 / zoom}px serif`;
          const textWidth = ctx.measureText(bannerText).width;
          const bannerWidth = Math.max(textWidth + 28 / zoom, 130 / zoom);
          const bannerHeight = 34 / zoom;
          const bannerX = minX + w / 2 - bannerWidth / 2;
          const bannerY = minZ + 12 / zoom;

          ctx.fillStyle = 'rgba(254, 243, 199, 0.94)';
          ctx.strokeStyle = 'rgba(120, 53, 15, 0.75)';
          ctx.lineWidth = 1.5 / zoom;
          ctx.fillRect(bannerX, bannerY, bannerWidth, bannerHeight);
          ctx.strokeRect(bannerX, bannerY, bannerWidth, bannerHeight);

          ctx.fillStyle = '#78350f';
          ctx.textAlign = 'center';
          ctx.fillText(bannerText, minX + w / 2, bannerY + 16 / zoom);

          ctx.font = `bold ${9 / zoom}px sans-serif`;
          ctx.fillStyle = '#92400e';
          ctx.fillText(`• ${typeText} •`, minX + w / 2, bannerY + 28 / zoom);
          ctx.restore();
        }
      });

      // ======================================================================
      // 3. MASTER INTERCONNECTED ROAD NETWORKS (CLEAN WHITE PATHS)
      // ======================================================================
      roads.forEach(edge => {
        // Draw Dark Outline base
        ctx.beginPath();
        ctx.moveTo(edge.source.x, edge.source.z);
        ctx.lineTo(edge.target.x, edge.target.z);
        ctx.lineWidth = 5.0 / zoom;
        ctx.strokeStyle = '#451a03'; // Dark vintage brown outline
        ctx.stroke();

        // Draw White Path center
        ctx.beginPath();
        ctx.moveTo(edge.source.x, edge.source.z);
        ctx.lineTo(edge.target.x, edge.target.z);
        ctx.lineWidth = 3.2 / zoom;
        ctx.strokeStyle = '#ffffff'; // Clean white road path
        ctx.stroke();
      });

      // ======================================================================
      // 4. WAYPOINT NAVIGATION GPS ROAD ROUTE
      // ======================================================================
      if (waypoint) {
        if (route && route.length >= 2) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#b91c1c'; // Vintage Parchment Red Route Line
          ctx.lineWidth = 4.5 / zoom;
          ctx.shadowColor = 'rgba(185, 28, 28, 0.4)';
          ctx.shadowBlur = 4 / zoom;

          ctx.beginPath();
          ctx.moveTo(route[0].x, route[0].z);
          for (let i = 1; i < route.length; i++) {
            ctx.lineTo(route[i].x, route[i].z);
          }
          ctx.stroke();
          ctx.restore();
        } else {
          // Fallback to straight line
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(px, pz);
          ctx.lineTo(waypoint.x, waypoint.z);
          ctx.lineWidth = 4.0 / zoom;
          ctx.strokeStyle = '#dc2626'; // Vivid Parchment Red Navigation Line
          ctx.setLineDash([8 / zoom, 5 / zoom]);
          ctx.shadowColor = 'rgba(220, 38, 38, 0.6)';
          ctx.shadowBlur = 8;
          ctx.stroke();
          ctx.restore();
        }

        // Target Waypoint Diamond Marker
        ctx.save();
        ctx.font = `bold ${24 / zoom}px Arial`;
        ctx.fillStyle = '#dc2626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
        ctx.shadowBlur = 6;
        ctx.fillText('◇', waypoint.x, waypoint.z);
        ctx.restore();
      }

      // ======================================================================
      // 5. VECTOR MAP SYMBOL BADGES (NO CLUTTER TEXT)
      // ======================================================================
      landmarks.forEach(lm => {
        const isHovered = hoveredLm && hoveredLm.id === lm.id;
        const category = lm.category || 'LANDMARKS';

        if (isHovered) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(lm.x, lm.z, 14 / zoom, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
          ctx.fill();
          ctx.lineWidth = 2 / zoom;
          ctx.strokeStyle = '#78350f';
          ctx.stroke();
          ctx.restore();
        }

        if ((category === 'PROPS' || category === 'NATURE') && zoom < 0.8) {
          ctx.beginPath();
          ctx.arc(lm.x, lm.z, 2.5 / zoom, 0, Math.PI * 2);
          ctx.fillStyle = category === 'NATURE' ? '#15803d' : '#7e22ce';
          ctx.fill();
          ctx.lineWidth = 1 / zoom;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
        } else {
          drawMapIconSymbol(ctx, lm.x, lm.z, lm.iconType, zoom);
        }
      });

      // ======================================================================
      // 6. PLAYER LOCATION MARKER (PARCHMENT RED COMPASS ARROW)
      // ======================================================================
      ctx.save();
      ctx.font = `bold ${22 / zoom}px Arial`;
      ctx.fillStyle = '#dc2626';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = 6;
      ctx.fillText('▲', px, pz);
      ctx.restore();

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isOpen, dimensions, zoom, pan, hoveredLm, activeWaypoint]);

  if (!isOpen) return null;

  // Handle Mouse Hover & Click-to-Set-Waypoint
  const handleMouseMove = (e) => {
    if (isDragging.current) {
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      setPan(p => ({ x: p.x + dx, z: p.z + dy }));
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const fullData = WorldMapManager.getFullMapData() || WorldMapManager.getRadarData(10000);
    if (!fullData || !fullData.player) return;

    const { player, landmarks } = fullData;
    const { x: px, z: pz } = player;

    const cx = dimensions.width / 2 + pan.x;
    const cy = dimensions.height / 2 + pan.z;

    const worldX = (mouseX - cx) / zoom + px;
    const worldZ = (mouseY - cy) / zoom + pz;

    let closest = null;
    let minDistSq = (20 / zoom) ** 2;

    landmarks.forEach(lm => {
      const dx = lm.x - worldX;
      const dz = lm.z - worldZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDistSq) {
        minDistSq = distSq;
        closest = lm;
      }
    });

    setHoveredLm(closest);
  };

  // Click on map to set navigational waypoint
  const handleMapClick = (e) => {
    if (isDragging.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const fullData = WorldMapManager.getFullMapData() || WorldMapManager.getRadarData(10000);
    if (!fullData || !fullData.player) return;

    const { player } = fullData;
    const { x: px, z: pz } = player;

    const cx = dimensions.width / 2 + pan.x;
    const cy = dimensions.height / 2 + pan.z;

    const worldX = (mouseX - cx) / zoom + px;
    const worldZ = (mouseY - cy) / zoom + pz;

    if (hoveredLm) {
      WorldMapManager.setWaypoint(hoveredLm.x, hoveredLm.z, hoveredLm.id);
    } else {
      WorldMapManager.setWaypoint(worldX, worldZ);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/85 backdrop-blur-md">
      <div className="relative bg-[#f3e3be] border-4 border-[#78350f] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col w-full max-w-6xl h-[92vh] max-h-[880px] transition-all">
        
        {/* Top Header Bar with Vintage Title & Location Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#451a03] border-b-2 border-[#78350f] flex justify-between items-center shrink-0 text-[#fef3c7]">
          <div className="flex items-center gap-3">
            <h2 className="text-base sm:text-lg font-serif font-bold tracking-wide uppercase flex items-center gap-2 text-amber-200">
              🗺️ Master World Navigation Map
            </h2>
            <span className="text-xs bg-[#78350f] border border-amber-600 text-amber-100 font-mono px-2.5 py-0.5 rounded-full font-bold hidden sm:inline-block">
              {totalCount} Locations
            </span>
          </div>

          {/* SINGLE COMMON LOCATION NAME DISPLAY AT THE TOP OF THE SCREEN */}
          <div className="flex-1 max-w-md mx-4 bg-[#270e03] border border-amber-600/60 rounded-lg px-4 py-1.5 text-center shadow-inner overflow-hidden">
            <div className="text-xs font-serif font-bold text-amber-300 tracking-wider truncate">
              {hoveredLm ? (
                <span>📍 LOCATION: <strong className="text-white underline">{hoveredLm.name}</strong> (X: {Math.round(hoveredLm.x)} | Z: {Math.round(hoveredLm.z)})</span>
              ) : activeWaypoint ? (
                <span className="text-red-300">◇ WAYPOINT SET AT (X: {Math.round(activeWaypoint.x)} | Z: {Math.round(activeWaypoint.z)})</span>
              ) : (
                <span className="text-amber-200/80">CLICK ANYWHERE ON MAP TO SET WAYPOINT ROUTE</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeWaypoint && (
              <button
                onClick={() => WorldMapManager.clearWaypoint()}
                className="px-3 py-1 bg-red-900/80 hover:bg-red-800 border border-red-500 text-red-100 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Clear Waypoint
              </button>
            )}

            {/* Toggle Legend Button */}
            <button
              onClick={() => setShowLegend(!showLegend)}
              className={`px-3 py-1 rounded-lg text-xs font-bold font-serif transition cursor-pointer ${
                showLegend ? 'bg-amber-500 text-[#451a03]' : 'bg-[#78350f] hover:bg-amber-800 text-amber-100'
              }`}
            >
              <span>📖</span>
              <span className="hidden sm:inline">Icon Guide</span>
            </button>

            {/* Close Button */}
            <button 
              onClick={onClose}
              className="px-3 py-1 bg-red-800 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Main Canvas & Responsive Map Area */}
        <div className="relative flex-1 w-full h-full flex overflow-hidden">
          <div 
            ref={containerRef}
            className="relative flex-1 w-full h-full cursor-crosshair overflow-hidden bg-[#f3e3be]"
            onMouseDown={(e) => {
              isDragging.current = true;
              lastMousePos.current = { x: e.clientX, y: e.clientY };
            }}
            onClick={handleMapClick}
            onMouseMove={handleMouseMove}
            onMouseUp={() => { isDragging.current = false; }}
            onMouseLeave={() => { isDragging.current = false; setHoveredLm(null); }}
            onWheel={(e) => {
              setZoom(z => Math.max(0.35, Math.min(3.5, z - e.deltaY * 0.001)));
            }}
          >
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>

          {/* Collapsible Icon Guide Panel */}
          {showLegend && (
            <div className="w-64 bg-[#3a1502] border-l-2 border-[#78350f] p-4 overflow-y-auto flex flex-col gap-3 shrink-0 text-xs text-amber-100">
              <div className="font-serif font-bold text-amber-300 uppercase tracking-wider text-xs border-b border-amber-800 pb-2">
                📖 Map Icon Guide
              </div>
              <div className="flex flex-col gap-2">
                {LEGEND_ITEMS.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 bg-[#451a03] p-2 rounded-lg border border-amber-900/60">
                    <div className="w-6 h-6 rounded-full bg-[#78350f] flex items-center justify-center font-bold shrink-0 text-white">
                      {item.type === 'BRIDGE' ? '🌉' : item.type === 'BANK' ? '🏦' : item.type === 'SHERIFF' ? '⭐' : item.type === 'DOCTOR' ? '💊' : '🏢'}
                    </div>
                    <span className="font-medium text-amber-100">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#451a03] border-t-2 border-[#78350f] flex justify-between items-center text-xs text-amber-200 shrink-0 font-serif">
          <div>Click to Set Waypoint Route • Drag to Pan • Scroll to Zoom ({Math.round(zoom * 100)}%)</div>
          <button 
            onClick={() => { setZoom(1.0); setPan({ x: 0, z: 0 }); }}
            className="px-3 py-1 bg-[#78350f] hover:bg-amber-800 rounded-lg text-amber-100 font-bold cursor-pointer transition"
          >
            Center Player
          </button>
        </div>

      </div>
    </div>
  );
}
