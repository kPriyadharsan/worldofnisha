import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { handleSockets } from './src/sockets/socketHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all local development requests
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

// Basic health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'RollDice Social Server is running!',
    timestamp: new Date().toISOString()
  });
});

const httpServer = createServer(app);

// Initialize Socket.IO Server
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Attach socket event listeners
handleSockets(io);

// Start server listening
httpServer.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(` Server is running on port ${PORT}`);
  console.log(` Health Check: http://localhost:${PORT}`);
  console.log(`=========================================`);
});
