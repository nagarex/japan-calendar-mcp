import { HOLIDAY_NAMES_EN } from "./holidayNames";

export type HolidayType = "national" | "substitute" | "citizens";

export type Holiday = {
  date: string;
  name: string;
  nameEn: string;
  type: HolidayType;
};

export type HolidayMap = Map<string, Holiday>;

const CABINET_OFFICE_CSV_URL =
  "https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv";

export class HolidayDataStore {
  private holidays: HolidayMap = new Map();
  private lastFetched: Date | null = null;

  async load(): Promise<void> {
    const response = await fetch(CABINET_OFFICE_CSV_URL);
    if (!response.ok) {
      throw new Error(`CSV fetch failed: ${response.status}`);
    }
    const buffer = await response.arrayBuffer();
    const text = new TextDecoder("shift-jis").decode(buffer);
    this.parse(text);
    this.lastFetched = new Date();
  }

  private parse(csv: string): void {
    const lines = csv.split("\n").slice(1);
    for (const line of lines) {
      const [rawDate, name] = line.split(",").map((s) => s.trim());
      if (!rawDate || !name) continue;
      const parts = rawDate.split("/");
      if (parts.length !== 3) continue;
      const [y, m, d] = parts;
      const date = `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
      const type: HolidayType =
        name === "振替休日" || name === "休日" ? "substitute" :
        name === "国民の休日" ? "citizens" : "national";
      this.holidays.set(date, {
        date,
        name,
        nameEn: HOLIDAY_NAMES_EN[name] ?? name,
        type,
      });
    }
  }

  get(date: string): Holiday | undefined {
    return this.holidays.get(date);
  }

  getByYear(year: number, month?: number): Holiday[] {
    const prefix = month
      ? `${year}-${String(month).padStart(2, "0")}`
      : `${year}`;
    return Array.from(this.holidays.values())
      .filter((h) => h.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  loadFromText(csvText: string): void {
    this.parse(csvText);
    this.lastFetched = new Date();
  }

  isLoaded(): boolean {
    return this.lastFetched !== null;
  }
}
