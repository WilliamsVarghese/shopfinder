import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AUTH_ENDPOINTS } from '../config';
import { saveAuthSession } from '../utils/auth';
import Navbar from './common/Navbar';
import StepProgress from './common/StepProgress';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    role: 'USER',
    username: '',
    password: '',
    name: '',
    shopName: '',
    location: 'Kochi',
    address: '',
    phone: '',
    email: '',
    openingHours: '8:00 AM - 9:30 PM',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setMessage('');
    setIsSuccess(false);
  };

  const validateStep1 = () => {
    if (formData.username.trim().length < 3) {
      setMessage('Username must be at least 3 characters long.');
      return false;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(formData.username.trim())) {
      setMessage('Username can only use letters, numbers, ".", "_" or "-".');
      return false;
    }
    if (formData.password.length < 6) {
      setMessage('Password must be at least 6 characters long.');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      setMessage('Please enter your full name.');
      return false;
    }
    if (formData.role === 'SHOPKEEPER' && !formData.shopName.trim()) {
      setMessage('Please enter your supermarket / shop name.');
      return false;
    }
    if (!formData.address.trim()) {
      setMessage('Please enter an address.');
      return false;
    }
    if (!phoneRegex.test(formData.phone.trim())) {
      setMessage('Please enter a valid 10-digit phone number.');
      return false;
    }
    if (!emailRegex.test(formData.email.trim())) {
      setMessage('Please enter a valid email address.');
      return false;
    }
    return true;
  };

  const handleNextStep = async (e) => {
    e.preventDefault();
    if (!validateStep1()) return;

    setIsLoading(true);
    setMessage('');
    try {
      const response = await fetch(AUTH_ENDPOINTS.REGISTER_STEP1, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username.trim(),
          password: formData.password,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStep(2);
      } else {
        setMessage(data.message || 'Username check failed.');
      }
    } catch {
      setMessage('Could not reach backend server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsLoading(true);
    setMessage('');
    try {
      const response = await fetch(AUTH_ENDPOINTS.REGISTER_STEP2, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          username: formData.username.trim(),
          name: formData.name.trim(),
          shopName: formData.shopName.trim(),
          location: formData.location.trim(),
          address: formData.address.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.token) {
        saveAuthSession(data);
        setIsSuccess(true);
        setMessage('Account created! Redirecting...');
        setTimeout(() => {
          navigate(formData.role === 'SHOPKEEPER' ? '/shopkeeper-dashboard' : '/user');
        }, 800);
      } else {
        setMessage(data.message || 'Registration failed.');
      }
    } catch {
      setMessage('Could not reach backend server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left 3D Visual Panel */}
          <div className="hidden lg:flex lg:col-span-5 relative bg-gradient-to-br from-emerald-50 to-teal-100 p-8 flex-col justify-between border-r border-slate-200">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200 shadow-xs">
                Join ShopFinder
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-4 leading-snug">
                Bring your supermarket or grocery list online.
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                New store accounts appear immediately in the Supermarkets directory and AI assistant results.
              </p>
            </div>
            <div className="my-6 rounded-2xl overflow-hidden border border-white shadow-xl animate-float-3d">
              <img
                src="/images/storefront-3d.jpg"
                alt="3D neighborhood grocery storefront"
                className="w-full h-56 object-cover"
              />
            </div>
            <p className="text-xs text-slate-500">
              Free setup for local shoppers and neighborhood stores
            </p>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-8 sm:p-10">
            <div className="text-center lg:text-left mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Create your account</h1>
              <p className="text-sm text-slate-500 mt-1">
                Join as a shopper or list your neighborhood supermarket
              </p>
            </div>

          <StepProgress currentStep={step} totalSteps={2} />

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 mb-6">
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, role: 'USER' }))}
              className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors ${
                formData.role === 'USER'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, role: 'SHOPKEEPER' }))}
              className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors ${
                formData.role === 'SHOPKEEPER'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shopkeeper
            </button>
          </div>

          {message && (
            <div
              className={`mb-5 p-3.5 rounded-xl text-sm border ${
                isSuccess
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
              role="alert"
            >
              {message}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleNextStep} className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-semibold text-slate-700 mb-1">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="At least 3 characters"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  required
                  minLength={3}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  required
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
              >
                {isLoading ? 'Checking availability...' : 'Continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  required
                />
              </div>

              {formData.role === 'SHOPKEEPER' && (
                <>
                  <div>
                    <label htmlFor="shopName" className="block text-sm font-semibold text-slate-700 mb-1">
                      Supermarket / Shop Name
                    </label>
                    <input
                      id="shopName"
                      name="shopName"
                      type="text"
                      placeholder="e.g., SpiceTown Supermarket"
                      value={formData.shopName}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="location" className="block text-sm font-semibold text-slate-700 mb-1">
                        Area / City
                      </label>
                      <input
                        id="location"
                        name="location"
                        type="text"
                        placeholder="e.g., Edappally, Kochi"
                        value={formData.location}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="openingHours" className="block text-sm font-semibold text-slate-700 mb-1">
                        Opening Hours
                      </label>
                      <input
                        id="openingHours"
                        name="openingHours"
                        type="text"
                        value={formData.openingHours}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="address" className="block text-sm font-semibold text-slate-700 mb-1">
                  Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows="2"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-1">
                    Phone (10 digits)
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    pattern="\d{10}"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setMessage('');
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold"
                >
                  {isLoading ? 'Creating...' : 'Complete Sign Up'}
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Sign in
            </Link>
          </p>
          </div>
        </div>
      </div>
    </div>
  );
}
