import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Pencil, Sliders, X } from 'lucide-react';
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
  { id: 'personal-details', label: 'Personal Details', key: 'personalDetails' },
  { id: 'contact', label: 'Contact', key: 'contact' },
];

export default function Navbar() {
  const { data, isEditMode, toggleEditMode } = usePortfolio();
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

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#home" className="brand-logo" aria-label="Go to top">
          <img
            src="/images/profile.jpg"
            alt="Dasari Ramesh"
            className="navbar-avatar-thumb"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <span className="brand-dot" aria-hidden="true" />
          <span>
            {data.settings.logoText && data.settings.logoText !== 'RAMESH.DEV'
              ? data.settings.logoText
              : data.profile?.name || 'Dasari Ramesh'}
          </span>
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

        <div className="navbar-actions">
          <button
            type="button"
            onClick={toggleEditMode}
            className={`nav-edit-btn ${isEditMode ? 'active' : ''}`}
            title={isEditMode ? 'Exit Live Edit Mode' : 'Customize Portfolio (Enter Credits)'}
          >
            {isEditMode ? <Sliders size={14} /> : <Pencil size={14} />}
            <span>{isEditMode ? 'Editing Active' : 'Edit Portfolio'}</span>
          </button>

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
                      onClick={() => setMobileOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  toggleEditMode();
                }}
                className="btn btn-primary btn-sm"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Pencil size={14} />
                <span>{isEditMode ? 'Editing Active' : 'Customize / Edit Mode'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
