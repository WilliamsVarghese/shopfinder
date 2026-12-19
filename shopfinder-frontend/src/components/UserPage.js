import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GROCERY_CATEGORIES, PRODUCT_ENDPOINTS } from '../config';
import Navbar from './common/Navbar';
import ProductCard from './ProductCard';

export default function UserPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState('none');
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(PRODUCT_ENDPOINTS.GET_ALL)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load groceries');
        return res.json();
      })
      .then((data) => {
        if (active) {
          setAllProducts(Array.isArray(data) ? data : []);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Could not load groceries. Check if the backend server is running.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const locations = useMemo(() => {
    const unique = new Set(allProducts.map((p) => p.location).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [allProducts]);

  // Identify lowest available price when multiple stores sell the same product name
  const bestPriceIds = useMemo(() => {
    const groups = new Map();
    allProducts.forEach((p) => {
      if ((p.availability || 'Available') !== 'Available' || !p.name) return;
      const key = p.name.trim().toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    });
    const winners = new Set();
    groups.forEach((list) => {
      if (list.length < 2) return;
      const minPrice = Math.min(...list.map((p) => Number(p.price) || Infinity));
      list.forEach((p) => {
        if (Number(p.price) === minPrice) winners.add(p.id);
      });
    });
    return winners;
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      if (q && !(p.name || '').toLowerCase().includes(q) && !(p.shopName || '').toLowerCase().includes(q)) {
        return false;
      }
      if (selectedCategory !== 'All' && (p.category || '') !== selectedCategory) {
        return false;
      }
      if (selectedLocation !== 'All' && (p.location || '') !== selectedLocation) {
        return false;
      }
      if (inStockOnly && (p.availability || 'Available') !== 'Available') {
        return false;
      }
      return true;
    });

    if (sortOrder === 'asc') {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortOrder === 'desc') {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return list;
  }, [allProducts, searchTerm, selectedCategory, selectedLocation, inStockOnly, sortOrder]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    const next = new URLSearchParams(searchParams);
    if (!val.trim()) next.delete('q');
    else next.set('q', val);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Visual Header Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-md mb-6 h-44 sm:h-52">
          <img
            src="/images/supermarket-banner.jpg"
            alt="Fresh supermarket produce"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-900/70 to-transparent flex items-center">
            <div className="p-6 sm:p-10 text-white max-w-xl">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-100 mb-2">
                Live Price Comparison
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Explore Groceries</h1>
              <p className="text-sm text-emerald-100/90 mt-1">
                Compare prices across {Math.max(locations.length - 1, 0)} neighborhoods and build your shopping list
              </p>
            </div>
          </div>
          <div className="hidden sm:block absolute bottom-5 right-6 px-4 py-2 rounded-xl bg-white/95 text-slate-900 text-sm font-semibold shadow-lg">
            Showing <span className="text-emerald-700 font-extrabold">{filteredProducts.length}</span> of {allProducts.length} items
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-5">
            <div className="md:col-span-5 relative">
              <svg
                className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search item or supermarket name..."
                className="w-full pl-11 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                aria-label="Search groceries"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                aria-label="Filter by location"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc === 'All' ? 'All Locations' : loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-sm font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                aria-label="Sort by price"
              >
                <option value="none">Sort: Featured</option>
                <option value="asc">Price: Low to High</option>
                <option value="desc">Price: High to Low</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-center">
              <label className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                In Stock Only
              </label>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {GROCERY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse p-5" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-lg font-bold text-slate-800">No matching groceries found</p>
            <p className="text-sm text-slate-500 mt-1">
              Try clearing your search or switching category/location filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedLocation('All');
                setInStockOnly(false);
                setSortOrder('none');
                setSearchParams({}, { replace: true });
              }}
              className="mt-4 px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isBestPrice={bestPriceIds.has(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
