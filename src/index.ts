export default {
  async fetch(request: Request): Promise<Response> {
    return new Response("japan-calendar-mcp is running", { status: 200 });
  },
};
