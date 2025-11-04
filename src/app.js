import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import httpStatus from 'http-status';
import config from './config/config.js';
import morgan from './config/morgan.js';
import routes from './routes/v1/index.js';
import ApiError from './utils/ApiError.js';
import { errorConverter, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Logging
if (config.env !== 'test') {
  app.use(morgan.successHandler);
  app.use(morgan.errorHandler);
}

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.clientUrl,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Compression
app.use(compression());

// Static files
app.use(express.static('public'));

// API routes
app.use('/api/v1', routes);

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(process.cwd() + '/public/index.html');
});

// Handle 404
app.use((req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// Error handling
app.use(errorConverter);
app.use(errorHandler);

// Database connection
mongoose.connect(config.mongoose.url, config.mongoose.options)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Start server
app.listen(config.port, () => {
  console.log(`🚀 Server running on port ${config.port}`);
  console.log(`📊 Environment: ${config.env}`);
  console.log(`🔗 Client URL: ${config.clientUrl}`);
});

export default app;