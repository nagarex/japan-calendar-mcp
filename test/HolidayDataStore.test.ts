import { describe, it, expect, beforeAll } from "vitest";
import { HolidayDataStore } from "../src/data/HolidayDataStore";

describe("HolidayDataStore", () => {
  const store = new HolidayDataStore();

  beforeAll(async () => {
    await store.load();
  });

  it("CSVが読み込めること", () => {
    expect(store.isLoaded()).toBe(true);
  });

  it("元日が正しく取得できること", () => {
    const holiday = store.get("2026-01-01");
    expect(holiday?.name).toBe("元日");
    expect(holiday?.nameEn).toBe("New Year's Day");
    expect(holiday?.type).toBe("national");
  });

  it("振替休日が正しく分類されること", () => {
    const holidays = store.getByYear(2026);
    const substitute = holidays.find((h) => h.type === "substitute");
    expect(substitute).toBeDefined();
  });

  it("2026年の祝日が16件以上あること", () => {
    const holidays = store.getByYear(2026);
    expect(holidays.length).toBeGreaterThanOrEqual(16);
  });
});
