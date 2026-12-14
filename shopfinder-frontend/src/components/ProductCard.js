import React from 'react';
import { Link } from 'react-router-dom';
import { useShoppingList } from '../context/ShoppingListContext';

const CATEGORY_BADGES = {
  'Fruits & Vegetables': 'bg-lime-50 text-lime-700 border-lime-200',
  'Dairy & Bakery': 'bg-amber-50 text-amber-700 border-amber-200',
  'Grains & Staples': 'bg-orange-50 text-orange-700 border-orange-200',
  'Beverages': 'bg-sky-50 text-sky-700 border-sky-200',
  'Snacks': 'bg-purple-50 text-purple-700 border-purple-200',
  'Household': 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function ProductCard({ product, isBestPrice = false }) {
  const shoppingList = useShoppingList();
  const isAvailable = (product.availability || 'Available') === 'Available';
  const categoryStyle = CATEGORY_BADGES[product.category] || 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryStyle}`}>
            {product.category || 'Grocery'}
          </span>
          <div className="flex items-center gap-1.5">
            {isBestPrice && isAvailable && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white">
                Best Price
              </span>
            )}
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isAvailable
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {isAvailable ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 leading-snug">{product.name}</h3>
        {product.unit && (
          <p className="text-xs font-medium text-slate-500 mt-0.5">Pack size: {product.unit}</p>
        )}

        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-slate-900">
            ₹{Number(product.price || 0).toFixed(2)}
          </span>
          {product.unit && <span className="text-xs text-slate-400">/ {product.unit}</span>}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <Link
            to={`/shops/${encodeURIComponent(product.shopName || '')}`}
            className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline truncate max-w-[65%]"
          >
            {product.shopName || 'Local Supermarket'}
          </Link>
          {product.location && (
            <span className="text-slate-500 truncate">{product.location}</span>
          )}
        </div>
      </div>

      {shoppingList && (
        <div className="px-5 pb-4">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => shoppingList.addItem(product)}
            className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
              isAvailable
                ? 'bg-slate-900 text-white hover:bg-emerald-600'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            {isAvailable ? 'Add to List' : 'Currently Unavailable'}
          </button>
        </div>
      )}
    </div>
  );
}
