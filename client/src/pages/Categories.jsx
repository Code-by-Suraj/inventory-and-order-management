import { useEffect, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  async function load() {
    const res = await api.get('/categories');
    setCategories(res.data.categories);
  }

  useEffect(() => {
    load().catch(() => setError('Could not load categories.'));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/categories', { name, description });
      setName('');
      setDescription('');
      setFeedback('Category added.');
      setTimeout(() => setFeedback(''), 2500);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add category.');
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.delete(`/categories/${id}`);
      setFeedback('Category removed.');
      setTimeout(() => setFeedback(''), 2500);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete category.');
    }
  }

  return (
    <Layout title="Categories">
      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="two-col">
        <section className="card">
          <div className="card-head"><h2>All Categories</h2></div>
          {categories.length === 0 ? (
            <div className="empty">No categories yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Description</th><th>Products</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
                <tbody>
                  {categories.map((c) => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td style={{ color: '#78716c' }}>{c.description || '—'}</td>
                      <td>{c.productCount}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h2>Add Category</h2></div>
          <div className="card-body">
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label>Category Name *</label>
                <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Footwear" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="form-control" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short note about items in this category" />
              </div>
              <button className="btn btn-primary btn-full">Add Category</button>
            </form>
          </div>
        </section>
      </div>
    </Layout>
  );
}
