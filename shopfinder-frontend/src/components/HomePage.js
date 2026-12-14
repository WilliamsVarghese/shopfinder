import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './common/Navbar';
import { GROCERY_CATEGORIES, SHOPKEEPER_ENDPOINTS } from '../config';
import { getAuthSession } from '../utils/auth';

export default function HomePage() {
  const navigate = useNavigate();
  const session = getAuthSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [shops, setShops] = useState([]);

  useEffect(() => {
    let active = true;
    fetch(SHOPKEEPER_ENDPOINTS.GET_ALL)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setShops(data.slice(0, 4));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/user?q=${encodeURIComponent(q)}` : '/user');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Live Neighborhood Grocery Prices &amp; Stock
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Compare local supermarket prices before you step out.
            </h1>
            <p className="mt-5 text-lg text-emerald-100/90 max-w-2xl">
              Search everyday groceries across neighborhood supermarkets, spot the lowest price in stock, and build your store run list in seconds.
            </p>

            {/* Quick Search */}
            <form onSubmit={handleQuickSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl">
              <div className="relative flex-1">
                <svg
                  className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try Basmati Rice, Fresh Whole Milk, Eggs..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  aria-label="Search groceries"
                />
              </div>
              <button
                type="submit"
                className="px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-lg transition-colors"
              >
                Find Prices
              </button>
            </form>

            {/* Category Quick Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {GROCERY_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navigate(`/user?category=${encodeURIComponent(cat)}`)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-emerald-50 border border-white/15 transition-colors"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-900">For Shoppers</h2>
              <p className="mt-2 text-sm text-slate-600">
                Browse live inventories, filter by category or neighborhood, spot Best Price badges, and build a shopping list.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/user')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
              >
                Browse Groceries
              </button>
              <button
                type="button"
                onClick={() => navigate('/shops')}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors"
              >
                View Supermarkets
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-900">For Supermarket Owners</h2>
              <p className="mt-2 text-sm text-slate-600">
                Manage your catalog securely—add groceries, update prices or pack sizes, toggle stock status, and appear in local search.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {session.isLoggedIn && session.role === 'SHOPKEEPER' ? (
                <button
                  type="button"
                  onClick={() => navigate('/shopkeeper-dashboard')}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
                >
                  Open Store Dashboard
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
                  >
                    Shopkeeper Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors"
                  >
                    Register Store
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Supermarkets */}
      {shops.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Local Supermarkets</h2>
              <p className="text-sm text-slate-500">Click any store to view its live grocery inventory</p>
            </div>
            <Link
              to="/shops"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              See all stores &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {shops.map((shop) => (
              <Link
                key={shop.id || shop.name}
                to={`/shops/${encodeURIComponent(shop.name)}`}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-emerald-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {shop.location || 'Kochi'}
                  </span>
                  {shop.openingHours && (
                    <span className="text-[11px] text-slate-400">{shop.openingHours}</span>
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900">{shop.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {shop.tagline || shop.address}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
