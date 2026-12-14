import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuthSession, getAuthSession } from '../../utils/auth';
import { useShoppingList } from '../../context/ShoppingListContext';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getAuthSession();
  const shoppingList = useShoppingList();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    clearAuthSession();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = (path) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-emerald-50 text-emerald-700 font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm group-hover:shadow transition-shadow">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">ShopFinder</span>
                <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Groceries
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <Link to="/user" className={navLinkClass('/user')}>
                Browse Groceries
              </Link>
              <Link to="/shops" className={navLinkClass('/shops')}>
                Supermarkets
              </Link>
              {session.isLoggedIn && session.role === 'SHOPKEEPER' && (
                <Link to="/shopkeeper-dashboard" className={navLinkClass('/shopkeeper-dashboard')}>
                  Store Dashboard
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {shoppingList && (
              <button
                type="button"
                onClick={() => shoppingList.setIsDrawerOpen(true)}
                className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                aria-label="Open shopping list"
              >
                <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span className="hidden sm:inline">List</span>
                {shoppingList.totalCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-white bg-emerald-600 rounded-full">
                    {shoppingList.totalCount}
                  </span>
                )}
              </button>
            )}

            <div className="hidden md:flex items-center gap-2">
              {!session.isLoggedIn ? (
                <>
                  {location.pathname !== '/login' && (
                    <Link
                      to="/login"
                      className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                    >
                      Sign In
                    </Link>
                  )}
                  {location.pathname !== '/register' && (
                    <Link
                      to="/register"
                      className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-colors"
                    >
                      Register
                    </Link>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold text-slate-800 max-w-[140px] truncate">
                      {session.shopName || session.name || session.username}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                      {session.role === 'SHOPKEEPER' ? 'Store' : 'Shopper'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3.5 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 space-y-1">
            <Link to="/user" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass('/user')}`}>
              Browse Groceries
            </Link>
            <Link to="/shops" onClick={() => setMobileOpen(false)} className={`block ${navLinkClass('/shops')}`}>
              Supermarkets
            </Link>
            {session.isLoggedIn && session.role === 'SHOPKEEPER' && (
              <Link
                to="/shopkeeper-dashboard"
                onClick={() => setMobileOpen(false)}
                className={`block ${navLinkClass('/shopkeeper-dashboard')}`}
              >
                Store Dashboard
              </Link>
            )}
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
              {!session.isLoggedIn ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-3 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-3 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 bg-rose-50"
                >
                  Logout ({session.username})
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
