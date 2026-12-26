import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

const HOME_SECTION_IDS = [
  'home',
  'about',
  'properties',
  'locations',
  'services',
  'contact',
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const headerRef = useRef(null);
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isProjectsSection = location.pathname.startsWith('/projects');

  // Close mobile menu on route change and sync hash-based active section
  useEffect(() => {
    setMenuOpen(false);
    if (isHome) {
      const hashId = location.hash.replace('#', '');
      if (HOME_SECTION_IDS.includes(hashId)) {
        setActiveSection(hashId);
      } else if (!hashId) {
        setActiveSection('home');
      }
    }
  }, [isHome, location.pathname, location.hash]);

  // Scroll-spy for active section highlight while on the Home page
  useEffect(() => {
    if (!isHome) return undefined;

    const getVisibleSection = () => {
      const scrollY = window.scrollY;
      const viewportBottom = scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (docHeight - viewportBottom < 40) {
        return 'contact';
      }

      const offset = scrollY + 140;
      let current = 'home';

      for (const id of HOME_SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= offset) {
          current = id;
        }
      }

      return current;
    };

    const handleScroll = () => {
      setActiveSection(getVisibleSection());
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isHome]);

  // Close mobile menu on Escape or outside click
  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const navItemClass = (sectionId) =>
    isHome && activeSection === sectionId ? 'is-active' : '';

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container nav-wrap">
        <Link
          className="brand"
          to={isHome ? '/#home' : '/'}
          aria-label="Homes Eleven home"
          onClick={closeMenu}
        >
          <span className="brand-mark">
            H<span>11</span>
          </span>
          <span className="brand-copy">
            <strong>HOMES ELEVEN</strong>
            <small>REAL ESTATE ADVISORY</small>
          </span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          className={`nav-links${menuOpen ? ' open' : ''}`}
          aria-label="Main navigation"
        >
          <Link
            to="/#home"
            className={navItemClass('home')}
            aria-current={isHome && activeSection === 'home' ? 'true' : undefined}
            onClick={closeMenu}
          >
            Home
          </Link>
          <Link
            to="/#about"
            className={navItemClass('about')}
            aria-current={isHome && activeSection === 'about' ? 'true' : undefined}
            onClick={closeMenu}
          >
            About Us
          </Link>
          <NavLink
            to="/projects"
            className={({ isActive }) =>
              isActive || isProjectsSection ? 'is-active' : ''
            }
            onClick={closeMenu}
          >
            Our Projects
          </NavLink>
          <Link
            to="/#properties"
            className={navItemClass('properties')}
            aria-current={
              isHome && activeSection === 'properties' ? 'true' : undefined
            }
            onClick={closeMenu}
          >
            Properties
          </Link>
          <Link
            to="/#locations"
            className={navItemClass('locations')}
            aria-current={
              isHome && activeSection === 'locations' ? 'true' : undefined
            }
            onClick={closeMenu}
          >
            Locations
          </Link>
          <Link
            to="/#services"
            className={navItemClass('services')}
            aria-current={
              isHome && activeSection === 'services' ? 'true' : undefined
            }
            onClick={closeMenu}
          >
            Services
          </Link>
          <Link
            to="/#contact"
            className={`nav-cta ${navItemClass('contact')}`.trim()}
            aria-current={
              isHome && activeSection === 'contact' ? 'true' : undefined
            }
            onClick={closeMenu}
          >
            Let&apos;s Talk <span>↗</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
