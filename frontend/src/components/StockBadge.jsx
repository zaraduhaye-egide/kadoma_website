export default function StockBadge({ stockQuantity, stockStatus }) {
  if (stockQuantity <= 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">
        Out of Stock
      </span>
    );
  }

  if (stockStatus && stockStatus.includes('Only')) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800">
        {stockStatus}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700">
      In Stock
    </span>
  );
}
