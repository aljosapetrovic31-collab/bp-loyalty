import { NavLink } from 'react-router-dom';
import { useT } from '../lib/i18n';

export default function BottomNav() {
  const t = useT();
  return (
    <nav className="bottomnav" aria-label="Primary">
      <div className="bottomnav__inner">
        <NavLink
          to="/qr"
          className={({ isActive }) => `bottomnav__item ${isActive ? 'bottomnav__item--active' : ''}`}
        >
          {t('nav.qr')}
        </NavLink>
        <NavLink
          to="/catalog"
          className={({ isActive }) => `bottomnav__item ${isActive ? 'bottomnav__item--active' : ''}`}
        >
          {t('nav.catalog')}
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) => `bottomnav__item ${isActive ? 'bottomnav__item--active' : ''}`}
        >
          {t('nav.profile')}
        </NavLink>
      </div>
    </nav>
  );
}
