# japan-calendar-mcp

Japanese holiday, business day, and Japanese era (wareki) calculator for AI agents.

## Features

- ✅ National holidays (1970–2050)
- ✅ Substitute holidays (振替休日)
- ✅ Business day calculation
- ✅ Japanese era (wareki) conversion
- ✅ Bilingual support (Japanese / English)
- ✅ Deployed on Cloudflare Workers (fast, global)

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

```json
{
  "mcpServers": {
    "japan-calendar": {
      "url": "https://japan-calendar-mcp.nagarex.workers.dev"
    }
  }
}
```

## GitHub

https://github.com/nagarex/japan-calendar-mcp
