/**
 * MCP Tool: Lenny's Lightning Round Product Scraper
 * 
 * This tool scrapes product recommendations from Lenny's Lightning Round
 * and returns structured JSON data that can be saved to Supabase.
 */

import axios, { AxiosError } from 'axios'
import * as cheerio from 'cheerio'

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface ScrapedProduct {
  date: string
  guest: string
  product: string
  productUrl: string
  rowIndex: number
  pageNumber?: number
}

export interface ScrapeResult {
  products: ScrapedProduct[]
  totalProducts: number
  pagesScraped: number
  errors: string[]
}

export interface ScrapeOptions {
  maxPages?: number
  retryAttempts?: number
  retryDelay?: number
  timeout?: number
}

// ============================================================================
// SCRAPER CORE FUNCTIONALITY
// ============================================================================

/**
 * Fetches HTML content from a URL with retry logic
 */
async function fetchWithRetry(
  url: string,
  options: ScrapeOptions = {}
): Promise<string> {
  const { retryAttempts = 3, retryDelay = 1000, timeout = 30000 } = options

  let lastError: Error | null = null

  for (let attempt = 1; attempt <= retryAttempts; attempt++) {
    try {
      const response = await axios.get(url, {
        timeout,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      })

      return response.data
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      if (attempt < retryAttempts) {
        const delay = retryDelay * attempt // Exponential backoff
        console.warn(
          `Attempt ${attempt} failed, retrying in ${delay}ms...`,
          lastError.message
        )
        await new Promise((resolve) => setTimeout(resolve, delay))
      }
    }
  }

  throw new Error(
    `Failed to fetch ${url} after ${retryAttempts} attempts: ${lastError?.message}`
  )
}

/**
 * Parses a single page and extracts product data from the HTML table
 */
function parseProductsPage(
  html: string,
  pageNumber: number = 1
): ScrapedProduct[] {
  const $ = cheerio.load(html)
  const products: ScrapedProduct[] = []

  // Find the products table - look for the main table with "All Recommended Products"
  // There are 2 tables, we want the second one (the main products table)
  const tables = $('table')
  const table = tables.length > 1 ? tables.eq(1) : tables.first()

  if (table.length === 0) {
    throw new Error('No table found on page')
  }

  // Parse table rows from tbody (skip header row which is in thead or first tr)
  const tbody = table.find('tbody')
  const rows = tbody.length > 0 ? tbody.find('tr') : table.find('tr')
  
  rows.each((index, element) => {
    const $row = $(element)
    const cells = $row.find('td')

    // Skip header rows or rows with incorrect cell count
    // Need exactly 3 cells: Date, Guest, Product
    if (cells.length !== 3) {
      return
    }

    try {
      // Extract data from cells
      // Format: Date | Guest (with episode link) | Product (with product link)
      const date = $(cells[0]).text().trim()
      const guestCell = $(cells[1])
      const productCell = $(cells[2])

      // Extract guest name (text from the link or cell)
      const guestLink = guestCell.find('a').first()
      const guest = guestLink.length
        ? guestLink.text().trim()
        : guestCell.text().trim()

      // Extract product name and URL
      const productLink = productCell.find('a').first()
      const product = productLink.length
        ? productLink.text().trim()
        : productCell.text().trim()
      const productUrl = productLink.attr('href') || ''

      // Skip empty rows or header rows (check for common header text)
      if (!date || !guest || !product) {
        return
      }
      
      // Skip if it looks like a header row
      const dateLower = date.toLowerCase()
      if (dateLower.includes('date') || dateLower.includes('episode') || 
          guest.toLowerCase().includes('guest') || 
          product.toLowerCase().includes('product')) {
        return
      }

      products.push({
        date,
        guest,
        product,
        productUrl: productUrl || product, // Fallback to product name if no URL
        rowIndex: index + 1,
        pageNumber,
      })
    } catch (error) {
      console.warn(`Error parsing row ${index + 1}:`, error)
    }
  })

  return products
}

/**
 * Checks if there's a next page by looking for pagination links
 */
