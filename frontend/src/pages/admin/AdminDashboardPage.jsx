import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { formatRWF, formatDate } from '../../utils/format';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import OrderStatusBadge from '../../components/OrderStatusBadge';

const STATUSES = ['Pending', 'Preparing', 'Delivered', 'Cancelled'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    Promise.all([api.get('/orders/stats/dashboard'), api.get('/products/low-stock')])
      .then(([statsRes, lowRes]) => {
        setStats(statsRes.data.stats);
        setLowStock(lowRes.data.products);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order #${orderId} → ${status}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <AdminLayout><LoadingSpinner className="py-20" size="lg" /></AdminLayout>;

  const cards = [
    { label: 'Total Products', value: stats?.total_products, icon: '📦', color: 'bg-blue-500' },
    { label: 'Total Orders', value: stats?.total_orders, icon: '🛒', color: 'bg-purple-500' },
    { label: 'Total Sales', value: formatRWF(stats?.total_sales), icon: '💰', color: 'bg-green-500' },
    { label: 'Low Stock Items', value: stats?.low_stock_count, icon: '⚠️', color: 'bg-amber-500' },
    { label: 'Out of Stock', value: stats?.out_of_stock_count, icon: '❌', color: 'bg-red-500' },
  ];

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center text-2xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-primary-600 text-sm font-medium hover:underline">View All</Link>
          </div>
          <div className="divide-y">
            {stats?.recent_orders?.length === 0 ? (
              <p className="p-6 text-gray-500 text-center">No orders yet</p>
            ) : (
              stats?.recent_orders?.map((order) => (
                <div key={order.id} className="p-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <p className="font-medium text-gray-900">#{order.id} — {order.customer_name}</p>
                      <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                      {order.deliveryman && (
                        <p className="text-xs text-primary-700 mt-1">🚚 {order.deliveryman.name}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-primary-700">{formatRWF(order.total_amount)}</p>
                      <div className="mt-1"><OrderStatusBadge status={order.order_status} /></div>
                    </div>
                  </div>
                  <select
                    className="input-field text-sm py-2"
                    value={order.order_status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Low Stock Alerts</h2>
            <Link to="/admin/products" className="text-primary-600 text-sm font-medium hover:underline">Manage</Link>
          </div>
          <div className="divide-y">
            {lowStock.length === 0 ? (
              <p className="p-6 text-gray-500 text-center">All products well stocked</p>
            ) : (
              lowStock.map((product) => (
                <div key={product.id} className="p-4 flex items-center justify-between">
                  <span className="font-medium text-gray-900">{product.name}</span>
                  <span className="text-amber-700 font-semibold text-sm bg-amber-50 px-3 py-1 rounded-full">
                    {product.stock_status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
