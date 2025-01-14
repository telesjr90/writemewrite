/**
 * Log levels supported by the logger.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Log categories for different parts of the application.
 */
export type LogCategory = 'ui' | 'worker' | 'analysis' | 'system' | 'store' | 'hooks' | 'editor';

/**
 * Configuration options for the logger.
 */
interface LoggerConfig {
  /** Minimum log level to display */
  minLevel: LogLevel;
  /** Whether to include timestamps in logs */
  showTimestamp: boolean;
  /** Whether to include log category in logs */
  showCategory: boolean;
  /** Custom log formatter function */
  formatter?: (level: LogLevel, category: LogCategory, message: string) => string;
}

/**
 * Logger class for consistent logging across the application.
 */
export class Logger {
  private static instance: Logger;
  private config: LoggerConfig = {
    minLevel: 'info',
    showTimestamp: true,
    showCategory: true
  };

  private readonly levelPriority: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3
  };

  private constructor() {}

  /**
   * Get the singleton instance of the logger.
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Configure the logger.
   * @param config - Logger configuration options
   */
  public configure(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Log a debug message.
   * @param category - Category of the log
   * @param message - Message to log
   * @param data - Optional data to include
   */
  public debug(category: LogCategory, message: string, data?: unknown): void {
    this.log('debug', category, message, data);
  }

  /**
   * Log an info message.
   * @param category - Category of the log
   * @param message - Message to log
   * @param data - Optional data to include
   */
  public info(category: LogCategory, message: string, data?: unknown): void {
    this.log('info', category, message, data);
  }

  /**
   * Log a warning message.
   * @param category - Category of the log
   * @param message - Message to log
   * @param data - Optional data to include
   */
  public warn(category: LogCategory, message: string, data?: unknown): void {
    this.log('warn', category, message, data);
  }

  /**
   * Log an error message.
   * @param category - Category of the log
   * @param message - Message to log
   * @param error - Optional error object
   */
  public error(category: LogCategory, message: string, error?: Error): void {
    this.log('error', category, message, error);
  }

  private log(level: LogLevel, category: LogCategory, message: string, data?: unknown): void {
    if (this.levelPriority[level] < this.levelPriority[this.config.minLevel]) {
      return;
    }

    const timestamp = this.config.showTimestamp ? new Date().toISOString() : '';
    const categoryStr = this.config.showCategory ? `[${category}]` : '';
    const formattedMessage = this.config.formatter
      ? this.config.formatter(level, category, message)
      : `${timestamp} ${level.toUpperCase()} ${categoryStr} ${message}`;

    switch (level) {
      case 'debug':
        console.debug(formattedMessage, data || '');
        break;
      case 'info':
        console.info(formattedMessage, data || '');
        break;
      case 'warn':
        console.warn(formattedMessage, data || '');
        break;
      case 'error':
        console.error(formattedMessage, data || '');
        if (data instanceof Error) {
          console.error(data.stack);
        }
        break;
    }
  }
}

/**
 * Create a logger instance for a specific category.
 * @param category - Category for the logger
 */
export function createLogger(category: LogCategory) {
  const logger = Logger.getInstance();

  return {
    debug: (message: string, data?: unknown) => logger.debug(category, message, data),
    info: (message: string, data?: unknown) => logger.info(category, message, data),
    warn: (message: string, data?: unknown) => logger.warn(category, message, data),
    error: (message: string, error?: Error) => logger.error(category, message, error)
  };
}
