import { motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useTypewriter } from '../hooks/useTypewriter';

function getInitials(name) {
  return String(name || 'DR')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function Hero() {
  const { data, mediaMap, resumeInfo, showToast } = usePortfolio();
  const { profile, settings } = data;

  const typedRole = useTypewriter(
    settings.typingTitles?.length ? settings.typingTitles : [profile.title || 'Full Stack Developer']
  );

  const profileImageUrl = profile.profileImageId
    ? mediaMap[profile.profileImageId]?.url
    : null;

  const handleResumeAction = (e) => {
    if (!resumeInfo.available) {
      // Scroll smoothly to the Resume section where status & summary are shown
      return;
    }
    e.preventDefault();
    const link = document.createElement('a');
    link.href = resumeInfo.url;
    link.download = resumeInfo.fileName || 'Dasari_Ramesh_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Downloading resume PDF...', 'success');
  };

  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {settings.heroBadge && (
            <div className="hero-status-pill">
              <span className="status-pulse" aria-hidden="true" />
              <span>{settings.heroBadge}</span>
            </div>
          )}

          <h1 className="hero-title">
            {settings.heroGreeting || "Hi, I'm"}{' '}
            <span className="hero-name-accent">{profile.name}</span>
          </h1>

          <div className="hero-role-line" aria-live="polite">
            <span style={{ color: 'var(--text-muted)' }}>&gt;</span>
            <span>{typedRole}</span>
            <span className="typing-cursor" aria-hidden="true" />
          </div>

          <p className="hero-intro">{settings.heroIntro}</p>

          <div className="hero-meta-row">
            {profile.educationSummary && (
              <span className="hero-meta-item">
                <GraduationCap size={16} color="var(--accent-light)" />
                <span>{profile.educationSummary}</span>
              </span>
            )}
            {profile.location && (
              <span className="hero-meta-item">
                <MapPin size={16} color="var(--accent-light)" />
                <span>{profile.location}</span>
              </span>
            )}
          </div>

          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary">
              <span>View My Projects</span>
              <ArrowRight size={17} />
            </a>

            <a
              href={resumeInfo.available ? resumeInfo.url : '#resume'}
              onClick={handleResumeAction}
              className="btn btn-secondary"
            >
              <Download size={17} />
              <span>Download Resume</span>
            </a>

            <a href="#contact" className="btn btn-ghost">
              <Mail size={17} />
              <span>Contact Me</span>
            </a>
          </div>

          <div className="hero-socials">
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
              >
                <Github size={17} />
                <span>GitHub ({profile.githubUsername || 'chinna632007'})</span>
              </a>
            )}

            {profile.linkedinUrl ? (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
              >
                <Linkedin size={17} />
                <span>LinkedIn · {profile.linkedinName || profile.name}</span>
              </a>
            ) : (
              <a href="#contact" className="social-pill" title="Configure LinkedIn URL in dashboard">
                <Linkedin size={17} />
                <span>LinkedIn: {profile.linkedinName || profile.name}</span>
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="profile-frame">
            <div className="profile-avatar-box">
              {profileImageUrl ? (
                <img
                  src={profileImageUrl}
                  alt={`${profile.name} — ${profile.title}`}
                  className="profile-avatar-img"
                />
              ) : (
                <div className="profile-placeholder">
                  <div className="placeholder-monogram" aria-hidden="true">
                    {getInitials(profile.name)}
                  </div>
                  <div className="placeholder-caption">{profile.title}</div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Profile photo customizable via dashboard
                  </span>
                </div>
              )}
            </div>

            <div className="profile-footer-bar">
              <div>
                <div className="profile-footer-title">{profile.name}</div>
                <div className="profile-footer-sub">{profile.title}</div>
              </div>
              <span className="badge badge-accent">MERN &amp; SQL</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
