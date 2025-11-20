/**
 * Example: Direct usage of the scraper (without MCP)
 * 
 * This shows how to use the scraper functions directly in your code
 */

import { scrapeProducts } from './product-scraper.js'
import { saveScrapedProductsToSupabase } from './supabase-integration.js'

async function example1_BasicScraping() {
  console.log('Example 1: Basic scraping\n')

  const result = await scrapeProducts(
    'https://www.lennyslightninground.com/products/',
    {
      maxPages: 2, // Only scrape 2 pages
      retryAttempts: 3,
    }
  )

  console.log(`Found ${result.totalProducts} products`)
  console.log(`Scraped ${result.pagesScraped} pages`)
  
  if (result.errors.length > 0) {
    console.log(`Errors: ${result.errors.length}`)
  }

  // Access the products
  result.products.forEach((product, index) => {
    console.log(`${index + 1}. ${product.product} by ${product.guest}`)
  })
}

async function example2_SaveToSupabase() {
  console.log('\nExample 2: Save to Supabase\n')

  // First, scrape
  const scrapeResult = await scrapeProducts(
    'https://www.lennyslightninground.com/products/',
    { maxPages: 1 } // Just one page for testing
  )

  if (scrapeResult.products.length === 0) {
    console.log('No products to save')
    return
  }

  // Then save to Supabase
  const saveResult = await saveScrapedProductsToSupabase(
    scrapeResult.products
  )

  console.log(`✅ Created ${saveResult.reviewsCreated} reviews`)
  console.log(`✅ Created ${saveResult.guestsCreated} guests`)
  
  if (saveResult.errors.length > 0) {
    console.log(`⚠️  ${saveResult.errors.length} errors occurred`)
    saveResult.errors.slice(0, 5).forEach((error) => {
      console.log(`   - ${error}`)
    })
  }
}

async function example3_FilterProducts() {
  console.log('\nExample 3: Filter products\n')

  const result = await scrapeProducts(
    'https://www.lennyslightninground.com/products/',
    { maxPages: 5 }
  )

  // Filter by guest
  const specificGuest = 'Lenny Rachitsky'
  const guestProducts = result.products.filter(
    (p) => p.guest === specificGuest
  )
  console.log(`${specificGuest} recommended ${guestProducts.length} products`)

  // Filter by date (recent products)
  const recentProducts = result.products.filter((p) => {
    const date = new Date(p.date)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    return date >= thirtyDaysAgo
  })
  console.log(`${recentProducts.length} products from last 30 days`)

  // Group by guest
  const byGuest = result.products.reduce((acc, product) => {
    if (!acc[product.guest]) {
      acc[product.guest] = []
    }
    acc[product.guest].push(product)
    return acc
  }, {} as Record<string, typeof result.products>)

  console.log(`\nProducts by guest:`)
  Object.entries(byGuest)
    .sort(([, a], [, b]) => b.length - a.length)
    .slice(0, 5)
    .forEach(([guest, products]) => {
      console.log(`  ${guest}: ${products.length} products`)
    })
}

async function example4_ErrorHandling() {
  console.log('\nExample 4: Error handling\n')

  try {
    const result = await scrapeProducts('https://invalid-url.com', {
      maxPages: 1,
      retryAttempts: 2, // Fewer retries for testing
    })

    // Check for errors
    if (result.errors.length > 0) {
      console.log('⚠️  Scraping completed with errors:')
      result.errors.forEach((error) => {
        console.log(`   - ${error}`)
      })
    }

    // Check if we got any products despite errors
    if (result.products.length > 0) {
      console.log(`✅ Still got ${result.products.length} products`)
    } else {
      console.log('❌ No products scraped')
    }
  } catch (error) {
    console.error('Fatal error:', error)
  }
}

// Run examples
async function main() {
  try {
    // Uncomment the example you want to run:
    
    // await example1_BasicScraping()
    // await example2_SaveToSupabase()
    // await example3_FilterProducts()
    // await example4_ErrorHandling()

    console.log('\n💡 Uncomment an example in main() to run it')
  } catch (error) {
    console.error('Error running example:', error)
    process.exit(1)
  }
}

main()


