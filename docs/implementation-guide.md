# 実装手順書
## japan-calendar-mcp

| 項目 | 内容 |
|------|------|
| バージョン | 1.0 |
| 作成日 | 2026-05-05 |
| 対象者 | 開発者本人 |
| 前提 | Node.js v22 / npm v10 / TypeScript 5.9.3 / Git インストール済み |

---

## フェーズ概要

| フェーズ | 内容 | 目安日数 |
|---------|------|---------|
| Phase 0 | 環境準備・GitHub・Cloudflareアカウント | Day 1前半 |
| Phase 1 | プロジェクト基盤構築 | Day 1後半 |
| Phase 2 | データ層実装（CSV取得・パース） | Day 2 |
| Phase 3 | コアロジック実装 | Day 3〜4 |
| Phase 4 | MCPツール5種の実装 | Day 5 |
| Phase 5 | Cloudflare Workersデプロイ | Day 7 |
| Phase 6 | MCPize登録・収益化設定 | Day 8〜9 |

---

## ⚠️ 作業ルール（全フェーズ共通）

**各フェーズの完了時に必ずこの手順書を読み返し、そのフェーズのチェックリストを全項目確認すること。**
漏れがあれば次のフェーズに進む前に必ず対処する。
Claudeに作業を依頼している場合も、Claudeは各フェーズ完了後にこの手順書を参照して漏れを確認する。

---

# Phase 0：環境準備・Cloudflareアカウント

> **方針（オプションA）**
> GitHubリポジトリの作成は組織名（{ORG_NAME}）確定後に実施する。
> それまではローカルで git init してコードを進める。
> 組織名確定後に `git remote add origin` で紐づければよい。

## 0-1. ローカルリポジトリの初期化

```bash
cd /Users/digi-poc/projects/ai-management/06_code/japan-calendar-mcp

# ローカルgitリポジトリを初期化
git init
git checkout -b main
```

> **GitHub登録は後回し（組織名確定後）**
> MCPizeへの登録にはGitHubリポジトリのURLが必要だが、
> コードが完成してから組織名確定のタイミングで登録すればよい。
> publicリポジトリにすることでマーケットプレイスからのレビューが可能になる。

---

## 0-2. Cloudflareアカウントの作成

1. https://cloudflare.com にアクセス
2. 「Sign Up」→ メールアドレスとパスワードを入力
3. メール認証を完了
4. ダッシュボードにログインできることを確認

> クレジットカードの登録は不要（無料枠で開発〜公開まで可能）

---

## 0-3. Wrangler CLIのインストール・認証

```bash
# Wrangler（Cloudflare公式CLIツール）をインストール
npm install -g wrangler

# バージョン確認
wrangler --version

# Cloudflareアカウントとの認証（ブラウザが開く）
wrangler login
```

---

## ✅ Phase 0 チェックリスト

Phase 1に進む前に、以下をすべて確認すること。

- [ ] `git init` でローカルリポジトリが初期化されている
- [ ] `git branch` で `main` ブランチになっている
- [ ] Cloudflareアカウントが作成済み・メール認証完了
- [ ] `wrangler --version` でバージョンが表示される
- [ ] `wrangler login` が成功している（「Successfully logged in」と表示）
- [ ] ~~GitHubリポジトリ作成~~ → **組織名確定後に実施**
- [ ] **この手順書のPhase 0チェックリストを読み返し、漏れがないことを確認した**

---

---

# Phase 1：プロジェクト基盤構築

## 1-1. package.jsonの初期化

```bash
npm init -y
```

---

## 1-2. 依存パッケージのインストール

```bash
# 本番依存
npm install @modelcontextprotocol/sdk

# 開発依存
npm install -D typescript@5.9.3 @cloudflare/workers-types wrangler vitest
```

---

## 1-3. TypeScript設定ファイルの作成

