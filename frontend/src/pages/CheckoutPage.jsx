import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { saveGuestOrder } from '../utils/guestOrders';
import { formatRWF } from '../utils/format';
import Layout from '../components/Layout';
import LoadingSpinner from '../components/LoadingSpinner';

const PAYMENT_METHODS = ['MTN MoMo', 'Airtel Money', 'Cash on Delivery'];

const RWANDA_DISTRICTS = [
  'Gasabo', 'Kicukiro', 'Nyarugenge', 'Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe',
  'Ngoma', 'Nyagatare', 'Rwamagana', 'Burera', 'Gakenke', 'Gicumbi', 'Musanze',
  'Rulindo', 'Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza',
  'Nyaruguru', 'Ruhango', 'Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke',
  'Rubavu', 'Rusizi', 'Rutsiro', 'Kadoma', 'Other',
];

export default function CheckoutPage() {
  const { cart, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    district: '',
    sector: '',
    village: '',
    payment_method: 'MTN MoMo',
  });
  const [errors, setErrors] = useState({});

  if (cart.length === 0) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Nothing to checkout</h1>
          <Link to="/shop" className="btn-primary inline-block mt-6">Go to Shop</Link>
        </div>
      </Layout>
    );
  }

  const validate = () => {
    const errs = {};
    if (!form.customer_name.trim()) errs.customer_name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^\+?[\d\s-]{9,15}$/.test(form.phone.trim())) errs.phone = 'Invalid phone number';
    if (!form.district) errs.district = 'District is required';
    if (!form.sector.trim()) errs.sector = 'Sector is required';
    if (!form.village.trim()) errs.village = 'Village is required';
    if (!form.payment_method) errs.payment_method = 'Select payment method';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const invalidItems = cart.filter((i) => i.stock_quantity <= 0 || i.quantity > i.stock_quantity);
    if (invalidItems.length > 0) {
      toast.error('Some items have stock issues. Please update your cart.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/orders', {
        ...form,
        items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      });
      clearCart();
      saveGuestOrder(res.data.order.id, form.phone);
      toast.success('Order placed successfully!');
      navigate(`/order-success/${res.data.order.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const update = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: null }));
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Guest Checkout</h1>
        <p className="text-gray-600 mb-8">No account required — we only need your delivery details.</p>

        <div className="grid lg:grid-cols-5 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Customer Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    className={`input-field ${errors.customer_name ? 'border-red-500' : ''}`}
                    value={form.customer_name}
                    onChange={(e) => update('customer_name', e.target.value)}
                    placeholder="Jean Baptiste"
                  />
                  {errors.customer_name && <p className="text-red-500 text-xs mt-1">{errors.customer_name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input
                    className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="0788123456"
                  />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Delivery Address</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">District *</label>
                  <select
                    className={`input-field ${errors.district ? 'border-red-500' : ''}`}
                    value={form.district}
                    onChange={(e) => update('district', e.target.value)}
                  >
                    <option value="">Select district</option>
                    {RWANDA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sector *</label>
                  <input
                    className={`input-field ${errors.sector ? 'border-red-500' : ''}`}
                    value={form.sector}
                    onChange={(e) => update('sector', e.target.value)}
                    placeholder="Your sector"
                  />
                  {errors.sector && <p className="text-red-500 text-xs mt-1">{errors.sector}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Village *</label>
                  <input
                    className={`input-field ${errors.village ? 'border-red-500' : ''}`}
                    value={form.village}
                    onChange={(e) => update('village', e.target.value)}
                    placeholder="Your village"
                  />
                  {errors.village && <p className="text-red-500 text-xs mt-1">{errors.village}</p>}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Payment Method *</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method}
                    className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition ${
                      form.payment_method === method ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={method}
                      checked={form.payment_method === method}
                      onChange={(e) => update('payment_method', e.target.value)}
                      className="text-primary-600"
                    />
                    <span className="font-medium">{method}</span>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-lg flex items-center justify-center gap-2">
              {loading ? <LoadingSpinner size="sm" /> : null}
              Place Order — {formatRWF(totalPrice)}
            </button>
          </form>

          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-24">
              <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
              <ul className="space-y-3 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <li key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.name} × {item.quantity}</span>
                    <span className="font-medium">{formatRWF(item.price_rwf * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t mt-4 pt-4 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary-700">{formatRWF(totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
