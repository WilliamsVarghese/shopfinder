import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AUTH_ENDPOINTS } from '../config';
import { saveAuthSession } from '../utils/auth';
import Navbar from './common/Navbar';

const DEMO_ACCOUNTS = [
  {
    username: 'customer',
    role: 'USER',
    title: 'Customer Demo',
    subtitle: 'Browse, compare & list',
  },
  {
    username: 'freshmart',
    role: 'SHOPKEEPER',
    title: 'FreshMart Supermarket',
    subtitle: 'Edappally store dashboard',
  },
  {
    username: 'greenbasket',
    role: 'SHOPKEEPER',
    title: 'GreenBasket Organics',
    subtitle: 'Kakkanad store dashboard',
  },
];

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const submitLogin = async (loginUsername, loginPassword) => {
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch(AUTH_ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.token) {
        saveAuthSession(data);
        const role = (data.role || 'USER').toUpperCase();
        if (role === 'SHOPKEEPER') {
          navigate('/shopkeeper-dashboard');
        } else {
          navigate('/user');
        }
      } else {
        setError(data.message || 'Invalid username or password.');
      }
    } catch {
      setError('Could not connect to the backend server. Please verify it is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    await submitLogin(username.trim(), password);
  };

  const handleDemoLogin = async (demoUsername) => {
    setUsername(demoUsername);
    setPassword('demo123');
    await submitLogin(demoUsername, 'demo123');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="text-center mb-7">
            <h1 className="text-2xl font-extrabold text-slate-900">Sign in to ShopFinder</h1>
            <p className="text-sm text-slate-500 mt-1">
              Access your shopper account or manage your supermarket inventory
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Username
              </label>
              <input
                id="username"
                type="text"
                placeholder="e.g., freshmart or customer"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-16 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold shadow-sm transition-colors"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                One-Click Demo Sign In
              </span>
              <span className="text-[11px] text-slate-400">Password: demo123</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.username}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleDemoLogin(demo.username)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-left flex items-center justify-between transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{demo.title}</p>
                    <p className="text-xs text-slate-500">{demo.subtitle}</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-emerald-700">
                    {demo.role === 'SHOPKEEPER' ? 'Store' : 'User'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to ShopFinder?{' '}
            <Link to="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
