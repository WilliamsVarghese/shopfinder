import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './common/Navbar';
import TiltCard3D from './common/TiltCard3D';
import { GROCERY_CATEGORIES, SHOPKEEPER_ENDPOINTS } from '../config';
import { getAuthSession } from '../utils/auth';

const SHOWCASE_AISLES = [
  {
    title: 'Fruits & Vegetables',
    subtitle: 'Crisp produce, bananas, tomatoes & onions priced daily.',
    image: '/images/produce-3d.jpg',
    accent: 'from-emerald-600/90 to-lime-600/70',
    tag: 'Fresh Daily',
  },
  {
    title: 'Dairy & Bakery',
    subtitle: 'Whole milk, farm eggs, fresh curd & warm wheat loaves.',
    image: '/images/dairy-bakery-3d.jpg',
    accent: 'from-amber-600/90 to-orange-500/70',
    tag: 'Morning Restock',
  },
  {
    title: 'Grains & Staples',
    subtitle: 'Compare Basmati rice, oils, filter coffee & tea across stores.',
    image: '/images/pantry-staples-3d.jpg',
    accent: 'from-sky-700/90 to-teal-600/70',
    tag: 'Best Value',
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    title: 'Real-Time Price Comparison',
    desc: 'Automatic Best Price badges highlight the lowest in-stock rate across local supermarkets.',
  },
  {
    title: 'Hours, Phone & Address Finder',
    desc: 'Check exact opening hours, tap to call any store, or browse neighborhoods across Kochi.',
  },
  {
    title: 'Built-In AI Store Assistant',
    desc: 'Ask the floating Ask AI bot for store timings, contacts, areas, or cheapest items anytime.',
  },
];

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
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* 3D Interactive Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white">
        <div className="absolute inset-0 hero-grid-pattern opacity-60 pointer-events-none" />
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-400/20 blur-3xl animate-orb-drift pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 right-0 w-[28rem] h-[28rem] rounded-full bg-teal-300/20 blur-3xl animate-orb-drift [animation-delay:2s] pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 animate-fade-up">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-400/15 text-emerald-200 border border-emerald-300/30 mb-6 backdrop-blur">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                Live Neighborhood Grocery Prices &amp; AI Assistant
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Compare local supermarket prices before you step out.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-emerald-100/90 max-w-2xl leading-relaxed">
                Search everyday groceries across neighborhood supermarkets, spot the lowest price in stock, check store hours &amp; phone numbers, and build your store run list in seconds.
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
                    className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white text-slate-900 placeholder-slate-400 shadow-2xl focus:outline-none focus:ring-2 focus:ring-emerald-300"
                    aria-label="Search groceries"
                  />
                </div>
                <button
                  type="submit"
                  className="px-8 py-4 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-extrabold shadow-xl hover:shadow-2xl transition-all hover:-translate-y-0.5"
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
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-emerald-50 border border-white/15 backdrop-blur transition-all hover:-translate-y-0.5"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Right 3D Floating Hero Visual */}
            <div className="lg:col-span-5 perspective-1000 flex justify-center">
              <div className="relative w-full max-w-[440px]">
                <TiltCard3D
                  maxTilt={10}
                  scale={1.03}
                  className="rounded-3xl p-3 glass-card shadow-[0_30px_70px_-15px_rgba(0,0,0,0.45)] animate-float-3d"
                >
                  <div className="relative overflow-hidden rounded-2xl aspect-square bg-emerald-900">
                    <img
                      src="/images/hero-basket-3d.jpg"
                      alt="3D floating grocery basket filled with fresh produce, milk, bread, and coffee"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Floating 3D Glass Badges */}
                  <div className="hidden sm:flex items-center gap-2.5 absolute -left-8 top-10 px-4 py-2.5 rounded-2xl bg-white/95 text-slate-900 shadow-2xl border border-white animate-float-badge-a">
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-extrabold text-xs">
                      ₹
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">Best Price</p>
                      <p className="text-xs font-semibold text-slate-700">Save on daily staples</p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2.5 absolute -right-6 bottom-12 px-4 py-2.5 rounded-2xl bg-white/95 text-slate-900 shadow-2xl border border-white animate-float-badge-b">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">
                        {shops.length > 0 ? `${shops.length} Local Stores` : 'Local Supermarkets'}
                      </p>
                      <p className="text-[11px] text-slate-500">Live hours &amp; stock</p>
                    </div>
                  </div>
                </TiltCard3D>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards with 3D Tilt */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 perspective-1000">
          <TiltCard3D maxTilt={5} scale={1.015} className="rounded-2xl">
            <div className="h-full bg-white rounded-2xl border border-slate-200 shadow-lg p-7 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
                    For Shoppers
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900">Browse &amp; Save</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Browse live inventories, filter by category or neighborhood, spot Best Price badges, and build a shopping list.
                  </p>
                </div>
                <img
                  src="/images/produce-3d.jpg"
                  alt="Fresh produce illustration"
                  className="hidden sm:block w-24 h-20 object-cover rounded-xl shadow-sm shrink-0"
                />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/user')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors"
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
          </TiltCard3D>

          <TiltCard3D maxTilt={5} scale={1.015} className="rounded-2xl">
            <div className="h-full bg-white rounded-2xl border border-slate-200 shadow-lg p-7 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 mb-3">
                    For Supermarket Owners
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900">Manage Your Store</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Securely update prices, pack sizes, stock status, and store profiles so nearby shoppers always see accurate info.
                  </p>
                </div>
                <img
                  src="/images/storefront-3d.jpg"
                  alt="3D corner grocery storefront"
                  className="hidden sm:block w-24 h-20 object-cover rounded-xl shadow-sm shrink-0"
                />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {session.isLoggedIn && session.role === 'SHOPKEEPER' ? (
                  <button
                    type="button"
                    onClick={() => navigate('/shopkeeper-dashboard')}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    Open Store Dashboard
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-sm transition-colors"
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
          </TiltCard3D>
        </div>
      </section>

      {/* 3D Aisle Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Shop by Aisle
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Explore Popular Categories</h2>
          </div>
          <Link to="/user" className="text-sm font-bold text-emerald-700 hover:text-emerald-800">
            View all groceries &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 perspective-1000">
          {SHOWCASE_AISLES.map((aisle) => (
            <TiltCard3D key={aisle.title} maxTilt={7} scale={1.02} className="rounded-3xl">
              <button
                type="button"
                onClick={() => navigate(`/user?category=${encodeURIComponent(aisle.title)}`)}
                className="group relative w-full h-72 rounded-3xl overflow-hidden shadow-md border border-slate-200 text-left block"
              >
                <img
                  src={aisle.image}
                  alt={aisle.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${aisle.accent} via-slate-900/25 to-transparent opacity-90`} />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/90 text-slate-900 shadow-sm">
                    {aisle.tag}
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                  <h3 className="text-2xl font-extrabold">{aisle.title}</h3>
                  <p className="text-sm text-white/90 mt-1">{aisle.subtitle}</p>
                </div>
              </button>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* Editorial Supermarket Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Smart Local Shopping
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1 leading-tight">
                Everything in your neighborhood, right in one view.
              </h2>
            </div>

            <div className="space-y-4">
              {FEATURE_HIGHLIGHTS.map((item, idx) => (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-sm flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/shops"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-sm font-bold transition-colors"
              >
                Explore Supermarkets &rarr;
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 h-72 lg:h-full relative overflow-hidden">
            <img
              src="/images/supermarket-banner.jpg"
              alt="Fresh vegetables, fruits, sourdough bread, and milk in a neighborhood supermarket"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>
      </section>

      {/* Featured Supermarkets */}
      {shops.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Featured Supermarkets</h2>
              <p className="text-sm text-slate-500">Click any store to view its live grocery inventory</p>
            </div>
            <Link
              to="/shops"
              className="text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              See all stores &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 perspective-1000">
            {shops.map((shop) => (
              <TiltCard3D key={shop.id || shop.name} maxTilt={6} scale={1.02} className="rounded-2xl">
                <Link
                  to={`/shops/${encodeURIComponent(shop.name)}`}
                  className="block h-full bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-emerald-300 shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="h-28 overflow-hidden bg-emerald-50">
                    <img
                      src="/images/storefront-3d.jpg"
                      alt={shop.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 truncate">
                        {shop.location || 'Kochi'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 truncate">{shop.name}</h3>
                    {shop.openingHours && (
                      <p className="text-xs text-slate-500 mt-1">{shop.openingHours}</p>
                    )}
                  </div>
                </Link>
              </TiltCard3D>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            ShopFinder
            <span className="font-normal text-slate-400">· Local Grocery Discovery</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-medium">
            <Link to="/user" className="hover:text-emerald-700">Browse Groceries</Link>
            <Link to="/shops" className="hover:text-emerald-700">Supermarkets</Link>
            <Link to="/login" className="hover:text-emerald-700">Sign In</Link>
            <Link to="/register" className="hover:text-emerald-700">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
