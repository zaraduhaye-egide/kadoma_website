import { formatRWF, formatDate } from '../utils/format';
import OrderStatusBadge from './OrderStatusBadge';

export default function GuestOrderList({ orders, emptyMessage = 'No orders found.' }) {
  if (!orders.length) {
    return (
      <div className="card p-12 text-center text-gray-500">
        <div className="text-5xl mb-4">📦</div>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="card overflow-hidden">
          <div className="p-5 border-b bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="font-bold text-gray-900">Order #{order.id}</h3>
                <OrderStatusBadge status={order.order_status} />
              </div>
              <p className="text-sm text-gray-500 mt-1">{formatDate(order.created_at)}</p>
            </div>
            <p className="text-xl font-bold text-primary-700">{formatRWF(order.total_amount)}</p>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-500">Delivery to</p>
                <p className="font-medium">{order.customer_name}</p>
                <p className="text-gray-600">{order.district}, {order.sector}, {order.village}</p>
              </div>
              <div>
                <p className="text-gray-500">Payment</p>
                <p className="font-medium">{order.payment_method}</p>
              </div>
            </div>

            {order.deliveryman ? (
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-primary-800 mb-1">🚚 Your Delivery Person</p>
                <p className="font-bold text-gray-900">{order.deliveryman.name}</p>
                <a
                  href={`tel:${order.deliveryman.phone}`}
                  className="text-primary-700 font-medium hover:underline"
                >
                  📞 {order.deliveryman.phone}
                </a>
              </div>
            ) : order.order_status !== 'Cancelled' && order.order_status !== 'Delivered' ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
                Delivery person will be assigned soon. Check back for updates.
              </div>
            ) : null}

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Items</p>
              <ul className="space-y-2">
                {order.items?.map((item) => (
                  <li key={item.id} className="flex justify-between text-sm">
                    <span>{item.product_name} × {item.quantity}</span>
                    <span className="font-medium">{formatRWF(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
