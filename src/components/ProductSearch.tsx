'use client'

import { useState, useMemo } from 'react'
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

// Hardcoded example data
const exampleProducts: Product[] = [
  {
    id: '1',
    name: 'Notion',
    website_url: 'https://notion.so',
    category: 'Productivity',
    description: 'All-in-one workspace for notes, docs, and collaboration',
    recommendedBy: 'Lenny Rachitsky',
    episodeDate: 'Nov 2024',
    reviewText: 'The best tool for organizing thoughts and building knowledge bases.',
    fullReview: 'Notion has completely transformed how I organize my work. The flexibility to create databases, pages, and templates makes it indispensable for product management.',
  },
  {
    id: '2',
    name: 'Linear',
    website_url: 'https://linear.app',
    category: 'Development',
    description: 'The issue tracking tool you\'ll enjoy using',
    recommendedBy: 'Shreyas Doshi',
    episodeDate: 'Oct 2024',
    reviewText: 'Beautiful, fast, and built for modern product teams.',
    fullReview: 'Linear is the first issue tracker that actually makes sense. The keyboard shortcuts, the speed, the attention to detail - it\'s what every tool should aspire to be.',
  },
  {
    id: '3',
    name: 'Figma',
    website_url: 'https://figma.com',
    category: 'Design',
    description: 'The collaborative interface design tool',
    recommendedBy: 'Julie Zhuo',
    episodeDate: 'Sep 2024',
    reviewText: 'Essential for any product team working on interfaces.',
    fullReview: 'Figma changed everything about how we design. The real-time collaboration means design and engineering can work together seamlessly.',
  },
  {
    id: '4',
    name: 'Loom',
    website_url: 'https://loom.com',
    category: 'Communication',
    description: 'Video messaging for work',
    recommendedBy: 'Brian Chesky',
    episodeDate: 'Aug 2024',
    reviewText: 'The fastest way to explain complex ideas.',
    fullReview: 'Loom has replaced so many meetings. Being able to show instead of tell makes communication so much more effective.',
  },
  {
    id: '5',
    name: 'Superhuman',
    website_url: 'https://superhuman.com',
    category: 'Productivity',
    description: 'The fastest email experience ever made',
    recommendedBy: 'Rahul Vohra',
    episodeDate: 'Jul 2024',
    reviewText: 'Email that feels like magic.',
    fullReview: 'Superhuman made me fall in love with email again. The speed, the keyboard shortcuts, the AI - it\'s everything email should have been from the start.',
  },
  {
    id: '6',
    name: 'Retool',
    website_url: 'https://retool.com',
    category: 'Development',
    description: 'Build internal tools, remarkably fast',
    recommendedBy: 'David Hsu',
    episodeDate: 'Jun 2024',
    reviewText: 'Build admin panels and internal tools in minutes, not weeks.',
    fullReview: 'Retool is like having a development team for internal tools. We\'ve built dashboards, admin panels, and workflows that would have taken weeks in days.',
  },
]

type SortOption = 'name-asc' | 'recent'

export default function ProductSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('recent')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(-1)

  // Get unique categories
  const categories = useMemo(() => {
    const cats = exampleProducts
      .map((p) => p.category)
      .filter((c): c is string => Boolean(c))
    return Array.from(new Set(cats)).sort()
  }, [])

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = exampleProducts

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

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter((product) => product.category === selectedCategory)
    }

    // Sort
    if (sortBy === 'name-asc') {
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    } else {
      // Recent (default order from example data)
      filtered = filtered
    }

    return filtered
  }, [searchQuery, selectedCategory, sortBy])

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
