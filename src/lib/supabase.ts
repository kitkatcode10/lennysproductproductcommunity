import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing env.NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL, or a required API key.')
}

// Create and export the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

// Database type definitions (you can generate these later with Supabase CLI)
// For now, we'll use a generic type
export type Database = {
  public: {
    Tables: {
      guests: {
        Row: {
          id: string
          name: string
          slug: string
          bio: string | null
          avatar_url: string | null
          website_url: string | null
          twitter_handle: string | null
          linkedin_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['guests']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['guests']['Insert']>
      }
      episodes: {
        Row: {
          id: string
          episode_number: number | null
          title: string
          slug: string
          guest_id: string | null
          published_at: string | null
          description: string | null
          audio_url: string | null
          video_url: string | null
          transcript_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['episodes']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['episodes']['Insert']>
      }
      products: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          website_url: string
          logo_url: string | null
          category: string | null
          tagline: string | null
          first_mentioned_at: string | null
          total_reviews_count: number
          total_guests_count: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at' | 'updated_at' | 'total_reviews_count' | 'total_guests_count'>
        Update: Partial<Database['public']['Tables']['products']['Insert']>
      }
      product_reviews: {
        Row: {
          id: string
          product_id: string
          guest_id: string
          episode_id: string | null
          review_text: string
          why_loved_it: string
          timestamp_in_episode: number | null
          quote_excerpt: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['product_reviews']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['product_reviews']['Insert']>
      }
      taste_signals: {
        Row: {
          id: string
          name: string
          slug: string
          category: string
          description: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['taste_signals']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['taste_signals']['Insert']>
      }
      product_taste_signals: {
        Row: {
          id: string
          product_id: string
          taste_signal_id: string
          confidence_score: number
          source_review_ids: string[] | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['product_taste_signals']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['product_taste_signals']['Insert']>
      }
      guest_taste_profiles: {
        Row: {
          id: string
          guest_id: string
          taste_signal_weights: Record<string, number>
          top_categories: string[] | null
          total_products_reviewed: number
          last_calculated_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['guest_taste_profiles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['guest_taste_profiles']['Insert']>
      }
      gift_guides: {
        Row: {
          id: string
          guest_id: string
          episode_id: string | null
          title: string
          slug: string
          description: string | null
          occasion: string | null
          year: number | null
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['gift_guides']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['gift_guides']['Insert']>
      }
      product_gift_guide_links: {
        Row: {
          id: string
          product_id: string
          gift_guide_id: string
          guest_note: string | null
          display_order: number | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['product_gift_guide_links']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['product_gift_guide_links']['Insert']>
      }
    }
  }
}

// Typed Supabase client (optional, for better TypeScript support)
export type TypedSupabaseClient = ReturnType<typeof createClient<Database>>

// ============================================================================
// TYPE DEFINITIONS FOR HELPER FUNCTIONS
// ============================================================================

export type Product = Database['public']['Tables']['products']['Row']
export type ProductWithRelations = Product & {
  product_reviews?: ProductReview[]
  product_taste_signals?: (ProductTasteSignal & { taste_signals: TasteSignal })[]
}

export type Guest = Database['public']['Tables']['guests']['Row']
export type GuestProfile = Guest & {
  guest_taste_profiles: GuestTasteProfile | null
  product_reviews?: ProductReview[]
}

export type ProductReview = Database['public']['Tables']['product_reviews']['Row'] & {
  guests?: Guest
  episodes?: Database['public']['Tables']['episodes']['Row'] | null
  products?: Product
}

export type TasteSignal = Database['public']['Tables']['taste_signals']['Row']
export type ProductTasteSignal = Database['public']['Tables']['product_taste_signals']['Row']
export type GuestTasteProfile = Database['public']['Tables']['guest_taste_profiles']['Row']

export type CreateProductReviewInput = Database['public']['Tables']['product_reviews']['Insert']

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get all products with optional filtering and relations
 */
export async function getProducts(options?: {
  limit?: number
  offset?: number
  category?: string
  orderBy?: 'created_at' | 'total_reviews_count' | 'name'
  orderDirection?: 'asc' | 'desc'
  includeReviews?: boolean
  includeTasteSignals?: boolean
}): Promise<{ data: Product[] | ProductWithRelations[] | null; error: Error | null }> {
  try {
    let query = supabase
      .from('products')
      .select(
        options?.includeReviews || options?.includeTasteSignals
          ? `
            *,
            ${options.includeReviews ? 'product_reviews(*, guests(*), episodes(*))' : ''},
            ${options.includeTasteSignals ? 'product_taste_signals(*, taste_signals(*))' : ''}
          `
          : '*'
      )

    if (options?.category) {
      query = query.eq('category', options.category)
    }

    if (options?.orderBy) {
      query = query.order(options.orderBy, {
        ascending: options.orderDirection === 'asc',
      })
    } else {
      query = query.order('created_at', { ascending: false })
    }

    if (options?.limit) {
      query = query.limit(options.limit)
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
    }

    const { data, error } = await query

    if (error) {
      return { data: null, error: new Error(error.message) }
    }

    return { data: data as Product[] | ProductWithRelations[], error: null }
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error fetching products'),
    }
  }
}

/**
 * Get a guest's complete profile including taste profile and reviews
 */
export async function getGuestProfile(
  guestId: string
): Promise<{ data: GuestProfile | null; error: Error | null }> {
  try {
    const { data: guest, error: guestError } = await supabase
      .from('guests')
      .select('*')
      .eq('id', guestId)
      .single()

    if (guestError) {
      return { data: null, error: new Error(guestError.message) }
    }

    // Get taste profile
    const { data: tasteProfile, error: tasteProfileError } = await supabase
      .from('guest_taste_profiles')
      .select('*')
      .eq('guest_id', guestId)
      .single()

    if (tasteProfileError && tasteProfileError.code !== 'PGRST116') {
      // PGRST116 is "not found" which is okay
      return { data: null, error: new Error(tasteProfileError.message) }
    }

    // Get product reviews
    const { data: reviews, error: reviewsError } = await supabase
      .from('product_reviews')
      .select('*, products(*), episodes(*)')
      .eq('guest_id', guestId)
      .order('created_at', { ascending: false })

    if (reviewsError) {
      return { data: null, error: new Error(reviewsError.message) }
    }

    const guestProfile: GuestProfile = {
      ...guest,
      guest_taste_profiles: tasteProfile || null,
      product_reviews: (reviews as ProductReview[]) || [],
    }

    return { data: guestProfile, error: null }
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error fetching guest profile'),
    }
  }
}

/**
 * Get all products that have a specific taste signal
 */
export async function getProductsByTasteSignal(
  signalName: string,
  options?: {
    minConfidence?: number
    limit?: number
    includeReviews?: boolean
  }
): Promise<{ data: ProductWithRelations[] | null; error: Error | null }> {
  try {
    // First, find the taste signal by name or slug
    const { data: tasteSignal, error: signalError } = await supabase
      .from('taste_signals')
      .select('id, name, slug')
      .or(`name.eq.${signalName},slug.eq.${signalName}`)
      .single()

    if (signalError || !tasteSignal) {
      return {
        data: null,
        error: new Error(`Taste signal "${signalName}" not found`),
      }
    }

    // Build the query for products with this taste signal
    let query = supabase
      .from('product_taste_signals')
      .select(
        `
        *,
        products(${options?.includeReviews ? '*, product_reviews(*, guests(*), episodes(*))' : '*'})
      `
      )
      .eq('taste_signal_id', tasteSignal.id)

    if (options?.minConfidence) {
      query = query.gte('confidence_score', options.minConfidence)
    }

    query = query.order('confidence_score', { ascending: false })

    if (options?.limit) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error) {
      return { data: null, error: new Error(error.message) }
    }

    // Transform the data to extract products
    const products = (data || [])
      .map((item: any) => item.products)
      .filter((product: Product | null) => product !== null) as ProductWithRelations[]

    // Add taste signal info to each product
    const productsWithSignals = products.map((product) => ({
      ...product,
      product_taste_signals: [
        {
          ...data.find((item: any) => item.products?.id === product.id),
          taste_signals: tasteSignal,
        },
      ],
    }))

    return { data: productsWithSignals, error: null }
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error fetching products by taste signal'),
    }
  }
}

/**
 * Create a new product review
 */
export async function createProductReview(
  review: CreateProductReviewInput
): Promise<{ data: ProductReview | null; error: Error | null }> {
  try {
    // Validate required fields
    if (!review.product_id || !review.guest_id || !review.review_text || !review.why_loved_it) {
      return {
        data: null,
        error: new Error('Missing required fields: product_id, guest_id, review_text, why_loved_it'),
      }
    }

    const { data, error } = await supabase
      .from('product_reviews')
      .insert(review)
      .select('*, guests(*), episodes(*), products(*)')
      .single()

    if (error) {
      return { data: null, error: new Error(error.message) }
    }

    return { data: data as ProductReview, error: null }
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error creating product review'),
    }
  }
}

