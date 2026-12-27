import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ title, action, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-dot">S</span>
          <span>StockPulse</span>
        </div>

        <nav className="nav">
          <NavLink to="/" end onClick={() => setOpen(false)}>Dashboard</NavLink>
          <NavLink to="/products" onClick={() => setOpen(false)}>Products</NavLink>
          <NavLink to="/categories" onClick={() => setOpen(false)}>Categories</NavLink>
          <NavLink to="/orders" onClick={() => setOpen(false)}>Orders</NavLink>
        </nav>

        <div className="sidebar-foot">
          <div style={{ fontWeight: 600 }}>{user?.name}</div>
          <div className="biz">{user?.businessName || user?.email}</div>
          <button
            className="btn-sidebar"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="btn btn-secondary btn-sm menu-btn" onClick={() => setOpen((o) => !o)}>
              {open ? 'Close' : 'Menu'}
            </button>
            <h1>{title}</h1>
          </div>
          {action}
        </header>

        <main className="content">{children}</main>

        <footer className="footer">
          StockPulse &middot; Inventory &amp; Order Management &middot; Built by <strong>Suraj Giri</strong>
        </footer>
      </div>
    </div>
  );
}
