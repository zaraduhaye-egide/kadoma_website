import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/products?featured=true'),
      api.get('/categories'),
    ])
      .then(([prodRes, catRes]) => {
        setFeatured(prodRes.data.products);
        setCategories(catRes.data.categories);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="inline-block bg-white/20 backdrop-blur px-4 py-1 rounded-full text-sm font-medium mb-6">
              🛒 Local Grocery · Fast Delivery
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
              Fresh Daily Essentials Delivered to You
            </h1>
            <p className="mt-6 text-lg text-primary-100 leading-relaxed">
              Shop cooking oil, rice, sugar, beverages, snacks and more from Kadoma Shop.
              No account needed — order as a guest and pay with MoMo or Cash on Delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/shop" className="bg-white text-primary-700 hover:bg-primary-50 font-bold py-3 px-8 rounded-lg transition shadow-lg">
                Shop Now
              </Link>
              <Link to="/track-order" className="border-2 border-white/80 hover:bg-white/10 font-semibold py-3 px-8 rounded-lg transition">
                Track Order
              </Link>
              <Link to="/cart" className="border-2 border-white/80 hover:bg-white/10 font-semibold py-3 px-8 rounded-lg transition">
                View Cart & Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="card p-4 text-center hover:border-primary-300 hover:shadow-md transition group"
            >
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-primary-200 transition">
                <span className="text-xl">🛍️</span>
              </div>
              <span className="font-medium text-sm text-gray-800">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
            <Link to="/shop" className="text-primary-600 hover:text-primary-700 font-semibold text-sm">
              View All →
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner className="py-16" />
          ) : featured.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No products available yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: '🚚', title: 'Fast Delivery', desc: 'We deliver across districts in Rwanda.' },
            { icon: '💳', title: 'Easy Payment', desc: 'MTN MoMo, Airtel Money, or Cash on Delivery.' },
            { icon: '✅', title: 'Quality Products', desc: 'Fresh consumables at fair local prices.' },
          ].map((item) => (
            <div key={item.title} className="card p-6 text-center">
              <span className="text-4xl">{item.icon}</span>
              <h3 className="font-bold text-lg mt-4">{item.title}</h3>
              <p className="text-gray-600 text-sm mt-2">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
