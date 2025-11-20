'use client'

import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import ProductCard from './ProductCard'
import ProductDetail from './ProductDetail'

interface Product {
  id: string
  name: string
  website_url?: string
  category?: string
  description?: string
  recommendedBy?: string
  episodeDate?: string
  reviewText?: string
  fullReview?: string
}

type SortOption = 'name-asc' | 'recent'

export default function ProductSearch() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('recent')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(-1)

  // Fetch products from Supabase
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch products with reviews and guest information
        // No filters or limits - fetch ALL products
        const { data, error: fetchError } = await supabase
          .from('products')
          .select('*, product_reviews(*, guests(*), episodes(*))')
          .order('created_at', { ascending: false })
          .limit(1000) // Explicitly set high limit to ensure we get all products

        if (fetchError) {
          setError(fetchError.message)
          return
        }

        if (data) {
          // Transform products to include guest names and review information
          const productsWithGuests: Product[] = data.map((product: any) => {
            const reviews = product.product_reviews || []
            
            // Get unique guest names who recommended this product
            const guestNames = reviews
              .map((review: any) => review.guests?.name)
              .filter((name: string | undefined): name is string => Boolean(name))
            
            const uniqueGuests = Array.from(new Set(guestNames))
            
            // Get first review for preview text
            const firstReview = reviews[0]
            
            return {
              id: product.id,
              name: product.name,
              website_url: product.website_url,
              category: product.category,
              description: product.description,
              recommendedBy: uniqueGuests.length > 0 ? uniqueGuests.join(', ') : undefined,
              episodeDate: firstReview?.created_at ? new Date(firstReview.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : undefined,
              reviewText: firstReview?.review_text?.substring(0, 100),
              fullReview: firstReview?.review_text,
            }
          })

          setProducts(productsWithGuests)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch products')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  // Get unique categories
  const categories = useMemo(() => {
    const cats = products
      .map((p) => p.category)
      .filter((c): c is string => Boolean(c))
    return Array.from(new Set(cats)).sort()
  }, [products])

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = products

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          product.recommendedBy?.toLowerCase().includes(query)
      )
    }

    // Filter by category - REMOVED to ensure all products display
    // if (selectedCategory) {
    //   filtered = filtered.filter((product) => product.category === selectedCategory)
    // }

    // Sort
    if (sortBy === 'name-asc') {
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    } else {
      // Recent (default order from example data)
      filtered = filtered
    }

    return filtered
  }, [searchQuery, selectedCategory, sortBy, products])

  const handleProductClick = (product: Product) => {
    const index = filteredProducts.findIndex((p) => p.id === product.id)
    setSelectedProductIndex(index)
    setSelectedProduct(product)
  }

  const handlePrevious = () => {
    if (selectedProductIndex > 0) {
      const newIndex = selectedProductIndex - 1
      setSelectedProductIndex(newIndex)
      setSelectedProduct(filteredProducts[newIndex])
    }
  }

  const handleNext = () => {
    if (selectedProductIndex < filteredProducts.length - 1) {
      const newIndex = selectedProductIndex + 1
      setSelectedProductIndex(newIndex)
      setSelectedProduct(filteredProducts[newIndex])
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500 font-parkinsans">Loading products...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 font-parkinsans">Error loading products: {error}</p>
      </div>
    )
  }

  return (
    <>
      {/* Search bar */}
      <div className="mb-8">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 text-base border border-gray-200 rounded-lg focus:ring-1 focus:ring-gray-300 focus:border-gray-300 outline-none transition-all font-parkinsans placeholder:text-gray-400"
          />
        </div>

        {/* Results counter and filters */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-gray-500 font-parkinsans">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 font-parkinsans">Category:</span>
              <select
                value={selectedCategory || ''}
                onChange={(e) => setSelectedCategory(e.target.value || null)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-gray-300 focus:border-gray-300 outline-none font-parkinsans bg-white"
              >
                <option value="">All</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 font-parkinsans">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-gray-300 focus:border-gray-300 outline-none font-parkinsans bg-white"
              >
                <option value="recent">Recently Added</option>
                <option value="name-asc">Name A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 font-parkinsans">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={() => handleProductClick(product)}
              />
            ))}
          </div>
        )}

      {/* Product detail modal */}
      <ProductDetail
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => {
          setSelectedProduct(null)
          setSelectedProductIndex(-1)
        }}
        onPrevious={handlePrevious}
        onNext={handleNext}
        hasPrevious={selectedProductIndex > 0}
        hasNext={selectedProductIndex < filteredProducts.length - 1}
      />
    </>
  )
}
