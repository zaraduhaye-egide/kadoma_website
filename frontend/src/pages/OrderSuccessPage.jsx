import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';

export default function OrderSuccessPage() {
  const { orderId } = useParams();

  return (
    <Layout>
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Order Placed!</h1>
        <p className="text-gray-600 mt-4 leading-relaxed">
          Thank you for shopping at Kadoma Shop. Your order <strong>#{orderId}</strong> has been received.
          We will contact you shortly to confirm delivery.
        </p>
        <p className="text-sm text-gray-500 mt-4">Stock has been automatically updated.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Link to="/cart" className="btn-primary">View My Orders</Link>
          <Link to="/track-order" className="btn-secondary">Track Order</Link>
          <Link to="/shop" className="btn-secondary">Continue Shopping</Link>
        </div>
      </div>
    </Layout>
  );
}
