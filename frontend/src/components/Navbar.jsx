import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onOpenSafety }) {
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          FoodBridge <span>AI</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {t('navHome')}
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {t('navAbout')}
            </NavLink>
          </li>
          <li>
            <NavLink to="/impact" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {t('navImpact')}
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {t('navContact')}
            </NavLink>
          </li>
          <li>
            <button onClick={onOpenSafety} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}>
              🛡️ {lang === 'en' ? 'Safety Rules' : 'Reglas de Seguridad'}
            </button>
          </li>
        </ul>

        <div className="nav-actions">
          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="btn btn-text" title="Toggle Theme" style={{ fontSize: '18px' }}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {/* Lang Toggle */}
          <button onClick={toggleLanguage} className="btn btn-text" style={{ fontSize: '13px', fontWeight: 'bold' }}>
            🌐 {lang.toUpperCase()}
          </button>

          {user ? (
            <>
              <Link to={`/dashboard/${user.role}`} className="btn btn-outline">
                {t('navDashboard')} ({user.name.split(' ')[0]})
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary">
                {t('navLogout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-text">
                {t('navLogin')}
              </Link>
              <Link to="/register" className="btn btn-primary">
                {t('navRegister')}
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
