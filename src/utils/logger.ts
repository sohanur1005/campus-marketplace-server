import { env } from '../config/env.js';

export const logger = {
  info: (message: string, ...meta: unknown[]) => {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`, ...meta);
  },
  warn: (message: string, ...meta: unknown[]) => {
    console.warn(`[WARN] ${new Date().toISOString()}: ${message}`, ...meta);
  },
  error: (message: string | Error, ...meta: unknown[]) => {
    const errorMsg = message instanceof Error ? message.stack || message.message : message;
    console.error(`[ERROR] ${new Date().toISOString()}: ${errorMsg}`, ...meta);
  },
  debug: (message: string, ...meta: unknown[]) => {
    if (env.NODE_ENV === 'development') {
      console.log(`[DEBUG] ${new Date().toISOString()}: ${message}`, ...meta);
    }
  },
};
