import { Server } from 'http';
import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { logger } from './utils/logger.js';

let server: Server;

// Handle uncaught exceptions globally
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error(err);
  process.exit(1);
});

const bootstrap = async () => {
  // Establish database connection
  await connectDatabase();

  const port = env.PORT;
  server = app.listen(port, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${port}`);
  });
};

bootstrap();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down gracefully...');
  logger.error(err);
  if (server) {
    server.close(() => {
      disconnectDatabase().then(() => {
        process.exit(1);
      });
    });
  } else {
    process.exit(1);
  }
});

// Clean shutdown on SIGTERM
process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully...');
  if (server) {
    server.close(() => {
      disconnectDatabase().then(() => {
        logger.info('💥 Process terminated!');
      });
    });
  } else {
    process.exit(0);
  }
});
