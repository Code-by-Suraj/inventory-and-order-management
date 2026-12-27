import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: '1.15rem' }}>
          <span className="brand-dot">S</span>
          <span>StockPulse</span>
        </div>
        <h2 style={{ margin: '18px 0 4px' }}>Owner Sign In</h2>
        <p style={{ margin: 0, color: '#78716c', fontSize: '0.9rem' }}>
          Manage stock levels, categories, and customer orders.
        </p>

        <div className="demo-note">
          <span><strong>Demo:</strong> owner@stockpulse.com / password123</span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setEmail('owner@stockpulse.com');
              setPassword('password123');
            }}
          >
            Fill
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: '#78716c' }}>
          New store owner? <Link to="/register" style={{ color: '#d97706', fontWeight: 600 }}>Create account</Link>
        </p>
        <p style={{ textAlign: 'center', marginBottom: 0, fontSize: '0.78rem', color: '#a8a29e' }}>
          Built by Suraj Giri
        </p>
      </div>
    </div>
  );
}
