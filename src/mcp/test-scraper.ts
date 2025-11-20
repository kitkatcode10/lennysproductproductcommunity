/**
 * Test script for the product scraper
 * 
 * Run with: npx tsx src/mcp/test-scraper.ts
 */

import { scrapeProducts } from './product-scraper.js'
import { saveScrapedProductsToSupabase } from './supabase-integration.js'
import * as fs from 'fs/promises'
import * as path from 'path'

async function main() {
  console.log('🚀 Starting product scraper test...\n')

  try {
    // Scrape products
    console.log('📡 Scraping products from Lenny\'s Lightning Round...')
    const result = await scrapeProducts(
      'https://www.lennyslightninground.com/products/',
      {
        maxPages: 2, // Test with 2 pages first
        retryAttempts: 3,
      }
    )

    console.log('\n✅ Scraping completed!')
    console.log(`   Total products: ${result.totalProducts}`)
    console.log(`   Pages scraped: ${result.pagesScraped}`)
    console.log(`   Errors: ${result.errors.length}`)

    if (result.errors.length > 0) {
      console.log('\n⚠️  Errors encountered:')
      result.errors.forEach((error) => console.log(`   - ${error}`))
    }

    // Save to file for inspection
    const outputDir = path.join(process.cwd(), 'data')
    await fs.mkdir(outputDir, { recursive: true })

    const outputFile = path.join(outputDir, 'scraped-products.json')
    await fs.writeFile(
      outputFile,
      JSON.stringify(result, null, 2),
      'utf-8'
    )
    console.log(`\n💾 Results saved to: ${outputFile}`)

    // Show sample products
    if (result.products.length > 0) {
      console.log('\n📦 Sample products (first 5):')
      result.products.slice(0, 5).forEach((product, index) => {
        console.log(`\n   ${index + 1}. ${product.product}`)
        console.log(`      Guest: ${product.guest}`)
        console.log(`      Date: ${product.date}`)
        console.log(`      URL: ${product.productUrl || 'N/A'}`)
      })
    }

    // Optionally save to Supabase
    const saveToSupabase = process.env.SAVE_TO_SUPABASE === 'true'
    if (saveToSupabase) {
      console.log('\n💾 Saving to Supabase...')
      const saveResult = await saveScrapedProductsToSupabase(result.products)

      console.log('\n✅ Supabase save completed!')
      console.log(`   Reviews created: ${saveResult.reviewsCreated}`)
      console.log(`   Guests created: ${saveResult.guestsCreated}`)
      console.log(`   Errors: ${saveResult.errors.length}`)

      if (saveResult.errors.length > 0) {
        console.log('\n⚠️  Save errors:')
        saveResult.errors.forEach((error) => console.log(`   - ${error}`))
      }
    } else {
      console.log(
        '\n💡 Tip: Set SAVE_TO_SUPABASE=true to save results to Supabase'
      )
    }
  } catch (error) {
    console.error('\n❌ Test failed:', error)
    process.exit(1)
  }
}

main()


