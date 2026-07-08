import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io = null;

export const initSocket = (httpServer) => {
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim());

  io = new Server(httpServer, {
    cors: { origin: allowedOrigins, credentials: true },
  });

  // Same JWT the REST API uses, passed via the socket handshake.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Not authenticated'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = String(decoded.id);
      return next();
    } catch {
      return next(new Error('Not authenticated'));
    }
  });

  // Each user gets a private room so we can target them from anywhere.
  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
  });

  return io;
};

export const emitToUser = (userId, event, payload) => {
  io?.to(`user:${String(userId)}`).emit(event, payload);
};
