import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getImageUrl } from '../utils/api';
import { formatRWF } from '../utils/format';
import { useCart } from '../context/CartContext';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';
import StockBadge from '../components/StockBadge';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart, cart, updateQuantity } = useCart();

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner className="py-32" size="lg" />
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Product not found</h1>
          <Link to="/shop" className="btn-primary inline-block mt-6">Back to Shop</Link>
        </div>
      </Layout>
    );
  }

  const outOfStock = product.stock_quantity <= 0;
  const cartItem = cart.find((i) => i.id === product.id);
  const maxQty = product.stock_quantity;

  const handleAdd = () => {
    if (outOfStock) {
      toast.error('Out of stock');
      return;
    }
    if (cartItem) {
      updateQuantity(product.id, Math.min(cartItem.quantity + quantity, maxQty));
    } else {
      for (let i = 0; i < quantity; i++) addToCart(product);
    }
    toast.success('Added to cart');
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-primary-600">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="card aspect-square md:aspect-auto md:min-h-[400px]">
            <img
              src={getImageUrl(product.image)}
              alt={product.name}
              className="w-full h-full object-cover min-h-[300px]"
            />
          </div>
          <div>
            {product.category_name && (
              <span className="text-sm text-primary-600 font-medium">{product.category_name}</span>
            )}
            <h1 className="text-3xl font-bold text-gray-900 mt-2">{product.name}</h1>
            <p className="text-3xl font-bold text-primary-700 mt-4">{formatRWF(product.price_rwf)}</p>
            <div className="mt-4">
              <StockBadge stockQuantity={product.stock_quantity} stockStatus={product.stock_status} />
            </div>
            <p className="text-gray-600 mt-6 leading-relaxed">{product.description || 'No description available.'}</p>

            {!outOfStock && (
              <div className="mt-8 flex items-center gap-4">
                <label className="font-medium text-gray-700">Quantity:</label>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-gray-50 text-lg"
                  >−</button>
                  <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(maxQty, quantity + 1))}
                    className="px-4 py-2 hover:bg-gray-50 text-lg"
                  >+</button>
                </div>
                <span className="text-sm text-gray-500">{maxQty} available</span>
              </div>
            )}

            <button
              onClick={handleAdd}
              disabled={outOfStock}
              className="btn-primary w-full md:w-auto mt-8 px-12 py-3 text-lg"
            >
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
