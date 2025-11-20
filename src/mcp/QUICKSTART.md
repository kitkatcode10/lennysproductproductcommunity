# Quick Start Guide

## What You Built

You now have a complete MCP (Model Context Protocol) tool that:
1. ✅ Scrapes product data from Lenny's Lightning Round
2. ✅ Parses HTML tables with Date | Guest | Product | URL
3. ✅ Handles pagination automatically
4. ✅ Includes retry logic and error handling
5. ✅ Can save results to Supabase
6. ✅ Works as an MCP tool for Claude Desktop

## How MCPs Work

### The Big Picture

**MCP (Model Context Protocol)** is like giving AI assistants superpowers:

```
┌─────────────────────────────────────────────────────────┐
│  Before MCP: AI can only chat, no real-world actions   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  With MCP: AI can call tools, scrape web, use APIs     │
│            ┌──────────┐      ┌──────────┐               │
│            │  Claude  │ <──> │  Tools   │               │
│            │ Desktop  │      │ (Scraper)│               │
│            └──────────┘      └──────────┘               │
└─────────────────────────────────────────────────────────┘
```

### Key Concepts

1. **MCP Server**: Your tool (this code) that exposes functions
2. **MCP Client**: Claude Desktop that calls your functions
3. **Tools**: Functions with defined inputs/outputs
4. **Transport**: How they communicate (stdio, HTTP, etc.)

### Tool Structure

Every MCP tool needs:

```typescript
{
  name: "scrape_products",           // Unique identifier
  description: "What it does...",    // AI uses this to decide when to call
  inputSchema: {                     // What parameters it accepts
    type: "object",
    properties: { ... }
  },
  handler: async (args) => { ... }  // The actual function
}
```

## Step-by-Step Testing

### 1. Test the Scraper (No MCP)

First, verify the scraper works standalone:

```bash
npm run mcp:test
```

This will:
- Scrape the products page
- Parse the HTML table
- Save results to `data/scraped-products.json`
- Show you sample products

**Expected Output:**
```
🚀 Starting product scraper test...
📡 Scraping products from Lenny's Lightning Round...
Scraping page 1: https://www.lennyslightninground.com/products/
Found 25 products on page 1
✅ Scraping completed!
   Total products: 25
   Pages scraped: 1
💾 Results saved to: data/scraped-products.json
```

### 2. Test with Supabase Integration

Save scraped data to your database:

```bash
npm run mcp:test:save
```

**Prerequisites:**
- Set up `.env.local` with Supabase credentials (see `SETUP.md`)
- Run the database schema in Supabase

**What it does:**
- Scrapes products
- Creates/updates guests in database
- Creates/updates products in database
- Creates product reviews
- Handles duplicates gracefully

### 3. Test MCP Server (For Claude Desktop)

Start the MCP server:

```bash
npm run mcp:server
```

The server will start and wait for connections. You'll see:
```
MCP Server started and ready for connections
```

**Note:** This runs in stdio mode, so it's meant to be called by Claude Desktop, not run directly.

## Using with Claude Desktop

### Step 1: Find Your Config File

**macOS:**
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```bash
%APPDATA%\Claude\claude_desktop_config.json
```

### Step 2: Add MCP Server Config

Edit the config file and add:

```json
{
  "mcpServers": {
    "lennys-scraper": {
      "command": "node",
      "args": [
        "--loader", "tsx/esm",
        "src/mcp/server.ts"
      ],
      "cwd": "C:\\Users\\16477\\lennys-product-taste-community"
    }
  }
}
```

**Important:** Update the `cwd` path to your actual project directory!

### Step 3: Restart Claude Desktop

Close and reopen Claude Desktop. The MCP server will automatically start.

### Step 4: Use It!

Now you can ask Claude:

```
"Scrape the latest products from Lenny's Lightning Round"
```

Claude will:
1. Automatically call the `scrape_products` tool
2. Parse the results
3. Show you the scraped data
4. Optionally save to Supabase if you ask

## Understanding the Code

### `product-scraper.ts`

**Core Functions:**
- `scrapeProducts()`: Main scraper with pagination
- `parseProductsPage()`: Parses HTML table
- `fetchWithRetry()`: HTTP requests with retry logic
- `findNextPageUrl()`: Detects pagination

**Key Features:**
- ✅ Retry logic (3 attempts by default)
- ✅ Timeout protection (30s)
- ✅ Error collection (doesn't fail fast)
- ✅ Respectful delays between pages

### `server.ts`

**MCP Server Setup:**
- Registers tools with MCP protocol
- Handles `ListToolsRequest` (what tools are available?)
- Handles `CallToolRequest` (execute a tool)
- Returns structured JSON responses

### `supabase-integration.ts`

**Database Operations:**
- `findOrCreateGuest()`: Gets or creates guest records
- `findOrCreateProduct()`: Gets or creates product records
- `saveScrapedProductsToSupabase()`: Main save function
- Handles duplicates and relationships

## Error Handling Patterns

### 1. Retry Logic

```typescript
async function fetchWithRetry(url, { retryAttempts = 3 }) {
  for (let attempt = 1; attempt <= retryAttempts; attempt++) {
    try {
      return await axios.get(url)
    } catch (error) {
      if (attempt < retryAttempts) {
        await delay(1000 * attempt) // Exponential backoff
        continue
      }
      throw error
    }
  }
}
```

### 2. Error Collection

```typescript
const result = {
  products: [],
  errors: []  // Collect errors, don't fail fast
}

try {
  // Scrape page
} catch (error) {
  result.errors.push(error.message)
  // Continue to next page
}
```

### 3. Graceful Degradation

```typescript
// If first page fails, stop
if (pageNumber === 1 && error) {
  break
}
// Otherwise, try to continue
```

## Production Tips

### 1. Rate Limiting

Already included! 500ms delay between pages.

### 2. User-Agent

Set a proper User-Agent to identify your scraper:
```typescript
headers: {
  'User-Agent': 'Mozilla/5.0 ...'
}
```

### 3. Monitoring

Add logging:
```typescript
console.log(`Scraped ${count} products`)
// Or use a logging service
```

### 4. Caching

Cache results to avoid re-scraping:
```typescript
const cacheKey = `scrape-${url}-${Date.now()}`
// Check cache first
```

## Troubleshooting

### "No table found on page"
- HTML structure may have changed
- Update selectors in `parseProductsPage()`
- Check the actual HTML structure

### "Failed to fetch after 3 attempts"
- Check network connectivity
- Verify URL is correct
- Site may be blocking requests

### MCP Server not connecting
- Check config file path is correct
- Verify `cwd` is absolute path
- Check Node.js version (needs 20.18.1+)
- Look for errors in Claude Desktop logs

### Supabase errors
- Verify `.env.local` is set
- Check Supabase project is active
- Ensure schema matches database

## Next Steps

1. **Add More Tools**: Query products, search by guest, etc.
2. **Add Scheduling**: Regular scraping via cron
3. **Add Webhooks**: Notify on new products
4. **Add Analytics**: Track success rates
5. **Add Authentication**: If needed for protected endpoints

## Resources

- [MCP Documentation](https://modelcontextprotocol.io)
- [Supabase Docs](https://supabase.com/docs)
- [Cheerio Docs](https://cheerio.js.org)


