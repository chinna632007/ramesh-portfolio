import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useActiveSection } from '../hooks/useActiveSection';

const ALL_NAV_ITEMS = [
  { id: 'home', label: 'Home', key: null },
  { id: 'about', label: 'About', key: 'about' },
  { id: 'skills', label: 'Skills', key: 'skills' },
  { id: 'projects', label: 'Projects', key: 'projects' },
  { id: 'experience', label: 'Experience', key: 'experience' },
  { id: 'education', label: 'Education', key: 'education' },
  { id: 'certifications', label: 'Certifications', key: 'certifications' },
  { id: 'resume', label: 'Resume', key: 'resume' },
  { id: 'contact', label: 'Contact', key: 'contact' },
];

export default function Navbar() {
  const { data } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = useMemo(() => {
    const vis = data?.settings?.sectionVisibility || {};
    return ALL_NAV_ITEMS.filter((item) => !item.key || vis[item.key] !== false);
  }, [data?.settings?.sectionVisibility]);

  const sectionIds = useMemo(() => visibleItems.map((i) => i.id), [visibleItems]);
  const activeId = useActiveSection(sectionIds);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#home" className="brand-logo" aria-label="Go to top">
          <span className="brand-dot" aria-hidden="true" />
          <span>{data.settings.logoText || 'RAMESH.DEV'}</span>
        </a>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {visibleItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`nav-link${activeId === item.id ? ' active' : ''}`}
                  aria-current={activeId === item.id ? 'page' : undefined}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mobile-drawer"
          >
            <nav aria-label="Mobile navigation">
              <ul className="mobile-nav-list">
                {visibleItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={`mobile-nav-link${activeId === item.id ? ' active' : ''}`}
                      onClick={handleNavClick}
                    >
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
