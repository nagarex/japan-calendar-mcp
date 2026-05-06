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
