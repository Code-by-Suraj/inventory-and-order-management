import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="empty" style={{ marginTop: 80 }}>Loading inventory...</div>;
  return user ? children : <Navigate to="/login" replace />;
}
