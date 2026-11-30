import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

export default function Footer() {
  const { data } = usePortfolio();
  const { profile, settings } = data;
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <a href="#home" className="brand-logo" style={{ marginBottom: 6 }}>
            <span className="brand-dot" aria-hidden="true" />
            <span>{settings.logoText || 'RAMESH.DEV'}</span>
          </a>
          <div className="footer-copy">
            &copy; {year} {profile.name}. Built with React &amp; Vite.
          </div>
        </div>

        <div className="footer-links">
          {profile.githubUrl && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Github size={16} />
              <span>GitHub</span>
            </a>
          )}

          {profile.linkedinUrl ? (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Linkedin size={16} />
              <span>LinkedIn</span>
            </a>
          ) : (
            <a
              href="#contact"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Linkedin size={16} />
              <span>{profile.linkedinName || 'LinkedIn'}</span>
            </a>
          )}

          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Mail size={16} />
              <span>Email</span>
            </a>
          )}

          <button
            type="button"
            onClick={scrollToTop}
            className="btn btn-secondary btn-sm"
            aria-label="Back to top"
          >
            <ArrowUp size={15} />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
