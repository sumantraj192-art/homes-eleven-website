import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { ensureDataDir, readCollection } from './config/localDb.js';
import { UPLOADS_DIR } from './middleware/uploadMiddleware.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { seedProperties } from './seeds/seedProperties.js';
import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Parse comma-separated CORS allowlist from CLIENT_ORIGIN
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Allow frontend on :5173 to render images served from :5000/uploads
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const error = new Error(`CORS blocked for origin: ${origin}`);
      error.statusCode = 403;
      return callback(error);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Serve locally uploaded property images statically
app.use('/uploads', express.static(UPLOADS_DIR));

app.use('/api', apiLimiter);

// Health check route
app.get('/api/health', async (req, res) => {
  const properties = await readCollection('properties');
  const enquiries = await readCollection('enquiries');
  res.status(200).json({
    status: 'ok',
    service: 'homes-eleven-server',
    db: 'local-json',
    uploads: 'local-disk',
    counts: {
      properties: properties.length,
      enquiries: enquiries.length,
    },
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);

// 404 & centralized error handling
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  await ensureDataDir();
  await readCollection('enquiries');
  await seedProperties({ onlyIfEmpty: true });

  app.listen(PORT, () => {
    console.log(`[server] Homes Eleven API running on http://localhost:${PORT}`);
    console.log('[server] Storage: local JSON (server/data/) + local uploads (server/uploads/)');
  });
}

startServer().catch((error) => {
  console.error('[startup] Failed to start server:', error.message);
  process.exit(1);
});
