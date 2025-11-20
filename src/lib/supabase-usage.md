# Supabase Client Helper - Usage Guide

## Installation

```bash
npm install @supabase/supabase-js
```

## Environment Variables

Make sure you have these in your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Usage Examples

### 1. Get All Products

```typescript
import { getProducts } from '@/lib/supabase'

// Basic usage
const { data, error } = await getProducts()

// With options
const { data, error } = await getProducts({
  limit: 20,
  offset: 0,
  category: 'design-tools',
  orderBy: 'total_reviews_count',
  orderDirection: 'desc',
  includeReviews: true,
  includeTasteSignals: true,
})

if (error) {
  console.error('Error:', error.message)
} else {
  console.log('Products:', data)
}
```

### 2. Get Guest Profile

```typescript
import { getGuestProfile } from '@/lib/supabase'

const { data, error } = await getGuestProfile('guest-uuid-here')

if (error) {
  console.error('Error:', error.message)
} else if (data) {
  console.log('Guest:', data.name)
  console.log('Taste Profile:', data.guest_taste_profiles)
  console.log('Reviews:', data.product_reviews)
}
```

### 3. Get Products by Taste Signal

```typescript
import { getProductsByTasteSignal } from '@/lib/supabase'

// Get products with "minimalist_design" taste signal
const { data, error } = await getProductsByTasteSignal('minimalist_design', {
  minConfidence: 0.7,
  limit: 10,
  includeReviews: true,
})

if (error) {
  console.error('Error:', error.message)
} else {
  console.log('Products with minimalist design:', data)
}
```

### 4. Create Product Review

```typescript
import { createProductReview } from '@/lib/supabase'

const { data, error } = await createProductReview({
  product_id: 'product-uuid',
  guest_id: 'guest-uuid',
  episode_id: 'episode-uuid', // optional
  review_text: 'This product is amazing!',
  why_loved_it: 'The design is clean and intuitive.',
  quote_excerpt: 'Best product I\'ve used this year', // optional
  timestamp_in_episode: 1234, // optional, seconds
})

if (error) {
  console.error('Error:', error.message)
} else {
  console.log('Review created:', data)
}
```

## Direct Client Access

You can also use the Supabase client directly for custom queries:

```typescript
import { supabase } from '@/lib/supabase'

// Custom query example
const { data, error } = await supabase
  .from('products')
  .select('*, product_reviews(*)')
  .eq('category', 'design-tools')
  .order('total_reviews_count', { ascending: false })
```

## TypeScript Types

All helper functions return properly typed data:

- `Product` - Product type
- `ProductWithRelations` - Product with reviews and taste signals
- `Guest` - Guest type
- `GuestProfile` - Guest with taste profile and reviews
- `ProductReview` - Review type with relations
- `TasteSignal` - Taste signal type
- `CreateProductReviewInput` - Input type for creating reviews


