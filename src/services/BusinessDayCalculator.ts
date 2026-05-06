import { HolidayResolver } from "./HolidayResolver";
import { addDays, isWeekend } from "../utils/dateParser";

export class BusinessDayCalculator {
  constructor(private resolver: HolidayResolver) {}

  nextBusinessDay(startDate: string, days: number): {
    resultDate: string;
    skippedDates: string[];
  } {
    let current = startDate;
    let count = 0;
    const skippedDates: string[] = [];

    while (count < days) {
      current = addDays(current, 1);
      if (isWeekend(current) || this.resolver.isHoliday(current)) {
        skippedDates.push(current);
      } else {
        count++;
      }
    }
    return { resultDate: current, skippedDates };
  }

  businessDaysBetween(startDate: string, endDate: string): {
    businessDays: number;
    totalDays: number;
    holidays: number;
    weekends: number;
  } {
    let current = startDate;
    let businessDays = 0;
    let holidays = 0;
    let weekends = 0;
    let totalDays = 0;

    while (current < endDate) {
      if (isWeekend(current)) {
        weekends++;
      } else if (this.resolver.isHoliday(current)) {
        holidays++;
      } else {
        businessDays++;
      }
      totalDays++;
      current = addDays(current, 1);
    }
    return { businessDays, totalDays, holidays, weekends };
  }
}
