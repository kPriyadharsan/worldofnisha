import React, { createContext, useContext, useEffect, useState } from 'react';
import { useGameRuntime } from '../../game/GameRuntimeAdapter';

const MultiplayerContext = createContext(null);

export const MultiplayerProvider = ({ children }) => {
  const runtime = useGameRuntime();
  const [isConnected, setIsConnected] = useState(false);
  const [players] = useState({});
  const [roomId] = useState('lobby');

  useEffect(() => {
    if (!runtime) return;

    // Poll the GameState for network status (can be replaced by EventBus later)
    const interval = setInterval(() => {
      const connected = !!runtime.gameState.get('network.connected');
      setIsConnected((prev) => (prev !== connected ? connected : prev));
    }, 500);

    return () => clearInterval(interval);
  }, [runtime]);

  const value = {
    isConnected,
    players, // Kept empty object to avoid breaking legacy UI props during transition
    roomId,
    latency: 0
  };

  return (
    <MultiplayerContext.Provider value={value}>
      {children}
    </MultiplayerContext.Provider>
  );
};

export const useMultiplayer = () => {
  const context = useContext(MultiplayerContext);
  if (!context) {
    throw new Error('useMultiplayer must be used within a MultiplayerProvider');
  }
  return context;
};

