import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/auth/Login';
import MainLayout from './layouts/MainLayout';
import LegalDashboard from './pages/legal/LegalDashboard';
import AdviserDashboard from './pages/adviser/AdviserDashboard';
import MarketingDashboard from './pages/marketing/MarketingDashboard';
import ClientList from './pages/clients/ClientList';
import ClientDetails from './pages/clients/ClientDetails';
import ShazmGenerator from './pages/generator/ShazmGenerator';

const ProtectedRoute = () => {
  const user = localStorage.getItem('user');
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />

      {/* Protected UI Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<MainLayout />}>
          {/* Default redirect to Legal dashboard when hitting root */}
          <Route index element={<Navigate to="/legal" replace />} />

          {/* Module Routes */}
          <Route path="legal" element={<LegalDashboard />} />
          <Route path="adviser" element={<AdviserDashboard />} />
          <Route path="marketing" element={<MarketingDashboard />} />

          {/* Client Management Routes */}
          <Route path="clients" element={<ClientList />} />
          <Route path="clients/:id" element={<ClientDetails />} />

          {/* Generator Routes */}
          <Route path="generator" element={<ShazmGenerator />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/legal" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
