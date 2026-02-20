import * as cron from 'node-cron';
import { MessageService } from '../services/messageService';
import { config } from '../config';

export class BirthdayScheduler {
  private messageService: MessageService;
  private task: cron.ScheduledTask | null = null;
  private isProcessing = false;

  constructor() {
    this.messageService = new MessageService();
  }

  public start(): void {
    const cronExpression = config.scheduler.cronExpression;

    console.log(`Starting birthday scheduler with cron: ${cronExpression}`);

    if (!cron.validate(cronExpression)) {
      throw new Error(`Invalid cron expression: ${cronExpression}`);
    }

    this.task = cron.schedule(cronExpression, async () => {
      if (this.isProcessing) {
        console.log('Previous processing still in progress, skipping...');
        return;
      }

      this.isProcessing = true;
      try {
        await this.messageService.processBirthdayMessages();
      } catch (error) {
        console.error('Error in scheduled task:', error);
      } finally {
        this.isProcessing = false;
      }
    });

    console.log('Birthday scheduler started');

    this.runRecovery();
  }

  public stop(): void {
    if (this.task) {
      this.task.stop();
      console.log('Birthday scheduler stopped');
    }
  }

  private async runRecovery(): Promise<void> {
    console.log('Running initial recovery check...');
    try {
      await this.messageService.recoverUnsentMessages();
    } catch (error) {
      console.error('Error during initial recovery:', error);
    }
  }

  public async triggerManually(): Promise<void> {
    if (this.isProcessing) {
      throw new Error('Processing is already in progress');
    }

    this.isProcessing = true;
    try {
      await this.messageService.processBirthdayMessages();
    } finally {
      this.isProcessing = false;
    }
  }
}
