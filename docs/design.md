# 設計書
## japan-calendar-mcp

| 項目 | 内容 |
|------|------|
| バージョン | 1.0 |
| 作成日 | 2026-05-05 |
| 技術スタック | TypeScript 5.9.3 / Cloudflare Workers / MCP SDK |

---

## 1. アーキテクチャ概要

```
┌─────────────────────────────────────────────────────┐
│                   ユーザー側                          │
│  Claude Desktop / Cursor / 任意のMCPクライアント      │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS（MCP over HTTP）
                       ↓
┌─────────────────────────────────────────────────────┐
│            Cloudflare Workers                        │
│                                                      │
│  ┌─────────────────────────────────────────────┐   │
│  │  MCP Handler（リクエスト受付・ルーティング）   │   │
│  └──────┬──────────────────────────────────────┘   │
│         │                                            │
│  ┌──────▼──────────────────────────────────────┐   │
│  │  Tool Router                                 │   │
│  │  is_holiday / next_business_day /            │   │
│  │  get_holidays / business_days_between /      │   │
│  │  japanese_era                                │   │
│  └──────┬──────────────────────────────────────┘   │
│         │                                            │
│  ┌──────▼──────────────────────────────────────┐   │
│  │  CalendarService                             │   │
│  │  - HolidayResolver（祝日判定）               │   │
│  │  - BusinessDayCalculator（営業日計算）        │   │
│  │  - EraConverter（和暦変換）                  │   │
│  │  - EquinoxCalculator（春分・秋分計算）        │   │
│  └──────┬──────────────────────────────────────┘   │
│         │                                            │
│  ┌──────▼──────────────────────────────────────┐   │
│  │  HolidayDataStore（メモリキャッシュ）         │   │
│  │  起動時に内閣府CSVを取得・パースして保持      │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                       ↑ 起動時1回のみ
┌─────────────────────────────────────────────────────┐
│  内閣府 公式CSV                                      │
│  https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu │
└─────────────────────────────────────────────────────┘
```

---

## 2. ディレクトリ構造

```
japan-calendar-mcp/
├── docs/
│   ├── requirements.md      ← 要件定義書
│   └── design.md            ← 本ドキュメント
├── src/
│   ├── index.ts             ← エントリーポイント（Cloudflare Workers）
│   ├── mcp/
│   │   ├── handler.ts       ← MCPプロトコル処理
│   │   └── tools/
│   │       ├── isHoliday.ts
│   │       ├── nextBusinessDay.ts
│   │       ├── getHolidays.ts
│   │       ├── businessDaysBetween.ts
│   │       └── japaneseEra.ts
│   ├── services/
│   │   ├── HolidayResolver.ts      ← 祝日判定ロジック
│   │   ├── BusinessDayCalculator.ts ← 営業日計算
│   │   ├── EraConverter.ts         ← 和暦変換
│   │   └── EquinoxCalculator.ts    ← 春分・秋分計算
│   ├── data/
│   │   ├── HolidayDataStore.ts     ← CSVキャッシュ管理
│   │   ├── holidayNames.ts         ← 祝日名（日英対照表）
│   │   └── eraDefinitions.ts      ← 元号定義
│   └── utils/
│       ├── dateParser.ts    ← 日付バリデーション・パース
│       └── errors.ts        ← エラー定義
├── test/
│   ├── isHoliday.test.ts
│   ├── nextBusinessDay.test.ts
│   ├── businessDaysBetween.test.ts
│   └── japaneseEra.test.ts
├── wrangler.toml            ← Cloudflare Workers設定
├── package.json
├── tsconfig.json
└── README.md
```

---

## 3. データモデル

### 3.1 祝日データ（内閣府CSV → 内部表現）

