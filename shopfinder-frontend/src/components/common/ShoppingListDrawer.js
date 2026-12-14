import React from 'react';
import { useShoppingList } from '../../context/ShoppingListContext';

export default function ShoppingListDrawer() {
  const ctx = useShoppingList();
  if (!ctx || !ctx.isDrawerOpen) return null;

  const { items, setIsDrawerOpen, updateQty, toggleChecked, removeItem, clearList, estimatedTotal } = ctx;

  const groupedByShop = items.reduce((acc, item) => {
    const key = item.shopName || 'Local Shop';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={() => setIsDrawerOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">My Shopping List</h2>
            <p className="text-xs text-slate-500">Compare stores &amp; track your grocery run</p>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close shopping list"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-slate-700 font-semibold">Your shopping list is empty</p>
              <p className="text-sm text-slate-500 mt-1">
                Tap &ldquo;Add to List&rdquo; on any grocery item to plan your visit.
              </p>
            </div>
          ) : (
            Object.entries(groupedByShop).map(([shopName, shopItems]) => (
              <div key={shopName} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    {shopName}
                  </span>
                  <span className="text-xs text-slate-500">
                    ₹{shopItems.reduce((s, i) => s + i.price * i.qty, 0).toFixed(2)}
                  </span>
                </div>
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {shopItems.map((item) => (
                    <li key={item.id} className="p-3.5 bg-white flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => toggleChecked(item.id)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        aria-label={`Mark ${item.name} picked up`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${item.checked ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          ₹{item.price.toFixed(2)} {item.unit ? `· ${item.unit}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="ml-1 p-1 text-slate-400 hover:text-rose-600"
                          aria-label={`Remove ${item.name}`}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Estimated Total</span>
              <span className="text-2xl font-extrabold text-slate-900">₹{estimatedTotal.toFixed(2)}</span>
            </div>
            <button
              type="button"
              onClick={clearList}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Clear Shopping List
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
