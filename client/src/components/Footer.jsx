import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>Insta Snake Finder 🐍</strong> — Safe Instagram relationship analytics via official JSON exports. Zero IG password required.
        </div>
        <div className="footer-links">
          <Link to="/explore" style={{ color: 'var(--text-muted)' }}>
            Explore Demo
          </Link>
          <Link to="/legal" style={{ color: 'var(--text-muted)' }}>
            Privacy &amp; Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
