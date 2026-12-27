import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDB, disconnectDB, getDbStatus } from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isProd = process.env.NODE_ENV === 'production';

// Trust reverse proxy (Render / Railway / Nginx) so rate limiting uses real visitor IPs
// and secure cookies / req.protocol work accurately behind HTTPS termination.
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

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
app.use('/api', apiLimiter);

let cloudinaryReady = false;

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'homes-eleven-server',
    db: getDbStatus(),
    cloudinary: cloudinaryReady ? 'configured' : 'not-configured',
    email:
      process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD
        ? 'configured'
        : 'not-configured',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

let httpServer;

function validateProductionEnv() {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. Set them in server/.env or your hosting dashboard.`
    );
  }
  if (isProd && process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
}

async function startServer() {
  validateProductionEnv();
  cloudinaryReady = configureCloudinary();
  await connectDB();

  httpServer = app.listen(PORT, () => {
    console.log(`[server] Homes Eleven API running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

async function shutdown(signal) {
  console.log(`\n[shutdown] Received ${signal}. Closing server gracefully...`);
  try {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      });
    }
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[shutdown] Error during graceful shutdown:', error.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((error) => {
  console.error('[startup] Failed to start server:', error.message);
  process.exit(1);
});
