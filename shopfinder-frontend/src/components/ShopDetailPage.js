import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GROCERY_CATEGORIES, PRODUCT_ENDPOINTS, SHOPKEEPER_ENDPOINTS } from '../config';
import Navbar from './common/Navbar';
import ProductCard from './ProductCard';

export default function ShopDetailPage() {
  const { shopName } = useParams();
  const decodedShop = decodeURIComponent(shopName || '');
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetch(SHOPKEEPER_ENDPOINTS.GET_BY_NAME(decodedShop)).then((r) => (r.ok ? r.json() : null)),
      fetch(PRODUCT_ENDPOINTS.GET_BY_SHOP(decodedShop)).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([shopData, prodData]) => {
        if (!active) return;
        setShop(shopData);
        setProducts(Array.isArray(prodData) ? prodData : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [decodedShop]);

  const filtered = useMemo(() => {
    if (category === 'All') return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-4">
          <Link to="/shops" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            &larr; All Supermarkets
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                {shop?.location || 'Local Supermarket'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {shop?.name || decodedShop}
              </h1>
              {shop?.tagline && <p className="text-sm text-slate-600 mt-1">{shop.tagline}</p>}
            </div>

            {shop && (
              <div className="text-sm text-slate-600 space-y-1 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p><span className="font-semibold text-slate-800">Address:</span> {shop.address}</p>
                <p><span className="font-semibold text-slate-800">Hours:</span> {shop.openingHours || '8:00 AM - 9:30 PM'}</p>
                <p><span className="font-semibold text-slate-800">Phone:</span> {shop.phone}</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {GROCERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            No products listed in this category yet.
          </div>
        ) : (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
