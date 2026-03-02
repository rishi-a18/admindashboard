import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Home from './pages/Home';
import UserIncidentUpload from './pages/UserIncidentUpload';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Analytics from './pages/Analytics';
import Incidents from './pages/Incidents';
import Reports from './pages/Reports';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  if (!user) return <Navigate to="/login" replace />;

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/login?error=admin_required" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/report-incident" element={
            <ProtectedRoute>
              <UserIncidentUpload />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute requireAdmin={true}>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/items" element={<Navigate to="/incidents" replace />} /> {/* Redirect old link if any */}
          <Route path="/incidents" element={
            <ProtectedRoute requireAdmin={true}>
              <Incidents />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute requireAdmin={true}>
              <Analytics />
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute requireAdmin={true}>
              <Reports />
            </ProtectedRoute>
          } />
          {/* Default redirect for authenticated users who land on /login */}
          <Route path="/admin-login" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
