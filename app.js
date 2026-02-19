import express from 'express';
import morgan from 'morgan';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';

import {ApiError} from './src/utils/apiError.js';
import {globalError} from './src/middlewares/globalError.js';
import {databaseConnection} from './config/databaseConnection.js';
import {mountRoutes} from './src/routes/index.js';
import logger from './src/utils/logger.js';
import {Variables} from "./config/variables.js";


databaseConnection();
const app = express();

// Trust proxy for production (behind load balancer)
if (Variables.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// CORS configuration
const corsOptions = {
    origin: Variables.NODE_ENV === 'production'
        ? process.env.FRONTEND_URL || false
        : ['http://localhost:3000', 'http://127.0.0.1:3000'], // Allow local development
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};
app.use(cors(corsOptions));

// Security middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: Variables.NODE_ENV === 'production' ? 100 : 1000, // More lenient in development
    message: {
        status: 'error',
        message: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.ip === '127.0.0.1' && Variables.NODE_ENV === 'development', // Skip for localhost in dev
});
app.use('/api/', limiter);

// Compression
app.use(compression({
    level: 6, // Compression level (1-9)
    threshold: 1024, // Only compress responses larger than 1KB
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
if (Variables.NODE_ENV === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined', {
        stream: { write: (message) => logger.info(message.trim()) }
    }));
}

// Add request ID for tracking
app.use((req, res, next) => {
    req.id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    res.setHeader('X-Request-ID', req.id);
    next();
});

mountRoutes(app);

app.get('/api/v1/', (req, res) => {
    res.send(`<h1>Welcome To My Store</h1>`);
});

// Health check endpoint with more details
app.get('/health', (req, res) => {
    const healthCheck = {
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: Variables.NODE_ENV,
        version: process.env.npm_package_version || '1.0.0',
        memory: process.memoryUsage(),
        pid: process.pid,
    };
    res.status(200).json(healthCheck);
});

// API info endpoint
app.get('/api/v1/info', (req, res) => {
    res.status(200).json({
        name: 'E-Commerce Store API',
        version: '1.0.0',
        description: 'REST API for e-commerce store management',
        environment: Variables.NODE_ENV,
        endpoints: {
            auth: '/api/v1/userAuth',
            users: '/api/v1/user',
            admins: '/api/v1/admin',
            health: '/health',
        },
    });
});

app.use((req, res, next) => {
    next(new ApiError(`Can't find this route: ${req.originalUrl}`, 404));
});

app.use(globalError);

const PORT = Variables.PORT || 6001;
const server = app.listen(PORT, () => {
    logger.info(`Server started on port ${PORT} in ${Variables.NODE_ENV} mode`);
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);
    server.close((err) => {
        if (err) {
            logger.error('Error during server shutdown:', err);
            process.exit(1);
        }
        logger.info('Server closed successfully');
        process.exit(0);
    });
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', err);
    server.close(() => {
        logger.error('Shutting down due to unhandled rejection...');
        process.exit(1);
    });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    process.exit(1);
});

// Handle termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));