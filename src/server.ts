import { App } from './app';
import { BirthdayScheduler } from './scheduler/birthdayScheduler';
import { DatabaseManager } from './models/database';
import { config } from './config';

DatabaseManager.getInstance();

const app = new App();
app.listen(config.port);

const scheduler = new BirthdayScheduler();
scheduler.start();

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  scheduler.stop();
  DatabaseManager.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  scheduler.stop();
  DatabaseManager.close();
  process.exit(0);
});