`tsconfig.json` を以下の内容で作成：

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "types": ["@cloudflare/workers-types"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

---

## 1-4. Cloudflare Workers設定ファイルの作成

`wrangler.toml` を以下の内容で作成：

```toml
name = "japan-calendar-mcp"
main = "src/index.ts"
compatibility_date = "2026-01-01"
compatibility_flags = ["nodejs_compat"]

[vars]
CACHE_TTL_HOURS = "24"
```

---

## 1-5. package.jsonのスクリプト設定

`package.json` の `"scripts"` を以下に更新：

```json
"scripts": {
  "dev": "wrangler dev",
  "deploy": "wrangler deploy",
  "test": "vitest run",
  "test:watch": "vitest",
  "typecheck": "tsc --noEmit"
}
```

---

## 1-6. ディレクトリ構造の作成

```bash
mkdir -p src/mcp/tools
mkdir -p src/services
mkdir -p src/data
mkdir -p src/utils
mkdir -p test
```

---

## 1-7. エントリーポイントの作成（仮）

`src/index.ts` を以下の内容で作成（後のPhaseで完成させる）：

```typescript
export default {
  async fetch(request: Request): Promise<Response> {
    return new Response("japan-calendar-mcp is running", { status: 200 });
  },
};
```

---

## 1-8. .gitignoreの作成

`.gitignore` を以下の内容で作成：

```
node_modules/
dist/
.wrangler/
.env
.dev.vars
```

---

## 1-9. 初回コミット

```bash
git add .
git commit -m "feat: initial project setup"
# git push は組織名確定・GitHub Org作成後に実施
```

---

## 🧪 Phase 1 テスト

```bash
# TypeScriptのコンパイルエラーがないことを確認
npm run typecheck

# ローカルで起動できることを確認
npm run dev
# → http://localhost:8787 にアクセスして "japan-calendar-mcp is running" が表示されればOK
# Ctrl+C で停止
```

---

## ✅ Phase 1 チェックリスト

Phase 2に進む前に、以下をすべて確認すること。

- [ ] `node_modules/` が存在している（npm installが成功）
- [ ] `tsconfig.json` が存在している
- [ ] `wrangler.toml` が存在している
- [ ] `src/index.ts` が存在している
- [ ] `npm run typecheck` がエラーなしで完了する
- [ ] `npm run dev` でローカルサーバーが起動する
- [ ] ブラウザで `http://localhost:8787` を開くと `japan-calendar-mcp is running` が表示される
- [ ] `git commit` が成功している（push は組織名確定後）
- [ ] `src/mcp/tools/`, `src/services/`, `src/data/`, `src/utils/`, `test/` ディレクトリが存在する
- [ ] **この手順書のPhase 1チェックリストを読み返し、漏れがないことを確認した**

---

---

# Phase 2：データ層実装（CSV取得・パース）

## 2-1. 祝日名の日英対照表を作成

`src/data/holidayNames.ts` を作成：

```typescript
export const HOLIDAY_NAMES_EN: Record<string, string> = {
  "元日": "New Year's Day",
  "成人の日": "Coming of Age Day",
  "建国記念の日": "National Foundation Day",
  "天皇誕生日": "Emperor's Birthday",
  "春分の日": "Vernal Equinox Day",
  "昭和の日": "Showa Day",
  "憲法記念日": "Constitution Memorial Day",
  "みどりの日": "Greenery Day",
  "こどもの日": "Children's Day",
  "海の日": "Marine Day",
  "山の日": "Mountain Day",
  "敬老の日": "Respect for the Aged Day",
  "秋分の日": "Autumnal Equinox Day",
  "スポーツの日": "Sports Day",
  "文化の日": "Culture Day",
  "勤労感謝の日": "Labour Thanksgiving Day",
  "振替休日": "Substitute Holiday",
  "国民の休日": "Citizens' Holiday",
};
```

---

## 2-2. 祝日データ型の定義

`src/data/HolidayDataStore.ts` を作成：

```typescript
export type HolidayType = "national" | "substitute" | "citizens";

export type Holiday = {
  date: string;      // "2026-01-01"
  name: string;      // "元日"
  nameEn: string;    // "New Year's Day"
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
    // Shift-JIS → UTF-8 変換が必要な場合がある
    const buffer = await response.arrayBuffer();
    const text = new TextDecoder("shift-jis").decode(buffer);
    this.parse(text);
    this.lastFetched = new Date();
  }

  private parse(csv: string): void {
    const { HOLIDAY_NAMES_EN } = require("./holidayNames");
    const lines = csv.split("\n").slice(1); // ヘッダー行をスキップ
    for (const line of lines) {
      const [rawDate, name] = line.split(",").map((s) => s.trim());
      if (!rawDate || !name) continue;
      // "2026/1/1" → "2026-01-01"
      const parts = rawDate.split("/");
      if (parts.length !== 3) continue;
      const [y, m, d] = parts;
      const date = `${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`;
      const type: HolidayType =
        name === "振替休日" ? "substitute" :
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

  isLoaded(): boolean {
    return this.lastFetched !== null;
  }
}
```

---

## 🧪 Phase 2 テスト

`test/HolidayDataStore.test.ts` を作成：

```typescript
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
    // 振替休日が含まれる日付を確認（実際のCSVに依存）
    const holidays = store.getByYear(2026);
    const substitute = holidays.find((h) => h.type === "substitute");
    expect(substitute).toBeDefined();
  });

  it("2026年の祝日が16件以上あること", () => {
    const holidays = store.getByYear(2026);
    expect(holidays.length).toBeGreaterThanOrEqual(16);
  });
});
```

```bash
npm test
```

---

## ✅ Phase 2 チェックリスト

Phase 3に進む前に、以下をすべて確認すること。

- [ ] `src/data/holidayNames.ts` が作成されている
- [ ] `src/data/HolidayDataStore.ts` が作成されている
- [ ] `test/HolidayDataStore.test.ts` が作成されている
- [ ] `npm test` がパスする（全テストグリーン）
- [ ] `npm run typecheck` がエラーなしで完了する
- [ ] 元日・振替休日が正しく取得できることをテストで確認済み
- [ ] 変更をコミット済み（push は組織名確定後）
- [ ] **この手順書のPhase 2チェックリストを読み返し、漏れがないことを確認した**

---

---

# Phase 3：コアロジック実装

## 3-1. 日付ユーティリティ

`src/utils/dateParser.ts` を作成：

```typescript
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
  const day = new Date(date + "T00:00:00+09:00").getDay();
  return day === 0 || day === 6; // 0=日曜, 6=土曜
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + "T00:00:00+09:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().substring(0, 10);
}
```

---

## 3-2. 春分・秋分の計算

`src/services/EquinoxCalculator.ts` を作成：

```typescript
// 国立天文台の計算式に基づく近似計算
export class EquinoxCalculator {
  // 春分の日（3月）の日付を返す
  getShunbunDay(year: number): number {
    if (year <= 1979) {
      return Math.floor(20.8357 + 0.242194 * (year - 1980) - Math.floor((year - 1983) / 4));
    } else if (year <= 2099) {
      return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    return Math.floor(21.851 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  }

  // 秋分の日（9月）の日付を返す
  getShuubunDay(year: number): number {
    if (year <= 1979) {
      return Math.floor(23.2588 + 0.242194 * (year - 1980) - Math.floor((year - 1983) / 4));
    } else if (year <= 2099) {
      return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    return Math.floor(24.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  }

  getShunbunDate(year: number): string {
    const day = this.getShunbunDay(year);
    return `${year}-03-${String(day).padStart(2, "0")}`;
  }

  getShuubunDate(year: number): string {
    const day = this.getShuubunDay(year);
    return `${year}-09-${String(day).padStart(2, "0")}`;
  }
}
```

---

## 3-3. 元号変換

`src/data/eraDefinitions.ts` を作成：

```typescript
export type Era = {
  name: string;
  nameEn: string;
  startYear: number;
  startMonth: number;
  startDay: number;
  endYear: number | null;
};

export const ERAS: Era[] = [
  { name: "明治", nameEn: "Meiji",  startYear: 1868, startMonth: 1,  startDay: 25, endYear: 1912 },
  { name: "大正", nameEn: "Taisho", startYear: 1912, startMonth: 7,  startDay: 30, endYear: 1926 },
  { name: "昭和", nameEn: "Showa",  startYear: 1926, startMonth: 12, startDay: 25, endYear: 1989 },
  { name: "平成", nameEn: "Heisei", startYear: 1989, startMonth: 1,  startDay: 8,  endYear: 2019 },
  { name: "令和", nameEn: "Reiwa",  startYear: 2019, startMonth: 5,  startDay: 1,  endYear: null },
];
```

`src/services/EraConverter.ts` を作成：

```typescript
import { ERAS, Era } from "../data/eraDefinitions";

export type EraResult = {
  westernYear: number;
  eraName: string;
  eraNameEn: string;
  eraYear: number;
  eraYearLabel: string; // "元年" or "2年"
};

export class EraConverter {
  fromWestern(year: number): EraResult {
    const era = [...ERAS].reverse().find((e) => {
      const end = e.endYear ?? 9999;
      return year >= e.startYear && year <= end;
    });
    if (!era) throw new Error(`INVALID_DATE_FORMAT: ${year}年は対応元号範囲外です`);
    const eraYear = year - era.startYear + 1;
    return {
      westernYear: year,
      eraName: era.name,
      eraNameEn: era.nameEn,
      eraYear,
      eraYearLabel: eraYear === 1 ? "元年" : `${eraYear}年`,
    };
  }

  fromEra(eraName: string, eraYear: number): EraResult {
    const era = ERAS.find((e) => e.name === eraName);
    if (!era) throw new Error(`INVALID_ERA_NAME: ${eraName} は対応していない元号です`);
    const westernYear = era.startYear + eraYear - 1;
    const maxYear = era.endYear ?? 9999;
    if (westernYear < era.startYear || westernYear > maxYear) {
      throw new Error(`ERA_YEAR_OUT_OF_RANGE: ${eraName}${eraYear}年は範囲外です`);
    }
    return {
      westernYear,
      eraName: era.name,
      eraNameEn: era.nameEn,
      eraYear,
      eraYearLabel: eraYear === 1 ? "元年" : `${eraYear}年`,
    };
  }
}
```

---

## 3-4. 祝日判定

`src/services/HolidayResolver.ts` を作成：

```typescript
import { HolidayDataStore, Holiday } from "../data/HolidayDataStore";
import { isWeekend } from "../utils/dateParser";

export class HolidayResolver {
  constructor(private store: HolidayDataStore) {}

  resolve(date: string): Holiday | null {
    // CSVから直接取得（振替休日含む）
    const found = this.store.get(date);
    if (found) return found;
    return null;
  }

  isHoliday(date: string): boolean {
    return this.resolve(date) !== null;
  }

  isBusinessDay(date: string): boolean {
    return !isWeekend(date) && !this.isHoliday(date);
  }
}
```

---

## 3-5. 営業日計算

`src/services/BusinessDayCalculator.ts` を作成：

```typescript
import { HolidayResolver } from "./HolidayResolver";
import { addDays, isWeekend, validateDate } from "../utils/dateParser";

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
```

---

## 🧪 Phase 3 テスト

`test/coreLogic.test.ts` を作成：

```typescript
import { describe, it, expect, beforeAll } from "vitest";
import { HolidayDataStore } from "../src/data/HolidayDataStore";
import { HolidayResolver } from "../src/services/HolidayResolver";
import { BusinessDayCalculator } from "../src/services/BusinessDayCalculator";
import { EraConverter } from "../src/services/EraConverter";
import { EquinoxCalculator } from "../src/services/EquinoxCalculator";

describe("HolidayResolver", () => {
  const store = new HolidayDataStore();
  let resolver: HolidayResolver;

  beforeAll(async () => {
    await store.load();
    resolver = new HolidayResolver(store);
  });

  it("元日は祝日", () => expect(resolver.isHoliday("2026-01-01")).toBe(true));
  it("平日は祝日でない", () => expect(resolver.isHoliday("2026-01-05")).toBe(false));
  it("土曜日は営業日でない", () => expect(resolver.isBusinessDay("2026-01-03")).toBe(false));
  it("祝日は営業日でない", () => expect(resolver.isBusinessDay("2026-01-01")).toBe(false));
  it("平日は営業日", () => expect(resolver.isBusinessDay("2026-01-05")).toBe(true));
});

describe("BusinessDayCalculator", () => {
  const store = new HolidayDataStore();
  let calculator: BusinessDayCalculator;

  beforeAll(async () => {
    await store.load();
    calculator = new BusinessDayCalculator(new HolidayResolver(store));
  });

  it("3営業日後が正しく計算される", () => {
    const { resultDate } = calculator.nextBusinessDay("2026-05-01", 3);
    // 5/1(金), 5/2(土), 5/3(日・憲法記念日), 5/4(振替), 5/5(こどもの日), 5/6(水)
    expect(resultDate).toBe("2026-05-08");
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

  it("昭和64年（昭和最後の年）", () => {
    const result = converter.fromWestern(1989);
    expect(result.eraName).toBe("昭和");
    expect(result.eraYear).toBe(64);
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
```

```bash
npm test
```

---

## ✅ Phase 3 チェックリスト

Phase 4に進む前に、以下をすべて確認すること。

- [ ] `src/utils/dateParser.ts` が作成されている
- [ ] `src/services/EquinoxCalculator.ts` が作成されている
- [ ] `src/data/eraDefinitions.ts` が作成されている
- [ ] `src/services/EraConverter.ts` が作成されている
- [ ] `src/services/HolidayResolver.ts` が作成されている
- [ ] `src/services/BusinessDayCalculator.ts` が作成されている
- [ ] `test/coreLogic.test.ts` が作成されている
- [ ] `npm test` が全テストパスする
- [ ] `npm run typecheck` がエラーなしで完了する
- [ ] 振替休日・連休をまたいだ営業日計算が正しいことをテストで確認済み
- [ ] 令和元年・昭和64年などの境界値が正しいことをテストで確認済み
- [ ] 変更をコミット済み（push は組織名確定後）
- [ ] **この手順書のPhase 3チェックリストを読み返し、漏れがないことを確認した**

---

---

# Phase 4：MCPツール5種の実装

> **修正済み（2026-05-06）**
> - `Server` → `McpServer`（高レベルAPI）に変更
> - `server.handleRequest()` は存在しない → `WebStandardStreamableHTTPServerTransport` を使用
> - ツールパラメータは Zod スキーマで定義（SDK v1.29 以降の仕様）
> - HolidayDataStore はモジュールレベルでキャッシュ（CSV取得コストを1回に抑える）

---

## 4-1. MCPハンドラーの実装

`src/mcp/handler.ts` を作成：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { HolidayDataStore } from "../data/HolidayDataStore";
import { HolidayResolver } from "../services/HolidayResolver";
import { BusinessDayCalculator } from "../services/BusinessDayCalculator";
import { EraConverter } from "../services/EraConverter";
import { registerIsHolidayTool } from "./tools/isHoliday";
import { registerNextBusinessDayTool } from "./tools/nextBusinessDay";
import { registerGetHolidaysTool } from "./tools/getHolidays";
import { registerBusinessDaysBetweenTool } from "./tools/businessDaysBetween";
import { registerJapaneseEraTool } from "./tools/japaneseEra";

export function createMcpServer(store: HolidayDataStore): McpServer {
  const resolver = new HolidayResolver(store);
  const calculator = new BusinessDayCalculator(resolver);
  const eraConverter = new EraConverter();

  const server = new McpServer({
    name: "japan-calendar-mcp",
    version: "1.0.0",
  });

  registerIsHolidayTool(server, resolver);
  registerNextBusinessDayTool(server, calculator);
  registerGetHolidaysTool(server, store);
  registerBusinessDaysBetweenTool(server, calculator);
  registerJapaneseEraTool(server, eraConverter);

  return server;
}
```

---

## 4-2. 各ツールの実装（Zod スキーマ使用）

`src/mcp/tools/isHoliday.ts` を作成：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HolidayResolver } from "../../services/HolidayResolver";
import { validateDate, isWeekend } from "../../utils/dateParser";

export function registerIsHolidayTool(server: McpServer, resolver: HolidayResolver) {
  server.tool(
    "is_holiday",
    "指定した日付が日本の祝日・振替休日・土日かどうかを判定します",
    {
      date: z.string().describe("日付（YYYY-MM-DD形式）"),
      language: z.enum(["ja", "en"]).optional().default("ja").describe("出力言語"),
    },
    async ({ date, language }) => {
      validateDate(date);
      const holiday = resolver.resolve(date);
      const weekend = isWeekend(date);

      if (holiday) {
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify({
              date,
              is_holiday: true,
              name: language === "en" ? holiday.nameEn : holiday.name,
              name_ja: holiday.name,
              name_en: holiday.nameEn,
              type: holiday.type,
            }),
          }],
        };
      }

      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            date,
            is_holiday: false,
            is_weekend: weekend,
            is_business_day: !weekend,
          }),
        }],
      };
    }
  );
}
```

`src/mcp/tools/nextBusinessDay.ts` を作成：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BusinessDayCalculator } from "../../services/BusinessDayCalculator";
import { validateDate } from "../../utils/dateParser";

export function registerNextBusinessDayTool(server: McpServer, calculator: BusinessDayCalculator) {
  server.tool(
    "next_business_day",
    "指定した日付からN営業日後の日付を計算します",
    {
      start_date: z.string().describe("起算日（YYYY-MM-DD形式）"),
      days: z.number().int().min(1).max(365).describe("営業日数（1〜365）"),
    },
    async ({ start_date, days }) => {
      validateDate(start_date);
      const { resultDate, skippedDates } = calculator.nextBusinessDay(start_date, days);
      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            start_date,
            days,
            result_date: resultDate,
            skipped_dates: skippedDates,
            skipped_count: skippedDates.length,
          }),
        }],
      };
    }
  );
}
```

`src/mcp/tools/getHolidays.ts` を作成：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HolidayDataStore } from "../../data/HolidayDataStore";

export function registerGetHolidaysTool(server: McpServer, store: HolidayDataStore) {
  server.tool(
    "get_holidays",
    "指定した年・月の日本の祝日一覧を取得します",
    {
      year: z.number().int().min(1970).max(2050).describe("年（1970〜2050）"),
      month: z.number().int().min(1).max(12).optional().describe("月（1〜12、省略時は年間全件）"),
      language: z.enum(["ja", "en"]).optional().default("ja").describe("出力言語"),
    },
    async ({ year, month, language }) => {
      const holidays = store.getByYear(year, month);
      const result = holidays.map((h) => ({
        date: h.date,
        name: language === "en" ? h.nameEn : h.name,
        name_ja: h.name,
        name_en: h.nameEn,
        type: h.type,
      }));
      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({
            year,
            month: month ?? null,
            count: result.length,
            holidays: result,
          }),
        }],
      };
    }
  );
}
```

