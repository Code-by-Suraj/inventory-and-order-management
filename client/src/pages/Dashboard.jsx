import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';

export default function Dashboard() {
  const [data, setData] = useState({
    stats: { totalProducts: 0, totalCategories: 0, totalOrders: 0, lowStockCount: 0, inventoryValue: 0, revenue: 0 },
    lowStockProducts: [],
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/stats')
      .then((res) => setData(res.data))
      .catch(() => setError('Could not load dashboard metrics.'))
      .finally(() => setLoading(false));
  }, []);

  const { stats, lowStockProducts, recentOrders } = data;

  return (
    <Layout
      title="Inventory Dashboard"
      action={<Link to="/orders" className="btn btn-primary">+ Create Order</Link>}
    >
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="lbl">Total Products</div>
          <div className="val">{loading ? '—' : stats.totalProducts}</div>
          <div style={{ fontSize: '0.8rem', color: '#78716c' }}>{stats.totalCategories} categories</div>
        </div>
        <div className="stat-card">
          <div className="lbl">Total Orders</div>
          <div className="val">{loading ? '—' : stats.totalOrders}</div>
          <div style={{ fontSize: '0.8rem', color: '#78716c' }}>Active &amp; completed</div>
        </div>
        <div className="stat-card">
          <div className="lbl">Revenue</div>
          <div className="val" style={{ color: '#15803d' }}>
            {loading ? '—' : `₹${stats.revenue.toLocaleString('en-IN')}`}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#78716c' }}>Excluding cancelled</div>
        </div>
        <div className={`stat-card ${stats.lowStockCount > 0 ? 'warn' : ''}`}>
          <div className="lbl">Low Stock Alerts</div>
          <div className="val" style={{ color: stats.lowStockCount > 0 ? '#b91c1c' : '#15803d' }}>
            {loading ? '—' : stats.lowStockCount}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#78716c' }}>
            Value: &#8377;{stats.inventoryValue.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <h2>Recent Orders</h2>
            <Link to="/orders" style={{ color: '#d97706', fontWeight: 600, fontSize: '0.86rem' }}>View all &rarr;</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty">No orders recorded yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recentOrders.map((ord) => (
                    <tr key={ord._id}>
                      <td style={{ fontWeight: 600 }}>{ord.orderNumber}</td>
                      <td>{ord.customerName}</td>
                      <td>&#8377;{ord.totalAmount.toLocaleString('en-IN')}</td>
                      <td><span className={`badge badge-${ord.status}`}>{ord.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Low-Stock Alerts</h2>
            <Link to="/products" style={{ color: '#d97706', fontWeight: 600, fontSize: '0.86rem' }}>Restock &rarr;</Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="empty">All products are comfortably stocked!</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Product</th><th>SKU</th><th>Stock</th></tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((p) => (
                    <tr key={p._id}>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td style={{ color: '#78716c' }}>{p.sku}</td>
                      <td>
                        <span className="badge badge-low">
                          {p.stock} left (min {p.lowStockThreshold})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
