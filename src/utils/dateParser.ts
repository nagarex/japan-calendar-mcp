export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const MIN_YEAR = 1970;
export const MAX_YEAR = 2050;

export function validateDate(date: string): void {
  if (!DATE_REGEX.test(date)) {
    throw new Error(`INVALID_DATE_FORMAT: ${date} は YYYY-MM-DD 形式で入力してください`);
  }
  const year = parseInt(date.substring(0, 4), 10);
  if (year < MIN_YEAR || year > MAX_YEAR) {
    throw new Error(`DATE_OUT_OF_RANGE: 対応範囲は ${MIN_YEAR}〜${MAX_YEAR} 年です`);
  }
}

export function isWeekend(date: string): boolean {
  // 正午UTCで処理しタイムゾーンによる日付ずれを防ぐ
  const day = new Date(date + "T12:00:00Z").getUTCDay();
  return day === 0 || day === 6;
}

export function addDays(date: string, days: number): string {
  // 正午UTCで処理しタイムゾーンによる日付ずれを防ぐ
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
