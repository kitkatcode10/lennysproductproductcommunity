import * as dotenv from 'dotenv';
dotenv.config({ path: './.env.local' });

/**
 * Test script for product scraper with Supabase verification
 * 
 * This script:
 * 1. Runs the product scraper
 * 2. Logs the results
 * 3. Saves 10 products to Supabase
 * 4. Verifies they were saved correctly
 * 
 * Run with: ts-node scripts/test-scraper.ts
 * Or: npx tsx scripts/test-scraper.ts
 */

import { scrapeProducts } from '../src/mcp/product-scraper.js'
import { saveScrapedProductsToSupabase } from '../src/mcp/supabase-integration.js'
import { supabase } from '../src/lib/supabase.js'

interface VerificationResult {
  productName: string
  productId: string | null
  guestName: string
  guestId: string | null
  reviewId: string | null
  verified: boolean
  errors: string[]
}

async function verifyProductInSupabase(
  productName: string,
  guestName: string
): Promise<VerificationResult> {
  const result: VerificationResult = {
    productName,
    productId: null,
    guestName,
    guestId: null,
    reviewId: null,
    verified: false,
    errors: [],
  }

  try {
    // Find product
    const productSlug = productName
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, name, slug')
      .or(`name.ilike.%${productName}%,slug.eq.${productSlug}`)
      .limit(1)
      .single()

    if (productError || !product) {
      result.errors.push(`Product not found: ${productError?.message || 'Not found'}`)
      return result
    }

    result.productId = product.id

    // Find guest
    const guestSlug = guestName
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')

    const { data: guest, error: guestError } = await supabase
      .from('guests')
      .select('id, name, slug')
      .or(`name.ilike.%${guestName}%,slug.eq.${guestSlug}`)
      .limit(1)
      .single()

    if (guestError || !guest) {
      result.errors.push(`Guest not found: ${guestError?.message || 'Not found'}`)
      return result
    }

    result.guestId = guest.id

    // Find review linking product and guest
    const { data: review, error: reviewError } = await supabase
      .from('product_reviews')
      .select('id, product_id, guest_id')
      .eq('product_id', product.id)
      .eq('guest_id', guest.id)
      .limit(1)
      .single()

    if (reviewError || !review) {
      result.errors.push(`Review not found: ${reviewError?.message || 'Not found'}`)
      return result
    }

    result.reviewId = review.id
    result.verified = true
  } catch (error) {
    result.errors.push(
      `Verification error: ${error instanceof Error ? error.message : String(error)}`
    )
  }

  return result
}