`src/mcp/tools/businessDaysBetween.ts` を作成：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { BusinessDayCalculator } from "../../services/BusinessDayCalculator";
import { validateDate } from "../../utils/dateParser";

export function registerBusinessDaysBetweenTool(server: McpServer, calculator: BusinessDayCalculator) {
  server.tool(
    "business_days_between",
    "2つの日付の間の営業日数・祝日数・土日数を計算します",
    {
      start_date: z.string().describe("開始日（YYYY-MM-DD形式、この日を含む）"),
      end_date: z.string().describe("終了日（YYYY-MM-DD形式、この日を含まない）"),
    },
    async ({ start_date, end_date }) => {
      validateDate(start_date);
      validateDate(end_date);
      if (end_date <= start_date) {
        throw new Error("INVALID_DATE_RANGE: end_date は start_date より後の日付を指定してください");
      }
      const result = calculator.businessDaysBetween(start_date, end_date);
      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify({ start_date, end_date, ...result }),
        }],
      };
    }
  );
}
```

`src/mcp/tools/japaneseEra.ts` を作成：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { EraConverter } from "../../services/EraConverter";

export function registerJapaneseEraTool(server: McpServer, converter: EraConverter) {
  server.tool(
    "japanese_era",
    "西暦⇔和暦（元号）の変換を行います。western_year か (era_name + era_year) のどちらかを指定してください",
    {
      western_year: z.number().int().min(1868).max(9999).optional().describe("西暦年"),
      era_name: z.string().optional().describe("元号名（明治・大正・昭和・平成・令和）"),
      era_year: z.number().int().min(1).optional().describe("元号年"),
    },
    async ({ western_year, era_name, era_year }) => {
      if (western_year !== undefined) {
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(converter.fromWestern(western_year)),
          }],
        };
      }
      if (era_name !== undefined && era_year !== undefined) {
        return {
          content: [{
            type: "text" as const,
            text: JSON.stringify(converter.fromEra(era_name, era_year)),
          }],
        };
      }
      throw new Error("INVALID_INPUT: western_year か (era_name + era_year) のどちらかを指定してください");
    }
  );
}
```

