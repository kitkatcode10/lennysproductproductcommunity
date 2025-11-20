'use client'

interface Product {
  id: string
  name: string
  website_url?: string
  category?: string
  description?: string
  recommendedBy?: string
  episodeDate?: string
  reviewText?: string
}

interface ProductCardProps {
  product: Product
  onClick: () => void
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg p-6 cursor-pointer transition-all duration-200 hover:shadow-sm hover:border-gray-300"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900 font-parkinsans flex-1 pr-2">
          {product.name}
        </h3>
        {product.category && (
          <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-full whitespace-nowrap">
            {product.category}
          </span>
        )}
      </div>

      {product.recommendedBy && (
        <p className="text-sm text-gray-500 mb-2 font-parkinsans">
          by {product.recommendedBy}
        </p>
      )}

      {product.episodeDate && (
        <p className="text-xs text-gray-400 mb-4 font-parkinsans">
          {product.episodeDate}
        </p>
      )}

      {product.reviewText && (
        <p className="text-sm text-gray-600 line-clamp-2 mb-4 font-parkinsans">
          {product.reviewText}
        </p>
      )}

      {product.website_url && (
        <a
          href={product.website_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium font-parkinsans inline-flex items-center"
        >
          Visit Website
          <svg
            className="ml-1 h-3 w-3"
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
  )
}

