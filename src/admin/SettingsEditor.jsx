import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  KeyRound,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { changePasscode } from '../services/auth';
import { downloadPortfolioJson, validatePortfolioImport } from '../services/storage';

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
  const { data, updateSection, updateFullData, resetToDefaults, showToast } = usePortfolio();
  const [draft, setDraft] = useState(() => ({
    ...data.settings,
    typingText: (data.settings.typingTitles || []).join('\n'),
  }));

  const [passForm, setPassForm] = useState({ current: '', next: '', confirm: '' });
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

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const typingTitles = draft.typingText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const nextSettings = {
      siteTitle: draft.siteTitle.trim() || 'RAMESH.DEV | Dasari Ramesh — Full Stack Developer',
      logoText: draft.logoText.trim() || 'RAMESH.DEV',
      heroBadge: draft.heroBadge.trim(),
      heroGreeting: draft.heroGreeting.trim() || "Hi, I'm",
      heroIntro: draft.heroIntro.trim(),
      typingTitles: typingTitles.length > 0 ? typingTitles : ['Full Stack Developer'],
      sectionVisibility: draft.sectionVisibility,
    };

    const res = updateSection('settings', nextSettings);
    if (res.ok) {
      showToast('Website settings saved.', 'success');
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
      const res = updateFullData(validation.data);
      if (res.ok) {
        showToast('Portfolio backup imported and applied successfully.', 'success');
      } else {
        showToast(res.error || 'Could not save imported data.', 'error');
      }
    } catch {
      showToast('Failed to read the selected JSON file.', 'error');
    }
  };

  const handleRestoreDefaults = async () => {
    await resetToDefaults({ clearMedia: true });
    setConfirmReset(false);
    showToast('Portfolio restored to default resume data.', 'info');
  };

  const handleChangePasscode = async (e) => {
    e.preventDefault();
    if (passForm.next.trim().length < 4) {
      showToast('New passcode must be at least 4 characters.', 'error');
      return;
    }
    if (passForm.next !== passForm.confirm) {
      showToast('New passcode and confirmation do not match.', 'error');
      return;
    }
    const res = await changePasscode(passForm.current, passForm.next);
    if (res.ok) {
      setPassForm({ current: '', next: '', confirm: '' });
      showToast('Local dashboard passcode updated.', 'success');
    } else {
      showToast(res.error || 'Could not update passcode.', 'error');
    }
  };

  return (
    <div>
      {/* Website Identity & Hero Settings */}
      <form onSubmit={handleSaveSettings} className="card admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Website Identity, Hero &amp; Section Visibility</h2>
          <div className="admin-action-row">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('profile')}
            >
              Change Profile Image
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('projects')}
            >
              Change Project Order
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
              <label htmlFor="set-badge" className="field-label">Hero Status Badge (leave blank to hide)</label>
              <input
                id="set-badge"
                className="field-input"
                value={draft.heroBadge}
                onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="set-intro" className="field-label">Hero Short Introduction</label>
            <textarea
              id="set-intro"
              className="field-textarea"
              style={{ minHeight: 82 }}
              value={draft.heroIntro}
              onChange={(e) => setDraft({ ...draft, heroIntro: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="set-typing" className="field-label">
              Animated Typing Titles (one title per line)
            </label>
            <textarea
              id="set-typing"
              className="field-textarea"
              style={{ minHeight: 100 }}
              value={draft.typingText}
              onChange={(e) => setDraft({ ...draft, typingText: e.target.value })}
            />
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
            <span>Save Changes</span>
          </button>
        </div>
      </form>

      {/* Export / Import / Restore Defaults */}
      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Backup, Import &amp; Restore Defaults</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Export your text &amp; structured portfolio data as JSON, import a validated backup, or reset everything back to defaults.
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

      {/* Change Local Dashboard Passcode */}
      <form onSubmit={handleChangePasscode} className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Change Local Dashboard Passcode</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Stored as a SHA-256 hash in this browser&apos;s LocalStorage (personal convenience only, not server-side security).
            </p>
          </div>
        </div>

        <div className="admin-two-col" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="field-group">
            <label htmlFor="pass-cur" className="field-label">Current Passcode</label>
            <input
              id="pass-cur"
              type="password"
              required
              className="field-input"
              value={passForm.current}
              onChange={(e) => setPassForm({ ...passForm, current: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="pass-new" className="field-label">New Passcode</label>
            <input
              id="pass-new"
              type="password"
              required
              minLength={4}
              className="field-input"
              value={passForm.next}
              onChange={(e) => setPassForm({ ...passForm, next: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label htmlFor="pass-conf" className="field-label">Confirm New Passcode</label>
            <input
              id="pass-conf"
              type="password"
              required
              minLength={4}
              className="field-input"
              value={passForm.confirm}
              onChange={(e) => setPassForm({ ...passForm, confirm: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-save-bar" style={{ justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-secondary">
            <KeyRound size={16} />
            <span>Update Local Passcode</span>
          </button>
        </div>
      </form>
    </div>
  );
}
