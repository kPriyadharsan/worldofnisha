import React, { useState, useRef, useEffect } from 'react';
import AssetPanel, { AVAILABLE_ASSETS } from './AssetPanel';
import EditorCanvas from '../scene/EditorCanvas';

export default function EditorLayout() {
  const [selectedAsset, setSelectedAsset] = useState(AVAILABLE_ASSETS[0]);
  const [placedObjects, setPlacedObjects] = useState([]);
  const controlsRef = useRef();

  // Load initial map if any exists in local storage
  useEffect(() => {
    const saved = localStorage.getItem('tiny_world_map');
    if (saved) {
      try {
        setPlacedObjects(JSON.parse(saved));
      } catch (err) {
        console.error('Failed to parse saved map:', err);
      }
    }
  }, []);

  const handlePlaceObject = (newObj) => {
    setPlacedObjects((prev) => [...prev, newObj]);
  };

  const handleSave = () => {
    try {
      localStorage.setItem('tiny_world_map', JSON.stringify(placedObjects));
      alert(`Map saved successfully! (${placedObjects.length} objects stored)`);
    } catch (err) {
      alert('Failed to save map: ' + err.message);
    }
  };

  const handleLoad = () => {
    const saved = localStorage.getItem('tiny_world_map');
    if (saved) {
      try {
        setPlacedObjects(JSON.parse(saved));
        alert('Map loaded successfully!');
      } catch (err) {
        alert('Failed to load map: ' + err.message);
      }
    } else {
      alert('No saved map found in local storage!');
    }
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the editor? This will delete all placed objects.')) {
      setPlacedObjects([]);
    }
  };

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 font-sans overflow-hidden select-none">
      {/* 1. Header Toolbar */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between text-slate-100 shrink-0 shadow-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center font-black text-white text-base shadow-[0_0_12px_rgba(124,58,237,0.4)]">
            W
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-tight">Tiny World Builder</h1>
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Foundation Editor v1.0</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Action buttons */}
          <button
            onClick={handleClear}
            className="px-3 py-1.5 rounded-lg border border-red-900/50 bg-red-950/20 hover:bg-red-950/50 hover:border-red-700 text-red-400 font-bold text-xs transition duration-200 cursor-pointer"
          >
            Clear Map
          </button>

          <div className="w-px h-5 bg-slate-800 mx-1" />

          <button
            onClick={handleSave}
            className="px-3.5 py-1.5 rounded-lg border border-violet-800/80 bg-violet-950/20 hover:bg-violet-950/50 hover:border-violet-600 text-violet-300 font-bold text-xs transition duration-200 cursor-pointer"
          >
            Save Map
          </button>

          <button
            onClick={handleLoad}
            className="px-3.5 py-1.5 rounded-lg border border-emerald-800/80 bg-emerald-950/20 hover:bg-emerald-950/50 hover:border-emerald-600 text-emerald-300 font-bold text-xs transition duration-200 cursor-pointer"
          >
            Load Map
          </button>

          <div className="w-px h-5 bg-slate-800 mx-1" />

          <button
            onClick={handleResetCamera}
            className="px-3.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs transition duration-200 cursor-pointer"
          >
            Reset Camera
          </button>
        </div>
      </header>

      {/* 2. Main Content Split */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Left Side Asset Panel */}
        <AssetPanel 
          selectedAsset={selectedAsset} 
          onSelectAsset={setSelectedAsset} 
        />

        {/* Viewport 3D Canvas */}
        <main className="flex-1 h-full relative">
          <EditorCanvas
            placedObjects={placedObjects}
            selectedAsset={selectedAsset}
            onPlaceObject={handlePlaceObject}
            controlsRef={controlsRef}
          />
        </main>
      </div>

      {/* 3. Footer Status Bar */}
      <footer className="h-8 bg-slate-900 border-t border-slate-800 px-6 flex items-center justify-between text-[11px] text-slate-400 shrink-0 font-medium">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-500 uppercase tracking-wide">Pointer:</span>
          {/* Performant direct element coordinates tracking */}
          <div id="statusbar-coords" className="font-mono text-violet-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            X: 0.00 | Y: 0.00 | Z: 0.00
          </div>
        </div>

        <div className="flex items-center gap-4 font-semibold">
          <div>
            Selected: <span className="text-slate-200">{selectedAsset ? selectedAsset.name : 'None'}</span>
          </div>
          <div className="w-px h-3 bg-slate-800" />
          <div>
            Placed Items: <span className="text-violet-400 font-mono font-bold">{placedObjects.length}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
