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

        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8">
          <div className="relative h-44 sm:h-52 overflow-hidden">
            <img
              src="/images/supermarket-banner.jpg"
              alt={shop?.name || decodedShop}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-900/70 to-emerald-950/30 flex items-end">
              <div className="p-6 sm:p-8 text-white w-full flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 mb-2">
                    {shop?.location || 'Local Supermarket'}
                  </span>
                  <h1 className="text-2xl sm:text-4xl font-extrabold">
                    {shop?.name || decodedShop}
                  </h1>
                  {shop?.tagline && <p className="text-sm text-emerald-100/90 mt-1">{shop.tagline}</p>}
                </div>

                {shop && (
                  <div className="text-xs sm:text-sm text-slate-800 space-y-1 bg-white/95 backdrop-blur rounded-2xl p-4 shadow-lg">
                    <p><span className="font-bold text-slate-900">Address:</span> {shop.address}</p>
                    <p><span className="font-bold text-slate-900">Hours:</span> {shop.openingHours || '8:00 AM - 9:30 PM'}</p>
                    <p>
                      <span className="font-bold text-slate-900">Phone:</span>{' '}
                      <a href={`tel:${shop.phone}`} className="text-emerald-700 font-semibold hover:underline">
                        {shop.phone}
                      </a>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-5 flex flex-wrap gap-2">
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
