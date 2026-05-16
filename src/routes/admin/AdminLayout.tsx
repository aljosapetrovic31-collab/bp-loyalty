import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useT } from '../../lib/i18n';
import BrandMark from '../../components/BrandMark';
import LanguageToggle from '../../components/LanguageToggle';

export default function AdminLayout() {
  const t = useT();
  const navigate = useNavigate();
  const { session, profile, loading, signOut } = useSession();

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

  if (!session) return <Navigate to="/admin/login" replace />;
  if (profile && profile.role !== 'admin') return <Navigate to="/qr" replace />;

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">
          <BrandMark size={26} />
          <span>
            {t('brand.name')}
            <small>{t('admin.title')}</small>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <LanguageToggle />
          <button className="btn btn--ghost btn--inline" onClick={handleSignOut}>
            {t('auth.logout')}
          </button>
        </div>
      </header>
      <nav className="bottomnav" aria-label="Admin">
        <div className="bottomnav__inner">
          <NavLink
            to="/admin/scan"
            className={({ isActive }) => `bottomnav__item ${isActive ? 'bottomnav__item--active' : ''}`}
          >
            {t('admin.scan')}
          </NavLink>
          <NavLink
            to="/admin/catalog"
            className={({ isActive }) => `bottomnav__item ${isActive ? 'bottomnav__item--active' : ''}`}
          >
            {t('admin.catalog')}
          </NavLink>
          <NavLink
            to="/admin/customers"
            className={({ isActive }) => `bottomnav__item ${isActive ? 'bottomnav__item--active' : ''}`}
          >
            {t('admin.customers')}
          </NavLink>
        </div>
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
