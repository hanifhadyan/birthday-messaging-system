import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  emailService: {
    url: process.env.EMAIL_SERVICE_URL || 'https://email-service.digitalenvision.com.au',
    apiKey: process.env.EMAIL_API_KEY || '',
  },
  scheduler: {
    cronExpression: process.env.BIRTHDAY_CHECK_CRON || '0 * * * *',
    retryAttempts: parseInt(process.env.MESSAGE_RETRY_ATTEMPTS || '3', 10),
    retryDelayMs: parseInt(process.env.MESSAGE_RETRY_DELAY_MS || '5000', 10),
  },
  database: {
    path: process.env.DATABASE_PATH || './data/birthday.db',
  },
};
