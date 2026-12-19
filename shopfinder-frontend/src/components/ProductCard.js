import React from 'react';
import { Link } from 'react-router-dom';
import { useShoppingList } from '../context/ShoppingListContext';
import { getCategoryVisual } from '../utils/categoryVisuals';

export default function ProductCard({ product, isBestPrice = false }) {
  const shoppingList = useShoppingList();
  const isAvailable = (product.availability || 'Available') === 'Available';
  const visual = getCategoryVisual(product.category);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      <div>
        {/* Visual Header */}
        <div className={`relative h-32 overflow-hidden bg-gradient-to-br ${visual.tint}`}>
          <img
            src={visual.image}
            alt={product.category || 'Grocery item'}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border shadow-xs ${visual.badge}`}>
              {product.category || 'Grocery'}
            </span>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {isBestPrice && isAvailable && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white shadow">
                Best Price
              </span>
            )}
          </div>
          <div className="absolute bottom-2.5 right-3">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs ${
                isAvailable
                  ? 'bg-white/95 text-emerald-700'
                  : 'bg-rose-600/95 text-white'
              }`}
            >
              {isAvailable ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>

        <div className="p-5 pb-3">
          <h3 className="text-lg font-bold text-slate-900 leading-snug">{product.name}</h3>
          {product.unit && (
            <p className="text-xs font-medium text-slate-500 mt-0.5">Pack size: {product.unit}</p>
          )}

          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900">
              ₹{Number(product.price || 0).toFixed(2)}
            </span>
            {product.unit && <span className="text-xs text-slate-400">/ {product.unit}</span>}
          </div>

          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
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
      </div>

      {shoppingList && (
        <div className="px-5 pb-4 pt-1">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => shoppingList.addItem(product)}
            className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              isAvailable
                ? 'bg-slate-900 text-white hover:bg-emerald-600 shadow-xs'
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
