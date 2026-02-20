export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  birthday: string;
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserDto {
  firstName: string;
  lastName: string;
  email: string;
  birthday: string;
  timezone: string;
}

export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  birthday?: string;
  timezone?: string;
}

export interface MessageLog {
  id: string;
  userId: string;
  messageType: 'birthday';
  scheduledDate: string;
  sentAt: Date | null;
  status: 'pending' | 'sent' | 'failed';
  attempts: number;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailServiceRequest {
  email: string;
  message: string;
}

export interface EmailServiceResponse {
  status: string;
  message?: string;
}

export enum MessageStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed'
}
