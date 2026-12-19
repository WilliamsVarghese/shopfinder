import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCT_ENDPOINTS, SHOPKEEPER_ENDPOINTS } from '../config';
import Navbar from './common/Navbar';
import TiltCard3D from './common/TiltCard3D';

const AREA_CHIPS = ['All', 'Edappally', 'Kakkanad', 'MG Road', 'Aluva', 'Kochi'];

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

  const handleChipClick = (area) => {
    const val = area === 'All' ? '' : area;
    setLocationQuery(val);
    fetchShops(val);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Visual Banner */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-8 grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-5">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                Store Directory
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Local Supermarkets</h1>
              <p className="text-sm text-slate-600 mt-1.5">
                Search neighborhood grocery stores by area, check opening hours, call ahead, and inspect their inventory.
              </p>
            </div>

            <form onSubmit={handleFilter} className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Filter by area (e.g., Edappally, Kochi)"
                className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                aria-label="Filter supermarkets by location"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-xs"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {AREA_CHIPS.map((area) => {
                const active = (area === 'All' && !locationQuery) || locationQuery.toLowerCase() === area.toLowerCase();
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => handleChipClick(area)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 h-56 lg:h-full bg-emerald-50 overflow-hidden">
            <img
              src="/images/storefront-3d.jpg"
              alt="3D isometric corner grocery storefront"
              className="w-full h-full object-cover animate-float-3d"
            />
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
              <div key={i} className="h-52 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-lg font-bold text-slate-800">No supermarkets found in this area</p>
            <p className="text-sm text-slate-500 mt-1">Try searching for Kochi or clear the filter.</p>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 perspective-1000">
            {shops.map((shop) => (
              <TiltCard3D key={shop.id || shop.name} maxTilt={5} scale={1.015} className="rounded-2xl">
                <div className="h-full bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col sm:flex-row">
                  <div className="sm:w-44 h-40 sm:h-auto bg-emerald-50 overflow-hidden shrink-0">
                    <img
                      src="/images/storefront-3d.jpg"
                      alt={shop.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-1.5">
                            {shop.location || 'Local'}
                          </span>
                          <h2 className="text-xl font-extrabold text-slate-900">{shop.name}</h2>
                        </div>
                        <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          {productCounts[shop.name] || 0} items
                        </span>
                      </div>

                      {shop.tagline && <p className="text-xs text-slate-600 mt-1.5">{shop.tagline}</p>}

                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        <p><span className="font-semibold text-slate-800">Address:</span> {shop.address || '—'}</p>
                        <p><span className="font-semibold text-slate-800">Hours:</span> {shop.openingHours || '8:00 AM - 9:30 PM'}</p>
                        {shop.phone && (
                          <p>
                            <span className="font-semibold text-slate-800">Phone:</span>{' '}
                            <a href={`tel:${shop.phone}`} className="text-emerald-700 font-semibold hover:underline">
                              {shop.phone}
                            </a>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100">
                      <Link
                        to={`/shops/${encodeURIComponent(shop.name)}`}
                        className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-sm font-bold transition-colors"
                      >
                        Browse Store Inventory &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
