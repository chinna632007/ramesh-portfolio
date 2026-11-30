import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Contact() {
  const { data, showToast } = usePortfolio();
  const { profile } = data;

  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      showToast('Email address copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Could not copy automatically. Please copy the email manually.', 'error');
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">08 / Contact</span>
            <h2 className="section-title">Get In Touch</h2>
            <p className="section-subtitle">
              Open to software engineering internships, entry-level web development roles, and project collaborations.
            </p>
          </div>
        </Reveal>

        {/* Clean Symmetrical Contact Cards Grid with Moving Animations */}
        <div className="contact-cards-grid">
          {/* Card 1: Official Email */}
          <Reveal delay={0.06}>
            <motion.div
              className="card card-interactive contact-card-box"
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.22 }}
            >
              <div className="contact-card-top">
                <div className="fact-icon contact-icon-highlight" aria-hidden="true">
                  <Mail size={22} />
                </div>
                <span className="badge badge-accent">Primary Contact</span>
              </div>
              <div className="contact-card-body">
                <div className="fact-label">Official Email</div>
                <div className="contact-card-val">{profile.email || 'dasariramesh372007@gmail.com'}</div>
              </div>
              <div className="contact-card-actions">
                <a
                  href={`mailto:${profile.email || 'dasariramesh372007@gmail.com'}`}
                  className="btn btn-primary btn-sm"
                >
                  <Send size={14} />
                  <span>Send Email</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="btn btn-secondary btn-sm"
                  aria-label="Copy email address"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </motion.div>
          </Reveal>

          {/* Card 2: Contact Phone */}
          {profile.phone && (
            <Reveal delay={0.12}>
              <motion.div
                className="card card-interactive contact-card-box"
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ duration: 0.22 }}
              >
                <div className="contact-card-top">
                  <div className="fact-icon contact-icon-highlight" aria-hidden="true">
                    <Phone size={22} />
                  </div>
                  <span className="badge badge-muted">Direct Line</span>
                </div>
                <div className="contact-card-body">
                  <div className="fact-label">Phone &amp; WhatsApp</div>
                  <div className="contact-card-val">{profile.phone}</div>
                </div>
                <div className="contact-card-actions">
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <Phone size={14} />
                    <span>Call Directly</span>
                  </a>
                </div>
              </motion.div>
            </Reveal>
          )}

          {/* Card 3: GitHub */}
          {profile.githubUrl && (
            <Reveal delay={0.18}>
              <motion.div
                className="card card-interactive contact-card-box"
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ duration: 0.22 }}
              >
                <div className="contact-card-top">
                  <div className="fact-icon contact-icon-highlight" aria-hidden="true">
                    <Github size={22} />
                  </div>
                  <span className="badge badge-accent">Code Repos</span>
                </div>
                <div className="contact-card-body">
                  <div className="fact-label">GitHub Profile</div>
                  <div className="contact-card-val">github.com/{profile.githubUsername || 'chinna632007'}</div>
                </div>
                <div className="contact-card-actions">
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLink size={14} />
                    <span>Visit Profile</span>
                  </a>
                </div>
              </motion.div>
            </Reveal>
          )}

          {/* Card 4: LinkedIn */}
          <Reveal delay={0.24}>
            <motion.div
              className="card card-interactive contact-card-box"
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.22 }}
            >
              <div className="contact-card-top">
                <div className="fact-icon contact-icon-highlight" aria-hidden="true">
                  <Linkedin size={22} />
                </div>
                <span className="badge badge-muted">Network</span>
              </div>
              <div className="contact-card-body">
                <div className="fact-label">LinkedIn Connection</div>
                <div className="contact-card-val">{profile.linkedinName || 'Dasari Ramesh'}</div>
              </div>
              <div className="contact-card-actions">
                <a
                  href={profile.linkedinUrl || 'https://www.linkedin.com/in/chinna632007'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={14} />
                  <span>Connect</span>
                </a>
              </div>
            </motion.div>
          </Reveal>

          {/* Card 5: Residential & Academic Location */}
          <Reveal delay={0.3}>
            <motion.div
              className="card card-interactive contact-card-box"
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.22 }}
            >
              <div className="contact-card-top">
                <div className="fact-icon contact-icon-highlight" aria-hidden="true">
                  <MapPin size={22} />
                </div>
                <span className="badge badge-muted">Location</span>
              </div>
              <div className="contact-card-body">
                <div className="fact-label">Permanent Residence &amp; Institution</div>
                <div className="contact-card-val">{profile.fullAddress || profile.location || 'Jami, Vizianagaram, AP – 535250'}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  College: Andhra Polytechnic, Kakinada
                </div>
              </div>
              <div className="contact-card-actions">
                <span className="badge badge-accent" style={{ fontSize: '0.74rem' }}>
                  Andhra Pradesh, India
                </span>
              </div>
            </motion.div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
