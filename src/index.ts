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
