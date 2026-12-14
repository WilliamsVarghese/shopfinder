import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GROCERY_CATEGORIES, PRODUCT_ENDPOINTS } from '../config';
import { authFetch, getAuthSession } from '../utils/auth';
import Navbar from './common/Navbar';

const CATEGORIES = GROCERY_CATEGORIES.filter((c) => c !== 'All');

const EMPTY_FORM = {
  name: '',
  price: '',
  category: CATEGORIES[0],
  unit: '1 kg',
  availability: 'Available',
};

export default function ShopkeeperDashboard() {
  const navigate = useNavigate();
  const session = getAuthSession();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!session.isLoggedIn || session.role !== 'SHOPKEEPER') {
      navigate('/login', { replace: true });
    }
  }, [session.isLoggedIn, session.role, navigate]);

  const fetchMyProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch(PRODUCT_ENDPOINTS.MY);
      if (res.status === 401 || res.status === 403) {
        navigate('/login', { replace: true });
        return;
      }
      if (!res.ok) throw new Error('Failed to load store products');
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
      setError('');
    } catch {
      setError('Could not load your store products. Verify backend connectivity.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (session.isLoggedIn && session.role === 'SHOPKEEPER') {
      fetchMyProducts();
    }
  }, [session.isLoggedIn, session.role, fetchMyProducts]);

  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => (p.availability || 'Available') === 'Available').length;
    const outOfStock = total - inStock;
    const avgPrice = total > 0
      ? products.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / total
      : 0;
    return { total, inStock, outOfStock, avgPrice };
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );
  }, [products, filterText]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const priceNum = parseFloat(form.price);
    if (!form.name.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid product name and positive price.');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      price: priceNum,
      category: form.category,
      unit: form.unit.trim() || '1 unit',
      availability: form.availability,
    };

    try {
      const url = editingId ? PRODUCT_ENDPOINTS.UPDATE(editingId) : PRODUCT_ENDPOINTS.CREATE;
      const method = editingId ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      if (!res.ok) {
        setError(data.message || 'Could not save product.');
        return;
      }

      setSuccess(editingId ? 'Product updated.' : 'Product added to store inventory.');
      setForm(EMPTY_FORM);
      setEditingId(null);
      await fetchMyProducts();
    } catch {
      setError('Connection error while saving product.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      price: String(product.price ?? ''),
      category: product.category || CATEGORIES[0],
      unit: product.unit || '1 unit',
      availability: product.availability || 'Available',
    });
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleAvailability = async (product) => {
    const nextAvailability = product.availability === 'Available' ? 'Out of Stock' : 'Available';
    try {
      const res = await authFetch(PRODUCT_ENDPOINTS.UPDATE(product.id), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: product.name,
          price: product.price,
          category: product.category || CATEGORIES[0],
          unit: product.unit || '1 unit',
          availability: nextAvailability,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || 'Failed to update stock status.');
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, availability: nextAvailability } : p))
      );
    } catch {
      setError('Connection error while updating stock.');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from your store?`)) return;
    try {
      const res = await authFetch(PRODUCT_ENDPOINTS.DELETE(product.id), {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message || 'Could not delete product.');
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      if (editingId === product.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setSuccess(`Removed "${product.name}".`);
    } catch {
      setError('Connection error while deleting product.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Store Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Store Management Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {session.shopName || session.name || session.username}
            </h1>
            {session.location && <p className="text-sm text-slate-500">{session.location}</p>}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Products</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">In Stock</p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">{stats.inStock}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Out of Stock</p>
            <p className="text-3xl font-extrabold text-rose-600 mt-1">{stats.outOfStock}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Avg. Price</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">₹{stats.avgPrice.toFixed(0)}</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm">
            {success}
          </div>
        )}

        {/* Add / Edit Product Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Product' : 'Add New Grocery Product'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              type="text"
              placeholder="Product Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="lg:col-span-2 px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
            <input
              type="number"
              placeholder="Price (₹)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              min="0.01"
              step="0.01"
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Unit (e.g. 1 kg)"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <select
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
              className="px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="Available">Available</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-semibold transition-colors"
            >
              {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </form>

        {/* Product Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Store Inventory ({visibleProducts.length})</h2>
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter your inventory..."
              className="sm:w-64 px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading store inventory...</div>
          ) : visibleProducts.length === 0 ? (
            <div className="p-10 text-center text-slate-500">No products found. Add your first grocery item above.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                    <th className="py-3.5 px-6">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visibleProducts.map((p) => {
                    const available = (p.availability || 'Available') === 'Available';
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-4 px-6">
                          <p className="font-semibold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.unit || '1 unit'}</p>
                        </td>
                        <td className="py-4 px-4 text-slate-600">{p.category || 'Grocery'}</td>
                        <td className="py-4 px-4 font-bold text-slate-900">₹{Number(p.price || 0).toFixed(2)}</td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                              available
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {p.availability || 'Available'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleAvailability(p)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                          >
                            {available ? 'Mark Out' : 'Mark In Stock'}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(p)}
                            className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
