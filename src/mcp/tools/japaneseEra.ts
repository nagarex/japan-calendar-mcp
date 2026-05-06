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
