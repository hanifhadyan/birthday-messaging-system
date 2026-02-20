import { format, parseISO } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

export class DateUtils {
  public static getCurrentTimeInTimezone(timezone: string): Date {
    const now = new Date();
    return toZonedTime(now, timezone);
  }

  public static formatDate(date: Date): string {
    return format(date, 'yyyy-MM-dd');
  }

  public static isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  public static isBirthday(birthday: string, checkDate: Date): boolean {
    const birthdayDate = parseISO(birthday);
    return (
      birthdayDate.getMonth() === checkDate.getMonth() &&
      birthdayDate.getDate() === checkDate.getDate()
    );
  }
}
