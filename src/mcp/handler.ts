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
