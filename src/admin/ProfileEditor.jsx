import { useEffect, useRef, useState } from 'react';
import { Camera, Check, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { uploadProfilePhoto, removeProfilePhoto } from '../services/api';
import { validateImageFile } from '../services/imageUtils';

export default function ProfileEditor() {
  const { data, updateSection, showToast } = usePortfolio();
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

  const currentPhotoUrl = draft.profileImageUrl || draft.imageUrl || null;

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
      const reader = new FileReader();
      const base64Promise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
      });
      reader.readAsDataURL(pendingFile);
      const base64Data = await base64Promise;

      const uploadRes = await uploadProfilePhoto({
        imageBase64: base64Data,
        mimeType: pendingFile.type,
        filename: pendingFile.name,
      });

      if (!uploadRes.ok) {
        showToast(uploadRes.error || 'Photo upload failed', 'error');
        return;
      }

      const updatedProfile = {
        ...data.profile,
        profileImageUrl: uploadRes.url,
      };

      const saveRes = await updateSection('profile', updatedProfile);
      if (saveRes.ok) {
        const oldPhotoUrl = currentPhotoUrl;
        setDraft((prev) => ({ ...prev, profileImageUrl: uploadRes.url }));
        if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
        setPendingFile(null);
        setPendingPreviewUrl(null);
        const cleanup = oldPhotoUrl
          ? await removeProfilePhoto(oldPhotoUrl)
          : { ok: true };
        showToast(
          cleanup.ok
            ? 'Profile image stored durably in Vercel Blob.'
            : 'New profile image saved, but the previous file could not be deleted.',
          cleanup.ok ? 'success' : 'error'
        );
      } else {
        await removeProfilePhoto(uploadRes.url);
      }
    } catch (err) {
      showToast(`Upload failed: ${err.message}`, 'error');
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
    if (!window.confirm('Remove the current profile photo?')) return;
    const updatedProfile = {
      ...data.profile,
      profileImageUrl: '',
      imageUrl: '',
    };
    const oldPhotoUrl = currentPhotoUrl;
    const res = await updateSection('profile', updatedProfile);
    if (res.ok) {
      setDraft((prev) => ({ ...prev, profileImageUrl: '', imageUrl: '' }));
      if (oldPhotoUrl) {
        const removal = await removeProfilePhoto(oldPhotoUrl);
        showToast(
          removal.ok
            ? 'Profile image removed. Monogram placeholder restored.'
            : 'Profile image was removed from the portfolio, but its stored file could not be deleted.',
          removal.ok ? 'info' : 'error'
        );
      } else {
        showToast('Profile image removed. Monogram placeholder restored.', 'info');
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const paragraphs = draft.aboutText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const nextProfile = {
      ...data.profile,
      name: draft.name.trim() || 'Dasari Ramesh',
      title: draft.title.trim() || 'Computer Engineering Diploma Student',
      educationSummary: draft.educationSummary.trim(),
      location: draft.location.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      showPhone: Boolean(draft.showPhone),
      githubUrl: draft.githubUrl.trim(),
      githubUsername: draft.githubUsername.trim(),
      linkedinName: draft.linkedinName.trim(),
      linkedinUrl: draft.linkedinUrl.trim(),
      careerObjective: draft.careerObjective.trim(),
      aboutParagraphs: paragraphs.length > 0 ? paragraphs : data.profile.aboutParagraphs,
      profileImageUrl: draft.profileImageUrl || '',
    };

    const res = await updateSection('profile', nextProfile);
    if (res.ok) {
      showToast('Profile & contact information saved.', 'success');
    } else {
      showToast(res.error || 'Could not save profile.', 'error');
    }
  };

  const handleCancel = () => {
    setDraft({
      ...data.profile,
      aboutText: (data.profile.aboutParagraphs || []).join('\n\n'),
    });
    showToast('Unsaved edits reverted.', 'info');
  };

  return (
    <div>
      {/* Durable Profile Image Section */}
      <div className="card admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2 className="admin-panel-title">Profile Photo</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Upload JPG, PNG, or WebP photo (max 3 MB). Stored durably in server object storage.
            </p>
          </div>
        </div>

        <div className="avatar-preview-row">
          <div className="avatar-preview-thumb">
            {pendingPreviewUrl ? (
              <img src={pendingPreviewUrl} alt="Pending upload preview" />
            ) : currentPhotoUrl ? (
              <img src={currentPhotoUrl} alt="Active profile" />
            ) : (
              <Camera size={28} color="var(--text-muted)" />
            )}
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleSelectPhoto}
              style={{ display: 'none' }}
            />

            {pendingPreviewUrl ? (
              <div>
                <p style={{ margin: '0 0 10px', fontSize: '0.88rem', color: 'var(--accent-soft)' }}>
                  Selected: <strong>{pendingFile?.name}</strong>. Click Save Photo to upload to durable storage.
                </p>
                <div className="admin-action-row">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={uploadingPhoto}
                    onClick={handleConfirmPhotoUpload}
                  >
                    <Check size={15} />
                    <span>{uploadingPhoto ? 'Uploading to storage...' : 'Save Photo'}</span>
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
                  <span>{currentPhotoUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                </button>
                {currentPhotoUrl && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleRemovePhoto}
                  >
                    <Trash2 size={15} />
                    <span>Remove Photo</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile & Contact Details Form */}
      <form onSubmit={handleSave} className="card admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Personal Details &amp; Contact</h2>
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
              <label htmlFor="prof-edu" className="field-label">Hero Education Summary</label>
              <input
                id="prof-edu"
                className="field-input"
                value={draft.educationSummary}
                onChange={(e) => setDraft({ ...draft, educationSummary: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-loc" className="field-label">Location</label>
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
              style={{ minHeight: 80 }}
              value={draft.careerObjective}
              onChange={(e) => setDraft({ ...draft, careerObjective: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="prof-about" className="field-label">
              About Me Paragraphs (separated by a blank line)
            </label>
            <textarea
              id="prof-about"
              className="field-textarea"
              style={{ minHeight: 140 }}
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
                Turn off to keep phone number private from public visitors.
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
                value={draft.githubUrl}
                onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label htmlFor="prof-gh-user" className="field-label">GitHub Username</label>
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
              <label htmlFor="prof-li-url" className="field-label">LinkedIn Profile URL</label>
              <input
                id="prof-li-url"
                type="url"
                className="field-input"
                placeholder="https://www.linkedin.com/in/..."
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
