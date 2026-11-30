import { useState } from 'react';
import {
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function Contact() {
  const { data, showToast } = usePortfolio();
  const { profile } = data;

  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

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

  const handleMailtoSubmit = (e) => {
    e.preventDefault();
    if (!profile.email) {
      showToast('No recipient email is configured.', 'error');
      return;
    }
    const subject = encodeURIComponent(
      formState.subject.trim() || `Portfolio Inquiry from ${formState.name.trim() || 'Visitor'}`
    );
    const bodyLines = [
      `Name: ${formState.name.trim() || 'Not provided'}`,
      `Reply Email: ${formState.email.trim() || 'Not provided'}`,
      '',
      formState.message.trim(),
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    showToast('Opening your email app with a pre-filled message.', 'info');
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

        <div className="contact-grid">
          <Reveal delay={0.05}>
            <div className="contact-info-list">
              <div className="card card-interactive contact-item">
                <div className="contact-item-left">
                  <div className="fact-icon" aria-hidden="true">
                    <Mail size={19} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="fact-label">Email</div>
                    <a href={`mailto:${profile.email}`} className="contact-value">
                      {profile.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="btn btn-secondary btn-sm"
                  aria-label="Copy email address"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {profile.showPhone && profile.phone && (
                <div className="card card-interactive contact-item">
                  <div className="contact-item-left">
                    <div className="fact-icon" aria-hidden="true">
                      <Phone size={19} />
                    </div>
                    <div>
                      <div className="fact-label">Phone</div>
                      <a
                        href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                        className="contact-value"
                      >
                        {profile.phone}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {profile.githubUrl && (
                <div className="card card-interactive contact-item">
                  <div className="contact-item-left">
                    <div className="fact-icon" aria-hidden="true">
                      <Github size={19} />
                    </div>
                    <div>
                      <div className="fact-label">GitHub</div>
                      <a
                        href={profile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-value"
                      >
                        github.com/{profile.githubUsername || 'chinna632007'}
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="card card-interactive contact-item">
                <div className="contact-item-left">
                  <div className="fact-icon" aria-hidden="true">
                    <Linkedin size={19} />
                  </div>
                  <div>
                    <div className="fact-label">LinkedIn</div>
                    {profile.linkedinUrl ? (
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-value"
                      >
                        {profile.linkedinName || profile.name}
                      </a>
                    ) : (
                      <span className="contact-value">
                        {profile.linkedinName || profile.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {profile.location && (
                <div className="card card-interactive contact-item">
                  <div className="contact-item-left">
                    <div className="fact-icon" aria-hidden="true">
                      <MapPin size={19} />
                    </div>
                    <div>
                      <div className="fact-label">Location</div>
                      <span className="contact-value">{profile.location}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="card contact-form-card">
              <h3
                style={{
                  margin: '0 0 6px',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.2rem',
                }}
              >
                Draft an Email Message
              </h3>
              <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Fill out the form below to open a pre-composed email in your default mail client.
              </p>

              <form onSubmit={handleMailtoSubmit} className="form-grid">
                <div className="admin-two-col">
                  <div className="field-group">
                    <label htmlFor="contact-name" className="field-label">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      className="field-input"
                      placeholder="Recruiter or colleague name"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="contact-email" className="field-label">
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      className="field-input"
                      placeholder="you@company.com"
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, email: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label htmlFor="contact-subject" className="field-label">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    className="field-input"
                    placeholder="Web Developer Opportunity / Project Discussion"
                    value={formState.subject}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, subject: e.target.value }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="contact-message" className="field-label">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    className="field-textarea"
                    placeholder="Write your message here..."
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, message: e.target.value }))
                    }
                  />
                </div>

                <div className="form-honesty-note">
                  Frontend-only contact form: clicking the button below launches your email client via{' '}
                  <code style={{ fontFamily: 'var(--font-mono)' }}>mailto:</code> rather than transmitting data to a backend server. You can also copy the email address directly.
                </div>

                <button type="submit" className="btn btn-primary">
                  <Send size={16} />
                  <span>Open Email Draft</span>
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
