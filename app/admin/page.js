'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'catalog_admin_password';
const emptyForm = { name: '', description: '', price: '', quantity: '', low_stock_threshold: 3, image_url: '' };

export default function AdminPage() {
  const [password, setPassword] = useState(null); // null = checking, '' = not logged in
  const [loginInput, setLoginInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [checking, setChecking] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    setPassword(saved || '');
  }, []);

  useEffect(() => {
    if (password) loadProducts();
  }, [password]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.ok) setProducts(data.products);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setChecking(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginInput }),
      });
      const data = await res.json();
      if (data.ok) {
        localStorage.setItem(STORAGE_KEY, loginInput);
        setPassword(loginInput);
      } else {
        setLoginError(data.error || 'Wrong password');
      }
    } catch (err) {
      setLoginError('Could not reach the server');
    } finally {
      setChecking(false);
    }
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setPassword('');
    setLoginInput('');
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      quantity: product.quantity,
      low_stock_threshold: product.low_stock_threshold,
      image_url: product.image_url || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || form.price === '' || form.quantity === '') return;
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      quantity: Number(form.quantity),
      low_stock_threshold: Number(form.low_stock_threshold || 3),
      image_url: form.image_url,
    };
    try {
      const url = editingId ? `/api/products/${editingId}` : '/api/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) {
        setToast(editingId ? 'Product updated' : 'Product added');
        cancelEdit();
        loadProducts();
      } else if (res.status === 401) {
        logout();
      } else {
        setToast(data.error || 'Something went wrong');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-password': password },
    });
    const data = await res.json();
    if (data.ok) {
      setToast('Product deleted');
      loadProducts();
    } else if (res.status === 401) {
      logout();
    }
  }

  async function quickUpdateQuantity(product, newQty) {
    const res = await fetch(`/api/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify({ ...product, quantity: Number(newQty) }),
    });
    const data = await res.json();
    if (data.ok) {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
    } else if (res.status === 401) {
      logout();
    }
  }

  // --- Loading state while we check localStorage ---
  if (password === null) return null;

  // --- Login screen ---
  if (!password) {
    return (
      <div className="admin-shell">
        <div className="login-box">
          <h1>Admin login</h1>
          <p>Enter the admin password to manage your catalog.</p>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label htmlFor="pw">Password</label>
              <input
                id="pw"
                type="password"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                autoFocus
              />
            </div>
            <button className="btn-primary" type="submit" disabled={checking}>
              {checking ? 'Checking…' : 'Log in'}
            </button>
            {loginError && <p className="error-text">{loginError}</p>}
          </form>
        </div>
      </div>
    );
  }

  // --- Admin dashboard ---
  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1 className="display" style={{ fontSize: '1.6rem', margin: 0 }}>Manage catalog</h1>
        <div style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
          <a href="/" target="_blank" rel="noreferrer">View live catalog</a>
          <button className="icon-btn" onClick={logout} type="button">Log out</button>
        </div>
      </div>

      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit product' : 'Add a new product'}</h2>
        <div className="form-grid">
          <div className="field">
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="field">
            <label>Price (₹)</label>
            <input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          </div>
          <div className="field">
            <label>Quantity in stock</label>
            <input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
          </div>
          <div className="field">
            <label>Low stock warning at</label>
            <input type="number" min="0" value={form.low_stock_threshold} onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })} />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>Image URL (optional)</label>
            <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>Description (optional)</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button className="btn-primary" type="submit" disabled={saving} style={{ width: 'auto', padding: '10px 20px' }}>
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add product'}
          </button>
          {editingId && (
            <button type="button" className="icon-btn" onClick={cancelEdit}>Cancel</button>
          )}
        </div>
      </form>

      <div className="admin-table">
        <div className="admin-row admin-row-head">
          <span></span>
          <span>Product</span>
          <span>Price</span>
          <span>Stock</span>
          <span>Actions</span>
        </div>
        {loading && <div style={{ padding: 20, color: 'var(--ink-soft)' }}>Loading…</div>}
        {!loading && products.length === 0 && (
          <div style={{ padding: 20, color: 'var(--ink-soft)' }}>No products yet — add your first one above.</div>
        )}
        {!loading && products.map((product) => (
          <div className="admin-row" key={product.id}>
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image_url} alt="" className="admin-thumb" />
            ) : (
              <div className="admin-thumb" />
            )}
            <div>
              <div className="admin-name">{product.name}</div>
              <div className="admin-name-sub">₹{Number(product.price).toLocaleString('en-IN')}</div>
            </div>
            <div>₹{Number(product.price).toLocaleString('en-IN')}</div>
            <input
              type="number"
              min="0"
              className="small-input"
              defaultValue={product.quantity}
              onBlur={(e) => {
                if (Number(e.target.value) !== product.quantity) quickUpdateQuantity(product, e.target.value);
              }}
            />
            <div className="admin-actions">
              <button className="icon-btn" type="button" onClick={() => startEdit(product)}>Edit</button>
              <button className="icon-btn danger" type="button" onClick={() => handleDelete(product.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
