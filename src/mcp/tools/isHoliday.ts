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
