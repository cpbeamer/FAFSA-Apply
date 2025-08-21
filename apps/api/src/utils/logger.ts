import winston from 'winston'
import { config } from '../config'

const logLevel = config.NODE_ENV === 'production' ? 'info' : 'debug'

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
)

export const logger = winston.createLogger({
  level: logLevel,
  format: logFormat,
  defaultMeta: { service: 'fafsa-api' },
  transports: [
    new winston.transports.Console({
      format: config.NODE_ENV === 'production' 
        ? logFormat 
        : winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          ),
    }),
    new winston.transports.File({ 
      filename: 'error.log', 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({ 
      filename: 'combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
})

if (config.NODE_ENV !== 'production') {
  logger.debug('Logger initialized in development mode')
}