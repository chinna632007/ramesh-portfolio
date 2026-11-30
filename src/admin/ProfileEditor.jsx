import { useEffect, useRef, useState } from 'react';
import { Camera, Check, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { compressImageFile, validateImageFile } from '../services/imageUtils';
import { sanitizeUrl } from '../services/storage';

const PROFILE_IMAGE_KEY = 'profile-avatar';

export default function ProfileEditor() {
  const { data, mediaMap, updateSection, uploadMedia, removeMedia, showToast } = usePortfolio();
  const [draft, setDraft] = useState(() => ({
    ...data.profile,
    aboutText: (data.profile.aboutParagraphs || []).join('\n\n'),
  }));
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setDraft({
      ...data.profile,
      aboutText: (data.profile.aboutParagraphs || []).join('\n\n'),
    });
  }, [data.profile]);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    };
  }, [pendingPreviewUrl]);

  const savedAvatarUrl = data.profile.profileImageId
    ? mediaMap[data.profile.profileImageId]?.url
    : null;

  const handleSelectPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
  };

  const handleConfirmPhotoUpload = async () => {
    if (!pendingFile) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(pendingFile, { maxDimension: 640, quality: 0.85 });
      await uploadMedia(PROFILE_IMAGE_KEY, compressed, {
        name: pendingFile.name,
        type: compressed.type || pendingFile.type,
      });
      const updatedProfile = { ...data.profile, profileImageId: PROFILE_IMAGE_KEY };
      updateSection('profile', updatedProfile);
      setDraft((prev) => ({ ...prev, profileImageId: PROFILE_IMAGE_KEY }));
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
      setPendingFile(null);
      setPendingPreviewUrl(null);
      showToast('Profile image saved to browser storage.', 'success');
    } catch {
      showToast('Failed to save profile image.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCancelPhotoPreview = () => {
    if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    setPendingFile(null);
    setPendingPreviewUrl(null);
  };

  const handleRemovePhoto = async () => {
    await removeMedia(PROFILE_IMAGE_KEY);
    const updatedProfile = { ...data.profile, profileImageId: null };
    updateSection('profile', updatedProfile);
    setDraft((prev) => ({ ...prev, profileImageId: null }));
    showToast('Profile image removed. Placeholder restored.', 'info');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const paragraphs = draft.aboutText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const nextProfile = {
      name: draft.name.trim() || 'Dasari Ramesh',
      title: draft.title.trim() || 'Full Stack Developer',
      educationSummary: draft.educationSummary.trim(),
      location: draft.location.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      showPhone: Boolean(draft.showPhone),
      githubUrl: sanitizeUrl(draft.githubUrl),
      githubUsername: draft.githubUsername.trim(),
      linkedinName: draft.linkedinName.trim(),
      linkedinUrl: sanitizeUrl(draft.linkedinUrl),
      careerObjective: draft.careerObjective.trim(),
      aboutParagraphs: paragraphs.length > 0 ? paragraphs : data.profile.aboutParagraphs,
      profileImageId: data.profile.profileImageId,
    };

    const res = updateSection('profile', nextProfile);
    if (res.ok) {
      showToast('Profile & contact details saved.', 'success');
    } else {
      showToast(res.error || 'Could not save profile.', 'error');
    }
  };

  const handleCancel = () => {
    setDraft({
      ...data.profile,
      aboutText: (data.profile.aboutParagraphs || []).join('\n\n'),
    });
    showToast('Unsaved profile edits discarded.', 'info');
  };

  return (
    <div>
      {/* Profile Image Upload Card */}
      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Profile Image</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Upload a JPG, PNG, or WebP photo (max 10 MB). Images are compressed automatically and saved in IndexedDB.
            </p>
          </div>
        </div>

        <div className="avatar-preview-row">
          <div className="avatar-preview-thumb">
            {pendingPreviewUrl ? (
              <img src={pendingPreviewUrl} alt="Pending profile preview" />
            ) : savedAvatarUrl ? (
              <img src={savedAvatarUrl} alt="Current profile" />
            ) : (
              <Camera size={28} color="var(--text-muted)" />
            )}
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleSelectPhoto}
              style={{ display: 'none' }}
            />

            {pendingPreviewUrl ? (
              <div>
                <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: 'var(--accent-soft)' }}>
                  Preview ready ({pendingFile?.name}). Click Save Photo to apply it to your portfolio.
                </p>
                <div className="admin-action-row">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={uploadingPhoto}
                    onClick={handleConfirmPhotoUpload}
                  >
                    <Check size={15} />
                    <span>{uploadingPhoto ? 'Saving...' : 'Save Photo'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleCancelPhotoPreview}
                  >
                    Cancel Preview
                  </button>
                </div>
              </div>
            ) : (
              <div className="admin-action-row">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />
                  <span>{savedAvatarUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                </button>
                {savedAvatarUrl && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleRemovePhoto}
                  >
                    <Trash2 size={15} />
                    <span>Remove &amp; Restore Placeholder</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile & Contact Form */}
      <form onSubmit={handleSave} className="card admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Personal &amp; Contact Information</h2>
        </div>

        <div className="form-grid">
          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="prof-name" className="field-label">Full Name</label>
              <input
                id="prof-name"
                className="field-input"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-title" className="field-label">Professional Title</label>
              <input
                id="prof-title"
                className="field-input"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="prof-edu" className="field-label">Hero Education Line</label>
              <input
                id="prof-edu"
                className="field-input"
                value={draft.educationSummary}
                onChange={(e) => setDraft({ ...draft, educationSummary: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-loc" className="field-label">Location (City/State — avoid full street address)</label>
              <input
                id="prof-loc"
                className="field-input"
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="prof-objective" className="field-label">Career Objective</label>
            <textarea
              id="prof-objective"
              className="field-textarea"
              style={{ minHeight: 82 }}
              value={draft.careerObjective}
              onChange={(e) => setDraft({ ...draft, careerObjective: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="prof-about" className="field-label">
              About Me Paragraphs (separate paragraphs with a blank line)
            </label>
            <textarea
              id="prof-about"
              className="field-textarea"
              style={{ minHeight: 150 }}
              value={draft.aboutText}
              onChange={(e) => setDraft({ ...draft, aboutText: e.target.value })}
            />
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="prof-email" className="field-label">Email Address</label>
              <input
                id="prof-email"
                type="email"
                className="field-input"
                required
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-phone" className="field-label">Phone Number</label>
              <input
                id="prof-phone"
                className="field-input"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="toggle-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Display Phone Number Publicly</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Turn off to hide your phone number in the Contact section.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.showPhone}
              data-checked={draft.showPhone ? 'true' : 'false'}
              className="toggle-switch"
              onClick={() => setDraft({ ...draft, showPhone: !draft.showPhone })}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="prof-github" className="field-label">GitHub Profile URL</label>
              <input
                id="prof-github"
                type="url"
                className="field-input"
                placeholder="https://github.com/chinna632007"
                value={draft.githubUrl}
                onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-gh-user" className="field-label">GitHub Username Label</label>
              <input
                id="prof-gh-user"
                className="field-input"
                value={draft.githubUsername}
                onChange={(e) => setDraft({ ...draft, githubUsername: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-two-col">
            <div className="field-group">
              <label htmlFor="prof-li-name" className="field-label">LinkedIn Display Name</label>
              <input
                id="prof-li-name"
                className="field-input"
                value={draft.linkedinName}
                onChange={(e) => setDraft({ ...draft, linkedinName: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-li-url" className="field-label">LinkedIn Profile URL (optional)</label>
              <input
                id="prof-li-url"
                type="url"
                className="field-input"
                placeholder="https://www.linkedin.com/in/your-profile"
                value={draft.linkedinUrl}
                onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
              />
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
    </div>
  );
}