---

## 4-3. エントリーポイントの完成

`src/index.ts` を以下に書き換える：

```typescript
import { createMcpServer } from "./mcp/handler";
import { HolidayDataStore } from "./data/HolidayDataStore";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";

let storePromise: Promise<HolidayDataStore> | null = null;

function getStore(): Promise<HolidayDataStore> {
  if (!storePromise) {
    const store = new HolidayDataStore();
    storePromise = store.load().then(() => store);
  }
  return storePromise;
}

export default {
  async fetch(request: Request): Promise<Response> {
    const store = await getStore();
    const server = createMcpServer(store);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await server.connect(transport);
    return transport.handleRequest(request);
  },
};
```

---

## 🧪 Phase 4 テスト

```bash
# ローカルで起動
npm run dev

# 別ターミナルで動作確認（MCPツールの呼び出しテスト）
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"is_holiday","arguments":{"date":"2026-01-01"}}}'

# 期待するレスポンス例：
# {"result":{"content":[{"type":"text","text":"{\"is_holiday\":true,\"name\":\"元日\"...}"}]}}
```

Claude Desktopでの動作確認：

```json
// ~/.claude/claude_desktop_config.json に追加
{
  "mcpServers": {
    "japan-calendar-local": {
      "command": "npx",
      "args": ["wrangler", "dev", "--local"],
      "cwd": "/Users/digi-poc/projects/ai-management/06_code/japan-calendar-mcp"
    }
  }
}
```

