import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCart } from '../context/CartContext';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const { syncStock } = useCart();

  const categoryFilter = searchParams.get('category') || '';
  const searchFilter = searchParams.get('search') || '';

  useEffect(() => {
    setSearchQuery(searchFilter);
  }, [searchFilter]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (searchFilter) params.append('search', searchFilter);
    if (categoryFilter) params.append('category', categoryFilter);

    Promise.all([
      api.get(`/products?${params.toString()}`),
      api.get('/categories'),
    ])
      .then(([prodRes, catRes]) => {
        setProducts(prodRes.data.products);
        syncStock(prodRes.data.products);
        setCategories(catRes.data.categories);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchFilter, categoryFilter, syncStock]);

  const handleCategoryChange = (catId) => {
    const params = new URLSearchParams(searchParams);
    if (catId) params.set('category', catId);
    else params.delete('category');
    setSearchParams(params);
  };

  return (
    <Layout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">All Products</h1>
        <p className="text-gray-600 mb-8">Browse our full selection of daily consumables</p>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-56 shrink-0">
            <div className="card p-4 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-3">Categories</h3>
              <button
                onClick={() => handleCategoryChange('')}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition ${
                  !categoryFilter ? 'bg-primary-100 text-primary-800 font-medium' : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(String(cat.id))}
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition ${
                    categoryFilter === String(cat.id)
                      ? 'bg-primary-100 text-primary-800 font-medium'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </aside>

          <div className="flex-1">
            {(searchFilter || categoryFilter) && (
              <p className="text-sm text-gray-500 mb-4">
                {products.length} product{products.length !== 1 ? 's' : ''} found
                {searchFilter && ` for "${searchFilter}"`}
              </p>
            )}
            {loading ? (
              <LoadingSpinner className="py-20" />
            ) : products.length === 0 ? (
              <div className="text-center py-20 card">
                <p className="text-gray-500 text-lg">No products found.</p>
                <button
                  onClick={() => setSearchParams({})}
                  className="btn-primary mt-4"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