```typescript
// 内閣府CSVのフォーマット
// 月/日,祝日名
// 2026/1/1,元日
// 2026/1/12,成人の日

// 内部データ型
type Holiday = {
  date: string;        // "2026-01-01"（ISO 8601）
  name: string;        // "元日"
  nameEn: string;      // "New Year's Day"
  type: HolidayType;   // "national" | "substitute"
};

type HolidayMap = Map<string, Holiday>;
// キー："2026-01-01"
// 値：Holidayオブジェクト
```

### 3.2 元号定義

```typescript
type Era = {
  name: string;        // "令和"
  nameEn: string;      // "Reiwa"
  startYear: number;   // 2019
  startMonth: number;  // 5
  startDay: number;    // 1
  endYear: number | null; // null = 現在進行中
};

const ERAS: Era[] = [
  { name: "明治", nameEn: "Meiji",  startYear: 1868, startMonth: 1,  startDay: 25, endYear: 1912 },
  { name: "大正", nameEn: "Taisho", startYear: 1912, startMonth: 7,  startDay: 30, endYear: 1926 },
  { name: "昭和", nameEn: "Showa",  startYear: 1926, startMonth: 12, startDay: 25, endYear: 1989 },
  { name: "平成", nameEn: "Heisei", startYear: 1989, startMonth: 1,  startDay: 8,  endYear: 2019 },
  { name: "令和", nameEn: "Reiwa",  startYear: 2019, startMonth: 5,  startDay: 1,  endYear: null },
];
```

---

## 4. 各ツールの詳細設計

### 4.1 `is_holiday`

```
入力バリデーション
  → 日付フォーマット確認（YYYY-MM-DD）
  → 範囲確認（1970〜2050年）
  → language確認（"ja" or "en"）
       ↓
HolidayDataStoreから該当日を検索
  → 存在する → HolidayTypeに応じてレスポンス生成
  → 存在しない → 土日チェック → 営業日レスポンス生成
```

**振替休日の判定ロジック：**
```
祝日が日曜日の場合 → 翌月曜日が振替休日
祝日が連続して月曜日が祝日の場合 → 翌火曜日が振替休日
（祝日法第3条第2項・第3項）
※ 内閣府CSVには振替休日も含まれているため、
  CSV範囲内はCSVから取得、CSV範囲外はロジックで計算
```

---

### 4.2 `next_business_day`

```
入力バリデーション
       ↓
startDate から1日ずつ進める
  → is_holiday(date) が false
  → かつ 土日でない
  → カウントを1増やす
  → カウントがdaysに達したら返却
       ↓
スキップした日付リストも返す
```

---

### 4.3 `get_holidays`

```
入力バリデーション
       ↓
year（・month）の範囲でHolidayMapを検索
  → 条件に合致するHolidayをすべて抽出
  → 日付順にソート
       ↓
レスポンス生成
```

---

### 4.4 `business_days_between`

```
入力バリデーション（end >= start）
       ↓
start_date から end_date の前日まで1日ずつ検査
  → 土日でない かつ is_holiday = false
  → business_days をインクリメント
       ↓
total_days / weekends / holidays / business_days を返す
```

---

### 4.5 `japanese_era`

```
// 西暦 → 和暦
入力が YYYY-MM-DD or YYYY
       ↓
ERAリストを新しい順にチェック
  → startDate <= 入力日 <= endDate
  → 該当EraのeraYear = 入力年 - startYear + 1
  → 元年（1年目）は「元年」と表記

// 和暦 → 西暦
era_name + era_year を入力
       ↓
ERAリストからera_nameを検索
  → western_year = startYear + era_year - 1
  → 範囲バリデーション（eraYear > 0 かつ endYear範囲内）
```

---

## 5. 春分・秋分の計算（2030年以降）

内閣府CSVを超えた年については以下の近似式を使用：