function findNextPageUrl(html: string, baseUrl: string): string | null {
  const $ = cheerio.load(html)

  // Look for common pagination patterns
  const nextLink = $('a:contains("Next"), a:contains(">"), .pagination a.next')
    .first()
    .attr('href')

  if (nextLink) {
    // Handle relative URLs
    if (nextLink.startsWith('/')) {
      const url = new URL(baseUrl)
      return `${url.origin}${nextLink}`
    }
    if (nextLink.startsWith('http')) {
      return nextLink
    }
    return `${baseUrl}${nextLink}`
  }

  // Alternative: look for page numbers
  const pageLinks = $('.pagination a, .page-link, a[href*="page="]')
  let maxPage = 1
  pageLinks.each((_, el) => {
    const href = $(el).attr('href') || ''
    const pageMatch = href.match(/page[=_](\d+)/i)
    if (pageMatch) {
      const pageNum = parseInt(pageMatch[1], 10)
      if (pageNum > maxPage) {
        maxPage = pageNum
      }
    }
  })

  // If we found page numbers, construct next URL
  if (maxPage > 1) {
    const url = new URL(baseUrl)
    url.searchParams.set('page', String(maxPage))
    return url.toString()
  }

  return null
}

/**
 * Main scraper function that handles pagination
 */
export async function scrapeProducts(
  baseUrl: string = 'https://www.lennyslightninground.com/products/',
  options: ScrapeOptions = {}
): Promise<ScrapeResult> {
  const {
    maxPages = 10,
    retryAttempts = 3,
    retryDelay = 1000,
    timeout = 30000,
  } = options

  const result: ScrapeResult = {
    products: [],
    totalProducts: 0,
    pagesScraped: 0,
    errors: [],
  }

  let currentUrl: string | null = baseUrl
  let pageNumber = 1

  while (currentUrl && pageNumber <= maxPages) {
    try {
      console.log(`Scraping page ${pageNumber}: ${currentUrl}`)

      // Fetch page with retry
      const html = await fetchWithRetry(currentUrl, {
        retryAttempts,
        retryDelay,
        timeout,
      })

      // Parse products from page
      const products = parseProductsPage(html, pageNumber)
      result.products.push(...products)
      result.pagesScraped++

      console.log(`Found ${products.length} products on page ${pageNumber}`)

      // Find next page
      currentUrl = findNextPageUrl(html, currentUrl)

      // If no next page found and we haven't scraped anything, stop
      if (!currentUrl && pageNumber === 1 && products.length === 0) {
        result.errors.push('No products found on first page')
        break
      }

      // Small delay between pages to be respectful
      if (currentUrl && pageNumber < maxPages) {
        await new Promise((resolve) => setTimeout(resolve, 500))
      }

      pageNumber++
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      result.errors.push(`Page ${pageNumber}: ${errorMessage}`)
      console.error(`Error scraping page ${pageNumber}:`, errorMessage)

      // If first page fails, stop
      if (pageNumber === 1) {
        break
      }

      // Otherwise, try to continue
      currentUrl = null
    }
  }

  result.totalProducts = result.products.length

  return result
}

// ============================================================================
// MCP TOOL HANDLER
// ============================================================================

/**
 * MCP tool handler for scraping products
 * This is the function that will be called by the MCP server
 */
export async function handleScrapeProductsTool(args: {
  url?: string
  maxPages?: number
  retryAttempts?: number
}): Promise<{
  content: Array<{
    type: 'text'
    text: string
  }>
}> {
  try {
    const result = await scrapeProducts(args.url, {
      maxPages: args.maxPages || 10,
      retryAttempts: args.retryAttempts || 3,
    })

    const output = {
      summary: `Scraped ${result.totalProducts} products from ${result.pagesScraped} page(s)`,
      products: result.products,
      errors: result.errors,
      metadata: {
        totalProducts: result.totalProducts,
        pagesScraped: result.pagesScraped,
        errorCount: result.errors.length,
      },
    }

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(output, null, 2),
        },
      ],
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error)

    return {
      content: [
        {
          type: 'text' as const,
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
    }
  }
}


