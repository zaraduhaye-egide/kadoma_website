import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { getImageUrl } from '../utils/api';
import { formatRWF } from '../utils/format';
import StockBadge from './StockBadge';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const outOfStock = product.stock_quantity <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (outOfStock) {
      toast.error('This product is out of stock');
      return;
    }
    const added = addToCart(product);
    if (added) toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="card group hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
      <Link to={`/products/${product.id}`} className="block relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={getImageUrl(product.image)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {product.low_stock && !outOfStock && (
          <span className="absolute top-2 left-2 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded">
            Low Stock
          </span>
        )}
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-primary-600 transition">
            {product.name}
          </h3>
        </Link>
        {product.category_name && (
          <p className="text-xs text-gray-500 mt-1">{product.category_name}</p>
        )}
        <p className="text-lg font-bold text-primary-700 mt-2">{formatRWF(product.price_rwf)}</p>
        <div className="mt-2">
          <StockBadge stockQuantity={product.stock_quantity} stockStatus={product.stock_status} />
        </div>
        <button
          onClick={handleAdd}
          disabled={outOfStock}
          className="btn-primary w-full mt-auto pt-4 mt-4 text-sm"
        >
          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
