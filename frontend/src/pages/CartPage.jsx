import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getImageUrl } from '../utils/api';
import { formatRWF } from '../utils/format';
import { fetchGuestOrders } from '../utils/guestOrders';
import api from '../utils/api';
import Layout from '../components/Layout';
import StockBadge from '../components/StockBadge';
import GuestOrderList from '../components/GuestOrderList';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CartPage() {
  const [tab, setTab] = useState('cart');
  const [guestOrders, setGuestOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const { cart, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();

  const loadGuestOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const orders = await fetchGuestOrders(api);
      setGuestOrders(orders);
    } catch {
      setGuestOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'orders') {
      loadGuestOrders();
      const interval = setInterval(loadGuestOrders, 30000);
      return () => clearInterval(interval);
    }
  }, [tab, loadGuestOrders]);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Cart & Orders</h1>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden bg-white">
            <button
              onClick={() => setTab('cart')}
              className={`px-5 py-2.5 text-sm font-semibold transition ${
                tab === 'cart' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Cart {totalItems > 0 && `(${totalItems})`}
            </button>
            <button
              onClick={() => setTab('orders')}
              className={`px-5 py-2.5 text-sm font-semibold transition ${
                tab === 'orders' ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              My Orders
            </button>
          </div>
        </div>

        {tab === 'cart' ? (
          cart.length === 0 ? (
            <div className="text-center py-16 card">
              <div className="text-6xl mb-6">🛒</div>
              <h2 className="text-xl font-bold text-gray-900">Your cart is empty</h2>
              <p className="text-gray-600 mt-2 mb-8">Add products from our shop to get started.</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/shop" className="btn-primary">Continue Shopping</Link>
                <button onClick={() => setTab('orders')} className="btn-secondary">View My Orders</button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {cart.map((item) => {
                  const outOfStock = item.stock_quantity <= 0;
                  const overLimit = item.quantity > item.stock_quantity;

                  return (
                    <div key={item.id} className="card p-4 flex gap-4 flex-col sm:flex-row">
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full sm:w-24 h-24 object-cover rounded-lg bg-gray-100"
                      />
                      <div className="flex-1">
                        <Link to={`/products/${item.id}`} className="font-semibold text-gray-900 hover:text-primary-600">
                          {item.name}
                        </Link>
                        <p className="text-primary-700 font-bold mt-1">{formatRWF(item.price_rwf)}</p>
                        <div className="mt-2">
                          <StockBadge stockQuantity={item.stock_quantity} stockStatus={item.stock_status} />
                        </div>
                        {(outOfStock || overLimit) && (
                          <p className="text-red-600 text-sm mt-2">
                            {outOfStock ? 'Out of stock. Remove to continue.' : `Only ${item.stock_quantity} available.`}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <div className="flex items-center border border-gray-300 rounded-lg">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-3 py-1.5 hover:bg-gray-50">−</button>
                          <span className="px-3 py-1.5 font-semibold min-w-[2rem] text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock_quantity}
                            className="px-3 py-1.5 hover:bg-gray-50 disabled:opacity-40"
                          >+</button>
                        </div>
                        <p className="font-bold">{formatRWF(item.price_rwf * item.quantity)}</p>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-600 hover:text-red-700 text-sm font-medium">
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="card p-6 mt-8">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total</span>
                  <span className="text-primary-700">{formatRWF(totalPrice)}</span>
                </div>
                <Link
                  to="/checkout"
                  className={`btn-primary w-full mt-6 text-center block py-3 ${
                    cart.some((i) => i.stock_quantity <= 0 || i.quantity > i.stock_quantity)
                      ? 'pointer-events-none opacity-50'
                      : ''
                  }`}
                >
                  Proceed to Checkout
                </Link>
                <Link to="/shop" className="block text-center text-primary-600 hover:text-primary-700 mt-4 text-sm font-medium">
                  Continue Shopping
                </Link>
              </div>
            </>
          )
        ) : ordersLoading ? (
          <LoadingSpinner className="py-20" />
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">Status updates automatically every 30 seconds</p>
              <button onClick={loadGuestOrders} className="text-sm text-primary-600 font-medium hover:underline">
                Refresh
              </button>
            </div>
            <GuestOrderList
              orders={guestOrders}
              emptyMessage="You have no orders yet. Place an order or track by phone on the Track Order page."
            />
            <div className="mt-6 text-center">
              <Link to="/track-order" className="btn-secondary inline-block">Track by Phone Number</Link>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
