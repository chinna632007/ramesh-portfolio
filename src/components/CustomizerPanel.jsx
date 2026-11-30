import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Compass,
  Lock,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { THEME_LIST, applyThemePreset } from '../data/themePresets';
import { usePortfolio } from '../context/PortfolioContext';

export default function CustomizerPanel({ onParticleToggle, particlesEnabled }) {
  const { data, isEditMode, toggleEditMode } = usePortfolio();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState(() => {
    try {
      return (
        localStorage.getItem('ramesh_theme_accent') ||
        data?.settings?.accentColor ||
        'violet'
      );
    } catch {
      return data?.settings?.accentColor || 'violet';
    }
  });

  // Keep in sync with owner settings if not overridden
  useEffect(() => {
    const saved = localStorage.getItem('ramesh_theme_accent');
    const target = saved || data?.settings?.accentColor || 'violet';
    setActiveTheme(target);
    applyThemePreset(target);
  }, [data?.settings?.accentColor]);

  const handleSelectTheme = (presetId) => {
    setActiveTheme(presetId);
    applyThemePreset(presetId);
  };

  const handleReset = () => {
    const defaultColor = data?.settings?.accentColor || 'violet';
    setActiveTheme(defaultColor);
    applyThemePreset(defaultColor);
    if (!particlesEnabled) {
      onParticleToggle(true);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="customizer-trigger-btn"
        aria-label="Open customization drawer"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        title="Customize Theme & Visuals"
      >
        <span className="trigger-pulse" aria-hidden="true" />
        <Palette size={18} className="trigger-icon" />
        <span className="trigger-label">Customize</span>
      </motion.button>

      {/* Slide-out Drawer & Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="customizer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              className="customizer-drawer"
              role="dialog"
              aria-label="Theme & Customization Panel"
              aria-modal="true"
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            >
              <div className="customizer-header">
                <div className="customizer-title-wrap">
                  <div className="customizer-badge">
                    <Sliders size={14} />
                    <span>Visual Controls</span>
                  </div>
                  <h3 className="customizer-title">Theme Customizer</h3>
                  <p className="customizer-desc">
                    Personalize your viewing experience with real-time accent themes and motion effects.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="btn btn-secondary btn-icon"
                  aria-label="Close customizer"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="customizer-body">
                {/* Accent Color Palette */}
                <div className="customizer-section">
                  <div className="customizer-sec-title">
                    <Palette size={15} color="var(--accent-light)" />
                    <span>Accent Theme Color</span>
                  </div>
                  <div className="theme-grid">
                    {THEME_LIST.map((theme) => {
                      const isSelected = activeTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => handleSelectTheme(theme.id)}
                          className={`theme-option ${isSelected ? 'active' : ''}`}
                        >
                          <span
                            className="theme-color-dot"
                            style={{ backgroundColor: theme.accent }}
                          >
                            {isSelected && <Check size={12} color="#ffffff" strokeWidth={3} />}
                          </span>
                          <span className="theme-name">{theme.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Particle Network Toggle */}
                <div className="customizer-section">
                  <div className="customizer-sec-title">
                    <Sparkles size={15} color="var(--accent-light)" />
                    <span>Background Effects</span>
                  </div>
                  <div className="customizer-toggle-card">
                    <div className="toggle-info">
                      <span className="toggle-label">Floating Constellation Canvas</span>
                      <span className="toggle-sub">
                        Interactive drifting particle nodes connected by glowing lines
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={particlesEnabled}
                      onClick={() => onParticleToggle(!particlesEnabled)}
                      className={`customizer-switch ${particlesEnabled ? 'active' : ''}`}
                    >
                      <span className="switch-thumb" />
                    </button>
                  </div>
                </div>

                {/* Quick Section Shortcuts */}
                <div className="customizer-section">
                  <div className="customizer-sec-title">
                    <Compass size={15} color="var(--accent-light)" />
                    <span>Quick Navigation</span>
                  </div>
                  <div className="quick-nav-links">
                    <a href="#about" onClick={() => setIsOpen(false)} className="quick-nav-pill">
                      About
                    </a>
                    <a href="#skills" onClick={() => setIsOpen(false)} className="quick-nav-pill">
                      Skills
                    </a>
                    <a href="#projects" onClick={() => setIsOpen(false)} className="quick-nav-pill">
                      Projects
                    </a>
                    <a href="#experience" onClick={() => setIsOpen(false)} className="quick-nav-pill">
                      Experience
                    </a>
                    <a href="#education" onClick={() => setIsOpen(false)} className="quick-nav-pill">
                      Education
                    </a>
                    <a href="#contact" onClick={() => setIsOpen(false)} className="quick-nav-pill">
                      Contact
                    </a>
                  </div>
                </div>

                {/* In-Place Live Portfolio Customizer Trigger */}
                <div className="customizer-section" style={{ background: 'var(--accent-bg)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent-border)' }}>
                  <div className="customizer-sec-title" style={{ marginBottom: 6 }}>
                    <Sparkles size={15} color="var(--accent-light)" />
                    <span>In-Place Live Editor</span>
                  </div>
                  <p style={{ margin: '0 0 10px', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    Switch the full portfolio into interactive editable form directly on this page using owner credentials.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      toggleEditMode();
                    }}
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <span>{isEditMode ? 'Exit Live Edit Mode' : 'Unlock Live Edit Mode'}</span>
                  </button>
                </div>

                {/* Reset button */}
                <div style={{ paddingTop: 8 }}>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset to Defaults</span>
                  </button>
                </div>
              </div>

              {/* Discreet Owner Portal Entry */}
              <div className="customizer-footer">
                <Link
                  to="/admin/login"
                  onClick={() => setIsOpen(false)}
                  className="owner-login-link"
                >
                  <Lock size={13} />
                  <span>Owner Administration Portal</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
