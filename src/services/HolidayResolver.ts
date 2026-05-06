import { HolidayDataStore, Holiday } from "../data/HolidayDataStore";
import { isWeekend } from "../utils/dateParser";

export class HolidayResolver {
  constructor(private store: HolidayDataStore) {}

  resolve(date: string): Holiday | null {
    return this.store.get(date) ?? null;
  }

  isHoliday(date: string): boolean {
    return this.resolve(date) !== null;
  }

  isBusinessDay(date: string): boolean {
    return !isWeekend(date) && !this.isHoliday(date);
  }
}
