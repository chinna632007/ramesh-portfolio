import { useEffect, useState } from 'react';
import { ExternalLink, FileCheck2, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { compressImageFile, validateCertificateFile } from '../services/imageUtils';

export default function CertificationsEditor() {
  const { data, mediaMap, updateSection, uploadMedia, removeMedia, showToast } = usePortfolio();
  const [certs, setCerts] = useState(() => data.certifications || []);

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
        fileId: null,
        fileName: '',
        fileType: '',
      },
    ]);
  };

  const handleDelete = async (index) => {
    const target = certs[index];
    if (target?.fileId) {
      await removeMedia(target.fileId);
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

    const cert = certs[index];
    const mediaId = `cert-file-${cert.id}`;
    try {
      const payload = file.type.startsWith('image/')
        ? await compressImageFile(file, { maxDimension: 1600, quality: 0.85 })
        : file;

      await uploadMedia(mediaId, payload, {
        name: file.name,
        type: payload.type || file.type,
      });

      const nextCerts = certs.map((item, idx) =>
        idx === index
          ? {
              ...item,
              fileId: mediaId,
              fileName: file.name,
              fileType: payload.type || file.type,
            }
          : item
      );
      setCerts(nextCerts);
      updateSection('certifications', nextCerts);
      showToast(`Attached "${file.name}" to certificate.`, 'success');
    } catch {
      showToast('Failed to upload certificate file.', 'error');
    }
  };

  const handleRemoveFile = async (index) => {
    const cert = certs[index];
    if (!cert?.fileId) return;
    await removeMedia(cert.fileId);
    const nextCerts = certs.map((item, idx) =>
      idx === index ? { ...item, fileId: null, fileName: '', fileType: '' } : item
    );
    setCerts(nextCerts);
    updateSection('certifications', nextCerts);
    showToast('Certificate attachment removed.', 'info');
  };

  const handleSave = () => {
    const cleaned = certs
      .map((c) => ({
        ...c,
        title: c.title.trim(),
        description: c.description.trim(),
      }))
      .filter((c) => c.title || c.description);

    const res = updateSection('certifications', cleaned);
    if (res.ok) {
      showToast('Certifications & achievements saved.', 'success');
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
            Manage your achievements and optionally upload JPG, PNG, WebP, or PDF certificate files.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd}>
          <Plus size={15} />
          <span>Add Certification</span>
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {certs.map((cert, index) => {
          const mediaEntry = cert.fileId ? mediaMap[cert.fileId] : null;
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
                  <span>{mediaEntry ? 'Replace File' : 'Upload Image / PDF'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(e) => handleFileUpload(index, e)}
                    style={{ display: 'none' }}
                  />
                </label>

                {mediaEntry && (
                  <>
                    <span className="badge badge-success">
                      <FileCheck2 size={13} />
                      <span>{cert.fileName || mediaEntry.name}</span>
                    </span>
                    <a
                      href={mediaEntry.url}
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
