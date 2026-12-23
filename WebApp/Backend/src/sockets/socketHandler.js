// In-memory state storage (will transition to MongoDB/Redis later)
const rooms = {
  lobby: {
    players: {}
  }
};

// Colors list for player avatars
const colors = [
  '#f43f5e', '#ec4899', '#d946ef', '#a855f7', '#8b5cf6',
  '#6366f1', '#3b82f6', '#0ea5e9', '#06b6d4', '#14b8a6', '#10b981'
];

export function handleSockets(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket] New connection established: ${socket.id}`);
    let currentRoom = null;

    // Ping event for checking latency
    socket.on('ping', (callback) => {
      if (typeof callback === 'function') {
        callback();
      }
    });

    // Join room
    socket.on('joinRoom', (roomId = 'lobby') => {
      currentRoom = roomId;
      socket.join(roomId);

      // Create room structure if missing
      if (!rooms[roomId]) {
        rooms[roomId] = { players: {} };
      }

      // Assign random color and position
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      // Calculate stable position based on socket.id hashCode
      let hash = 0;
      for (let i = 0; i < socket.id.length; i++) {
        hash = socket.id.charCodeAt(i) + ((hash << 5) - hash);
      }
      const angle = Math.abs(hash % 360) * (Math.PI / 180);
      const radius = 3 + (Math.abs(hash) % 6);
      const position = [Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius];

      rooms[roomId].players[socket.id] = {
        id: socket.id,
        color: randomColor,
        position: position,
        joinedAt: Date.now()
      };

      console.log(`[Socket] Player ${socket.id} joined room "${roomId}"`);

      // 1. Send current room state back to the newly joined player
      socket.emit('roomState', rooms[roomId]);

      // 2. Broadcast to other players that someone new joined
      socket.to(roomId).emit('playerJoined', rooms[roomId].players[socket.id]);
    });

    // Handle Player position sync
    socket.on('move', (position) => {
      if (currentRoom && rooms[currentRoom]?.players[socket.id]) {
        rooms[currentRoom].players[socket.id].position = position;
        // Broadcast new position to everyone in the room
        socket.to(currentRoom).emit('playersUpdate', rooms[currentRoom].players);
      }
    });

    // Handle Socket Disconnections
    socket.on('disconnect', () => {
      console.log(`[Socket] Player disconnected: ${socket.id}`);
      if (currentRoom && rooms[currentRoom]?.players[socket.id]) {
        delete rooms[currentRoom].players[socket.id];
        // Notify others in room
        socket.to(currentRoom).emit('playerLeft', socket.id);
      }
    });
  });
}
