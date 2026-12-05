import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { MapPin, Menu, Phone, School, ShieldCheck, X } from 'lucide-react';
import { Container } from './ui';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/profil', label: 'Profil', end: false },
  { to: '/layanan', label: 'Layanan & Program', end: false },
  { to: '/berita', label: 'Berita', end: false },
  { to: '/agenda', label: 'Agenda', end: false },
  { to: '/kontak', label: 'Kontak', end: false },
];

export const Header: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <header className="site-header">
      <div className="top-bar">
        <Container className="top-bar__inner">
          <span className="top-bar__item">
            <span>NPSN: 20328179</span>
            <span aria-hidden="true">•</span>
            <span>Akreditasi A</span>
          </span>
          <span className="top-bar__item">
            <MapPin size={13} aria-hidden="true" />
            <span>Jl. Bedoyo No. 12, Kemlayan, Surakarta</span>
            <span aria-hidden="true">•</span>
            <Phone size={13} aria-hidden="true" />
            <span>(0271) 638969</span>
          </span>
        </Container>
      </div>

      <nav aria-label="Navigasi Utama">
        <Container className="site-nav__inner">
          <Link to="/" className="site-brand">
            <span className="site-brand__mark" aria-hidden="true">
              <School size={22} />
            </span>
            <span>
              <span className="site-brand__name">SD Muhammadiyah 19</span>
              <span className="site-brand__sub">Kemlayan Surakarta</span>
            </span>
          </Link>

          <div className="site-nav__desktop">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `site-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/masuk"
              className="ds-btn ds-btn--secondary ds-btn--sm site-nav__cta"
            >
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="site-nav__toggle"
            aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isOpen}
            aria-controls="mobile-nav-drawer"
          >
            {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </Container>

        {isOpen && (
          <div id="mobile-nav-drawer" className="mobile-drawer">
            <Container>
              <div className="mobile-drawer__list">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `mobile-drawer__link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to="/masuk"
                  onClick={() => setIsOpen(false)}
                  className="ds-btn ds-btn--primary ds-btn--full"
                  style={{ marginTop: '0.5rem' }}
                >
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>Dashboard Pengurus</span>
                </Link>
              </div>
            </Container>
          </div>
        )}
      </nav>
    </header>
  );
};