Claude Desktopを再起動して「今日は祝日ですか？」と質問して動作確認する。

---

## ✅ Phase 4 チェックリスト

Phase 5に進む前に、以下をすべて確認すること。

- [ ] `src/mcp/handler.ts` が作成されている
- [ ] `src/mcp/tools/isHoliday.ts` が作成されている
- [ ] `src/mcp/tools/nextBusinessDay.ts` が作成されている
- [ ] `src/mcp/tools/getHolidays.ts` が作成されている
- [ ] `src/mcp/tools/businessDaysBetween.ts` が作成されている
- [ ] `src/mcp/tools/japaneseEra.ts` が作成されている
- [ ] `curl` コマンドで `is_holiday` ツールが正しく応答する
- [ ] `curl` コマンドで5ツール全て正常に動作する
- [ ] `npm run typecheck` がエラーなしで完了する
- [ ] Claude Desktopで「今日は祝日ですか？」に正しく回答できる
- [ ] Claude Desktopで「3営業日後は何日ですか？」に正しく回答できる
- [ ] 変更をコミット済み（push は組織名確定後）
- [ ] **この手順書のPhase 4チェックリストを読み返し、漏れがないことを確認した**

---

---

# Phase 5：Cloudflare Workersデプロイ

## 5-1. 本番デプロイ