async function main() {
  console.log('🚀 Starting product scraper test with Supabase verification...\n')

  // Check environment variables
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error('❌ Missing Supabase environment variables!')
    console.error('   Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
    process.exit(1)
  }

  try {
    // Step 1: Scrape products
    console.log('📡 Step 1: Scraping products from Lenny\'s Lightning Round...')
    const scrapeResult = await scrapeProducts(
      'https://www.lennyslightninground.com/products/',
      {
        maxPages: 1, // Just one page for testing
        retryAttempts: 3,
        timeout: 30000,
      }
    )

    console.log('\n✅ Scraping completed!')
    console.log(`   Total products scraped: ${scrapeResult.totalProducts}`)
    console.log(`   Pages scraped: ${scrapeResult.pagesScraped}`)
    console.log(`   Errors: ${scrapeResult.errors.length}`)

    if (scrapeResult.errors.length > 0) {
      console.log('\n⚠️  Scraping errors:')
      scrapeResult.errors.forEach((error) => console.log(`   - ${error}`))
    }

    if (scrapeResult.products.length === 0) {
      console.error('\n❌ No products found! Cannot proceed with test.')
      process.exit(1)
    }

    // Step 2: Select 10 products to save
    const productsToSave = scrapeResult.products.slice(0, 10)
    console.log(`\n📦 Step 2: Selected ${productsToSave.length} products to save:`)
    productsToSave.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.product} (by ${product.guest})`)
    })

    // Step 3: Save to Supabase
    console.log('\n💾 Step 3: Saving products to Supabase...')
    const saveResult = await saveScrapedProductsToSupabase(productsToSave)

    console.log('\n✅ Save completed!')
    console.log(`   Reviews created: ${saveResult.reviewsCreated}`)
    console.log(`   Guests created: ${saveResult.guestsCreated}`)
    console.log(`   Errors: ${saveResult.errors.length}`)

    if (saveResult.errors.length > 0) {
      console.log('\n⚠️  Save errors:')
      saveResult.errors.slice(0, 5).forEach((error) => {
        console.log(`   - ${error}`)
      })
      if (saveResult.errors.length > 5) {
        console.log(`   ... and ${saveResult.errors.length - 5} more errors`)
      }
    }

    // Step 4: Verify products were saved
    console.log('\n🔍 Step 4: Verifying products in Supabase...')
    console.log('   Checking each product...\n')

    const verificationResults: VerificationResult[] = []

    for (const product of productsToSave) {
      console.log(`   Verifying: ${product.product} (by ${product.guest})`)
      const verification = await verifyProductInSupabase(product.product, product.guest)
      verificationResults.push(verification)

      if (verification.verified) {
        console.log(`   ✅ Verified - Product ID: ${verification.productId}, Review ID: ${verification.reviewId}`)
      } else {
        console.log(`   ❌ Failed - ${verification.errors.join(', ')}`)
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60))
    console.log('📊 VERIFICATION SUMMARY')
    console.log('='.repeat(60))

    const verifiedCount = verificationResults.filter((r) => r.verified).length
    const failedCount = verificationResults.filter((r) => !r.verified).length

    console.log(`\n   Total products tested: ${verificationResults.length}`)
    console.log(`   ✅ Verified successfully: ${verifiedCount}`)
    console.log(`   ❌ Failed verification: ${failedCount}`)

    if (verifiedCount > 0) {
      console.log('\n   ✅ Verified products:')
      verificationResults
        .filter((r) => r.verified)
        .forEach((r) => {
          console.log(`      - ${r.productName} (Review ID: ${r.reviewId})`)
        })
    }

    if (failedCount > 0) {
      console.log('\n   ❌ Failed verifications:')
      verificationResults
        .filter((r) => !r.verified)
        .forEach((r) => {
          console.log(`      - ${r.productName}: ${r.errors.join(', ')}`)
        })
    }

    // Additional verification: Query Supabase directly
    console.log('\n🔍 Additional verification: Querying Supabase directly...')
    
    const { data: allProducts, error: queryError } = await supabase
      .from('products')
      .select('id, name, created_at')
      .order('created_at', { ascending: false })
      .limit(20)

    if (queryError) {
      console.log(`   ⚠️  Query error: ${queryError.message}`)
    } else {
      console.log(`   ✅ Found ${allProducts?.length || 0} recent products in database`)
      if (allProducts && allProducts.length > 0) {
        console.log('\n   Recent products:')
        allProducts.slice(0, 5).forEach((p) => {
          console.log(`      - ${p.name} (ID: ${p.id})`)
        })
      }
    }

    // Final result
    console.log('\n' + '='.repeat(60))
    if (verifiedCount === verificationResults.length) {
      console.log('✅ ALL PRODUCTS VERIFIED SUCCESSFULLY!')
    } else if (verifiedCount > 0) {
      console.log(`⚠️  PARTIAL SUCCESS: ${verifiedCount}/${verificationResults.length} products verified`)
    } else {
      console.log('❌ VERIFICATION FAILED: No products were verified')
    }
    console.log('='.repeat(60) + '\n')

    // Exit with appropriate code
    process.exit(verifiedCount === verificationResults.length ? 0 : 1)
  } catch (error) {
    console.error('\n❌ Test failed:', error)
    if (error instanceof Error) {
      console.error('   Error message:', error.message)
      if (error.stack) {
        console.error('   Stack trace:', error.stack)
      }
    }
    process.exit(1)
  }
}

main()
