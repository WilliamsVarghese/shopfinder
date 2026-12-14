import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCT_ENDPOINTS, SHOPKEEPER_ENDPOINTS } from '../config';
import Navbar from './common/Navbar';

export default function ShopList() {
  const [shops, setShops] = useState([]);
  const [productCounts, setProductCounts] = useState({});
  const [locationQuery, setLocationQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchShops = async (location = '') => {
    setLoading(true);
    try {
      const url = location.trim()
        ? SHOPKEEPER_ENDPOINTS.SEARCH(location.trim())
        : SHOPKEEPER_ENDPOINTS.GET_ALL;
      const [shopRes, prodRes] = await Promise.all([
        fetch(url),
        fetch(PRODUCT_ENDPOINTS.GET_ALL),
      ]);
      if (!shopRes.ok) throw new Error('Failed to load supermarkets');
      const shopData = await shopRes.json();
      setShops(Array.isArray(shopData) ? shopData : []);

      if (prodRes.ok) {
        const products = await prodRes.json();
        const counts = {};
        (Array.isArray(products) ? products : []).forEach((p) => {
          if (p.shopName) {
            counts[p.shopName] = (counts[p.shopName] || 0) + 1;
          }
        });
        setProductCounts(counts);
      }
      setError('');
    } catch {
      setError('Could not load supermarkets. Check if the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShops('');
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchShops(locationQuery);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Local Supermarkets</h1>
              <p className="text-sm text-slate-500 mt-1">
                Search neighborhood grocery stores by area and inspect their inventory
              </p>
            </div>

            <form onSubmit={handleFilter} className="flex gap-2 w-full md:w-auto">
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Filter by area (e.g., Edappally, Kochi)"
                className="flex-1 md:w-72 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                aria-label="Filter supermarkets by location"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                Search
              </button>
              {locationQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setLocationQuery('');
                    fetchShops('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
            </form>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-lg font-bold text-slate-800">No supermarkets found in this area</p>
            <p className="text-sm text-slate-500 mt-1">Try searching for Kochi or clear the filter.</p>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
            {shops.map((shop) => (
              <div
                key={shop.id || shop.name}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                        {shop.location || 'Local'}
                      </span>
                      <h2 className="text-xl font-bold text-slate-900">{shop.name}</h2>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                      {productCounts[shop.name] || 0} items
                    </span>
                  </div>

                  {shop.tagline && <p className="text-sm text-slate-600 mt-2">{shop.tagline}</p>}

                  <div className="mt-4 space-y-1.5 text-sm text-slate-600">
                    <p><span className="font-semibold text-slate-800">Address:</span> {shop.address || '—'}</p>
                    <p><span className="font-semibold text-slate-800">Hours:</span> {shop.openingHours || '8:00 AM - 9:30 PM'}</p>
                    <p><span className="font-semibold text-slate-800">Phone:</span> {shop.phone || '—'}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    to={`/shops/${encodeURIComponent(shop.name)}`}
                    className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors"
                  >
                    Browse Store Inventory &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
