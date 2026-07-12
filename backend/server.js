import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';
import { initSocket } from './socket.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';

import authRoutes from './routes/authRoutes.js';
import memoryRoutes from './routes/memoryRoutes.js';
import timelineRoutes from './routes/timelineRoutes.js';
import stripRoutes from './routes/stripRoutes.js';
import letterRoutes from './routes/letterRoutes.js';
import voiceNoteRoutes from './routes/voiceNoteRoutes.js';
import songRoutes from './routes/songRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import ideaRoutes from './routes/ideaRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import userRoutes from './routes/userRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import pushRoutes from './routes/pushRoutes.js';
import { initWebPush } from './services/webpush.js';
import { startEventReminders } from './services/eventReminders.js';

dotenv.config();
initWebPush();

const app = express();

// Security
app.use(helmet());

// CORS - only allow the configured client URL in production
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Ourverse API is alive 💗' });
});

app.use('/api/auth', authRoutes);
app.use('/api/memories', memoryRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/strips', stripRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/voice-notes', voiceNoteRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/ideas', ideaRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/push', pushRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Render's free tier spins the service down after ~15 min without traffic;
// ping our own public health endpoint every 14 min to stay awake.
const startKeepAlive = () => {
  const base = process.env.SELF_PING_URL || process.env.RENDER_EXTERNAL_URL;
  if (process.env.NODE_ENV !== 'production' || !base) return;
  const pingUrl = `${base.replace(/\/$/, '')}/api/health`;
  const intervalMs = 14 * 60 * 1000;
  setInterval(() => {
    fetch(pingUrl).catch(() => {});
  }, intervalMs);
  console.log(`⏰ Keep-alive ping enabled → ${pingUrl} every 14 min`);
};

const server = http.createServer(app);
initSocket(server);

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`💗 Ourverse server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    startKeepAlive();
    startEventReminders();
  });
});

export default app;
