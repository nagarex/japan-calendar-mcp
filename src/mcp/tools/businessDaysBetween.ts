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
