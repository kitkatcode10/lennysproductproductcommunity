/**
 * Supabase Integration for Scraped Products
 * 
 * Helper functions to save scraped product data to Supabase
 */

import { supabase } from '../lib/supabase.js'
import { ScrapedProduct } from './product-scraper.js'

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface SaveResult {
  productsCreated: number
  productsUpdated: number
  guestsCreated: number
  reviewsCreated: number
  errors: string[]
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Creates a slug from a string (for URLs and database lookups)
 */
function createSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

/**
 * Parses date string to ISO format
 */
function parseDate(dateStr: string): string | null {
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) {
      return null
    }
    return date.toISOString()
  } catch {
    return null
  }
}

/**
 * Finds or creates a guest in the database
 */
async function findOrCreateGuest(guestName: string): Promise<string | null> {
  const slug = createSlug(guestName)

  // Try to find existing guest
  const { data: existingGuest } = await supabase
    .from('guests')
    .select('id')
    .eq('slug', slug)
    .single()

  if (existingGuest) {
    return existingGuest.id
  }

  // Create new guest
  const { data: newGuest, error } = await supabase
    .from('guests')
    .insert({
      name: guestName,
      slug,
    })
    .select('id')
    .single()

  if (error || !newGuest) {
    console.error(`Error creating guest ${guestName}:`, error)
    return null
  }

  return newGuest.id
}

/**
 * Finds or creates a product in the database
 */
async function findOrCreateProduct(
  productName: string,
  productUrl: string
): Promise<string | null> {
  const slug = createSlug(productName)

  // Try to find existing product by slug or URL
  const { data: existingProduct } = await supabase
    .from('products')
    .select('id, website_url')
    .or(`slug.eq.${slug},website_url.eq.${productUrl}`)
    .single()

  if (existingProduct) {
    // Update URL if it was missing
    if (!existingProduct.website_url && productUrl) {
      await supabase
        .from('products')
        .update({ website_url: productUrl })
        .eq('id', existingProduct.id)
    }
    return existingProduct.id
  }

  // Create new product
  const { data: newProduct, error } = await supabase
    .from('products')
    .insert({
      name: productName,
      slug,
      website_url: productUrl || `https://example.com/${slug}`, // Fallback if no URL
    })
    .select('id')
    .single()

  if (error || !newProduct) {
    console.error(`Error creating product ${productName}:`, error)
    return null
  }

  return newProduct.id
}

/**
 * Saves scraped products to Supabase
 */
export async function saveScrapedProductsToSupabase(
  products: ScrapedProduct[]
): Promise<SaveResult> {
  const result: SaveResult = {
    productsCreated: 0,
    productsUpdated: 0,
    guestsCreated: 0,
    reviewsCreated: 0,
    errors: [],
  }

  for (const scrapedProduct of products) {
    try {
      // Find or create guest
      const guestId = await findOrCreateGuest(scrapedProduct.guest)
      if (!guestId) {
        result.errors.push(
          `Failed to create/find guest: ${scrapedProduct.guest}`
        )
        continue
      }

      // Find or create product
      const productId = await findOrCreateProduct(
        scrapedProduct.product,
        scrapedProduct.productUrl
      )
      if (!productId) {
        result.errors.push(
          `Failed to create/find product: ${scrapedProduct.product}`
        )
        continue
      }

      // Check if review already exists (by guest + product combination)
      const { data: existingReview } = await supabase
        .from('product_reviews')
        .select('id')
        .eq('guest_id', guestId)
        .eq('product_id', productId)
        .single()

      if (existingReview) {
        // Review already exists, skip
        continue
      }

      // Parse date
      const mentionedDate = parseDate(scrapedProduct.date)

      // Create product review
      const { error: reviewError } = await supabase
        .from('product_reviews')
        .insert({
          product_id: productId,
          guest_id: guestId,
          review_text: `Recommended by ${scrapedProduct.guest} on ${scrapedProduct.date}`,
          why_loved_it: `Product recommended in Lenny's Lightning Round`,
          quote_excerpt: scrapedProduct.product,
        })

      if (reviewError) {
        result.errors.push(
          `Error creating review for ${scrapedProduct.product}: ${reviewError.message}`
        )
        continue
      }

      // Update product's first_mentioned_at if this is earlier
      if (mentionedDate) {
        const { data: product } = await supabase
          .from('products')
          .select('first_mentioned_at')
          .eq('id', productId)
          .single()

        if (product) {
          const currentDate = product.first_mentioned_at
            ? new Date(product.first_mentioned_at)
            : null
          const newDate = new Date(mentionedDate)

          if (!currentDate || newDate < currentDate) {
            await supabase
              .from('products')
              .update({ first_mentioned_at: mentionedDate })
              .eq('id', productId)
          }
        }
      }

      result.reviewsCreated++
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      result.errors.push(
        `Error processing ${scrapedProduct.product}: ${errorMessage}`
      )
    }
  }

  return result
}

/**
 * MCP tool handler for saving scraped products to Supabase
 */
export async function handleSaveToSupabaseTool(args: {
  products: ScrapedProduct[]
}): Promise<{
  content: Array<{
    type: 'text'
    text: string
  }>
}> {
  try {
    const result = await saveScrapedProductsToSupabase(args.products)

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            {
              success: true,
              ...result,
            },
            null,
            2
          ),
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


