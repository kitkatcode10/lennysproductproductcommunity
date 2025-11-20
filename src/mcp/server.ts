/**
 * MCP Server for Lenny's Product Taste Community
 * 
 * This server exposes tools that can be called by MCP clients (like Claude Desktop)
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { handleScrapeProductsTool } from './product-scraper.js'

// ============================================================================
// MCP SERVER SETUP
// ============================================================================

/**
 * Initialize and start the MCP server
 */
async function main() {
  // Create server instance
  const server = new Server(
    {
      name: 'lennys-product-scraper',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  )

  // ==========================================================================
  // TOOL DEFINITIONS
  // ==========================================================================

  /**
   * List available tools
   */
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: 'scrape_products',
          description:
            'Scrapes product recommendations from Lenny\'s Lightning Round website. Extracts product data including date, guest name, product name, and product URL from the HTML table. Handles pagination automatically.',
          inputSchema: {
            type: 'object',
            properties: {
              url: {
                type: 'string',
                description:
                  'Base URL to scrape. Defaults to https://www.lennyslightninground.com/products/',
                default: 'https://www.lennyslightninground.com/products/',
              },
              maxPages: {
                type: 'number',
                description:
                  'Maximum number of pages to scrape. Defaults to 10.',
                default: 10,
              },
              retryAttempts: {
                type: 'number',
                description:
                  'Number of retry attempts for failed requests. Defaults to 3.',
                default: 3,
              },
            },
            required: [],
          },
        },
      ],
    }
  })

  // ==========================================================================
  // TOOL EXECUTION HANDLER
  // ==========================================================================

  /**
   * Handle tool execution requests
   */
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params

    try {
      switch (name) {
        case 'scrape_products':
          return await handleScrapeProductsTool(
            args as {
              url?: string
              maxPages?: number
              retryAttempts?: number
            }
          )

        default:
          throw new Error(`Unknown tool: ${name}`)
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                error: errorMessage,
                success: false,
              },
              null,
              2
            ),
          },
        ],
        isError: true,
      }
    }
  })

  // ==========================================================================
  // START SERVER
  // ==========================================================================

  // Connect to stdio transport (for MCP clients)
  const transport = new StdioServerTransport()
  await server.connect(transport)

  console.error('MCP Server started and ready for connections')
}

// Run the server
main().catch((error) => {
  console.error('Fatal error in MCP server:', error)
  process.exit(1)
})


