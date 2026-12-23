import React, { useState, useEffect } from 'react';
import { useMultiplayer } from '../multiplayer/MultiplayerContext';
import { InteractionPrompt } from '../../game/interaction/InteractionPrompt.js';

export default function HUD() {
  const { isConnected, players, roomId, latency, connect, disconnect } = useMultiplayer();
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState([
    { system: true, text: 'Welcome to the Social Space!' },
    { system: true, text: 'Use Orbit Controls to explore the scene.' },
  ]);
  const [activePrompt, setActivePrompt] = useState(null);

  // Subscribe to the global interaction prompt state
  useEffect(() => {
    const unsubscribe = InteractionPrompt.subscribe((prompt) => {
      setActivePrompt(prompt);
    });
    return unsubscribe;
  }, []);

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    // Append locally for now as skeleton
    setChatLog((prev) => [...prev, { system: false, sender: 'You', text: chatInput.trim() }]);
    setChatInput('');
  };

  const activePlayersCount = Object.keys(players).length;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-6 select-none">
      {/* Top Bar */}
      <header className="flex justify-between items-start pointer-events-auto">
        {/* Title and Room Card */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-2xl p-4 shadow-2xl flex flex-col gap-1 transition-all hover:border-violet-500/50">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-violet-500 animate-pulse shadow-[0_0_8px_#8b5cf6]" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent tracking-wide">
              Social Dice Wall
            </h1>
          </div>
          <div className="text-xs text-slate-400 font-medium">
            Room: <span className="text-violet-300 font-bold">{roomId}</span>
          </div>
        </div>

        {/* Server Status Panel */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 min-w-[200px] transition-all hover:border-violet-500/50">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Server Connection</span>
            <span className={`relative flex h-2 w-2 ${isConnected ? 'text-emerald-400' : 'text-rose-500'}`}>
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
            </span>
          </div>
          
          <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-2.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Status:</span>
              <span className={`font-semibold ${isConnected ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isConnected ? 'Connected' : 'Offline'}
              </span>
            </div>
            {isConnected && (
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Ping:</span>
                <span className="text-violet-400 font-semibold">{latency} ms</span>
              </div>
            )}
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Active Players:</span>
              <span className="text-violet-400 font-semibold">{isConnected ? activePlayersCount + 1 : 1}</span>
            </div>
          </div>

          <button
            onClick={isConnected ? disconnect : connect}
            className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold transition-all duration-300 cursor-pointer ${
              isConnected
                ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 hover:border-rose-500/50'
                : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-500/50'
            }`}
          >
            {isConnected ? 'Disconnect' : 'Connect to Server'}
          </button>
        </div>
      </header>

      {/* Middle/Bottom Split (Chat and Help) */}
      <footer className="flex justify-between items-end gap-6 mt-auto">
        {/* Chat Panel */}
        <div className="w-80 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 pointer-events-auto transition-all hover:border-violet-500/50">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Chat Feed</h2>
          
          <div className="h-40 overflow-y-auto pr-1 flex flex-col gap-2 scrollbar-thin scrollbar-thumb-slate-800">
            {chatLog.map((msg, idx) => (
              <div key={idx} className="text-xs break-all">
                {msg.system ? (
                  <span className="text-slate-500 italic">{msg.text}</span>
                ) : (
                  <p>
                    <span className="font-bold text-violet-400">{msg.sender}: </span>
                    <span className="text-slate-200">{msg.text}</span>
                  </p>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2 border-t border-slate-800 pt-2.5">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-slate-950/50 border border-slate-800 rounded-lg py-1 px-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              className="bg-violet-600/30 hover:bg-violet-600/50 border border-violet-500/30 text-violet-200 text-xs font-semibold py-1 px-3 rounded-lg transition-all cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>

        {/* controls guide */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-2xl p-4 shadow-2xl flex flex-col gap-2 max-w-[240px] pointer-events-auto transition-all hover:border-violet-500/50">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Controls</h2>
          <ul className="text-xs text-slate-300 flex flex-col gap-1.5">
            <li className="flex items-center gap-2">
              <kbd className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 rounded font-mono text-[10px] text-slate-400">Left Click</kbd>
              <span>+ Drag to Rotate</span>
            </li>
            <li className="flex items-center gap-2">
              <kbd className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 rounded font-mono text-[10px] text-slate-400">Scroll</kbd>
              <span>to Zoom Camera</span>
            </li>
            <li className="flex items-center gap-2">
              <kbd className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 rounded font-mono text-[10px] text-slate-400">Right Click</kbd>
              <span>+ Drag to Pan</span>
            </li>
          </ul>
        </div>
      </footer>

      {/* Dynamic Interaction Prompt Card */}
      {activePrompt && (
        <div className="absolute bottom-48 right-6 bg-slate-900/90 border border-amber-500/40 text-slate-100 px-4 py-2.5 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md flex items-center gap-3 z-50 pointer-events-auto transition-all animate-bounce">
          <span className="flex items-center justify-center w-7 h-7 bg-amber-500 text-slate-950 rounded-full font-mono text-sm font-extrabold border-2 border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]">
            E
          </span>
          <div className="flex flex-col">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider leading-none">Interact</span>
            <span className="text-xs font-bold text-slate-100 uppercase tracking-wide mt-0.5">{activePrompt.name || activePrompt.type}</span>
          </div>
        </div>
      )}
    </div>
  );
}
