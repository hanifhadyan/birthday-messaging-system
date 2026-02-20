import axios from 'axios';
import { EmailService } from '../../services/emailService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('EmailService', () => {
  let emailService: EmailService;

  beforeEach(() => {
    emailService = new EmailService();
    jest.clearAllMocks();
  });

  describe('sendEmail', () => {
    it('should send email successfully on first attempt', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        status: 200,
        data: { status: 'success' },
      });

      const result = await emailService.sendEmail(
        'test@example.com',
        'Test message'
      );

      expect(result.success).toBe(true);
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and eventually succeed', async () => {
      mockedAxios.post
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          status: 200,
          data: { status: 'success' },
        });

      const result = await emailService.sendEmail(
        'test@example.com',
        'Test message'
      );

      expect(result.success).toBe(true);
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    });

    it('should fail after max retry attempts', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network error'));

      const result = await emailService.sendEmail(
        'test@example.com',
        'Test message'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockedAxios.post).toHaveBeenCalledTimes(3); // Default retry attempts
    });
  });
});
