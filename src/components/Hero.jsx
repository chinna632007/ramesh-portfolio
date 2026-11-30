import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useTypewriter } from '../hooks/useTypewriter';
import { uploadProfilePhoto, removeProfilePhoto } from '../services/api';
import { validateImageFile } from '../services/imageUtils';

function getInitials(name) {
  return String(name || 'DR')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function Hero() {
  const {
    data,
    showToast,
    isEditMode,
    previewMode,
    updatePortfolioData,
  } = usePortfolio();

  const { profile, settings } = data;
  const isEditing = isEditMode && !previewMode;

  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const typedRole = useTypewriter(
    settings.typingTitles?.length
      ? settings.typingTitles
      : [profile.title || 'Full Stack Developer']
  );

  const profileImageUrl = profile.profileImageUrl || profile.imageUrl || '/images/profile.jpg';

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const res = await uploadProfilePhoto({
        imageBase64: base64Data,
        mimeType: file.type,
        filename: file.name,
      });

      if (res.ok && res.url) {
        updatePortfolioData((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            profileImageUrl: res.url,
            imageUrl: res.url,
          },
        }));
        showToast('Profile photo updated in draft! Click "Save All Changes" to persist.', 'success');
      } else {
        showToast(res.error || 'Photo upload failed', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Upload error', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!window.confirm('Remove current profile photo and restore default placeholder?')) {
      return;
    }
    setUploading(true);
    try {
      await removeProfilePhoto(profileImageUrl);
      updatePortfolioData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          profileImageUrl: '',
          imageUrl: '',
        },
      }));
      showToast('Profile photo removed from draft.', 'info');
    } catch {
      showToast('Error removing photo', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Edit Mode Notice Banner */}
          {isEditing && (
            <div className="inline-edit-notice">
              <Pencil size={13} color="var(--accent-light)" />
              <span>Inline Editing Active · Modify text directly below</span>
            </div>
          )}

          {/* Hero Status Pill */}
          {isEditing ? (
            <div className="inline-field-wrap">
              <label className="inline-field-label">Status Badge:</label>
              <input
                type="text"
                className="inline-input"
                value={settings.heroBadge || ''}
                onChange={(e) =>
                  updatePortfolioData((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, heroBadge: e.target.value },
                  }))
                }
                placeholder="e.g. Open to Software Engineering Opportunities"
              />
            </div>
          ) : (
            settings.heroBadge && (
              <motion.div
                className="hero-status-pill"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1, duration: 0.4 }}
              >
                <span className="status-pulse" aria-hidden="true" />
                <span>{settings.heroBadge}</span>
              </motion.div>
            )
          )}

          {/* Main Hero Title */}
          {isEditing ? (
            <div className="inline-field-wrap" style={{ marginTop: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10 }}>
                <div>
                  <label className="inline-field-label">Greeting:</label>
                  <input
                    type="text"
                    className="inline-input"
                    value={settings.heroGreeting || "Hi, I'm"}
                    onChange={(e) =>
                      updatePortfolioData((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, heroGreeting: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="inline-field-label">Full Name:</label>
                  <input
                    type="text"
                    className="inline-input font-bold"
                    value={profile.name || ''}
                    onChange={(e) =>
                      updatePortfolioData((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, name: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          ) : (
            <h1 className="hero-title">
              {settings.heroGreeting || "Hi, I'm"}{' '}
              <span className="hero-name-accent">{profile.name}</span>
            </h1>
          )}

          {/* Typing Role Line */}
          {isEditing ? (
            <div className="inline-field-wrap" style={{ marginTop: 8 }}>
              <label className="inline-field-label">
                Typing Titles (comma-separated):
              </label>
              <input
                type="text"
                className="inline-input"
                value={(settings.typingTitles || []).join(', ')}
                onChange={(e) => {
                  const titles = e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  updatePortfolioData((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, typingTitles: titles },
                  }));
                }}
              />
            </div>
          ) : (
            <div className="hero-role-line" aria-live="polite">
              <span style={{ color: 'var(--text-muted)' }}>&gt;</span>
              <span>{typedRole}</span>
              <span className="typing-cursor" aria-hidden="true" />
            </div>
          )}

          {/* Hero Intro */}
          {isEditing ? (
            <div className="inline-field-wrap" style={{ marginTop: 10 }}>
              <label className="inline-field-label">Introduction Summary:</label>
              <textarea
                className="inline-textarea"
                rows={3}
                value={settings.heroIntro || ''}
                onChange={(e) =>
                  updatePortfolioData((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, heroIntro: e.target.value },
                  }))
                }
              />
            </div>
          ) : (
            <p className="hero-intro">{settings.heroIntro}</p>
          )}

          {/* Meta Information Row */}
          {isEditing ? (
            <div className="inline-field-wrap" style={{ marginTop: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="inline-field-label">Education Headline:</label>
                  <input
                    type="text"
                    className="inline-input"
                    value={profile.educationSummary || ''}
                    onChange={(e) =>
                      updatePortfolioData((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, educationSummary: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="inline-field-label">Location:</label>
                  <input
                    type="text"
                    className="inline-input"
                    value={profile.location || ''}
                    onChange={(e) =>
                      updatePortfolioData((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, location: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          ) : (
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
          )}

          <div className="hero-actions">
            <motion.a
              href="#projects"
              className="btn btn-primary"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <span>View My Projects</span>
              <ArrowRight size={17} />
            </motion.a>

            <motion.a
              href="#contact"
              className="btn btn-ghost"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Mail size={17} />
              <span>Contact Me</span>
            </motion.a>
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
              <a href="#contact" className="social-pill" title="Configure LinkedIn URL">
                <Linkedin size={17} />
                <span>LinkedIn: {profile.linkedinName || profile.name}</span>
              </a>
            )}
          </div>
        </motion.div>

        {/* Right Hero Visual: Profile Image, Name, and Address */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={`profile-showcase ${isEditing ? 'editing-frame' : ''}`}>
            {/* Avatar Showcase with Orbiting Moving Animation */}
            <div className="profile-avatar-center-wrap">
              <div className="profile-avatar-orbit-stage">
                <div className="profile-avatar-aura" aria-hidden="true" />
                <div className="profile-avatar-orbit-dashed" aria-hidden="true">
                  <span className="orbit-dot orbit-dot-primary" />
                  <span className="orbit-dot orbit-dot-secondary" />
                </div>

                <div className="profile-avatar-ring">
                  <div className="profile-avatar-spin-border" aria-hidden="true" />
                  <div className="profile-avatar-inner">
                    {profileImageUrl ? (
                      <img
                        src={profileImageUrl}
                        alt={`${profile.name} — Profile`}
                        className="profile-avatar-img"
                      />
                    ) : (
                      <div className="profile-monogram-art">
                        <div className="monogram-letters" aria-hidden="true">
                          {getInitials(profile.name)}
                        </div>
                        <div className="monogram-code-sub">&lt;dev /&gt;</div>
                      </div>
                    )}

                    {/* Photo Upload & Delete Overlay — Only visible in Edit Mode */}
                    {isEditing && (
                      <div className="avatar-hover-overlay always-visible">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="btn-upload-pill"
                          title="Upload/change profile photo"
                        >
                          <Camera size={13} />
                          <span>{uploading ? '...' : 'Photo'}</span>
                        </button>

                        {profileImageUrl && (
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            disabled={uploading}
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger)', padding: 4 }}
                            title="Restore default placeholder"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                style={{ display: 'none' }}
                onChange={handlePhotoSelect}
              />
            </div>

            {/* Identity Info: Name and Address Only */}
            <div className="profile-card-body">
              <h3 className="profile-card-name">{profile.name}</h3>
              <div className="profile-card-meta-line profile-card-address">
                <MapPin size={16} color="var(--accent-light)" style={{ flexShrink: 0 }} />
                <span>
                  {profile.fullAddress ||
                    profile.location ||
                    'Jami, Vizianagaram, Andhra Pradesh – 535250'}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
