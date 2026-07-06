import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';

import authRoutes from './routes/authRoutes.js';
import memoryRoutes from './routes/memoryRoutes.js';
import timelineRoutes from './routes/timelineRoutes.js';
import polaroidRoutes from './routes/polaroidRoutes.js';
import letterRoutes from './routes/letterRoutes.js';
import voiceNoteRoutes from './routes/voiceNoteRoutes.js';
import songRoutes from './routes/songRoutes.js';
import dreamRoutes from './routes/dreamRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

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
  res.status(200).json({ success: true, message: 'Our Universe API is alive 💗' });
});

app.use('/api/auth', authRoutes);
app.use('/api/memories', memoryRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/polaroids', polaroidRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/voice-notes', voiceNoteRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/dreams', dreamRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`💗 Our Universe server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });
});

export default app;
