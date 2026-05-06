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
