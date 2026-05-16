import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './lib/session';
import Login from './routes/Login';
import Register from './routes/Register';
import AdminLogin from './routes/AdminLogin';
import QrScreen from './routes/customer/QrScreen';
import CatalogScreen from './routes/customer/CatalogScreen';
import ProfileScreen from './routes/customer/ProfileScreen';
import AdminLayout from './routes/admin/AdminLayout';
import ScannerScreen from './routes/admin/ScannerScreen';
import CatalogAdmin from './routes/admin/CatalogAdmin';
import CustomersAdmin from './routes/admin/CustomersAdmin';

function CustomerGuard({ children }: { children: React.ReactNode }) {
  const { session, profile, loading } = useSession();
  if (loading) {
    return (
      <div className="app">
        <main className="app-main">
          <div className="loader-block">
            <span className="loader" />
          </div>
        </main>
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  if (profile?.role === 'admin') return <Navigate to="/admin/scan" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/qr" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/qr"
        element={
          <CustomerGuard>
            <QrScreen />
          </CustomerGuard>
        }
      />
      <Route
        path="/catalog"
        element={
          <CustomerGuard>
            <CatalogScreen />
          </CustomerGuard>
        }
      />
      <Route
        path="/profile"
        element={
          <CustomerGuard>
            <ProfileScreen />
          </CustomerGuard>
        }
      />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/scan" replace />} />
        <Route path="scan" element={<ScannerScreen />} />
        <Route path="catalog" element={<CatalogAdmin />} />
        <Route path="customers" element={<CustomersAdmin />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