```typescript
// 春分の日（おおよその計算式）
function getShunbun(year: number): number {
  if (year <= 1979) return Math.floor(20.8357 + 0.242194 * (year - 1980) - Math.floor((year - 1983) / 4));
  if (year <= 2099) return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  return Math.floor(21.851 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
}

// 秋分の日（おおよその計算式）
function getShuubun(year: number): number {
  if (year <= 1979) return Math.floor(23.2588 + 0.242194 * (year - 1980) - Math.floor((year - 1983) / 4));
  if (year <= 2099) return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  return Math.floor(24.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
}
```

※ この計算式はCSV範囲外（約2030年以降）に適用。誤差±1日の可能性があることをレスポンスに `"approximate": true` フラグで明示する。

---

## 6. エラー定義

| エラーコード | 説明 | HTTPステータス |
|------------|------|--------------|
| `INVALID_DATE_FORMAT` | 日付フォーマットが不正 | 400 |
| `DATE_OUT_OF_RANGE` | 対応年範囲外（1970年以前・2050年以降） | 400 |
| `INVALID_LANGUAGE` | language が "ja"/"en" 以外 | 400 |
| `INVALID_ERA_NAME` | 不明な元号名 | 400 |
| `ERA_YEAR_OUT_OF_RANGE` | 元号の範囲外の年 | 400 |
| `DATA_FETCH_ERROR` | 内閣府CSVの取得失敗 | 503 |

---

## 7. Cloudflare Workers 設定

```toml
# wrangler.toml
name = "japan-calendar-mcp"
main = "src/index.ts"
compatibility_date = "2026-01-01"

[vars]
CACHE_TTL_HOURS = "24"

# 本番環境
[env.production]
name = "japan-calendar-mcp"
```

### デプロイフロー
```
ローカル開発
  → npm run dev（wrangler dev でローカルテスト）
  → npm test（ユニットテスト）
  → wrangler deploy（本番デプロイ）
  → https://japan-calendar-mcp.{account}.workers.dev で公開
```

---

## 8. テスト方針

### ユニットテスト（必須ケース）

| テスト | 確認内容 |
|--------|---------|
| 通常の祝日判定 | 2026-01-01 → 元日 |
| 振替休日判定 | 祝日が日曜の翌月曜 |
| 土曜・日曜の判定 | is_holiday=false / is_weekend=true |
| 3営業日後の計算 | 連休をまたいだケース |
| 和暦→西暦 | 令和7年 → 2025年 |
| 西暦→和暦 | 1989-01-07 → 昭和64年（昭和最後の日） |
| 元年表記 | 2019-05-01 → 令和元年 |
| 改元日前後 | 2019-04-30（平成31年）/ 2019-05-01（令和元年） |
| 春分・秋分（CSV内） | 正確な日付を返す |
| 春分・秋分（CSV外） | approximate=true フラグが付く |

---

## 9. MCPize登録情報（事前準備）

| 項目 | 内容 |
|------|------|
| サーバー名 | japan-calendar-mcp |
| カテゴリ | Date & Time / Japan |
| 説明（英語） | Japanese holiday, business day, and era (wareki) calculator for AI agents. Covers 1970-2050 with bilingual (ja/en) support. |
| タグ | japan, calendar, holiday, business-day, wareki, japanese-era |
| GitHubリポジトリ | https://github.com/{ORG_NAME}/japan-calendar-mcp（組織名確定後） |

---

## 10. 開発スケジュール（目安）

| 日数 | 作業 |
|------|------|
| Day 1 | プロジェクト作成・ひな形・CSV取得・パース |
| Day 2〜3 | HolidayResolver・振替休日ロジック・EraConverter実装 |
| Day 4 | BusinessDayCalculator・EquinoxCalculator実装 |
| Day 5 | 5ツールのMCPインターフェース実装 |
| Day 6 | ユニットテスト作成・バグ修正 |
| Day 7 | Cloudflare Workersデプロイ・Claude Desktopで動作確認 |
| Day 8〜9 | README作成・MCPize登録・課金設定 |
| Day 10 | 公開・告知（Zenn/X投稿） |
