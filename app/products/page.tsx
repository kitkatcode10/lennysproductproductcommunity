import ProductSearch from '@/src/components/ProductSearch'

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 font-parkinsans">
            Discover Products
          </h1>
          <p className="text-lg text-gray-500 font-parkinsans">
            Recommended by the best product leaders
          </p>
        </div>
        <ProductSearch />
      </div>
    </div>
  )
}

