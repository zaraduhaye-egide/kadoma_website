import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">K</span>
              </div>
              <span className="font-bold text-white text-lg">Kadoma Shop</span>
            </div>
            <p className="text-sm leading-relaxed">
              Your trusted local grocery store in Rwanda. Fresh consumables delivered to your doorstep.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-primary-400 transition">Home</Link></li>
              <li><Link to="/shop" className="hover:text-primary-400 transition">Shop All</Link></li>
              <li><Link to="/cart" className="hover:text-primary-400 transition">Shopping Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>📍 Kadoma, Rwanda</li>
              <li>📞 +250 788 000 000</li>
              <li>💳 MTN MoMo · Airtel Money · COD</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Kadoma Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
