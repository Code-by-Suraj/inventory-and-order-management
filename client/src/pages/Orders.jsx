import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [selectedItems, setSelectedItems] = useState([{ productId: '', quantity: 1 }]);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [ordRes, prodRes] = await Promise.all([
        api.get('/orders', { params: { status: statusFilter } }),
        api.get('/products'),
      ]);
      setOrders(ordRes.data.orders);
      setProducts(prodRes.data.products);
    } catch {
      setError('Failed to load orders.');
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function addRow() {
    setSelectedItems((prev) => [...prev, { productId: products[0]?._id || '', quantity: 1 }]);
  }

  function updateRow(idx, field, value) {
    setSelectedItems((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  }

  function removeRow(idx) {
    setSelectedItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/orders', { customerName, customerEmail, items: selectedItems });
      setModalOpen(false);
      setCustomerName('');
      setCustomerEmail('');
      setSelectedItems([{ productId: products[0]?._id || '', quantity: 1 }]);
      setFeedback('Order created and product stock deducted.');
      setTimeout(() => setFeedback(''), 3000);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create order.');
    }
  }

  async function updateStatus(id, status) {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      setFeedback(status === 'Cancelled' ? 'Order cancelled and stock restored.' : 'Order completed.');
      setTimeout(() => setFeedback(''), 2500);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Status update failed.');
    }
  }

  return (
    <Layout
      title="Orders"
      action={
        <button
          className="btn btn-primary"
          onClick={() => {
            setSelectedItems([{ productId: products[0]?._id || '', quantity: 1 }]);
            setModalOpen(true);
          }}
        >
          + New Order
        </button>
      }
    >
      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="toolbar">
        <select className="form-control" style={{ width: 170 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Orders</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <section className="card">
        {orders.length === 0 ? (
          <div className="empty">No orders found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord._id}>
                    <td style={{ fontWeight: 700 }}>{ord.orderNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ord.customerName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#78716c' }}>{ord.customerEmail || '—'}</div>
                    </td>
                    <td style={{ fontSize: '0.84rem' }}>
                      {ord.items.map((it, i) => (
                        <div key={i}>{it.productName} &times; {it.quantity}</div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 600 }}>&#8377;{ord.totalAmount.toLocaleString('en-IN')}</td>
                    <td><span className={`badge badge-${ord.status}`}>{ord.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      {ord.status === 'Pending' ? (
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn btn-primary btn-sm" onClick={() => updateStatus(ord._id, 'Completed')}>Complete</button>
                          <button className="btn btn-danger btn-sm" onClick={() => updateStatus(ord._id, 'Cancelled')}>Cancel</button>
                        </div>
                      ) : (
                        <span style={{ color: '#a8a29e', fontSize: '0.82rem' }}>Finalized</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Create Customer Order</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setModalOpen(false)}>Close</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Customer Name *</label>
                    <input className="form-control" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Customer Email</label>
                    <input type="email" className="form-control" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
                  </div>
                </div>

                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>Order Items</label>
                {selectedItems.map((row, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <select className="form-control" value={row.productId} onChange={(e) => updateRow(idx, 'productId', e.target.value)} required>
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} (&#8377;{p.price} • Stock: {p.stock})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      style={{ width: 90 }}
                      value={row.quantity}
                      onChange={(e) => updateRow(idx, 'quantity', Number(e.target.value))}
                      required
                    />
                    {selectedItems.length > 1 && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRow(idx)}>X</button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>+ Add Another Item</button>
              </div>
              <div className="modal-foot">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Place Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
