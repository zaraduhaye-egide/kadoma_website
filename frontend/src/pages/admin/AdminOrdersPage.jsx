import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getImageUrl } from '../../utils/api';
import { formatRWF, formatDate } from '../../utils/format';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import OrderStatusBadge from '../../components/OrderStatusBadge';

const STATUSES = ['Pending', 'Preparing', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [deliverymen, setDeliverymen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    Promise.all([api.get('/orders'), api.get('/deliverymen')])
      .then(([ordersRes, dmRes]) => {
        setOrders(ordersRes.data.orders);
        setDeliverymen(dmRes.data.deliverymen);
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order #${orderId} updated to ${status}`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const assignDeliveryman = async (orderId, deliverymanId) => {
    try {
      await api.put(`/orders/${orderId}/deliveryman`, {
        deliveryman_id: deliverymanId ? parseInt(deliverymanId, 10) : null,
      });
      toast.success(deliverymanId ? 'Deliveryman assigned' : 'Deliveryman unassigned');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    }
  };

  const filtered = filter ? orders.filter((o) => o.order_status === filter) : orders;

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
        <select className="input-field w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" />
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">No orders found</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div key={order.id} className="card overflow-hidden">
              <div
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              >
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-gray-900">Order #{order.id}</span>
                    <OrderStatusBadge status={order.order_status} />
                  </div>
                  <p className="text-gray-700 font-medium mt-1">{order.customer_name} · {order.phone}</p>
                  <p className="text-sm text-gray-500">{order.district}, {order.sector}, {order.village}</p>
                  <p className="text-sm text-gray-500 mt-1">{formatDate(order.created_at)} · {order.payment_method}</p>
                  {order.deliveryman && (
                    <p className="text-sm text-primary-700 font-medium mt-1">
                      🚚 {order.deliveryman.name} · {order.deliveryman.phone}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-primary-700">{formatRWF(order.total_amount)}</p>
                  <p className="text-sm text-gray-500">{order.items?.length || 0} items</p>
                </div>
              </div>

              {expanded === order.id && (
                <div className="border-t bg-gray-50 p-4 space-y-5" onClick={(e) => e.stopPropagation()}>
                  <div className="space-y-3">
                    {order.items?.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <img src={getImageUrl(item.product_image)} alt="" className="w-10 h-10 rounded object-cover bg-white" />
                        <span className="flex-1 font-medium">{item.product_name}</span>
                        <span className="text-gray-500">×{item.quantity}</span>
                        <span className="font-semibold">{formatRWF(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Update Status</label>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map((status) => (
                        <button
                          key={status}
                          onClick={() => updateStatus(order.id, status)}
                          disabled={order.order_status === status}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition disabled:opacity-40 ${
                            order.order_status === status
                              ? 'bg-primary-600 text-white border-primary-600'
                              : 'bg-white border-gray-300 hover:border-primary-400'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Assign Deliveryman</label>
                    <select
                      className="input-field max-w-sm"
                      value={order.deliveryman_id || ''}
                      onChange={(e) => assignDeliveryman(order.id, e.target.value)}
                    >
                      <option value="">— Not assigned —</option>
                      {deliverymen.map((dm) => (
                        <option key={dm.id} value={dm.id}>{dm.name} ({dm.phone})</option>
                      ))}
                    </select>
                    {deliverymen.length === 0 && (
                      <p className="text-sm text-amber-600 mt-2">
                        No deliverymen yet. <Link to="/admin/deliverymen" className="underline">Add deliverymen first</Link>.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
