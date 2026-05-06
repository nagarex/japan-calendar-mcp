import { describe, it, expect, beforeAll } from "vitest";
import { HolidayDataStore } from "../src/data/HolidayDataStore";
import { HolidayResolver } from "../src/services/HolidayResolver";
import { BusinessDayCalculator } from "../src/services/BusinessDayCalculator";
import { EraConverter } from "../src/services/EraConverter";
import { EquinoxCalculator } from "../src/services/EquinoxCalculator";

// ネットワーク不要：テスト用固定CSVデータ
const TEST_CSV = `国民の祝日・休日月日,国民の祝日・休日名称
2026/1/1,元日
2026/1/12,成人の日
2026/2/11,建国記念の日
2026/2/23,天皇誕生日
2026/3/20,春分の日
2026/4/29,昭和の日
2026/5/3,憲法記念日
2026/5/4,みどりの日
2026/5/5,こどもの日
2026/5/6,休日
2026/7/20,海の日
2026/8/11,山の日
2026/9/21,敬老の日
2026/9/22,休日
2026/9/23,秋分の日
2026/10/12,スポーツの日
2026/11/3,文化の日
2026/11/23,勤労感謝の日
`;

let store: HolidayDataStore;
let resolver: HolidayResolver;
let calculator: BusinessDayCalculator;

beforeAll(() => {
  store = new HolidayDataStore();
  store.loadFromText(TEST_CSV);
  resolver = new HolidayResolver(store);
  calculator = new BusinessDayCalculator(resolver);
});

describe("HolidayResolver", () => {
  it("元日は祝日", () => expect(resolver.isHoliday("2026-01-01")).toBe(true));
  it("平日は祝日でない", () => expect(resolver.isHoliday("2026-01-05")).toBe(false));
  it("土曜日は営業日でない", () => expect(resolver.isBusinessDay("2026-01-03")).toBe(false));
  it("祝日は営業日でない", () => expect(resolver.isBusinessDay("2026-01-01")).toBe(false));
  it("平日は営業日", () => expect(resolver.isBusinessDay("2026-01-05")).toBe(true));
});

describe("BusinessDayCalculator", () => {
  it("3営業日後が正しく計算される（連休またぎ）", () => {
    // 5/1(金)翌日から: 5/2(土)・5/3(日)・5/4(月祝)・5/5(火祝)・5/6(水祝) をスキップ
    // 1営業日目=5/7(木), 2営業日目=5/8(金), 3営業日目=5/11(月)
    const { resultDate } = calculator.nextBusinessDay("2026-05-01", 3);
    expect(resultDate).toBe("2026-05-11");
  });

  it("営業日数が正しく計算される", () => {
    const result = calculator.businessDaysBetween("2026-05-01", "2026-05-31");
    expect(result.businessDays).toBeGreaterThan(0);
    expect(result.totalDays).toBe(30);
  });
});

describe("EraConverter", () => {
  const converter = new EraConverter();

  it("西暦→令和", () => {
    const result = converter.fromWestern(2025);
    expect(result.eraName).toBe("令和");
    expect(result.eraYear).toBe(7);
    expect(result.eraYearLabel).toBe("7年");
  });

  it("令和元年", () => {
    const result = converter.fromWestern(2019);
    expect(result.eraYearLabel).toBe("元年");
  });

  it("和暦→西暦", () => {
    const result = converter.fromEra("令和", 7);
    expect(result.westernYear).toBe(2025);
  });

  it("1989年は平成元年（年単位では平成が優先）", () => {
    const result = converter.fromWestern(1989);
    expect(result.eraName).toBe("平成");
    expect(result.eraYearLabel).toBe("元年");
  });

  it("昭和63年（1988年）", () => {
    const result = converter.fromWestern(1988);
    expect(result.eraName).toBe("昭和");
    expect(result.eraYear).toBe(63);
  });
});

describe("EquinoxCalculator", () => {
  const calc = new EquinoxCalculator();

  it("2026年春分の日が3月20日か21日", () => {
    const day = calc.getShunbunDay(2026);
    expect(day).toBeGreaterThanOrEqual(20);
    expect(day).toBeLessThanOrEqual(21);
  });

  it("2026年秋分の日が9月22日か23日", () => {
    const day = calc.getShuubunDay(2026);
    expect(day).toBeGreaterThanOrEqual(22);
    expect(day).toBeLessThanOrEqual(23);
  });
});
