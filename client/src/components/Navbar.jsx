import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-badge" aria-hidden="true">
            🐍
          </span>
          <span className="brand-text">Insta Snake Finder</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Demo
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Dashboard
            </NavLink>
          )}
          <NavLink to="/legal" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Privacy &amp; Safety
          </NavLink>
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn btn-ghost btn-sm nav-user-btn">
                <ShieldCheck size={15} /> {user.name.split(' ')[0]}
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout} title="Sign out">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/auth?mode=login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/auth?mode=register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm nav-menu-toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-nav-drawer">
          <div className="container mobile-nav-inner">
            <NavLink
              to="/explore"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Explore Demo
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Dashboard ({user.name.split(' ')[0]})
              </NavLink>
            )}
            <NavLink
              to="/legal"
              className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Privacy &amp; Safety
            </NavLink>

            <div className="mobile-nav-actions">
              {isAuthenticated ? (
                <button type="button" className="btn btn-danger" onClick={handleLogout}>
                  <LogOut size={15} /> Sign Out
                </button>
              ) : (
                <>
                  <Link to="/auth?mode=login" className="btn btn-secondary" onClick={closeMenu}>
                    Sign In
                  </Link>
                  <Link to="/auth?mode=register" className="btn btn-primary" onClick={closeMenu}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
