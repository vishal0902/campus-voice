import express from 'express';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import authRoutes from './routes/auth.routes.js';
import complaintsRoutes from './routes/complaints.routes.js';
import trackRoutes from './routes/track.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { notFoundHandler, errorHandler } from './middleware/error.js';

const app = express();

// Restrict CORS to the configured frontend origin only (read dynamically after dotenv loads)
app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
      // Allow requests with no Origin header (like curl) and requests from CLIENT_URL
      if (!origin || origin === allowedOrigin) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON request bodies (kept small to avoid oversized payloads)
app.use(express.json({ limit: '100kb' }));

// Strip '$' and '.' keys from user input to defend against NoSQL injection
app.use(mongoSanitize());

// Simple health check route (returns no user or server secrets)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/track', trackRoutes);
app.use('/api/admin', adminRoutes);

// 404 and central error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