```bash
# 本番環境にデプロイ
npm run deploy

# デプロイ後にURLが表示される
# 例: https://japan-calendar-mcp.{アカウント名}.workers.dev
```

---

## 5-2. READMEの作成

`README.md` を作成（英語メインで記述）：

```markdown
# japan-calendar-mcp

Japanese holiday, business day, and Japanese era (wareki) calculator for AI agents.

## Features

- ✅ National holidays (1970–2050)
- ✅ Substitute holidays (振替休日)
- ✅ Business day calculation
- ✅ Japanese era (wareki) conversion
- ✅ Bilingual support (Japanese / English)

## Tools

| Tool | Description |
|------|-------------|
| `is_holiday` | Check if a date is a Japanese holiday |
| `next_business_day` | Calculate N business days from a date |
| `get_holidays` | List holidays for a year or month |
| `business_days_between` | Count business days between two dates |
| `japanese_era` | Convert between Western and Japanese era |

## Usage

Add to your MCP client configuration:

\`\`\`json
{
  "mcpServers": {
    "japan-calendar": {
      "url": "https://japan-calendar-mcp.{account}.workers.dev"
    }
  }
}
\`\`\`
```

> **注意**: GitHub URL（`https://github.com/{ORG_NAME}/japan-calendar-mcp`）は組織名確定後に追記する。

