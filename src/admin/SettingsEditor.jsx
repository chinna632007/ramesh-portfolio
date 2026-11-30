import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  HardDrive,
  Info,
  Lock,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { downloadPortfolioJson, validatePortfolioImport } from '../services/storage';
import { defaultPortfolioData } from '../data/defaultPortfolioData';
import { THEME_LIST } from '../data/themePresets';

const SECTION_LABELS = [
  { key: 'about', label: 'About Me' },
  { key: 'skills', label: 'Technical Skills' },
  { key: 'projects', label: 'Featured Projects' },
  { key: 'experience', label: 'Internship Experience' },
  { key: 'education', label: 'Education' },
  { key: 'certifications', label: 'Certifications & Achievements' },
  { key: 'resume', label: 'Resume & ATS Info' },
  { key: 'contact', label: 'Contact Section' },
];

export default function SettingsEditor({ onNavigate }) {
  const { data, systemStatus, updateSection, updateFullData, showToast } = usePortfolio();
  const [draft, setDraft] = useState(() => ({
    ...data.settings,
    typingText: (data.settings.typingTitles || []).join('\n'),
  }));

  const [confirmReset, setConfirmReset] = useState(false);
  const importInputRef = useRef(null);

  useEffect(() => {
    setDraft({
      ...data.settings,
      typingText: (data.settings.typingTitles || []).join('\n'),
    });
  }, [data.settings]);

  const toggleSection = (key) => {
    setDraft((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: prev.sectionVisibility[key] === false,
      },
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const typingTitles = draft.typingText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const nextSettings = {
      siteTitle: draft.siteTitle.trim() || 'RAMESH.DEV | Dasari Ramesh — Software Developer',
      logoText: draft.logoText.trim() || 'RAMESH.DEV',
      heroBadge: draft.heroBadge.trim(),
      heroGreeting: draft.heroGreeting.trim() || "Hi, I'm",
      heroIntro: draft.heroIntro.trim(),
      typingTitles: typingTitles.length > 0 ? typingTitles : ['Aspiring Software Developer'],
      accentColor: draft.accentColor || 'violet',
      enableParticles: draft.enableParticles !== false,
      sectionVisibility: draft.sectionVisibility,
    };

    const res = await updateSection('settings', nextSettings);
    if (res.ok) {
      showToast('Website settings saved to database.', 'success');
    } else {
      showToast(res.error || 'Could not save settings.', 'error');
    }
  };

  const handleCancel = () => {
    setDraft({
      ...data.settings,
      typingText: (data.settings.typingTitles || []).join('\n'),
    });
    showToast('Unsaved settings discarded.', 'info');
  };

  const handleExport = () => {
    downloadPortfolioJson(data);
    showToast('Portfolio JSON backup downloaded.', 'success');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const validation = validatePortfolioImport(text);
      if (!validation.valid) {
        showToast(validation.error, 'error');
        return;
      }
      const res = await updateFullData(validation.data);
      if (res.ok) {
        showToast('Portfolio backup imported and persisted to database.', 'success');
      } else {
        showToast(res.error || 'Could not save imported data.', 'error');
      }
    } catch {
      showToast('Failed to parse backup JSON file.', 'error');
    }
  };

  const handleRestoreDefaults = async () => {
    const fresh = JSON.parse(JSON.stringify(defaultPortfolioData));
    const res = await updateFullData(fresh);
    if (!res.ok) return;
    setConfirmReset(false);
    showToast('Portfolio restored to the resume-based defaults.', 'info');
  };

  return (
    <div>
      {/* Website Identity & Hero Settings */}
      <form onSubmit={handleSaveSettings} className="card admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Website Identity, Hero &amp; Visibility</h2>
          <div className="admin-action-row">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('profile')}
            >
              Edit Profile Photo
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('projects')}
            >
              Reorder Projects
            </button>
          </div>
        </div>

        <div className="form-grid">
          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="set-title" className="field-label">Browser Page Title</label>
              <input
                id="set-title"
                className="field-input"
                value={draft.siteTitle}
                onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="set-logo" className="field-label">Navbar &amp; Footer Logo Text</label>
              <input
                id="set-logo"
                className="field-input"
                value={draft.logoText}
                onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="set-greeting" className="field-label">Hero Greeting</label>
              <input
                id="set-greeting"
                className="field-input"
                value={draft.heroGreeting}
                onChange={(e) => setDraft({ ...draft, heroGreeting: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="set-badge" className="field-label">Hero Status Badge</label>
              <input
                id="set-badge"
                className="field-input"
                value={draft.heroBadge}
                onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="set-intro" className="field-label">Hero Introduction</label>
            <textarea
              id="set-intro"
              className="field-textarea"
              style={{ minHeight: 80 }}
              value={draft.heroIntro}
              onChange={(e) => setDraft({ ...draft, heroIntro: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="set-typing" className="field-label">
              Animated Typing Titles (one per line)
            </label>
            <textarea
              id="set-typing"
              className="field-textarea"
              style={{ minHeight: 96 }}
              value={draft.typingText}
              onChange={(e) => setDraft({ ...draft, typingText: e.target.value })}
            />
          </div>

          {/* Theme & Motion Customization Options */}
          <div className="field-group">
            <div className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Palette size={16} color="var(--accent-light)" />
              <span>Default Theme Accent Color</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
              {THEME_LIST.map((theme) => {
                const isSelected = (draft.accentColor || 'violet') === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, accentColor: theme.id })}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--accent-bg)' : 'var(--bg-elevated)',
                      border: `1.5px solid ${isSelected ? 'var(--accent)' : 'var(--border-subtle)'}`,
                      color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: theme.accent,
                        boxShadow: isSelected ? `0 0 10px ${theme.accent}` : 'none',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: '0.86rem', fontWeight: isSelected ? 600 : 400 }}>{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-group">
            <div className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <Sparkles size={16} color="var(--accent-light)" />
              <span>Background Particle Motion</span>
            </div>
            <div className="toggle-row" style={{ background: 'var(--bg-elevated)', padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <div>
                <span style={{ fontSize: '0.9rem', fontWeight: 500, display: 'block' }}>Enable Floating Constellation Canvas</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Interactive 2D drifting particles connected by glowing lines</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.enableParticles !== false}
                data-checked={draft.enableParticles !== false ? 'true' : 'false'}
                className="toggle-switch"
                onClick={() => setDraft({ ...draft, enableParticles: draft.enableParticles === false })}
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </div>

          <div>
            <div className="field-label" style={{ marginBottom: 10 }}>
              Section Visibility
            </div>
            <div className="admin-two-col">
              {SECTION_LABELS.map((sec) => {
                const isVisible = draft.sectionVisibility?.[sec.key] !== false;
                return (
                  <div key={sec.key} className="toggle-row">
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{sec.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isVisible}
                      data-checked={isVisible ? 'true' : 'false'}
                      className="toggle-switch"
                      onClick={() => toggleSection(sec.key)}
                    >
                      <span className="toggle-knob" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="admin-save-bar">
          <button type="button" className="btn btn-ghost" onClick={handleCancel}>
            <RotateCcw size={16} />
            <span>Cancel Changes</span>
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      {/* Database & Vercel Environment Configuration Status */}
      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Production Persistence &amp; Environment Setup</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Environment variable requirements for Vercel deployment.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="admin-alert admin-alert-info">
            <Database size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>MongoDB Atlas Database (<code>MONGODB_URI</code>):</strong>
              <div style={{ marginTop: 4, fontSize: '0.84rem' }}>
                {systemStatus?.dbConnected ? (
                  <span style={{ color: 'var(--success)' }}>Connected and storing portfolio documents in MongoDB.</span>
                ) : (
                  <span>Using seed content only; edits cannot be saved until <code>MONGODB_URI</code> is configured in the server environment.</span>
                )}
              </div>
            </div>
          </div>

          <div className="admin-alert admin-alert-info">
            <HardDrive size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Vercel Blob Durable Storage (<code>BLOB_READ_WRITE_TOKEN</code>):</strong>
              <div style={{ marginTop: 4, fontSize: '0.84rem' }}>
                {systemStatus?.blobConfigured ? (
                  <span style={{ color: 'var(--success)' }}>Vercel Blob token configured for edge CDN image delivery.</span>
                ) : (
                  <span>Vercel Blob token not detected. Uploads are disabled until a Blob store is connected and <code>BLOB_READ_WRITE_TOKEN</code> is configured.</span>
                )}
              </div>
            </div>
          </div>

          <div className="admin-alert admin-alert-info">
            <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Owner Security (<code>SESSION_SECRET</code> &amp; <code>OWNER_PASSWORD_HASH</code>):</strong>
              <div style={{ marginTop: 4, fontSize: '0.84rem' }}>
                Session cookies are signed with HMAC-SHA256 and verified strictly on the server. Never commit your secrets to Git.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Backup, Import & Restore Defaults */}
      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Backup, Import &amp; Restore Defaults</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Export JSON backup, import verified JSON data, or reset to initial defaults.
            </p>
          </div>
        </div>

        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          style={{ display: 'none' }}
        />

        <div className="admin-action-row">
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={16} />
            <span>Export Portfolio Data (JSON)</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => importInputRef.current?.click()}
          >
            <Upload size={16} />
            <span>Import Portfolio Data</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={16} />
              <span>Restore Defaults</span>
            </button>
          ) : (
            <div className="admin-action-row">
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleRestoreDefaults}
              >
                <AlertTriangle size={15} />
                <span>Confirm Full Reset</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
