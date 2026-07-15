import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
// Circular with notificationService (it imports emitToUser from here) — safe,
// because both sides only call the imported function at runtime, never during
// module evaluation.
import { notifyPartner } from './services/notificationService.js';

let io = null;

// Hearts anti-spam: the live burst relays on every tap, but the persisted
// notification + web push fire at most once per sender per cooldown window.
const HEARTS_NOTIFY_COOLDOWN_MS = 5 * 60 * 1000;
const lastHeartsNotify = new Map(); // userId -> timestamp of last notification

// Photo-booth rooms: code -> { members: [socketId, socketId] }.
// First joiner is the host; rooms die when the last member leaves.
const boothRooms = new Map();

const boothRoomOf = (socket) => {
  for (const [code, room] of boothRooms) {
    if (room.members.includes(socket.id)) return code;
  }
  return null;
};

const leaveBooth = (socket) => {
  const code = boothRoomOf(socket);
  if (!code) return;
  const room = boothRooms.get(code);
  room.members = room.members.filter((id) => id !== socket.id);
  socket.leave(`booth:${code}`);
  socket.to(`booth:${code}`).emit('booth:peer-left');
  if (room.members.length === 0) boothRooms.delete(code);
};

export const initSocket = (httpServer) => {
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim());

  io = new Server(httpServer, {
    cors: { origin: allowedOrigins, credentials: true },
    maxHttpBufferSize: 5e6, // booth photos travel as ~150KB data URLs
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

  io.on('connection', (socket) => {
    // Each user gets a private room so we can target them from anywhere.
    socket.join(`user:${socket.userId}`);

    // ---- shared photo booth ----------------------------------------------
    socket.on('booth:join', ({ code, name } = {}, cb) => {
      const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (!clean) return cb?.({ error: 'Invalid booth code' });

      let room = boothRooms.get(clean);
      if (!room) {
        room = { members: [], names: {} };
        boothRooms.set(clean, room);
      }
      if (!room.members.includes(socket.id)) {
        if (room.members.length >= 2) return cb?.({ error: 'This booth is already full' });
        room.members.push(socket.id);
      }
      room.names[socket.id] = name || 'Partner';
      socket.join(`booth:${clean}`);

      const isHost = room.members[0] === socket.id;
      const peerId = room.members.find((id) => id !== socket.id);
      socket.to(`booth:${clean}`).emit('booth:peer-joined', { name: name || 'Partner' });
      return cb?.({
        role: isHost ? 'host' : 'guest',
        peerPresent: !!peerId,
        peerName: peerId ? room.names[peerId] : null,
      });
    });

    // WebRTC signaling relay (offer / answer / ICE candidates)
    socket.on('booth:signal', (payload) => {
      const code = boothRoomOf(socket);
      if (code) socket.to(`booth:${code}`).emit('booth:signal', payload);
    });

    // Host starts a round; everyone (host included) gets the same tick.
    socket.on('booth:start', ({ round } = {}) => {
      const code = boothRoomOf(socket);
      const room = code && boothRooms.get(code);
      if (!room || room.members[0] !== socket.id) return; // host only
      io.to(`booth:${code}`).emit('booth:countdown', { round: round || 1 });
    });

    // Relay a captured photo to the partner.
    socket.on('booth:photo', (payload) => {
      const code = boothRoomOf(socket);
      if (code) socket.to(`booth:${code}`).emit('booth:photo', payload);
    });

    // "Thinking of you" hearts — the burst relays live on every tap; the
    // notification + push are throttled to one per sender per 5 minutes.
    socket.on('hearts:send', (payload, cb) => {
      socket.broadcast.emit('hearts:burst', { name: payload?.name || 'Your love' });

      const last = lastHeartsNotify.get(socket.userId) || 0;
      if (Date.now() - last >= HEARTS_NOTIFY_COOLDOWN_MS) {
        lastHeartsNotify.set(socket.userId, Date.now());
        notifyPartner(socket.userId, 'hearts');
      }

      cb?.({ delivered: io.sockets.sockets.size - 1 }); // lets the sender know if anyone was there
    });

    socket.on('booth:leave', () => leaveBooth(socket));
    socket.on('disconnect', () => leaveBooth(socket));
  });

  return io;
};

export const emitToUser = (userId, event, payload) => {
  io?.to(`user:${String(userId)}`).emit(event, payload);
};
