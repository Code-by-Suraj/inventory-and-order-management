import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';

const EMPTY = { name: '', sku: '', category: '', price: '', stock: '', lowStockThreshold: 10, supplier: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products', { params: { search, category: catFilter, stockFilter } }),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data.products);
      setCategories(catRes.data.categories);
    } catch (err) {
      setError('Failed to load products.');
    }
  }, [search, catFilter, stockFilter]);

  useEffect(() => {
    const t = setTimeout(loadAll, 200);
    return () => clearTimeout(t);
  }, [loadAll]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY, category: categories[0]?._id || '' });
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category?._id || '',
      price: p.price,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      supplier: p.supplier || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, form);
        setFeedback('Product updated.');
      } else {
        await api.post('/products', form);
        setFeedback('Product added.');
      }
      setModalOpen(false);
      setTimeout(() => setFeedback(''), 2500);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product.');
    }
  }

  async function handleDelete(id) {
    try {
      await api.delete(`/products/${id}`);
      setFeedback('Product deleted.');
      setTimeout(() => setFeedback(''), 2500);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete product.');
    }
  }

  return (
    <Layout title="Products" action={<button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>}>
      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="toolbar">
        <input
          className="form-control"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Search product, SKU, or supplier..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-control" style={{ width: 180 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="form-control" style={{ width: 160 }} value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
          <option value="all">All Stock</option>
          <option value="low">Low Stock Only</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      <section className="card">
        {products.length === 0 ? (
          <div className="empty">No products found. Add a product to start tracking stock.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock Status</th><th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const low = p.stock <= p.lowStockThreshold;
                  return (
                    <tr key={p._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#78716c' }}>{p.supplier || '—'}</div>
                      </td>
                      <td>{p.sku}</td>
                      <td>{p.category?.name || '—'}</td>
                      <td>&#8377;{p.price.toLocaleString('en-IN')}</td>
                      <td>
                        <span className={`badge ${low ? 'badge-low' : 'badge-ok'}`}>
                          {p.stock} units {low ? '• Low' : '• OK'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setModalOpen(false)}>Close</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Product Name *</label>
                    <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>SKU *</label>
                    <input className="form-control" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                      <option value="">Select category</option>
                      {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Supplier</label>
                    <input className="form-control" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Price (&#8377;) *</label>
                    <input type="number" min="0" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Available Stock *</label>
                    <input type="number" min="0" className="form-control" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Low-Stock Alert Threshold</label>
                  <input type="number" min="0" className="form-control" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
                </div>
              </div>
              <div className="modal-foot">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
