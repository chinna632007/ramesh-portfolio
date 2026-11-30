import { useEffect, useState } from 'react';
import { ExternalLink, FileCheck2, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { uploadProfilePhoto, removeProfilePhoto } from '../services/api';
import { validateCertificateFile } from '../services/imageUtils';

export default function CertificationsEditor() {
  const { data, updateSection, showToast } = usePortfolio();
  const [certs, setCerts] = useState(() => data.certifications || []);
  const [uploadingIndex, setUploadingIndex] = useState(null);

  useEffect(() => {
    setCerts(data.certifications || []);
  }, [data.certifications]);

  const updateCert = (index, field, value) => {
    setCerts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAdd = () => {
    setCerts((prev) => [
      ...prev,
      {
        id: `cert-${Date.now()}`,
        title: '',
        description: '',
        fileUrl: '',
        fileName: '',
        fileType: '',
        published: true,
      },
    ]);
  };

  const handleDelete = async (index) => {
    const target = certs[index];
    if (!window.confirm(`Delete "${target?.title || 'this certification'}"? Save Changes to apply it.`)) {
      return;
    }
    setCerts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFileUpload = async (index, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const check = validateCertificateFile(file);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }

    setUploadingIndex(index);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const uploadRes = await uploadProfilePhoto({
        imageBase64: base64Data,
        mimeType: file.type || 'application/pdf',
        filename: file.name,
      });

      if (!uploadRes.ok) {
        showToast(uploadRes.error || 'Upload failed.', 'error');
        return;
      }

      const nextCerts = certs.map((item, idx) =>
        idx === index
          ? {
              ...item,
              fileUrl: uploadRes.url,
              fileName: file.name,
              fileType: file.type,
            }
          : item
      );
      setCerts(nextCerts);
      const saveRes = await updateSection('certifications', nextCerts);
      if (!saveRes.ok) {
        await removeProfilePhoto(uploadRes.url);
        return;
      }
      const previousUrl = certs[index]?.fileUrl;
      const cleanup = previousUrl
        ? await removeProfilePhoto(previousUrl)
        : { ok: true };
      showToast(
        cleanup.ok
          ? `Attached "${file.name}" to certificate.`
          : `Attached "${file.name}", but the previous file could not be deleted.`,
        cleanup.ok ? 'success' : 'error'
      );
    } catch (err) {
      showToast(`Upload failed: ${err.message}`, 'error');
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleRemoveFile = async (index) => {
    const cert = certs[index];
    if (!cert?.fileUrl) return;
    if (!window.confirm(`Remove the attachment for "${cert.title || 'this certification'}"?`)) {
      return;
    }

    const nextCerts = certs.map((item, idx) =>
      idx === index ? { ...item, fileUrl: '', fileName: '', fileType: '' } : item
    );
    setCerts(nextCerts);
    const saveRes = await updateSection('certifications', nextCerts);
    if (saveRes.ok) {
      const removal = await removeProfilePhoto(cert.fileUrl);
      showToast(
        removal.ok
          ? 'Certificate attachment removed.'
          : 'Attachment removed from the portfolio, but its stored file could not be deleted.',
        removal.ok ? 'info' : 'error'
      );
    }
  };

  const handleSave = async () => {
    const previousFileUrls = new Set(
      (data.certifications || []).map((cert) => cert.fileUrl).filter(Boolean)
    );
    const cleaned = certs
      .map((c) => ({
        ...c,
        title: c.title.trim(),
        description: c.description.trim(),
        fileUrl: (c.fileUrl || '').trim(),
      }))
      .filter((c) => c.title || c.description);

    const res = await updateSection('certifications', cleaned);
    if (res.ok) {
      const nextFileUrls = new Set(cleaned.map((cert) => cert.fileUrl).filter(Boolean));
      const cleanupResults = await Promise.all(
        [...previousFileUrls]
          .filter((url) => !nextFileUrls.has(url))
          .map((url) => removeProfilePhoto(url))
      );
      showToast(
        cleanupResults.every((result) => result.ok)
          ? 'Certifications & achievements saved to database.'
          : 'Certifications saved, but one or more old files could not be deleted.',
        cleanupResults.every((result) => result.ok) ? 'success' : 'error'
      );
    } else {
      showToast(res.error || 'Could not save certifications.', 'error');
    }
  };

  const handleCancel = () => {
    setCerts(data.certifications || []);
    showToast('Unsaved certification edits discarded.', 'info');
  };

  return (
    <div className="card admin-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Certifications &amp; Achievements ({certs.length})</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Manage achievements and optionally upload certificate images or PDFs to durable storage.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd}>
          <Plus size={15} />
          <span>Add Certification</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {certs.map((cert, index) => {
          const hasFile = Boolean(cert.fileUrl);
          const isUploading = uploadingIndex === index;

          return (
            <div
              key={cert.id}
              style={{
                padding: 20,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: 'var(--accent-soft)' }}>Certificate #{index + 1}</strong>
                <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={cert.published !== false}
                    onChange={(e) => updateCert(index, 'published', e.target.checked)}
                  />
                  Published
                </label>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(index)}
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>

              <div className="field-group">
                <label className="field-label">Title</label>
                <input
                  className="field-input"
                  value={cert.title}
                  onChange={(e) => updateCert(index, 'title', e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Description</label>
                <textarea
                  className="field-textarea"
                  style={{ minHeight: 76 }}
                  value={cert.description}
                  onChange={(e) => updateCert(index, 'description', e.target.value)}
                />
              </div>

              <div className="admin-action-row">
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                  <Upload size={14} />
                  <span>{isUploading ? 'Uploading...' : hasFile ? 'Replace File' : 'Upload Image / PDF'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => handleFileUpload(index, e)}
                    disabled={isUploading}
                    style={{ display: 'none' }}
                  />
                </label>

                {hasFile && (
                  <>
                    <span className="badge badge-success">
                      <FileCheck2 size={13} />
                      <span>{cert.fileName || 'Attached'}</span>
                    </span>
                    <a
                      href={cert.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                    >
                      <ExternalLink size={14} />
                      <span>Preview</span>
                    </a>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleRemoveFile(index)}
                    >
                      <Trash2 size={14} />
                      <span>Remove File</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="admin-save-bar">
        <button type="button" className="btn btn-ghost" onClick={handleCancel}>
          <RotateCcw size={16} />
          <span>Cancel Changes</span>
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          <Save size={16} />
          <span>Save Changes</span>
        </button>
      </div>
    </div>
  );
}