---

## 🧪 Phase 5 テスト

```bash
# 本番URLで動作確認
curl -X POST https://japan-calendar-mcp.{アカウント名}.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
# → 5ツールの一覧が返ること

curl -X POST https://japan-calendar-mcp.{アカウント名}.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"japanese_era","arguments":{"era_name":"令和","era_year":7}}}'
# → {"westernYear":2025,...} が返ること
```

---

## ✅ Phase 5 チェックリスト

Phase 6に進む前に、以下をすべて確認すること。

- [ ] `npm run deploy` が成功してURLが発行されている
- [ ] 発行されたURLに対して `curl` で5ツール全て動作確認済み
- [ ] `README.md` が作成されている
- [ ] 変更をコミット済み・タグ `v1.0.0` を打つ
  ```bash
  git tag v1.0.0
  # git push は組織名確定後
  ```
- [ ] ~~GitHubリポジトリページでREADME確認~~ → **組織名確定後に実施**
- [ ] **この手順書のPhase 5チェックリストを読み返し、漏れがないことを確認した**

---

---

# Phase 6：MCPize登録・収益化設定

## 6-1. MCPizeへのアカウント登録

1. https://mcpize.com にアクセス
2. 「Sign Up」→ GitHubアカウントでログイン
3. 開発者ダッシュボードにアクセスできることを確認

