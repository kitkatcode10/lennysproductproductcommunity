# MCP Product Scraper

This directory contains the Model Context Protocol (MCP) tools for scraping and managing Lenny's Lightning Round product data.

## What is MCP?

**Model Context Protocol (MCP)** is a protocol that allows AI assistants (like Claude Desktop) to interact with external tools and data sources. Think of it as a standardized way for AI to:

- Call functions/tools
- Access external APIs
- Read/write files
- Interact with databases
- Perform web scraping

### How MCP Works

1. **MCP Server**: A server that exposes tools (functions) that can be called
2. **MCP Client**: The AI assistant (like Claude Desktop) that calls these tools
3. **Transport**: Communication layer (usually stdio or HTTP)
4. **Tools**: Functions with defined inputs/outputs that the AI can call

```
┌─────────────┐         MCP Protocol         ┌─────────────┐
│   Claude    │ <──────────────────────────> │ MCP Server  │
│  (Client)   │     Tool Calls & Results     │  (Tools)    │
└─────────────┘                              └─────────────┘
```

### Tool Structure

Each MCP tool has:
- **Name**: Unique identifier
- **Description**: What the tool does (AI uses this to decide when to call it)
- **Input Schema**: JSON Schema defining parameters
- **Handler**: Function that executes the tool

## Files

### `product-scraper.ts`
Core scraping functionality:
- Fetches HTML from Lenny's Lightning Round
- Parses product table (Date | Guest | Product | URL)
- Handles pagination automatically
- Includes retry logic and error handling

### `server.ts`
MCP server implementation:
- Registers tools with the MCP protocol
- Handles tool execution requests
- Returns structured JSON responses

### `supabase-integration.ts`
Database integration:
- Saves scraped products to Supabase
- Creates/updates guests and products
- Creates product reviews
- Handles duplicates gracefully

### `test-scraper.ts`
Standalone test script to verify scraper works

## Setup

### 1. Install Dependencies

```bash
npm install @modelcontextprotocol/sdk cheerio axios dotenv
npm install --save-dev @types/cheerio tsx
```

### 2. Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Test the Scraper

```bash
# Run test script
npx tsx src/mcp/test-scraper.ts

# Save to Supabase
SAVE_TO_SUPABASE=true npx tsx src/mcp/test-scraper.ts
```

## Using with Claude Desktop

### 1. Configure Claude Desktop

Edit Claude Desktop config file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

### 2. Add MCP Server

```json
{
  "mcpServers": {
    "lennys-scraper": {
      "command": "node",
      "args": [
        "--loader", "tsx/esm",
        "src/mcp/server.ts"
      ],
      "cwd": "/path/to/lennys-product-taste-community"
    }
  }
}
```

### 3. Restart Claude Desktop

After configuration, restart Claude Desktop. Claude will now have access to the `scrape_products` tool.

## Tool Usage Examples

### Via MCP (Claude Desktop)

Once configured, you can ask Claude:

```
"Scrape the latest products from Lenny's Lightning Round"
```

Claude will automatically:
1. Call the `scrape_products` tool
2. Parse the results
3. Show you the data

### Via Test Script

```typescript
import { scrapeProducts } from './product-scraper'

const result = await scrapeProducts('https://www.lennyslightninground.com/products/', {
  maxPages: 5,
  retryAttempts: 3
})

console.log(result.products)
```

### Save to Supabase

```typescript
import { scrapeProducts } from './product-scraper'
import { saveScrapedProductsToSupabase } from './supabase-integration'

// Scrape
const result = await scrapeProducts()

// Save
const saveResult = await saveScrapedProductsToSupabase(result.products)
console.log(`Created ${saveResult.reviewsCreated} reviews`)
```

## Tool Input/Output Structure

### Input Schema

```typescript
{
  url?: string           // Base URL (defaults to Lenny's site)
  maxPages?: number      // Max pages to scrape (default: 10)
  retryAttempts?: number // Retry count (default: 3)
}
```

### Output Format

```typescript
{
  summary: string
  products: ScrapedProduct[]
  errors: string[]
  metadata: {
    totalProducts: number
    pagesScraped: number
    errorCount: number
  }
}
```

## Error Handling

The scraper includes:

1. **Retry Logic**: Automatic retries with exponential backoff
2. **Timeout Protection**: 30s default timeout per request
3. **Error Collection**: All errors collected and returned (doesn't fail fast)
4. **Graceful Degradation**: Continues scraping even if one page fails

## Production Considerations

1. **Rate Limiting**: Add delays between requests (already included)
2. **Caching**: Consider caching results to avoid re-scraping
3. **Monitoring**: Add logging/metrics for production use
4. **Validation**: Validate scraped data before saving to DB
5. **Robots.txt**: Check website's robots.txt for scraping policies

## Troubleshooting

### "No table found on page"
- The HTML structure may have changed
- Update the selector in `parseProductsPage()`

### "Failed to fetch after X attempts"
- Check network connectivity
- Verify the URL is correct
- The site may be blocking requests (check User-Agent)

### Supabase errors
- Verify environment variables are set
- Check Supabase project is active
- Ensure database schema matches

## Next Steps

1. **Add More Tools**: Create tools for querying products, guests, etc.
2. **Add Authentication**: If you need authenticated requests
3. **Add Scheduling**: Set up cron jobs for regular scraping
4. **Add Webhooks**: Notify when new products are found
5. **Add Analytics**: Track scraping success rates


