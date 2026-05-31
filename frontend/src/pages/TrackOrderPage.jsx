import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { fetchGuestOrders } from '../utils/guestOrders';
import { getGuestOrderData } from '../utils/guestOrders';
import Layout from '../components/Layout';
import GuestOrderList from '../components/GuestOrderList';
import LoadingSpinner from '../components/LoadingSpinner';

export default function TrackOrderPage() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const saved = getGuestOrderData();
    if (saved.phone) setPhone(saved.phone);
    loadSavedOrders();
  }, []);

  const loadSavedOrders = async () => {
    setLoading(true);
    try {
      const data = await fetchGuestOrders(api);
      setOrders(data);
      if (data.length) setSearched(true);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error('Enter your phone number');
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams({ phone: phone.trim() });
      const saved = getGuestOrderData();
      if (saved.orderIds.length) params.set('ids', saved.orderIds.join(','));

      const res = await api.get(`/orders/track/guest?${params.toString()}`);
      setOrders(res.data.orders || []);
      if (!res.data.orders?.length) toast.error('No orders found for this phone number');
    } catch {
      toast.error('Failed to track orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Order</h1>
        <p className="text-gray-600 mb-8">
          Enter the phone number you used at checkout to see your order status and delivery person details.
        </p>

        <form onSubmit={handleTrack} className="card p-6 mb-8 flex flex-col sm:flex-row gap-3">
          <input
            type="tel"
            className="input-field flex-1"
            placeholder="Phone number e.g. 0788123456"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn-primary sm:w-auto w-full py-3 px-8">
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </form>

        {loading ? (
          <LoadingSpinner className="py-16" />
        ) : searched ? (
          <GuestOrderList
            orders={orders}
            emptyMessage="No orders found. Make sure you use the same phone number from checkout."
          />
        ) : null}

        <div className="mt-8 text-center">
          <Link to="/cart" className="text-primary-600 hover:text-primary-700 font-medium">
            ← Back to Cart & Orders
          </Link>
        </div>
      </div>
    </Layout>
  );
}