---

## 6-2. MCPサーバーの登録

1. 「Submit MCP Server」をクリック
2. 以下の情報を入力：

| 項目 | 入力内容 |
|------|---------|
| Server Name | japan-calendar-mcp |
| Description | Japanese holiday, business day, and era (wareki) calculator. Covers 1970–2050 with bilingual (ja/en) support. |
| GitHub URL | https://github.com/{ORG_NAME}/japan-calendar-mcp（組織名確定後に入力） |
| Server URL | https://japan-calendar-mcp.{account}.workers.dev |
| Category | Date & Time |
| Tags | japan, calendar, holiday, business-day, wareki |
| Pricing | Freemium |

---

## 6-3. 料金プランの設定（Stripe連携）

MCPizeのダッシュボードで：

1. 「Pricing」→「Add Plan」
2. 以下の3プランを設定：

| プラン名 | 月額 | リクエスト上限 |
|---------|------|-------------|
| Free | $0 | 100回/月 |
| Pro | $9 | 5,000回/月 |
| Business | $29 | 無制限 |

3. Stripeアカウントと連携（MCPizeの画面からStripeに誘導される）

---

## 6-4. Zenn・X（Twitter）での告知

```
【公開しました】japan-calendar-mcp

日本の祝日・振替休日・営業日・和暦をAIエージェントが
正確に扱えるMCPサーバーを公開しました。

✅ 1970〜2050年対応
✅ 振替休日・連休の正確な計算
✅ 和暦⇔西暦変換
✅ 日英バイリンガル
✅ 無料プランあり

#MCP #Claude #AIエージェント
https://mcpize.com/servers/japan-calendar-mcp
```

---

## 🧪 Phase 6 テスト

1. MCPizeの「Test」機能で5ツール全てが正常に動作することを確認
2. 無料プランのAPIキーを発行して、Claude Desktopに設定して動作確認
3. Stripeのテストモードで課金フローが正常に動くことを確認

---

## ✅ Phase 6 チェックリスト（最終確認）

- [ ] MCPizeにサーバーが登録・公開されている
- [ ] MCPizeのページで説明・タグ・カテゴリが正しく表示されている
- [ ] 3つの料金プランが設定されている
- [ ] Stripeとの連携が完了している
- [ ] 無料プランのAPIキーを使ってClaude Desktopで動作確認済み
- [ ] Zenn または X で告知投稿済み
- [ ] ~~GitHubのREADMEにMCPizeのバッジ・リンクを追加~~ → **組織名確定後に実施**
- [ ] ~~全コードをGitHubにプッシュ~~ → **組織名確定後に実施**
- [ ] **この手順書のPhase 6チェックリストを読み返し、全項目完了していることを確認した**

---

---

# 付録：トラブルシューティング

| 症状 | 原因 | 対処 |
|------|------|------|
| CSV取得が失敗する | 内閣府サーバーの一時障害 | リトライ処理を追加。フォールバックとしてコード内に直近2年分の祝日データをハードコード |
| 文字化けする | Shift-JIS変換の失敗 | `TextDecoder("shift-jis")` の代わりに `TextDecoder("windows-1252")` を試す |
| wrangler deployが失敗する | Cloudflare認証切れ | `wrangler login` を再実行 |
| テストが通らない | 振替休日の日付がずれている | 内閣府CSVの実際の値と計算値を照合。CSVが正とする |
