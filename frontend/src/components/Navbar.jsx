import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ searchQuery, onSearchChange }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery?.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/shop');
    }
    setMobileOpen(false);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">K</span>
            </div>
            <span className="font-bold text-xl text-gray-900 hidden sm:block">Kadoma Shop</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-4">
            <input
              type="search"
              placeholder="Search products..."
              value={searchQuery || ''}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="input-field rounded-r-none"
            />
            <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-4 rounded-r-lg transition">
              Search
            </button>
          </form>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-primary-600 font-medium transition">Home</Link>
            <Link to="/shop" className="text-gray-600 hover:text-primary-600 font-medium transition">Shop</Link>
            <Link to="/cart" className="relative text-gray-600 hover:text-primary-600 font-medium transition">
              Cart
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-3 bg-accent-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
            <Link to="/track-order" className="text-gray-600 hover:text-primary-600 font-medium transition hidden lg:block">
              Track Order
            </Link>
            {isAuthenticated ? (
              <Link
                to="/admin/dashboard"
                className="bg-gray-900 hover:bg-gray-800 text-white font-medium py-2 px-4 rounded-lg transition text-sm"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/admin/login"
                className="bg-gray-900 hover:bg-gray-800 text-white font-medium py-2 px-4 rounded-lg transition text-sm"
              >
                Admin Login
              </Link>
            )}
          </nav>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 pt-4">
            <form onSubmit={handleSearch} className="flex mb-4">
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery || ''}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="input-field rounded-r-none flex-1"
              />
              <button type="submit" className="bg-primary-600 text-white px-4 rounded-r-lg">Go</button>
            </form>
            <div className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMobileOpen(false)} className="font-medium text-gray-700">Home</Link>
              <Link to="/shop" onClick={() => setMobileOpen(false)} className="font-medium text-gray-700">Shop</Link>
              <Link to="/cart" onClick={() => setMobileOpen(false)} className="font-medium text-gray-700">
                Cart ({totalItems})
              </Link>
              <Link to="/track-order" onClick={() => setMobileOpen(false)} className="font-medium text-gray-700">
                Track Order
              </Link>
              {isAuthenticated ? (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="font-medium text-white bg-gray-900 hover:bg-gray-800 py-2.5 px-4 rounded-lg text-center"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="font-medium text-white bg-gray-900 hover:bg-gray-800 py-2.5 px-4 rounded-lg text-center"
                >
                  Admin Login
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
