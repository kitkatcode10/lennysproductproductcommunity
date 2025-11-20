'use client'

import { useEffect } from 'react'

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

interface ProductDetailProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onPrevious?: () => void
  onNext?: () => void
  hasPrevious?: boolean
  hasNext?: boolean
}

export default function ProductDetail({
  product,
  isOpen,
  onClose,
  onPrevious,
  onNext,
  hasPrevious = false,
  hasNext = false,
}: ProductDetailProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen || !product) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Semi-transparent overlay */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

      {/* Modal card */}
      <div
        className="relative bg-white rounded-lg shadow-sm border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-2"
          aria-label="Close"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Content */}
        <div className="p-8">
          {/* Product name */}
          <h1 className="text-3xl font-bold text-gray-900 mb-6 font-parkinsans">
            {product.name}
          </h1>

          {/* Category and link */}
          <div className="flex items-center gap-4 mb-8">
            {product.category && (
              <span className="text-sm font-medium text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full font-parkinsans">
                {product.category}
              </span>
            )}
            {product.website_url && (
              <a
                href={product.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-600 hover:text-blue-700 font-parkinsans inline-flex items-center"
              >
                Visit Website
                <svg
                  className="ml-2 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            )}
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-base text-gray-600 mb-8 font-parkinsans leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Guest recommendation section */}
          {(product.recommendedBy || product.episodeDate || product.fullReview) && (
            <div className="border-t border-gray-200 pt-8 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 font-parkinsans">
                Recommendation
              </h2>
              {product.recommendedBy && (
                <p className="text-base text-gray-700 mb-2 font-parkinsans">
                  <span className="font-medium">Recommended by:</span> {product.recommendedBy}
                </p>
              )}
              {product.episodeDate && (
                <p className="text-sm text-gray-500 mb-4 font-parkinsans">
                  {product.episodeDate}
                </p>
              )}
              {product.fullReview && (
                <blockquote className="text-base text-gray-700 italic border-l-4 border-gray-200 pl-4 font-parkinsans leading-relaxed">
                  "{product.fullReview}"
                </blockquote>
              )}
            </div>
          )}

          {/* Navigation */}
          {(hasPrevious || hasNext) && (
            <div className="flex items-center justify-between border-t border-gray-200 pt-6">
              <button
                onClick={onPrevious}
                disabled={!hasPrevious}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 disabled:text-gray-300 disabled:cursor-not-allowed font-parkinsans transition-colors"
              >
                ← Previous
              </button>
              <button
                onClick={onNext}
                disabled={!hasNext}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 disabled:text-gray-300 disabled:cursor-not-allowed font-parkinsans transition-colors"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

