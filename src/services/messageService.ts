import { UserModel } from '../models/userModel';
import { MessageLogModel } from '../models/messageLogModel';
import { EmailService } from './emailService';
import { MessageLog, MessageStatus, User } from '../types';
import { format } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

export class MessageService {
  private userModel: UserModel;
  private messageLogModel: MessageLogModel;
  private emailService: EmailService;

  constructor() {
    this.userModel = new UserModel();
    this.messageLogModel = new MessageLogModel();
    this.emailService = new EmailService();
  }

  public async processBirthdayMessages(): Promise<void> {
    console.log('Starting birthday message processing...');

    try {
      const users = this.userModel.findAll();
      console.log(`Found ${users.length} users to check`);

      for (const user of users) {
        await this.checkAndScheduleMessage(user);
      }

      await this.sendPendingMessages();
    } catch (error) {
      console.error('Error processing birthday messages:', error);
    }
  }

  private async checkAndScheduleMessage(user: User): Promise<void> {
    try {
      const now = new Date();
      const userTimezone = user.timezone;

      const userLocalTime = toZonedTime(now, userTimezone);
      const currentHour = userLocalTime.getHours();

      const userBirthday = new Date(user.birthday);
      const isBirthday =
        userLocalTime.getMonth() === userBirthday.getMonth() &&
        userLocalTime.getDate() === userBirthday.getDate();

      if (!isBirthday) {
        return;
      }

      if (currentHour !== 9) {
        return;
      }

      const scheduledDate = format(userLocalTime, 'yyyy-MM-dd');

      const existingLog = this.messageLogModel.findByUserAndDate(
        user.id,
        'birthday',
        scheduledDate
      );

      if (existingLog) {
        if (existingLog.status === MessageStatus.SENT) {
          return;
        }
        return;
      }

      this.messageLogModel.create(user.id, 'birthday', scheduledDate);
      console.log(
        `Scheduled birthday message for ${user.firstName} ${user.lastName} (${user.email})`
      );
    } catch (error) {
      console.error(`Error checking message for user ${user.id}:`, error);
    }
  }

  private async sendPendingMessages(): Promise<void> {
    const pendingMessages = this.messageLogModel.findPendingMessages();
    console.log(`Found ${pendingMessages.length} pending messages to send`);

    for (const messageLog of pendingMessages) {
      await this.sendMessage(messageLog);
    }
  }

  private async sendMessage(messageLog: MessageLog): Promise<void> {
    try {
      const user = this.userModel.findById(messageLog.userId);
      if (!user) {
        console.error(`User not found for message ${messageLog.id}`);
        this.messageLogModel.updateStatus(
          messageLog.id,
          MessageStatus.FAILED,
          'User not found'
        );
        return;
      }

      const now = new Date();
      const userLocalTime = toZonedTime(now, user.timezone);
      const currentDate = format(userLocalTime, 'yyyy-MM-dd');

      if (currentDate < messageLog.scheduledDate) {
        return;
      }

      this.messageLogModel.incrementAttempts(messageLog.id);

      const message = `Hey, ${user.firstName} ${user.lastName} it's your birthday!`;
      const result = await this.emailService.sendEmail(user.email, message);

      if (result.success) {
        this.messageLogModel.updateStatus(messageLog.id, MessageStatus.SENT);
        console.log(
          `Successfully sent birthday message to ${user.email}`
        );
      } else {
        this.messageLogModel.updateStatus(
          messageLog.id,
          MessageStatus.FAILED,
          result.error || 'Unknown error'
        );
        console.error(
          `Failed to send birthday message to ${user.email}: ${result.error}`
        );
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.messageLogModel.updateStatus(
        messageLog.id,
        MessageStatus.FAILED,
        errorMessage
      );
      console.error(`Error sending message ${messageLog.id}:`, errorMessage);
    }
  }

  public async recoverUnsentMessages(): Promise<void> {
    console.log('Starting recovery of unsent messages...');

    try {
      const pendingMessages = this.messageLogModel.findPendingMessages();
      console.log(`Found ${pendingMessages.length} unsent messages`);

      for (const messageLog of pendingMessages) {
        await this.sendMessage(messageLog);
      }

      console.log('Recovery complete');
    } catch (error) {
      console.error('Error during recovery:', error);
    }
  }
}
