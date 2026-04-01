import http from 'http';
import config from './config';
import Database from './config/database';
import createApp from './app';
import initializeSocketServer from './socket';
import logger from './utils/logger';

/**
 * Server Entry Point
 * Initializes and starts the HTTP server with Socket.IO
 */

/**
 * Starts the application server
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    logger.info('Connecting to MongoDB...');
    await Database.connect();

    // Create Express app
    const app = createApp();

    // Create HTTP server
    const httpServer = http.createServer(app);

    // Initialize Socket.IO
    initializeSocketServer(httpServer);

    // Start listening
    httpServer.listen(config.port, () => {
      logger.info('='.repeat(50));
      logger.info(`🚀 CodeCollab Server Started`);
      logger.info(`📍 Environment: ${config.env}`);
      logger.info(`🌐 Server running on port: ${config.port}`);
      logger.info(`🔗 API URL: http://localhost:${config.port}`);
      logger.info(`🔌 WebSocket URL: ws://localhost:${config.port}`);
      logger.info(`💚 Health check: http://localhost:${config.port}/health`);
      logger.info('='.repeat(50));
    });

    // Graceful shutdown handlers
    const gracefulShutdown = async (signal: string) => {
      logger.info(`\n${signal} received. Starting graceful shutdown...`);

      // Stop accepting new connections
      httpServer.close(async () => {
        logger.info('HTTP server closed');

        // Close database connection
        await Database.disconnect();

        logger.info('Graceful shutdown completed');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('UNHANDLED_REJECTION');
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
